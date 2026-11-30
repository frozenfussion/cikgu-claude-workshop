import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';
import { buildApp } from '../server/index.ts';
import { config } from '../server/config.ts';
import { openDatabase } from '../server/db.ts';
import {preset} from '../server/presets.ts';
import { S } from '../web/src/presets.js';
config.secure=false;
const db=openDatabase(':memory:');db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?)').run('demo',bcrypt.hashSync('browser-test-password',4));
const errors=[];
console.log('Starting browser smoke checks');
let rejectPhoto=false;
const fake={
 translateScan:async(scan,language)=>({...scan,summary:language==='bm'?'Ringkasan diterjemah':'Translated summary',parts:scan.parts.map(p=>({...p,name:language==='bm'?'Pemproses':'Processor'}))}),
 scan:async()=>rejectPhoto?{is_equipment:false,not_equipment_reason:'An apple.',mode:'circuit',object_name:'Apple',model_guess:'',confidence:'high',summary:'An apple.',parts:[],search_queries:[]}:({is_equipment:true,not_equipment_reason:'',mode:'circuit',object_name:'Test board',model_guess:'Unknown board',confidence:'low',summary:'A test board with one visible processor.',parts:[{id:1,name:'Processor',short_role:'Runs instructions',point:{x:.5,y:.5},label_side:'l'}],search_queries:['board documentation']}),
 research:async(_ctx,emit)=>{emit('search',{query:'board documentation'});emit('source',{site:'example.com',title:'Board documentation',url:'https://example.com/board'});return {sources:[]};},
 panel:async(name)=>name==='part'?S.pi.parts[0]:name==='diagnose'?S.pi.diag:S.pi[name],
 chat:async(_ctx,message,_history,emit)=>{emit('text',{text:'Test answer about '+message});return 'Test answer about '+message;}
};
const app=await buildApp({db,ai:fake});await app.listen({host:'127.0.0.1',port:0});const base=app.listeningOrigin;
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
try {
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',permissions:['camera','microphone']});
 // Functional checks use local fallback fonts; pixel checks load the reference fonts separately.
 await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base);await page.locator('#login').waitFor();await page.screenshot({path:'logs/login-desktop.png',fullPage:true});
 await page.locator('#u').fill('demo');await page.locator('#p').fill('wrong');await page.locator('#loginForm button[type=submit]').click();await page.locator('#loginError:not([hidden])').waitFor();
 await page.locator('#p').fill('browser-test-password');await page.locator('#loginForm button[type=submit]').click();await page.locator('#app:not([hidden])').waitFor();
 assert.equal(await page.locator('#skipLogin').count(),0);assert.equal(await page.locator('#usageNum').textContent(),'0/100');
 assert.equal(await page.locator('[data-sample=pi]').textContent(),S.pi.chip);assert.equal(await page.locator('[data-sample=gpu]').textContent(),S.gpu.chip);
 await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor({timeout:30000});assert.equal(await page.locator('.lbl').count(),preset('pi','bm').scan.parts.length);assert.equal(await page.locator('#usageNum').textContent(),'1/100');await page.screenshot({path:'logs/scan-desktop.png',fullPage:true});
 await page.locator('[data-action=learn]').click();await page.locator('.seg').waitFor();for(const level of [1,2,0])await page.locator(`[data-act=lvl][data-v="${level}"]`).click();
 await page.locator('[data-action=diagnose]').click();await page.locator('[data-act=d1]').first().click();await page.locator('[data-act=d2]').nth(1).click();await page.locator('.cause').first().waitFor();
 await page.locator('[data-action=repair]').click();await page.locator('[data-act=step]').first().click();assert.equal(await page.locator('[data-act=step].done').count(),1);await page.screenshot({path:'logs/repair-desktop.png',fullPage:true});
 await page.locator('[data-action=lesson]').click();await page.locator('[data-act=quiz]').first().click();await page.locator('.fb').first().waitFor();await page.screenshot({path:'logs/lesson-desktop.png',fullPage:true});
 await page.locator('.lbl').first().click();await page.locator('#drawer.open').waitFor();await page.locator('[data-act=askPart]').click();await page.locator('#chatIn').waitFor();await page.waitForFunction(()=>document.querySelectorAll('#chatlog .bt').length>1);
 await page.locator('#chatIn').fill('How does this work?');await page.locator('#composer button[type=submit]').click();await page.waitForFunction(()=>document.querySelector('#chatlog').textContent.includes('Test answer about How does this work?'));await page.screenshot({path:'logs/tanya-desktop.png',fullPage:true});
 console.log('PASS: panels, drawer and chat; checking microphone');
 // Real browser MediaRecorder, with transcription response isolated from paid services.
 await page.route('**/api/transcribe',route=>route.fulfill({json:{text:'Apa fungsi GPIO?',usage:{scans:1,messages:2,scanLimit:100,messageLimit:300}}}));
 await page.locator('[data-act=mic]').click();await page.locator('.wave').waitFor();await page.waitForTimeout(400);await page.locator('[data-act=mic]').click();await page.waitForFunction(()=>document.querySelector('#chatIn')?.value==='Apa fungsi GPIO?');
 // The camera opens on the first click and captures on the second.
 await page.locator('#snapBtn').click();await page.locator('#img video').waitFor();await page.waitForFunction(()=>document.querySelector('video')?.videoWidth>0);await page.locator('#snapBtn').click();await page.locator('#img img').waitFor();
 await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();assert.equal(await page.locator('.lbl').count(),1);assert.match(await page.locator('#summary').textContent(),/test board/);
 const pointBefore=await page.locator('#ov .core').first().getAttribute('cx');
 await page.locator('.top [data-lang=en]').click();await page.waitForFunction(()=>document.querySelector('#summary').textContent==='Translated summary');
 await page.locator('.top [data-lang=bm]').click();await page.waitForFunction(()=>document.querySelector('.lbl .t').textContent==='Pemproses');
 assert.equal(await page.locator('#ov .core').first().getAttribute('cx'),pointBefore);
 await page.locator('[data-action=repair]').click();await page.locator('[data-act=step]').first().waitFor();
 // A rejected photo removes old results, preserves the allowance, translates, and can be retried.
 const beforeRejected=await page.locator('#usageNum').textContent();let researchCalls=0;
 const trackResearch=request=>{if(request.url().endsWith('/api/research'))researchCalls++;};page.on('request',trackResearch);
 rejectPhoto=true;await page.locator('#scanBtn').click();await page.waitForFunction(()=>document.querySelector('#summary').textContent.includes('Ini bukan litar'));
 assert.equal(await page.locator('.lbl').count(),0);assert.equal(await page.locator('#usageNum').textContent(),beforeRejected);
 assert.equal(await page.locator('#research').isVisible(),false);assert.equal(await page.locator('#actions').isVisible(),false);assert.equal(await page.locator('#panel').isVisible(),false);
 await page.locator('.top [data-lang=en]').click();assert.match(await page.locator('#summary').textContent(),/This isn't a circuit or car part/);assert.equal(researchCalls,0);
 rejectPhoto=false;await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();assert.equal(await page.locator('.lbl').count(),1);assert.equal(researchCalls,1);page.off('request',trackResearch);
 await page.locator('#photoInput').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:readFileSync('docs/logo-mark.png')});await page.locator('#img img').waitFor();
 // Phone status must remain outside every label, for both presets and languages.
 await page.locator('[data-sample=gpu]').click();await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();
 await page.locator('.top [data-lang=en]').click();await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 const desktopStage=await page.locator('#stage').screenshot({animations:'disabled',path:'logs/desktop-before-phone.png'});
 const desktopBadge=await page.locator('.hud').evaluate(badge=>{const stage=document.querySelector('#stage').getBoundingClientRect(),box=badge.getBoundingClientRect();return {x:box.x-stage.x,y:box.y-stage.y,font:getComputedStyle(badge).font,padding:getComputedStyle(badge).padding};});
 await page.setViewportSize({width:390,height:844});
 for(const id of ['pi','gpu']){
  await page.locator(`[data-sample=${id}]`).click();await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();
  for(const language of ['bm','en']){
   await page.locator(`.top [data-lang=${language}]`).click();
   const layout=await page.evaluate(()=>{
    const badge=document.querySelector('.hud').getBoundingClientRect(),stage=document.querySelector('#stage').getBoundingClientRect();
    const overlaps=[...document.querySelectorAll('.lbl')].filter(label=>{const box=label.getBoundingClientRect();return box.left<badge.right&&box.right>badge.left&&box.top<badge.bottom&&box.bottom>badge.top;}).map(label=>label.textContent);
    return {overlaps,above:badge.bottom<=stage.top,labels:document.querySelectorAll('.lbl').length};
   });
   assert.ok(layout.labels>0);assert.deepEqual(layout.overlaps,[],`${id}/${language}: label overlaps stage status`);assert.ok(layout.above);
  }
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);assert.equal(await page.locator('.lbl .t').first().isVisible(),false);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'logs/phone-check.png',fullPage:false});
 // Resizing back must restore the original desktop badge placement and sizing.
 await page.setViewportSize({width:1440,height:1000});await page.waitForFunction(()=>document.querySelector('#stage > .hud'));
 const restoredBadge=await page.locator('.hud').evaluate(badge=>{const stage=document.querySelector('#stage').getBoundingClientRect(),box=badge.getBoundingClientRect();return {x:box.x-stage.x,y:box.y-stage.y,font:getComputedStyle(badge).font,padding:getComputedStyle(badge).padding};});
 assert.deepEqual(restoredBadge,desktopBadge);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 const restoredStage=await page.locator('#stage').screenshot({animations:'disabled',path:'logs/desktop-after-phone.png'});
 const desktopPixels=await page.evaluate(async data=>{
  const images=await Promise.all(data.map(async bytes=>{const image=new Image();image.src='data:image/png;base64,'+bytes;await image.decode();return image;}));
  const sameSize=images[0].width===images[1].width&&images[0].height===images[1].height;
  if(!sameSize)return {sameSize,maxDelta:255};
  const canvas=document.createElement('canvas');canvas.width=images[0].width;canvas.height=images[0].height;const ctx=canvas.getContext('2d');
  const pixels=images.map(image=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0);return ctx.getImageData(0,0,canvas.width,canvas.height).data;});
  let maxDelta=0;for(let i=0;i<pixels[0].length;i++)maxDelta=Math.max(maxDelta,Math.abs(pixels[0][i]-pixels[1][i]));
  return {sameSize,maxDelta};
 },[desktopStage.toString('base64'),restoredStage.toString('base64')]);
 // Chromium can round one antialiased pixel channel by 1/255 after a resize.
 assert.ok(desktopPixels.sameSize&&desktopPixels.maxDelta<=1,'Desktop stage pixels changed after phone resize: '+JSON.stringify(desktopPixels));
 await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.stage-col > .hud'));
 await page.locator('#legend [data-part]').first().click();await page.locator('#drawer.open').waitFor();await page.keyboard.press('Escape');
 console.log('PASS: desktop/phone flows; checking offline reload');
 // Offline reload must retain shell and saved preset content after an authenticated visit.
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();await page.locator('#app:not([hidden])').waitFor();await page.locator('[data-sample=gpu]').click();await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();await page.locator('[data-action=repair]').click();await page.locator('[data-act=step]').first().waitFor();
 await context.setOffline(false);await page.locator('#logoutBtn').click();await page.locator('#login:not([hidden])').waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: desktop/phone, login, scan, all panels, drawer, chat, real camera/recorder, upload, BM/EN, offline reload, logout.');
 await context.close();
}catch(error){console.error(error);process.exitCode=1;}finally{await browser.close();app.server.closeAllConnections();await app.close();db.close();}
