import { readFileSync,writeFileSync,mkdirSync,copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ai } from '../server/claude.js';
const [id,photo]=process.argv.slice(2);
if(!['rpi5-ai-hat','quadro-gv100'].includes(id)||!photo){console.error('Usage: npm run make-preset -- rpi5-ai-hat|quadro-gv100 /path/to/photo.jpg');process.exit(1);}
const folder=resolve('presets',id);mkdirSync(folder,{recursive:true});
try{
 const image='data:image/jpeg;base64,'+readFileSync(photo).toString('base64');
 const english=await ai.scan(image,'circuit','en',()=>{});
 const scans={en:english,bm:await ai.translateScan(english,'bm')};
 for(const language of ['en','bm'] as const){
  const scan=scans[language];
  const research=await ai.research({scan,image,language},()=>{});
  const ctx={scan,image,language,research};
  writeFileSync(resolve(folder,`research.${language}.json`),JSON.stringify(research,null,2));
  mkdirSync(resolve(folder,'panels',language),{recursive:true});
  for(const name of ['learn','diagnose','repair','lesson'] as const)writeFileSync(resolve(folder,'panels',language,name+'.json'),JSON.stringify(await ai.panel(name,ctx,{},()=>{}),null,2));
  for(const part of scan.parts)writeFileSync(resolve(folder,'panels',language,`part-${part.id}.json`),JSON.stringify(await ai.panel('part',ctx,part,()=>{}),null,2));
 }
 copyFileSync(photo,resolve(folder,'photo.jpg'));writeFileSync(resolve(folder,'scan.json'),JSON.stringify(scans,null,2));
 console.log('Saved candidate preset. Check part coordinates, identification, sources and instructions by hand before rehearsal.');
}catch{console.error('Preset generation failed. Check API access and image format.');process.exitCode=1;}
