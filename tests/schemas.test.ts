import {test} from 'node:test';
import assert from 'node:assert/strict';
import {z} from 'zod';
import {apiSchema} from '../server/schemas/api.js';
import {scanJSONSchema,pixelScanJSONSchema,scanSchema} from '../server/schemas/scan.js';
import {panelSchemas} from '../server/schemas/panels.js';
import {preset,presetIds} from '../server/presets.js';
test('API schemas omit unsupported keywords recursively and close every object',()=>{
 const walk=(node:any)=>{if(!node||typeof node!=='object')return;for(const [key,value] of Object.entries(node)){assert.ok(!['$schema','maxLength','minimum','maximum','prefixItems'].includes(key),key);if(key==='minItems')assert.ok(Number(value)<=1);walk(value);}if(node.type==='object')assert.equal(node.additionalProperties,false);};
 for(const schema of [scanJSONSchema,pixelScanJSONSchema,...Object.values(panelSchemas).map(s=>apiSchema(z.toJSONSchema(s)))])walk(schema);
 assert.equal(scanSchema.safeParse({...preset('pi','en')!.scan,parts:[{...preset('pi','en')!.scan.parts[0],point:{x:2,y:0}}]}).success,false);
});
test('every illustrated preset has valid scans and scalar names in both languages',()=>{
 for(const id of presetIds)for(const lang of ['en','bm'] as const){const saved=preset(id,lang)!;scanSchema.parse(saved.scan);assert.equal(typeof saved.scan.object_name,'string');assert.ok(saved.scan.object_name.length);}
});

test('saved bilingual scans, panels, research and drawers override illustrated samples',async()=>{
 const {mkdtempSync,mkdirSync,writeFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const root=mkdtempSync(join(tmpdir(),'cikgu-preset-')),cwd=process.cwd();
 const scan=preset('pi','en')!.scan;
 try{
  const folder=join(root,'presets','rpi5-ai-hat');mkdirSync(join(folder,'panels','en'),{recursive:true});
  writeFileSync(join(folder,'scan.json'),JSON.stringify({en:{...scan,object_name:'Hand-checked board'},bm:{...scan,object_name:'Papan disemak'}}));
  const learn={lv:[{en:'Saved basic',bm:'Asas tersimpan'},{en:'Intermediate',bm:'Pertengahan'},{en:'Expert',bm:'Pakar'}],keys:{en:['Saved key'],bm:['Idea']}};
  const part={role:{en:'Saved role',bm:'Fungsi'},specs:[['Voltage','Voltan','5 V']],faults:{en:['Saved fault'],bm:['Rosak']},tip:{en:'Saved tip',bm:'Tip'}};
  writeFileSync(join(folder,'panels','en','learn.json'),JSON.stringify(learn));writeFileSync(join(folder,'panels','en','part-1.json'),JSON.stringify(part));
  writeFileSync(join(folder,'research.en.json'),JSON.stringify({findings:'Saved findings',sources:[{site:'example.com',title:'Checked source',url:'https://example.com'}]}));
  process.chdir(root);const saved=preset('pi','en')!;
  assert.equal(saved.scan.object_name,'Hand-checked board');assert.equal(preset('pi','bm')!.scan.object_name,'Papan disemak');
  assert.deepEqual(saved.panels.learn,learn);assert.deepEqual(saved.parts[1],part);assert.equal(saved.research.findings,'Saved findings');
 }finally{process.chdir(cwd);rmSync(root,{recursive:true,force:true});}
});

test('transcription language and keyword options apply only to gpt-transcribe',async()=>{
 const {transcriptionHints}=await import('../server/transcribe.js');
 assert.deepEqual(transcriptionHints('gpt-transcribe',['GPIO']),{languages:['ms','en'],keywords:['GPIO']});
 assert.deepEqual(transcriptionHints('whisper-1',['GPIO']),{});
});

test('classification is required and only equipment requires 1–8 parts',()=>{
 const equipment=preset('pi','en')!.scan;
 assert.ok(scanJSONSchema.required.includes('is_equipment'));
 assert.ok(scanJSONSchema.required.includes('not_equipment_reason'));
 assert.equal(scanSchema.safeParse({...equipment,parts:[]}).success,false);
 assert.equal(scanSchema.safeParse({...equipment,parts:Array(9).fill(equipment.parts[0])}).success,false);
 assert.equal(scanSchema.safeParse({...equipment,is_equipment:false,not_equipment_reason:'This is an apple.',parts:[],search_queries:[]}).success,true);
 assert.equal(scanSchema.safeParse({...equipment,is_equipment:false,not_equipment_reason:'',parts:[]}).success,false);
 const {is_equipment,not_equipment_reason,...legacy}=equipment;
 assert.equal(scanSchema.safeParse(legacy).success,false);
});

test('research cards prefer cited sources and cap distinct sites at four',async()=>{
 const {researchSources}=await import('../server/research.js');
 const source=(url:string)=>({site:'ignored',title:'Source',url});
 const selected=researchSources(['https://a.example/one','https://www.a.example/two','https://b.example','https://c.example','https://d.example','https://e.example','javascript:alert(1)'].map(source),'See https://e.example for specifications.');
 assert.equal(selected.length,4);assert.equal(selected[0].site,'e.example');assert.equal(new Set(selected.map(s=>s.site)).size,4);
});
