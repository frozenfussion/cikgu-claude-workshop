import { S } from '../web/src/presets.js';
import { readFileSync,existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Scan } from './schemas/scan.js';
export const presetIds=['pi','gpu','engine'] as const;
export type PresetId=typeof presetIds[number];
export function preset(id:string,lang:'en'|'bm') {
  if(!presetIds.includes(id as PresetId)) return null;
  const sample=S[id as PresetId];
  const directory=resolve('presets',id==='pi'?'rpi5-ai-hat':id==='gpu'?'quadro-gv100':'engine');
  if(existsSync(resolve(directory,'scan.json'))) {
    const saved=JSON.parse(readFileSync(resolve(directory,'scan.json'),'utf8'));
    return {sample,scan:saved[lang]||saved,saved:true,photo:existsSync(resolve(directory,'photo.jpg'))?`/api/presets/${id}/photo`:null};
  }
  const scan:Scan={mode:sample.mode as 'circuit'|'car',object_name:sample.chip as string,model_guess:sample.chip as string,confidence:'medium',summary:sample.summary[lang],parts:sample.parts.map((p:any,i:number)=>({id:i+1,name:p.name[lang],short_role:p.role[lang],point:{x:p.pt[0]/800,y:p.pt[1]/500},label_side:p.pt[0]<400?'l':'r'})),search_queries:sample.queries};
  return {sample,scan,saved:true,photo:null};
}
