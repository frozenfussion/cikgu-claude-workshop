import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { openDatabase } from '../server/db.js';
import { consume,malaysiaDay,usage,refundScan,completeScan,recoverPendingScans } from '../server/limits.js';
import { buildApp } from '../server/index.js';
import type { AI } from '../server/claude.js';
import {preset} from '../server/presets.js';
import type { Scan } from '../server/schemas/scan.js';
const demo={id:1,username:'demo',language:'bm'} as const,aziz={id:2,username:'aziz',language:'en'} as const;
function database(){const db=openDatabase(':memory:');const hash=bcrypt.hashSync('test-password-123',4);db.prepare('INSERT INTO users(id,username,password_hash) VALUES (1,?,?),(2,?,?)').run('demo',hash,'aziz',hash);return db;}
test('Malaysia day rolls over at UTC 16:00',()=>{
 assert.equal(malaysiaDay(new Date('2026-11-30T15:59:59Z')),'2026-11-30');assert.equal(malaysiaDay(new Date('2026-11-30T16:00:00Z')),'2026-12-01');
});
test('100 scan / 300 combined message caps are atomic, persistent and aziz is unlimited',()=>{
 const db=database();for(let i=0;i<100;i++){const day=consume(db,demo,'scans');completeScan(db,demo,day);}assert.throws(()=>consume(db,demo,'scans'),/Daily limit/);assert.equal(usage(db,demo).scans,100);
 for(let i=0;i<300;i++)consume(db,demo,'messages');assert.throws(()=>consume(db,demo,'messages'),/Daily limit/);assert.equal(usage(db,demo).messages,300);
 for(let i=0;i<350;i++)consume(db,aziz,'messages');for(let i=0;i<105;i++)consume(db,aziz,'scans');assert.equal(usage(db,aziz).scanLimit,null);assert.equal(usage(db,aziz).messageLimit,null);db.close();
});
test('global service cap rolls back quota consumption; saved results remain free',()=>{
 const db=database();consume(db,aziz,'scans',1);assert.throws(()=>consume(db,aziz,'scans',1),/budget/);assert.equal(usage(db,aziz).scans,1);consume(db,demo,'scans',1,false);assert.equal(usage(db,demo).scans,1);db.close();
});
test('auth, CSRF, server scan quotas, private context, and logout invalidation',async()=>{
 const db=database(),app=await buildApp({db});
 assert.equal((await app.inject('/api/me')).statusCode,401);
 assert.equal((await app.inject({method:'POST',url:'/api/login',payload:{username:'outsider',password:'test-password-123'}})).statusCode,401);
 assert.equal((await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'wrong'}})).statusCode,401);
 const login=await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'test-password-123'}});assert.equal(login.statusCode,200);const cookie=login.cookies[0];assert.equal(cookie.httpOnly,true);assert.equal(cookie.secure,true);assert.equal(cookie.sameSite,'Strict');const cookies={session:cookie.value};
 assert.equal((await app.inject({method:'POST',url:'/api/scan',cookies,headers:{origin:'https://evil.example'},payload:{preset:'pi',mode:'circuit',language:'en'}})).statusCode,403);
 const scan=await app.inject({method:'POST',url:'/api/scan',cookies,payload:{preset:'pi',mode:'circuit',language:'en'}});assert.equal(scan.statusCode,200);assert.match(scan.body,/event: scan/);const id=scan.body.match(/"scanId":"([^"]+)"/)![1];
 assert.equal((await app.inject({method:'POST',url:'/api/action/repair',cookies,payload:{scanId:id,language:'bm'}})).statusCode,200);
 const admin=await app.inject({method:'POST',url:'/api/login',payload:{username:'aziz',password:'test-password-123'}});
 assert.equal((await app.inject({method:'POST',url:'/api/research',cookies:{session:admin.cookies[0].value},payload:{scanId:id,language:'en'}})).statusCode,404);
 db.prepare('UPDATE usage SET scans=100 WHERE user_id=1').run();assert.equal((await app.inject({method:'POST',url:'/api/scan',cookies,payload:{preset:'pi',mode:'circuit',language:'bm'}})).statusCode,429);
 assert.equal((await app.inject({method:'POST',url:'/api/action/learn',cookies,payload:{scanId:id,language:'en'}})).statusCode,200);
 assert.equal((await app.inject({method:'POST',url:'/api/signup',cookies,payload:{}})).statusCode,404);
 assert.equal((await app.inject({method:'POST',url:'/api/logout',cookies,payload:{}})).statusCode,200);assert.equal((await app.inject({url:'/api/me',cookies})).statusCode,401);
 await app.close();db.close();
});
test('live scan, research, panel and chat stream through provider; error responses redact upstream secrets',async()=>{
 const db=database();const scan:Scan={is_equipment:true,not_equipment_reason:'',mode:'circuit',object_name:'Test board',model_guess:'Uncertain',confidence:'low',summary:'A visible board.',parts:[{id:1,name:'Chip',short_role:'Processor',point:{x:.5,y:.5},label_side:'l'}],search_queries:['board documentation']} as const;
 const fake:AI={translateResearch:async(research)=>research,translateScan:async(scan)=>scan,scan:async(_image,_mode,_lang,emit)=>{emit('text',{text:'partial JSON'});return scan;},research:async(_ctx,emit)=>{emit('search',{query:'board documentation'});emit('source',{site:'example.com',title:'Source',url:'https://example.com/board'});return {findings:"Verified findings",sources:[]};},panel:async(_name,ctx)=>{assert.equal((ctx.research as any)?.findings,'Verified findings');return ({title:{en:'Repair',bm:'Baiki'}} as any);},chat:async(_ctx,message,_history,emit)=>{assert.equal(( _ctx.research as any)?.findings,'Verified findings');if(message==='fail')throw new Error('secret-upstream-key');emit('text',{text:'Answer'});return 'Answer';}};
 const app=await buildApp({db,ai:fake}),login=await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'test-password-123'}}),cookies={session:login.cookies[0].value};
 const response=await app.inject({method:'POST',url:'/api/scan',cookies,payload:{image:'data:image/jpeg;base64,YWJj',mode:'circuit',language:'en'}});assert.match(response.body,/Test board/);const scanId=response.body.match(/"scanId":"([^"]+)"/)![1];
 for(const route of ['research','action/learn']){const res=await app.inject({method:'POST',url:'/api/'+route,cookies,payload:{scanId,language:'en'}});assert.match(res.body,/event: result/);}
 const chat=await app.inject({method:'POST',url:'/api/chat',cookies,payload:{scanId,language:'en',message:'Hello',research:{findings:'Client-forged'}}});assert.match(chat.body,/Answer/);
 const failed=await app.inject({method:'POST',url:'/api/chat',cookies,payload:{scanId,language:'en',message:'fail'}});assert.match(failed.body,/event: error/);assert.doesNotMatch(failed.body,/secret-upstream-key/);
 await app.close();db.close();
});

test('voice uses the owned scan part names and consumes the combined message quota',async()=>{
 const db=database();let keywords:string[]=[];
 const app=await buildApp({db,transcribe:async(_audio,_mime,parts)=>{keywords=parts;return 'Apa fungsi komponen?';}});
 const login=await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'test-password-123'}}),cookies={session:login.cookies[0].value};
 const response=await app.inject({method:'POST',url:'/api/scan',cookies,payload:{preset:'pi',mode:'circuit',language:'en'}});
 const scanId=response.body.match(/"scanId":"([^"]+)"/)![1];
 const payload=Buffer.from(`--voice-boundary\r\nContent-Disposition: form-data; name="scanId"\r\n\r\n${scanId}\r\n--voice-boundary\r\nContent-Disposition: form-data; name="audio"; filename="voice.webm"\r\nContent-Type: audio/webm\r\n\r\n${'a'.repeat(32)}\r\n--voice-boundary--\r\n`);
 const res=await app.inject({method:'POST',url:'/api/transcribe',cookies,headers:{'content-type':'multipart/form-data; boundary=voice-boundary'},payload});
 assert.equal(res.statusCode,200);assert.deepEqual(keywords,preset('pi','en')!.scan.parts.map(part=>part.name));assert.equal(res.json().usage.messages,1);assert.equal(usage(db,demo).messages,1);
 await app.close();db.close();
});

test('unrelated photos and failed scans refund quota; only equipment is saved and counted',async()=>{
 const {ai}=await import('../server/claude.js');
 const {preset}=await import('../server/presets.js');
 const equipment=preset('pi','en')!.scan,db=database();
 let result:Scan={...equipment,is_equipment:false,not_equipment_reason:'This is a hand.',parts:[],search_queries:[]},fail=false;
 const provider:AI={...ai,scan:async()=>{if(fail)throw new Error('Provider failure');return result;}};
 const app=await buildApp({db,ai:provider});
 try{
  const login=await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'test-password-123'}}),cookies={session:login.cookies[0].value};
  const request=()=>app.inject({method:'POST',url:'/api/scan',cookies,payload:{image:'data:image/jpeg;base64,YWJj',mode:'circuit',language:'en'}});
  for(const object of ['hand','apple']){
   result={...result,not_equipment_reason:`This is a ${object}.`};
   const response=await request();assert.match(response.body,/event: not_equipment/);assert.match(response.body, new RegExp(object));assert.doesNotMatch(response.body,/event: scan\n|event: summary|scanId/);
   assert.equal(usage(db,demo).scans,0);assert.match(response.body,/"scans":0/);assert.equal((db.prepare('SELECT COUNT(*) AS n FROM scans').get() as {n:number}).n,0);
  }
  fail=true;assert.match((await request()).body,/event: error/);assert.equal(usage(db,demo).scans,0);
  fail=false;result=equipment;const accepted=await request();assert.match(accepted.body,/event: scan/);assert.doesNotMatch(accepted.body,/event: not_equipment/);
  assert.equal(usage(db,demo).scans,1);assert.equal((db.prepare('SELECT COUNT(*) AS n FROM scans').get() as {n:number}).n,1);
  db.prepare('UPDATE usage SET scans=99 WHERE user_id=?').run(demo.id);
  result={...equipment,is_equipment:false,not_equipment_reason:'An apple.',parts:[]};assert.match((await request()).body,/event: not_equipment/);assert.equal(usage(db,demo).scans,99);
  result=equipment;assert.match((await request()).body,/event: scan/);assert.equal(usage(db,demo).scans,100);assert.equal((await request()).statusCode,429);
 }finally{await app.close();db.close();}
});

test('demo permits exactly 20 refunds independently of successful scans; presets and aziz stay available',()=>{
 const db=database();
 for(let i=0;i<5;i++){const day=consume(db,demo,'scans');completeScan(db,demo,day);}
 for(let i=0;i<20;i++){const day=consume(db,demo,'scans');refundScan(db,demo,day);}
 assert.equal(usage(db,demo).scans,5);assert.equal(usage(db,demo).refundedScans,20);assert.equal(usage(db,demo).refundLimit,20);
 assert.throws(()=>consume(db,demo,'scans'),/20 non-equipment or unsuccessful scans/);
 consume(db,demo,'scans',0,false);assert.equal(usage(db,demo).scans,6);assert.equal(usage(db,demo).refundedScans,20);
 for(let i=0;i<85;i++){const day=consume(db,aziz,'scans');refundScan(db,aziz,day);}
 assert.equal(usage(db,aziz).refundLimit,null);assert.equal(usage(db,aziz).refundedScans,85);
 db.close();
});
test('in-flight reservations prevent simultaneous refunds exceeding 20 and successes release their slots',()=>{
 const db=database();const days=Array.from({length:20},()=>consume(db,demo,'scans'));
 assert.throws(()=>consume(db,demo,'scans'),/Some photos are still being checked/);
 completeScan(db,demo,days.pop()!);
 const next=consume(db,demo,'scans');refundScan(db,demo,next);
 for(const day of days)refundScan(db,demo,day);
 assert.equal(usage(db,demo).refundedScans,20);assert.equal(usage(db,demo).scans,1);assert.equal(usage(db,demo).pendingScanRefunds,0);
 assert.throws(()=>consume(db,demo,'scans'),/20 non-equipment/);db.close();
});
test('refunds and pending reservations settle on their original day across Malaysia midnight',()=>{
 const db=database(),today=malaysiaDay(),old='2026-01-01';
 db.prepare('INSERT INTO usage(user_id,day,scans,pending_scan_refunds,refunded_scans) VALUES (?,?,?,?,?)').run(demo.id,old,1,1,19);
 const day=consume(db,demo,'scans');assert.equal(day,today);refundScan(db,demo,old);
 assert.equal(usage(db,demo).refundedScans,0);assert.equal(usage(db,demo).pendingScanRefunds,1);
 const previous=db.prepare('SELECT scans,pending_scan_refunds,refunded_scans FROM usage WHERE user_id=? AND day=?').get(demo.id,old);
 assert.deepEqual(previous,{scans:0,pending_scan_refunds:0,refunded_scans:20});
 completeScan(db,demo,day);assert.equal(usage(db,demo).pendingScanRefunds,0);db.close();
});

test('scan route counts non-equipment and upstream failures toward the same 20-refund cap before further AI calls',async()=>{
 const {ai}=await import('../server/claude.js');const {preset}=await import('../server/presets.js');const db=database();let calls=0;
 const provider:AI={...ai,scan:async()=>{calls++;if(calls%2===0)throw new Error('Failed scan');return {...preset('pi','en')!.scan,is_equipment:false,not_equipment_reason:'A hand.',parts:[]};}};
 const app=await buildApp({db,ai:provider});
 try{
  const login=await app.inject({method:'POST',url:'/api/login',payload:{username:'demo',password:'test-password-123'}}),cookies={session:login.cookies[0].value};
  const request=()=>app.inject({method:'POST',url:'/api/scan',cookies,payload:{image:'data:image/jpeg;base64,YWJj',mode:'circuit',language:'en'}});
  for(let i=1;i<=20;i++){const res=await request();assert.match(res.body,i%2?/event: not_equipment/:/event: error/);assert.equal(usage(db,demo).refundedScans,i);}
  const blocked=await request();assert.equal(blocked.statusCode,429);assert.match(blocked.json().message,/Had 20 gambar/);assert.match(blocked.json().message,/midnight Malaysia time/);assert.equal(calls,20);
  assert.equal(usage(db,demo).scans,0);assert.equal(usage(db,demo).pendingScanRefunds,0);
  const saved=await app.inject({method:'POST',url:'/api/scan',cookies,payload:{preset:'pi',mode:'circuit',language:'en'}});assert.match(saved.body,/event: scan/);assert.equal(calls,20);
  consume(db,demo,'messages');assert.equal(usage(db,demo).messages,1);
 }finally{await app.close();db.close();}
});

test('server startup settles interrupted scans once and releases stale pending slots',()=>{
 const db=database(),day=malaysiaDay();
 db.prepare('INSERT INTO usage(user_id,day,scans,refunded_scans,pending_scan_refunds) VALUES (?,?,?,?,?)').run(demo.id,day,12,1,2);
 recoverPendingScans(db);assert.equal(usage(db,demo).scans,10);assert.equal(usage(db,demo).refundedScans,3);assert.equal(usage(db,demo).pendingScanRefunds,0);
 recoverPendingScans(db);assert.equal(usage(db,demo).refundedScans,3);
 const next=consume(db,demo,'scans');completeScan(db,demo,next);assert.equal(usage(db,demo).scans,11);db.close();
});
