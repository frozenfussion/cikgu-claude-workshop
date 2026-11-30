import { S } from '../web/src/presets.js';
import { readFileSync,existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { scanSchema } from './schemas/scan.js';
import { researchSources } from './research.js';
import { panelSchemas } from './schemas/panels.js';
export const presetIds=['pi','gpu','engine'] as const;
export type PresetId=typeof presetIds[number];
export function preset(id:string,lang:'en'|'bm') {
  if(!presetIds.includes(id as PresetId)) return null;
  const sample=S[id as PresetId];
  const directory=resolve('presets',id==='pi'?'rpi5-ai-hat':id==='gpu'?'quadro-gv100':'engine');
  const load=(path:string)=>{const file=resolve(directory,path);return existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null;};
  const text=(value:any)=>typeof value==='object'?value[lang]:value;
  const saved=load('scan.json');
  const scan=scanSchema.parse({is_equipment:true,not_equipment_reason:'',...(saved?(saved[lang]||saved):{mode:sample.mode,object_name:text(sample.chip),model_guess:text(sample.chip),confidence:'medium',summary:sample.summary[lang],parts:sample.parts.map((p:any,i:number)=>({id:i+1,name:p.name[lang],short_role:p.role[lang],point:{x:p.pt[0]/800,y:p.pt[1]/500},label_side:p.pt[0]<400?'l':'r'})),search_queries:sample.queries})});
  const panels:Record<string,any>={};
  for(const name of ['learn','diagnose','repair','lesson'] as const){const content=load(`panels/${lang}/${name}.json`);panels[name]=content?panelSchemas[name].parse(content):(sample as any)[name==='diagnose'?'diag':name];}
  const parts:Record<number,any>={};
  for(const part of scan.parts){const content=load(`panels/${lang}/part-${part.id}.json`);parts[part.id]=content?panelSchemas.part.parse(content):sample.parts[part.id-1];}
  const research=load(`research.${lang}.json`)||{findings:'',sources:sample.sources.map(([site,title,url]:string[])=>({site,title,url:url||`https://${site}`}))};
  research.sources=researchSources(research.sources,research.findings);
  const photoFile=['photo.jpg','photo.png','photo.webp'].find(name=>existsSync(resolve(directory,name)));
  return {sample,scan,panels,parts,research,saved:true,illustrated:!saved,photoFile:photoFile||null,photo:photoFile?`/api/presets/${id}/photo`:null};
}
