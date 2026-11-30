import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { researchSources, researchClaimsFailure, type Research, type Source } from './research.js';
import { imageDimensions } from './images.js';
import { config } from './config.js';
import { systemPrompt, languageInstruction } from './prompts/common.js';
import scanPrompt from './prompts/scan.js';
import { actionPrompts } from './prompts/actions.js';
import { scanSchema, scanJSONSchema, pixelScanSchema, pixelScanJSONSchema, type Scan } from './schemas/scan.js';
import { apiSchema } from './schemas/api.js';
import { panelSchemas } from './schemas/panels.js';
export type Emit=(event:string,data:unknown)=>void;
export type AIContext={scan:Scan;image?:string;language:'bm'|'en';research?:unknown};
export class AIUnavailable extends Error {}
function client(){if(!config.anthropicKey)throw new AIUnavailable('AI is not configured');return new Anthropic({apiKey:config.anthropicKey,maxRetries:1,timeout:90000});}
function imageBlock(image?:string):any[] {if(!image)return [];const match=image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s);if(!match)throw new Error('Invalid image');return [{type:'image',source:{type:'base64',media_type:match[1],data:match[2]}}];}
const searchErrorCodes=new Set(['invalid_tool_input','unavailable','max_uses_exceeded','too_many_requests','query_too_long','request_too_large']);
export type WebSearchErrorCode='invalid_tool_input'|'unavailable'|'max_uses_exceeded'|'too_many_requests'|'query_too_long'|'request_too_large'|'unknown_error'|'no_results';
function searchErrorCode(value:unknown):WebSearchErrorCode{return typeof value==='string'&&searchErrorCodes.has(value)?value as WebSearchErrorCode:'unknown_error';}
export class WebSearchError extends AIUnavailable{
 constructor(public code:WebSearchErrorCode){super(`Web search failed (${code}). Please retry.`);}
}
type GenerationStream={
 on(event:'text',listener:(text:string)=>void):unknown;
 on(event:'contentBlock',listener:(block:any)=>void):unknown;
 finalMessage():Promise<{stop_reason:string|null;content:{type:string;text?:string}[]}>;
};
function messageStream(request:any):GenerationStream{
 const stream=client().beta.messages.stream(request);
 return {
  on(event:'text'|'contentBlock',listener:(data:any)=>void){
   if(event==='text')stream.on('text',listener);else stream.on('contentBlock',listener);
  },
  async finalMessage(){return stream.finalMessage();}
 };
}
// Only a known error code is logged, never the tool payload or upstream exception.
export function createGenerator(openStream:(request:any)=>GenerationStream=messageStream,logSearchError:(code:WebSearchErrorCode)=>void=code=>console.warn('Web search error:',code)){
 return async function generate(prompt:string,language:'bm'|'en',emit:Emit,options:{schema?:object;image?:string;chat?:boolean;history?:any[];research?:boolean}={}) {
  const request:any={model:config.model,fallbacks:'default',betas:['server-side-fallback-2026-07-01'],max_tokens:options.chat?8000:32000,system:systemPrompt+' '+languageInstruction(language),thinking:{type:'adaptive'},output_config:{effort:options.chat?'low':'medium',...(options.schema?{format:{type:'json_schema',schema:options.schema}}:{})},messages:[...(options.history||[]),{role:'user',content:[...imageBlock(options.image),{type:'text',text:prompt}]}]};
  if(options.research)request.tools=[{type:'web_search_20260209',name:'web_search',max_uses:3}];
  const stream=openStream(request);
  let searchError:WebSearchError|undefined;
  let hasSearchResults=false;
  const emittedSourceUrls=new Set<string>();
  const loggedSearchErrors=new Set<WebSearchErrorCode>();
  const checkSearchResult=(block:any)=>{
    if(block.type!=='web_search_tool_result')return;
    if(Array.isArray(block.content)){
      for(const source of block.content)if(source.type==='web_search_result'){
        hasSearchResults=true;
        if(!emittedSourceUrls.has(source.url)){emittedSourceUrls.add(source.url);emit('source',{title:source.title,url:source.url,site:new URL(source.url).hostname});}
      }
      return;
    }
    const code=searchErrorCode(block.content?.error_code);
    if(!loggedSearchErrors.has(code)){loggedSearchErrors.add(code);logSearchError(code);}
    searchError ||= new WebSearchError(code);
  };
  stream.on('text',text=>emit('text',{text}));
  stream.on('contentBlock',(block:any)=>{
    checkSearchResult(block);
    if(block.type==='server_tool_use'&&block.name==='web_search')emit('search',{query:block.input?.query||''});
  });
  let final:Awaited<ReturnType<GenerationStream['finalMessage']>>;
  try{final=await stream.finalMessage();}catch(error){throw searchError||error;}
  for(const block of final.content)checkSearchResult(block);
  if(searchError&&!hasSearchResults)throw searchError;
  if(final.stop_reason==='refusal')throw new AIUnavailable('Model declined. Use a saved preset.');
  if(final.stop_reason==='max_tokens')throw new AIUnavailable('Response incomplete. Please retry.');
  return final.content.filter((b:any)=>b.type==='text').map((b:any)=>b.text).join('');
};
}
const generate=createGenerator();
// The injectable generator lets regression tests exercise the production scan path.
export function createScanner(generateScan:typeof generate=generate){
 return async (image:string,mode:string,language:'bm'|'en',emit:Emit):Promise<Scan>=>{
  const {width,height}=imageDimensions(image);
  const output=await generateScan(`${scanPrompt(width,height)} Mode: ${mode}`,language,emit,{image,schema:pixelScanJSONSchema});
  const pixels=pixelScanSchema.parse(JSON.parse(output));
  const clamp=(value:number)=>Math.max(0,Math.min(1,value));
  return scanSchema.parse({...pixels,parts:pixels.parts.map(part=>({...part,point:{x:clamp(part.point.x/width),y:clamp(part.point.y/height)}}))});
 };
}
export function createResearcher(generateResearch:typeof generate=generate){
 return async(context:AIContext,emit:Emit):Promise<Research>=>{
  for(let attempt=0;attempt<2;attempt++){
   const sources:Source[]=[];
   // Never forward partial findings or source cards from a failed attempt.
   const forward:Emit=(event,data)=>{if(event==='source')sources.push(data as Source);else if(event!=='text')emit(event,data);};
   try{
    const findings=await generateResearch(`Research the exact model using web search. These are suggested queries: ${JSON.stringify(context.scan.search_queries)}. Object: ${context.scan.object_name}. Write concise plain-text findings for the TVET instructor about the equipment, useful specifications and teaching implications, with source URLs cited inline. Do not use Markdown formatting, discuss suggested queries, or add developer-facing commentary about your process or not inspecting the hardware in person.`,context.language,forward,{research:true});
    const selected=researchSources(sources,findings);
    if(researchClaimsFailure(findings))throw new WebSearchError('unavailable');
    if(!findings.trim()||!selected.length)throw new WebSearchError('no_results');
    for(const source of selected)emit('source',source);
    emit('text',{text:findings});return {findings,sources:selected};
   }catch(error){if(!(error instanceof WebSearchError)||attempt===1)throw error;}
  }
  throw new AIUnavailable('Web research unavailable');
 };
}
export function createResearchTranslator(generateTranslation:typeof generate=generate){
 return async(research:Research,language:'bm'|'en'):Promise<Research>=>{
  const findings=await generateTranslation(`Translate only the following verified research findings into the requested language. This is translation, not a new web search. Preserve the facts, uncertainty and exact cited URLs. Use plain text without Markdown. Do not add new findings, sources, or claims that search failed. Findings: ${research.findings}`,language,()=>{});
  if(!findings.trim()||researchClaimsFailure(findings))throw new AIUnavailable('Research translation is unavailable');
  return {findings,sources:research.sources};
 };
}
export const ai = {
 scan:createScanner(),
 async translateScan(scan:Scan,language:'bm'|'en') {
  const output=await generate(`Translate only object_name, model_guess, summary, not_equipment_reason, part names, short_role and search_queries into the requested language. Preserve is_equipment, mode, confidence, part IDs, coordinates and label_side exactly. Scan: ${JSON.stringify(scan)}`,language,()=>{},{schema:scanJSONSchema});
  const translated=scanSchema.parse(JSON.parse(output));
  return scanSchema.parse({...translated,is_equipment:scan.is_equipment,mode:scan.mode,confidence:scan.confidence,parts:scan.parts.map(part=>{const text=translated.parts.find(p=>p.id===part.id);if(!text)throw new Error('Missing translated part');return {...part,name:text.name,short_role:text.short_role};})});
 },
 research:createResearcher(),
 translateResearch:createResearchTranslator(),
 async panel(name:keyof typeof panelSchemas,context:AIContext,details:unknown,emit:Emit) {const schema=panelSchemas[name];const output=await generate(`${actionPrompts[name]} Return both English (en) and Malay (bm) fields. Application schema (respect tuple prefixItems order and validation constraints): ${JSON.stringify(z.toJSONSchema(schema))}. Context: ${JSON.stringify({scan:context.scan,research:context.research,details})}`,context.language,emit,{schema:apiSchema(z.toJSONSchema(schema)),image:context.image});return schema.parse(JSON.parse(output));},
 async chat(context:AIContext,message:string,history:any[],emit:Emit) {return generate(`Photo scan: ${JSON.stringify(context.scan)}\nResearch: ${JSON.stringify(context.research)}\nQuestion: ${message}`,context.language,emit,{image:context.image,chat:true,history});}
};
export type AI=typeof ai;
