import {api} from './api.js';
// Only curated preset assets enter this cache; never sessions, uploads, or live scans.
async function cacheDB():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{const request=indexedDB.open('cikgu-presets',1);request.onupgradeneeded=()=>request.result.createObjectStore('presets');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
async function cached(id:string,value?:unknown):Promise<any>{
 const db=await cacheDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('presets',value?'readwrite':'readonly'),store=tx.objectStore('presets');const request=value?store.put(value,id):store.get(id);tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);});}finally{db.close();}
}
const photoData=(blob:Blob)=>new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(blob);});
export async function loadPresets(samples:Record<string,any>,offline:boolean){
 for(const id of ['pi','gpu','engine'])try{
  let saved:any;
  if(offline)saved=await cached(id);
  else {
   saved=await api('/presets/'+id);
   if(saved.photo){const response=await fetch(saved.photo);if(!response.ok)throw new Error('Photo unavailable');saved.photo=await photoData(await response.blob());}
   await cached(id,saved);
  }
  if(!saved||saved.illustrated)continue;
  let width=800,height=500;
  if(saved.photo){const image=new Image();image.src=saved.photo;await image.decode();const scale=Math.min(800/image.naturalWidth,500/image.naturalHeight);width=image.naturalWidth*scale;height=image.naturalHeight*scale;}
  const original=samples[id],en=saved.translations.en,bm=saved.translations.bm;
  const sample={...original,chip:en.object_name,thing:{en:en.object_name,bm:bm.object_name},summary:{en:en.summary,bm:bm.summary},queries:en.search_queries,sources:saved.research.sources.map((s:any)=>[s.site,s.title,s.url]),...saved.panels,diag:saved.panels.diagnose};
  sample.parts=en.parts.map((p:any,i:number)=>{
   const translated=bm.parts.find((b:any)=>b.id===p.id)||p;
   return {...p,...saved.parts[p.id],name:{en:p.name,bm:translated.name},role:saved.parts[p.id]?.role||{en:p.short_role,bm:translated.short_role},side:p.label_side,pt:[(800-width)/2+p.point.x*width,(500-height)/2+p.point.y*height],end:[p.label_side==='l'?170:630,60+i*380/Math.max(1,en.parts.length-1)]};
  });
  if(saved.photo)sample.svg=()=>`<img src="${saved.photo}" alt="Saved preset">`;
  samples[id]=sample;
 }catch{/* Retain the bundled illustration if a saved preset is not available. */}
}
