import { S } from "./presets.js";
import { api, events, ApiError } from "./api.ts";
import { camera, capture, upload, stopCamera } from "./camera.ts";
import { record, stopVoice } from "./voice.ts";

/* ======================= UI TEXT (BM / EN) ======================= */
const U = {
  tag:{en:"Scan. Understand. Teach.",bm:"Imbas. Faham. Ajar."},
  login_title:{en:"Sign in",bm:"Log masuk"},
  login_sub:{en:"Your AI workshop assistant for TVET classes.",bm:"Pembantu bengkel AI untuk kelas TVET anda."},
  username:{en:"Username",bm:"Nama pengguna"},
  password:{en:"Password",bm:"Kata laluan"},
  signin:{en:"Sign in",bm:"Masuk"},
  skip:{en:"Skip login",bm:"Langkau log masuk"},
  limit_note:{en:"Demo: 60 scans · 300 chat/voice messages daily.",bm:"Demo: 60 imbasan · 300 mesej/sehari."},
  mock_login:{en:"Mockup: any password works.",bm:"Mockup: sebarang kata laluan diterima."},
  mode:{en:"Mode",bm:"Mod"},
  circuit:{en:"Circuit",bm:"Litar"},
  car:{en:"Car",bm:"Kereta"},
  more:{en:"More soon",bm:"Akan datang"},
  more_tip:{en:"Coming next: Electrical wiring, Air-conditioning, Welding.",bm:"Seterusnya: Pendawaian elektrik, Penyaman udara, Kimpalan."},
  mockbadge:{en:"MOCKUP · SAMPLE DATA",bm:"MOCKUP · DATA CONTOH"},
  scans_today:{en:"scans today",bm:"imbasan hari ini"},
  fullscreen:{en:"Full screen",bm:"Skrin penuh"},
  signout:{en:"Sign out",bm:"Log keluar"},
  snap:{en:"Snap",bm:"Ambil gambar"},
  upload:{en:"Upload",bm:"Muat naik"},
  scan:{en:"Scan",bm:"Imbas"},
  rescan:{en:"Scan again",bm:"Imbas semula"},
  sample_badge:{en:"SAMPLE PHOTO",bm:"GAMBAR CONTOH"},
  samples_note:{en:"Choose a saved example, capture a photo, or upload your own.",bm:"Pilih contoh tersimpan, ambil foto, atau muat naik gambar anda."},
  status_ready:{en:"READY TO SCAN",bm:"SEDIA DIIMBAS"},
  status_scanning:{en:"SCANNING IMAGE",bm:"MENGIMBAS IMEJ"},
  status_finding:{en:"IDENTIFYING PARTS",bm:"MENGENAL PASTI KOMPONEN"},
  status_done:{en:"{n} PARTS FOUND",bm:"{n} KOMPONEN DIKENAL PASTI"},
  tap_label:{en:"Tap any label to learn about that part",bm:"Tekan mana-mana label untuk maklumat bahagian itu"},
  summary:{en:"AI summary",bm:"Ringkasan AI"},
  summary_wait:{en:"Snap or scan a photo and Cikgu Claude will tell you what it sees.",bm:"Ambil atau imbas gambar dan Cikgu Claude akan menerangkan apa yang dilihatnya."},
  research:{en:"Researching the web",bm:"Menyelidik di web"},
  research_done:{en:"Checked {n} sources on the web",bm:"{n} sumber web telah disemak"},
  research_wait:{en:"Web sources appear here after the scan.",bm:"Sumber web akan dipaparkan di sini selepas imbasan."},
  actions:{en:"What do you want to do?",bm:"Apa yang anda mahu lakukan?"},
  learn:{en:"Learn it",bm:"Belajar"},
  diagnose:{en:"Diagnose it",bm:"Diagnos"},
  repair:{en:"Repair it",bm:"Baiki"},
  lesson:{en:"Make a lesson",bm:"Bina pelajaran"},
  tanya:{en:"Tanya Cikgu Claude",bm:"Tanya Cikgu Claude"},
  learn_sub:{en:"How it works, at your level",bm:"Cara ia berfungsi, ikut tahap anda"},
  diagnose_sub:{en:"Find the fault step by step",bm:"Cari punca kerosakan langkah demi langkah"},
  repair_sub:{en:"Guided fix with safety checks",bm:"Panduan membaiki dengan semakan keselamatan"},
  lesson_sub:{en:"Lesson plan and quiz in seconds",bm:"Rancangan pelajaran dan kuiz dalam sekelip mata"},
  tanya_sub:{en:"Ask anything, by voice or by typing",bm:"Tanya apa sahaja, dengan suara atau taip"},
  lvl0:{en:"Beginner",bm:"Asas"}, lvl1:{en:"Intermediate",bm:"Pertengahan"}, lvl2:{en:"Expert",bm:"Pakar"},
  key_ideas:{en:"Key ideas",bm:"Idea utama"},
  diag_result:{en:"Most likely causes",bm:"Punca paling mungkin"},
  check_first:{en:"Check this first:",bm:"Semak perkara ini dahulu:"},
  restart:{en:"Start over",bm:"Mula semula"},
  thinking:{en:"Cikgu Claude is thinking",bm:"Cikgu Claude sedang berfikir"},
  r_time:{en:"Time",bm:"Masa"}, r_level:{en:"Difficulty",bm:"Kesukaran"},
  tools:{en:"Tools you need",bm:"Peralatan diperlukan"},
  safety:{en:"Safety first:",bm:"Keselamatan dahulu:"},
  steps:{en:"Steps",bm:"Langkah"},
  steps_done:{en:"{a} of {b} steps done",bm:"{a} daripada {b} langkah selesai"},
  objectives:{en:"Learning objectives",bm:"Objektif pembelajaran"},
  flow:{en:"Lesson flow",bm:"Aliran pelajaran"},
  quiz:{en:"Quick quiz",bm:"Kuiz ringkas"},
  correct:{en:"Correct!",bm:"Betul!"},
  wrong:{en:"Not quite. The right answer is highlighted.",bm:"Belum tepat. Jawapan yang betul ditandakan."},
  export:{en:"Export to slides",bm:"Eksport ke slaid"},
  new_quiz:{en:"Make 10 more questions",bm:"Jana 10 soalan lagi"},
  min:{en:"min",bm:"minit"},
  you:{en:"You",bm:"Anda"},
  chat_ph:{en:"Type a question, or tap the mic and speak",bm:"Taip soalan, atau tekan mikrofon dan bercakap"},
  listening:{en:"Listening…",bm:"Sedang mendengar…"},
  voice_note:{en:"Speak in BM, English or a mix of both.",bm:"Bercakap dalam BM, English atau campur kedua-duanya."},
  send:{en:"Send",bm:"Hantar"},
  chat_hello:{en:"Hi Cikgu! I've looked at your {thing}. Ask me anything about it. Tap the mic to talk to me.",bm:"Hai Cikgu! Saya sudah lihat {thing} anda. Tanyalah apa sahaja. Tekan mikrofon untuk bercakap dengan saya."},
  mock_reply:{en:"(Mockup) In the real app I would answer this live, using the photo you scanned and fresh web sources.",bm:"(Mockup) Dalam aplikasi sebenar, saya akan menjawab soalan ini secara langsung berdasarkan gambar yang diimbas dan sumber web terkini."},
  part_role:{en:"What it does",bm:"Fungsi"},
  part_specs:{en:"Key specs",bm:"Spesifikasi utama"},
  part_faults:{en:"Common faults",bm:"Kerosakan biasa"},
  part_tip:{en:"Teaching tip:",bm:"Tip mengajar:"},
  ask_part:{en:"Ask about this part",bm:"Tanya tentang bahagian ini"},
  close:{en:"Close",bm:"Tutup"},
  part_of:{en:"PART {n} OF {m}",bm:"BAHAGIAN {n} DARIPADA {m}"},
  toast_snap:{en:"Photo captured (sample photo)",bm:"Gambar diambil (gambar contoh)"},
  toast_upload:{en:"In the real app this opens your files or phone gallery. Using the sample photo.",bm:"Dalam aplikasi sebenar, ini membuka fail atau galeri telefon anda. Menggunakan gambar contoh."},
  toast_fs:{en:"Full screen is not available in this preview. Press F11 instead.",bm:"Skrin penuh tidak tersedia dalam pratonton ini. Tekan F11."},
  toast_export:{en:"Mockup: exporting comes in the real app.",bm:"Mockup: fungsi eksport ada dalam aplikasi sebenar."},
  toast_limit:{en:"Daily limit reached (mockup resets it).",bm:"Had harian dicapai (mockup menetapkan semula)."},
};

/* ======================= SAMPLE ILLUSTRATIONS ======================= */
const MODES={circuit:["pi","gpu"],car:["engine"]};
const ACTIONS=[
 ["learn",'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5V5.5M8 7h8M8 11h6"/>'],
 ["diagnose",'<path d="M3 12h4l2-6 4 12 2-6h6"/>'],
 ["repair",'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
 ["lesson",'<path d="M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8 11h8M8 15h5"/>'],
 ["tanya",'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>']
];
const ICO={close:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12l5 5 9-10"/>',warn:'<path d="M12 3l10 18H2zM12 10v5M12 18v.5"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',send:'<path d="M4 12l16-8-6 16-2-7z"/>',slides:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',plus:'<path d="M12 5v14M5 12h14"/>',reset:'<path d="M4 4v6h6M20 12a8 8 0 1 1-2.3-5.7L20 8"/>'};
const ico=(k,c="")=>`<svg class="ico ${c}" viewBox="0 0 24 24">${ICO[k]||k}</svg>`;

/* ======================= STATE & HELPERS ======================= */
let account=null, scanId=null, photo=null, offline=false, chatBusy=false;
const state={lang:"bm",mode:"circuit",sample:"pi",scanned:false,scanning:false,action:null,part:null,used:0,lvl:0,diag:null,quiz:{},steps:new Set(),chat:[],listening:false};
try{const l=localStorage.getItem("cc-lang");if(l==="en"||l==="bm")state.lang=l}catch(e){}
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep=ms=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,40):ms));
const $=s=>document.querySelector(s);
const L=v=>v==null?"":(typeof v==="object"&&!Array.isArray(v)&&"en" in v)?v[state.lang]:v;
const t=(k,vars)=>{let s=U[k]?U[k][state.lang]:k;if(vars)for(const x in vars)s=s.split("{"+x+"}").join(vars[x]);return s};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cur=()=>S[state.sample];
let scanSeq=0,toastT=0;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),3200)}

/* ======================= STATIC TEXT ======================= */
function renderStatic(){
  document.documentElement.lang=state.lang==="bm"?"ms":"en";
  document.querySelectorAll("[data-i18n]").forEach(el=>{if(el.id==="scanTxt")return;el.textContent=t(el.dataset.i18n)});
  document.querySelectorAll("[data-i18n-title]").forEach(el=>{el.title=t(el.dataset.i18nTitle);el.setAttribute("aria-label",t(el.dataset.i18nTitle))});
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===state.lang));
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===state.mode));
  $("#scanTxt").textContent=state.scanned?t("rescan"):t("scan");
  $("#moreModes").title=t("more_tip");
}
function setLang(l){
  state.lang=l;if(account&&!offline)api("/language",{language:l}).catch(()=>{});try{localStorage.setItem("cc-lang",l)}catch(e){}
  renderStatic();renderSamples();setStatus();renderLabelsText();renderLegend();
  if(!state.scanning){renderSummary(true);renderResearch(true)}
  renderActions();renderPanel(false);if(state.part!=null)renderDrawer();
}

/* ======================= SAMPLES / STAGE ======================= */
function renderSamples(){
  $("#samples").innerHTML=MODES[state.mode].map(id=>`<button class="chip" data-sample="${id}" aria-pressed="${id===state.sample}">${esc(L(S[id].chip))}</button>`).join("");
}
function setStatus(){
  const s=$("#status");const n=cur().parts.length;
  s.textContent=state.scanning?(state.phase==="find"?t("status_finding"):t("status_scanning")):state.scanned?t("status_done",{n}):t("status_ready");
}
function setSample(id){
  stopVoice();stopCamera();photo=null;scanId=null;offline=false;scanSeq++;state.sample=id;state.scanned=false;state.scanning=false;state.action=null;state.diag=null;state.quiz={};state.steps=new Set();state.chat=[];state.listening=false;
  closePart();
  $("#img").innerHTML=cur().svg();$("#ov").innerHTML="";$("#ov").classList.remove("dim");$("#labels").innerHTML="";$("#legend").innerHTML="";
  $("#stage").classList.remove("scanning");$("#tapHint").classList.remove("on");
  $("#panel").hidden=true;
  renderSamples();setStatus();renderSummary(true);renderResearch(true);renderActions();renderStatic();
  $("#scanBtn").classList.add("pulse");$("#scanBtn").disabled=false;
}
function setMode(m){if(m===state.mode)return;state.mode=m;setSample(MODES[m][0])}

function elbow(p){const[x,y]=p.pt,[ex,ey]=p.end;const k=26;
  if(p.side==="l")return[ex+k,ey];if(p.side==="r")return[ex-k,ey];if(p.side==="t")return[ex,ey+k];return[ex,ey-k]}
const TF={l:"translate(-100%,-50%)",r:"translate(0,-50%)",t:"translate(-50%,-100%)",b:"translate(-50%,0)"};
function drawPart(i,animate){
  const p=cur().parts[i],ns="http://www.w3.org/2000/svg",ov=$("#ov");
  const g=document.createElementNS(ns,"g");g.dataset.i=i;
  const e=elbow(p);
  const path=document.createElementNS(ns,"path");path.setAttribute("d",`M${p.pt[0]} ${p.pt[1]} L${e[0]} ${e[1]} L${p.end[0]} ${p.end[1]}`);
  const ring=document.createElementNS(ns,"circle");ring.setAttribute("class","ring");ring.setAttribute("cx",p.pt[0]);ring.setAttribute("cy",p.pt[1]);ring.setAttribute("r",6);
  const dot=document.createElementNS(ns,"circle");dot.setAttribute("class","pt pop");dot.setAttribute("cx",p.pt[0]);dot.setAttribute("cy",p.pt[1]);dot.setAttribute("r",6.5);
  const core=document.createElementNS(ns,"circle");core.setAttribute("class","core pop");core.setAttribute("cx",p.pt[0]);core.setAttribute("cy",p.pt[1]);core.setAttribute("r",2.4);
  g.append(path,ring,dot,core);ov.append(g);
  if(animate&&!reduce){const len=path.getTotalLength();path.style.strokeDasharray=len;path.style.strokeDashoffset=len;path.getBoundingClientRect();path.style.transition="stroke-dashoffset .5s ease-out .15s";path.style.strokeDashoffset=0}
  const b=document.createElement("button");b.className="lbl";b.dataset.side=p.side;b.dataset.part=i;
  b.style.left=(p.end[0]/8)+"%";b.style.top=(p.end[1]/5)+"%";b.style.setProperty("--tf",TF[p.side]);
  b.innerHTML=`<span class="n">${i+1}</span><span class="t">${esc(L(p.name))}</span>`;
  $("#labels").append(b);
  setTimeout(()=>b.classList.add("on"),animate?560:0);
}
function renderLabelsText(){document.querySelectorAll(".lbl").forEach(b=>{b.querySelector(".t").textContent=L(cur().parts[+b.dataset.part].name)})}
function renderLegend(){
  if(!state.scanned){$("#legend").innerHTML="";return}
  $("#legend").innerHTML=cur().parts.map((p,i)=>`<button data-part="${i}"><span class="n">${i+1}</span><span>${esc(L(p.name))}</span></button>`).join("");
}

/* ======================= SCAN SEQUENCE ======================= */
async function runScan(){
  if(state.scanning)return;
  const id=++scanSeq;let s=cur();
  closePart();state.scanned=false;state.scanning=true;state.phase="scan";state.action=null;state.diag=null;state.quiz={};state.steps=new Set();state.chat=[];
  $("#ov").innerHTML="";$("#labels").innerHTML="";$("#legend").innerHTML="";$("#panel").hidden=true;$("#tapHint").classList.remove("on");
  $("#scanBtn").classList.remove("pulse");$("#scanBtn").disabled=true;
  const st=$("#stage");st.classList.remove("scanning");void st.offsetWidth;st.classList.add("scanning");
  setStatus();renderSummary(true);renderResearch(true);renderActions();
  try {
    let result=null;
    await events('/scan',{...(photo?{image:photo}:{preset:state.sample}),mode:state.mode,language:state.lang},(event,data)=>{
      if(event==='scan')result=data;
    });
    if(id!==scanSeq)return;
    if(!result)throw new Error('No scan result');
    scanId=result.scanId;offline=false;setUsage(result.usage);
    if(photo){ S.live=fromScan(result.scan);s=S.live;state.sample='live'; }
    savedBadge(result.saved);
  } catch(error) {
    if(id!==scanSeq)return;
    if(!photo && !(error instanceof ApiError)) { offline=true;scanId=null;savedBadge(true);toast(state.lang==='bm'?'Luar talian · hasil tersimpan':'Offline · saved result'); }
    else {state.scanning=false;st.classList.remove('scanning');$('#scanBtn').disabled=false;renderActions();setStatus();handleError(error);return;}
  }
  await sleep(250);if(id!==scanSeq)return;
  state.phase="find";setStatus();
  for(let i=0;i<s.parts.length;i++){drawPart(i,true);await sleep(300);if(id!==scanSeq)return}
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
  }catch(error){if(id===scanSeq)toast(error.message);}
  if(id!==scanSeq)return;
  $('#researchHead').textContent=t('research_done',{n:s.sources.length});
  await sleep(250);if(id!==scanSeq)return;
  renderActions(true);$("#scanBtn").disabled=false;
}
function srcHTML([d,tt,url]){return `<a class="src" href="${esc(safeURL(url||"https://"+d))}" target="_blank" rel="noopener noreferrer"><span class="fav">${esc(d[0].toUpperCase())}</span><span style="min-width:0"><span class="dm">${esc(d)}</span><span class="tt">${esc(tt)}</span></span></a>`}
function renderSummary(){
  const el=$("#summary");el.classList.remove("caret");
  if(state.scanned){el.classList.remove("wait");el.textContent=L(cur().summary)}else{el.classList.add("wait");el.textContent=t("summary_wait")}
}
function renderResearch(){
  const s=cur();
  if(state.scanned){$("#research").innerHTML=`<ul class="queries">${s.queries.map(q=>`<li>${ico("check","done-tick")}<span>${esc(q)}</span></li>`).join("")}</ul><div class="sources">${s.sources.map(srcHTML).join("")}</div>`;$("#researchHead").textContent=t("research_done",{n:s.sources.length})}
  else{$("#research").innerHTML=`<p class="research-empty">${esc(t("research_wait"))}</p>`;$("#researchHead").textContent=t("research")}
}
function updateUsage(){const max=account?.usage?.scanLimit;$('#usageNum').textContent=state.used+'/'+(max===null?'∞':max||60);$('#usageBar').style.width=max===null?'100%':Math.min(100,state.used/(max||60)*100)+'%';}

/* ======================= ACTIONS ======================= */
function renderActions(animate){
  const on=state.scanned&&!state.scanning;
  $("#actions").innerHTML=ACTIONS.map(([k,path],i)=>`<button class="act ${k==="tanya"?"tanya":""} ${animate?"ready":""}" style="${animate?`animation-delay:${i*80}ms`:""}" data-action="${k}" ${on?"":"disabled"} aria-pressed="${state.action===k}">
    <span class="ic"><svg class="ico" viewBox="0 0 24 24">${path}</svg></span><span style="min-width:0"><b>${esc(t(k))}</b><small>${esc(t(k+"_sub"))}</small></span></button>`).join("");
}
async function openAction(k,opts={}){
  if(!state.scanned)return;
  if(k!=='tanya'&&!offline){
    const seq=scanSeq;$('#panel').hidden=false;$('#panel').innerHTML=head(k)+`<p class="prose">${esc(t('thinking'))}</p>`;
    try {await events('/action/'+k,{scanId,language:state.lang},(event,data)=>{if(event==='result'&&seq===scanSeq){cur()[k==='diagnose'?'diag':k]=data.content;}});}
    catch(error){handleError(error);$('#panel').hidden=true;return;}
    if(seq!==scanSeq)return;
  }
  if(state.action!==k){state.action=k;if(k==="diagnose")state.diag={a1:null,a2:null,done:false};}
  if(k==="tanya"&&!state.chat.length)state.chat=[{who:"bot",text:{en:t2("chat_hello","en"),bm:t2("chat_hello","bm")}}];
  renderActions();renderPanel(true);
  if(opts.ask)setTimeout(()=>sendChat(opts.ask.q,opts.ask.a),400);
}
function t2(k,lang){const s=cur();return U[k][lang].split("{thing}").join(s.thing[lang])}
function head(k){const path=ACTIONS.find(a=>a[0]===k)[1];return `<div class="panel-head"><span class="ic"><svg class="ico" viewBox="0 0 24 24">${path}</svg></span><h2>${esc(t(k))}</h2><button class="iconbtn" data-act="closePanel" aria-label="${esc(t("close"))}">${ico("close")}</button></div>`}
function renderPanel(scroll){
  const P=$("#panel");const k=state.action;
  if(!k||!state.scanned){P.hidden=true;return}
  const s=cur();let h=head(k);
  if(k==="learn"){
    h+=`<div class="seg" role="group">${[0,1,2].map(i=>`<button data-act="lvl" data-v="${i}" aria-pressed="${state.lvl===i}">${esc(t("lvl"+i))}</button>`).join("")}</div>
      <p class="prose">${esc(L(s.learn.lv[state.lvl]))}</p><div class="sub">${esc(t("key_ideas"))}</div>
      <div class="keys">${L(s.learn.keys).map(x=>`<span class="key">${esc(x)}</span>`).join("")}</div>`;
  }
  if(k==="diagnose"){
    const d=state.diag,D=s.diag;
    h+=`<div class="chat">`+bot(L(D.q1));
    if(d.a1==null)h+=`<div class="opts">${L(D.o1).map((o,i)=>`<button class="opt" data-act="d1" data-v="${i}">${esc(o)}</button>`).join("")}</div>`;
    else{h+=me(L(D.o1)[d.a1])+bot(L(D.q2));
      if(d.a2==null)h+=`<div class="opts">${L(D.o2).map((o,i)=>`<button class="opt" data-act="d2" data-v="${i}">${esc(o)}</button>`).join("")}</div>`;
      else{h+=me(L(D.o2)[d.a2]);
        if(!d.done)h+=`<div class="bub bot"><span class="who">Cikgu Claude</span><span class="dots"><i></i><i></i><i></i></span> <span style="color:var(--muted);font-size:.88rem">${esc(t("thinking"))}</span></div>`;
        else{const R=D.res[d.a1];
          h+=`<div class="bub bot" style="max-width:100%;width:100%"><span class="who">${esc(t("diag_result"))}</span><div class="causes">${R.c.map(([c,p])=>`<div class="cause"><span>${esc(L(c))}</span><b>${p}%</b><div class="bar"><i style="--w:${p}%"></i></div></div>`).join("")}</div>
          <div class="callout">${ico("check")}<span><b>${esc(t("check_first"))}</b> ${esc(L(R.check))}</span></div></div>
          <div class="panel-foot"><button class="btn" data-act="d0">${ico("reset")}${esc(t("restart"))}</button><button class="btn" data-act="go" data-v="repair">${esc(t("repair"))} →</button></div>`;}
      }}
    h+=`</div>`;
  }
  if(k==="repair"){
    const R=s.repair,st=L(R.steps),n=st.length,dn=state.steps.size;
    h+=`<p class="meta" style="font-family:var(--f-display);font-size:1.12rem;color:var(--fg);font-weight:600">${esc(L(R.title))}</p>
      <div class="pills"><span class="pill">${esc(t("r_time"))}: <b>${R.time} ${esc(t("min"))}</b></span><span class="pill">${esc(t("r_level"))}: <b>${esc(L(R.level))}</b></span></div>
      <div class="callout warn">${ico("warn")}<span><b>${esc(t("safety"))}</b> ${esc(L(R.safety))}</span></div>
      <div class="sub">${esc(t("tools"))}</div><div class="keys">${L(R.tools).map(x=>`<span class="key">${esc(x)}</span>`).join("")}</div>
      <div class="sub">${esc(t("steps_done",{a:dn,b:n}))}</div><div class="progress"><i style="width:${dn/n*100}%"></i></div>
      <ol class="steps">${st.map((x,i)=>`<li><button data-act="step" data-v="${i}" class="${state.steps.has(i)?"done":""}"><span class="box">${state.steps.has(i)?"✓":i+1}</span><span class="txt">${safeMarkup(x)}</span></button></li>`).join("")}</ol>`;
    if(R.tests)h+=`<div class="sub">${state.lang==="bm"?"Ujian pengesahan":"Verification tests"}</div><ol class="obj">${L(R.tests).map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`;
  }
  if(k==="lesson"){
    const Ls=s.lesson;
    h+=`<p class="meta" style="font-family:var(--f-display);font-size:1.15rem;color:var(--fg);font-weight:600;margin-bottom:4px">${esc(L(Ls.title))}</p><p class="meta">${esc(L(Ls.meta))}</p>
      <div class="sub">${esc(t("objectives"))}</div><ol class="obj">${L(Ls.obj).map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
      <div class="sub">${esc(t("flow"))}</div><div class="flow">${Ls.flow.map(([m,x])=>`<div><time>${m} ${esc(t("min"))}</time><span>${esc(L(x))}</span></div>`).join("")}</div>
      <div class="sub">${esc(t("quiz"))}</div><div class="quiz">${Ls.quiz.map((q,qi)=>{const a=state.quiz[qi];
        return `<div class="q"><p>${qi+1}. ${esc(L(q.q))}</p><div class="qo">${L(q.o).map((o,oi)=>{let c="";if(a!=null){if(oi===q.a)c="right";else if(oi===a)c="wrong"}return `<button data-act="quiz" data-q="${qi}" data-v="${oi}" class="${c}">${esc(o)}</button>`}).join("")}</div>${a!=null?`<div class="fb">${esc(a===q.a?t("correct"):t("wrong"))}</div>`:""}</div>`}).join("")}</div>
      <div class="panel-foot"><button class="btn" data-act="export">${ico("slides")}${esc(t("export"))}</button><button class="btn" data-act="moreQuiz">${ico("plus")}${esc(t("new_quiz"))}</button></div>`;
  }
  if(k==="tanya"){
    h+=`<div class="chatlog" id="chatlog">${state.chat.map(m=>m.who==="bot"?bot(m.typing?null:L(m.text)):me(L(m.text))).join("")}</div>
      <form class="composer" id="composer">
        <button type="button" class="mic ${state.listening?"live":""}" data-act="mic" aria-label="Mic">${ico("mic")}</button>
        ${state.listening?`<div class="wave"><span>${esc(t("listening"))}</span>${Array.from({length:28},(_,i)=>`<i style="animation-delay:${(i*53)%600}ms"></i>`).join("")}</div>`:`<input id="chatIn" autocomplete="off" placeholder="${esc(t("chat_ph"))}">`}
        <button type="submit" class="btn btn-primary send">${ico("send")}<span>${esc(t("send"))}</span></button>
      </form><p class="voice-note">${esc(t("voice_note"))}</p>`;
  }
  P.innerHTML=h;P.hidden=false;
  const log=$("#chatlog");if(log)log.scrollTop=log.scrollHeight;
  if(scroll)P.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
}
const bot=txt=>`<div class="bub bot"><span class="who">Cikgu Claude</span>${txt==null?`<span class="dots"><i></i><i></i><i></i></span>`:`<span class="bt">${esc(txt)}</span>`}</div>`;
const me=txt=>`<div class="bub me">${esc(txt)}</div>`;

/* chat */
async function sendChat(q){
  if(chatBusy)return;
  const question=L(q),seq=scanSeq,history=state.chat.filter(m=>!m.typing).slice(-18).map(m=>({role:m.who==='me'?'user':'assistant',content:L(m.text)}));
  chatBusy=true;state.chat.push({who:'me',text:question});const answer={who:'bot',text:'',typing:true};state.chat.push(answer);renderPanel(false);
  try{
    if(offline){answer.text=state.lang==='bm'?'Luar talian. Jawapan contoh tersimpan: ':'Offline. Saved example answer: ';answer.text+=L(cur().tanya.a);answer.typing=false;}
    else await events('/chat',{scanId,language:state.lang,message:question,history,research:state.research},(event,data)=>{
      if(seq!==scanSeq)return;
      if(event==='text'){answer.text+=data.text;answer.typing=false;}
      if(event==='result'){answer.text=data.text;answer.typing=false;}
      if(event==='usage')setUsage(data);
      renderPanel(false);
    });
  }catch(error){if(seq===scanSeq){answer.text=error.message;answer.typing=false;handleError(error);}}
  finally{chatBusy=false;if(seq===scanSeq)renderPanel(false);}
}
async function micFlow(){
  if(state.listening){stopVoice();return;}
  if(chatBusy)return;
  try{
    await record(async audio=>{
      state.listening=false;renderPanel(false);
      try{const form=new FormData();form.append('audio',audio,'voice.'+(audio.type.includes('mp4')?'mp4':'webm'));const result=await api('/transcribe',form);setUsage(result.usage);const input=$('#chatIn');if(input){input.value=result.text;input.focus();}}
      catch(error){handleError(error);}
    },error=>{state.listening=false;renderPanel(false);handleError(error);});
    state.listening=true;renderPanel(false);
  }catch(error){state.listening=false;renderPanel(false);handleError(error);}
}

/* ======================= PART DRAWER ======================= */
async function openPart(i){
  if(!offline&&state.sample==='live'){
    const seq=scanSeq;
    try{await events('/part',{scanId,language:state.lang,partId:cur().parts[i].id},(event,data)=>{if(event==='result'&&seq===scanSeq)Object.assign(cur().parts[i],data.content);});}
    catch(error){handleError(error);return;}
    if(seq!==scanSeq)return;
  }
  state.part=i;renderDrawer();$("#drawer").classList.add("open");$("#scrim").classList.add("on");
  document.querySelectorAll(".lbl").forEach(b=>b.classList.toggle("active",+b.dataset.part===i));
  $("#ov").classList.add("dim");document.querySelectorAll("#ov g").forEach(g=>g.classList.toggle("active",+g.dataset.i===i));
}
function closePart(){
  state.part=null;$("#drawer").classList.remove("open");$("#scrim").classList.remove("on");
  document.querySelectorAll(".lbl.active").forEach(b=>b.classList.remove("active"));$("#ov").classList.remove("dim");
}
function renderDrawer(){
  const s=cur(),i=state.part,p=s.parts[i];
  $("#drawer").innerHTML=`<div class="dr-head"><span class="n">${i+1}</span><div style="min-width:0"><h3>${esc(L(p.name))}</h3><small>${esc(t("part_of",{n:i+1,m:s.parts.length}))} · ${esc(L(s.chip))}</small></div><button class="iconbtn" data-act="closePart" aria-label="${esc(t("close"))}">${ico("close")}</button></div>
    <div class="sub">${esc(t("part_role"))}</div><p class="prose" style="margin:0">${esc(L(p.role))}</p>
    <div class="sub">${esc(t("part_specs"))}</div><table class="specs">${p.specs.map(([ke,kb,v])=>`<tr><th>${esc(state.lang==="bm"?kb:ke)}</th><td>${esc(L(v))}</td></tr>`).join("")}</table>
    <div class="sub">${esc(t("part_faults"))}</div><ul class="faults">${L(p.faults).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <div class="callout tip">${ico("bulb")}<span><b>${esc(t("part_tip"))}</b> ${esc(L(p.tip))}</span></div>
    <div class="panel-foot"><button class="btn btn-primary" data-act="askPart">${ico("mic")}${esc(t("ask_part"))}</button><button class="btn" data-act="closePart">${esc(t("close"))}</button></div>`;
}

/* ======================= EVENTS ======================= */
document.addEventListener("click",e=>{
  const lb=e.target.closest("[data-lang]");if(lb){setLang(lb.dataset.lang);return}
  const md=e.target.closest("[data-mode]");if(md){setMode(md.dataset.mode);return}
  const sm=e.target.closest("[data-sample]");if(sm){if(sm.dataset.sample!==state.sample)setSample(sm.dataset.sample);return}
  const pb=e.target.closest("[data-part]");if(pb&&state.scanned){openPart(+pb.dataset.part);return}
  const ab=e.target.closest("[data-action]");if(ab&&!ab.disabled){openAction(ab.dataset.action);return}
  const a=e.target.closest("[data-act]");if(!a)return;
  const v=a.dataset.v!=null?+a.dataset.v:null,act=a.dataset.act;
  if(act==="closePanel"){state.action=null;renderActions();$("#panel").hidden=true}
  if(act==="lvl"){state.lvl=v;renderPanel(false)}
  if(act==="d1"){state.diag.a1=v;renderPanel(false)}
  if(act==="d2"){state.diag.a2=v;renderPanel(false);const id=scanSeq;setTimeout(()=>{if(id!==scanSeq||state.action!=="diagnose"||!state.diag)return;state.diag.done=true;renderPanel(false)},reduce?50:1300)}
  if(act==="d0"){state.diag={a1:null,a2:null,done:false};renderPanel(false)}
  if(act==="go"){openAction(a.dataset.v)}
  if(act==="step"){state.steps.has(v)?state.steps.delete(v):state.steps.add(v);renderPanel(false)}
  if(act==="quiz"){const q=+a.dataset.q;if(state.quiz[q]==null){state.quiz[q]=v;renderPanel(false)}}
  if(act==="moreQuiz"){moreQuiz();return;}
  if(act==="export")toast(t("toast_export"));
  if(act==="mic")micFlow();
  if(act==="closePart")closePart();
  if(act==="askPart"){const p=cur().parts[state.part];closePart();
    const q={en:`Tell me more about the ${p.name.en}. What should my students know?`,bm:`Terangkan lebih lanjut tentang ${p.name.bm}. Apa yang pelajar saya perlu tahu?`};
    const ans={en:`${p.role.en} ${p.tip.en}`,bm:`${p.role.bm} ${p.tip.bm}`};
    openAction("tanya",{ask:{q,a:ans}})}
});
document.addEventListener("submit",e=>{
  e.preventDefault();
  if(e.target.id==="loginForm"){login();return}
  if(e.target.id==="composer"){const inp=$("#chatIn");if(!inp)return;const v=inp.value.trim();if(!v)return;
    sendChat(v)}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&state.part!=null)closePart()});
$("#scrim").addEventListener("click",closePart);

$('#logoutBtn').addEventListener('click',async()=>{
  try{await api('/logout',{});sessionStorage.removeItem('cc-session');account=null;stopVoice();stopCamera();setSample('pi');$('#app').hidden=true;$('#login').hidden=false;$('#p').value='';}
  catch(error){handleError(error);}
});
$("#scanBtn").addEventListener("click",runScan);
$('#snapBtn').addEventListener('click',async()=>{
  try{const video=$('#img video');
    if(video){photo=capture(video);stopCamera();$('#img').innerHTML=`<img src="${photo}" alt="Captured photo">`;const flash=$('#flash');flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');}
    else {setSample(state.mode==='car'?'engine':'pi');await camera($('#img'));}
  }catch(error){handleError(error);}
});
$('#switchCamera').addEventListener('click',async()=>{try{await camera($('#img'),true);}catch(error){handleError(error);}});
$('#uploadBtn').addEventListener('click',()=>$('#photoInput').click());
$('#photoInput').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try{const image=await upload(file);setSample(state.mode==='car'?'engine':'pi');photo=image;$('#img').innerHTML=`<img src="${photo}" alt="Uploaded photo">`;savedBadge(false);}catch(error){handleError(error);}finally{event.target.value='';}
});
$("#moreModes").addEventListener("click",()=>toast(t("more_tip")));
$("#fsBtn").addEventListener("click",()=>{const d=document.documentElement;
  if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen();return}
  try{const r=d.requestFullscreen&&d.requestFullscreen();if(r&&r.catch)r.catch(()=>toast(t("toast_fs")));else if(!r)toast(t("toast_fs"))}catch(err){toast(t("toast_fs"))}});
function enterApp(){$("#login").hidden=true;$("#app").hidden=false;window.scrollTo(0,0)}

/* ======================= BOOT ======================= */
renderStatic();updateUsage();setSample('pi');
api('/me').then(data=>{account=data;setUsage(data.usage);enterApp();rememberSession();}).catch(error=>{
  if(!(error instanceof ApiError)){try{const cached=JSON.parse(sessionStorage.getItem('cc-session'));if(cached&&Date.now()-cached.at<86400000){account=cached.account;setUsage(account.usage);offline=true;enterApp();}}catch{}}
});
if('serviceWorker' in navigator&&!import.meta.env.DEV)navigator.serviceWorker.register('/sw.js').catch(()=>{});

function handleError(error){toast(error.message||'Request failed');if(error instanceof ApiError&&error.status===401){$('#app').hidden=true;$('#login').hidden=false;}}
function setUsage(value){if(account)account.usage=value;state.used=value.scans;updateUsage();}
function rememberSession(){try{sessionStorage.setItem('cc-session',JSON.stringify({account,at:Date.now()}));}catch{}}
async function login(){
 const button=$('#loginForm button[type="submit"]');button.disabled=true;$('#loginError').hidden=true;
 try{account=await api('/login',{username:$('#u').value.trim(),password:$('#p').value});setUsage(account.usage);$('#p').value='';rememberSession();enterApp();}
 catch(error){$('#loginError').textContent=error.message;$('#loginError').hidden=false;}finally{button.disabled=false;}
}
function safeURL(value){try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'#';}catch{return '#';}}
function safeMarkup(value){return esc(value).replace(/&lt;code&gt;(.*?)&lt;\/code&gt;/g,'<code>$1</code>');}
function savedBadge(saved){$('.hud-r').textContent=saved?(state.lang==='bm'?'Hasil tersimpan':'Saved result'):(state.lang==='bm'?'Foto anda':'Your photo');}
function addSearch(query){const li=document.createElement('li');li.innerHTML=ico('check','done-tick')+'<span>'+esc(query)+'</span>';$('#q')?.append(li);}
function addSource(source){const entry=[source.site,source.title,source.url];if(state.sample==='live')cur().sources.push(entry);$('#src')?.insertAdjacentHTML('beforeend',srcHTML(entry));}
function fromScan(scan){
 const bi=text=>({bm:text,en:text}),counts={l:0,r:0};
 const parts=scan.parts.map(p=>{const index=counts[p.label_side]++;return {...p,pt:[p.point.x*800,p.point.y*500],end:[p.label_side==='l'?170:630,70+index*110],side:p.label_side,name:bi(p.name),role:bi(p.short_role),specs:[],faults:{bm:[],en:[]},tip:bi('')};});
 return {chip:scan.object_name,thing:bi(scan.object_name),summary:bi(scan.summary),parts,queries:scan.search_queries,sources:[],mode:scan.mode,svg:()=>'',tanya:{q:bi(''),a:bi('')},learn:null,diag:null,repair:null,lesson:null};
}
async function moreQuiz(){
 if(offline){toast(state.lang==='bm'?'Soalan baharu memerlukan internet':'New questions require internet');return;}
 try{await events('/action/lesson',{scanId,language:state.lang,moreQuiz:true},(event,data)=>{if(event==='result'){if(data.saved){toast(state.lang==='bm'?'Gunakan imbasan langsung untuk soalan baharu':'Use a live scan to generate new questions');return;}cur().lesson.quiz.push(...data.content.quiz);renderPanel(false);}});}catch(error){handleError(error);}
}
