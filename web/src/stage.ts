import type {StagePart} from './types.js';
const $=(selector:string):any=>document.querySelector(selector);
function elbow(p:StagePart){const[x,y]=p.pt,[ex,ey]=p.end;const k=26;
  if(p.side==="l")return[ex+k,ey];if(p.side==="r")return[ex-k,ey];if(p.side==="t")return[ex,ey+k];return[ex,ey-k]}
const TF:Record<string,string>={l:"translate(-100%,-50%)",r:"translate(0,-50%)",t:"translate(-50%,-100%)",b:"translate(-50%,0)"};
export function drawPart(p:StagePart,i:number,animate:boolean,reduce:boolean,label:string){
  const ns="http://www.w3.org/2000/svg",ov=$("#ov");
  const g=document.createElementNS(ns,"g");g.dataset.i=String(i);
  const e=elbow(p);
  const path=document.createElementNS(ns,"path");path.setAttribute("d",`M${p.pt[0]} ${p.pt[1]} L${e[0]} ${e[1]} L${p.end[0]} ${p.end[1]}`);
  const ring=document.createElementNS(ns,"circle");ring.setAttribute("class","ring");ring.setAttribute("cx",String(p.pt[0]));ring.setAttribute("cy",String(p.pt[1]));ring.setAttribute("r","6");
  const dot=document.createElementNS(ns,"circle");dot.setAttribute("class","pt pop");dot.setAttribute("cx",String(p.pt[0]));dot.setAttribute("cy",String(p.pt[1]));dot.setAttribute("r","6.5");
  const core=document.createElementNS(ns,"circle");core.setAttribute("class","core pop");core.setAttribute("cx",String(p.pt[0]));core.setAttribute("cy",String(p.pt[1]));core.setAttribute("r","2.4");
  g.append(path,ring,dot,core);ov.append(g);
  if(animate&&!reduce){const len=path.getTotalLength();path.style.strokeDasharray=String(len);path.style.strokeDashoffset=String(len);path.getBoundingClientRect();path.style.transition="stroke-dashoffset .5s ease-out .15s";path.style.strokeDashoffset="0"}
  const b=document.createElement("button");b.className="lbl";b.dataset.side=p.side;b.dataset.part=String(i);
  b.style.left=(p.end[0]/8)+"%";b.style.top=(p.end[1]/5)+"%";b.style.setProperty("--tf",TF[p.side]);
  b.innerHTML=`<span class="n">${i+1}</span><span class="t"></span>`;
  b.querySelector(".t")!.textContent=label;
  $("#labels").append(b);
  setTimeout(()=>b.classList.add("on"),animate?560:0);
}
