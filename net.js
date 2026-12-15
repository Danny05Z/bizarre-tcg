// ช่องส่งข้อมูลระหว่างสองเครื่อง: บน claude.ai ใช้ room ของหน้า, บนเว็บตัวเองใช้ PeerJS (WebRTC)
// put(state) = ส่งสถานะล่าสุดทั้งก้อน, onState(state) = ได้สถานะล่าสุดของอีกฝ่าย
async function openNet(code,role,onState,onError){
 const limit=(p,ms,msg)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error(msg)),ms))]);
 if(window.claude?.use){
  const NO=L('หน้านี้ต่อห้องออนไลน์ไม่ได้ ให้ล็อกอิน claude.ai และให้เจ้าของหน้าเชิญคุณเป็นรายคน (ลิงก์สาธารณะใช้เล่นออนไลน์ไม่ได้)');
  const room=await limit(window.claude.use('room'),20000,NO);if(!room)throw Error(NO);
  let r;try{r=await limit(room.join('tcg-'+code.toLowerCase()),15000,NO)}catch(e){throw Error(e.code==='limit_reached'||e.code==='upstream_error'?L('ห้องยังไม่ว่างหรือเครือข่ายมีปัญหา ลองใหม่อีกครั้ง'):NO)}
  r.onPeers(({peers})=>{for(const p of peers)if(!p.sameTab&&p.kind==='viewer'&&p.presence.s)onState(p.presence.s)},()=>onError(L('การเชื่อมต่อห้องถูกปิด')));
  return{put:s=>{r.presence({s}).catch(()=>{})},close:()=>{r.leave().catch(()=>{})}}}
 if(!window.Peer)throw Error(L('โหลดระบบออนไลน์ไม่ได้ ตรวจว่ามีไฟล์ peerjs.min.js อยู่ข้าง index.html'));
 const pre='bizarre-tcg-',cfg=window.TCG_PEER||{};let peer,conn=null,last=null,closed=false,retry;
 const put=s=>{last=s;if(conn?.open)conn.send(s)};
 const bind=c=>{c.on('open',()=>{if(conn&&conn!==c&&conn.open){try{conn.close()}catch{}}conn=c;if(last)c.send(last)});c.on('data',onState);c.on('close',()=>{if(conn===c)conn=null;if(role==='guest')again()})};
 const again=()=>{clearTimeout(retry);if(!closed)retry=setTimeout(()=>{if(conn?.open||closed)return;if(peer.disconnected&&!peer.destroyed)peer.reconnect();dial()},2500)};
 const dial=()=>{if(!closed&&!peer.disconnected)bind(peer.connect(pre+code.toLowerCase(),{reliable:true,serialization:'json'}));else again()};
 peer=role==='host'?new Peer(pre+code.toLowerCase(),cfg):new Peer(cfg);
 await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error(L('ติดต่อเซิร์ฟเวอร์จับคู่ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'))),15000);
  peer.on('open',()=>{clearTimeout(t);ok()});
  peer.on('error',e=>{clearTimeout(t);const m=e.type==='unavailable-id'?L('รหัสห้องนี้ถูกใช้อยู่ สร้างห้องใหม่อีกครั้ง'):e.type==='peer-unavailable'?L('ไม่พบห้องนี้ ตรวจรหัสกับเพื่อนอีกครั้ง'):L('การเชื่อมต่อมีปัญหา ลองใหม่อีกครั้ง');no(Error(m));if(e.type==='peer-unavailable'&&last?.gid)again();else if(!closed&&e.type!=='network')onError(m)})});
 peer.on('disconnected',()=>{if(!closed)setTimeout(()=>{if(!closed&&!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
 if(role==='host')peer.on('connection',c=>{ // รับคนแรก และรับการต่อใหม่จากคนเดิม
  if(conn?.open){let seen=false;c.on('data',s=>{if(seen)return;seen=true;if(last?.guest===s?.pid){const o=conn;conn=c;try{o.close()}catch{}bind(c);c.send(last);onState(s)}else{c.send(last);setTimeout(()=>c.close(),500)}});return}bind(c)});
 else dial();
 return{put,close:()=>{closed=true;clearTimeout(retry);peer.destroy()}}}
