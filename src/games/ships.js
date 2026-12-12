/* Ship Hunt: two-player hidden-fleet guessing game for Date Night Games.
   Each phone keeps its own fleet (never sent). Presence carries only shots, answers and revealed sunk ships. */
(function(){
const ID='ships',COLS='ABCDEFGHIJK',W=11,H=9,N=W*H;
const SHIPS=[{n:'Flagship',l:5},{n:'Frigate',l:4},{n:'Corvette',l:3},{n:'Submarine',l:3},{n:'Patrol boat',l:2}];
const NS=SHIPS.length;
const lbl=c=>COLS[c%W]+(Math.floor(c/W)+1);
const low=s=>String(s||'').trim().toLowerCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isInt=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const cellsOf=(s,i)=>{const o=[];for(let k=0;k<SHIPS[i].l;k++){const r=s.r+(s.d?k:0),c=s.c+(s.d?0:k);o.push(r<0||r>=H||c<0||c>=W?-1:r*W+c)}return o};
function fleetOk(f){if(!Array.isArray(f)||f.length!=NS)return false;const seen=new Set();
 for(let i=0;i<NS;i++){const s=f[i];if(!s||!isInt(s.r,0,H-1)||!isInt(s.c,0,W-1)||(s.d!==0&&s.d!==1))return false;for(const c of cellsOf(s,i)){if(c<0||seen.has(c))return false;seen.add(c)}}return true}
function partialOk(f,upto){const seen=new Set();for(let i=0;i<=upto;i++){for(const c of cellsOf(f[i],i)){if(c<0||seen.has(c))return false;seen.add(c)}}return true}
function randFleet(){for(;;){const f=[];let ok=true;for(let i=0;i<NS&&ok;i++){let placed=false;for(let t=0;t<300&&!placed;t++){f[i]={r:Math.floor(Math.random()*H),c:Math.floor(Math.random()*W),d:Math.random()<.5?0:1};if(partialOk(f,i))placed=true}ok=placed}if(ok&&fleetOk(f))return f}}
const cleanCells=a=>{if(!Array.isArray(a))return[];const o=[],s=new Set();for(const n of a.slice(0,N)){if(!isInt(n,0,N-1)||s.has(n))break;s.add(n);o.push(n)}return o};
const cleanCodes=a=>{if(!Array.isArray(a))return[];const o=[];for(const n of a.slice(0,N)){if(!isInt(n,0,1+NS))break;o.push(n)}return o};
const startsWith=(b,a)=>a.length<=b.length&&a.every((x,i)=>b[i]===x);
const rid=()=>Math.random().toString(36).slice(2,10);

const CSS=`
.fh{position:relative;max-width:620px;margin:0 auto;padding:4px 2px 24px;--sea:color-mix(in srgb,#2f86d6 30%,var(--panel));--sea2:color-mix(in srgb,#2f86d6 46%,var(--panel));--hull:color-mix(in srgb,var(--ink) 58%,var(--panel));--fire:#ff6a3d}
.fh *{box-sizing:border-box;min-width:0}
.fh-score{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;background:var(--panel);border-radius:18px;padding:8px 14px}
.fh-score b{font:600 18px Fredoka,Nunito,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fh-score .r{text-align:right}
.fh-score small{display:block;font-size:13px;color:var(--mute)}
.fh-pts{font:700 32px Fredoka,Nunito,sans-serif;white-space:nowrap}.fh-pts i{font-style:normal;color:var(--mute);padding:0 6px}
.fh .you{color:var(--you)}.fh .them{color:var(--them)}
.fh-status{margin:10px 0 8px;text-align:center;font:700 18px Nunito,sans-serif;min-height:28px;text-wrap:balance}
.fh-status.go{color:var(--acc)}
.fh-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.fh button{font:800 17px Nunito,sans-serif;min-height:56px;border:0;border-radius:16px;padding:0 16px;cursor:pointer;color:var(--ink);background:var(--panel2);touch-action:manipulation}
.fh button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.fh button:disabled{opacity:.45;cursor:default}
.fh button.on{background:var(--ink);color:var(--bg)}
.fh button.go{background:var(--acc);color:var(--accInk)}
.fh-wrap{background:var(--panel);border-radius:18px;padding:8px 8px 10px 4px}
.fh-cap{display:flex;justify-content:space-between;align-items:baseline;padding:0 6px 6px 22px;font:600 15px Fredoka,Nunito,sans-serif}
.fh-cap small{font:700 13px Nunito,sans-serif;color:var(--mute)}
.fh-grid{display:grid;grid-template-columns:16px minmax(0,1fr);grid-template-rows:18px auto;gap:3px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fh-cols{grid-column:2;display:grid;grid-template-columns:repeat(${W},minmax(0,1fr))}.fh-rows{display:grid;grid-template-rows:repeat(${H},minmax(0,1fr))}
.fh-l{display:grid;place-items:center;font:800 12px Nunito,sans-serif;color:var(--mute)}
.fh-board{position:relative;aspect-ratio:${W}/${H};border-radius:10px;overflow:hidden;--s1:#0d4a72;--s2:#062238;background:radial-gradient(120% 90% at 30% 15%,var(--s1),var(--s2));box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 0 -20px 40px rgba(0,0,0,.25)}
html.lt .fh-board,:root[data-theme=light] .fh-board{--s1:#3aa6d8;--s2:#13628f}
.fh-board::before{content:"";position:absolute;inset:-60px 0 0 -60px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='32'%3E%3Cpath d='M0 20q8-6 16 0t16 0 16 0 16 0' fill='none' stroke='%23ffffff' stroke-opacity='.10' stroke-width='1.6'/%3E%3Cpath d='M-16 6q8-5 16 0t16 0 16 0 16 0 16 0' fill='none' stroke='%23ffffff' stroke-opacity='.06' stroke-width='1.2'/%3E%3C/svg%3E");animation:fhsea 14s linear infinite;pointer-events:none}
@keyframes fhsea{to{transform:translate(64px,32px)}}
.fh-cells{position:absolute;inset:0;display:grid;grid-template-columns:repeat(${W},minmax(0,1fr));grid-template-rows:repeat(${H},minmax(0,1fr));z-index:2}
.fh-c{cursor:pointer;border-right:1px solid rgba(255,255,255,.12);border-bottom:1px solid rgba(255,255,255,.12)}
.fh-c:nth-child(${W}n){border-right:0}.fh-c:nth-last-child(-n+${W}){border-bottom:0}
.fh-c.dis{cursor:default}
.fh-svg{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:visible}
.fh-svg .fl{transform-box:fill-box;transform-origin:50% 100%;animation:fhfl .5s ease-in-out infinite alternate}
.fh-svg .sm{transform-box:fill-box;transform-origin:50% 50%;animation:fhsm 2.6s ease-out infinite}
.fh-svg .pop{transform-box:fill-box;transform-origin:50% 50%;animation:fhpop .45s ease-out}
.fh-svg .pulse{transform-box:fill-box;transform-origin:50% 50%;animation:fhp .6s ease-in-out infinite alternate}
.fh-svg .selg{animation:fhp .8s ease-in-out infinite alternate}
@keyframes fhfl{to{transform:scale(.82,1.12)}}
@keyframes fhsm{0%{opacity:.55;transform:translate(0,0) scale(.6)}100%{opacity:0;transform:translate(10px,-40px) scale(1.6)}}
@keyframes fhpop{from{transform:scale(.2);opacity:0}}
@keyframes fhp{to{opacity:.45}}
.fh-ctl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.fh-ctl.one{grid-template-columns:1fr}
.fh-fire{min-height:64px!important;font-size:20px!important}
.fh-fleets{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.fh-fl{background:var(--panel);border-radius:16px;padding:10px 12px}
.fh-fl h4{margin:0 0 6px;font:600 15px Fredoka,Nunito,sans-serif}
.fh-fl div{display:flex;align-items:center;gap:6px;font-size:14px;line-height:1.2;padding:3px 0}
.fh-fl span.bx{display:inline-flex;gap:2px;flex:none}.fh-fl span.bx i{width:8px;height:10px;border-radius:2px;background:var(--hull)}
.fh-fl .dead{color:var(--mute);text-decoration:line-through}.fh-fl .dead span.bx i{background:var(--bad)}
.fh-foot{display:flex;justify-content:center;margin-top:14px}
.fh-help{font-size:14px;color:var(--mute);text-align:center;margin:10px 6px 0}
.fh-ban{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.8);z-index:50;pointer-events:none;opacity:0;transition:opacity .18s,transform .25s cubic-bezier(.3,1.5,.5,1);background:var(--panel);border-radius:22px;padding:18px 26px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,.45);max-width:88vw}
.fh-ban.show{opacity:1;transform:translate(-50%,-50%) scale(1)}
.fh-ban b{display:block;font:700 clamp(34px,10vw,52px)/1.05 Fredoka,Nunito,sans-serif}
.fh-ban span{display:block;margin-top:6px;font:700 17px Nunito,sans-serif;color:var(--mute)}
.fh-ban.hit b,.fh-ban.sink b{color:var(--fire)}.fh-ban.miss b{color:var(--mute)}
.fh-ban.sink{background:color-mix(in srgb,var(--bad) 22%,var(--panel))}
.fh-over{position:absolute;inset:0;z-index:20;display:grid;place-items:start center;padding-top:60px;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(3px);border-radius:18px}
.fh-over .card{background:var(--panel);border-radius:22px;padding:22px;max-width:340px;width:92%;text-align:center;display:grid;gap:12px;box-shadow:0 16px 48px rgba(0,0,0,.35)}
.fh-over h2{margin:0;font:700 clamp(30px,8vw,42px)/1.05 Fredoka,Nunito,sans-serif}
.fh-over p{margin:0;color:var(--mute);font-size:17px}
.fh-hide{display:none!important}
@media (prefers-reduced-motion:reduce){.fh *{animation:none!important;transition:none!important}.fh-ban{transition:none}}
`;

function mount(root,ctx){
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 const meKey=low(ctx.me&&ctx.me.nm);
 const solo=!!(ctx.mode&&ctx.mode()==='solo');const BOT=meKey==='computer'?'Robot':'Computer';
 const KEY='st:'+meKey+(solo?':solo':'');let botT=null;
 let L=null;
 try{const v=ctx.load(KEY);if(v&&typeof v=='object')L=v}catch(e){}
 const blank=()=>({ep:1,sd:'',fleet:randFleet(),fe:1,rdy:false,sh:[],osh:[],oan:[],osk:{},ofl:null,on:'',ordy:false,oep:0,res:{},lost:false,rq:null,rd:''});
 if(!L||typeof L!='object')L=blank();
 L.osk={};
 const B=blank();for(const k in B)if(L[k]===undefined)L[k]=B[k];
 if(!fleetOk(L.fleet)){L.fleet=randFleet();if(L.sh.length||L.osh.length)L.lost=true;L.rdy=false}
 let popK='',lastSvg='',sel=-1,aim=-1,view=null,manualView=false,lastTurn='',confirmT=null,banT=null,banQ=[],banBusy=false,dead=false,overShownEp=0,ovKey='',lookEp=0;
 let seenMine=L.oan.length,seenTheirs=L.osh.length;

 root.innerHTML=`<div class="fh">
 <div class="fh-score"><div><b class="you" id="fhMe"></b><small id="fhMeS"></small></div><div class="fh-pts"><span class="you" id="fhA">0</span><i>:</i><span class="them" id="fhB">0</span></div><div class="r"><b class="them" id="fhOp"></b><small id="fhOpS"></small></div></div>
 <div class="fh-status" id="fhStatus" aria-live="polite"></div>
 <div class="fh-tabs" id="fhTabs"><button id="fhTT">Their waters</button><button id="fhTF">My fleet</button></div>
 <div class="fh-wrap"><div class="fh-cap"><span id="fhCap"></span><small id="fhCapS"></small></div><div class="fh-grid" id="fhGrid"></div></div>
 <div class="fh-ctl" id="fhCtl"></div>
 <p class="fh-help" id="fhHelp"></p>
 <div class="fh-fleets"><div class="fh-fl" id="fhFlT"></div><div class="fh-fl" id="fhFlM"></div></div>
 <div class="fh-foot"><button id="fhNew">New match</button></div>
 <div class="fh-over fh-hide" id="fhOver"></div>
 <div class="fh-ban" id="fhBan"></div>
 </div>`;
 const q=s=>root.querySelector('#'+s);
 // build grid once
 {let h='<div></div><div class="fh-cols">'+[...COLS].map(c=>`<div class="fh-l">${c}</div>`).join('')+'</div><div class="fh-rows">'+Array.from({length:H},(_,r)=>`<div class="fh-l">${r+1}</div>`).join('')+'</div><div class="fh-board"><svg class="fh-svg" id="fhSvg" viewBox="0 0 '+W*100+' '+H*100+'" preserveAspectRatio="none"></svg><div class="fh-cells">';
  for(let i=0;i<N;i++)h+=`<div class="fh-c" data-i="${i}" role="button" aria-label="${lbl(i)}"></div>`;
  q('fhGrid').innerHTML=h+'</div></div>'}
 const cellEls=[...q('fhGrid').querySelectorAll('.fh-c')];

 /* ---------- derived ---------- */
 function ensureBot(){if(!L.bot||L.bot.ep!==L.ep||!fleetOk(L.bot.fleet))L.bot={ep:L.ep,fleet:randFleet(),sh:[]};return L.bot}
 function botState(){const b=ensureBot(),an=answers(b.fleet,L.sh);
  const S={v:1,ep:L.ep,sd:L.sd,rdy:true,sh:b.sh,osh:L.sh,an:pub(an),res:{}};
  if(sunkSet(an).size>=NS||sunkSet(answers(L.fleet,b.sh)).size>=NS)S.fl=b.fleet.map((x,i)=>cellsOf(x,i));return S}
 function botPick(){const b=ensureBot(),shot=new Set(b.sh),an=pub(answers(L.fleet,b.sh)),sunkC=new Set();
  {const hit=new Set();const run=(c,d)=>{const o=[c];const same=(x,y)=>d===W||Math.floor(x/W)===Math.floor(y/W);let x=c;while(x-d>=0&&same(x,x-d)&&hit.has(x-d)&&!sunkC.has(x-d)){x-=d;o.push(x)}x=c;while(x+d<N&&same(x,x+d)&&hit.has(x+d)&&!sunkC.has(x+d)){x+=d;o.push(x)}return o};
   b.sh.forEach((c,i)=>{if(an[i]>=1)hit.add(c);if(an[i]===2){const h=run(c,1),v=run(c,W);(h.length>=v.length?h:v).slice(0,5).forEach(x=>sunkC.add(x))}})}
  const open=c=>c>=0&&c<N&&!shot.has(c);const nb=c=>{const r=Math.floor(c/W),q=c%W,o=[];if(r>0)o.push(c-W);if(r<H-1)o.push(c+W);if(q>0)o.push(c-1);if(q<W-1)o.push(c+1);return o};
  const hits=b.sh.filter((c,i)=>an[i]>=1&&!sunkC.has(c));
  if(hits.length){const line=[];
   for(const h of hits)for(const d of [1,W]){if(hits.includes(h+d)&&(d===W||Math.floor((h+d)/W)===Math.floor(h/W))){let a=h,z=h+d;while(hits.includes(a-d)&&(d===W||Math.floor((a-d)/W)===Math.floor(a/W)))a-=d;while(hits.includes(z+d)&&(d===W||Math.floor((z+d)/W)===Math.floor(z/W)))z+=d;
    for(const e of [a-d,z+d])if(open(e)&&(d===W||Math.floor(e/W)===Math.floor(h/W)))line.push(e)}}
   const cand=line.length?line:[...new Set(hits.flatMap(nb))].filter(open);if(cand.length)return cand[Math.floor(Math.random()*cand.length)]}
  const all=[...Array(N).keys()].filter(open),par=all.filter(c=>(Math.floor(c/W)+c%W)%2===0);const pool=par.length?par:all;return pool[Math.floor(Math.random()*pool.length)]}
 function botMove(){if(!solo||dead||botT)return;if(turn()!=='them')return;
  botT=setTimeout(()=>{botT=null;if(dead||turn()!=='them')return;const b=ensureBot(),c=botPick();if(c===undefined)return;b.sh=b.sh.concat(c);publish();refresh()},950+Math.random()*700)}
 function oppPeer(){
  if(solo)return{peer:'bot',nm:BOT,state:botState()};
  const ps=(ctx.peers()||[]).filter(p=>!p.sameTab&&p.nm&&low(p.nm)!==meKey&&p.state&&typeof p.state=='object'&&p.state.v===1);
  return ps.find(p=>low(p.nm)===L.on)||ps[0]||null}
 const oppName=()=>{const p=oppPeer();return p?String(p.nm).slice(0,16):(L.onm||'')};
 function iFirst(){const a=[meKey,L.on||'~'].sort();return a[L.ep%2]===meKey}
 function shipAt(f,c){for(let i=0;i<NS;i++)if(cellsOf(f[i],i).includes(c))return i;return -1}
 function answers(fleet,shots){const out=[],shotSet=new Set();
  for(const c of shots){shotSet.add(c);const k=shipAt(fleet,c);if(k<0){out.push(0);continue}
   const all=cellsOf(fleet[k],k).every(x=>shotSet.has(x));out.push(all?2+k:1)}return out}
 const myAnswers=()=>answers(L.fleet,L.osh);
 const pub=a=>a.map(x=>x>=2?2:x);const sinks=codes=>codes.filter(x=>x>=2).length;
 const sunkSet=codes=>new Set(codes.filter(x=>x>=2).map(x=>x-2));
 function mySunkCells(){const s=sunkSet(myAnswers()),o={};for(const k of s)o[k]=cellsOf(L.fleet[k],k);return o}
 function iWon(){return sinks(L.oan)>=NS}
 function iLost(){return sunkSet(myAnswers()).size>=NS}
 const over=()=>iWon()||iLost();
 const both=()=>L.rdy&&L.ordy&&!!L.on;
 function turn(){ // 'me' | 'them' | 'wait' (my shot unanswered) | ''
  if(!both()||over()||L.lost)return'';
  if(L.oan.length<L.sh.length)return'wait';
  const f=iFirst();
  if(f?L.sh.length===L.osh.length:L.osh.length===L.sh.length+1)return'me';
  return'them'}
 function scores(){let a=0,b=0;for(const k in L.res){const w=L.res[k];if(w===meKey)a++;else if(w&&w===L.on)b++}return[a,b]}

 /* ---------- sync ---------- */
 function publish(){
  const S={v:1,ep:L.ep,sd:L.sd,rdy:!!L.rdy&&!L.lost,sh:L.sh,osh:L.osh,an:L.lost?[]:pub(myAnswers()),res:L.res,rq:!solo&&L.rq&&L.rq.ep===L.ep?L.rq.id:'',rqe:L.ep,rd:L.rd||''};
  if(over()&&!L.lost)S.fl=L.fleet.map((s,i)=>cellsOf(s,i));
  if(!solo)try{ctx.setState(S)}catch(e){}
  try{ctx.save(KEY,L)}catch(e){}
 }
 function resetMatch(ep,sd){L.ep=ep;L.sd=sd;L.fleet=randFleet();L.fe=ep;L.rdy=false;L.sh=[];L.osh=[];L.oan=[];L.osk={};L.ofl=null;L.ordy=false;L.lost=false;L.rq=null;
  sel=-1;aim=-1;view=null;manualView=false;seenMine=0;seenTheirs=0;hideOver()}
 function merge(){
  const p=oppPeer();if(!p)return false;
  const o=p.state,before=JSON.stringify(L);
  const oep=isInt(o.ep,1,1e9)?o.ep:1,osd=typeof o.sd=='string'?o.sd.slice(0,16):'';
  if(low(p.nm)!==L.on){L.on=low(p.nm)}
  L.onm=String(p.nm).slice(0,16);
  // results are permanent facts: union
  if(o.res&&typeof o.res=='object')for(const k in o.res){if(/^\d{1,9}$/.test(k)&&typeof o.res[k]=='string'&&!(k in L.res))L.res[k]=o.res[k].slice(0,16)}
  if(oep>L.ep||(oep===L.ep&&osd>L.sd)){
   resetMatch(oep,osd);
   const mine=cleanCells(o.osh),theirs=cleanCells(o.sh);
   if(mine.length||theirs.length){L.sh=mine;L.osh=theirs;L.rdy=true;L.lost=true} // shots exist but my fleet for that match is gone
  }
  if(oep!==L.ep){if(JSON.stringify(L)!==before){publish()}return true}
  L.ordy=!!o.rdy;
  // recover my own shots from their mirror
  const mine=cleanCells(o.osh);if(startsWith(mine,L.sh)&&mine.length>L.sh.length&&!over())L.sh=mine;
  // their shots: only accept what turn order allows
  if(L.rdy&&L.ordy){const allow=iFirst()?L.sh.length:L.sh.length+1;let t=cleanCells(o.sh).slice(0,allow);
   if(startsWith(t,L.osh))L.osh=t}
  const an=cleanCodes(o.an).slice(0,L.sh.length);if(startsWith(an,L.oan))L.oan=an;
  if(Array.isArray(o.fl)&&o.fl.length===NS){const f=o.fl.map(cleanCells);if(f.every((c,i)=>c.length===SHIPS[i].l))L.ofl=f}
  if(over()&&!L.res[L.ep])L.res[L.ep]=iWon()?meKey:L.on;
  if(JSON.stringify(L)!==before){publish();return true}
  return false}

 /* ---------- banners ---------- */
 function banner(cls,big,small,snd){banQ.push({cls,big,small,snd});if(banQ.length>1)banQ.splice(0,banQ.length-1);if(!banBusy)nextBan();else{clearTimeout(banT);banT=setTimeout(nextBan,450)}}
 function nextBan(){const b=banQ.shift();const el=q('fhBan');if(!b||dead){banBusy=false;if(!dead)render();return}banBusy=true;
  el.className='fh-ban '+b.cls;el.innerHTML=`<b>${esc(b.big)}</b>${b.small?`<span>${esc(b.small)}</span>`:''}`;
  if(b.snd)try{ctx.sound(b.snd)}catch(e){}
  requestAnimationFrame(()=>el.classList.add('show'));
  clearTimeout(banT);banT=setTimeout(()=>{el.classList.remove('show');banT=setTimeout(nextBan,220)},b.cls==='sink'?2000:1300)}
 function announce(){
  const nm=oppName()||'They';
  while(seenMine<L.oan.length){const i=seenMine++,code=L.oan[i],cell=L.sh[i];
   if(code===0)banner('miss','Miss',lbl(cell)+' was open water','miss');
   else if(code===1)banner('hit','Hit!',lbl(cell)+' is a hit. Keep hunting','hit');
   else banner('sink','Sunk!',`You sank one of ${nm}'s ships at ${lbl(cell)}`,'sink')}
  const mine=myAnswers();
  while(seenTheirs<L.osh.length){const i=seenTheirs++,code=mine[i],cell=L.osh[i];
   if(code===0)banner('miss',`${nm} missed`,'Shot at '+lbl(cell),'miss');
   else if(code===1)banner('hit',`${nm} hit you`,`Your ${SHIPS[shipAt(L.fleet,cell)].n} took a hit at ${lbl(cell)}`,'hit');
   else banner('sink',`${nm} sank your ${SHIPS[code-2].n}`,'Shot at '+lbl(cell),'sink')}
 }

 /* ---------- render ---------- */
 const DEFS=`<defs><linearGradient id="fhHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cad3"/><stop offset=".45" stop-color="#8d97a3"/><stop offset="1" stop-color="#4f5863"/></linearGradient>
 <linearGradient id="fhDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b2a2"/><stop offset="1" stop-color="#8f8a7c"/></linearGradient>
 <linearGradient id="fhSub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6773"/><stop offset=".5" stop-color="#323a44"/><stop offset="1" stop-color="#1b2027"/></linearGradient>
 <radialGradient id="fhGlow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".95"/><stop offset=".45" stop-color="#ff6a2b" stop-opacity=".55"/><stop offset="1" stop-color="#ff3b1f" stop-opacity="0"/></radialGradient>
 <radialGradient id="fhSmoke"><stop offset="0" stop-color="#4a4a4a" stop-opacity=".8"/><stop offset="1" stop-color="#4a4a4a" stop-opacity="0"/></radialGradient></defs>`;
 const tur=(x,y,big)=>{const r=big?11:8;return`<g><rect x="${x}" y="${y-2.5}" width="${r*2.3}" height="5" rx="2" fill="#3c434c"/><circle cx="${x}" cy="${y}" r="${r}" fill="#6f7984" stroke="#3c434c" stroke-width="2"/><circle cx="${x-2}" cy="${y-2}" r="${r*.4}" fill="#9aa4ae"/></g>`};
 const bridge=(x,w)=>`<rect x="${x}" y="36" width="${w}" height="28" rx="5" fill="#d9dee4" stroke="#59626d" stroke-width="2"/><rect x="${x+w-9}" y="40" width="5" height="20" rx="2" fill="#2d3a48"/><rect x="${x+6}" y="44" width="${w-20}" height="12" rx="3" fill="#a7b0ba"/>`;
 function shipBody(k){const l=SHIPS[k].l,X=l*100;
  const hull=`M12,32 Q12,22 24,22 L${X-80},22 Q${X-22},26 ${X-5},50 Q${X-22},74 ${X-80},78 L24,78 Q12,78 12,68 Z`;
  const deck=`M22,34 Q22,30 28,30 L${X-82},30 Q${X-34},33 ${X-20},50 Q${X-34},67 ${X-82},70 L28,70 Q22,70 22,66 Z`;
  const wake=`<path d="M14,50 L2,40 M14,50 L2,60" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/><ellipse cx="${X/2}" cy="56" rx="${X/2+4}" ry="34" fill="#000" opacity=".22"/>`;
  if(SHIPS[k].n==='Submarine'){return wake+`<path d="M10,50 Q10,32 40,32 L${X-60},32 Q${X-8},34 ${X-8},50 Q${X-8},66 ${X-60},68 L40,68 Q10,68 10,50 Z" fill="url(#fhSub)" stroke="#11161c" stroke-width="2"/><path d="M30,42 L${X-50},42" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/><rect x="${X*.45}" y="38" width="46" height="24" rx="12" fill="#2a3139" stroke="#11161c" stroke-width="2"/><rect x="${X*.45+16}" y="46" width="14" height="8" rx="3" fill="#57616c"/><path d="M14,40 L4,34 M14,60 L4,66" stroke="#2a3139" stroke-width="5" stroke-linecap="round"/>`}
  let d=wake+`<path d="${hull}" fill="url(#fhHull)" stroke="#39414a" stroke-width="2.5"/><path d="${deck}" fill="url(#fhDeck)"/>`;
  if(l===5){d+=`<path d="M28,50 L${X-60},50" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 10" opacity=".75"/><rect x="${X*.62}" y="22" width="56" height="16" rx="3" fill="#d9dee4" stroke="#59626d" stroke-width="2"/><rect x="${X*.62+30}" y="26" width="8" height="8" fill="#2d3a48"/>`+tur(60,62,false)+tur(X-110,62,false)}
  else if(l===4){d+=tur(X-95,50,true)+tur(X-150,50,false)+bridge(X*.36,70)+`<rect x="${X*.36+76}" y="44" width="16" height="12" rx="3" fill="#59626d"/>`+tur(60,50,true)}
  else if(l===3){d+=tur(X-85,50,true)+bridge(X*.38,64)+`<circle cx="50" cy="50" r="7" fill="#59626d"/>`}
  else{d+=`<rect x="${X*.3}" y="36" width="${X*.32}" height="28" rx="8" fill="#e8ecf0" stroke="#59626d" stroke-width="2"/><rect x="${X*.3+X*.32-12}" y="40" width="6" height="20" rx="2" fill="#2d3a48"/>`+tur(X-55,50,false)}
  return d}
 function shipG(k,s,cls){const tr=s.d?`translate(${s.c*100+100},${s.r*100}) rotate(90)`:`translate(${s.c*100},${s.r*100})`;
  let x=`<g transform="${tr}" class="${cls||''}"><g transform="translate(0,50) scale(1,1.28) translate(0,-50)">${shipBody(k)}`;
  if(cls==='sel')x+=`<path class="selg" d="M8,16 H${SHIPS[k].l*100-8} V84 H8 Z" fill="none" stroke="var(--acc)" stroke-width="6" stroke-dasharray="18 10" rx="12"/>`;
  if(cls==='wreck')x+=`<path d="M12,32 Q12,22 24,22 L${SHIPS[k].l*100-80},22 Q${SHIPS[k].l*100-22},26 ${SHIPS[k].l*100-5},50 Q${SHIPS[k].l*100-22},74 ${SHIPS[k].l*100-80},78 L24,78 Q12,78 12,68 Z" fill="#1a0f0c" opacity=".6"/>`;x+='</g>';
  if(cls!=='wreck')x+='</g>';if(cls==='ghost')x='<g opacity=".5">'+x+'</g>';
  return x+'</g>'}
 function shipFromCells(cs){const srt=cs.slice().sort((a,b)=>a-b);return{r:Math.floor(srt[0]/W),c:srt[0]%W,d:srt.length>1&&srt[1]-srt[0]===W?1:0}}
 const ctr=i=>[(i%W)*100+50,Math.floor(i/W)*100+50];
 function fx(i,kind,fresh){const[x,y]=ctr(i);const p=fresh?' class="pop"':'';
  if(kind==='miss')return`<g${p}><circle cx="${x}" cy="${y}" r="30" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="#fff" fill-opacity=".85"/><circle cx="${x-22}" cy="${y-16}" r="3" fill="#fff" fill-opacity=".6"/><circle cx="${x+20}" cy="${y-20}" r="2.5" fill="#fff" fill-opacity=".6"/><circle cx="${x+24}" cy="${y+12}" r="2" fill="#fff" fill-opacity=".5"/></g>`;
  if(kind==='hit'||kind==='sunk'){const s=kind==='sunk'?1.05:1.2;return`<g${p}><circle cx="${x}" cy="${y}" r="${46*s}" fill="url(#fhGlow)"/><circle class="sm" cx="${x+6}" cy="${y-18}" r="18" fill="url(#fhSmoke)"/>
   <path class="fl" d="M${x},${y-34*s} C${x+16*s},${y-14*s} ${x+20*s},${y+4*s} ${x+12*s},${y+16*s} Q${x},${y+24*s} ${x-12*s},${y+16*s} C${x-20*s},${y+4*s} ${x-10*s},${y-10*s} ${x},${y-34*s} Z" fill="#ff5a1f"/>
   <path class="fl" d="M${x},${y-16*s} C${x+9*s},${y-4*s} ${x+10*s},${y+8*s} ${x+5*s},${y+14*s} Q${x},${y+18*s} ${x-5*s},${y+14*s} C${x-10*s},${y+8*s} ${x-6*s},${y-4*s} ${x},${y-16*s} Z" fill="#ffd25e"/></g>`}
  if(kind==='pend')return`<g class="pulse"><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="var(--acc)" stroke-width="6"/><circle cx="${x}" cy="${y}" r="8" fill="var(--acc)"/></g>`;
  if(kind==='aim')return`<g><circle cx="${x}" cy="${y}" r="34" fill="var(--acc)" fill-opacity=".18" stroke="var(--acc)" stroke-width="6"/><path d="M${x},${y-48} V${y-20} M${x},${y+20} V${y+48} M${x-48},${y} H${x-20} M${x+20},${y} H${x+48}" stroke="var(--acc)" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="var(--acc)"/></g>`;
  if(kind==='last')return`<rect x="${x-48}" y="${y-48}" width="96" height="96" rx="10" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"/>`;
  return''}
 function drawGrid(mode){
  const t=turn();let g=DEFS,top='';
  if(mode==='place'){L.fleet.forEach((s,k)=>{if(k!==sel)g+=shipG(k,s)});if(sel>=0)g+=shipG(sel,L.fleet[sel],'sel');
   cellEls.forEach(el=>el.className='fh-c')}
  else if(mode==='fleet'){const ans=myAnswers(),sk=mySunkCells();L.fleet.forEach((s,k)=>{g+=shipG(k,s,sk[k]?'wreck':'')});const last=L.osh.length-1;
   L.osh.forEach((c,i)=>{const a=ans[i];top+=fx(c,a===0?'miss':sk[shipAt(L.fleet,c)]?'sunk':'hit',i===last&&popK!=='f'+i&&(popK='f'+i))});if(last>=0)top+=fx(L.osh[last],'last');
   cellEls.forEach(el=>el.className='fh-c dis')}
  else{const res=new Map(L.sh.map((c,i)=>[c,L.oan[i]]));const sunkC=new Set(Object.values(L.osk).flat());
   if(L.ofl&&over())L.ofl.forEach((cs,k)=>{if(!L.osk[k])g+=shipG(k,shipFromCells(cs),'ghost')});
   for(const k in L.osk)g+=shipG(+k,shipFromCells(L.osk[k]),'wreck');
   const last=L.sh.length-1;
   L.sh.forEach((c,i)=>{const r=res.get(c);top+=fx(c,r===undefined?'pend':r===0?'miss':r>=2?'sunk':'hit',i===last&&r!==undefined&&popK!=='t'+i&&(popK='t'+i))});
   if(last>=0&&res.get(L.sh[last])!==undefined)top+=fx(L.sh[last],'last');
   if(aim>=0&&t==='me')top+=fx(aim,'aim');
   cellEls.forEach((el,i)=>{el.className='fh-c'+(t!=='me'||res.has(i)?' dis':'')})}
  const key=mode+g+top;if(key!==lastSvg){lastSvg=key;q('fhSvg').innerHTML=g+top}
 }
 function oppList(title,n){return `<h4 class="them">${esc(title)}</h4><div><b>${n} of ${NS} sunk</b></div>`+SHIPS.map(x=>`<div><span class="bx">${'<i></i>'.repeat(x.l)}</span>${esc(x.n)}</div>`).join('')+'<div style="color:var(--mute);font-size:13px">You won\'t be told which one sank.</div>'}
 function fleetList(title,codes,cls){const s=sunkSet(codes);
  return `<h4 class="${cls}">${esc(title)}</h4>`+SHIPS.map((x,i)=>`<div class="${s.has(i)?'dead':''}"><span class="bx">${'<i></i>'.repeat(x.l)}</span>${esc(x.n)}</div>`).join('')}
 function render(){
  if(dead)return;
  const nm=oppName(),present=!!oppPeer(),t=turn(),[a,b]=scores();
  q('fhMe').textContent=(ctx.me&&ctx.me.nm)||'You';q('fhOp').textContent=nm||'Partner';
  q('fhA').textContent=a;q('fhB').textContent=b;
  q('fhMeS').textContent=L.rdy?(both()?'Sinks '+sinks(L.oan)+'/5':'Ready'):'Placing ships';
  q('fhOpS').textContent=!nm?'Not here yet':!present?'Away':L.ordy?(both()?'Sinks '+sunkSet(myAnswers()).size+'/5':'Ready'):'Placing ships';
  const placing=!L.rdy&&!L.lost;
  // auto view follows the turn
  const tk=t+L.sh.length+':'+L.osh.length;
  if(tk!==lastTurn){lastTurn=tk;if(t==='me'||t==='wait'){manualView=false;view='target'}else if(t==='them'){manualView=false;setTimeout(()=>{if(!manualView&&turn()==='them'){view='fleet';render()}},banQ.length||banBusy?1500:0)} }
  if(!view)view=t==='them'?'fleet':'target';
  const mode=placing?'place':(!both()&&!over())?'fleet':view;
  q('fhTabs').classList.toggle('fh-hide',placing||!both());
  q('fhTT').classList.toggle('on',mode==='target');q('fhTF').classList.toggle('on',mode==='fleet');
  q('fhCap').textContent=mode==='target'?`${nm||'Their'}${nm?"'s":''} waters`:'Your fleet';
  q('fhCapS').textContent=mode==='target'?L.sh.length+' shots fired':mode==='fleet'&&both()?L.osh.length+' shots taken':'';
  let s='',go=false;
  if(L.lost)s='Your ships for this match aren\'t on this phone. Tap New match twice to start fresh.';
  else if(!L.on)s='Waiting for your partner to open Ship Hunt. You can place ships now.';
  else if(over())s=iWon()?'You sank the whole fleet!':`${nm} sank your whole fleet`;
  else if(placing)s='Place your ships, then tap Ready';
  else if(!L.ordy)s=`Waiting for ${nm} to place ships`;
  else if(!present)s=`${nm} stepped away. The game is saved.`;
  else if(t==='me'){s=aim>=0?`Aiming at ${lbl(aim)}. Tap Fire!`:'Your turn. Tap a square in their waters';go=true}
  else if(t==='wait')s='Firing…';
  else if(t==='them')s=`${nm} is aiming…`;
  q('fhStatus').textContent=s;q('fhStatus').classList.toggle('go',go);
  drawGrid(mode);
  // controls
  const ctl=q('fhCtl');
  if(placing){ctl.className='fh-ctl';ctl.innerHTML=`<button id="fhShuf">Shuffle</button><button id="fhRot"${sel<0?' disabled':''}>Turn ship</button><button class="go" id="fhReady">Ready</button>`;
   q('fhHelp').textContent=sel<0?'Tap a ship to pick it up.':`${SHIPS[sel].n} picked up. Tap a square to move it, or tap it again to turn it.`}
  else if(L.rdy&&!L.ordy&&!L.lost&&!over()){ctl.className='fh-ctl one';ctl.innerHTML=`<button id="fhEdit">Change my ships</button>`;q('fhHelp').textContent='Your ships stay on this phone. Nobody else can see them.'}
  else if(both()&&!over()&&!L.lost){ctl.className='fh-ctl one';const can=t==='me'&&aim>=0;
   ctl.innerHTML=`<button class="${t==='me'?'go ':''}fh-fire" id="fhFire"${can?'':' disabled'}>${t==='me'?(aim>=0?'Fire at '+lbl(aim):'Pick a square'):t==='wait'?'Firing…':'Their turn'}</button>`;
   q('fhHelp').textContent=mode==='target'?'Tap a square to aim, then Fire. Tap the same square again to fire too.':'Their shots land on your fleet here.'}
  else{ctl.className='fh-ctl one';ctl.innerHTML='';q('fhHelp').textContent=''}
  q('fhFlT').innerHTML=oppList(`${nm||'Their'}${nm?"'s":''} ships`,sinks(L.oan));
  q('fhFlM').innerHTML=fleetList('Your ships',L.lost?[]:myAnswers(),'you');
  const o=oppNow();let want='';
  if(L.rq&&L.rq.ep===L.ep&&!solo)want='wait';
  else if(theyAsk(o))want='ask:'+o.state.rq;
  else if(over()&&!L.lost&&!banBusy&&!banQ.length&&lookEp!==L.ep)want='over';
  if(want!==ovKey){ovKey=want;drawOv(want,o)}
 }
 const oppNow=()=>solo?null:oppPeer();
 const theyAsk=o=>!!(o&&o.state.ep===L.ep&&o.state.rqe===L.ep&&typeof o.state.rq=='string'&&o.state.rq&&o.state.rq!==L.rd);
 function requestNew(){const o=oppNow();
  if(solo||!o){ctx.sound('ok');fresh();return}
  if(theyAsk(o)){acceptNew();return}
  L.rq={id:rid(),ep:L.ep};ctx.sound('tap');publish();render()}
 function acceptNew(){L.rq=null;ctx.sound('ok');fresh()}
 function checkRq(){if(solo||!L.rq)return false;const o=oppNow();if(!o)return false;
  if(o.state.rd===L.rq.id){L.rq=null;publish();try{ctx.toast(String(o.nm).slice(0,16)+' said not now')}catch(e){}return false}
  if(theyAsk(o)){acceptNew();return true}return false}
 function drawOv(k,o){const el=q('fhOver');if(!k){hideOver();return}
  const nm=esc(oppName()||'Partner'),what=over()?'a rematch':'a new match';el.classList.remove('fh-hide');
  if(k==='wait'){el.innerHTML=`<div class="card"><h2>Asked for ${what}</h2><p>Waiting for ${nm} to accept…</p><button id="fhCancel">Cancel</button></div>`;
   q('fhCancel').onclick=()=>{L.rq=null;ctx.sound('tap');publish();render()};return}
  if(k.startsWith('ask:')){try{ctx.sound('tick')}catch(e){}
   el.innerHTML=`<div class="card"><h2>${nm} wants ${what}</h2><p>${over()?'Hide a new fleet and play again?':'This ends the current game for both of you.'}</p><button class="go" id="fhYes">Yes, let's go</button><button id="fhNo">Not now</button></div>`;
   q('fhYes').onclick=acceptNew;q('fhNo').onclick=()=>{const op=oppNow();if(op)L.rd=op.state.rq;ctx.sound('tap');publish();render()};return}
  if(k==='over')showOver()}
 function showOver(){const w=iWon(),[a,b]=scores(),nm=oppName()||'Partner';
  if(overShownEp!==L.ep)try{ctx.sound(w?'win':'lose')}catch(e){}overShownEp=L.ep;
  const o=q('fhOver');o.classList.remove('fh-hide');
  o.innerHTML=`<div class="card"><h2 class="${w?'you':'them'}">${w?'You win!':esc(nm)+' wins!'}</h2><p>Score ${a} : ${b}. ${w?'Every ship found.':'Their hidden ships are shown in their waters.'}</p><button class="go" id="fhRe">Rematch</button><button id="fhLook">Look at the boards</button></div>`;
  q('fhRe').onclick=requestNew;q('fhLook').onclick=()=>{lookEp=L.ep;hideOver();view='target';manualView=true;render()}}
 function hideOver(){ovKey='';const o=q('fhOver');o.classList.add('fh-hide');o.innerHTML=''}
 function fresh(){const p=oppPeer();const oep=p&&isInt(p.state.ep,1,1e9)?p.state.ep:0;resetMatch(Math.max(L.ep,oep)+1,rid());overShownEp=0;publish();render()}

 /* ---------- input ---------- */
 function placeTap(i){
  const k=shipAt(L.fleet,i);
  if(sel<0){if(k>=0){sel=k;ctx.sound('tap')}render();return}
  if(k===sel){rotate(i);return}
  if(k>=0){sel=k;ctx.sound('tap');render();return}
  const s=L.fleet[sel],l=SHIPS[sel].l;let r=Math.floor(i/W),c=i%W;
  if(s.d){r=Math.min(r,H-l)}else{c=Math.min(c,W-l)}
  const f=L.fleet.slice();f[sel]={r,c,d:s.d};
  if(fleetOk(f)){L.fleet=f;ctx.sound('drop');publish()}else{ctx.sound('bad');try{ctx.toast('Ships can\'t overlap')}catch(e){}}
  render()}
 function rotate(pivot){
  const s=L.fleet[sel],l=SHIPS[sel].l,d=s.d?0:1;const cand=[];
  const pr=pivot>=0?Math.floor(pivot/W):s.r,pc=pivot>=0?pivot%W:s.c;
  for(let o=0;o<l;o++)cand.push(d?{r:pr-o,c:pc,d}:{r:pr,c:pc-o,d});
  cand.unshift({r:s.r,c:s.c,d});
  for(const n of cand){const f=L.fleet.slice();f[sel]=n;if(fleetOk(f)){L.fleet=f;ctx.sound('drop');publish();render();return}}
  ctx.sound('bad');try{ctx.toast('No room to turn it here')}catch(e){}}
 function fire(){if(turn()!=='me'||aim<0||L.sh.includes(aim))return;L.sh=L.sh.concat(aim);aim=-1;ctx.sound('tap');publish();refresh()}
 q('fhGrid').addEventListener('click',e=>{const el=e.target.closest('.fh-c');if(!el)return;const i=+el.dataset.i;
  if(!L.rdy&&!L.lost){placeTap(i);return}
  const mode=(!both()&&!over())?'fleet':view;
  if(mode!=='target'||turn()!=='me'||L.sh.includes(i))return;
  if(aim===i){fire();return}
  aim=i;ctx.sound('tick');render()});
 q('fhCtl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='fhShuf'){L.fleet=randFleet();sel=-1;ctx.sound('drop');publish();render()}
  else if(b.id==='fhRot'&&sel>=0)rotate(-1);
  else if(b.id==='fhReady'){L.rdy=true;sel=-1;ctx.sound('ok');publish();refresh()}
  else if(b.id==='fhEdit'){if(!L.ordy&&!L.osh.length){L.rdy=false;ctx.sound('tap');publish();render()}}
  else if(b.id==='fhFire')fire()});
 q('fhTT').onclick=()=>{view='target';manualView=true;ctx.sound('tap');render()};
 q('fhTF').onclick=()=>{view='fleet';manualView=true;ctx.sound('tap');render()};
 q('fhNew').onclick=()=>{const b=q('fhNew');if(!confirmT){b.textContent=solo||!oppNow()?'Tap again to restart':'Tap again to ask '+(oppName()||'partner');b.classList.add('go');confirmT=setTimeout(()=>{confirmT=null;b.textContent='New match';b.classList.remove('go')},3000);return}
  clearTimeout(confirmT);confirmT=null;b.textContent='New match';b.classList.remove('go');requestNew()};

 function refresh(){if(dead)return;merge();if(checkRq())return;announce();render();botMove()}
 const off=ctx.onChange(refresh);
 publish();refresh();
 return{unmount(){dead=true;clearTimeout(banT);clearTimeout(botT);clearTimeout(confirmT);try{typeof off=='function'&&off()}catch(e){}st.remove();root.innerHTML=''},refresh};
}

DNG.register({id:ID,title:'Ship Hunt',blurb:'Hide 5 ships, then take turns calling shots. Hit, miss, sunk.',tag:'1 or 2 players',
 art:`<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="80" rx="12" fill="#1d5fa3"/><g fill="#3d86cf">${Array.from({length:24},(_,i)=>`<rect x="${8+(i%6)*18}" y="${8+Math.floor(i/6)*17}" width="14" height="13" rx="3"/>`).join('')}</g><rect x="26" y="25" width="50" height="13" rx="6.5" fill="#d9dde6"/><circle cx="51" cy="31.5" r="5" fill="#ff6a3d"/><circle cx="87" cy="48.5" r="3" fill="#e8eef6" opacity=".8"/><rect x="98" y="25" width="14" height="47" rx="7" fill="#d9dde6"/></svg>`,
 mount});
})();
