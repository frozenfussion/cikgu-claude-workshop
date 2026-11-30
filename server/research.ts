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
 const patterns=[
  /\b(?:web\s+)?search(?:es)?\s+(?:(?:has\s+|have\s+)?failed\b(?!\s+to\s+(?:confirm|verify|identify|establish|determine)\b)|(?:could|can|did)\s+not\s+(?:be\s+)?(?:run|execute|start|performed|executed|conducted|completed)\b|(?:(?:is|was)\s+)?unavailable\b)/i,
  /\b(?:unable\s+to|could\s+not|cannot)\s+(?:(?:perform|run|use|conduct|execute)\s+)?(?:a\s+)?(?:web\s+)?search\b/i,
  /\bcarian(?:\s+web)?\s+(?:tidak\s+(?:dapat|boleh)\s+(?:dijalankan|dilakukan|dilaksanakan|digunakan)\b|gagal\b(?!\s+(?:mengesahkan|mengenal)))/i,
 ];
 return patterns.some(pattern=>pattern.test(findings));
}
