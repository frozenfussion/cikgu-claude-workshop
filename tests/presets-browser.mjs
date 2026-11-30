import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {buildApp} from '../server/index.ts';
import {openDatabase} from '../server/db.ts';
import {config} from '../server/config.ts';
import {S} from '../web/src/presets.js';
config.secure=false;
const cwd=process.cwd(),root=mkdtempSync(join(tmpdir(),'cikgu-saved-browser-')),folder=join(root,'presets','rpi5-ai-hat');
const scans={};
for(const lang of ['en','bm']){
 mkdirSync(join(folder,'panels',lang),{recursive:true});
 scans[lang]={mode:'circuit',object_name:lang==='en'?'Curated board':'Papan disemak',model_guess:'Test fixture',confidence:'high',summary:lang==='en'?'Hand-checked English summary.':'Ringkasan BM disemak.',parts:[{id:1,name:lang==='en'?'Saved processor':'Pemproses tersimpan',short_role:'Saved role',point:{x:.5,y:.5},label_side:'l'}],search_queries:['curated documentation']};
 for(const name of ['learn','diagnose','repair','lesson']){
  const content=structuredClone(S.pi[name==='diagnose'?'diag':name]);
  if(name==='repair')content.tests={en:['Verify power and function.'],bm:['Uji bekalan dan fungsi.']};
  if(name==='learn')content.lv[0]={en:'Curated beginner explanation.',bm:'Penjelasan asas disemak.'};
  writeFileSync(join(folder,'panels',lang,name+'.json'),JSON.stringify(content));
 }
 writeFileSync(join(folder,'panels',lang,'part-1.json'),JSON.stringify({role:{en:'Curated part function.',bm:'Fungsi komponen disemak.'},specs:[['Voltage','Voltan','5 V']],faults:{en:['Saved fault'],bm:['Kerosakan tersimpan']},tip:{en:'Saved teaching tip',bm:'Tip pengajaran tersimpan'}}));
 writeFileSync(join(folder,`research.${lang}.json`),JSON.stringify({findings:'Checked findings',sources:[{site:'example.com',title:'Curated documentation',url:'https://example.com/checked'}]}));
}
writeFileSync(join(folder,'scan.json'),JSON.stringify(scans));writeFileSync(join(folder,'photo.png'),readFileSync('docs/logo-mark.png'));
process.chdir(root);
const db=openDatabase(':memory:');db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?)').run('demo',bcrypt.hashSync('preset-test-password',4));
const app=await buildApp({db,staticRoot:resolve(cwd,'dist')});await app.listen({host:'127.0.0.1',port:0});
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(app.listeningOrigin);await page.locator('#u').fill('demo');await page.locator('#p').fill('preset-test-password');await page.locator('#loginForm button[type=submit]').click();await page.locator('#app:not([hidden])').waitFor();await page.locator('#img img').waitFor();
 await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();assert.equal(await page.locator('.lbl').count(),1);assert.equal(await page.locator('#summary').textContent(),'Ringkasan BM disemak.');assert.match(await page.locator('#research').textContent(),/Curated documentation/);
 await page.locator('[data-action=learn]').click();await page.waitForFunction(()=>document.querySelector('#panel').textContent.includes('Penjelasan asas disemak.'));
 await page.locator('.lbl').click();await page.locator('#drawer.open').waitFor();assert.match(await page.locator('#drawer').textContent(),/Fungsi komponen disemak/);await page.keyboard.press('Escape');
 await page.locator('.top [data-lang=en]').click();assert.equal(await page.locator('.lbl .t').textContent(),'Saved processor');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();await page.locator('#app:not([hidden])').waitFor();await page.locator('#img img').waitFor();await page.locator('#scanBtn').click();await page.locator('.act:not([disabled])').first().waitFor();assert.equal(await page.locator('#summary').textContent(),'Hand-checked English summary.');await page.locator('[data-action=learn]').click();assert.match(await page.locator('#panel').textContent(),/Curated beginner explanation/);
 assert.deepEqual(errors,[]);console.log('PASS: saved PNG, bilingual scan, research, panel, drawer and offline reload use curated files.');await context.close();
}catch(error){console.error(error);process.exitCode=1;}finally{await browser.close();app.server.closeAllConnections();await app.close();db.close();process.chdir(cwd);rmSync(root,{recursive:true,force:true});}
