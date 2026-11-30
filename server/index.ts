import Fastify, { type FastifyReply } from 'fastify';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { openDatabase, type DB, type User } from './db.js';
import { config } from './config.js';
import { authRoutes, requireUser } from './auth.js';
import { consume, HttpError, usage, refundScan, completeScan, recoverPendingScans } from './limits.js';
import { ai, type AI, type AIContext, type Emit } from './claude.js';
import { transcribe } from './transcribe.js';
import { preset, presetIds } from './presets.js';
import type { Scan } from './schemas/scan.js';
const language=z.enum(['bm','en']).default('bm');
const contextBody=z.object({scanId:z.string().uuid(),language});
const imageSchema=z.string().max(7_000_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/);
const safeError='Perkhidmatan AI tidak tersedia. Cuba lagi atau gunakan pratetap tersimpan. / AI unavailable. Retry or use a saved preset.';
function stream(reply:FastifyReply,work:(emit:Emit)=>Promise<void>) {
  reply.hijack();reply.raw.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-store','Connection':'keep-alive','X-Accel-Buffering':'no'});
  const emit:Emit=(event,data)=>{if(!reply.raw.destroyed)reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);};
  const heartbeat=setInterval(()=>{if(!reply.raw.destroyed)reply.raw.write(': keepalive\n\n');},15000);
  return work(emit).catch(()=>emit('error',{message:safeError})).finally(()=>{clearInterval(heartbeat);reply.raw.end();});
}
export async function buildApp(options:{db?:DB;ai?:AI;staticRoot?:string;transcribe?:typeof transcribe}={}) {
  const db=options.db||openDatabase(), provider=options.ai||ai;
  if(!options.db)recoverPendingScans(db);
  // Disable framework request/error logging: upstream errors may carry sensitive headers.
  const app=Fastify({logger:false,bodyLimit:7_500_000,trustProxy:'127.0.0.1'});
  await app.register(cookie);await app.register(multipart,{limits:{fileSize:25*1024*1024,files:1,fields:3}});
  await app.register(rateLimit,{max:120,timeWindow:'1 minute'});
  app.addHook('onRequest',async(req,reply)=>{
    reply.header('X-Content-Type-Options','nosniff').header('Referrer-Policy','same-origin').header('X-Frame-Options','DENY').header('Permissions-Policy','camera=(self), microphone=(self)').header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
    if(req.url.startsWith('/api/'))reply.header('Cache-Control','no-store');
    if(!['GET','HEAD','OPTIONS'].includes(req.method)) {
      const origin=req.headers.origin;
      if(req.headers['sec-fetch-site']==='cross-site'||(origin&&new URL(origin).host!==req.headers.host))throw new HttpError(403,'Invalid request origin');
    }
  });
  app.setErrorHandler((error,req,reply)=>{
    if(error instanceof z.ZodError)return reply.code(400).send({message:'Permintaan tidak sah / Invalid request'});
    const status=(error as any).statusCode;
    reply.code(status&&status>=400&&status<500?status:503).send({message:error instanceof HttpError?error.message:status===413?'File too large':safeError});
  });
  authRoutes(app,db);
  function context(id:string,user:User,lang:'bm'|'en') {
    const row=db.prepare('SELECT * FROM scans WHERE id=? AND user_id=?').get(id,user.id) as {data:string;image?:string;preset?:string;research?:string}|undefined;
    if(!row)throw new HttpError(404,'Scan not found');
    return {row,ctx:{scan:JSON.parse(row.data) as Scan,image:row.image||undefined,language:lang,research:row.research?JSON.parse(row.research):undefined} satisfies AIContext};
  }
  const save=(user:User,scan:Scan,image?:string,presetId?:string)=>{
    const id=randomUUID();db.prepare('INSERT INTO scans (id,user_id,data,image,preset,created) VALUES (?,?,?,?,?,?)').run(id,user.id,JSON.stringify(scan),image||null,presetId||null,Date.now());
    // Keep photos briefly for conversational context, never in the public directory.
    db.prepare('DELETE FROM scans WHERE created<?').run(Date.now()-86400000);return id;
  };
  app.post('/api/scan',async(req,reply)=>{
    const user=requireUser(db,req);const body=z.object({image:imageSchema.optional(),preset:z.enum(presetIds).optional(),mode:z.enum(['circuit','car']),language}).refine(v=>Boolean(v.image)!==Boolean(v.preset)).parse(req.body);
    const saved=body.preset?preset(body.preset,body.language):null;
    const reservationDay=consume(db,user,'scans',config.globalLimit,!saved);
    return stream(reply,async emit=>{
      let scan:Scan;
      try{
        if(saved){scan=saved.scan;emit('saved',{saved:true});}
        else scan=await provider.scan(body.image!,body.mode,body.language,emit);
      }catch(error){refundScan(db,user,reservationDay,!saved);emit('usage',usage(db,user));throw error;}
      if(!scan.is_equipment){
        refundScan(db,user,reservationDay,!saved);
        emit('not_equipment',{reason:scan.not_equipment_reason,usage:usage(db,user)});emit('done',{});return;
      }
      let scanId:string;
      try{scanId=save(user,scan,body.image,body.preset);}catch(error){refundScan(db,user,reservationDay,!saved);emit('usage',usage(db,user));throw error;}
      completeScan(db,user,reservationDay,!saved);emit('scan',{scanId,scan,saved:Boolean(saved),usage:usage(db,user)});
      emit('summary',{text:scan.summary});emit('done',{});
    });
  });
  app.post('/api/scan/translate',async(req,reply)=>{
    const user=requireUser(db,req),body=contextBody.parse(req.body),{row,ctx}=context(body.scanId,user,body.language);
    consume(db,user,'context',config.globalLimit,!row.preset);
    return stream(reply,async emit=>{
      const scan=row.preset?preset(row.preset,body.language)!.scan:await provider.translateScan(ctx.scan,body.language);
      emit('result',{scan});emit('done',{});
    });
  });
  app.post('/api/research',async(req,reply)=>{
    const user=requireUser(db,req),body=contextBody.parse(req.body),{row,ctx}=context(body.scanId,user,body.language);
    consume(db,user,'context',config.globalLimit,!row.preset);
    return stream(reply,async emit=>{
      let result;
      if(row.preset){const saved=preset(row.preset,body.language)!;for(const query of saved.scan.search_queries)emit('search',{query});result=saved.research;for(const source of result.sources)emit('source',source);}
      else result=await provider.research(ctx,emit);
      db.prepare('UPDATE scans SET research=? WHERE id=? AND user_id=?').run(JSON.stringify(result),body.scanId,user.id);
      emit('result',{...result,saved:Boolean(row.preset)});emit('done',{});
    });
  });
  app.post('/api/action/:name',async(req,reply)=>{
    const user=requireUser(db,req),name=z.enum(['learn','diagnose','repair','lesson']).parse((req.params as any).name);
    const body=contextBody.extend({details:z.unknown().optional(),moreQuiz:z.boolean().optional()}).parse(req.body),{row,ctx}=context(body.scanId,user,body.language);
    consume(db,user,'context',config.globalLimit,!row.preset);
    return stream(reply,async emit=>{
      if(row.preset){const saved=preset(row.preset,body.language)!;emit('result',{content:saved.panels[name],saved:true});}
      else emit('result',{content:await provider.panel(name,ctx,{details:body.details,moreQuiz:body.moreQuiz},emit),saved:false});emit('done',{});
    });
  });
  app.post('/api/part',async(req,reply)=>{
    const user=requireUser(db,req),body=contextBody.extend({partId:z.number().int().min(1).max(8)}).parse(req.body),{row,ctx}=context(body.scanId,user,body.language);
    const part=ctx.scan.parts.find(p=>p.id===body.partId);if(!part)throw new HttpError(404,'Part not found');
    consume(db,user,'context',config.globalLimit,!row.preset);
    return stream(reply,async emit=>{
      if(row.preset)emit('result',{content:preset(row.preset,body.language)!.parts[body.partId],saved:true});
      else emit('result',{content:await provider.panel('part',ctx,part,emit)});emit('done',{});
    });
  });
  app.post('/api/chat',async(req,reply)=>{
    const user=requireUser(db,req),body=contextBody.extend({message:z.string().min(1).max(6000),history:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().max(8000)})).max(20).default([])}).parse(req.body),{row,ctx}=context(body.scanId,user,body.language);
    consume(db,user,'messages',config.globalLimit);
    return stream(reply,async emit=>{
      try {const text=await provider.chat(ctx,body.message,body.history,emit);emit('result',{text});}
      catch {if(!row.preset)throw new Error('AI unavailable');const sample=preset(row.preset,body.language)!.sample;const answer=sample.tanya.a[body.language];emit('saved',{saved:true});emit('result',{text:(body.language==='bm'?'Jawapan contoh tersimpan: ':'Saved example answer: ')+answer});}
      emit('usage',usage(db,user));emit('done',{});
    });
  });
  app.post('/api/transcribe',async(req)=>{
    const user=requireUser(db,req),file=await req.file();if(!file)throw new HttpError(400,'Audio required');
    if(!/^audio\/(webm|mp4|mpeg|wav|ogg|x-wav)(;.*)?$/.test(file.mimetype))throw new HttpError(400,'Unsupported audio format');
    const buffer=await file.toBuffer();if(buffer.length<20)throw new HttpError(400,'Empty audio');
    const scanField=file.fields.scanId;
    const id=scanField && !Array.isArray(scanField) && scanField.type==='field'?z.string().uuid().parse(scanField.value):undefined;
    const keywords=id?context(id,user,user.language).ctx.scan.parts.map(part=>part.name):[];
    consume(db,user,'messages',config.globalLimit);
    return {text:await (options.transcribe||transcribe)(buffer,file.mimetype,keywords),usage:usage(db,user)};
  });
  app.get('/api/presets',async(req)=>{requireUser(db,req);return presetIds.map(id=>({id,name:preset(id,'en')!.scan.object_name,illustrated:!preset(id,'en')!.photo}));});
  app.get('/api/presets/:id',async(req)=>{requireUser(db,req);const id=(req.params as any).id;const saved=preset(id,'en');if(!saved)throw new HttpError(404,'Preset not found');return {id,...saved,translations:{en:saved.scan,bm:preset(id,'bm')!.scan}};});
  app.get('/api/presets/:id/photo',async(req,reply)=>{requireUser(db,req);const id=z.enum(presetIds).parse((req.params as any).id);const folder=id==='pi'?'rpi5-ai-hat':id==='gpu'?'quadro-gv100':'engine';const file=preset(id,'en')!.photoFile;if(!file)throw new HttpError(404,'Photo not supplied');try{return reply.type(file.endsWith('.png')?'image/png':file.endsWith('.webp')?'image/webp':'image/jpeg').send(readFileSync(resolve('presets',folder,file)));}catch{throw new HttpError(404,'Photo not supplied');}});
  app.get('/api/health',async()=>({ok:true}));
  // Register literal public build paths only; never translate arbitrary request paths into filesystem paths.
  const root=options.staticRoot||resolve('dist');
  const mime:Record<string,string>={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json',jpg:'image/jpeg'};
  function files(folder:string,prefix='') {for(const entry of readdirSync(folder)){const path=resolve(folder,entry),url=prefix+'/'+entry;if(statSync(path).isDirectory())files(path,url);else app.get(url,async(_,reply)=>reply.type(mime[entry.split('.').pop()!]||'application/octet-stream').send(readFileSync(path)));}}
  if(existsSync(root)){files(root);app.get('/',async(_,reply)=>reply.type('text/html; charset=utf-8').send(readFileSync(resolve(root,'index.html'))));}
  app.addHook('onClose',async()=>{if(!options.db)db.close();});
  return app;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const app=await buildApp();
  try{await app.listen({host:config.host,port:config.port});console.log(`Cikgu Claude listening on ${config.host}:${config.port}`);}catch{console.error('Server failed to start');process.exitCode=1;}
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{void app.close();});
}
