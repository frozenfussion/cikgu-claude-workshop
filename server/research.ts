export type Research={findings:string;sources:Source[]};
export type Source={site:string;title:string;url:string};
// Prefer cited sources and show one card per distinct site, as in the mockup.
export function researchSources(sources:Source[],findings=''):Source[]{
 const candidates=sources.flatMap(source=>{
  try{const url=new URL(source.url);if(!['https:','http:'].includes(url.protocol))return [];const site=url.hostname.replace(/^www\./,'');return [{...source,site}];}catch{return [];}
 });
 candidates.sort((a,b)=>Number(findings.includes(b.url)||findings.includes(b.site))-Number(findings.includes(a.url)||findings.includes(a.site)));
 const seen=new Set<string>();return candidates.filter(source=>{if(seen.has(source.site))return false;seen.add(source.site);return true;}).slice(0,4);
}

// A model may describe a search failure in prose even without a usable tool error.
export function researchClaimsFailure(findings:string){
 return /(?:web\s+)?search(?:es)?\s+(?:(?:could|can|did|was|is)\s+not|(?:has\s+|have\s+)?failed|unavailable)|(?:unable\s+to|could\s+not|cannot)\s+(?:(?:perform|run|use|conduct|execute)\s+)?(?:a\s+)?(?:web\s+)?search|carian(?:\s+web)?\s+(?:tidak\s+(?:dapat|boleh|berjaya)|gagal)/i.test(findings);
}
