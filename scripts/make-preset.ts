import { readFileSync,writeFileSync,mkdirSync,copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { researchForPreset } from './preset-research.js';
import { ai } from '../server/claude.js';
const [id,photo]=process.argv.slice(2);
if(!['rpi5-ai-hat','quadro-gv100'].includes(id)||!photo){console.error('Usage: npm run make-preset -- rpi5-ai-hat|quadro-gv100 /path/to/photo.jpg');process.exit(1);}
const folder=resolve('presets',id);mkdirSync(folder,{recursive:true});
try{
 const bytes=readFileSync(photo);
 const format=bytes[0]===0xff&&bytes[1]===0xd8?'jpeg':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'?'webp':null;
 if(!format)throw new Error('Unsupported photo format');
 const image=`data:image/${format};base64,`+bytes.toString('base64');
 const english=await ai.scan(image,'circuit','en',()=>{});
 const scans={en:english,bm:await ai.translateScan(english,'bm')};
 const researchByLanguage=await researchForPreset(image,scans);
 for(const language of ['en','bm'] as const){
  const scan=scans[language];
  const research=researchByLanguage[language];
  const ctx={scan,image,language,research};
  writeFileSync(resolve(folder,`research.${language}.json`),JSON.stringify(research,null,2));
  mkdirSync(resolve(folder,'panels',language),{recursive:true});
  for(const name of ['learn','diagnose','repair','lesson'] as const)writeFileSync(resolve(folder,'panels',language,name+'.json'),JSON.stringify(await ai.panel(name,ctx,{},()=>{}),null,2));
  for(const part of scan.parts)writeFileSync(resolve(folder,'panels',language,`part-${part.id}.json`),JSON.stringify(await ai.panel('part',ctx,part,()=>{}),null,2));
 }
 copyFileSync(photo,resolve(folder,`photo.${format==='jpeg'?'jpg':format}`));writeFileSync(resolve(folder,'scan.json'),JSON.stringify(scans,null,2));
 console.log('Saved candidate preset. Check part coordinates, identification, sources and instructions by hand before rehearsal.');
}catch{console.error('Preset generation failed. Check API access and image format.');process.exitCode=1;}
