/* Auftritte des Boardgamegeek am Fernseher: Siegerjubel, Aufruf, leere Tafel, Finale, Reinschauen.
   Eigenstaendig: faellt hier etwas aus, laeuft der Rest der Fernseher-Ansicht normal weiter. Tasten 1 bis 5 zeigen eine Vorschau. */
window.Shows=(()=>{
"use strict";
const st=document.createElement("style");st.textContent=`.gs{opacity:0;transform:scale(.6) rotate(-3deg);transition:opacity .35s,transform .55s cubic-bezier(.2,1.5,.4,1);position:fixed;inset:calc(6.2*var(--u)) calc(1.2*var(--u)) calc(1.2*var(--u));z-index:30;border:calc(.5*var(--u)) solid #16324f;box-shadow:calc(.8*var(--u)) calc(.8*var(--u)) 0 #16324f;overflow:hidden;color:#16324f;--n:#16324f;background:var(--b2)}
.gs .rays{position:absolute;left:var(--rx,28%);top:var(--ry,46%);width:172%;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(var(--b1) 0 7deg,var(--b2) 7deg 15deg);animation:gsspin 80s linear infinite}
.gs .halo{position:absolute;left:var(--rx,28%);top:var(--ry,46%);width:62%;aspect-ratio:1;translate:-50% -50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0) 66%)}
.gs .ht{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) calc(.34*var(--u)),transparent calc(.39*var(--u)));background-size:calc(1.5*var(--u)) calc(1.5*var(--u));-webkit-mask:linear-gradient(200deg,#000,transparent 60%)}
.gs .fl{position:absolute;left:0;right:0;bottom:0;height:var(--fh,19%);border-top:calc(.45*var(--u)) solid var(--n);background:var(--fc)}
.gs .g3{position:absolute}
.gs .ink{font-family:var(--fd);letter-spacing:.02em;paint-order:stroke fill;-webkit-text-stroke:calc(var(--sw,.9)*var(--u)) var(--n);color:var(--tc,#fff);filter:drop-shadow(calc(.45*var(--u)) calc(.5*var(--u)) 0 var(--n));line-height:1}
.gs .cov{position:absolute;background:#fff;border:calc(.4*var(--u)) solid var(--n);padding:calc(.8*var(--u));box-shadow:calc(.7*var(--u)) calc(.7*var(--u)) 0 rgba(22,50,79,.9)}
.gs .cov img{display:block;width:100%;height:100%;object-fit:contain;background:#fff}
.gs .tag{display:inline-block;background:var(--n);color:#ffd23f;font:400 calc(2.9*var(--u))/1 var(--fd);letter-spacing:.04em;padding:calc(.65*var(--u)) calc(1.5*var(--u)) calc(.5*var(--u));transform:skew(-8deg)}
.gs .tag span{display:inline-block;transform:skew(8deg)}
.mdl{display:inline-grid;place-items:center;border-radius:50%;border:calc(.3*var(--u)) solid var(--n);font:400 calc(1.9*var(--u))/1 var(--fd);width:calc(3.3*var(--u));height:calc(3.3*var(--u));background:radial-gradient(circle at 34% 28%,#fff 0 12%,transparent 13%),var(--mc);box-shadow:inset 0 0 0 calc(.28*var(--u)) rgba(255,255,255,.5);color:var(--n);flex:none}
/* Sieg */
.sieg{--b1:#ffe27a;--b2:#ffcf33;--fc:linear-gradient(180deg,#ff7a6b,#ee4b4b);--ry:52%}
.sieg .txt{position:absolute;left:47%;right:3%;top:8%;bottom:4%;display:flex;flex-direction:column;align-items:flex-start}
.sieg .nm{--sw:1.5;--tc:#ff5a5a;font-size:calc(var(--fs)*var(--u));margin:calc(1.4*var(--u)) 0 0 calc(-.2*var(--u));rotate:-3deg;transform-origin:left bottom;max-width:calc(30*var(--u));overflow-wrap:normal;text-wrap:balance}
.sieg .gw{--sw:.95;--tc:#fff;font-size:calc(5.6*var(--u));margin-top:calc(.6*var(--u));rotate:-3deg;transform-origin:left}
.sieg .rest{position:absolute;left:0;bottom:calc(1*var(--u));display:flex;gap:calc(1.6*var(--u));align-items:center}
.sieg .rest div{display:flex;align-items:center;gap:calc(.7*var(--u));font:400 calc(2.7*var(--u))/1 var(--fd);letter-spacing:.03em;color:#fff;-webkit-text-stroke:calc(.65*var(--u)) var(--n);paint-order:stroke fill}
.sieg .rest .mdl{-webkit-text-stroke:0}
.sieg .cov{width:calc(17*var(--u));height:calc(17*var(--u));right:calc(1.5*var(--u));top:calc(15.8*var(--u));rotate:6deg}
.stk{position:absolute;display:grid;place-items:center;text-align:center;font:400 calc(1.9*var(--u))/1 var(--fd);letter-spacing:.03em;color:#fff}
.stk svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.stk b{position:relative;font-weight:400}.stk b i{display:block;font-style:normal;font-size:calc(4.4*var(--u));line-height:.9;color:#ffd23f}
/* Aufruf */
.ruf{--b1:#c9ef8f;--b2:#a5df52;--fc:linear-gradient(180deg,#2f9e62,#1f8250);--rx:24%;--ry:44%;--fh:24%}
.ruf .txt{position:absolute;left:44%;right:3%;top:6.5%}
.ruf h3{margin:calc(1.3*var(--u)) 0 0;font-weight:400;--sw:1.05;--tc:#fff;font-size:calc(5.7*var(--u));line-height:1.02;max-width:calc(35*var(--u))}
.ruf .when{display:flex;align-items:center;gap:calc(1.4*var(--u));margin-top:calc(1.5*var(--u));font:400 calc(2.9*var(--u))/1 var(--fd);letter-spacing:.03em}
.ruf .when b{font-weight:400;background:#fff;border:calc(.4*var(--u)) solid var(--n);padding:calc(.5*var(--u)) calc(1.3*var(--u)) calc(.35*var(--u));font-size:calc(4*var(--u));box-shadow:calc(.5*var(--u)) calc(.5*var(--u)) 0 var(--n)}
.ruf .cov{width:calc(15.5*var(--u));height:calc(15.5*var(--u));right:calc(2.4*var(--u));top:calc(5.2*var(--u));rotate:4deg}
.crew{position:absolute;left:44%;right:3%;bottom:calc(1.4*var(--u));display:flex;justify-content:space-between;align-items:flex-end}
.crew div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:calc(.5*var(--u))}
.crew svg{height:calc(12*var(--u));width:auto;overflow:visible;filter:drop-shadow(0 calc(.5*var(--u)) 0 rgba(10,50,30,.45))}
.crew span{background:#fff;border:calc(.35*var(--u)) solid var(--n);font:400 calc(2.5*var(--u))/1 var(--fd);letter-spacing:.03em;padding:calc(.45*var(--u)) calc(1.1*var(--u)) calc(.3*var(--u));white-space:nowrap;max-width:96%;overflow:hidden;text-overflow:ellipsis}
.waves{position:absolute}
/* leer */
.leer{opacity:1;transform:none;transition:none;position:relative;inset:auto;flex:1;min-height:0;z-index:1;box-shadow:calc(.6*var(--u)) calc(.6*var(--u)) 0 #111;border-color:#111;--n:#16324f;--b1:#bfeaff;--b2:#a4defb;--fc:linear-gradient(180deg,#ffd23f,#f2b800);--rx:26%;--ry:50%;--fh:21%}
.spk{position:absolute;background:#fff;border:calc(.45*var(--u)) solid var(--n);border-radius:calc(2.6*var(--u));padding:calc(1.9*var(--u)) calc(2.4*var(--u));box-shadow:calc(.6*var(--u)) calc(.6*var(--u)) 0 var(--n)}
.spk .tail{position:absolute;overflow:visible}
.leer .spk{left:46%;right:4%;top:9%}
.leer .spk b{display:block;font:400 calc(3.7*var(--u))/1.05 var(--fd);letter-spacing:.03em;color:#ff5a5a}
.leer .spk p{margin:calc(.6*var(--u)) 0 calc(1.2*var(--u));font-size:calc(2.1*var(--u));line-height:1.25}
.leer .sug{display:flex;gap:calc(1*var(--u))}.leer .sug span{font:400 calc(2.3*var(--u))/1 var(--fd);letter-spacing:.03em;border:calc(.35*var(--u)) solid var(--n);padding:calc(.6*var(--u)) calc(1.1*var(--u)) calc(.45*var(--u));background:var(--c)}
.leer .nx{position:absolute;left:46%;right:4%;bottom:calc(1.5*var(--u));display:flex;align-items:center;gap:calc(1.2*var(--u));font:400 calc(2.4*var(--u))/1.1 var(--fd);letter-spacing:.03em}
.leer .nx b{font-weight:400;background:var(--n);color:#ffd23f;padding:calc(.6*var(--u)) calc(1.1*var(--u)) calc(.45*var(--u));font-size:calc(2.8*var(--u))}
/* Finale */
.finale{--b1:#ffe9a8;--b2:#ffd35c;--fc:linear-gradient(180deg,#d9822b,#b9651a);--rx:60%;--ry:52%;--fh:17%}
.finale .fl::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(60,25,5,.28) 0 calc(.25*var(--u)),transparent calc(.25*var(--u)) calc(7*var(--u)))}
.finale>svg.cur{position:absolute;inset:0;width:100%;height:100%}
.finale .hd{position:absolute;left:0;right:0;top:calc(5.4*var(--u));text-align:center}
.finale .hd .ink{--sw:1.1;--tc:#ffd23f;font-size:calc(6.2*var(--u));display:inline-block}
.pod3{position:absolute;left:40%;right:11%;bottom:calc(5.2*var(--u));display:flex;align-items:flex-end;justify-content:center;gap:0}
.pod3 .p{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}
.pod3 .p.w{flex:1.25;z-index:2}
.pod3 svg{height:calc(var(--mh)*var(--u));width:auto;overflow:visible;display:block;margin-bottom:calc(-.35*var(--u))}
.pod3 .bl{width:100%;height:calc(var(--h)*var(--u));border:calc(.45*var(--u)) solid var(--n);background:linear-gradient(90deg,rgba(255,255,255,.35),transparent 30%,rgba(0,0,0,.08)),var(--bc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(.7*var(--u))}
.pod3 .bl .n{font:400 calc(var(--ns)*var(--u))/1 var(--fd);letter-spacing:.03em;color:#fff;-webkit-text-stroke:calc(.8*var(--u)) var(--n);paint-order:stroke fill;white-space:nowrap}
.pod3 .bl small{font:700 calc(1.8*var(--u))/1 var(--fb)}
.finale .ty{position:absolute;left:0;right:0;bottom:calc(1.1*var(--u));text-align:center;font:400 calc(2.5*var(--u))/1 var(--fd);letter-spacing:.04em;color:#fff;-webkit-text-stroke:calc(.6*var(--u)) var(--n);paint-order:stroke fill}
/* Reinschauen */
.pk{position:absolute;inset:0;overflow:hidden;z-index:9}.pk .g3{position:absolute}
.pk .spk{--n:#16324f;right:calc(23*var(--u));bottom:calc(5*var(--u));font:400 calc(2.6*var(--u))/1.15 var(--fd);letter-spacing:.03em;color:#16324f;padding:calc(1.2*var(--u)) calc(1.8*var(--u))}

.gs *,.pk *{stroke-linejoin:round}
.ruf h3{font-size:calc(5.1*var(--u));max-width:calc(33*var(--u));text-wrap:balance}
.ruf .when{margin-top:calc(1.2*var(--u))}.crew svg{height:calc(10.6*var(--u))}
.pk .spk{right:auto;bottom:auto;left:calc(13.4*var(--u));top:calc(7*var(--u));font-size:calc(2.3*var(--u));padding:calc(.9*var(--u)) calc(1.6*var(--u)) calc(.7*var(--u))}
.sieg .cov{right:calc(3*var(--u))}
.leer .nx{white-space:nowrap;font-size:calc(2.2*var(--u))}.leer .nx b{font-size:calc(2.4*var(--u))}
.pk .g3{clip-path:inset(0 0 14% 0)}
.pod3 .bl .n,.finale .ty{-webkit-text-stroke-width:calc(.55*var(--u))}.sieg .rest div{-webkit-text-stroke-width:calc(.5*var(--u))}

.gs.on{opacity:1;transform:none}
@keyframes gsspin{to{transform:rotate(360deg)}}
@keyframes gspop{0%{opacity:0;transform:scale(.2)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes gsslam{0%{opacity:0;transform:scale(2.6)}70%{opacity:1;transform:scale(.94)}100%{opacity:1;transform:none}}
@keyframes gsup{0%{opacity:0;transform:translateY(calc(5*var(--u)))}100%{opacity:1;transform:none}}
@keyframes gshop{0%,60%,100%{transform:none}30%{transform:translateY(calc(-1.3*var(--u)))}}
@keyframes gsgrow{0%{transform:scaleY(0)}100%{transform:none}}
@keyframes gswave{0%,70%,100%{opacity:0;transform:translateX(calc(-2*var(--u))) scale(.7)}15%,45%{opacity:1;transform:none}}
.a-pop{animation:gspop .5s cubic-bezier(.2,1.7,.4,1) var(--d,0s) both}.a-slam{animation:gsslam .42s cubic-bezier(.3,1.1,.5,1) var(--d,0s) both}.a-up{animation:gsup .5s cubic-bezier(.2,1.5,.4,1) var(--d,0s) both}
.sieg .rest{flex-wrap:nowrap;white-space:nowrap}
.gs .noc{width:100%;height:100%;display:grid;place-items:center;background:#3ec1f3;font:400 calc(9*var(--u))/1 var(--fd);color:#ffd23f;-webkit-text-stroke:calc(.8*var(--u)) var(--n);paint-order:stroke fill}
.crew .mm{animation:gshop 1.5s ease-in-out var(--h,0s) infinite;height:auto;display:block}
.crew .fr svg path:first-of-type{fill:rgba(255,255,255,.35);stroke-dasharray:15 11}.crew .fr span{border-style:dashed}
.waves path{animation:gswave 1.25s ease-out infinite}.waves path:nth-child(2){animation-delay:.09s}.waves path:nth-child(3){animation-delay:.18s}
.pod3 .bl{transform-origin:bottom;animation:gsgrow .6s cubic-bezier(.2,1.4,.4,1) var(--d,0s) both}.pod3 .p>svg{animation:gspop .55s cubic-bezier(.2,1.7,.4,1) calc(var(--d,0s) + .45s) both;transform-origin:bottom}
.finale .hd .ink{white-space:nowrap}
.pk .g3{translate:-60% 0;transition:translate .7s cubic-bezier(.2,1.4,.4,1)}.pk.on .g3{translate:0 0}
.pk .spk{opacity:0;scale:.3;transform-origin:left center;transition:opacity .25s,scale .4s cubic-bezier(.2,1.7,.4,1);white-space:nowrap}.pk.on .spk{opacity:1;scale:1;transition-delay:.75s}
.leer .spk p{max-width:calc(40*var(--u))}
@media (prefers-reduced-motion:reduce){.gs,.gs *,.pk *{animation:none!important;transition:none!important}}

.crew.two{display:grid;grid-template-columns:repeat(var(--k),1fr);row-gap:calc(.7*var(--u))}.crew.two div{gap:calc(.3*var(--u))}.crew span{max-width:100%}

.bsp{position:absolute;right:calc(1.2*var(--u));top:calc(1.2*var(--u));z-index:9;background:#fff;border:calc(.3*var(--u)) solid #16324f;font:400 calc(1.7*var(--u))/1 var(--fd);letter-spacing:.05em;padding:calc(.45*var(--u)) calc(1*var(--u)) calc(.3*var(--u))}
`;document.head.appendChild(st);
const clk=()=>performance.now();   // unabhaengig von der Uhrzeit des Rechners
const $=id=>document.getElementById(id),norm=BSM.norm;
const M="M100 18C122 18 132 34 132 50C132 64 124 72 120 76C144 80 184 90 184 110C184 122 168 122 152 118C144 116 140 122 144 134L164 206C168 216 160 218 152 218L116 218C110 218 106 214 104 206L100 194L96 206C94 214 90 218 84 218L48 218C40 218 32 216 36 206L56 134C60 122 56 116 48 118C32 122 16 122 16 110C16 90 56 80 80 76C76 72 68 64 68 50C68 34 78 18 100 18Z";
const MC=[["#ff6b6b","#d93a3a"],["#ffd23f","#e5a800"],["#b07bff","#8450d8"],["#ff9f43","#dd7414"],["#4fc3f7","#1e8fd0"],["#ff8ad1","#db4fa6"],["#f3f6fa","#c2ccd8"],["#37c8a0","#17956f"],["#ff6b6b","#d93a3a"],["#ffd23f","#e5a800"]];
const CROWN='<path d="M66 24L58-20 82 0 100-28 118 0 142-20 134 24Q100 34 66 24Z" fill="#ffd23f" stroke="#16324f" stroke-width="8" stroke-linejoin="round"/><circle cx="100" cy="10" r="7" fill="#ff5a5a" stroke="#16324f" stroke-width="4"/>';
let gid=0;
const meeple=(c,d,x="",s="")=>{const i="mg"+gid++;return `<svg ${s} viewBox="6 ${x?-34:8} 188 ${x?258:216}" aria-hidden="true"><defs><linearGradient id="${i}" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="${M}" fill="url(#${i})" stroke="#16324f" stroke-width="9" stroke-linejoin="round"/><path d="M82 40c3-8 9-12 16-13" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/><path d="M33 105c8-7 20-12 34-15" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>${x}</svg>`;};
const poly=(n,R,r,x,y)=>{let p="";for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,q=i%2?r:R;p+=`${(x+Math.sin(a)*q).toFixed(1)},${(y-Math.cos(a)*q).toFixed(1)} `;}return p;};
const burst=c=>`<svg viewBox="0 0 100 100"><polygon points="${poly(16,49,41,50,50)}" transform="translate(4 4)" fill="#16324f"/><polygon points="${poly(16,49,41,50,50)}" fill="${c}" stroke="#16324f" stroke-width="3.4" stroke-linejoin="round"/></svg>`;
const MD={1:"#ffc91f",2:"#d3dae2",3:"#e09a5e"},medal=n=>`<i class="mdl" style="--mc:${MD[n]||"#fff"};font-style:normal">${n}</i>`;
const cov=(name,attr)=>{const u=anyCover(name);return `<div class="cov" ${attr||""}>${u?`<img src="${esc(u)}" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=noc>${esc(name.charAt(0)).replace(/['"\\]/g,"")}</div>'">`:`<div class="noc">${esc(name.charAt(0))}</div>`}</div>`;};
const box=(l,b,w,h,x)=>`<div class="g3" data-geek style="left:calc(${l}*var(--u));bottom:calc(${b}*var(--u));width:calc(${w}*var(--u));height:calc(${h}*var(--u));${x||""}"></div>`;
const BG='<div class="rays"></div><div class="halo"></div><div class="ht"></div><div class="fl"></div>';
const short=n=>n.replace(/\s*\(Tisch \d+\)$/,"");
// Schrift verkleinern, bis der Text in Breite und Hoehe passt (Angaben in u)
function shrink(el,w,h,min){if(!el)return;const u=parseFloat(getComputedStyle(document.querySelector(".top")).columnGap)/1.5||10;let f=parseFloat(getComputedStyle(el).fontSize)/u;
  for(let i=0;i<40&&f>min&&((w&&el.scrollWidth>w*u+1)||(h&&el.offsetHeight>h*u+1));i++){f*=.94;el.style.fontSize=`calc(${f.toFixed(2)}*var(--u))`;}}

let el=null,kind="",endT=0,closeT=null,lastBusy=-1e9,queue=[],seen=null,called=new Set(),lastFinale=-1e9,peekAt=-1e9,peekEl=null,peekT=[],panelOwner=false;
const othersBusy=()=>!$("news").hidden||!$("ads").hidden||$("newph").classList.contains("on");
const busy=()=>!!el;
// Beispiele zum Anschauen gibt es nur vor der Party. Ab dem 27.12.2026, 6 Uhr, zeigen die Tasten ausschliesslich echte Daten.
const probe=()=>new Date()<new Date(2026,11,27,6)&&!C.plays.some(p=>p.done);
const alsBeispiel=()=>{if(el)el.insertAdjacentHTML("beforeend",'<div class="bsp">Beispiel</div>');};
const geekOk=()=>window.Geek3D&&Geek3D.ok();

function open(k,html,ms,geek,after){
  close(true);stopPeek();
  const d=document.createElement("div");d.innerHTML=html;el=d.firstElementChild;kind=k;document.body.appendChild(el);
  if(after)after(el);
  const g=el.querySelector("[data-geek]");
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(el)el.classList.add("on");}));
  if(g&&geekOk()){panelOwner=false;Geek3D.mount(g,geek);}
  endT=clk()+ms;clearTimeout(closeT);closeT=setTimeout(()=>close(),ms);
}
function close(now){
  if(!el)return;try{SND.stop(ton,.5);}catch(e){}ton=null;const o=el;el=null;endT=0;clearTimeout(closeT);o.classList.remove("on");lastBusy=clk();
  const canvas=o.querySelector("canvas");if(canvas&&window.Geek3D)Geek3D.stop();
  setTimeout(()=>o.remove(),now?0:600);if(!now)setTimeout(remount,650);
}
function remount(){const p=document.querySelector(".panel.on");if(p&&!busy()&&$("news").hidden)onPanel(p);}

/* ---------- 1 Siegerjubel ---------- */
function sieg(p){
  const win=p.players.filter(x=>p.team?x.win:x.place===1),rest=p.players.filter(x=>!win.includes(x)).sort((a,b)=>(a.place||99)-(b.place||99));
  if(!win.length||p.players.length<2)return false;
  const names=win.map(x=>x.name),many=names.length>1,label=many?names.slice(0,-1).join(", ")+" & "+names[names.length-1]:names[0];
  const n=C.plays.filter(q=>q.done&&(q.e<p.e||q.id===p.id||(q.e===p.e&&q.s<=p.s))&&q.players.some(x=>(q.team?x.win:x.place===1)&&norm(x.name)===norm(names[0]))).length;
  const stick=many?(p.team?"<i>Team</i>Sieg!":"<i>Zwei</i>Sieger!".replace("Zwei",names.length===2?"Zwei":String(names.length))):`<i>${n}.</i>Sieg heute`;
  const R=p.team?`<div>Gegen ${rest.map(x=>esc(x.name)).join(", ")}</div>`:rest.slice(0,7).map((x,i)=>`<div class="a-up" style="--d:${2.1+i*.12}s">${medal(x.place||"–")}${esc(x.name)}</div>`).join("");
  open("sieg",`<div class="gs sieg">${BG}
    <svg style="position:absolute;left:calc(7*var(--u));bottom:calc(1.3*var(--u));width:calc(33*var(--u));height:calc(10.5*var(--u));overflow:visible" viewBox="0 0 330 105"><path d="M8 38v32c0 18 70 32 157 32s157-14 157-32V38c0 0-40 22-157 22S8 38 8 38z" fill="#3ec1f3" stroke="#16324f" stroke-width="5"/><ellipse cx="165" cy="36" rx="157" ry="30" fill="#eafaff" stroke="#16324f" stroke-width="5"/><g fill="#ffd23f" stroke="#16324f" stroke-width="3" stroke-linejoin="round">${[[60,74,8],[112,83,8],[165,86,9],[218,83,8],[270,74,8]].map(([x,y,r])=>`<polygon points="${poly(5,r,r*.45,x,y)}"/>`).join("")}</g></svg>
    ${box(1.5,4.7,44,45.5)}
    <div class="txt"><div class="a-pop" style="--d:.45s"><div class="tag"><span>${esc(short(p.game))}</span></div></div><div class="nm ink a-slam" style="--fs:16.5;--d:1s">${esc(label)}</div><div class="gw ink a-pop" style="--d:1.45s">${many?"gewinnen!":"gewinnt!"}</div>
    <div class="rest">${R}</div></div>
    ${cov(p.game,'').replace('class="cov"','class="cov a-pop"').replace('<div class="cov a-pop" ','<div class="cov a-pop" style="--d:1.65s" ')}
    <div class="stk" style="right:calc(15.2*var(--u));top:calc(28*var(--u));width:calc(10.5*var(--u));height:calc(10.5*var(--u));rotate:-10deg"><div class="a-slam" style="--d:2s;position:absolute;inset:0;display:grid;place-items:center">${burst("#ff5a5a")}<b>${stick}</b></div></div></div>`,
    11000,{mode:3,prop:"cup",noFans:true,tilt:-.16,view:[1.9,1.72,9.9],hold:{Lr:.35,Lf:.2,Lb:1,Rr:.42,Rf:.12,Rb:.72,sm:1.15,mo:.8,low:.3},acts:[[1.5,"cheer"],[4.2,"cheer"],[7,"cheer"]]},
    e=>{const nm=e.querySelector(".nm");shrink(nm,30,17.5,3.6);shrink(e.querySelector(".tag"),38,0,1.6);const rs=e.querySelector(".rest");
      const lim=e.querySelector(".txt").clientWidth;for(let z=1;z>.45&&rs.scrollWidth*z>lim;z-=.05)rs.style.zoom=z;});
  snd("sieg");return true;
}
/* ---------- 2 Aufruf ---------- */
function ruf(g){
  const nm=[...(g.host!==false?[S.host||"Tim"]:[]),...(S.bookings||[]).filter(b=>b.key===g.name).map(b=>b.name)],free=Math.max(0,g.seats-nm.length);
  if(!nm.length)return false;
  const list=nm.slice(0,10),n=list.length+(free?1:0),two=n>5,h=two?6.4:10.6,fs=two?2.2:2.5;
  open("ruf",`<div class="gs ruf">${BG}${box(-1.5,.9,41,47)}
    <svg class="waves" style="left:calc(30.2*var(--u));top:calc(13.2*var(--u));width:calc(9.5*var(--u));height:calc(13*var(--u))" viewBox="0 0 95 130" fill="none" stroke="#16324f" stroke-linecap="round"><g stroke-width="15"><path d="M14 40q14 24 6 50"/><path d="M38 24q24 40 11 82"/><path d="M63 8q35 56 16 114"/></g><g stroke-width="7" stroke="#fff"><path d="M14 40q14 24 6 50"/><path d="M38 24q24 40 11 82"/><path d="M63 8q35 56 16 114"/></g></svg>
    <div class="txt"><div class="a-pop" style="--d:.5s"><div class="tag"><span>Alle an den Tisch!</span></div></div><h3 class="ink a-slam" style="--d:.9s">${esc(g.name)}</h3><div class="when a-pop" style="--d:1.3s"><b>${esc(g.start)}</b><span data-cd="${g.s}"></span></div></div>
    ${cov(g.name).replace('class="cov" ','class="cov a-pop" style="--d:1.2s" ')}
    <div class="crew${two?" two":""}" style="--k:${Math.ceil(n/2)}">${list.map((x,i)=>`<div class="a-up" style="--d:${1.5+i*.12}s"><div class="mm" style="--h:${2+i*.18}s">${meeple(MC[i][0],MC[i][1],"",`style="height:calc(${h.toFixed(1)}*var(--u))"`)}</div><span style="font-size:calc(${fs}*var(--u))">${esc(x)}</span></div>`).join("")}${free?`<div class="a-up fr" style="--d:${1.5+list.length*.12}s">${meeple("#ffffff","#ffffff","",`style="height:calc(${h.toFixed(1)}*var(--u))"`)}<span style="font-size:calc(${fs}*var(--u))">${free} frei</span></div>`:""}</div></div>`,
    13000,{mode:2,side:-1,prop:"horn",noFans:true,view:[1.8,1.5,8.5],hold:{Lr:-.12,Lf:1.12,Lb:1,Lg:.5,Rr:.22,Rf:.5,Rb:.75,Rg:-.1,hy:.34,hx:-.06,cy:.12,cx:.1,hz:-.05,cz:-.05,mo:.9,mw:-.1,sm:.7,gx:.03,px:.05},acts:[1.5,2.75,4,5.25,6.5,7.75,9,10.25,11.5].map(t=>[t,"call"])},
    e=>{shrink(e.querySelector("h3"),33,two?8.6:15.6,2.4);cd();const sp=[...e.querySelectorAll(".crew span")];let f=fs;while(f>1.3&&sp.some(x=>x.scrollWidth>x.clientWidth+1)){f-=.1;sp.forEach(x=>x.style.fontSize=`calc(${f.toFixed(1)}*var(--u))`);}});
  snd("ruf");return true;
}
function cd(){const s=el&&el.querySelector("[data-cd]");if(s){const m=Math.ceil(+s.dataset.cd-BSM.nowMin());s.textContent=m>1?`in ${m} Minuten`:m===1?"in 1 Minute":"Jetzt geht's los!";}}
/* ---------- 3 Leere Tafel ---------- */
const QUICK=[["Cabo","Sky Team","7 Wonders Duel"],["Der Kartograph","Cabo","Azul"],["Sky Team","Azul","Cabo"]];let qi=0;
function emptyPanel(){
  const nx=(C.next||[])[0],d=nx?Math.round(nx.s-C.now):null,sug=QUICK[qi++%QUICK.length],first=!C.plays.length;
  const T=!nx?["Das war's für heute!","Alle geplanten Spiele sind durch. Wer noch wach ist, spielt einfach weiter:",1]
    :first&&d>0?["Gleich startet der Marathon!","Würfel warm, Kaffee heiß, Meeples bereit. Such dir schon mal einen guten Platz!",0]
    :d>25?["Kleine Pause am Tisch?","Lust auf eine schnelle Runde zwischendurch? Steht alles im Regal:",1]
    :["Kurz durchatmen!","Getränke auffüllen, Snacks holen, Finger lockern. Gleich geht es weiter.",0];
  const same=nx?C.next.filter(g=>g.start===nx.start).map(g=>short(g.name)).filter((x,i,a)=>a.indexOf(x)===i):[];
  return `<h2>Läuft gerade</h2><div class="gs leer">${BG}${box(1.5,.4,38,41,"height:calc(100% - .5*var(--u))")}
    <div class="spk"><svg class="tail" style="left:calc(-3.6*var(--u));top:calc(6.4*var(--u));width:calc(4.2*var(--u));height:calc(4*var(--u))" viewBox="0 0 42 40"><path d="M42 2L3 27 42 32" fill="#fff" stroke="#16324f" stroke-width="4.5" stroke-linejoin="round"/><path d="M39 0h8v36h-8z" fill="#fff"/></svg><b>${T[0]}</b><p>${T[1]}</p>${T[2]?`<div class="sug">${sug.map((x,i)=>`<span style="--c:${["#ffd9d9","#fff3bf","#e5f6c8"][i]}">${x}</span>`).join("")}</div>`:""}</div>
    ${nx?`<div class="nx"><b>${esc(nx.start)} Uhr</b><span>${esc(same.join(" und "))}</span></div>`:""}</div>`;
}
function onPanel(p){
  stopPeek();const g=p.querySelector(".leer [data-geek]");
  if(g){const sp=p.querySelector(".nx");if(sp){const w=sp.clientWidth,s=sp.querySelector("span");let f=2.2;while(sp.scrollWidth>w+1&&f>1.2){f-=.1;s.style.fontSize=`calc(${f.toFixed(1)}*var(--u))`;}}
    if(!busy()&&$("news").hidden&&geekOk()){panelOwner=true;Geek3D.mount(g,{mode:qi%3,view:[1.85,1.52,9.3],acts:[[2.6,"wave"],[2.7,"talk",2.6],[6.6,"dice"],[11.5,"glasses"],[15,"hover"]]});}}
  else if(panelOwner){panelOwner=false;setTimeout(()=>{if(!panelOwner&&!busy()&&$("news").hidden&&window.Geek3D)Geek3D.stop();},600);}
  if(!g&&p.querySelector(".ms .podium")&&clk()-peekAt>26*6e4&&!busy()&&!othersBusy()&&$("tickerBox").classList.contains("off"))peek(p);
}
/* ---------- 4 Finale ---------- */
const over=()=>{const G=S.games||[],D=C.plays.filter(p=>p.done);return D.length>=3&&!C.running.some(p=>p.dur<(p.plan?p.plan.duration+90:180))&&!C.next.length&&G.length&&C.now>Math.max(...G.map(g=>g.s));};
function finale(){
  const T=C.byPoints.slice(0,3),D=C.plays.filter(p=>p.done);if(T.length<3)return false;
  const ppl=new Set();D.forEach(p=>p.players.forEach(x=>ppl.add(norm(x.name))));
  const fold=[0,1,2,3,4].map(i=>`<path d="M${i*34} 0h35v640h-35z" fill="url(#cf)"/>`).join(""),side=`<g clip-path="url(#cl)">${fold}</g><path d="M150 0c0 190-20 300-78 380 20 60 26 150 20 240" fill="none" stroke="#16324f" stroke-width="6"/><path d="M0 366q40 26 84 8l-5 26q-40 18-79-6z" fill="#ffd23f" stroke="#16324f" stroke-width="5"/>`;
  const pod=(x,c,d,mh,h,bc,ns,dl,w)=>`<div class="p${w?" w":""}" style="--d:${dl}s">${meeple(c,d,w?CROWN:"",`style="--mh:${mh}"`)}<div class="bl" style="--h:${h};--bc:${bc};--ns:${ns}"><span class="n">${esc(x.name)}</span><small>${x.points} ${x.points===1?"Punkt":"Punkte"}${w?` · ${x.wins} ${x.wins===1?"Sieg":"Siege"}`:""}</small></div></div>`;
  open("finale",`<div class="gs finale"><div class="rays"></div><div class="halo" style="width:80%"></div><div class="fl"></div>
    <svg class="cur" viewBox="0 0 1240 610" preserveAspectRatio="none"><defs><linearGradient id="cf" x1="0" x2="1"><stop offset="0" stop-color="#b3202c"/><stop offset=".4" stop-color="#f0525a"/><stop offset=".7" stop-color="#d93442"/><stop offset="1" stop-color="#9c1824"/></linearGradient><clipPath id="cl"><path d="M0 0h150c0 190-20 300-78 380 20 60 26 150 20 240H0z"/></clipPath></defs>
    <g>${side}</g><g transform="matrix(-1 0 0 1 1240 0)">${side}</g>
    ${[0,1,2,3,4,5].map(i=>{const x=i*206.7;return `<path d="M${x} -6h206.7v34q-103 62-206.7 0z" fill="#e23f4b" stroke="#16324f" stroke-width="6"/><path d="M${x+22} 2q12 34 34 42M${x+184} 2q-12 34-34 42M${x+103} 2v50" stroke="#9c1824" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x+4} 33q99 56 198.7 0" fill="none" stroke="#ffd23f" stroke-width="7"/>`;}).join("")}</svg>
    <div class="hd"><div class="a-slam" style="--d:3.4s"><span class="ink">Marathon-Champion</span></div></div>
    <div class="pod3">${pod(T[1],"#dfe5ec","#a9b4c1",10.5,9.5,"#cfd7df",3.3,1.4)}${pod(T[0],"#ffd84d","#e8a200",15,14.5,"#ffcc33",6.4,2.4,1)}${pod(T[2],"#efb27c","#c07236",9.5,7.6,"#e3a36b",3.3,.7)}</div>
    ${box(4.5,1.2,37,42)}<div class="ty a-up" style="--d:4.4s">${ppl.size} Leute, ${D.length} Partien, ein Marathon. Danke, dass ihr da wart!</div></div>`,
    42000,{mode:0,prop:"cup",mic:true,noFans:true,tilt:-.2,view:[1.8,1.62,9.4],hold:{Rr:.34,Rf:.3,Rb:.72,hy:.22,hz:-.06,cy:.1,sm:1.15,mo:.5,low:.3,gx:.03},acts:[[2.6,"talk",1.2],[4,"cheer"],[7,"talk",4],[12,"cheer"],[17,"talk",4],[22,"cheer"],[27,"glasses"],[31,"cheer"],[36,"talk",3]]},
    e=>{e.querySelectorAll(".bl").forEach(b=>{const n=b.querySelector(".n");let f=parseFloat(getComputedStyle(b).getPropertyValue("--ns"));while(n.offsetWidth>b.clientWidth*.9&&f>1.4){f*=.93;b.style.setProperty("--ns",f.toFixed(2));}});});
  snd("finale");return true;
}
/* ---------- 5 Reinschauen ---------- */
function peek(p){
  if(!geekOk()||!C.medals||C.medals.length<2)return;peekAt=clk();
  const[a,b]=C.medals,gap=a.gold-b.gold,ok=n=>n.length<=9;
  const txt=gap===0?(ok(a.name)&&ok(b.name)?`Kopf an Kopf, ${a.name} und ${b.name}!`:"Kopf an Kopf an der Spitze!"):gap===1?(ok(b.name)?`Psst, ${b.name}! Noch ein Sieg!`:"Psst! Da ist noch alles drin!"):(ok(a.name)?`${a.name} ist kaum zu stoppen!`:"Wer hält da noch mit?");
  const d=document.createElement("div");d.className="pk";
  d.innerHTML=box(0,0,30,35,"bottom:auto;left:calc(-14.2*var(--u));top:calc(1.6*var(--u));rotate:26deg")+`<div class="spk"><svg class="tail" style="left:calc(-3*var(--u));top:calc(1*var(--u));width:calc(3.6*var(--u));height:calc(2.8*var(--u))" viewBox="0 0 40 30"><path d="M40 3L3 14 40 26" fill="#fff" stroke="#16324f" stroke-width="5" stroke-linejoin="round"/><path d="M36 2h10v25h-10z" fill="#fff"/></svg>${esc(txt)}</div>`;
  p.appendChild(d);peekEl=d;
  peekT=[setTimeout(()=>{if(peekEl!==d||busy()||othersBusy()){stopPeek();return;}panelOwner=true;Geek3D.mount(d.querySelector("[data-geek]"),{mode:4,noFans:true,view:[1.8,1.5,8.6],hold:{hy:.38,hz:-.1,gx:.045,sm:1.1,mo:.4,Rr:-.1,Rb:.7},acts:[[1.2,"talk",2.4],[4.2,"glasses"]]});d.classList.add("on");snd("peek");},1800),
    setTimeout(()=>d.classList.remove("on"),10500),setTimeout(stopPeek,11400)];
}
function stopPeek(){peekT.forEach(clearTimeout);peekT=[];if(!peekEl)return;const d=peekEl;peekEl=null;if(d.querySelector("canvas")&&!busy()&&$("news").hidden&&window.Geek3D){Geek3D.stop();panelOwner=false;}d.remove();}

/* ---------- Klang ---------- */
let ton=null;
function snd(k){try{ton=SND.play({sieg:"sieg",ruf:"aufruf",finale:"finale",peek:"reinschauen"}[k],{sieg:.9,ruf:.8,finale:.95,peek:.4}[k]);}catch(e){}}

/* ---------- Ablauf ---------- */
function onState(){
  const D=C.plays.filter(p=>p.done);
  if(!seen){seen=new Set(D.map(p=>p.id));return;}
  D.forEach(p=>{if(seen.has(p.id))return;seen.add(p.id);const d=C.now-p.e;if(d<=25&&d>=-10)queue.push({k:"sieg",id:p.id,t:clk()});});
}
function tick(){
  if(!C)return;const now=BSM.nowMin(),ms=clk(),dd=new Date(),mi=dd.getMinutes(),se=dd.getSeconds();
  if(el){cd();if(ms>endT+3000)close();return;}
  if(othersBusy()){lastBusy=ms;return;}
  // Abstand halten: nicht direkt nach News/Werbung und nicht kurz davor
  if(ms-lastBusy<2500||document.hidden)return;
  const to=30-(mi%30)-se/60;if(to<.25||(mi%30===0&&se<50))return;
  const started=new Set(C.plays.map(p=>p.game));
  const neu=[];for(const g of S.games||[]){const s=BSM.toMin(g.start);if(called.has(g.name)||started.has(g.name)||now<s-5||now>=s)continue;called.add(g.name);
    if(g.host!==false||(S.bookings||[]).some(b=>b.key===g.name))neu.push({k:"ruf",g:{...g,s},t:ms});}
  queue=[...neu,...queue];
  while(queue.length){const q=queue.shift();if(ms-q.t>12*6e4||(q.k==="ruf"&&now>=q.g.s))continue;
    const p=q.k==="sieg"&&C.plays.find(x=>x.id===q.id&&x.done);if(q.k==="sieg"?p&&sieg(p):ruf(q.g))return;}
  if(over()&&ms-lastFinale>5*6e4&&to>.9){lastFinale=ms;finale();}
}
function abort(){close(true);stopPeek();}
document.addEventListener("keydown",e=>{if(!C||e.ctrlKey||e.metaKey||e.altKey)return;try{
  if(e.key==="Escape")close();
  if(e.key==="1"){const D=C.plays.filter(p=>p.done&&p.players.length>1).sort((a,b)=>b.e-a.e);if(D[0])sieg(D[0]);
    else if(probe()){const g=S.games[2]||S.games[0];sieg({id:"x",game:g.name,s:0,e:0,players:[S.host||"Tim",...S.bookings.filter(b=>b.key===g.name).map(b=>b.name)].map((n,i)=>({name:n,place:i+1}))});alsBeispiel();}}
  if(e.key==="2"){const g=(C.next||[])[0];if(g)ruf({...g,s:BSM.toMin(g.start)});}
  if(e.key==="3"){const p=document.querySelector(".panel.on");if(p&&!C.running.length){p.innerHTML=emptyPanel();onPanel(p);}}
  if(e.key==="4"){if(over())finale();else if(probe())demoFinale();}
  if(e.key==="5"){const i=panels.findIndex(f=>/medalPanel/.test(String(f)));if(i>=0){peekAt=clk();idx=i;show();const p=document.querySelector(".panel:not(.gone)");peek(p);}}
}catch(x){}});
function demoFinale(){const o=C.byPoints,pl=C.plays;const nm=[...new Set(S.bookings.map(b=>b.name))].slice(0,2);C.byPoints=[S.host||"Tim",...nm].map((n,i)=>({name:n,points:21-i*5,wins:4-i}));finale();C.byPoints=o;alsBeispiel();}
return{tick,onState,onPanel,emptyPanel,abort,busy,remount};
})();
