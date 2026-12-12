/* ---------- relay: room API outside Claude (GitHub Pages) ----------
   Same shape as the Claude room API the shell uses: join(name) -> room with
   presence(patch), peers(), connected(), onConnection(cb), onPeers(cb), leave().
   Transport: MQTT 3.1.1 over WebSocket to two free public brokers at once (no account).
   Each tab keeps ONE retained message per broker = its absolute presence. A "last will"
   clears it when the phone drops. Peers are the union of both brokers (highest seq wins),
   so if one broker is down the other still carries the game. */
window.DNGRelay=(function(){
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const KA=20,STALE=70000,BEAT=25000,te=new TextEncoder(),td=new TextDecoder();
const rid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
function vlen(n){const o=[];do{let b=n%128;n=Math.floor(n/128);if(n>0)b|=128;o.push(b)}while(n>0);return o}
function str(s){const b=te.encode(s);return[b.length>>8,b.length&255,...b]}
function pkt(h,body){const a=new Uint8Array(1+vlen(body.length).length+body.length);const l=vlen(body.length);a[0]=h;a.set(l,1);a.set(body,1+l.length);return a}
function Conn(url,cid,will,onMsg,onState){
 let ws=null,up=false,dead=false,buf=new Uint8Array(0),ping=null,lastIn=0,retry=0,rt=null,subs=[];
 const self={get up(){return up},send(a){if(up&&ws&&ws.readyState===1)try{ws.send(a)}catch(e){}},sub(t){subs.push(t);if(up)doSub(t)},close,check};
 function doSub(t){self.send(pkt(0x82,[0,1+subs.indexOf(t),...str(t),0]))}
 function open(){if(dead)return;clearTimeout(rt);try{ws=new WebSocket(url,['mqtt'])}catch(e){return later()}
  ws.binaryType='arraybuffer';buf=new Uint8Array(0);
  ws.onopen=()=>{lastIn=Date.now();const wt=str(will);
   ws.send(pkt(0x10,[...str('MQTT'),4,0x26,KA>>8,KA&255,...str(cid),...wt,0,0]))};
  ws.onmessage=e=>{lastIn=Date.now();const d=new Uint8Array(e.data),n=new Uint8Array(buf.length+d.length);n.set(buf);n.set(d,buf.length);buf=n;parse()};
  ws.onclose=ws.onerror=()=>{if(ws){ws.onclose=ws.onerror=ws.onmessage=null}ws=null;clearInterval(ping);if(up){up=false;onState()}later()}}
 function later(){if(dead)return;clearTimeout(rt);rt=setTimeout(open,Math.min(8000,600*Math.pow(1.7,retry++)))}
 function parse(){for(;;){if(buf.length<2)return;let m=1,len=0,i=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*m;m*=128}while(b&128);
  if(buf.length<i+len)return;const h=buf[0],p=buf.subarray(i,i+len);buf=buf.slice(i+len);const t=h>>4;
  if(t===2){if(p[1]===0){up=true;retry=0;subs.forEach(doSub);clearInterval(ping);ping=setInterval(()=>{self.send(new Uint8Array([0xC0,0]));check()},KA*500);onState()}else{ws&&ws.close()}}
  else if(t===3){const tl=(p[0]<<8)|p[1],topic=td.decode(p.subarray(2,2+tl));let o=2+tl;if((h>>1)&3)o+=2;onMsg(topic,p.subarray(o))}}}
 function check(){if(ws&&Date.now()-lastIn>KA*2000){try{ws.close()}catch(e){}}else if(!ws&&!dead){retry=0;open()}}
 function close(final){dead=true;clearTimeout(rt);clearInterval(ping);if(ws){try{if(final)ws.send(final);ws.send(new Uint8Array([0xE0,0]))}catch(e){}const w=ws;ws=null;w.onclose=w.onerror=w.onmessage=null;setTimeout(()=>{try{w.close()}catch(e){}},300)}if(up){up=false}}
 open();return self}
async function join(name){
 const me=rid(),base='dng-v1/'+String(name).replace(/[^a-z0-9-]/gi,'')+'/p/',myT=base+me;
 let state={},seq=0,sendT=null,wasUp=false,beat=null;const pc=new Set(),cc=new Set(),seen=BROKERS.map(()=>new Map());
 const fireP=()=>{for(const f of pc){try{f()}catch(e){console.error(e)}}};
 const msg=i=>(topic,payload)=>{if(!topic.startsWith(base))return;const id=topic.slice(base.length);if(id===me)return;
  if(!payload.length){if(seen[i].delete(id))fireP();return}
  try{const o=JSON.parse(td.decode(payload));if(!o||typeof o.p!=='object')return;const cur=seen[i].get(id);
   if(cur&&cur.s>o.s&&cur.k===o.k)return;seen[i].set(id,{s:+o.s||0,k:o.k,p:o.p,at:Date.now()});fireP()}catch(e){}};
 const st=()=>{const u=conns.some(c=>c.up);if(u!==wasUp){wasUp=u;if(u)sendNow();for(const f of cc){try{f(u)}catch(e){}}}};
 const conns=BROKERS.map((u,i)=>Conn(u,'dng'+me+i,myT,msg(i),st));
 conns.forEach(c=>c.sub(base+'+'));
 function sendNow(){clearTimeout(sendT);sendT=null;const body=te.encode(JSON.stringify({s:++seq,k:me,p:state}));
  const a=pkt(0x31,[...str(myT),...body]);conns.forEach(c=>c.send(a))}
 beat=setInterval(()=>{sendNow();let ch=false;const now=Date.now();for(const m of seen)for(const[k,v]of m)if(now-v.at>STALE){m.delete(k);ch=true}if(ch)fireP()},BEAT);
 const wake=()=>{if(document.visibilityState==='visible'){conns.forEach(c=>c.check());sendNow()}};
 document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pageshow',wake);
 return{
  presence(patch){Object.assign(state,patch||{});if(!sendT)sendT=setTimeout(sendNow,30);return Promise.resolve()},
  connected(){return conns.some(c=>c.up)},
  peers(){const best=new Map();for(const m of seen)for(const[k,v]of m){const b=best.get(k);if(!b||v.s>b.s)best.set(k,v)}
   const out=[{peer:me,sameTab:true,kind:'viewer',presence:state}];for(const[k,v]of best)out.push({peer:k,sameTab:false,kind:'viewer',presence:v.p});return out},
  onConnection(f){cc.add(f);return()=>cc.delete(f)},
  onPeers(f){pc.add(f);return()=>pc.delete(f)},
  leave(){clearInterval(beat);clearTimeout(sendT);document.removeEventListener('visibilitychange',wake);removeEventListener('online',wake);removeEventListener('pageshow',wake);
   const clear=pkt(0x31,[...str(myT)]);conns.forEach(c=>c.close(clear));pc.clear();cc.clear();return Promise.resolve()}}}
return{join};
})();
