import { prepareLessonPrint,clearLessonPrint } from './lesson-print.js';
import { renderMarkdown,renderMarkdownInline } from './markdown.js';
import { createBusyState } from './busy.js';
import type { Account,UIState,UISample,Language,Usage,ScanEvent,Localized,ChatMessage,Action } from './types.js';
import type { Scan } from '../../server/schemas/scan.js';
import { createPanelRenderer } from './panels/render.js';
import { drawPart as drawStagePart } from './stage.js';
import { U } from './i18n.js';
import { loadPresets } from "./saved-presets.js";
import { S as bundledSamples } from "./presets.js";
import { api, events, ApiError } from "./api.js";
import { camera, capture, upload, stopCamera } from "./camera.js";
import { record, stopVoice } from "./voice.js";

/* ======================= UI TEXT (BM / EN) ======================= */
/* ======================= SAMPLE ILLUSTRATIONS ======================= */
const S:Record<string,UISample>=bundledSamples as unknown as Record<string,UISample>;
const MODES:Record<string,string[]>={circuit:["pi","gpu"],car:["engine"]};
const ACTIONS=[
 ["learn",'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5V5.5M8 7h8M8 11h6"/>'],
 ["diagnose",'<path d="M3 12h4l2-6 4 12 2-6h6"/>'],
 ["repair",'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
 ["lesson",'<path d="M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8 11h8M8 15h5"/>'],
 ["tanya",'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>']
];
const ICO:Record<string,string>={close:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',warn:'<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',send:'<path d="M4 12l16-8-6 16-2-7z"/>',slides:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',plus:'<path d="M12 5v14M5 12h14"/>',reset:'<path d="M4 4v6h6M20 12a8 8 0 1 1-2.3-5.7L20 8"/>'};
const ico=(k:string,c="")=>`<svg class="ico ${c}" viewBox="0 0 24 24">${ICO[k]||k}</svg>`;

/* ======================= STATE & HELPERS ======================= */
let account:Account|null=null, scanId:string|null=null, photo:string|null=null, offline=false, chatBusy=false,transcribing=false;
let activePanelRequest:number|null=null,panelRequest=0,quizBusy=false;
const state:UIState={lang:"bm",mode:"circuit",sample:"pi",scanned:false,scanning:false,action:null,part:null,used:0,lvl:0,diag:null,quiz:{},steps:new Set<number>(),chat:[],listening:false};
try{const l=localStorage.getItem("cc-lang");if(l==="en"||l==="bm")state.lang=l}catch(e){}
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,40):ms));
const $=(s:string):any=>document.querySelector(s);
const L=(v:any):any=>v==null?"":(typeof v==="object"&&!Array.isArray(v)&&"en" in v)?v[state.lang]:v;
const t=(k:string,vars?:Record<string,any>)=>{let s=U[k]?U[k][state.lang as "bm"|"en"]:k;if(vars)for(const x in vars)s=s.split("{"+x+"}").join(vars[x]);return s};
const esc=(s:unknown)=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
const cur=()=>S[state.sample];
const busyState=createBusyState(key=>{
 const notice=$('#busyStatus');notice.hidden=key===null;$('#busyText').textContent=key?t(key):'';
 $('#app').setAttribute('aria-busy',String(key!==null));
});
let scanSeq=0;let toastT:ReturnType<typeof setTimeout>;
function toast(msg:string){const el=$("#toast");el.textContent=msg;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),3200)}

/* ======================= STATIC TEXT ======================= */
function renderStatic(){
  busyState.render();
  document.documentElement.lang=state.lang==="bm"?"ms":"en";
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach(el=>{if(el.id==="scanTxt")return;el.textContent=t(el.dataset.i18n!)});
  document.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach(el=>{el.title=t(el.dataset.i18nTitle!);el.setAttribute("aria-label",t(el.dataset.i18nTitle!))});
  document.querySelectorAll<HTMLElement>("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===state.lang)));
  document.querySelectorAll<HTMLElement>("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===state.mode)));
  $("#scanTxt").textContent=(state.scanned||state.notEquipment)?t("rescan"):t("scan");
  $("#moreModes").title=t("more_tip");
  if(state.scanned)savedBadge(Boolean(state.saved));
}
async function setLang(l:"bm"|"en"){
  state.lang=l;busyState.render();if(account&&!offline)api("/language",{language:l}).catch(()=>{});try{localStorage.setItem("cc-lang",l)}catch(e){}
  if(state.scanned && scanId && state.sample==='live'){
    const seq=scanSeq;
    const busy=busyState.begin('busy_translate');
    try{await events('/scan/translate',{scanId,language:l},(event,data)=>{
      if(event!=='result'||seq!==scanSeq||l!==state.lang)return;
      applyScanText(cur(),data.scan,l);
      renderLabelsText();renderLegend();renderSummary();if(state.part!=null)renderDrawer();
    });}catch(error:any){handleError(error);}finally{busy.end();}
  }
  renderStatic();renderSamples();setStatus();renderLabelsText();renderLegend();
  if(!state.scanning){renderSummary();renderResearch()}
  renderActions();renderPanel(false);if(state.part!=null)renderDrawer();
}

/* ======================= SAMPLES / STAGE ======================= */
function renderSamples(){
  $("#samples").innerHTML=MODES[state.mode].map(id=>`<button class="chip" data-sample="${id}" aria-pressed="${id===state.sample}">${esc(L(S[id].chip))}</button>`).join("");
}
function setStatus(){
  const s=$("#status");const n=cur().parts.length;
  s.textContent=state.notEquipment?t("not_equipment_title"):state.scanning?(state.phase==="find"?t("status_finding"):t("status_scanning")):state.scanned?t("status_done",{n}):t("status_ready");
}
function setSample(id:string){
  stopVoice();stopCamera();activePanelRequest=null;photo=null;scanId=null;offline=false;scanSeq++;state.sample=id;state.notEquipment=false;state.scanned=false;state.scanning=false;state.action=null;state.diag=null;state.quiz={};state.steps=new Set();state.chat=[];state.chatDraft='';state.listening=false;
  closePart();
  $("#img").innerHTML=cur().svg();$("#ov").innerHTML="";$("#ov").classList.remove("dim");$("#labels").innerHTML="";$("#legend").innerHTML="";
  $("#stage").classList.remove("scanning");$("#tapHint").classList.remove("on");
  $("#panel").hidden=true;
  renderSamples();setStatus();renderSummary();renderResearch();renderActions();renderStatic();
  $("#scanBtn").classList.add("pulse");$("#scanBtn").disabled=false;
}
function setMode(m:"circuit"|"car"){if(m===state.mode)return;state.mode=m;setSample(MODES[m][0])}

function renderLabelsText(){document.querySelectorAll<HTMLElement>(".lbl").forEach(b=>{b.querySelector(".t")!.textContent=L(cur().parts[Number(b.dataset.part)].name)})}
function renderLegend(){
  if(!state.scanned){$("#legend").innerHTML="";return}
  $("#legend").innerHTML=cur().parts.map((p:any,i:number)=>`<button data-part="${i}"><span class="n">${i+1}</span><span>${esc(L(p.name))}</span></button>`).join("");
}

/* ======================= SCAN SEQUENCE ======================= */
async function runScan(){
  if(state.scanning)return;
  const busy=busyState.begin('busy_scan');
  try{
  const id=++scanSeq;let s=cur();activePanelRequest=null;
  closePart();scanId=null;state.notEquipment=false;state.scanned=false;state.scanning=true;state.phase="scan";state.action=null;state.diag=null;state.quiz={};state.steps=new Set();state.chat=[];state.chatDraft='';
  $("#ov").innerHTML="";$("#labels").innerHTML="";$("#legend").innerHTML="";$("#panel").hidden=true;$("#tapHint").classList.remove("on");
  $("#scanBtn").classList.remove("pulse");$("#scanBtn").disabled=true;
  const st=$("#stage");st.classList.remove("scanning");void st.offsetWidth;st.classList.add("scanning");
  setStatus();renderSummary();renderResearch();renderActions();
  try {
    const received:{result?:ScanEvent;rejected?:{usage:Usage}}={};
    await events('/scan',{...(photo?{image:photo}:{preset:state.sample}),mode:state.mode,language:state.lang},(event,data)=>{
      if(event==='scan')received.result=data;
      if(event==='not_equipment')received.rejected=data;
      if(event==='usage')setUsage(data);
    });
    if(id!==scanSeq)return;
    if(received.rejected){
      state.notEquipment=true;state.scanning=false;state.scanned=false;offline=false;scanId=null;
      setUsage(received.rejected.usage);st.classList.remove('scanning');
      renderStatic();setStatus();renderSummary();renderResearch();renderActions();$('#scanBtn').disabled=false;return;
    }
    const result=received.result;if(!result)throw new Error('No scan result');
    scanId=result.scanId;offline=false;setUsage(result.usage);
    if(photo){ S.live=fromScan(result.scan);s=S.live;state.sample='live'; }
    else applyScanText(s,result.scan,state.lang);
    savedBadge(result.saved);
  } catch(error:any) {
    if(id!==scanSeq)return;
    if(!photo && !(error instanceof ApiError)) { offline=true;scanId=null;savedBadge(true);toast(t('offline_saved')); }
    else {state.scanning=false;st.classList.remove('scanning');$('#scanBtn').disabled=false;renderActions();setStatus();handleError(error);return;}
  }
  await sleep(250);if(id!==scanSeq)return;
  state.phase="find";setStatus();
  for(let i=0;i<s.parts.length;i++){drawStagePart(s.parts[i],i,true,reduce,L(s.parts[i].name));await sleep(300);if(id!==scanSeq)return}
  st.classList.remove("scanning");
  await sleep(500);if(id!==scanSeq)return;
  state.scanning=false;state.scanned=true;updateUsage();setStatus();renderStatic();renderLegend();
  $("#tapHint").classList.add("on");
  /* summary types out */
  const el=$("#summary");el.classList.remove("wait");el.classList.add("caret");el.textContent="";
  const txt=L(s.summary);
  for(let k=0;k<txt.length;k+=2){if(id!==scanSeq)return;el.textContent=txt.slice(0,k+2);await sleep(14)}
  el.classList.remove("caret");el.textContent=L(s.summary);
  /* web research */
  busy.update('busy_research');
  const r=$("#research");
  r.innerHTML=`<ul class="queries" id="q"></ul><div class="sources" id="src"></div>`;
  $("#researchHead").textContent=t("research");
  try {
    if(offline){for(const query of s.queries)addSearch(query);for(const source of s.sources)addSource({site:source[0],title:source[1],url:source[2]||'https://'+source[0]});}
    else await events('/research',{scanId,language:state.lang},(event,data)=>{
      if(id!==scanSeq)return;
      if(event==='search')addSearch(data.query);
      if(event==='source')addSource(data);
      if(event==='result')state.research=data;
    });
  }catch(error:any){if(id===scanSeq)toast(error.message);}
  if(id!==scanSeq)return;
  $('#researchHead').textContent=t('research_done',{n:s.sources.length});
  await sleep(250);if(id!==scanSeq)return;
  renderActions(true);$("#scanBtn").disabled=false;
  }finally{busy.end();}
}
function srcHTML([d,tt,url]:string[]){return `<a class="src" href="${esc(safeURL(url||"https://"+d))}" target="_blank" rel="noopener noreferrer"><span class="fav">${esc(d[0].toUpperCase())}</span><span style="min-width:0"><span class="dm">${esc(d)}</span><span class="tt">${esc(tt)}</span></span></a>`}
function renderSummary(){
  const el=$("#summary");el.classList.remove("caret");
  el.closest('.card').querySelector('[data-i18n="summary"]').textContent=t(state.notEquipment?'not_equipment_title':'summary');
  if(state.notEquipment){el.classList.remove('wait');el.textContent=t('not_equipment_message');return;}
  if(state.scanned){el.classList.remove("wait");el.textContent=L(cur().summary)}else{el.classList.add("wait");el.textContent=t("summary_wait")}
}
function renderResearch(){
  $("#research").closest(".card").hidden=Boolean(state.notEquipment);
  const s=cur();
  if(state.scanned){$("#research").innerHTML=`<ul class="queries" id="q">${s.queries.map((q:any)=>`<li>${ico("check","done-tick")}<span>${esc(q)}</span></li>`).join("")}</ul><div class="sources" id="src">${s.sources.map(srcHTML).join("")}</div>`;$("#researchHead").textContent=t("research_done",{n:s.sources.length})}
  else{$("#research").innerHTML=`<p class="research-empty">${esc(t("research_wait"))}</p>`;$("#researchHead").textContent=t("research")}
}
function updateUsage(){const max=account?.usage?.scanLimit;$('#usageNum').textContent=state.used+'/'+(max===null?'∞':max||100);$('#usageBar').style.width=max===null?'100%':Math.min(100,state.used/(max||100)*100)+'%';}

/* ======================= ACTIONS ======================= */
function renderActions(animate=false){
  $("#actions").closest(".card").hidden=Boolean(state.notEquipment);
  const on=state.scanned&&!state.scanning&&activePanelRequest===null;
  $("#actions").innerHTML=ACTIONS.map(([k,path],i)=>`<button class="act ${k==="tanya"?"tanya":""} ${animate?"ready":""}" style="${animate?`animation-delay:${i*80}ms`:""}" data-action="${k}" ${on?"":"disabled"} aria-pressed="${state.action===k}">
    <span class="ic"><svg class="ico" viewBox="0 0 24 24">${path}</svg></span><span style="min-width:0"><b>${esc(t(k))}</b><small>${esc(t(k+"_sub"))}</small></span></button>`).join("");
}
async function openAction(k:Action,opts:{ask?:{q:Localized}}={}){
  if(!state.scanned)return;
  if(k!=='tanya'&&!offline){
    if(activePanelRequest!==null)return;
    const request=++panelRequest;activePanelRequest=request;renderActions();
    const busy=busyState.begin('busy_'+k);
    const seq=scanSeq,contentKey=k==='diagnose'?'diag':k;$('#panel').hidden=false;$('#panel').innerHTML=head(k)+`<p class="prose">${esc(t('busy_'+k))}</p>`;
    try {await events('/action/'+k,{scanId,language:state.lang},(event,data)=>{if(event==='result'&&seq===scanSeq){cur()[contentKey]=data.content;}});}
    catch(error:any){handleError(error);$('#panel').hidden=true;return;}
    finally{busy.end();if(activePanelRequest===request){activePanelRequest=null;renderActions();}}
    if(seq!==scanSeq)return;
  }
  if(state.action!==k){state.action=k;if(k==="diagnose")state.diag={a1:null,a2:null,done:false};}
  if(k==="tanya"&&!state.chat.length)state.chat=[{who:"bot",text:{en:t2("chat_hello","en"),bm:t2("chat_hello","bm")}}];
  renderActions();renderPanel(true);
  if(opts.ask){const question=opts.ask.q;setTimeout(()=>sendChat(question),400);}
}
function t2(k:string,lang:Language){const s=cur();return U[k][lang].split("{thing}").join(s.thing[lang])}
function head(k:any){const path=ACTIONS.find(a=>a[0]===k)![1];return `<div class="panel-head"><span class="ic"><svg class="ico" viewBox="0 0 24 24">${path}</svg></span><h2>${esc(t(k))}</h2><button class="iconbtn" data-act="closePanel" aria-label="${esc(t("close"))}">${ico("close")}</button></div>`}
const bot=(txt:any)=>`<div class="bub bot"><span class="who">Cikgu Claude</span>${txt==null?`<span class="dots"><i></i><i></i><i></i></span>`:`<div class="bt markdown">${renderMarkdown(txt)}</div>`}</div>`;
const me=(txt:any)=>`<div class="bub me">${esc(txt)}</div>`;

const renderPanel=createPanelRenderer({state,cur,head,esc,t,L,ico,bot,me,reduce,$,markdown:renderMarkdown,markdownInline:renderMarkdownInline,chatPending:()=>chatBusy||transcribing});

/* chat */
async function sendChat(q:any){
  if(chatBusy||transcribing)return;
  const busy=busyState.begin('busy_chat');
  const question=L(q),seq=scanSeq,history=state.chat.filter((m:any)=>!m.typing).slice(-18).map((m:any)=>({role:m.who==='me'?'user':'assistant',content:L(m.text)}));
  chatBusy=true;state.chat.push({who:'me',text:question});const answer:ChatMessage={who:'bot',text:'',typing:true};state.chat.push(answer);renderPanel(false);
  try{
    if(offline){answer.text=t('offline_answer');answer.text+=L(cur().tanya.a);answer.typing=false;}
    else await events('/chat',{scanId,language:state.lang,message:question,history},(event,data)=>{
      if(seq!==scanSeq)return;
      if(event==='text'){answer.text+=data.text;answer.typing=false;}
      if(event==='result'){answer.text=data.text;answer.typing=false;}
      if(event==='usage')setUsage(data);
      renderPanel(false);
    });
  }catch(error:any){if(seq===scanSeq){answer.text=error.message;answer.typing=false;handleError(error);}}
  finally{chatBusy=false;busy.end();if(seq===scanSeq)renderPanel(false);}
}
async function micFlow(){
  if(state.listening){stopVoice();return;}
  if(chatBusy||transcribing)return;
  const seq=scanSeq,voiceScanId=scanId;
  try{
    await record(async audio=>{
      if(seq!==scanSeq)return;
      state.listening=false;transcribing=true;const busy=busyState.begin('busy_transcribe');renderPanel(false);
      try{const form=new FormData();if(voiceScanId)form.append('scanId',voiceScanId);form.append('audio',audio,'voice.'+(audio.type.includes('mp4')?'mp4':'webm'));const result=await api('/transcribe',form);if(seq!==scanSeq)return;setUsage(result.usage);const input=$('#chatIn');if(input){input.value=[input.value.trim(),result.text].filter(Boolean).join(' ');input.focus();}}
      catch(error:any){if(seq===scanSeq)handleError(error);}
      finally{transcribing=false;busy.end();if(seq===scanSeq)renderPanel(false);}
    },error=>{state.listening=false;renderPanel(false);handleError(error);});
    state.listening=true;renderPanel(false);
  }catch(error:any){state.listening=false;renderPanel(false);handleError(error);}
}

/* ======================= PART DRAWER ======================= */
async function openPart(i:number){
  if(!offline){
    const seq=scanSeq,busy=busyState.begin('busy_part');
    try{await events('/part',{scanId,language:state.lang,partId:cur().parts[i].id||i+1},(event,data)=>{if(event==='result'&&seq===scanSeq)Object.assign(cur().parts[i],data.content);});}
    catch(error:any){handleError(error);return;}
    finally{busy.end();}
    if(seq!==scanSeq)return;
  }
  state.part=i;renderDrawer();$("#drawer").classList.add("open");$("#scrim").classList.add("on");
  document.querySelectorAll<HTMLElement>(".lbl").forEach(b=>b.classList.toggle("active",Number(b.dataset.part)===i));
  $("#ov").classList.add("dim");document.querySelectorAll<HTMLElement>("#ov g").forEach(g=>g.classList.toggle("active",Number(g.dataset.i)===i));
}
function closePart(){
  state.part=null;$("#drawer").classList.remove("open");$("#scrim").classList.remove("on");
  document.querySelectorAll<HTMLElement>(".lbl.active").forEach(b=>b.classList.remove("active"));$("#ov").classList.remove("dim");
}
function renderDrawer(){
  const s=cur(),i=state.part!,p=s.parts[i];
  $("#drawer").innerHTML=`<div class="dr-head"><span class="n">${i+1}</span><div style="min-width:0"><h3>${esc(L(p.name))}</h3><small>${esc(t("part_of",{n:i+1,m:s.parts.length}))} · ${esc(L(s.chip))}</small></div><button class="iconbtn" data-act="closePart" aria-label="${esc(t("close"))}">${ico("close")}</button></div>
    <div class="sub">${esc(t("part_role"))}</div><div class="prose markdown" style="margin:0">${renderMarkdown(L(p.role))}</div>
    <div class="sub">${esc(t("part_specs"))}</div><table class="specs">${p.specs.map(([ke,kb,v]:any[])=>`<tr><th>${esc(state.lang==="bm"?kb:ke)}</th><td>${esc(L(v))}</td></tr>`).join("")}</table>
    <div class="sub">${esc(t("part_faults"))}</div><ul class="faults">${L(p.faults).map((x:any)=>`<li class="markdown">${renderMarkdown(x)}</li>`).join("")}</ul>
    <div class="callout tip">${ico("bulb")}<div class="markdown">${renderMarkdown('**'+t("part_tip")+'** '+L(p.tip))}</div></div>
    <div class="panel-foot"><button class="btn btn-primary" data-act="askPart">${ico("mic")}${esc(t("ask_part"))}</button><button class="btn" data-act="closePart">${esc(t("close"))}</button></div>`;
}

/* ======================= EVENTS ======================= */
document.addEventListener("click",e=>{
  const lb=(e.target as HTMLElement).closest<HTMLElement>("[data-lang]");if(lb){setLang(lb.dataset.lang as "bm"|"en");return}
  const md=(e.target as HTMLElement).closest<HTMLElement>("[data-mode]");if(md){setMode(md.dataset.mode as "circuit"|"car");return}
  const sm=(e.target as HTMLElement).closest<HTMLElement>("[data-sample]");if(sm){if(sm.dataset.sample!==state.sample)setSample(sm.dataset.sample!);return}
  const pb=(e.target as HTMLElement).closest<HTMLElement>("[data-part]");if(pb&&state.scanned){openPart(Number(pb.dataset.part));return}
  const ab=(e.target as HTMLElement).closest<HTMLElement>("[data-action]");if(ab&&!(ab as HTMLButtonElement).disabled){openAction(ab.dataset.action as Action);return}
  const a=(e.target as HTMLElement).closest<HTMLElement>("[data-act]");if(!a)return;
  const v=a.dataset.v!=null?+a.dataset.v:0,act=a.dataset.act;
  if(act==="closePanel"){state.action=null;renderActions();$("#panel").hidden=true}
  if(act==="lvl"){state.lvl=v;renderPanel(false)}
  if(act==="d1"&&state.diag){state.diag.a1=v;renderPanel(false)}
  if(act==="d2"&&state.diag){state.diag.a2=v;renderPanel(false);const id=scanSeq;setTimeout(()=>{if(id!==scanSeq||state.action!=="diagnose"||!state.diag)return;state.diag.done=true;renderPanel(false)},reduce?50:1300)}
  if(act==="d0"){state.diag={a1:null,a2:null,done:false};renderPanel(false)}
  if(act==="go"){openAction(a.dataset.v as Action)}
  if(act==="step"){state.steps.has(v)?state.steps.delete(v):state.steps.add(v);renderPanel(false)}
  if(act==="quiz"){const q=Number(a.dataset.q);if(state.quiz[q]==null){state.quiz[q]=v;renderPanel(false)}}
  if(act==="moreQuiz"){moreQuiz();return;}
  if(act==="export")toast(t('toast_export'));
  if(act==="printLesson"&&state.action==='lesson'&&cur().lesson){
    if(prepareLessonPrint($('#panel'),$('#lessonPrint')))window.print();
  }
  if(act==="mic")micFlow();
  if(act==="closePart")closePart();
  if(act==="askPart"){const p=cur().parts[state.part!];closePart();
    const q={en:U.part_question.en.replace("{part}",p.name.en),bm:U.part_question.bm.replace("{part}",p.name.bm)};

    openAction("tanya",{ask:{q}})}
});
document.addEventListener("submit",e=>{
  e.preventDefault();
  if((e.target as HTMLElement).id==="loginForm"){login();return}
  if((e.target as HTMLElement).id==="composer"){const inp=$("#chatIn");if(!inp)return;const v=inp.value.trim();if(!v)return;
    inp.value='';sendChat(v)}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state.part!=null)closePart()});
$("#scrim").addEventListener("click",closePart);

$('#logoutBtn').addEventListener('click',async()=>{
  try{await api('/logout',{});sessionStorage.removeItem('cc-session');account=null;stopVoice();stopCamera();setSample('pi');$('#app').hidden=true;$('#login').hidden=false;$('#p').value='';}
  catch(error:any){handleError(error);}
});
$("#scanBtn").addEventListener("click",runScan);
$('#snapBtn').addEventListener('click',async()=>{
  try{const video=$('#img video');
    if(video){photo=capture(video);stopCamera();$('#img').innerHTML=`<img src="${photo}" alt="Captured photo">`;const flash=$('#flash');flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');}
    else {setSample(state.mode==='car'?'engine':'pi');await camera($('#img'));}
  }catch(error:any){handleError(error);}
});
$('#switchCamera').addEventListener('click',async()=>{try{await camera($('#img'),true);}catch(error:any){handleError(error);}});
$('#uploadBtn').addEventListener('click',()=>$('#photoInput').click());
$('#photoInput').addEventListener('change',async (event:Event)=>{
  const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;
  try{const image=await upload(file);setSample(state.mode==='car'?'engine':'pi');photo=image;$('#img').innerHTML=`<img src="${photo}" alt="Uploaded photo">`;savedBadge(false);}catch(error:any){handleError(error);}finally{(event.target as HTMLInputElement).value='';}
});
$("#moreModes").addEventListener("click",()=>toast(t("more_tip")));
$("#fsBtn").addEventListener("click",()=>{const d=document.documentElement;
  if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen();return}
  try{const r=d.requestFullscreen&&d.requestFullscreen();if(r&&r.catch)r.catch(()=>toast(t("toast_fs")));else if(!r)toast(t("toast_fs"))}catch(err){toast(t("toast_fs"))}});
function enterApp(){$("#login").hidden=true;$("#app").hidden=false;window.scrollTo(0,0)}

window.addEventListener('beforeprint',()=>{
 if(state.action==='lesson'&&cur().lesson)prepareLessonPrint($('#panel'),$('#lessonPrint'));
 else clearLessonPrint($('#lessonPrint'));
});
window.addEventListener('afterprint',()=>clearLessonPrint($('#lessonPrint')));

/* ======================= BOOT ======================= */
// Keep one live status badge above the photo on phones; preserve its desktop home.
const narrowStage=matchMedia('(max-width:640px)');
function positionStageStatus(){
 const stage=$('#stage'),badge=$('#status').parentElement;
 if(narrowStage.matches)stage.before(badge);
 else if(badge.parentElement!==stage)stage.insertBefore(badge,stage.querySelector('.hud-r'));
}
narrowStage.addEventListener('change',positionStageStatus);
positionStageStatus();

renderStatic();updateUsage();setSample('pi');
loadPresets(S,true).then(()=>{if(!state.scanned&&!state.scanning&&!photo)setSample(state.sample);});
api<Account>('/me').then(data=>{account=data;setUsage(data.usage);awaitPresets();enterApp();rememberSession();}).catch((error:any)=>{
  if(!(error instanceof ApiError)){try{const cached=JSON.parse(sessionStorage.getItem('cc-session')||'null');if(cached&&Date.now()-cached.at<86400000){account=cached.account;setUsage(cached.account.usage);offline=true;enterApp();}}catch{}}
});
if('serviceWorker' in navigator&&!(import.meta as any).env.DEV)navigator.serviceWorker.register('/sw.js').catch(()=>{});

function handleError(error:any){toast(error.message||'Request failed');if(error instanceof ApiError&&error.status===401){$('#app').hidden=true;$('#login').hidden=false;}}
function setUsage(value:Usage){if(account)account.usage=value;state.used=value.scans;updateUsage();}
function rememberSession(){try{sessionStorage.setItem('cc-session',JSON.stringify({account,at:Date.now()}));}catch{}}
async function login(){
 const button=$('#loginForm button[type="submit"]');button.disabled=true;$('#loginError').hidden=true;
 try{account=await api<Account>('/login',{username:$('#u').value.trim(),password:$('#p').value});setUsage(account.usage);$('#p').value='';rememberSession();await awaitPresets();enterApp();}
 catch(error:any){$('#loginError').textContent=error.message;$('#loginError').hidden=false;}finally{button.disabled=false;}
}
function safeURL(value:any){try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'#';}catch{return '#';}}
function savedBadge(saved:boolean){state.saved=saved;$('.hud-r').textContent=t(saved?'saved_result':'your_photo');}
function addSearch(query:string){const li=document.createElement('li');li.innerHTML=ico('check','done-tick')+'<span>'+esc(query)+'</span>';$('#q')?.append(li);}
function addSource(source:any){const entry=[source.site,source.title,source.url];if(state.sample==='live')cur().sources.push(entry);$('#src')?.insertAdjacentHTML('beforeend',srcHTML(entry));}
function applyScanText(sample:UISample,scan:Scan,lang:Language){
 sample.thing[lang]=scan.object_name;sample.summary[lang]=scan.summary;
 for(const part of scan.parts){const p=sample.parts.find((p:any)=>p.id===part.id);if(p){p.name[lang]=part.name;p.role[lang]=part.short_role;}}
}
function fromScan(scan:Scan):UISample{
 const bi=(text:string)=>({bm:text,en:text}),counts:Record<string,number>={l:0,r:0},image=$('#img img');
 const scale=image?Math.min(800/image.naturalWidth,500/image.naturalHeight):1,w=image?image.naturalWidth*scale:800,h=image?image.naturalHeight*scale:500;
 const totals:Record<string,number>={l:scan.parts.filter((p:any)=>p.label_side==='l').length,r:scan.parts.filter((p:any)=>p.label_side==='r').length};
 const parts=scan.parts.map((p:any)=>{const index=counts[p.label_side]++;return {...p,pt:[(800-w)/2+p.point.x*w,(500-h)/2+p.point.y*h],end:[p.label_side==='l'?170:630,60+index*380/Math.max(1,totals[p.label_side]-1)],side:p.label_side,name:bi(p.name),role:bi(p.short_role),specs:[],faults:{bm:[],en:[]},tip:bi('')};});
 return {chip:scan.object_name,thing:bi(scan.object_name),summary:bi(scan.summary),parts,queries:scan.search_queries,sources:[],mode:scan.mode,svg:()=>'',tanya:{q:bi(''),a:bi('')},learn:null,diag:null,repair:null,lesson:null};
}
async function moreQuiz(){
 const lesson=cur().lesson;if(!lesson)return;
 if(offline){toast(t('quiz_needs_internet'));return;}
 if(quizBusy)return;quizBusy=true;const busy=busyState.begin('busy_quiz');
 try{await events('/action/lesson',{scanId,language:state.lang,moreQuiz:true},(event,data)=>{if(event==='result'){if(data.saved){toast(t('quiz_needs_live_scan'));return;}lesson.quiz.push(...data.content.quiz);renderPanel(false);}});}catch(error:any){handleError(error);}finally{quizBusy=false;busy.end();}
}

async function awaitPresets(){
 await loadPresets(S,false);
 if(!state.scanned&&!state.scanning&&!photo)setSample(state.sample);
}
