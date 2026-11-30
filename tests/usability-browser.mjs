import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {readFileSync} from 'node:fs';
import {buildApp} from '../server/index.ts';
import {openDatabase} from '../server/db.ts';
import {config} from '../server/config.ts';
import {S} from '../web/src/presets.js';
import {U} from '../web/src/i18n.ts';
import {preset} from '../server/presets.ts';
config.secure=false;
const gates=new Map();
function hold(name,fail=false){let release;const promise=new Promise(resolve=>release=resolve);gates.set(name,{promise,fail});return release;}
async function wait(name){const gate=gates.get(name);if(!gate)return;await gate.promise;gates.delete(name);if(gate.fail)throw new Error('Test upstream failure');}
const scan={is_equipment:true,not_equipment_reason:'',mode:'circuit',object_name:'Test board',model_guess:'Test board',confidence:'high',summary:'A visible test board.',parts:[{id:1,name:'Processor',short_role:'Runs code',point:{x:.5,y:.5},label_side:'l'}],search_queries:['board documentation']};
const richLearn=structuredClone(S.pi.learn);
richLearn.lv=richLearn.lv.map(()=>({en:'# How it works\n\nA **processor** runs instructions.\n\n## Key checks\n\n- Isolate power\n- Inspect connections\n\n1. Check the supply\n2. Test the board\n\n`GPIO` is a signal interface.\n\n[Safe documentation](https://example.com).',bm:'# Cara ia berfungsi\n\n**Pemproses** menjalankan arahan.\n\n- Asingkan kuasa\n- Semak sambungan\n\n1. Semak bekalan\n2. Uji papan'}));
richLearn.lv[1].en+='\n\n[Unsafe link](javascript:alert(1)).\n\n<img src=x onerror="window.markdownInjected=true">\n<script>window.markdownInjected=true</script>';
const provider={
 scan:async()=>{await wait('scan');return scan;},translateScan:async s=>s,
 research:async(_ctx,emit)=>{await wait('research');const source={site:'example.com',title:'Documentation',url:'https://example.com'};emit('source',source);return {findings:'Verified.',sources:[source]};},
 panel:async(name)=>{await wait(name);return name==='part'?S.pi.parts[0]:name==='learn'?richLearn:structuredClone(S.pi[name==='diagnose'?'diag':name]);},
 chat:async(_ctx,_message,_history,emit)=>{await wait('chat');emit('text',{text:'A helpful answer.'});return 'A helpful answer.';}
};
const db=openDatabase(':memory:');db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?)').run('demo',bcrypt.hashSync('usability-test-password',4));
const app=await buildApp({db,ai:provider,transcribe:async()=>{await wait('transcribe');return 'Apa fungsi GPIO?';}});await app.listen({host:'127.0.0.1',port:0});
const browser=await chromium.launch({args:['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',permissions:['camera','microphone']});
 await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(app.listeningOrigin);await page.locator('#u').fill('demo');await page.locator('#p').fill('usability-test-password');await page.locator('#loginForm button[type=submit]').click();await page.locator('#app:not([hidden])').waitFor();
 const photo=preset('pi','en').photoFile;
 await page.locator('#photoInput').setInputFiles({name:photo||'board.png',mimeType:photo?.endsWith('.jpg')?'image/jpeg':photo?.endsWith('.webp')?'image/webp':'image/png',buffer:readFileSync(photo?'presets/rpi5-ai-hat/'+photo:'docs/logo-mark.png')});await page.locator('#img img').waitFor();
 const idle=async()=>{await page.locator('#busyStatus').waitFor({state:'hidden'});assert.equal(await page.locator('#app').getAttribute('aria-busy'),'false');};
 const expectBusy=async(key,language='bm')=>{await page.waitForFunction(text=>!document.querySelector('#busyStatus').hidden&&document.querySelector('#busyText').textContent===text,U[key][language]);assert.equal(await page.locator('.busy-spinner').isVisible(),true);};
 let release=hold('scan');await page.locator('#scanBtn').click();await expectBusy('busy_scan');release();await idle();
 release=hold('research');await page.locator('#scanBtn').click();await expectBusy('busy_research');await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'logs/phone-busy.png'});
 await page.locator('.top [data-lang=en]').click();await expectBusy('busy_research','en');release();await idle();
 for(const name of ['learn','diagnose','repair','lesson']){release=hold(name);await page.locator(`[data-action=${name}]`).click();await expectBusy('busy_'+name,'en');release();await idle();await page.locator('#panel:not([hidden])').waitFor();}
 await page.locator('[data-action=learn]').click();await idle();
 assert.equal(await page.locator('#panel .markdown h1').textContent(),'How it works');assert.equal(await page.locator('#panel .markdown ul li').count(),2);assert.equal(await page.locator('#panel .markdown ol li').count(),2);
 await page.locator('[data-act=lvl][data-v="1"]').click();
 assert.equal(await page.locator('#panel script,#panel img,#panel [onerror],#panel a[href^="javascript:"]').count(),0);assert.equal(await page.evaluate(()=>window.markdownInjected),undefined);
 assert.equal(await page.locator('#panel a[href="https://example.com"]').getAttribute('rel'),'noopener noreferrer');assert.equal(await page.locator('#panel a').count(),1);
 await page.locator('[data-act=lvl][data-v="0"]').click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
 await page.screenshot({path:'logs/phone-learn.png'});
 await page.locator('[data-action=lesson]').click();await idle();assert.equal(await page.locator('[data-act=printLesson]').textContent(),'Download PDF');
 await page.locator('.top [data-lang=bm]').click();await idle();assert.equal(await page.locator('[data-act=printLesson]').textContent(),U.download_pdf.bm);
 await page.screenshot({path:'logs/phone-lesson.png',fullPage:true,style:'#drawer:not(.open){visibility:hidden}'});
 await page.locator('.top [data-lang=en]').click();await idle();
 await page.locator('[data-act=export]').click();assert.equal(await page.locator('#toast').textContent(),U.toast_export.en);
 await page.evaluate(()=>{window.printCalls=0;window.print=()=>{window.printCalls++;};});
 await page.locator('[data-act=printLesson]').click();assert.equal(await page.evaluate(()=>window.printCalls),1);
 assert.equal(await page.locator('#lessonPrint').isVisible(),false);await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('#lessonPrint').isVisible(),true);assert.equal(await page.locator('#app').isVisible(),false);assert.equal(await page.locator('#busyStatus').isVisible(),false);
 assert.equal(await page.locator('#lessonPrint button,#lessonPrint .panel-foot,#lessonPrint #stage').count(),0);assert.ok(await page.locator('#lessonPrint .print-options li').count()>0);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');
 const pdf=await page.pdf({format:'A4'});assert.equal(pdf.subarray(0,4).toString(),'%PDF');
 await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));assert.equal(await page.locator('#lessonPrint').textContent(),'');
 release=hold('learn',true);await page.locator('[data-action=learn]').click();await expectBusy('busy_learn','en');release();await idle();assert.equal(await page.locator('[data-action=learn]').isDisabled(),false);
 await page.locator('[data-action=tanya]').click();await page.locator('#chatIn').fill('Explain this');release=hold('chat');await page.locator('#composer button[type=submit]').click();await expectBusy('busy_chat','en');assert.equal(await page.locator('#composer button[type=submit]').isDisabled(),true);await page.locator('#chatIn').fill('My next question');release();await idle();assert.equal(await page.locator('#chatIn').inputValue(),'My next question');
 await page.locator('#chatIn').fill('');release=hold('transcribe');await page.locator('[data-act=mic]').click();await page.locator('.wave').waitFor();await page.waitForTimeout(300);await page.locator('[data-act=mic]').click();await expectBusy('busy_transcribe','en');release();await idle();assert.equal(await page.locator('#chatIn').inputValue(),'Apa fungsi GPIO?');
 release=hold('transcribe',true);await page.locator('[data-act=mic]').click();await page.locator('.wave').waitFor();await page.waitForTimeout(300);await page.locator('[data-act=mic]').click();await expectBusy('busy_transcribe','en');release();await idle();assert.equal(await page.locator('[data-act=mic]').isDisabled(),false);
 release=hold('chat',true);await page.locator('#chatIn').fill('Retry this');await page.locator('#composer button[type=submit]').click();await expectBusy('busy_chat','en');release();await idle();assert.equal(await page.locator('#composer button[type=submit]').isDisabled(),false);
 release=hold('research',true);await page.locator('#scanBtn').click();await expectBusy('busy_research','en');release();await idle();
 release=hold('scan',true);await page.locator('#scanBtn').click();await expectBusy('busy_scan','en');release();await idle();assert.equal(await page.locator('#scanBtn').isDisabled(),false);
 assert.deepEqual(errors,[]);console.log('PASS: bilingual busy/error states, sanitized Markdown, lesson-only PDF, duplicate-send guard and preserved drafts.');await context.close();
}catch(error){console.error(error);process.exitCode=1;}finally{await browser.close();app.server.closeAllConnections();await app.close();db.close();}
