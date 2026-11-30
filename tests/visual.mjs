import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {buildApp} from '../server/index.ts';
import {openDatabase} from '../server/db.ts';
import {config} from '../server/config.ts';
config.secure=false;
const db=openDatabase(':memory:');db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?)').run('demo',bcrypt.hashSync('visual-test-password',4));
// Compare the approved illustrations, independently of the committed real-photo presets.
const cwd=process.cwd(),fixture=mkdtempSync(join(tmpdir(),'cikgu-visual-')),mockup=readFileSync(resolve(cwd,'docs/mockup.html'));
process.chdir(fixture);
const app=await buildApp({db,staticRoot:resolve(cwd,'dist')});
app.get('/reference',(_,reply)=>reply.header('Content-Security-Policy',"default-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com").type('text/html; charset=utf-8').send(mockup));
await app.listen({host:'127.0.0.1',port:0});
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 // Keep the complete lesson panel inside the viewport during pixel capture.
 const context=await browser.newContext({viewport:{width:1440,height:1600},reducedMotion:'reduce'});
 await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
 const actual=await context.newPage(),reference=await context.newPage();
 await reference.goto(app.listeningOrigin+'/reference');await reference.evaluate(async()=>{await document.fonts.ready;setLang('bm');enterApp();await runScan();});
 await actual.goto(app.listeningOrigin);await actual.locator('#u').fill('demo');await actual.locator('#p').fill('visual-test-password');await actual.locator('#loginForm button[type=submit]').click();await actual.locator('#app:not([hidden])').waitFor();await actual.locator('#scanBtn').click();await actual.locator('.act:not([disabled])').first().waitFor();await actual.evaluate(()=>document.fonts.ready);
 for(const page of [actual,reference])await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}.ring,.hud-r{visibility:hidden!important}'});
 const compare=async(selector,name)=>{
  if(selector==='#panel')for(const page of [actual,reference])await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await actual.mouse.move(0,0);await reference.mouse.move(0,0);
  await actual.evaluate(()=>document.fonts.ready);await reference.evaluate(()=>document.fonts.ready);
  const options={animations:'disabled'};
  const a=await actual.locator(selector).screenshot({...options,path:resolve(cwd,`logs/actual-${name}.png`)}),b=await reference.locator(selector).screenshot({...options,path:resolve(cwd,`logs/reference-${name}.png`)});
  const result=await actual.evaluate(async([first,second])=>{
   const images=await Promise.all([first,second].map(async data=>{const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();return img;}));
   if(images[0].width!==images[1].width||images[0].height!==images[1].height)return {dimensions:images.map(i=>[i.width,i.height])};
   const canvas=document.createElement('canvas');canvas.width=images[0].width;canvas.height=images[0].height;const ctx=canvas.getContext('2d');
   const pixels=images.map(img=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);return ctx.getImageData(0,0,canvas.width,canvas.height).data;});
   let different=0;for(let i=0;i<pixels[0].length;i+=4)if([0,1,2,3].some(c=>pixels[0][i+c]!==pixels[1][i+c]))different++;
   return {different,total:canvas.width*canvas.height,ratio:different/(canvas.width*canvas.height)};
  },[a.toString('base64'),b.toString('base64')]);
  if(result.ratio>0.001){for(const [label,page] of [['actual',actual],['reference',reference]])console.log(label,await page.locator(selector).evaluate(el=>[el,...el.querySelectorAll('p,.panel-head,.seg,.keys')].map(n=>({tag:n.tagName,cls:n.className,x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,font:getComputedStyle(n).font}))));}
  console.log(name,result);assert.ok(!result.dimensions,'Geometry differs: '+JSON.stringify(result));assert.ok(result.ratio<0.001,'Visual mismatch: '+name+' '+JSON.stringify(result));
 };
 await compare('#stage','stage-desktop');
 for(const action of ['learn','repair','lesson']){for(const page of [actual,reference])await page.locator(`[data-action=${action}]`).click();await actual.locator('#panel:not([hidden])').waitFor();if(action==='lesson')await reference.locator('[data-act=export]').first().evaluate(button=>{const pdf=button.cloneNode(true);pdf.dataset.act='printLesson';pdf.lastChild.textContent='Muat turun PDF';button.parentElement.append(pdf);});await compare('#panel',action+'-desktop');}
 await context.close();
}catch(error){console.error(error);process.exitCode=1;}finally{await browser.close();app.server.closeAllConnections();await app.close();db.close();process.chdir(cwd);rmSync(fixture,{recursive:true,force:true});}
