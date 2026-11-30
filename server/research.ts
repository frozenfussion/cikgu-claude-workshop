export type Source={site:string;title:string;url:string};
// Prefer cited sources and show one card per distinct site, as in the mockup.
export function researchSources(sources:Source[],findings=''):Source[]{
 const candidates=sources.flatMap(source=>{
  try{const url=new URL(source.url);if(!['https:','http:'].includes(url.protocol))return [];const site=url.hostname.replace(/^www\./,'');return [{...source,site}];}catch{return [];}
 });
 candidates.sort((a,b)=>Number(findings.includes(b.url)||findings.includes(b.site))-Number(findings.includes(a.url)||findings.includes(a.site)));
 const seen=new Set<string>();return candidates.filter(source=>{if(seen.has(source.site))return false;seen.add(source.site);return true;}).slice(0,4);
}
