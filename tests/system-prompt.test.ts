import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGenerator} from '../server/claude.js';

test('chat and free-form requests share the brief, bilingual, on-request system identity',async()=>{
 for(const language of ['bm','en'] as const)for(const chat of [false,true]){
  const generate=createGenerator(request=>{
   for(const fact of ['Cikgu Claude','Faysal Aziz','Claude Opus 5.5','Anthropic','https://github.com/frozenfussion/cikgu-claude-workshop','freely available','MIT licence'])assert.ok(request.system.includes(fact),fact);
   assert.match(request.system,/Only when the user asks what this system is or who built it, briefly answer/);
   assert.match(request.system,/user's language \(Bahasa Melayu or English\)/);
   assert.match(request.system,/Do not volunteer this identity information otherwise/);
   assert.ok(request.system.endsWith(language==='bm'?'Answer in Bahasa Melayu. Accept mixed Malay and English technical language.':'Answer in English.'));
   return {on(){},async finalMessage(){return {stop_reason:'end_turn',content:[{type:'text',text:'Test response'}]};}};
  });
  await generate('Who built this system?',language,()=>{},{chat});
 }
});
