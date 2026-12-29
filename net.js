// ช่องส่งข้อมูลระหว่างสองเครื่อง: บน claude.ai ใช้ room ของหน้า, บนเว็บตัวเองใช้ PeerJS (WebRTC)
// put(state) = ส่งสถานะล่าสุดทั้งก้อน, onState(state) = ได้สถานะล่าสุดของอีกฝ่าย
async function openNet(code,role,onState,onError){
 const limit=(p,ms,msg)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error(msg)),ms))]);
 if(window.claude?.use){
  const NO=L('หน้านี้ใช้เล่นออนไลน์ไม่ได้ ให้ล็อกอิน claude.ai แล้วขอให้เจ้าของหน้าเชิญคุณเป็นรายบุคคล (เปิดจากลิงก์สาธารณะจะเล่นออนไลน์ไม่ได้)');
  const room=await limit(window.claude.use('room'),20000,NO);if(!room)throw Error(NO);
  let r;try{r=await limit(room.join('tcg-'+code.toLowerCase()),15000,NO)}catch(e){throw Error(e.code==='limit_reached'||e.code==='upstream_error'?L('ห้องไม่พร้อมใช้งานหรือเครือข่ายมีปัญหา กรุณาลองใหม่'):NO)}
  r.onPeers(({peers})=>{for(const p of peers)if(!p.sameTab&&p.kind==='viewer'&&p.presence.s)onState(p.presence.s)},()=>onError(L('การเชื่อมต่อกับห้องถูกปิดแล้ว')));
  return{put:s=>{r.presence({s}).catch(()=>{})},close:()=>{r.leave().catch(()=>{})}}}
 if(!window.Peer)throw Error(L('โหลดระบบออนไลน์ไม่สำเร็จ ตรวจสอบว่ามีไฟล์ peerjs.min.js อยู่ข้าง index.html'));
 const pre='bizarre-tcg-',cfg=window.TCG_PEER||{};let peer,conn=null,last=null,closed=false,retry;
 const put=s=>{last=s;if(conn?.open)conn.send(s)};
 const bind=c=>{c.on('open',()=>{if(conn&&conn!==c&&conn.open){try{conn.close()}catch{}}conn=c;if(last)c.send(last)});c.on('data',onState);c.on('close',()=>{if(conn===c)conn=null;if(role==='guest')again()})};
 const again=()=>{clearTimeout(retry);if(!closed)retry=setTimeout(()=>{if(conn?.open||closed)return;if(peer.disconnected&&!peer.destroyed)peer.reconnect();dial()},2500)};
 const dial=()=>{if(!closed&&!peer.disconnected)bind(peer.connect(pre+code.toLowerCase(),{reliable:true,serialization:'json'}));else again()};
 peer=role==='host'?new Peer(pre+code.toLowerCase(),cfg):new Peer(cfg);
 await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error(L('เชื่อมต่อเซิร์ฟเวอร์จับคู่ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'))),15000);
  peer.on('open',()=>{clearTimeout(t);ok()});
  peer.on('error',e=>{clearTimeout(t);const m=e.type==='unavailable-id'?L('รหัสห้องนี้มีคนใช้อยู่แล้ว กรุณาสร้างห้องใหม่'):e.type==='peer-unavailable'?L('ไม่พบห้องนี้ ตรวจสอบรหัสกับเพื่อนอีกครั้ง'):L('การเชื่อมต่อมีปัญหา กรุณาลองใหม่');no(Error(m));if(e.type==='peer-unavailable'&&last?.gid)again();else if(!closed&&e.type!=='network')onError(m)})});
 peer.on('disconnected',()=>{if(!closed)setTimeout(()=>{if(!closed&&!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
 if(role==='host')peer.on('connection',c=>{ // รับคนแรก และรับการต่อใหม่จากคนเดิม
  if(conn?.open){let seen=false;c.on('data',s=>{if(seen)return;seen=true;if(last?.guest===s?.pid){const o=conn;conn=c;try{o.close()}catch{}bind(c);c.send(last);onState(s)}else{c.send(last);setTimeout(()=>c.close(),500)}});return}bind(c)});
 else dial();
 return{put,close:()=>{closed=true;clearTimeout(retry);peer.destroy()}}}

// ---------- ห้องสาธารณะ ----------
// บน claude.ai ประกาศผ่าน presence ของหน้า, บนเว็บตัวเองไม่มีเซิร์ฟเวอร์กลาง จึงใช้ช่องประกาศ PUB_SLOTS ช่องบน PeerJS:
// ห้องที่รอคนจะจองช่องว่างช่องแรก คนหาห้องต่อไปถามทุกช่อง
const PUB_SLOTS=12,pubId=i=>'bizarre-tcg-pub-'+i;
function advertise(info,onFull){let closed=false,stop=()=>{};const ad={close(){closed=true;stop()}};
 if(window.claude?.use){(async()=>{const room=await window.claude.use('room');if(!room||closed)return;stop=()=>{room.presence({lob:null}).catch(()=>{})};await room.presence({lob:info});if(closed)stop()})().catch(()=>{});return ad}
 if(!window.Peer)return ad;
 const at=i=>{if(closed)return;if(i>PUB_SLOTS)return onFull();let up=false;const p=new Peer(pubId(i),window.TCG_PEER||{});stop=()=>p.destroy();
  p.on('open',()=>{up=true});p.on('connection',c=>{const tell=()=>{if(c.open)c.send({lob:info})};c.on('open',tell);c.on('data',tell)}); // ตอบทุกครั้งที่ถูกถาม ข้อความแรกอาจหาย
  p.on('error',e=>{if(closed||up)return;p.destroy();e.type==='unavailable-id'?at(i+1):setTimeout(()=>at(i),4000)});
  p.on('disconnected',()=>setTimeout(()=>{if(!closed&&up&&!p.destroyed&&p.disconnected)p.reconnect()},1500))};
 at(1);return ad}
function findRooms(onList,onState){let closed=false,stop=()=>{},scan=()=>{};
 const NO=()=>onState('error');
 if(window.claude?.use){(async()=>{const room=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),20000))]);if(closed)return;if(!room)return NO();
  stop=room.onPeers(({peers})=>{onList(peers.filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence.lob).map(p=>p.presence.lob));onState('ready')},NO)})().catch(NO)}
 else if(!window.Peer)setTimeout(NO,0);
 else{const p=new Peer(window.TCG_PEER||{}),conns=new Map,rooms=new Map,emit=()=>{if(!closed)onList([...rooms.values()])};let tm,first;
  scan=()=>{if(closed||!p.open)return;for(let i=1;i<=PUB_SLOTS;i++){const old=conns.get(i);if(old?.open&&!rooms.has(i))old.send({hi:1});if(old&&(old.open||Date.now()-old.t0<10000))continue;old?.close();const c=p.connect(pubId(i),{reliable:true,serialization:'json'});if(!c)continue;c.t0=Date.now();conns.set(i,c);
   c.on('open',()=>{const ask=()=>{if(!closed&&c.open&&!rooms.has(i)){c.send({hi:1});setTimeout(ask,1200)}};setTimeout(ask,400)});c.on('data',m=>{if(m?.lob){rooms.set(i,m.lob);emit()}});c.on('close',()=>{if(conns.get(i)!==c)return;conns.delete(i);if(rooms.delete(i))emit()})}};
  p.on('open',()=>{scan();first??=setTimeout(()=>onState('ready'),3500);tm??=setInterval(scan,6000)});
  p.on('error',e=>{if(e.type==='peer-unavailable'){const i=+(/pub-(\d+)/.exec(e.message)||[])[1],c=conns.get(i);if(c&&!c.open){conns.delete(i);c.close()}}else if(!p.open&&!closed)NO()});p.on('disconnected',()=>setTimeout(()=>{if(!closed&&!p.destroyed&&p.disconnected)p.reconnect()},1500));
  stop=()=>{clearInterval(tm);clearTimeout(first);p.destroy()}}
 return{scan:()=>scan(),close(){closed=true;stop()}}}
