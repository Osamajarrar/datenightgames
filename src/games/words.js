/* Guess the Word: one picks a secret word, the other guesses letters.
   The picker answers each guess on their own phone: reveal the letter, or snap the next body part onto the magnet hanger.
   Sync: presence g_words = {ep, sd, a:[n0,n1], H:"01..", c:{w, h, g, r}}
   round k = H.length, picker = a[k%2], guesser = a[(k+1)%2]
   w = encoded word (picker writes once), h = hint (picker), g = guessed letters (guesser, append only), r = how many of g the picker has answered (max wins)
   H = winner index per finished round (written by the next picker when they start the next round). */
(function(){
if(!window.DNG)return;
const ID='words',A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',MAXMISS=6,HINTAT=5;
const PARTS=['head','body','arm','arm','leg','leg'];
const WORDS=[['PANCAKE','Breakfast, flat and stacked'],['GUITAR','You strum it'],['PENGUIN','A bird in a tuxedo'],['VOLCANO','A mountain with a temper'],['UMBRELLA','Opens when it rains'],['PINEAPPLE','Spiky fruit, sweet inside'],['GIRAFFE','Very long neck'],['TELESCOPE','For looking at stars'],['SANDWICH','Bread on both sides'],['RAINBOW','After the rain, seven colors'],['CHOCOLATE','Sweet, brown, melts'],['BICYCLE','Two wheels, pedals'],['CANDLE','Wax and a flame'],['DOLPHIN','Smart and lives in the sea'],['PYRAMID','Ancient and pointy, in Egypt'],['POPCORN','Movie night snack'],['KANGAROO','Hops, has a pocket'],['LIGHTHOUSE','Guides ships at night'],['BALLOON','Floats on a string'],['CACTUS','Desert plant, do not hug'],['SNOWMAN','Carrot nose, melts in spring'],['HONEY','Bees make it'],['PASSPORT','You need it to fly abroad'],['TOOTHBRUSH','Twice a day'],['CAMEL','Desert ride with humps'],['OLIVE','Tiny fruit, also an oil'],['FALAFEL','Fried chickpea balls'],['KNAFEH','Cheesy sweet from Nablus'],['MOON','Shines at night'],['COFFEE','Morning cup'],['PILLOW','Soft, under your head'],['ROCKET','Goes to space'],['SUNFLOWER','Tall yellow flower'],['WATERMELON','Green outside, red inside'],['TREASURE','Pirates bury it'],['DINOSAUR','Big and extinct'],['ICE CREAM','Cold treat in a cone'],['HOT CHOCOLATE','Warm winter drink'],['TEDDY BEAR','A soft toy to hug'],['MAPLE SYRUP','Canada on pancakes'],['FIREWORKS','Bang and sparkle in the sky'],['SKATEBOARD','Four wheels and a plank'],['JELLYFISH','Wobbly and stings'],['MERMAID','Half fish'],['BUTTERFLY','Started as a caterpillar'],['HEDGEHOG','Small and spiky'],['PAJAMAS','What you sleep in'],['SUITCASE','Pack it for a trip'],['DOUGHNUT','Sweet with a hole'],['NOTEBOOK','Pages to write on']];
const low=s=>String(s||'').trim().toLowerCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z ]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
const enc=s=>{try{return btoa(s.split('').reverse().join(''))}catch(e){return''}};
const dec=s=>{try{return clean(atob(String(s||'')).split('').reverse().join(''))}catch(e){return''}};
const first=s=>String(s||'').trim().split(/\s+/)[0]||'';

function stats(word,g,r){
 const need=new Set(word.replace(/ /g,'')),done=g.slice(0,r);let miss=0;
 for(const L of done)if(!need.has(L))miss++;
 const solved=need.size>0&&[...need].every(L=>done.includes(L));
 return{miss,solved,fell:!solved&&miss>=MAXMISS,pend:g.length>r?g[r]:'',hit:L=>need.has(L)};
}
function okState(s){return s&&typeof s==='object'&&Number.isFinite(+s.ep)&&Array.isArray(s.a)&&s.a.length===2&&typeof s.H==='string'&&s.c&&typeof s.c==='object'}
function sane(s){if(!okState(s))return null;
 let g='';for(const L of String(s.c.g||'').toUpperCase())if(A.includes(L)&&!g.includes(L))g+=L;
 return{ep:+s.ep,sd:String(s.sd||''),a:[String(s.a[0]).slice(0,16),String(s.a[1]).slice(0,16)],H:String(s.H).replace(/[^01]/g,'').slice(-400),
  c:{w:String(s.c.w||'').slice(0,64),h:String(s.c.h||'').slice(0,80),g,r:Math.max(0,Math.min(g.length,+s.c.r||0))}}}
const pairOf=s=>s.a.map(low).sort().join('|');
const newer=(A,B)=>B.ep>A.ep||(B.ep===A.ep&&B.sd>A.sd);
function merge(A,B){
 if(!B)return A;if(!A)return JSON.parse(JSON.stringify(B));
 if(newer(A,B))return JSON.parse(JSON.stringify(B));if(newer(B,A))return A;
 if(B.H.length>A.H.length)return JSON.parse(JSON.stringify(B));if(B.H.length<A.H.length)return A;
 const g=B.c.g.length>A.c.g.length&&B.c.g.startsWith(A.c.g)?B.c.g:A.c.g;
 return{...A,c:{w:A.c.w||B.c.w,h:A.c.h||B.c.h,g,r:Math.min(g.length,Math.max(A.c.r,B.c.r))}};
}
const rnd=()=>Math.random().toString(36).slice(2,10);

/* ---------- figure ---------- */
const GY=272;
// part geometry and where each one comes to rest on the ground: [dx, dy, rotate]
const FALL=[[-22,114,-300],[28,54,-6],[-42,64,-450],[46,64,450],[-106,21,408],[108,21,-408]];
const FROM=[[0,150,0],[-90,130,-30],[-120,60,-60],[120,60,60],[-90,120,-40],[90,120,40]];
function figureSVG(){
 const shapes=[
  '<circle cx="150" cy="132" r="24"/>',
  '<rect x="128" y="158" width="44" height="58" rx="16"/>',
  '<line x1="132" y1="166" x2="104" y2="206"/>',
  '<line x1="168" y1="166" x2="196" y2="206"/>',
  '<line x1="141" y1="214" x2="133" y2="252"/>',
  '<line x1="159" y1="214" x2="167" y2="252"/>'];
 const fills=['var(--acc)','var(--you)','var(--them)','var(--them)','var(--them)','var(--them)'];
 return `<svg viewBox="0 0 300 284" class="gw-svg" aria-hidden="true">
  <line x1="14" y1="${GY+2}" x2="286" y2="${GY+2}" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/>
  <g fill="none" stroke="var(--mute)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
   <path d="M150 46 V32 a11 11 0 1 1 11 -11"/>
   <path d="M150 46 L58 84 Q48 90 60 92 H240 Q252 90 242 84 Z"/>
  </g>
  <g class="gw-mag"><path d="M139 112 V102 a11 11 0 0 1 22 0 V112" fill="none" stroke="#d9474b" stroke-width="8"/>
   <rect x="135" y="107" width="8" height="5" fill="#d7dbe3"/><rect x="157" y="107" width="8" height="5" fill="#d7dbe3"/>
   <path d="M150 92 V95" stroke="var(--mute)" stroke-width="5"/></g>
  <g class="gw-ghost" fill="none" stroke="var(--mute)" stroke-width="2.5" stroke-dasharray="5 6" opacity=".35">
   ${shapes.map((s,i)=>i>1?s.replace('/>',' stroke-width="13" stroke-linecap="round" stroke-dasharray="1 14" />'):s).join('')}</g>
  <g class="gw-zap" stroke="var(--acc)" stroke-width="3.5" stroke-linecap="round" opacity="0">
   <path d="M126 104 l-10 -6 M174 104 l10 -6 M128 118 l-12 2 M172 118 l12 2"/></g>
  <g class="gw-fig">
   ${shapes.map((s,i)=>`<g class="gw-p" data-i="${i}" ${i>1?`stroke="${fills[i]}" stroke-width="13" stroke-linecap="round"`:`fill="${fills[i]}"`}>${s}${i===0?'<g class="gw-face"></g>':''}${i===1?'<path d="M140 178 h20" stroke="var(--bg)" stroke-width="3" stroke-linecap="round" opacity=".35"/>':''}</g>`).join('')}
  </g></svg>`;
}
function face(m){const ink='var(--accInk)';
 const eye=(x)=>`<circle cx="${x}" cy="127" r="3.4" fill="${ink}"/>`;
 if(m==='dizzy')return `<g stroke="${ink}" stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M137 122 l8 8 M145 122 l-8 8 M155 122 l8 8 M163 122 l-8 8"/><path d="M142 143 q4 -4 8 0 q4 4 8 0"/></g>`;
 if(m==='joy')return `<g stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M137 129 q4 -6 8 0 M155 129 q4 -6 8 0"/></g><path d="M138 137 Q150 153 162 137 Z" fill="${ink}"/>`;
 const mouth=m==='happy'?`<path d="M141 139 Q150 147 159 139" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
  :m==='meh'?`<path d="M142 142 H158" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
  :`<ellipse cx="150" cy="143" rx="4.5" ry="5.5" fill="${ink}"/>`;
 const brows=m==='worry'?`<path d="M136 119 l9 3 M164 119 l-9 3" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`:'';
 return eye(141)+eye(159)+mouth+brows;
}

const CSS=`
.gw{display:flex;flex-direction:column;gap:10px;max-width:560px;margin:0 auto}
.gw-top{display:flex;align-items:center;justify-content:center;gap:10px;font:600 20px Fredoka,sans-serif}
.gw-top .n{max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gw-top .y{color:var(--you)}.gw-top .t{color:var(--them)}
.gw-top .s{font-size:26px;letter-spacing:1px;color:var(--ink)}
.gw-msg{text-align:center;font:600 20px Fredoka,sans-serif;min-height:26px}
.gw-sub{text-align:center;color:var(--mute);font-weight:700;font-size:15px;margin-top:-6px;min-height:20px}
.gw-stage{background:var(--panel);border-radius:22px;display:grid;place-items:center;padding:6px 0 2px;overflow:hidden}
.gw-svg{height:clamp(150px,calc(100svh - 610px),290px);width:auto;max-width:100%;overflow:visible}
.gw-p,.gw-fig{transform-box:fill-box;transform-origin:center}
.gw-zap{transform-box:view-box;transform-origin:150px 108px}
.gw-fig.sway{animation:gwsway 3.2s ease-in-out infinite;transform-box:view-box;transform-origin:150px 110px}
@keyframes gwsway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}
.gw-hint{background:color-mix(in srgb,var(--acc) 18%,var(--panel));border:2px solid var(--acc);border-radius:16px;padding:10px 14px;font-weight:800;text-align:center}
.gw-hint b{color:var(--acc);font-family:Fredoka,sans-serif;font-weight:600;margin-right:6px}
.gw-word{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;padding:4px 0}
.gw-wd{display:flex;gap:5px}
.gw-t{width:var(--t,38px);height:calc(var(--t,38px)*1.2);display:grid;place-items:end center;padding-bottom:3px;border-bottom:4px solid var(--line);font:700 calc(var(--t,38px)*.78) Fredoka,sans-serif;line-height:1;color:var(--ink)}
.gw-t.dim{color:var(--mute);opacity:.45}.gw-t.miss{color:var(--bad)}
.gw-t.pop{animation:gwpop .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes gwpop{0%{transform:scale(.2) rotateX(90deg)}100%{transform:none}}
.gw-wrong{text-align:center;color:var(--mute);font-weight:800;font-size:15px;min-height:20px}
.gw-wrong s{color:var(--bad);text-decoration:none;font-family:Fredoka,sans-serif;font-size:19px;letter-spacing:4px;margin-left:6px}
.gw-kb{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;position:relative}
.gw-kb button{min-height:58px;padding:0;font:600 26px Fredoka,sans-serif;border-radius:14px;background:var(--panel2)}
.gw-kb button.k-ok{background:var(--good);color:#fff;opacity:1}
.gw-kb button.k-no{background:var(--bad);color:#fff;opacity:.55}
.gw-kb button.k-wait{background:var(--acc);color:var(--accInk);opacity:1;animation:gwpulse 1s ease-in-out infinite}
@keyframes gwpulse{50%{transform:scale(.92)}}
.gw-kb .k-y{grid-column:3}
.gw-kb.off button:not(.k-ok):not(.k-no):not(.k-wait){opacity:.4}
.gw-card{background:var(--panel);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:10px}
.gw-card h3{font-size:22px;font-weight:600;text-align:center}
.gw-card p{margin:0;color:var(--mute);font-size:15px;text-align:center}
.gw-card .row{display:flex;gap:8px}.gw-card .row button{flex:1}
.gw-card input{text-transform:uppercase;font-family:Fredoka,sans-serif;font-size:24px;letter-spacing:2px;text-align:center}
.gw-card input.hint{text-transform:none;letter-spacing:0;font:700 18px Nunito,sans-serif;text-align:left}
.gw-big{min-height:76px!important;font:600 24px Fredoka,sans-serif!important;border-radius:20px!important;width:100%}
.gw-big.rev{background:var(--good);color:#fff}.gw-big.snap{background:var(--bad);color:#fff}
.gw-big .L{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.22);margin:0 6px;font-size:28px}
.gw-foot{display:flex;justify-content:center;gap:8px;margin-top:6px}
.gw-foot button{background:var(--panel);font-size:15px;min-height:56px}
.gw-foot{align-items:center;flex-wrap:wrap}.gw-wait{color:var(--mute);font-weight:800;text-align:center}
.gw-dots{display:inline-flex;gap:5px;vertical-align:middle;margin-left:8px}
.gw-dots i{width:11px;height:11px;border-radius:50%;background:var(--good)}.gw-dots i.x{background:var(--line)}
`;

DNG.register({id:ID,title:'Guess the Word',blurb:'Pick a secret word. Each wrong letter snaps a piece onto the magnet hanger.',tag:'2 players',
 art:`<svg viewBox="0 0 120 100"><g fill="none" stroke="var(--mute)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M60 22 V14 a6 6 0 1 1 6 -6"/><path d="M60 22 L22 40 H98 Z"/></g><path d="M54 52 V46 a6 6 0 0 1 12 0 V52" fill="none" stroke="#d9474b" stroke-width="5"/><circle cx="60" cy="62" r="10" fill="var(--acc)"/><rect x="51" y="73" width="18" height="20" rx="7" fill="var(--you)"/><path d="M52 77 l-9 12 M68 77 l9 12" stroke="var(--them)" stroke-width="6" stroke-linecap="round"/><g font-family="Fredoka" font-weight="700" font-size="16" fill="var(--ink)"><text x="6" y="96">A</text><text x="96" y="96">?</text></g></svg>`,
 mount(root,ctx){
  const style=document.createElement('style');style.textContent=CSS;root.appendChild(style);
  const el=document.createElement('div');el.className='gw';root.appendChild(el);
  el.innerHTML=`<div id="gwAsk"></div><div class="gw-top" id="gwTop"></div><div class="gw-msg" id="gwMsg"></div><div class="gw-sub" id="gwSub"></div>
   <div class="gw-stage">${figureSVG()}</div><div class="gw-hint hide" id="gwHint"></div>
   <div class="gw-word" id="gwWord"></div><div class="gw-wrong" id="gwWrong"></div><div id="gwAct"></div><div class="gw-foot" id="gwFoot"></div>`;
  const $=s=>el.querySelector(s);
  const parts=[...el.querySelectorAll('.gw-p')],fig=$('.gw-fig'),zap=$('.gw-zap'),faceG=$('.gw-face'),ghost=$('.gw-ghost');
  const timers=new Set();const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t};
  let alive=true;

  /* ---- state ---- */
  const meNm=()=>ctx.me.nm||'';
  const saveKey=()=>'m:'+low(meNm());
  let S=sane(ctx.load(saveKey()));
  let partner=S?S.a.find(n=>low(n)!==low(meNm()))||'':'';
  let partnerHere=false,lastPub='';
  let P=null,pN=0; // practice round {w,h,g,r}
  const newPractice=()=>{const x=WORDS[Math.floor(Math.random()*WORDS.length)];P={w:x[0],h:'',hh:x[1],g:'',r:0,n:++pN}};
  let myRq=null,myRd='',opp=null;
  function publish(){if(!S)return;const o={...S,rq:myRq&&myRq.ep===S.ep?myRq.id:'',rqe:S.ep,rd:myRd};const j=JSON.stringify(o);if(j===lastPub)return;lastPub=j;ctx.setState(o);ctx.save(saveKey(),S)}
  const solo=()=>!!(ctx.mode&&ctx.mode()==='solo');
  function sync(){
   const me=meNm();if(!me||solo())return;
   const ps=ctx.peers().filter(p=>!p.mine&&low(p.nm)!==low(me));
   const has=p=>{const s=sane(p.state);return s&&s.a.some(n=>low(n)===low(me))&&s.a.some(n=>low(n)===low(p.nm))?s:null};
   const cand=ps.find(p=>has(p))||ps.find(p=>low(p.nm)===low(partner))||ps.find(p=>p.view===ID)||ps[0];
   partnerHere=!!cand;
   if(cand){
    if(low(cand.nm)!==low(partner)){partner=cand.nm;if(S&&pairOf(S)!==[low(me),low(partner)].sort().join('|')){S=null;lastPub=''}}
    let M=S;opp=null;for(const p of ps)if(low(p.nm)===low(partner)){const h=has(p);M=merge(M,h);if(h&&(!opp||p.view===ID))opp=p}
    if(!M&&low(me)<low(partner))M={ep:1,sd:rnd(),a:[me,partner],H:'',c:{w:'',h:'',g:'',r:0}};
    S=M;
   }
   else opp=null;
   if(S&&myRq){if(myRq.ep!==S.ep)myRq=null;else if(opp&&opp.state.rd===myRq.id){myRq=null;ctx.toast(first(opp.nm)+' said not now')}else if(theyAsk()){acceptNew();return}}
   if(S)publish();
  }
  const theyAsk=()=>!!(S&&opp&&opp.state&&typeof opp.state.rq==='string'&&opp.state.rq&&opp.state.rqe===S.ep&&opp.state.rq!==myRd);

  /* ---- view model ---- */
  function vm(){
   const me=meNm();
   if(!S||solo()){if(!P)newPractice();const st=stats(P.w,P.g,P.r);
    return{mode:'practice',word:P.w,g:P.g,r:P.r,h:P.h,st,iSet:false,setter:'Computer',guesser:me,key:'p:'+P.n};}
   const k=S.H.length,setter=S.a[k%2],guesser=S.a[(k+1)%2],word=dec(S.c.w);
   return{mode:'match',word,g:S.c.g,r:S.c.r,h:S.c.h,st:word?stats(word,S.c.g,S.c.r):null,iSet:low(setter)===low(me),setter,guesser,key:S.ep+':'+S.sd+':'+k+':'+S.c.w};
  }

  /* ---- actions ---- */
  function guess(L){const v=vm();if(v.iSet||!v.word||!v.st)return;const st=v.st;
   if(st.solved||st.fell||st.pend||v.g.includes(L))return;if(st.miss>=HINTAT&&!v.h)return;
   ctx.sound('tap');
   if(v.mode==='practice'){P.g+=L;render();later(()=>{if(P&&P.g.length>P.r){P.r=P.g.length;const s2=stats(P.w,P.g,P.r);if(s2.miss>=HINTAT&&!P.h)later(()=>{P.h=P.hh;render()},900);render()}},650);return}
   S.c.g+=L;publish();render();}
  function answer(){const v=vm();if(!v.iSet||!v.st||!v.st.pend)return;S.c.r=Math.min(S.c.g.length,S.c.r+1);publish();render()}
  function sendHint(t){const v=vm();if(!v.iSet||!v.st||v.h)return;S.c.h=String(t||'').trim().slice(0,80)||'~';publish();render()}
  function pickWord(raw){const v=vm();const w=clean(raw);if(w.replace(/ /g,'').length<2){ctx.toast('Type a word with at least 2 letters');return false}
   if(v.mode!=='match')return false;const k=S.H.length;
   if(!v.word&&v.iSet){S.c={w:enc(w),h:'',g:'',r:0}}
   else if(v.st&&(v.st.solved||v.st.fell)&&!v.iSet){const win=v.st.solved?(k+1)%2:k%2;S.H+=String(win);S.c={w:enc(w),h:'',g:'',r:0}}
   else return false;
   ctx.sound('ok');publish();render();return true}
  let armT=null,armed=false,askSeen='';
  function requestNew(){if(!S)return;
   if(theyAsk()){acceptNew();return}
   if(!opp||!partnerHere||opp.view!==ID){doNew();return}
   myRq={id:rnd(),ep:S.ep};ctx.sound('tap');publish();render()}
  function acceptNew(){myRq=null;doNew()}
  function declineNew(){if(opp&&opp.state)myRd=opp.state.rq;ctx.sound('tap');publish();render()}
  function cancelNew(){myRq=null;ctx.sound('tap');publish();render()}
  function doNew(){myRq=null;
   let ep=S?S.ep:0;for(const p of ctx.peers()){const s=sane(p.state);if(s)ep=Math.max(ep,s.ep)}
   const a=S?[S.a[1],S.a[0]]:[meNm(),partner];S={ep:ep+1,sd:rnd(),a,H:'',c:{w:'',h:'',g:'',r:0}};publish();ctx.sound('ok');ctx.toast('New match. Score is 0 : 0');render()}

  /* ---- figure drawing ---- */
  let fKey=null,fMiss=0,fEnd='',jumping=null;
  function placeParts(miss,fallen){parts.forEach((p,i)=>{p.getAnimations().forEach(a=>a.cancel());p.style.opacity=i<miss?1:0;
   p.style.transform=fallen&&i<miss?`translate(${FALL[i][0]}px,${FALL[i][1]}px) rotate(${FALL[i][2]}deg)`:'none'})}
  function snap(i){const p=parts[i];if(!p)return;p.style.opacity=1;p.style.transform='none';const f=FROM[i];
   p.animate([{transform:`translate(${f[0]}px,${f[1]}px) rotate(${f[2]}deg)`,opacity:0},{opacity:1,offset:.25},{transform:'translate(0,-7px) rotate(0deg)',offset:.78},{transform:'none',opacity:1}],{duration:560,easing:'cubic-bezier(.35,.75,.4,1)'});
   later(()=>zap.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.15)'},{opacity:0,transform:'scale(1.3)'}],{duration:380}),420)}
  function fallApart(){fig.classList.remove('sway');ghost.animate([{opacity:.35},{opacity:0}],{duration:600,fill:'forwards'});parts.forEach((p,i)=>{const[dx,dy,r]=FALL[i];p.style.transform='none';
   const an=p.animate([{transform:'translate(0,0) rotate(0deg)',easing:'cubic-bezier(.55,0,1,.6)'},{transform:`translate(${dx*.7}px,${dy}px) rotate(${r*.7}deg)`,offset:.62,easing:'cubic-bezier(0,.5,.5,1)'},{transform:`translate(${dx*.88}px,${dy-16}px) rotate(${r*.88}deg)`,offset:.8,easing:'cubic-bezier(.5,0,1,.5)'},{transform:`translate(${dx}px,${dy}px) rotate(${r}deg)`}],{duration:1150+i*40,delay:[0,60,30,90,140,110][i]});
   an.onfinish=()=>{p.style.transform=`translate(${dx}px,${dy}px) rotate(${r}deg)`}})}
  function drawFigure(v){
   const miss=v.st?Math.min(v.st.miss,MAXMISS):0,end=v.st?(v.st.fell?'fell':v.st.solved?'won':''):'';
   const mood=end==='fell'?'dizzy':end==='won'?'joy':miss>=5?'worry':miss>=3?'meh':'happy';
   faceG.innerHTML=face(mood);
   if(fKey!==v.key){fKey=v.key;fMiss=miss;fEnd=end;placeParts(miss,end==='fell');ghost.getAnimations().forEach(a=>a.cancel());ghost.style.opacity=end==='fell'?0:'';fig.classList.toggle('sway',end!=='fell');return}
   if(miss>fMiss){for(let i=fMiss;i<miss;i++)later(()=>snap(i),(i-fMiss)*250);}
   if(end==='fell'&&fEnd!=='fell')later(fallApart,miss>fMiss?900:0);
   if(end==='won'&&fEnd!=='won'){jumping=fig.animate([{transform:'translateY(0)'},{transform:'translateY(-22px)'},{transform:'translateY(0)'}],{duration:420,iterations:3,easing:'ease-out'})}
   if(end===''&&fEnd==='fell'){placeParts(miss,false);fig.classList.add('sway')}
   fMiss=miss;fEnd=end;
  }

  /* ---- sounds from changes (both phones hear the same thing) ---- */
  let sKey=null,sR=0,sEnd='';
  function sounds(v){if(!v.st){sKey=v.key;return}
   const end=v.st.fell?'fell':v.st.solved?'won':'';
   if(sKey===v.key){
    if(v.r>sR){const L=v.g[v.r-1];ctx.sound(v.st.hit(L)?'ok':'drop')}
    else if(v.st.pend&&v.iSet&&v.g.length>sR)ctx.sound('tick');
    if(end&&end!==sEnd){const iWin=(end==='won')!==v.iSet;later(()=>ctx.sound(end==='fell'?'sink':'win'),end==='fell'?900:250);if(v.mode==='match')later(()=>ctx.sound(iWin?'win':'lose'),end==='fell'?2100:1100)}
   }
   sKey=v.key;sR=v.r;sEnd=end;
  }

  /* ---- render ---- */
  let actKey='',lastShown=new Set(),wKey='';
  const nm=n=>low(n)===low(meNm())?'You':esc(first(n));
  function render(){
   if(!alive)return;
   const v=vm(),me=meNm(),st=v.st,ended=st&&(st.solved||st.fell);
   // score row
   if(v.mode==='match'){const sc=[0,0];for(const c of S.H)sc[+c]++;if(ended)sc[st.solved?(S.H.length+1)%2:S.H.length%2]++;const mi=low(S.a[0])===low(me)?0:1;
    $('#gwTop').innerHTML=`<span class="n y">You</span><span class="s">${sc[mi]} : ${sc[1-mi]}</span><span class="n t">${esc(first(S.a[1-mi]))}</span>`}
   else $('#gwTop').innerHTML=`<span class="n y">Practice</span>`;
   // message lines
   const other=first(v.mode==='match'?(v.iSet?v.guesser:v.setter):'');
   let msg='',sub='';
   if(v.mode==='practice'){
    msg=ended?(st.solved?'You got it!':'It fell apart!'):'Guess the computer\'s word';
    sub=solo()?'Playing alone. Make a room on the home screen to play together.':!ctx.live()?'Not connected. Practice for now.':partnerHere&&partner?`Waiting for ${esc(first(partner))} to open Guess the Word`:'Practice until your partner joins';
   }else if(!v.word){
    msg=v.iSet?`Pick a secret word for ${esc(other)}`:`${esc(other)} is picking a word…`;
   }else if(ended){
    if(st.solved)msg=v.iSet?`${esc(other)} guessed it!`:'You got it!';
    else msg=v.iSet?'It fell apart. You win the round!':'It fell apart!';
    sub=v.iSet?`Now ${esc(other)} picks a word for you`:'Your turn to pick a word';
   }else if(st.pend){
    msg=v.iSet?`${esc(other)} guessed ${st.pend}`:`Waiting for ${esc(other)} to answer ${st.pend}…`;
   }else if(st.miss>=HINTAT&&!v.h){
    msg=v.iSet?`Time for a hint!`:`${esc(other)} is writing you a hint…`;
   }else{
    msg=v.iSet?`${esc(other)} is guessing your word`:`Guess ${esc(other)}'s word`;
   }
   if(st&&!ended&&v.word){const left=MAXMISS-st.miss;sub=`${left} ${left===1?'try':'tries'} left<span class="gw-dots">${Array.from({length:MAXMISS},(_,i)=>`<i class="${i<left?'':'x'}"></i>`).join('')}</span>`}
   if(v.mode==='match'&&!partnerHere&&partner)sub=(sub?sub+' · ':'')+`${esc(first(partner))} is away`;
   $('#gwMsg').innerHTML=msg;$('#gwSub').innerHTML=sub;
   // hint
   const hb=$('#gwHint');if(v.h&&v.word){hb.classList.remove('hide');hb.innerHTML=v.h==='~'?'<b>Hint</b>No hint this time. Good luck!':`<b>Hint</b>${esc(v.h)}`}else hb.classList.add('hide');
   // word tiles
   const wEl=$('#gwWord');
   if(v.word){const words=v.word.split(' '),longest=Math.max(...words.map(w=>w.length));const W=Math.min(el.clientWidth||340,560);
    const t=Math.max(22,Math.min(42,Math.floor((W-4)/longest)-5));wEl.style.setProperty('--t',t+'px');
    const done=v.g.slice(0,v.r);if(wKey!==v.key){wKey=v.key;lastShown=new Set()}
    const nowShown=new Set();
    wEl.innerHTML=words.map(w=>`<div class="gw-wd">${[...w].map(L=>{const got=done.includes(L);let cls='',ch='';
      if(got){ch=L;nowShown.add(L);if(!lastShown.has(L))cls='pop'}
      else if(v.iSet){ch=L;cls='dim'}
      else if(st.fell){ch=L;cls='miss pop'}
      return`<span class="gw-t ${cls}">${ch}</span>`}).join('')}</div>`).join('');
    lastShown=nowShown;
   }else wEl.innerHTML='';
   // wrong letters line (picker sees it; guesser has the keyboard)
   const wr=$('#gwWrong');
   if(st&&v.iSet){const bad=[...v.g.slice(0,v.r)].filter(L=>!st.hit(L));wr.innerHTML=bad.length?`Wrong<s>${bad.join('')}</s>`:'No wrong letters yet'}else wr.innerHTML='';
   drawFigure(v);sounds(v);renderAct(v);renderFoot();
  }

  function renderAct(v){
   const box=$('#gwAct'),st=v.st,ended=st&&(st.solved||st.fell);let mode;
   if(v.mode==='practice')mode=ended?'p-over':'kbd';
   else if(!v.word)mode=v.iSet?'pick':'wait';
   else if(ended)mode=v.iSet?'wait':'pick';
   else if(v.iSet)mode=st.pend?'ans:'+st.pend+':'+v.r:(st.miss>=HINTAT&&!v.h?'hint':'watch');
   else mode='kbd';
   const key=mode+'|'+v.key;
   if(key!==actKey){actKey=key;
    if(mode==='kbd'){box.innerHTML=`<div class="gw-kb">${[...A].map((L,i)=>`<button data-l="${L}" class="${i===24?'k-y':''}" aria-label="Guess ${L}">${L}</button>`).join('')}</div>`;
     box.querySelector('.gw-kb').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)guess(b.dataset.l)})}
    else if(mode==='pick'){const other=first(v.mode==='match'?(v.iSet&&!ended?v.guesser:v.setter):'');
     box.innerHTML=`<div class="gw-card"><h3>Your secret word</h3><input id="gwIn" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" autocorrect="off" enterkeyhint="go" placeholder="e.g. PANCAKE" aria-label="Secret word">
      <div class="row"><button id="gwRnd">Surprise me</button><button class="go" id="gwGo">Start round</button></div><p>Letters only. Two words are fine. You'll answer each guess, and give a hint after ${HINTAT} misses.</p></div>`;
     const inp=box.querySelector('#gwIn');inp.addEventListener('input',()=>{const c=inp.value.toUpperCase().replace(/[^A-Z ]/g,'');if(c!==inp.value)inp.value=c});
     box.querySelector('#gwRnd').onclick=()=>{inp.value=WORDS[Math.floor(Math.random()*WORDS.length)][0];ctx.sound('tap')};
     const go=()=>{if(pickWord(inp.value))inp.blur()};box.querySelector('#gwGo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}}
    else if(mode==='hint'){box.innerHTML=`<div class="gw-card"><h3>Give ${esc(first(v.guesser))} a hint</h3><input id="gwH" class="hint" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="Something helpful…" aria-label="Hint">
      <div class="row"><button id="gwNo">No hint</button><button class="go" id="gwSend">Send hint</button></div><p>One leg left. The word is <b style="color:var(--ink)">${esc(v.word)}</b>.</p></div>`;
     const h=box.querySelector('#gwH');const send=()=>{if(!h.value.trim()){h.focus();return}sendHint(h.value)};
     box.querySelector('#gwSend').onclick=send;h.onkeydown=e=>{if(e.key==='Enter')send()};box.querySelector('#gwNo').onclick=()=>sendHint('~')}
    else if(mode.startsWith('ans:')){const L=st.pend,hit=st.hit(L),part=PARTS[st.miss]||'leg';
     box.innerHTML=`<div class="gw-card"><button class="gw-big ${hit?'rev':'snap'}" id="gwAns">${hit?`Reveal <span class="L">${L}</span>`:`<span class="L">${L}</span> Snap on the ${part}`}</button><p>${hit?`${L} is in your word. Tap to show it.`:`${L} is not in your word. Tap to stick the ${part} on the magnet.`}</p></div>`;
     box.querySelector('#gwAns').onclick=answer}
    else if(mode==='watch')box.innerHTML=`<div class="gw-card"><p>Your word is <b style="color:var(--ink);font-family:Fredoka;font-size:20px;letter-spacing:2px">${esc(v.word)}</b>. When ${esc(first(v.guesser))} taps a letter, you answer it here.</p></div>`;
    else if(mode==='wait')box.innerHTML=`<div class="gw-card"><p>Hang tight. ${esc(first(ended?v.guesser:v.setter))} is picking a word.</p></div>`;
    else if(mode==='p-over'){box.innerHTML=`<div class="gw-card">${st.fell?`<p>The word was <b style="color:var(--ink)">${esc(v.word)}</b>.</p>`:''}<button class="go gw-big" id="gwNext">Next word</button></div>`;
     box.querySelector('#gwNext').onclick=()=>{newPractice();ctx.sound('tap');render()}}
   }
   if(mode==='kbd'){const done=v.g.slice(0,v.r),blocked=!st||st.pend||(st.miss>=HINTAT&&!v.h)||st.solved||st.fell;
    const kb=box.querySelector('.gw-kb');kb.classList.toggle('off',!!blocked);
    kb.querySelectorAll('[data-l]').forEach(b=>{const L=b.dataset.l,used=done.includes(L),wait=st&&st.pend===L;
     b.className=(b.dataset.l==='Y'?'k-y ':'')+(wait?'k-wait':used?(st.hit(L)?'k-ok':'k-no'):'');b.disabled=used||wait||!!blocked})}
  }
  function renderFoot(){const f=$('#gwFoot');
   if(!S||solo()){f.innerHTML='';$('#gwAsk').innerHTML='';return}
   const ask=$('#gwAsk'),pn=esc(first(partner));
   if(theyAsk()){const id=opp.state.rq;if(askSeen!==id){askSeen=id;ctx.sound('tick')}
    if(ask.dataset.k!==id){ask.dataset.k=id;ask.innerHTML=`<div class="gw-card"><h3>${pn} wants a new match</h3><p>The score goes back to 0 : 0 for both of you.</p><div class="row"><button id="gwNo2">Not now</button><button class="go" id="gwYes">Yes, let's go</button></div></div>`;
     ask.querySelector('#gwYes').onclick=acceptNew;ask.querySelector('#gwNo2').onclick=declineNew}}
   else{ask.dataset.k='';ask.innerHTML=''}
   if(myRq&&myRq.ep===S.ep){f.innerHTML=`<span class="gw-wait">Waiting for ${pn} to accept a new match…</span><button id="gwCancel">Cancel</button>`;f.querySelector('#gwCancel').onclick=cancelNew;return}
   f.innerHTML=`<button id="gwNew">New match</button>`;
   f.querySelector('#gwNew').onclick=requestNew}

  const onKey=e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;const L=(e.key||'').toUpperCase();
   if(L.length===1&&A.includes(L)){guess(L);e.preventDefault()}else if((e.key===' '||e.key==='Enter')&&vm().iSet&&vm().st&&vm().st.pend){answer();e.preventDefault()}};
  addEventListener('keydown',onKey);
  const off=ctx.onChange(()=>{sync();render()});
  const onResize=()=>render();addEventListener('resize',onResize);
  if(S&&!solo())publish();sync();render();

  return{unmount(){alive=false;off&&off();removeEventListener('keydown',onKey);removeEventListener('resize',onResize);for(const t of timers)clearTimeout(t);clearTimeout(armT)},
   refresh(){sync();render()}};
 }});
})();
