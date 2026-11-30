import OpenAI, { toFile } from 'openai';
import { config } from './config.js';
import { AIUnavailable } from './claude.js';
export async function transcribe(buffer:Buffer,mimetype:string,keywords:string[]) {
  if(!config.openaiKey)throw new AIUnavailable('Voice is not configured');
  const client=new OpenAI({apiKey:config.openaiKey,timeout:60000,maxRetries:1});
  const extension=mimetype.includes('mp4')?'mp4':mimetype.includes('ogg')?'ogg':mimetype.includes('wav')?'wav':'webm';
  const result=await client.audio.transcriptions.create({file:await toFile(buffer,`voice.${extension}`,{type:mimetype}),model:config.transcriptionModel,prompt:`Malay and English conversation about technical parts: ${keywords.join(', ')}. Preserve mixed-language speech.`});
  return result.text;
}
