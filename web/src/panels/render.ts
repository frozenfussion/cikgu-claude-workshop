export function createPanelRenderer(context:Record<string,any>){
 const {state,cur,head,esc,t,L,ico,bot,me,reduce,$,markdown,markdownInline,chatPending}=context;
return function renderPanel(scroll=false){
  const P=$("#panel");const k=state.action;P.dataset.panelAction=k||'';
  const draft=$("#chatIn")?.value??state.chatDraft??'';state.chatDraft=draft;
  if(!k||!state.scanned){P.hidden=true;return}
  const s=cur();let h=head(k);
  if(k==="learn"){
    h+=`<div class="seg" role="group">${[0,1,2].map(i=>`<button data-act="lvl" data-v="${i}" aria-pressed="${state.lvl===i}">${esc(t("lvl"+i))}</button>`).join("")}</div>
      <div class="prose markdown">${markdown(L(s.learn.lv[state.lvl]))}</div><div class="sub">${esc(t("key_ideas"))}</div>
      <div class="keys">${L(s.learn.keys).map((x:any)=>`<span class="key">${esc(x)}</span>`).join("")}</div>`;
  }
  if(k==="diagnose"){
    const d=state.diag,D=s.diag;
    h+=`<div class="chat">`+bot(L(D.q1));
    if(d.a1==null)h+=`<div class="opts">${L(D.o1).map((o:any,i:number)=>`<button class="opt" data-act="d1" data-v="${i}">${esc(o)}</button>`).join("")}</div>`;
    else{h+=me(L(D.o1)[d.a1])+bot(L(D.q2));
      if(d.a2==null)h+=`<div class="opts">${L(D.o2).map((o:any,i:number)=>`<button class="opt" data-act="d2" data-v="${i}">${esc(o)}</button>`).join("")}</div>`;
      else{h+=me(L(D.o2)[d.a2]);
        if(!d.done)h+=`<div class="bub bot"><span class="who">Cikgu Claude</span><span class="dots"><i></i><i></i><i></i></span> <span style="color:var(--muted);font-size:.88rem">${esc(t("thinking"))}</span></div>`;
        else{const R=D.res[d.a1];
          h+=`<div class="bub bot" style="max-width:100%;width:100%"><span class="who">${esc(t("diag_result"))}</span><div class="causes">${R.c.map(([c,p]:any[])=>`<div class="cause"><span>${esc(L(c))}</span><b>${p}%</b><div class="bar"><i style="--w:${p}%"></i></div></div>`).join("")}</div>
          <div class="callout">${ico("check")}<div class="markdown">${markdown('**'+t("check_first")+'** '+L(R.check))}</div></div></div>
          <div class="panel-foot"><button class="btn" data-act="d0">${ico("reset")}${esc(t("restart"))}</button><button class="btn" data-act="go" data-v="repair">${esc(t("repair"))} →</button></div>`;}
      }}
    h+=`</div>`;
  }
  if(k==="repair"){
    const R=s.repair,st=L(R.steps),n=st.length,dn=state.steps.size;
    h+=`<p class="meta" style="font-family:var(--f-display);font-size:1.12rem;color:var(--fg);font-weight:600">${esc(L(R.title))}</p>
      <div class="pills"><span class="pill">${esc(t("r_time"))}: <b>${R.time} ${esc(t("min"))}</b></span><span class="pill">${esc(t("r_level"))}: <b>${esc(L(R.level))}</b></span></div>
      <div class="callout warn">${ico("warn")}<div class="markdown">${markdown('**'+t("safety")+'** '+L(R.safety))}</div></div>
      <div class="sub">${esc(t("tools"))}</div><div class="keys">${L(R.tools).map((x:any)=>`<span class="key">${esc(x)}</span>`).join("")}</div>
      <div class="sub">${esc(t("steps_done",{a:dn,b:n}))}</div><div class="progress"><i style="width:${dn/n*100}%"></i></div>
      <ol class="steps">${st.map((x:any,i:number)=>`<li><button data-act="step" data-v="${i}" class="${state.steps.has(i)?"done":""}"><span class="box">${state.steps.has(i)?"✓":i+1}</span><span class="txt markdown">${markdown(x)}</span></button></li>`).join("")}</ol>`;
    if(R.tests)h+=`<div class="sub">${esc(t("verification_tests"))}</div><ol class="obj">${L(R.tests).map((x:any)=>`<li class="markdown">${markdown(x)}</li>`).join("")}</ol>`;
  }
  if(k==="lesson"){
    const Ls=s.lesson;
    h+=`<p class="meta" style="font-family:var(--f-display);font-size:1.15rem;color:var(--fg);font-weight:600;margin-bottom:4px">${esc(L(Ls.title))}</p><p class="meta">${esc(L(Ls.meta))}</p>
      <div class="sub">${esc(t("objectives"))}</div><ol class="obj">${L(Ls.obj).map((x:any)=>`<li class="markdown">${markdown(x)}</li>`).join("")}</ol>
      <div class="sub">${esc(t("flow"))}</div><div class="flow">${Ls.flow.map(([m,x]:any[])=>`<div><time>${m} ${esc(t("min"))}</time><section class="markdown">${markdown(L(x))}</section></div>`).join("")}</div>
      <div class="sub">${esc(t("quiz"))}</div><div class="quiz">${Ls.quiz.map((q:any,qi:number)=>{const a=state.quiz[qi];
        return `<div class="q"><p>${qi+1}. ${markdownInline(L(q.q))}</p><div class="qo">${L(q.o).map((o:any,oi:number)=>{let c="";if(a!=null){if(oi===q.a)c="right";else if(oi===a)c="wrong"}return `<button data-act="quiz" data-q="${qi}" data-v="${oi}" class="${c}">${esc(o)}</button>`}).join("")}</div>${a!=null?`<div class="fb">${esc(a===q.a?t("correct"):t("wrong"))}</div>`:""}</div>`}).join("")}</div>
      <div class="panel-foot"><button class="btn" data-act="export" title="${esc(t("toast_export"))}">${ico("slides")}${esc(t("export"))}</button><button class="btn" data-act="moreQuiz">${ico("plus")}${esc(t("new_quiz"))}</button><button class="btn" data-act="printLesson" title="${esc(t("pdf_hint"))}">${ico("slides")}${esc(t("download_pdf"))}</button></div>`;
  }
  if(k==="tanya"){
    h+=`<div class="chatlog" id="chatlog">${state.chat.map((m:any)=>m.who==="bot"?bot(m.typing?null:L(m.text)):me(L(m.text))).join("")}</div>
      <form class="composer" id="composer">
        <button type="button" class="mic ${state.listening?"live":""}" data-act="mic" aria-label="${esc(t(state.listening?'stop_recording':'record_voice'))}" ${chatPending()?"disabled":""}>${ico("mic")}</button>
        ${state.listening?`<div class="wave"><span>${esc(t("listening"))}</span>${Array.from({length:28},(_,i)=>`<i style="animation-delay:${(i*53)%600}ms"></i>`).join("")}</div>`:`<input id="chatIn" value="${esc(draft)}" autocomplete="off" placeholder="${esc(t("chat_ph"))}">`}
        <button type="submit" class="btn btn-primary send" ${chatPending()||state.listening?"disabled":""}>${ico("send")}<span>${esc(t("send"))}</span></button>
      </form><p class="voice-note">${esc(t("voice_note"))}</p>`;
  }
  P.innerHTML=h;P.hidden=false;
  const log=$("#chatlog");if(log)log.scrollTop=log.scrollHeight;
  if(scroll)window.scrollTo({top:Math.max(0,P.getBoundingClientRect().top+window.scrollY-$(".top").getBoundingClientRect().height-16),behavior:reduce?"instant":"smooth"});
}

}
