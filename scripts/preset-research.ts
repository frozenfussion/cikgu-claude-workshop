import {ai,type AI} from '../server/claude.js';
import type {Scan} from '../server/schemas/scan.js';

export async function researchForPreset(image:string,scans:{en:Scan;bm:Scan},provider:Pick<AI,'research'|'translateResearch'>=ai){
 const en=await provider.research({scan:scans.en,image,language:'en'},()=>{});
 const bm=await provider.translateResearch(en,'bm');
 return {en,bm};
}
