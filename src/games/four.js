/* Four in a Row: Date Night Games, game id "four".
   Sync: presence only. My g_four = {ep, sd, a:[first,second], m:"move columns", h:[past results]}.
   Whose turn = a[m.length % 2]. Higher (ep, sd) wins; same epoch keeps the longer move list that extends the other. */
(()=>{
const ID='four',COLS=7,ROWS=6;
const K=s=>String(s||'').trim().toLowerCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=()=>Math.random().toString(36).slice(2,10);
const better=(x,y)=>!y||x.ep>y.ep||(x.ep===y.ep&&x.sd>y.sd);

/* ---------- rules ---------- */
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
function play(m){ // m: string of column digits. returns board + outcome, ignoring anything after an illegal move or a finish
 const g=Array.from({length:COLS},()=>[]);let line=null,n=0,last=-1;
 for(const ch of m){const c=+ch;if(!(c>=0&&c<COLS)||g[c].length>=ROWS||line)break;
  g[c].push(n%2);last=c;n++;line=winAt(g,c,g[c].length-1)}
 return{g,n,line,last,win:line?(n-1)%2:-1,draw:!line&&n===COLS*ROWS,over:!!line||n===COLS*ROWS};
}
function at(g,c,r){return c>=0&&c<COLS&&r>=0&&r<ROWS&&g[c][r]!==undefined?g[c][r]:-1}
function winAt(g,c,r){const p=g[c][r];
 for(const[dc,dr]of DIRS){const cells=[[c,r]];
  for(let s=1;at(g,c+dc*s,r+dr*s)===p;s++)cells.push([c+dc*s,r+dr*s]);
  for(let s=1;at(g,c-dc*s,r-dr*s)===p;s++)cells.push([c-dc*s,r-dr*s]);
  if(cells.length>=4)return cells}
 return null}
function clean(s){
 if(!s||typeof s!=='object')return null;
 const ep=Number.isInteger(s.ep)&&s.ep>=0?s.ep:null,sd=typeof s.sd==='string'?s.sd.slice(0,12):'';
 if(ep===null||!Array.isArray(s.a)||s.a.length!==2)return null;
 const a=s.a.map(x=>String(x||'').slice(0,16));if(!K(a[0])||!K(a[1])||K(a[0])===K(a[1]))return null;
 let m=typeof s.m==='string'?s.m.replace(/[^0-6]/g,'').slice(0,42):'';
 m=m.slice(0,play(m).n);
 const h=Array.isArray(s.h)?s.h.filter(x=>typeof x==='string').map(x=>x.slice(0,16)).slice(-150):[];
 return{ep,sd,a,m,h};
}
const has=(s,n)=>s&&s.a.some(x=>K(x)===K(n));
const result=s=>{const r=play(s.m);return r.line?K(s.a[r.win]):r.draw?'=':null};

/* ---------- computer opponent (practice) ---------- */
function aiMove(m){
 const order=[3,2,4,1,5,0,6],free=b=>order.filter(c=>b.g[c].length<ROWS);
 const b0=play(m);const opts=free(b0);
 for(const c of opts)if(play(m+c).line)return c;               // win now
 const me=b0.n%2;
 // block: would the opponent win there?
 for(const c of opts){const g=b0.g.map(x=>x.slice());g[c].push(1-me);if(winAt(g,c,g[c].length-1))return c}
 // avoid giving a win right above; prefer center, a little randomness
 const safe=opts.filter(c=>{const b=play(m+c);if(b.over)return true;return !free(b).some(d=>play(m+c+d).line)});
 const pool=safe.length?safe:opts;
 let best=pool[0],bs=-1e9;
 for(const c of pool){const g=b0.g.map(x=>x.slice());g[c].push(me);const r=g[c].length-1;let s=10-Math.abs(3-c)*3+Math.random()*4;
  for(const[dc,dr]of DIRS){let k=1;for(const sg of[1,-1])for(let t=1;at(g,c+dc*t*sg,r+dr*t*sg)===me;t++)k++;s+=k*k*2}
  if(s>bs){bs=s;best=c}}
 return best;
}

/* ---------- look ---------- */
const CSS=`
.f4{max-width:560px;margin:0 auto;padding:10px 12px 24px;display:flex;flex-direction:column;gap:12px;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.f4 .sc{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;background:var(--panel);border-radius:20px;padding:10px 14px}
.f4 .pl{display:flex;align-items:center;gap:8px;min-width:0}
.f4 .pl>div{min-width:0;overflow:hidden}
.f4 .pl.r{justify-content:flex-end;text-align:right}
.f4 .pl b{font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.f4 .pl small{display:block;font-size:13px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.f4 .dk{flex:none;width:22px;height:22px;border-radius:50%}
.f4 .dk.y,.f4 .d.y{--dc:var(--you)}.f4 .dk.t,.f4 .d.t{--dc:var(--them)}
.f4 .dk{background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--dc) 45%,#fff),var(--dc) 55%,color-mix(in srgb,var(--dc) 70%,#000))}
.f4 .pts{font-size:34px;font-weight:800;white-space:nowrap;line-height:1}
.f4 .pts i{font-style:normal;color:var(--mute);padding:0 6px}
.f4 .ban{text-align:center;font-size:22px;font-weight:800;min-height:56px;border-radius:18px;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 14px;background:var(--panel2);color:var(--ink);transition:background .2s}
.f4 .ban.my{background:var(--you);color:#fff}.f4 .ban.win{background:var(--good);color:#fff}.f4 .ban.lose{background:var(--panel2);color:var(--ink)}
.f4 .ban .dk{width:26px;height:26px;box-shadow:0 0 0 2px rgba(255,255,255,.7)}
.f4 .bw{position:relative}
.f4 .board{position:relative;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;padding:8px 6px 10px;border-radius:22px;touch-action:none;cursor:pointer;
 background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 82%,#fff),var(--acc) 40%,color-mix(in srgb,var(--acc) 75%,#000));box-shadow:0 10px 24px rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.35)}
.f4 .board.wait{cursor:default}
.f4 .col{display:block;padding:0 3px;border-radius:14px;position:relative;min-width:0}
.f4 .col.aim{background:rgba(255,255,255,.22)}
.f4 .col:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.f4 .cell{display:block;width:100%;height:0;padding:0 0 100%;margin:3px 0;border-radius:50%;background:var(--bg);box-shadow:inset 0 4px 6px rgba(0,0,0,.35);position:relative}
.f4 .d{position:absolute;inset:7%;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--dc) 45%,#fff),var(--dc) 50%,color-mix(in srgb,var(--dc) 72%,#000));box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 2px 3px rgba(0,0,0,.3)}
.f4 .d.fall{animation:f4fall calc(.16s + var(--f)*.055s) cubic-bezier(.45,0,1,1)}
@keyframes f4fall{from{transform:translateY(calc(var(--f)*-112%))}}
.f4 .d.last::after{content:"";position:absolute;inset:34%;border-radius:50%;border:3px solid rgba(255,255,255,.75)}
.f4 .d.wn{animation:f4glow .9s ease-in-out infinite alternate;box-shadow:0 0 0 4px #fff,0 0 18px 4px var(--dc)}
@keyframes f4glow{to{transform:scale(.86)}}
.f4 .d.ghost{opacity:.45}
.f4 .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.f4 button.b{min-height:56px;min-width:56px;padding:0 22px;border-radius:18px;border:0;font-family:inherit;font-weight:800;font-size:17px;background:var(--panel2);color:var(--ink);cursor:pointer}
.f4 button.b.go{background:var(--acc);color:var(--accInk)}
.f4 button.b.warn{background:var(--bad);color:#fff}
.f4 button.b:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.f4 .over{position:absolute;inset:0;z-index:5;display:grid;place-items:center;text-align:center;padding:18px;border-radius:22px;background:color-mix(in srgb,var(--bg) 90%,transparent);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.f4 .over h2{margin:0 0 8px;font-size:clamp(26px,7vw,38px);line-height:1.1}
.f4 .over p{margin:0 0 16px;color:var(--mute);font-size:17px}
.f4 .over .fc{display:flex;flex-direction:column;gap:10px;align-items:center;max-width:340px}
.f4 .req{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;background:var(--panel);border-radius:20px;padding:14px}
.f4 .req p{margin:0;font-size:18px;font-weight:800}.f4 .req small{color:var(--mute);font-size:14px}
.f4 .req .row{width:100%}.f4 .req .row .b{flex:1 1 140px}
.f4 .hint{text-align:center;color:var(--mute);font-size:14px;margin:0}
.f4 .hide{display:none!important}
@media (prefers-reduced-motion:reduce){.f4 .d.fall,.f4 .d.wn{animation:none}}
`;
const ART=`<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="8" width="108" height="76" rx="12" fill="#3d7bd9"/>${
 [0,1,2,3,4].map(c=>[0,1,2,3].map(r=>{const v=[[0,0,0,0],[2,0,0,0],[1,2,0,0],[1,1,2,0],[2,1,1,2]][c][3-r];
  const f=v===1?'#ff6b8a':v===2?'#f2c14e':'#1b1830';return`<circle cx="${20+c*20}" cy="${22+r*18}" r="7.5" fill="${f}"/>`}).join('')).join('')}</svg>`;

function mount(root,ctx){
 const soloMode=!!(ctx.mode&&ctx.mode()==='solo');
 let dead=false,st=clean(ctx.load('st')),solo=null,lastSeen={key:'',n:-1},aimC=-1,confirmT=null,aiT=null,ended='';
 if(st&&!has(st,ctx.me.nm))st=null;
 let oppName=ctx.load('opp')||'';
 if(!document.getElementById('f4css')){const s=document.createElement('style');s.id='f4css';s.textContent=CSS;document.head.appendChild(s)}
 root.innerHTML=`<div class="f4">
  <div class="sc"><div class="pl"><span class="dk y"></span><div><b class="mN"></b><small class="mS"></small></div></div>
   <div class="pts"><span class="mP">0</span><i>:</i><span class="oP">0</span></div>
   <div class="pl r"><div><b class="oN"></b><small class="oS"></small></div><span class="dk t"></span></div></div>
  <div class="ban" aria-live="polite"></div>
  <div class="bw"><div class="board" role="group" aria-label="Board, 7 columns"></div><div class="over hide"></div></div>
  <div class="req hide"></div><div class="row acts"><button class="b go reb hide">Rematch</button><button class="b newm">New match</button><button class="b swm hide">Change mode</button></div>
  <p class="hint">Press a column, slide if you need to, lift to drop.</p></div>`;
 const q=s=>root.querySelector('.f4 '+s);
 const board=q('.board');
 board.innerHTML=Array.from({length:COLS},(_,c)=>`<div class="col" role="button" tabindex="0" data-c="${c}" aria-label="Column ${c+1}">${'<div class="cell"></div>'.repeat(ROWS)}</div>`).join('');
 const colEls=[...board.children];

 /* who's here */
 function others(){return(ctx.peers()||[]).filter(p=>!p.sameTab&&K(p.nm)&&K(p.nm)!==K(ctx.me.nm))}
 function pickOpp(){
  const os=others();
  const withMe=os.find(p=>has(clean(p.state),ctx.me.nm));
  if(withMe)return withMe;
  if(st){const mine=os.find(p=>has(st,p.nm));if(mine)return mine}
  return os.find(p=>p.view===ID)||os[0]||null;
 }
 /* merge my state with the opponent's (absolute states only) */
 function reconcile(){
  if(solo||soloMode)return null;
  const op=pickOpp();
  if(op){
   const os=clean(op.state);
   if(K(op.nm)!==K(oppName)){oppName=String(op.nm).slice(0,16);ctx.save('opp',oppName)}
   const meIn=os&&has(os,ctx.me.nm)&&has(os,op.nm);
   const mineOk=st&&has(st,op.nm)&&has(st,ctx.me.nm);
   let next=st;
   if(meIn&&!mineOk)next=os;
   else if(meIn&&mineOk){
    if(os.ep!==st.ep||os.sd!==st.sd){if(better(os,st))next=os}
    else if(os.m.length>st.m.length&&os.m.startsWith(st.m))next=os;
    else if(!os.m.startsWith(st.m)&&!st.m.startsWith(os.m)&&(os.m.length>st.m.length||(os.m.length===st.m.length&&os.m>st.m)))next=os;
   }else if(!mineOk&&ctx.live()&&K(ctx.me.nm)<K(op.nm)){ // I'm the host of a fresh pairing
    const ep=Math.max(st?st.ep:0,os?os.ep:0)+1;
    const pair=[ctx.me.nm,String(op.nm).slice(0,16)];if(Math.random()<.5)pair.reverse();
    next={ep,sd:rnd(),a:pair,m:'',h:[]};
   }
   if(next!==st){st=next;commit()}
   return op;
  }
  return null;
 }
 function commit(){if(solo||soloMode)return;ctx.save('st',st);
  if(myRq&&(myRq.ep!==st.ep||myRq.sd!==st.sd))myRq=null;
  ctx.setState(Object.assign({},st,{rq:myRq?myRq.id:'',rk:myRq?myRq.kind:'',rqe:st.ep,rqs:st.sd,rd:myRd}))}
 /* rematch / new match = a request the other phone accepts */
 let myRq=null,myRd='',heardAsk='';
 function theirAsk(op){const o=op&&op.state;if(!o||!st||o.rqe!==st.ep||o.rqs!==st.sd||typeof o.rq!=='string'||!o.rq||o.rq===myRd)return null;
  if(!has(st,op.nm))return null;return{id:o.rq.slice(0,12),kind:o.rk==='new'?'new':'re'}}
 function doKind(k){if(k==='new')newMatch();else rematch()}
 function requestNew(kind){
  if(solo||soloMode||!st){doKind(kind);return}
  const op=pickOpp();
  if(!op||op.view!==ID||!ctx.live()){myRq=null;doKind(kind);return}   // partner not in the game: just start
  const ask=theirAsk(op);if(ask){acceptAsk(ask);return}               // both asked: go
  myRq={id:rnd(),kind,ep:st.ep,sd:st.sd};commit();draw()}
 function acceptAsk(ask){myRq=null;ctx.sound('ok');doKind(ask.kind)}

 /* actions */
 function cur(){return solo||st}
 function myIdx(s){if(s&&s.pp)return 0;return s?s.a.findIndex(x=>K(x)===K(ctx.me.nm)):-1}
 function canMove(){const s=cur();if(!s)return false;const b=play(s.m);return !b.over&&(s.pp||myIdx(s)===b.n%2)&&(solo||ctx.live())}
 function drop(c){
  const s=cur();if(!s)return;const b=play(s.m);
  if(b.over)return;
  if(!canMove()){ctx.sound('bad');nudge();return}
  if(b.g[c].length>=ROWS){ctx.sound('bad');shake(c);return}
  s.m+=c;
  if(solo){draw();if(!solo.pp&&!play(s.m).over){clearTimeout(aiT);aiT=setTimeout(()=>{if(dead||!solo)return;solo.m+=aiMove(solo.m);draw()},520)}}
  else{commit();draw()}
 }
 function rematch(){const s=cur();if(!s)return;const r=result(s);if(r==null)return;
  const n={ep:s.ep+1,sd:rnd(),a:s.pp?s.a:[s.a[1],s.a[0]],m:'',h:s.h.concat(r).slice(-150),pp:s.pp};
  if(solo){solo=n;if(K(n.a[0])==='computer')setTimeout(()=>{if(solo===n&&!dead){n.m+=aiMove(n.m);draw()}},520)}else{st=n;commit()}
  ended='';draw()}
 function newMatch(){const s=cur();
  if(solo){startSolo(solo.pp?'pp':'ai');return}
  if(!s)return;const a=s.a.slice();if(Math.random()<.5)a.reverse();
  st={ep:s.ep+1,sd:rnd(),a,m:'',h:[]};ended='';commit();draw()}
 function startSolo(kind){clearTimeout(aiT);const pp=kind==='pp';const a=[ctx.me.nm||'Player 1',pp?'Player 2':'Computer'];solo={ep:0,sd:'',a,m:'',h:[],pp};ended='';draw()}
 function nudge(){const el=q('.ban');el.animate?.([{transform:'scale(1)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:250})}
 function shake(c){colEls[c].animate?.([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:240})}

 /* drawing */
 function draw(){
  if(dead)return;
  const op=reconcile();
  const s=cur(),over=q('.over'),ban=q('.ban');
  const me=K(ctx.me.nm),mi=myIdx(s);
  const oname=solo?solo.a[1]:soloMode?'Practice':(s?s.a[1-mi]:op?op.nm:oppName)||'Partner';
  q('.mN').textContent=ctx.me.nm||'You';q('.oN').textContent=oname;
  const opPresent=!solo&&op;
  q('.mS').textContent=solo?(solo.pp?'Same phone':'Practice'):'You';
  q('.oS').textContent=solo?(solo.pp?'Same phone':'Practice'):soloMode?'Alone':!ctx.live()?'Connecting…':opPresent?(op.view===ID?'Here':'On another screen'):'Away';
  const res=s?result(s):null,hist=s?s.h.concat(res!=null?[res]:[]):[];
  q('.mP').textContent=hist.filter(x=>x===me).length;
  q('.oP').textContent=hist.filter(x=>x!=='='&&x!==me).length;
  // overlays before a game exists
  if(!s){
   board.classList.add('wait');paint(null);ban.className='ban hide';q('.newm').classList.add('hide');q('.req').classList.add('hide');q('.acts').classList.remove('hide');q('.swm').classList.add('hide');
   over.classList.remove('hide');
   if(soloMode){over.innerHTML=`<div class="fc"><h2>Play alone</h2><p>Pick how you want to play.</p>
    <button class="b go sAi" style="width:100%">Play the computer</button><button class="b sPp" style="width:100%">Two players, one phone</button></div>`;
    over.querySelector('.sAi').onclick=()=>{ctx.sound('tap');startSolo('ai')};over.querySelector('.sPp').onclick=()=>{ctx.sound('tap');startSolo('pp')};
    q('.reb').classList.add('hide');return}
   over.innerHTML=`<div class="fc">${!ctx.live()?(ctx.status&&ctx.status()==='offline'?'<h2>Not connected</h2><p>Your partner can’t see this phone right now. You can still play the computer.</p>':'<h2>Connecting…</h2><p>Hang on a second.</p>'):
    op?`<h2>Setting up the board</h2><p>Pairing with ${esc(op.nm)}…</p>`:
    '<h2>Waiting for your partner</h2><p>Ask them to open Four in a Row on their phone.</p>'}
    <button class="b go solo">Play the computer meanwhile</button></div>`;
   over.querySelector('.solo').onclick=()=>{ctx.sound('tap');startSolo('ai')};
   q('.reb').classList.add('hide');return;
  }
  over.classList.add('hide');q('.newm').classList.remove('hide');q('.swm').classList.toggle('hide',!soloMode);
  const req=q('.req');let reqOn=false;
  if(!solo&&op){
   const o=op.state||{};
   if(myRq&&o.rd===myRq.id){myRq=null;commit();ctx.toast(String(op.nm).slice(0,16)+' said not now')}
   const ask=theirAsk(op);
   if(ask&&myRq){acceptAsk(ask);return}
   if(ask){reqOn=true;if(heardAsk!==ask.id){heardAsk=ask.id;ctx.sound('tick')}
    req.innerHTML=`<p>${esc(op.nm)} wants ${ask.kind==='new'?'a new match':'a rematch'}</p><small>${ask.kind==='new'?'The score goes back to 0 : 0 for both of you.':'Same score, next game.'}</small><div class="row"><button class="b go yes">Yes, let’s go</button><button class="b no">Not now</button></div>`;
    req.querySelector('.yes').onclick=()=>acceptAsk(ask);
    req.querySelector('.no').onclick=()=>{ctx.sound('tap');myRd=ask.id;commit();draw()}}
   else if(myRq){reqOn=true;req.innerHTML=`<p>Waiting for ${esc(op.nm)} to accept…</p><small>${myRq.kind==='new'?'New match, score resets':'Rematch'}</small><div class="row"><button class="b cx">Cancel</button></div>`;
    req.querySelector('.cx').onclick=()=>{ctx.sound('tap');myRq=null;commit();draw()}}
  }else if(myRq&&!solo){myRq=null;commit()}
  req.classList.toggle('hide',!reqOn);
  q('.acts').classList.toggle('hide',reqOn);
  const b=play(s.m);paint(b,s);
  const turnIdx=b.n%2,myTurn=turnIdx===mi;
  board.classList.toggle('wait',!canMove());
  const chip=c=>`<span class="dk ${c}"></span>`;
  if(s.pp){const tc=i=>chip(i?'t':'y');
   if(b.line){ban.className='ban win';ban.innerHTML=`${tc(b.win)} ${esc(s.a[b.win])} wins!`}
   else if(b.draw){ban.className='ban';ban.textContent='Board full. It’s a draw!'}
   else{ban.className='ban '+(turnIdx?'':'my');ban.innerHTML=`${tc(turnIdx)} ${esc(s.a[turnIdx])}’s turn`}}
  else if(b.line){const won=b.win===mi;ban.className='ban '+(won?'win':'lose');ban.innerHTML=won?`${chip('y')} You win!`:`${chip('t')} ${esc(s.a[b.win])} wins`}
  else if(b.draw){ban.className='ban';ban.textContent='Board full. It’s a draw!'}
  else if(myTurn){ban.className='ban my';ban.innerHTML=`${chip('y')} Your turn`}
  else{ban.className='ban';ban.innerHTML=`${chip('t')} ${esc(oname)}’s turn${!solo&&!opPresent?' (away)':''}`}
  q('.reb').classList.toggle('hide',!b.over);
  // sounds for new moves and endings
  const key=s.ep+':'+s.sd;
  if(key===lastSeen.key&&b.n>lastSeen.n)ctx.sound('drop');
  const endKey=b.over?key:'';
  if(endKey&&ended!==endKey&&key===lastSeen.key&&b.n>lastSeen.n){setTimeout(()=>ctx.sound(b.draw?'tick':(b.win===mi||s.pp)?'win':'lose'),260)}
  ended=endKey;
  if(key===lastSeen.key&&b.n>lastSeen.n&&myTurn&&!b.over)try{navigator.vibrate?.(30)}catch(e){}
  lastSeen={key,n:b.n};
 }
 let painted={key:'',n:-1};
 function paint(b,s){
  const key=s?s.ep+':'+s.sd:'';const mi=myIdx(s);
  const animate=b&&key===painted.key&&b.n===painted.n+1;
  const wins=new Set((b&&b.line||[]).map(([c,r])=>c+','+r));
  colEls.forEach((col,c)=>{
   col.classList.toggle('aim',c===aimC&&!!b&&canMove());
   const cells=col.children;
   for(let r=0;r<ROWS;r++){
    const cell=cells[ROWS-1-r];const v=b?b.g[c][r]:undefined;let html='';
    if(v!==undefined){const cls=(v===mi?'y':'t')+(b.last===c&&r===b.g[c].length-1&&!b.line?' last':'')+(wins.has(c+','+r)?' wn':'')+(animate&&b.last===c&&r===b.g[c].length-1?' fall':'');
     html=`<div class="d ${cls}" style="--f:${ROWS-r}"></div>`}
    else if(b&&c===aimC&&r===b.g[c].length&&canMove())html=`<div class="d ${s&&s.pp&&b.n%2?'t':'y'} ghost"></div>`;
    if(cell.innerHTML!==html||html.includes('fall'))cell.innerHTML=html;
   }
   col.setAttribute('aria-label',`Column ${c+1}, ${b?ROWS-b.g[c].length:ROWS} free`);
  });
  painted={key,n:b?b.n:-1};
 }

 /* fat-finger input: press to aim, slide to correct, lift to drop */
 const colAt=x=>{const r=board.getBoundingClientRect();return Math.max(0,Math.min(COLS-1,Math.floor((x-r.left-6)/((r.width-12)/COLS))))};
 let pid=null;
 board.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;try{board.setPointerCapture(pid)}catch(_){}aimC=colAt(e.clientX);if(canMove())ctx.sound('tick');draw();e.preventDefault()});
 board.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const c=colAt(e.clientX);if(c!==aimC){aimC=c;draw()}});
 const end=(e,go)=>{if(e.pointerId!==pid)return;pid=null;const c=aimC;aimC=-1;
  const r=board.getBoundingClientRect();const inside=e.clientY>r.top-40&&e.clientY<r.bottom+40;
  if(go&&inside&&c>=0)drop(c);else draw()};
 board.addEventListener('pointerup',e=>end(e,true));
 board.addEventListener('pointercancel',e=>end(e,false));
 board.addEventListener('keydown',e=>{const col=e.target.closest('.col');if(col&&(e.key==='Enter'||e.key===' ')){e.preventDefault();drop(+col.dataset.c)}}); // keyboard
 board.addEventListener('contextmenu',e=>e.preventDefault());

 q('.swm').onclick=()=>{ctx.sound('tap');clearTimeout(aiT);solo=null;ended='';draw()};
 q('.reb').onclick=()=>{ctx.sound('tap');requestNew('re')};
 q('.newm').onclick=()=>{const btn=q('.newm');
  if(!confirmT){btn.textContent=solo||soloMode?'Tap again to restart':'Tap again: ask for a new match';btn.classList.add('warn');
   confirmT=setTimeout(()=>{confirmT=null;btn.textContent='New match';btn.classList.remove('warn')},3000);return}
  clearTimeout(confirmT);confirmT=null;btn.textContent='New match';btn.classList.remove('warn');ctx.sound('tap');requestNew('new')};

 // leaving practice when the partner shows up
 const unsub=ctx.onChange(()=>{
  if(solo&&others().length){showJoinBar()}else hideJoinBar();
  draw()});
 function showJoinBar(){if(q('.jn'))return;const op=pickOpp();const bt=document.createElement('button');bt.className='b go jn';
  bt.textContent=`Play ${op?op.nm:'your partner'} now`;bt.onclick=()=>{clearTimeout(aiT);solo=null;ended='';hideJoinBar();ctx.sound('tap');draw()};q('.acts').prepend(bt)}
 function hideJoinBar(){const j=q('.jn');if(j&&!solo)j.remove()}

 if(st&&!soloMode)commit();
 draw();
 return{unmount(){dead=true;clearTimeout(aiT);clearTimeout(confirmT);if(typeof unsub==='function')unsub();root.innerHTML=''},refresh(){draw()}};
}

const reg={id:ID,title:'Four in a Row',blurb:'Take turns dropping discs. Line up four to win.',tag:'2 players',art:ART,mount};
if(typeof window==="undefined"){}else if(window.DNG&&DNG.register)DNG.register(reg);else(window.__dngQueue=window.__dngQueue||[]).push(reg);
if(typeof module!=='undefined')module.exports={play,clean,aiMove,result};
})();
