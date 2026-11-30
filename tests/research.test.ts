import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGenerator,createResearcher,createResearchTranslator,WebSearchError} from '../server/claude.js';
import {researchForPreset} from '../scripts/preset-research.js';
import type {Scan} from '../server/schemas/scan.js';
import {researchClaimsFailure,type Research} from '../server/research.js';

const scan:Scan={is_equipment:true,not_equipment_reason:'',mode:'circuit',object_name:'Test board',model_guess:'Test board',confidence:'high',summary:'A board.',parts:[{id:1,name:'Processor',short_role:'Runs code',point:{x:.5,y:.5},label_side:'l'}],search_queries:['board specifications']};
const context={scan,language:'en' as const};
const source={site:'example.com',title:'Specifications',url:'https://example.com/specs'};
const text=(text:string)=>({type:'text',text});
const results=(sources=[source])=>({type:'web_search_tool_result',content:sources.map(s=>({type:'web_search_result',...s}))});
const failure=(error_code='unavailable')=>({type:'web_search_tool_result',content:{type:'web_search_tool_result_error',error_code,details:'private-test-value'}});
function fakeStream(blocks:any[],events=true){
 const listeners:Record<string,((data:any)=>void)[]>={};
 return {
  on(event:'text'|'contentBlock',listener:(data:any)=>void){(listeners[event]??=[]).push(listener);return this;},
  async finalMessage(){
   if(events)for(const block of blocks){if(block.type==='text')for(const listener of listeners.text||[])listener(block.text);for(const listener of listeners.contentBlock||[])listener(block);}
   return {stop_reason:'end_turn',content:blocks};
  }
 };
}

test('preset research runs once in English and translates findings with identical sources',async()=>{
 const research:Research={findings:'Verified specifications.',sources:[source]};let searches=0,translations=0;
 const result=await researchForPreset('test-image',{en:scan,bm:{...scan,summary:'Papan.'}},{
  research:async(ctx)=>{searches++;assert.equal(ctx.language,'en');assert.equal(ctx.scan,scan);assert.equal(ctx.image,'test-image');return research;},
  translateResearch:createResearchTranslator(async(prompt,language,_emit,options)=>{translations++;assert.equal(language,'bm');assert.match(prompt,/Verified specifications/);assert.equal(options?.research,undefined);return 'Spesifikasi disahkan.';})
 });
 assert.equal(searches,1);assert.equal(translations,1);assert.equal(result.en,research);assert.equal(result.bm.findings,'Spesifikasi disahkan.');assert.equal(result.bm.sources,research.sources);
});

test('a web-search error logs only its code and retries once without forwarding failed findings or sources',async()=>{
 let attempts=0;const codes:string[]=[],events:{event:string;data:any}[]=[];
 const generate=createGenerator(request=>{
  assert.equal(request.tools[0].name,'web_search');attempts++;
  return fakeStream(attempts===1?[results([{...source,url:'https://failed.example/partial'}]),failure(),text('Web search failed; private-test-value')]:[results(),text('Verified findings.')]);
 },code=>codes.push(code));
 const result=await createResearcher(generate)(context,(event,data)=>events.push({event,data}));
 assert.equal(attempts,2);assert.deepEqual(codes,['unavailable']);assert.deepEqual(result,{findings:'Verified findings.',sources:[source]});
 assert.deepEqual(events.filter(e=>e.event==='source').map(e=>e.data),[source]);
 assert.deepEqual(events.filter(e=>e.event==='text').map(e=>e.data),[{text:'Verified findings.'}]);assert.doesNotMatch(JSON.stringify(events),/private-test-value|failed.example/);
});

test('two web-search failures stop generation and do not return savable research',async()=>{
 let attempts=0;const codes:string[]=[],events:string[]=[];
 const generate=createGenerator(()=>{attempts++;return fakeStream([failure('too_many_requests'),text('Search failed.')]);},code=>codes.push(code));
 await assert.rejects(()=>createResearcher(generate)(context,event=>events.push(event)),error=>error instanceof WebSearchError&&error.code==='too_many_requests');
 assert.equal(attempts,2);assert.deepEqual(codes,['too_many_requests','too_many_requests']);assert.deepEqual(events,[]);
});

test('error objects present only in final content are still rejected; unknown codes are redacted',async()=>{
 const codes:string[]=[];const generate=createGenerator(()=>fakeStream([failure('private-test-value'),text('Search failed.')],false),code=>codes.push(code));
 await assert.rejects(()=>generate('Research','en',()=>{},{research:true}),error=>error instanceof WebSearchError&&error.code==='unknown_error'&&!error.message.includes('private-test-value'));
 assert.deepEqual(codes,['unknown_error']);
});

test('failed-search prose or missing sources retries once and never becomes preset research',async()=>{
 for(const findings of ['Web search could not run.','Carian web tidak dapat dijalankan, jadi tiada URL','Search failed.']){
  let calls=0;const generate=createGenerator(()=>{calls++;return fakeStream([results(),text(findings)]);},()=>{});
  await assert.rejects(()=>createResearcher(generate)(context,()=>{}),WebSearchError);assert.equal(calls,2);
 }
 let calls=0;const empty=createResearcher(async()=>{calls++;return 'Unverified general knowledge.';});
 await assert.rejects(()=>empty(context,()=>{}),WebSearchError);assert.equal(calls,2);
});

test('failed English research prevents translation, and failed-search translations are rejected',async()=>{
 let translated=false;
 await assert.rejects(()=>researchForPreset('test-image',{en:scan,bm:scan},{research:async()=>{throw new WebSearchError('unavailable');},translateResearch:async r=>{translated=true;return r;}}),WebSearchError);
 assert.equal(translated,false);
 const translate=createResearchTranslator(async()=>'Carian web tidak dapat dijalankan.');
 await assert.rejects(()=>translate({findings:'Verified facts.',sources:[source]},'bm'),/translation is unavailable/);
});

test('each distinct tool error code is logged once even when also present in final content',async()=>{
 const codes:string[]=[];const generate=createGenerator(()=>fakeStream([failure('unavailable'),failure('max_uses_exceeded')]),code=>codes.push(code));
 await assert.rejects(()=>generate('Research','en',()=>{},{research:true}),WebSearchError);
 assert.deepEqual(codes,['unavailable','max_uses_exceeded']);
});

test('ordinary uncertainty is not mistaken for search failure',()=>{
 for(const findings of ['Research could not confirm the exact board revision.','The search could not confirm the exact board revision.','Carian web tidak dapat mengesahkan revisi papan.','The search failed to verify the revision, but found the specifications.'])assert.equal(researchClaimsFailure(findings),false,findings);
 for(const findings of ['Web search failed.','Web search could not run.','Carian web tidak dapat dijalankan, jadi tiada URL'])assert.equal(researchClaimsFailure(findings),true,findings);
});

test('successful search results survive a later max-uses error without retrying',async()=>{
 let attempts=0;const codes:string[]=[],events:any[]=[];
 const generate=createGenerator(()=>{attempts++;return fakeStream([results(),failure('max_uses_exceeded'),text('Verified specifications. Research could not confirm the exact board revision.')]);},code=>codes.push(code));
 const research=await createResearcher(generate)(context,(event,data)=>events.push({event,data}));
 assert.equal(attempts,1);assert.deepEqual(codes,['max_uses_exceeded']);assert.deepEqual(research.sources,[source]);assert.match(research.findings,/Verified specifications/);
 assert.equal(events.filter(e=>e.event==='source').length,1);
});

test('final-only successful results also survive tool errors without duplicate source cards',async()=>{
 let attempts=0;const generate=createGenerator(()=>{attempts++;return fakeStream([results(),failure('max_uses_exceeded'),text('Verified facts.')],false);},()=>{});
 const research=await createResearcher(generate)(context,()=>{});assert.equal(attempts,1);assert.deepEqual(research.sources,[source]);
});
