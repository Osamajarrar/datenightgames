/* Color Stack Duel: same puzzle on both phones, fastest sort wins each level. Players pick 1 to 10 levels per match (S.nl, default 10).
   Sync model (see project memory site-shell.md):
   - match = (ep, sd). Bigger wins; new match = max(ep)+1. No cross-device clocks.
   - facts per level, never changed once set: fin[L] = ms it took me, gv[L] = I was beaten (my time passed theirs),
     pv[L] = I won because they were away. Facts are union-merged and mirrored (of) so a reload or lost storage recovers.
   - winner of a level = shorter time; same on both phones because both see the same facts. */
(function(){
const ID='colorstack',CAP=4,COLORS=['#d9443f','#e8b930','#3b6fd6','#4caa5c','#ee7d2b','#d94f9c','#8b5fd6','#1fb3b8','#8a5a32'];
const CFG=[[3,2],[4,2],[5,2],[6,2],[7,2],[6,1],[8,2],[7,1],[9,2],[8,1]],NAMES=['Easy','Easy','Medium','Medium','Hard','Hard','Harder','Expert','Expert','Master'],MAXL=10,AWAY_MS=12000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s||'').trim().toLowerCase();
function hash(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mono=a=>a.length>0&&a.every(c=>c==a[0]);
const isDone=t=>t.every(x=>x.length==0||(x.length==CAP&&mono(x)));
const fullCount=t=>t.filter(x=>x.length==CAP&&mono(x)).length;
const hasMove=t=>t.some((a,i)=>a.length&&!(a.length==CAP&&mono(a))&&t.some((b,j)=>j!=i&&b.length<CAP&&(b.length?b[b.length-1]==a[a.length-1]:!mono(a))));
function solvable(start,limit){const seen=new Set();let n=0;const key=t=>t.map(x=>x.join('')).sort().join('|');const st=[start.map(x=>x.slice())];
 while(st.length){const t=st.pop();if(isDone(t))return true;if(++n>limit)return false;const k=key(t);if(seen.has(k))continue;seen.add(k);
  for(let i=0;i<t.length;i++){const a=t[i];if(!a.length)continue;const c=a[a.length-1];const m0=mono(a);if(m0&&a.length==CAP)continue;let run=0;for(let j=a.length-1;j>=0&&a[j]==c;j--)run++;let et=false;
   for(let j=0;j<t.length;j++){if(i==j)continue;const b=t[j];if(b.length>=CAP)continue;if(b.length){if(b[b.length-1]!=c)continue}else{if(m0||et)continue;et=true}
    const m=Math.min(run,CAP-b.length);const nt=t.map(x=>x.slice());for(let q=0;q<m;q++)nt[j].push(nt[i].pop());st.push(nt)}}}
 return false}
/* deterministic from (seed, level): both phones build the identical, solver-checked board */
const genCache={};
function gen(seed,L){const ck=seed+'|'+L;if(genCache[ck])return genCache[ck].map(x=>x.slice());let[n,e]=CFG[L];
 for(let tr=0;tr<6;tr++,e++){for(let a=0;a<(tr==0?150:40);a++){const r=rng(hash(seed+':'+L+':'+e+':'+a));const b=[];for(let c=0;c<n;c++)for(let k=0;k<CAP;k++)b.push(c);
  for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  const t=[];for(let c=0;c<n;c++)t.push(b.slice(c*CAP,c*CAP+CAP));for(let k=0;k<e;k++)t.push([]);
  if(t.some(x=>x.length==CAP&&mono(x)))continue;if(solvable(t,60000)){genCache[ck]=t;return t.map(x=>x.slice())}}}
 const t=[];for(let c=0;c<n;c++)t.push([]);for(let c=0;c<n;c++)for(let k=0;k<CAP;k++)t[(c+k)%n].push(c);t.push([],[]);genCache[ck]=t;return t.map(x=>x.slice())}

const CSS=`
.cs{--rod:#a8d8ea;--rodD:#6fb3cc;display:flex;flex-direction:column;gap:8px;min-height:380px}
#game:has(>div>.cs){padding-top:6px;padding-bottom:max(8px,env(safe-area-inset-bottom))}
body:has(.cs){min-height:0}
.cs .score{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center;background:var(--panel);border-radius:18px;padding:6px 14px;flex:none}
.cs .pl{display:flex;flex-direction:column;gap:2px}.cs .pl.r{text-align:right;align-items:flex-end}
.cs .pl b{font:600 18px Fredoka;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.cs .pl small{font-size:12px;color:var(--mute);font-weight:700}
.cs .mid{display:flex;flex-direction:column;align-items:center;gap:3px}.cs .pts{font:700 30px Fredoka;white-space:nowrap;line-height:1}.cs .pts i{font-style:normal;color:var(--mute);padding:0 6px}
.cs .you{color:var(--you)}.cs .them{color:var(--them)}
.cs .dots{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;max-width:180px}
.cs .dot{width:15px;height:15px;border-radius:50%;display:grid;place-items:center;font:700 9px Fredoka;background:var(--panel2);color:var(--mute)}
.cs .dot.now{background:var(--acc);color:var(--accInk);transform:scale(1.12)}
.cs .dot.w1{background:var(--you);color:#fff}.cs .dot.w2{background:var(--them);color:#fff}
.cs .stage{position:relative;flex:1 1 auto;min-height:300px;display:flex;flex-direction:column;border-radius:22px;background:#1a1626;padding:0 0 8px;overflow:hidden}
html.lt .cs .stage{background:#2a2340}
.cs .strip{background:#2f2947;color:#f3f1fa;text-align:center;font:800 15px/1.3 Nunito;padding:8px 10px;min-height:36px;flex:none}
.cs .strip.warn{background:#7a2236}.cs .strip.hot{background:#24508f}
.cs .board{--w:56px;--rh:30px;--g:12px;--rg:22px;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:var(--rg);padding:4px 0 14px}
.cs .row{display:flex;justify-content:center;align-items:flex-end;gap:var(--g);padding:6px 4px 0;position:relative}
.cs .row::after{content:"";position:absolute;left:4px;right:4px;bottom:-14px;height:22px;border-radius:11px;background:linear-gradient(#b9e2f1,#a6d4e6 60%,#78b4cb);box-shadow:0 6px 18px rgba(0,0,0,.4)}
.cs .tube{width:var(--w);height:calc(var(--rh)*4 + var(--rh)*.6 + 8px);position:relative;cursor:pointer;display:flex;flex-direction:column-reverse;align-items:center;gap:2px;z-index:1;border-radius:10px;touch-action:manipulation}
.cs .tube::after{content:"";position:absolute;inset:-8px calc(var(--g)/-2) -16px;z-index:2}
.cs .tube::before{content:"";position:absolute;left:50%;bottom:-6px;top:0;width:clamp(10px,calc(var(--w)*.26),20px);transform:translateX(-50%);border-radius:99px 99px 4px 4px;background:linear-gradient(90deg,var(--rodD),#dff3fa 40%,var(--rod) 60%,var(--rodD));z-index:-1}
.cs .tube.sel::before{background:linear-gradient(90deg,#c99a1e,#fff1c4 40%,#f2c14e 60%,#c99a1e)}
.cs .ball{width:100%;height:var(--rh);border-radius:calc(var(--rh)*.28);flex:none;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#000) 0%,var(--c) 16%,color-mix(in srgb,var(--c) 55%,#fff) 30%,var(--c) 46%,var(--c) 80%,color-mix(in srgb,var(--c) 70%,#000));box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.25),0 2px 3px rgba(0,0,0,.35);transition:transform .16s cubic-bezier(.3,1.4,.5,1)}
.cs .tube .ball.up{transform:translateY(calc(-1*(var(--lift)*(var(--rh) + 2px) + var(--rh)*.6)));box-shadow:0 0 0 3px #fff,0 6px 10px rgba(0,0,0,.45)}
.cs .tube.full::before{background:linear-gradient(90deg,#3c9a63,#bff0cf 40%,#7fd6a2 60%,#3c9a63)}
.cs .tube.bad{animation:csShake .3s}
@keyframes csShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.cs .ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;flex:none}
.cs .ctl button{padding:0 8px;font-size:16px;background:var(--panel)}
.cs .over{position:absolute;inset:0;z-index:20;background:rgba(19,17,28,.94);color:#f3f1fa;display:flex;overflow:auto;text-align:center;padding:16px}
.cs .over .card2{margin:auto;display:flex;flex-direction:column;gap:12px;align-items:center;max-width:360px;width:100%}
.cs .over h2{font-size:clamp(30px,8vw,44px);font-weight:700}
.cs .over p{margin:0;color:#c9c4dc;font-size:17px}
.cs .over button{width:100%;margin-top:6px}
.cs .over .ghost{background:#2f2947;color:#f3f1fa}
.cs .big{font:700 84px Fredoka;color:#f2c14e;line-height:1}
@media(max-height:720px){.cs .big{font-size:56px}.cs .over .card2{gap:8px}}
.cs .lvls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;width:100%}.cs .lvls button{padding:0;font:700 22px Fredoka;background:#2f2947;color:#f3f1fa}.cs .lvls button.on{background:#f2c14e;color:#2a1a00}
.cs .over .tip{font-size:15px;color:#a7a3bd}
`;

DNG.register({id:ID,title:'Color Stack Duel',tag:'2 players · race',blurb:'Same pegs on both phones. Sort the rings first to win the level. Pick up to 10 levels.',
 art:'<svg viewBox="0 0 120 90"><rect x="6" y="78" width="108" height="9" rx="4.5" fill="#a6d4e6"/>'+[18,46,74,102].map((x,i)=>`<rect x="${x-3}" y="18" width="6" height="62" rx="3" fill="#cdeaf4"/>`+[0,1,2].map(k=>`<rect x="${x-13}" y="${64-k*14}" width="26" height="12" rx="4" fill="${COLORS[(i*2+k*3)%4]}"/>`).join('')).join('')+'</svg>',
 mount(root,ctx){
 const st=document.createElement('style');st.textContent=CSS;root.appendChild(st);
 const el=document.createElement('div');el.className='cs';root.appendChild(el);
 el.innerHTML=`<div class="score"><div class="pl"><b class="you" data-r="meN">You</b><small data-r="meS">Here</small></div><div class="mid"><div class="pts"><span class="you" data-r="meP">0</span><i>:</i><span class="them" data-r="opP">0</span></div><div class="dots" data-r="dots"></div></div><div class="pl r"><b class="them" data-r="opN">Partner</b><small data-r="opS">Waiting</small></div></div>
 <div class="ctl"><button data-r="undo">Undo</button><button data-r="reset">Restart</button><button data-r="newm">New match</button></div>
 <div class="stage"><div class="strip" data-r="strip">Puzzle 1 of 5</div><div class="board" data-r="board"></div><div class="over" data-r="over"></div></div>`;
 const TIP='<p class="tip">Tap a peg, then tap where it goes. A ring only lands on the same color or an empty peg.</p>';
 const R=n=>el.querySelector(`[data-r="${n}"]`);
 const me=()=>ctx.me.nm||'You';
 const blank=()=>({ep:0,sd:'',nl:0,vs:'',fin:{},gv:{},pv:{},oc:{nm:'',fin:{},gv:{},pv:{}}});
 const mkey=()=>'m:'+low(me());
 let S=Object.assign(blank(),ctx.load(mkey())||{});
 for(const k of['fin','gv','pv'])if(typeof S[k]!=='object'||!S[k])S[k]={};
 if(!S.oc||typeof S.oc!=='object')S.oc={nm:'',fin:{},gv:{},pv:{}};for(const k of['fin','gv','pv'])if(typeof S.oc[k]!=='object'||!S.oc[k])S.oc[k]={};
 let B=null; // board: {ep,sd,L,tubes,hist,start}
 let myRq=null,myRd='';
 let phase='wait',level=-1,sel=-1,locked=true,shown=-2,timer=null,iv=null,awaySince=0,practice=null,dead=false,confirmT=null;
 const saveS=()=>ctx.save(mkey(),S);
 const okN=v=>(v|0)>=1&&(v|0)<=MAXL;
 const nl=()=>okN(S.nl)?S.nl|0:S.sd?5:pref(); // a match saved before level picking had 5 levels
 const pref=()=>{const v=ctx.load('nl');return okN(v)?v|0:MAXL};
 let picking=null,prevOver=null; // 'req' | 'pref' | 'practice' while the "how many levels?" card is up
 const saveB=()=>{if(B&&!practice)ctx.save('b:'+low(me()),B)};
 const num=v=>typeof v==='number'&&isFinite(v)&&v>=0;
 const sameM=(a,b)=>a&&b&&a.ep===b.ep&&a.sd===b.sd&&!!a.sd;
 const gt=(a,b)=>(a.ep|0)>(b.ep|0)||((a.ep|0)===(b.ep|0)&&String(a.sd||'')>String(b.sd||''));
 function merge(dst,src){if(!src||typeof src!=='object')return false;let ch=false;for(const k of['fin','gv','pv']){const s=src[k];if(!s||typeof s!=='object')continue;for(let L=0;L<MAXL;L++){const v=s[L];if(dst[k][L]!=null)continue;if(k==='fin'?num(v):v===1){dst[k][L]=v;ch=true}}}return ch}
 function push(){if(practice){ctx.setState({v:2,ep:S.ep,sd:S.sd,nl:S.nl,vs:S.vs,fin:S.fin,gv:S.gv,pv:S.pv,of:{nm:S.oc.nm,fin:S.oc.fin,gv:S.oc.gv,pv:S.oc.pv},ph:'practice'});return}
  ctx.setState({v:2,ep:S.ep,sd:S.sd,nl:S.nl,vs:S.vs,fin:S.fin,gv:S.gv,pv:S.pv,of:{nm:S.oc.nm,fin:S.oc.fin,gv:S.oc.gv,pv:S.oc.pv},ph:phase,lv:level,rq:myRq&&myRq.ep===S.ep?myRq.id:'',pnl:myRq?myRq.n:0,rqe:S.ep,rd:myRd})}
 const theyAsk=o=>o&&sameM(o.state,S)&&typeof o.state.rq==='string'&&o.state.rq&&o.state.rqe===S.ep&&o.state.rq!==myRd;
 function requestNew(n){const o=oppNow();n=okN(n)?n|0:pref();
  if(!o||!oppHere(o)){newMatch(o?o.state.ep:0,n);push();tick();return} // partner not here: they join the new match when they come back
  if(theyAsk(o)){acceptNew();return}
  myRq={id:Math.random().toString(36).slice(2,9),ep:S.ep,n};ctx.sound('tap');push();tick()}
 function acceptNew(){const o=oppNow();myRq=null;newMatch(o?o.state.ep:0,o&&okN(o.state.pnl)?o.state.pnl:pref());push();ctx.sound('ok');tick()}

 /* who is my opponent right now */
 function others(){return ctx.peers().filter(p=>!p.mine&&p.state&&p.state.v===2&&p.nm)}
 function oppNow(){const os=others();
  if(S.vs){const m=os.filter(p=>low(p.nm)===low(S.vs));if(m.length)return pick(m)}
  const started=Object.keys(S.fin).length+Object.keys(S.gv).length+Object.keys(S.oc.fin).length>0&&!isFinal();
  if(S.vs&&started)return null; // keep my partner's seat while they are away
  const free=os.filter(p=>!p.state.vs||low(p.state.vs)===low(me()));
  free.sort((a,b)=>low(a.nm)<low(b.nm)?-1:1);return free[0]?pick(os.filter(p=>low(p.nm)===low(free[0].nm))):null}
 function pick(list){list=list.slice().sort((a,b)=>gt(b.state,a.state)?1:gt(a.state,b.state)?-1:0);return list[0]} // their newest tab
 const oppHere=o=>o&&o.view===ID&&o.state.ph!=='practice';
 /* decisions */
 function win(L){const a=S.fin[L],b=S.oc.fin[L];
  if(num(a)&&num(b))return a<b||(a===b&&low(me())<low(S.oc.nm||S.vs))?1:2;
  if(num(a)&&(S.oc.gv[L]===1||S.pv[L]===1))return 1;
  if(num(b)&&(S.gv[L]===1||S.oc.pv[L]===1))return 2;
  return 0}
 const curL=()=>{const N=nl();for(let L=0;L<N;L++)if(!win(L))return L;return N};
 const isFinal=()=>S.sd&&curL()>=nl();
 const scores=()=>{let a=0,b=0;for(let L=0;L<nl();L++){const w=win(L);if(w==1)a++;if(w==2)b++}return[a,b]};

 function newMatch(epFrom,n){const ep=Math.max(S.ep|0,epFrom|0)+1;const keepVs=S.vs;S=blank();S.ep=ep;S.nl=okN(n)?n|0:pref();S.sd=Math.random().toString(36).slice(2,10);S.vs=keepVs;S.oc.nm=keepVs;reset()}
 function adopt(o){S=blank();S.ep=o.state.ep|0;S.sd=String(o.state.sd).slice(0,16);S.nl=okN(o.state.nl)?o.state.nl|0:5;S.vs=o.nm;S.oc.nm=o.nm;const of=o.state.of;if(of&&low(of.nm)===low(me()))merge(S,of);reset()}
 function reset(){B=null;sel=-1;locked=true;clearTimeout(timer);phase='wait';level=-1;shown=curL()-1;saveS();saveB()}

 /* ---------- board ---------- */
 function load(L){level=L;const saved=ctx.load('b:'+low(me()));
  if(saved&&saved.ep===S.ep&&saved.sd===S.sd&&saved.L===L&&Array.isArray(saved.tubes)&&num(saved.start))B=saved;
  else B={ep:S.ep,sd:S.sd,L,tubes:gen(S.sd,L),hist:[],start:Date.now()};
  sel=-1;locked=false;phase='play';saveB();push();render()}
 const elapsed=()=>B?Date.now()-B.start:0;
 function render(){
  const bd=R('board'),T=practice?practice.tubes:(B&&phase!=='wait'?B.tubes:[]),n=T.length,split=n?layout(n):(fitHeight(),1);
  const peg=(t,i)=>{const full=t.length==CAP&&mono(t);let run=0;if(i==sel&&t.length){const c=t[t.length-1];for(let j=t.length-1;j>=0&&t[j]==c;j--)run++}
   return`<div class="tube${i==sel?' sel':''}${full?' full':''}" data-i="${i}" style="--lift:${CAP-t.length}" role="button" tabindex="0" aria-label="Peg ${i+1}, ${t.length} rings">${t.map((c,k)=>`<div class="ball${k>=t.length-run?' up':''}" style="--c:${COLORS[c]}"></div>`).join('')}</div>`};
  const rows=n?[T.slice(0,split),T.slice(split)].filter(r=>r.length):[];
  bd.innerHTML=rows.map((r,ri)=>`<div class="row">${r.map((t,k)=>peg(t,ri*split+k)).join('')}</div>`).join('');
  const P=practice||B,lv=practice?practice.L:Math.max(0,Math.min(nl()-1,level)),N=practice?practice.n:nl();
  const ob=!practice&&B&&phase==='play'?S.oc.fin[level]:null;
  let txt=`Puzzle ${lv+1} of ${N} · ${NAMES[lv]} · ${n?fullCount(T)+' of '+CFG[lv][0]+' colours done':CFG[lv][0]+' colours'}`,cls='';
  if(num(ob)&&!locked){const left=Math.max(0,(ob-elapsed())/1000);txt=`${esc(S.oc.nm)} did it in ${(ob/1000).toFixed(1)}s · beat it: ${left.toFixed(1)}s left`;cls='hot'}
  R('strip').innerHTML=txt;R('strip').className='strip'+(cls?' '+cls:'');
  const h=P?P.hist:[];R('undo').disabled=!h.length||locked;R('reset').disabled=!h.length||locked;
 }
 /* ---------- fit the board to the phone screen, no scrolling ----------
   The game column fills the visible screen; the board picks 1 or 2 rows and the ring size
   that gives the biggest rings for this peg count. Row model must match the CSS above:
   row = 6 pad + tube (4.6rh + 8) + 14 base below; rows are --rg apart; board pads 4 + 14. */
 let lastFit='';
 function fitHeight(){const g=el.parentNode&&el.parentNode.parentNode;const vh=window.innerHeight||document.documentElement.clientHeight;
  const top=el.getBoundingClientRect().top+(window.scrollY||0);const pb=g?parseFloat(getComputedStyle(g).paddingBottom)||8:8;
  const h=Math.max(380,Math.floor(vh-top-pb));if(el.style.height!==h+'px')el.style.height=h+'px'}
 function layout(n){fitHeight();const bd=R('board');const BW=bd.clientWidth||340,BH=Math.max(120,bd.clientHeight-18);
  let best=null;
  for(let r=1;r<=(n>=4?2:1);r++){const k=Math.ceil(n/r);
   const g=Math.max(8,Math.min(18,Math.round(BW*.03))),rg=r>1?18:0;
   const wW=Math.min(96,(BW-8-(k-1)*g)/k);
   const rhH=((BH-(r-1)*rg)/r-28)/4.6;
   let rh=Math.min(rhH,wW*.6),w=Math.min(wW,rh/.4);
   if(rh<8||w<20)continue;
   const tapOK=w+g>=56;const score=(tapOK?1:.4)*w*rh;
   if(!best||score>best.score)best={r,k,g,rg,w,rh,score}}
  if(!best)best={r:1,k:n,g:8,rg:0,w:30,rh:12};
  const key=[best.w,best.rh,best.g,best.rg].map(x=>Math.floor(x)).join(',');
  if(key!==lastFit){lastFit=key;bd.style.setProperty('--w',Math.floor(best.w)+'px');bd.style.setProperty('--rh',Math.floor(best.rh)+'px');bd.style.setProperty('--g',best.g+'px');bd.style.setProperty('--rg',best.rg+'px')}
  return best.k}
 const onResize=()=>{if(!dead){lastFit='';render()}};
 window.addEventListener('resize',onResize);if(window.visualViewport)window.visualViewport.addEventListener('resize',onResize);
 function tap(i){
  const P=practice||B;if(locked||!P||!P.tubes.length)return;const T=P.tubes;
  if(sel<0){if(T[i].length){sel=i;ctx.sound('tap');render()}return}
  if(sel==i){sel=-1;render();return}
  const a=T[sel],b=T[i],c=a[a.length-1];
  if(b.length>=CAP||(b.length&&b[b.length-1]!=c)){sel=-1;render();ctx.sound('bad');const t=R('board').querySelector(`[data-i="${i}"]`);if(t)t.classList.add('bad');return}
  P.hist.push(T.map(x=>x.slice()));if(P.hist.length>200)P.hist.splice(1,1);
  let run=0;for(let j=a.length-1;j>=0&&a[j]==c;j--)run++;const m=Math.min(run,CAP-b.length);for(let q=0;q<m;q++)b.push(a.pop());
  sel=-1;const full=b.length==CAP&&mono(b);ctx.sound(full?'ok':'drop');
  if(isDone(T)){locked=true;const ms=Date.now()-P.start;
   if(practice){practice.times.push(ms);render();practiceNext();return}
   if(S.fin[level]==null&&S.gv[level]==null){S.fin[level]=ms;saveS()}}
  saveB();render();push();tick();
 }
 R('board').addEventListener('click',e=>{const t=e.target.closest('.tube');if(t)tap(+t.dataset.i)});
 R('board').addEventListener('keydown',e=>{const t=e.target.closest('.tube');if(t&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tap(+t.dataset.i)}});
 R('undo').onclick=()=>{const P=practice||B;if(P&&P.hist.length&&!locked){P.tubes=P.hist.pop();sel=-1;ctx.sound('tap');saveB();render()}};
 R('reset').onclick=()=>{const P=practice||B;if(P&&!locked&&P.hist.length){P.tubes=P.hist[0];P.hist=[];sel=-1;ctx.sound('tap');saveB();render()}};
 R('newm').onclick=()=>{const b=R('newm');
  if(ctx.mode()==='solo'){openPick('practice');return}
  if(practice){practice=null;b.textContent='New match';phase='wait';push();tick();return}
  openPick('req')};
 /* "how many levels?" card. The number is part of the match (S.nl), so both phones always play the same count:
    a request carries it (pnl) and the partner's accept starts the match with it. */
 function openPick(mode){const o=R('over');prevOver=o.classList.contains('hide')?null:o.dataset.k;picking=mode;if(mode==='practice')clearTimeout(timer);ctx.sound('tap');showPick()}
 function showPick(){const cur=picking==='req'&&S.sd?nl():pref();
  over(`<h2>How many levels?</h2><p>${picking==='req'?'Your partner gets asked to start a new match.':picking==='pref'?'Used for the next match.':'Practice run length.'}</p><div class="lvls">${Array.from({length:MAXL},(_,i)=>`<button data-n="${i+1}" class="${i+1===cur?'on':''}">${i+1}</button>`).join('')}</div><button class="ghost" data-a="nopick">Cancel</button>`)}
 function picked(n){const mode=picking;picking=null;ctx.save('nl',n);ctx.sound('tap');
  if(mode==='practice'){startPractice(n);return}
  if(mode==='req'){requestNew(n);return}
  // 'pref': before anyone has played, start the match over with the new count (the partner adopts the newer match)
  const o=oppNow();if(S.sd&&!started0()&&nl()!==n){newMatch(o?o.state.ep:0,n);push()}tick()}
 function unpick(){const mode=picking;picking=null;ctx.sound('tap');
  if(mode==='practice'&&practice){if(practice.done)over(prevOver);else if(!practice.tubes.length||locked)practiceLoad();else over(null);return}
  if(mode==='practice'){over(prevOver);return}
  tick()}
 const started0=()=>[S.fin,S.gv,S.pv,S.oc.fin,S.oc.gv,S.oc.pv].some(f=>Object.keys(f).length)||phase==='play'||phase==='count';
 const lvBtn=()=>`<button class="ghost" data-a="pickpref">Levels: ${S.sd&&!started0()?nl():pref()} · change</button>`;

 /* ---------- overlay ---------- */
 function over(html){const o=R('over');if(html==null){o.classList.add('hide');o.dataset.k='';return}o.classList.remove('hide');if(o.dataset.k===html)return;o.dataset.k=html;o.innerHTML=`<div class="card2">${html}</div>`;
  const pb=o.querySelector('[data-a="practice"]');if(pb)pb.onclick=()=>openPick('practice');const rb=o.querySelector('[data-a="again"]');if(rb)rb.onclick=()=>openPick('req');
  o.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>picked(+b.dataset.n));
  const np=o.querySelector('[data-a="nopick"]');if(np)np.onclick=unpick;const pp=o.querySelector('[data-a="pickpref"]');if(pp)pp.onclick=()=>openPick('pref');
  const ab=o.querySelector('[data-a="accept"]');if(ab)ab.onclick=acceptNew;
  const db=o.querySelector('[data-a="decline"]');if(db)db.onclick=()=>{const op=oppNow();if(op)myRd=op.state.rq;ctx.sound('tap');push();tick()};
  const cb=o.querySelector('[data-a="cancelrq"]');if(cb)cb.onclick=()=>{myRq=null;ctx.sound('tap');push();tick()};
  const hb=o.querySelector('[data-a="home"]');if(hb)hb.onclick=()=>ctx.home()}
 const practiceBtn='<button class="ghost" data-a="practice">Practice alone meanwhile</button>';
 function dots(L){R('dots').innerHTML=Array.from({length:practice?practice.n:nl()},(_,i)=>i).map(i=>{const w=practice?0:win(i);return`<div class="dot${w==1?' w1':w==2?' w2':i==L?' now':''}">${i+1}</div>`}).join('')}
 function header(o){
  R('meN').textContent=me();const on=S.oc.nm||S.vs||(o&&o.nm)||'';
  R('opN').textContent=practice?'Practice':(on||'Partner');
  R('meS').textContent=ctx.mode()==='solo'?'Playing':ctx.live()?'Here':ctx.status()==='offline'?'Offline':'Reconnecting…';
  R('opS').textContent=practice?'Solo run':o?(oppHere(o)?'Here':o.view===ID?'Practicing':'On the menu'):(on?'Away':'Waiting to join');
  const[a,b]=scores();R('meP').textContent=practice?'–':a;R('opP').textContent=practice?'–':b}

 /* ---------- practice (local only) ---------- */
 function startPractice(n){ctx.sound('tap');practice={n:okN(n)?n|0:pref(),done:false,L:0,tubes:[],hist:[],start:0,times:[],sd:'p'+Math.random().toString(36).slice(2,8)};R('newm').textContent=ctx.mode()==='solo'?'New run':'Back to match';practiceLoad();push()}
 function practiceLoad(){clearTimeout(timer);let n=3;locked=true;const step=()=>{if(!practice)return;if(n==0){over(null);practice.tubes=gen(practice.sd,practice.L);practice.hist=[];practice.start=Date.now();locked=false;sel=-1;render();return}over(`<p>Practice level ${practice.L+1} of ${practice.n}</p><div class="big">${n}</div>`);ctx.sound('tick');n--;timer=setTimeout(step,700)};render();dots(practice.L);header(null);step()}
 function practiceNext(){const t=practice.times[practice.times.length-1];if(practice.L>=practice.n-1){practice.done=true;ctx.sound('win');const tot=practice.times.reduce((s,v)=>s+v,0);over(`<h2>All ${practice.n} sorted!</h2><p>Total ${(tot/1000).toFixed(1)}s</p><button class="go" data-a="practice">Practice again</button>`);return}
  ctx.sound('ok');over(`<h2>Sorted!</h2><p>${(t/1000).toFixed(1)}s. Next: level ${practice.L+2}.</p>`);timer=setTimeout(()=>{if(!practice)return;practice.L++;practiceLoad()},1800)}

 /* ---------- main loop: everything is derived from facts both phones share ---------- */
 function tick(){
  if(dead||practice){if(practice)header(oppNow());return}
  if(picking==='practice')picking=null;
  if(!ctx.me.nm){over('<h2>Type your name first</h2><button class="go" data-a="home">Back to games</button>');return}
  const os=others(),o=oppNow();
  // a third person: both seats taken by two others playing each other
  if(!o&&!S.vs&&os.length>=2&&os.every(p=>p.state.vs&&low(p.state.vs)!==low(me()))){header(null);dots(-1);over(`<h2>Two players are in</h2><p>${esc(os[0].nm)} and ${esc(os[1].nm)} are playing. You can practice.</p>${practiceBtn}`);return}
  if(o){
   if(!S.vs||low(S.vs)!==low(o.nm)){if(S.vs&&low(S.vs)!==low(o.nm)){S=blank()}S.vs=o.nm;S.oc.nm=o.nm;saveS()}
   const os2=o.state;
   if(os2.sd&&gt(os2,S)){adopt(o);push()}
   else if(!S.sd&&!os2.sd&&low(me())<low(o.nm)){newMatch(os2.ep,pref());push()}
   if(sameM(os2,S)){let ch=false;for(const t of others().filter(p=>low(p.nm)===low(o.nm)&&sameM(p.state,S))){ch=merge(S.oc,t.state)||ch;const of=t.state.of;if(of&&low(of.nm)===low(me()))ch=merge(S,of)||ch}
    // they claimed a level because I was away: that is my loss unless I already finished it
    if(ch)saveS()}
  }
  for(let L=0;L<MAXL;L++)if(S.oc.pv[L]===1&&S.fin[L]==null&&S.gv[L]==null){S.gv[L]=1;saveS()}
  header(o);
  if(!S.sd){dots(-1);render();over(o?`<h2>Setting up the pegs</h2><p>Syncing with ${esc(o.nm)}…</p>`:`<h2>Waiting for your partner</h2><p>Ask them to join room ${esc(ctx.code)} on their phone and tap Color Stack Duel.</p><div class="big">…</div>${lvBtn()}${practiceBtn}${TIP}`);return}
  if(o&&!sameM(o.state,S)){over(`<h2>Setting up the pegs</h2><p>Syncing with ${esc(o.nm)}…</p>`);return}
  const fin5=curL()>=nl(),what=fin5?'a rematch':'a new match';
  if(picking==='req'&&theyAsk(o))picking=null;
  if(myRq&&myRq.ep===S.ep&&o){
   if(o.state.rd===myRq.id){myRq=null;push();ctx.toast(o.nm+' said not now')}
   else if(theyAsk(o)){acceptNew();return}
   else{dots(curL());over(`<h2>Asked for ${what}</h2><p>Waiting for ${esc(o.nm)} to accept…</p><div class="big">…</div><button class="ghost" data-a="cancelrq">Cancel</button>`);return}}
  if(theyAsk(o)){dots(curL());ctx.sound('tick');over(`<h2>${esc(o.nm)} wants ${what}</h2><p>${okN(o.state.pnl)?o.state.pnl+' level'+(o.state.pnl==1?'':'s')+'. ':''}${fin5?'':'This ends the current match for both of you.'}</p><button class="go" data-a="accept">Yes, let's go</button><button class="ghost" data-a="decline">Not now</button>`);return}
  if(picking){showPick();return}
  if(o&&oppHere(o))awaySince=0;else if(!awaySince)awaySince=Date.now();
  const away=awaySince&&Date.now()-awaySince>AWAY_MS;
  const L=curL();dots(L);
  if(L>=nl()){final(o);return}
  // previous level just decided: show who won it
  if(shown<L-1&&phase!=='result'){phase='result';level=L-1;result(L-1,o)}
  if(phase==='result'){result(level,o);return}
  const mine=S.fin[L]!=null||S.gv[L]!=null;
  if(mine){ // I finished (or was beaten) and the other side has not answered yet
   phase='pend';level=L;locked=true;render();
   if(num(S.fin[L])&&away&&S.oc.fin[L]==null&&S.oc.gv[L]==null){S.pv[L]=1;saveS();push();tick();return}
   over(`<h2>Sorted in ${(S.fin[L]/1000).toFixed(1)}s!</h2><p>${o&&oppHere(o)?'Waiting for '+esc(S.oc.nm)+' to finish…':esc(S.oc.nm||'Your partner')+' stepped away. Waiting a few seconds…'}</p>`);
   clearTimeout(timer);timer=setTimeout(tick,1000);return}
  if(phase==='play'&&level===L){watchRival();return}
  if(phase==='count'&&level===L)return;
  const saved=ctx.load('b:'+low(me()));
  if(saved&&saved.ep===S.ep&&saved.sd===S.sd&&saved.L===L){over(null);load(L);watchRival();return} // rejoin mid-level
  // first level needs both of you in the game
  if(L===0&&!(S.fin[0]!=null||S.oc.fin[0]!=null)&&!(o&&oppHere(o))){over(`<h2>Waiting for ${esc(S.oc.nm||'your partner')}</h2><p>${o?esc(o.nm)+' is '+(o.view===ID?'practicing':'on the menu')+'. The match starts when you are both here.':'Ask them to open Color Stack Duel.'}</p><div class="big">…</div>${lvBtn()}${practiceBtn}`);return}
  countdown(L);
 }
 function watchRival(){ // they finished first: I keep playing only while my clock is under their time
  clearTimeout(timer);clearInterval(iv);const ob=S.oc.fin[level];over(null);
  if(!num(ob)||locked)return;
  const left=ob-elapsed();
  if(left<=0){locked=true;S.gv[level]=1;saveS();saveB();push();tick();return}
  iv=setInterval(()=>{if(dead||locked){clearInterval(iv);return}render();if(ob-elapsed()<=0){clearInterval(iv);watchRival()}},200);render()}
 function countdown(L){clearTimeout(timer);clearInterval(iv);phase='count';level=L;locked=true;B=null;render();let n=3;
  const step=()=>{if(dead||phase!=='count')return;if(n==0){over(null);load(L);return}over(`<p>Level ${L+1} of ${nl()} · ${NAMES[L]}</p><div class="big">${n}</div>`);ctx.sound('tick');n--;timer=setTimeout(step,700)};push();step()}
 function result(L,o){const w=win(L),a=S.fin[L],b=S.oc.fin[L];
  const t=w==1?a:b;const loserT=w==1?b:a;
  const html=`<h2 class="${w==1?'you':'them'}" style="color:${w==1?'var(--you)':'var(--them)'}">${w==1?'You got it!':esc(S.oc.nm)+' got it first'}</h2><p>${num(t)?'Sorted in '+(t/1000).toFixed(1)+'s':''}${num(loserT)?' · other: '+(loserT/1000).toFixed(1)+'s':''}</p><p>Next: level ${L+2}</p>`;
  locked=true;render();
  if(R('over').dataset.k!==html){over(html);}
  if(shown<L){shown=L;ctx.sound(w==1?'win':'lose');clearTimeout(timer);timer=setTimeout(()=>{if(dead)return;phase='wait';tick()},2400)}}
 function final(o){phase='final';locked=true;clearInterval(iv);render();const[a,b]=scores();
  if(shown<4){shown=4;ctx.sound(a>b?'win':a<b?'lose':'ok')}
  over(`<h2 style="color:${a>b?'var(--you)':a<b?'var(--them)':'#f2c14e'}">${a>b?'You win the match!':a<b?esc(S.oc.nm||'They')+' wins the match!':'It is a tie!'}</h2><p>Final score ${a} to ${b}</p><button class="go" data-a="again">Rematch</button><button class="ghost" data-a="home">Back to games</button>`)}

 const off=ctx.onChange(()=>{if(!dead)tick()});
 const hb=setInterval(()=>{if(!dead&&(phase==='pend'||awaySince))tick()},1500);
 shown=curL()-1;if(ctx.mode()==='solo'){R('opS').textContent='';setTimeout(startPractice,0)}else{over('<h2>Connecting…</h2>');render();push();setTimeout(tick,0)}
 return{unmount(){dead=true;off();window.removeEventListener('resize',onResize);if(window.visualViewport)window.visualViewport.removeEventListener('resize',onResize);clearTimeout(timer);clearInterval(iv);clearInterval(hb);clearTimeout(confirmT);saveB();ctx.setState(Object.assign({},{v:2,ep:S.ep,sd:S.sd,nl:S.nl,vs:S.vs,fin:S.fin,gv:S.gv,pv:S.pv,of:{nm:S.oc.nm,fin:S.oc.fin,gv:S.oc.gv,pv:S.oc.pv},ph:'away'}))},refresh(){tick()}};
}});
})();
