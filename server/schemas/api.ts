// API transport schema; Zod remains the stricter validator after generation.
export function apiSchema(value: unknown): any {
 if (Array.isArray(value)) return value.map(apiSchema);
 if (!value || typeof value !== 'object') return value;
 const input=value as Record<string, any>, result:Record<string, any>={};
 for (const [key, item] of Object.entries(input)) {
  if (['$schema','maxLength','minLength','minimum','maximum','maxItems','multipleOf','prefixItems'].includes(key) || key==='minItems' && item>1) continue;
  if (key==='items' && input.prefixItems) continue;
  result[key]=apiSchema(item);
 }
 if (input.prefixItems) {
  const variants=input.prefixItems.map(apiSchema);
  result.items={anyOf:variants.filter((v:any,i:number)=>variants.findIndex((w:any)=>JSON.stringify(w)===JSON.stringify(v))===i)};
 }
 if(input.type==='object') result.additionalProperties=false;
 return result;
}
