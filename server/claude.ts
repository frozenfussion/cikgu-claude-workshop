import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { researchSources } from './research.js';
import { imageDimensions } from './images.js';
import { config } from './config.js';
import { systemPrompt, languageInstruction } from './prompts/common.js';
import scanPrompt from './prompts/scan.js';
import { actionPrompts } from './prompts/actions.js';
import { scanSchema, scanJSONSchema, pixelScanSchema, pixelScanJSONSchema, type Scan } from './schemas/scan.js';
import { apiSchema } from './schemas/api.js';
import { panelSchemas } from './schemas/panels.js';
export type Emit=(event:string,data:unknown)=>void;
export type AIContext={scan:Scan;image?:string;language:'bm'|'en';research?:unknown};
export class AIUnavailable extends Error {}
function client(){if(!config.anthropicKey)throw new AIUnavailable('AI is not configured');return new Anthropic({apiKey:config.anthropicKey,maxRetries:1,timeout:90000});}
function imageBlock(image?:string):any[] {if(!image)return [];const match=image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s);if(!match)throw new Error('Invalid image');return [{type:'image',source:{type:'base64',media_type:match[1],data:match[2]}}];}
async function generate(prompt:string,language:'bm'|'en',emit:Emit,options:{schema?:object;image?:string;chat?:boolean;history?:any[];research?:boolean}={}) {
  const request:any={model:config.model,fallbacks:'default',betas:['server-side-fallback-2026-07-01'],max_tokens:options.chat?8000:32000,system:systemPrompt+' '+languageInstruction(language),thinking:{type:'adaptive'},output_config:{effort:options.chat?'low':'medium',...(options.schema?{format:{type:'json_schema',schema:options.schema}}:{})},messages:[...(options.history||[]),{role:'user',content:[...imageBlock(options.image),{type:'text',text:prompt}]}]};
  if(options.research)request.tools=[{type:'web_search_20260209',name:'web_search',max_uses:3}];
  const stream=client().beta.messages.stream(request);
  stream.on('text',text=>emit('text',{text}));
  stream.on('contentBlock',(block:any)=>{
    if(block.type==='server_tool_use'&&block.name==='web_search')emit('search',{query:block.input?.query||''});
    if(block.type==='web_search_tool_result'&&Array.isArray(block.content))for(const source of block.content)if(source.type==='web_search_result')emit('source',{title:source.title,url:source.url,site:new URL(source.url).hostname});
  });
  const final=await stream.finalMessage();
  if(final.stop_reason==='refusal')throw new AIUnavailable('Model declined. Use a saved preset.');
  if(final.stop_reason==='max_tokens')throw new AIUnavailable('Response incomplete. Please retry.');
  return final.content.filter((b:any)=>b.type==='text').map((b:any)=>b.text).join('');
}
// The injectable generator lets regression tests exercise the production scan path.
export function createScanner(generateScan:typeof generate=generate){
 return async (image:string,mode:string,language:'bm'|'en',emit:Emit):Promise<Scan>=>{
  const {width,height}=imageDimensions(image);
  const output=await generateScan(`${scanPrompt(width,height)} Mode: ${mode}`,language,emit,{image,schema:pixelScanJSONSchema});
  const pixels=pixelScanSchema.parse(JSON.parse(output));
  const clamp=(value:number)=>Math.max(0,Math.min(1,value));
  return scanSchema.parse({...pixels,parts:pixels.parts.map(part=>({...part,point:{x:clamp(part.point.x/width),y:clamp(part.point.y/height)}}))});
 };
}
export const ai = {
 scan:createScanner(),
 async translateScan(scan:Scan,language:'bm'|'en') {
  const output=await generate(`Translate only object_name, model_guess, summary, not_equipment_reason, part names, short_role and search_queries into the requested language. Preserve is_equipment, mode, confidence, part IDs, coordinates and label_side exactly. Scan: ${JSON.stringify(scan)}`,language,()=>{},{schema:scanJSONSchema});
  const translated=scanSchema.parse(JSON.parse(output));
  return scanSchema.parse({...translated,is_equipment:scan.is_equipment,mode:scan.mode,confidence:scan.confidence,parts:scan.parts.map(part=>{const text=translated.parts.find(p=>p.id===part.id);if(!text)throw new Error('Missing translated part');return {...part,name:text.name,short_role:text.short_role};})});
 },
 async research(context:AIContext,emit:Emit) {const sources:any[]=[];const forward:Emit=(event,data)=>{if(event==='source')sources.push(data);else emit(event,data);};const findings=await generate(`Research the exact model using web search. These are suggested queries: ${JSON.stringify(context.scan.search_queries)}. Object: ${context.scan.object_name}. Write concise plain-text findings for the TVET instructor about the equipment, useful specifications and teaching implications, with source URLs cited inline. Do not use Markdown formatting, discuss suggested queries, or add developer-facing commentary about your process or not inspecting the hardware in person.`,context.language,forward,{research:true});const selected=researchSources(sources,findings);for(const source of selected)emit('source',source);return {findings,sources:selected};},
 async panel(name:keyof typeof panelSchemas,context:AIContext,details:unknown,emit:Emit) {const schema=panelSchemas[name];const output=await generate(`${actionPrompts[name]} Return both English (en) and Malay (bm) fields. Application schema (respect tuple prefixItems order and validation constraints): ${JSON.stringify(z.toJSONSchema(schema))}. Context: ${JSON.stringify({scan:context.scan,research:context.research,details})}`,context.language,emit,{schema:apiSchema(z.toJSONSchema(schema)),image:context.image});return schema.parse(JSON.parse(output));},
 async chat(context:AIContext,message:string,history:any[],emit:Emit) {return generate(`Photo scan: ${JSON.stringify(context.scan)}\nResearch: ${JSON.stringify(context.research)}\nQuestion: ${message}`,context.language,emit,{image:context.image,chat:true,history});}
};
export type AI=typeof ai;
