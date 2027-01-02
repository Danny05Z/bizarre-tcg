const PHASES=['Standby','Draw','Main','Battle','Setup','End'];
const PILES={deck:'Deck',special:'Special Deck',hand:'มือ',gy:'Graveyard',bones:'Bones',void:'Void',removed:'Remove'};
const WILD=[['แดง','#c4161c'],['น้ำเงิน','#1a3fb0'],['เหลือง','#8a6a00'],['เขียว','#0b7a3b']];
const EVIL=['Undead','Shadows','Spirit','Fiend'];
// กติกาที่เลือกได้ในหน้าตั้งค่าแมตช์ (ตัวแรกของ opts = ค่าเริ่มต้น)
const RULES={
direct:{t:'ดาเมจเมื่อโจมตีโดยตรง',opts:{one:'1 HP (Piercing 2)',atk:'เท่ากับ ATK (Piercing +1)'}},
mana:{t:'Mana เมื่อเริ่มเทิร์น',opts:{both:'ได้ 1 ทั้งสองฝ่าย',turn:'ได้ 1 เฉพาะเจ้าของเทิร์น'}},
setup:{t:'Setup Phase',opts:{set:'หมอบ Trap และใช้ Magic/Equip',summon:'อัญเชิญมอนสเตอร์ได้ด้วย'}},
first:{t:'เทิร์นแรกของเกม',opts:{no:'ห้ามโจมตี',yes:'โจมตีได้'}},
comeback:{t:'Comeback ทุก 5 ดาเมจ',opts:{on:'เปิด',off:'ปิด|off'}},
emptydeck:{t:'เมื่อการ์ดใน Deck หมด',opts:{lose:'แพ้ (ไม่นับ Special Deck)',none:'เล่นต่อได้'}}};
const cleanRules=r=>Object.fromEntries(Object.entries(RULES).map(([k,v])=>[k,r&&Object.hasOwn(v.opts,r[k])?r[k]:Object.keys(v.opts)[0]]));
// ชื่อปัจจุบันของการ์ด (Skill ของ Clanker เปลี่ยนชื่อเป็น Bot ได้จนจบเทิร์น)
const nameOf=c=>c.alias||c.d.n,isBot=c=>/\bBot\b/.test(nameOf(c)),isClank=c=>/\b(Bot|Clanker)\b/.test(nameOf(c)),isDoll=c=>/\bDoll\b/.test(nameOf(c));
class GameOver extends Error{}
class Game{
 constructor({decks,hp,cap,agents,names,hooks={},rng=Math.random,first,rules}){
  this.rules=cleanRules(rules);
  Object.assign(this,{agents,names,hooks,rng,cap,over:false,turnNo:0,phase:0,log:[],queue:[],uid:0});
  this.P=decks.map((d,i)=>{const p={i,hp,mana:0,ct:0,dmg:0,used:{},deck:[],special:[],hand:[],gy:[],bones:[],void:[],removed:[],mon:[null,null,null,null,null],trap:[null,null,null,null,null],mag:[null,null,null,null,null]};
   for(const z of ['main','special'])for(const id in d[z])for(let q=0;q<d[z][id];q++)p[z==='main'?'deck':'special'].push(this.make(id,i,z==='main'?'deck':'special'));
   this.shuffle(p.deck);this.shuffle(p.special);return p});
  this.cur=first??(rng()<.5?0:1)}
 make(id,owner,zone){return{uid:'c'+(++this.uid),id,d:CARDS[id],owner,ctrl:owner,zone,up:true,tA:0,tP:0,pA:0,pP:0,bA:0,bP:0,attacks:0,used:{}}}
 shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
 say(t,who){this.log.push({t,who,turn:this.turnNo})}
 async ev(type,data={}){if(this.over&&type!=='over')throw new GameOver;if(this.hooks.ev)await this.hooks.ev(type,data);if(this.over&&type!=='over')throw new GameOver}
 async ask(p,req){const r=await this.agents[p].ask(this,p,req);if(this.over)throw new GameOver;return r}
 // ---------- สถานะ ----------
 mons(p){return this.P[p].mon.filter(Boolean)}
 field(p){const q=this.P[p];return[...q.mon,...q.mag,...q.trap].filter(Boolean)}
 // Read It: ไม่ได้รับผลจากเอฟเฟกต์ของการ์ดใบอื่นในเทิร์นนี้ (การต่อสู้ปกติยังทำลายได้)
 immune(c){return!!c&&c.imm===this.turnNo&&this.turnNo>0}
 open(cs){return cs.filter(c=>!this.immune(c))}
 free(p,z){return this.P[p][z].indexOf(null)}
 ants(p){return this.mons(p).filter(c=>/\bAnt\b/.test(nameOf(c))).length}
 equips(c){return[0,1].flatMap(p=>this.P[p].mag.filter(e=>e&&e.equipTo===c&&e.d.base==='stick')).length}
 chairOf(c){return[0,1].flatMap(p=>this.P[p].mag).find(e=>e&&e.equipTo===c&&e.d.base==='chair')}
 dolls(p){return[...this.mons(0),...this.mons(1),...this.P[p].gy].filter(isDoll).length}
 gunOf(c){return[0,1].flatMap(p=>this.P[p].mag).find(e=>e&&e.equipTo===c&&e.d.base==='flare')}
 atk(c){if(c.zone==='mon'&&this.gunOf(c))return 99;let a=(c.oA??c.d.a)+c.tA+c.pA+c.bA+(c.gA||[]).reduce((s,x)=>s+x.n,0);if(c.zone==='mon'){a+=this.equips(c)+(c.bobs||[]).length+(c.kills||0);if(c.d.id==='ant'&&c.ctrl===this.cur&&this.phase>=2)a+=this.ants(c.ctrl);if(c.d.base==='clanker')a+=this.cybs(c.ctrl).length}return this.half(c,a)}
 // The Needles: เหลือครึ่งเดียว ปัดลง (โดนซ้ำหารซ้ำ)
 half(c,n){return Math.floor(Math.max(0,n)/2**(c.hv||[]).length)}
 prot(c){return this.half(c,(c.oP??c.d.p)+c.tP+c.pP+c.bP+(c.gP||[]).reduce((s,x)=>s+x.n,0))}
 mine(p){const q=this.P[p];return[...this.field(p),...q.gy,...q.bones,...q.void]}
 clanks(p){return this.mine(p).filter(isClank)}
 // การ์ด Cyber หรือ Machine ของ p บนสนาม Graveyard และ Bones (pile=true: เฉพาะ Graveyard และ Bones)
 cybs(p,pile){const q=this.P[p],C=x=>['Cyber','Machine'].includes(x.d.ty);return[...(pile?[]:this.field(p)),...q.gy,...q.bones].filter(C)}
 pierce(c){return!this.gunOf(c)&&!!(c.d.pierce||c.tPierce||c.pPierce)}
 val(c){return Math.min(8,this.atk(c))*1.6+this.prot(c)+(this.pierce(c)?1:0)+(isFree(c.d)?0:.6)+({maid:1,priest:1.5,chef:1}[c.d.base]||0)}
 bloodOf(c,t){return c.d.base==='cutest'?2:c.d.base==='pocket'?3:c.d.base==='delivery'&&t&&isClank(t)?2:1}
 bonesOf(c){return c.d.base==='cutest'?3:1}
 boneTotal(p){return this.P[p].bones.reduce((s,c)=>s+this.bonesOf(c),0)}
 // ใช้กับ "จนถึงเริ่มเทิร์นถัดไปของ p": หมดตอนจบเทิร์นก่อนหน้านั้น
 till(p){return this.cur===p?this.turnNo+1:this.turnNo}
 once(o,key){if(o.used[key]===this.turnNo)return false;return true}
 use(o,key){o.used[key]=this.turnNo}
 gain(p,res,n){const q=this.P[p],max=res==='hp'?this.cap:18;q[res]=Math.max(0,Math.min(max,q[res]+n))}
 // ---------- การย้ายการ์ด ----------
 detach(c){const q=this.P[c.ctrl];for(const z of['mon','trap','mag']){const i=q[z].indexOf(c);if(i>=0)q[z][i]=null}
  const o=this.P[c.owner];for(const z in PILES){const i=o[z].indexOf(c);if(i>=0)o[z].splice(i,1)}}
 clean(c){Object.assign(c,{tA:0,tP:0,pA:0,pP:0,bA:0,bP:0,attacks:0,tPierce:0,pPierce:0,tDouble:0,tWeak:0,noAttack:0,equipTo:null,bonus:0,bobs:[],gP:[],gA:[],hv:[],kills:0,imm:0,taken:0,oA:undefined,oP:undefined,up:true,ctrl:c.owner})}
 move(c,zone,reason,bottom){const was=c.zone,onField=was==='mon'||was==='trap'||was==='mag';
  if(c.d.base==='cutest'&&zone==='gy'&&(reason==='sacrifice'||reason==='destroy'))zone='bones';
  if(reason==='sacrifice'&&['rabbit','micro','fatcat','gator'].includes(c.d.base))zone='bones';
  if(zone==='hand'&&c.zone==='removed')return;
  const ctrl=c.ctrl;this.detach(c);
  if(was==='mon')for(const q of this.P)for(const e of q.mag)if(e&&e.equipTo===c){e.equipTo=null;this.move(e,'gy','lost')}
  if(was==='mon'&&c.d.base==='bob')for(const m of[...this.mons(0),...this.mons(1)])if(m.bobs)m.bobs=m.bobs.filter(u=>u!==c.uid);
  if(onField)this.clean(c);c.imm=0;c.ctrl=c.owner;c.zone=zone;
  const pile=this.P[c.owner][zone];bottom?pile.unshift(c):pile.push(c); // บนสุดของกอง = ท้าย array
  if(zone==='gy'){
   if(c.d.ty==='Spirit')for(const p of[0,1])for(const m of this.mons(p))if(m.d.base==='notw'&&this.once(m,'notwS')){this.use(m,'notwS');(m.gP??=[]).push({n:1,till:this.till(p)});this.say(`${m.d.n} ${L('ได้ PROT +1')}`,p)}
   if(c.d.base==='pocket')this.queue.push(()=>this.pocket(c))}
  if(c.d.base==='bird'&&reason==='destroy'&&was==='mon')this.queue.push(()=>this.birdGift(ctrl))}
 async flush(){while(this.queue.length)await this.queue.shift()()}
 async pocket(me){const p=me.owner,q=this.P[p],cs=[...q.gy,...q.bones].filter(c=>c!==me&&isMon(c.d)&&isBot(c));if(!cs.length)return;
  const [c]=await this.ask(p,{title:L('Pocket Bot: เลือก "Bot" 1 ใบเพื่อนำขึ้นมือ'),cards:cs,min:0,max:1,score:c=>this.val(c)+1})||[];
  if(c){this.move(c,'hand');this.say(`${L('Pocket Bot นำ')} ${c.d.n} ${L('ขึ้นมือ')}`,p);await this.ev('move')}}
 // มอนสเตอร์คอสต์ไม่เกิน 4 Blood (Hijacker, Lego Brick)
 upTo4(c){return(c.d.blood||0)<=4&&!c.d.bones}
 hijackable(p){return this.mons(p).filter(x=>this.upTo4(x))}
 async birdGift(p){const cs=this.mons(p);if(!cs.length)return;const [c]=await this.ask(p,{title:L('The Big White Bird: เลือกมอนสเตอร์ของเรา 1 ตัว ให้ PROT +2'),cards:cs,min:0,max:1,score:c=>this.val(c)+1})||[];
  if(c){c.tP+=2;this.say(`${c.d.n} ${L('ได้ PROT +2')}`,p);await this.ev('fx',{card:c,text:'PROT +2'})}}
 // who = ผู้เล่นที่ทำลาย (ใช้กับ Hellborn) ค่าเริ่มต้นคือเจ้าของเทิร์น
 async destroy(cs,by,who=this.cur,natural,trap){cs=[].concat(cs).filter(c=>['mon','trap','mag'].includes(c.zone));
  if(trap)for(const c of cs.slice())if(this.immune(c)){cs=cs.filter(x=>x!==c);this.say(L('{0} ไม่ได้รับผล',this.pub(c)),c.ctrl);await this.ev('fx',{card:c,text:L('ไม่ได้รับผล')})}
  if(!cs.length)return 0;
  // Plastic Chair: ถูกทำลายแทนมอนสเตอร์ที่ติดตั้ง
  for(const c of cs.slice()){const e=c.zone==='mon'&&this.chairOf(c);if(!e)continue;cs=cs.filter(x=>x!==c);if(!cs.includes(e))cs.push(e);this.say(L('Plastic Chair ถูกทำลายแทน {0}',c.d.n),c.ctrl);await this.ev('fx',{card:c,text:L('รอด')})}
  for(const c of cs.filter(c=>c.d.base==='clanker'))if(c.zone==='mon'&&await this.clankSave(c))cs=cs.filter(x=>x!==c);
  for(const c of cs.filter(c=>c.d.base==='shark'))if(c.zone==='mon'&&await this.sharkSave(c))cs=cs.filter(x=>x!==c);
  cs=cs.filter(c=>['mon','trap','mag'].includes(c.zone));if(!cs.length)return 0;
  await this.ev('destroy',{cards:cs});for(const c of cs){if(!['mon','trap','mag'].includes(c.zone))continue;this.say(`${c.d.n} ${L('ถูกทำลาย')}${by?L(' โดย ')+by:''}`,c.ctrl);this.move(c,'gy','destroy')}await this.ev('move');
  for(const c of cs)if(c.zone==='gy')await this.onDestroyed(c,who,natural);return cs.length}
 pub(c){return c.zone==='trap'&&!c.up?L('การ์ดที่หมอบ'):c.d.n}
 // Hellborn / Hell Blade: ผลหลังถูกทำลาย
 async onDestroyed(c,who,battle){const p=c.owner,q=this.P[p],o=1-p;
  if(c.d.base==='hellborn'&&who!==p&&this.mons(o).length){const n=Math.min(2,this.mons(o).length),s=await this.ask(p,{title:L('Hellborn: เลือกมอนสเตอร์ของคู่ต่อสู้ {0} ตัว ให้ PROT -1',n),cards:this.mons(o),min:n,max:n,score:x=>this.val(x)})||[];
   const till=this.cur===o?this.turnNo+1:this.turnNo;for(const x of s){(x.gP??=[]).push({n:-1,till});await this.ev('fx',{card:x,text:'PROT -1'})}if(s.length)this.say(L('Hellborn: PROT -1 จนถึงเทิร์นถัดไปของคู่ต่อสู้'),p)}
  if(c.d.base==='fpv'&&battle){const cs=[...this.mons(o),...this.mons(p)].filter(x=>(x.d.blood||0)<=2&&!x.d.bones);if(cs.length){const s=await this.ask(p,{title:L('FPV Bot: เลือกมอนสเตอร์ที่มีคอสต์ไม่เกิน 2 Blood ที่จะทำลาย'),cards:cs,min:0,max:1,score:x=>x.ctrl!==p?this.val(x):-50})||[];if(s[0]){await this.destroy(s,c.d.n,p)}}}
  if(c.d.base==='roomba')await this.popBackrow(p,'roombaD');
  if(c.d.base==='dog'&&this.free(p,'mon')>=0){const b=[...q.hand,...q.gy,...q.void].filter(x=>x.d.n==='Boston Bot Dog');if(b.length){const s=await this.ask(p,{title:L('.50Cal: Special Summon Boston Bot Dog?'),cards:b,min:0,max:1,score:()=>1})||[];if(s[0])await this.summon(s[0],p,{how:'special'})}}
  if(c.d.base==='priest'&&who!==p)await this.search(p,L('Husbando: The Priest: เลือก Magic 1 ใบจากเด็คขึ้นมือ'),x=>x.d.k==='g'||x.d.k==='e');
  if(c.d.base==='hblade'&&this.once(q,'hbladeFx')&&this.free(p,'mon')>=0){const h=q.gy.filter(x=>x.d.base==='hellborn');if(h.length){const s=await this.ask(p,{title:L('Hell Blade: Special Summon Hellborn จาก Graveyard หรือไม่?'),cards:h,min:0,max:1,score:()=>1})||[];if(s[0]){this.use(q,'hbladeFx');await this.summon(s[0],p,{how:'special'})}}}}
 // Big Shark: กำลังจะถูกทำลาย ส่ง Master Baiter จาก Graveyard ไป Remove แทน (เทิร์นละครั้ง)
 async sharkSave(c){const p=c.ctrl,q=this.P[p],bt=q.gy.filter(x=>x.d.base==='baiter');if(!this.once(q,'sharkFx')||!bt.length)return false;
  const s=await this.ask(p,{title:L('Big Shark กำลังจะถูกทำลาย: ส่ง Master Baiter จาก Graveyard ไป Remove แทนหรือไม่?'),cards:[c],min:0,max:1,ok:L('ตกลง'),score:()=>1})||[];if(!s[0])return false;
  this.use(q,'sharkFx');this.move(bt[0],'removed','effect');this.say(`${c.d.n} ${L('รอดจากการถูกทำลาย')}`,p);await this.ev('move');await this.ev('fx',{card:c,text:L('รอด')});return true}
 // Clanker: กำลังจะถูกทำลาย ส่งการ์ด 3 ใบจากสนาม Graveyard หรือ Bones ไป Remove แทน
 async clankSave(c){const p=c.ctrl,q=this.P[p],cs=[...this.field(p).filter(x=>x!==c),...q.gy,...q.bones].filter(x=>['Cyber','Machine'].includes(x.d.ty));if(cs.length<3)return false;const cost=x=>['mon','mag','trap'].includes(x.zone)?(x.zone==='mon'?this.val(x):2):['Cyber','Machine'].includes(x.d.ty)?1:.2;
  const s=await this.ask(p,{title:L('Clanker กำลังจะถูกทำลาย: ส่ง Cyber หรือ Machine 3 ใบไป Remove แทนหรือไม่?'),cards:cs,min:0,max:3,valid:s=>s.length===3,note:s=>`${s.length}/3`,ok:L('ตกลง'),ai:()=>{const t=[...cs].sort((a,b)=>cost(a)-cost(b)).slice(0,3);return t.reduce((v,x)=>v+cost(x),0)<this.val(c)?t:[]}});
  if(!s||s.length!==3)return false;for(const x of s)this.move(x,'removed','effect');this.say(`${c.d.n} ${L('รอดจากการถูกทำลาย')}`,p);await this.ev('move');await this.ev('fx',{card:c,text:L('รอด')});return true}
 async draw(p,n=1,from='deck'){for(let i=0;i<n;i++){const q=this.P[p];if(!q[from].length)break;const c=q[from][q[from].length-1];this.move(c,'hand');await this.ev('draw',{p})}}
 // ---------- อัญเชิญ ----------
 async summon(c,p,{how,slot,mats=[]}){const q=this.P[p],from=c.zone;if(slot==null||q.mon[slot])slot=this.free(p,'mon');if(slot<0)return false;
  this.detach(c);this.clean(c);c.ctrl=p;c.zone='mon';q.mon[slot]=c;
  this.say(`${how==='sacrifice'?'Sacrifice Summon':how==='special'?'Special Summon':'Normal Summon'} ${c.d.n}`,p);await this.ev('summon',{card:c});
  if(how==='sacrifice'&&c.d.ty==='Cyber'){const k=mats.filter(m=>m.d.base==='micro').length;if(k){c.tA+=k;await this.ev('fx',{card:c,text:`ATK +${k}`})}}
  const d=c.d.base,opp=1-p,hand=from==='hand';
  if(d==='rabbit'&&how==='normal'){c.tA++;await this.ev('fx',{card:c,text:'ATK +1'})}
  if(d==='unarmed'){const till=this.till(p);c.gA.push({n:1,till});c.gP.push({n:1,till});await this.ev('fx',{card:c,text:'+1 / +1'})}
  if(d==='afgan'&&how==='sacrifice'&&mats.some(isBot)){const till=this.cur===p?this.turnNo+2:this.turnNo+1;c.gA.push({n:1,till});c.gP.push({n:1,till});await this.ev('fx',{card:c,text:'+1 / +1'})}
  if(d==='bob')for(const m of[...this.mons(0),...this.mons(1)])if(isDoll(m)){(m.bobs??=[]).push(c.uid);await this.ev('fx',{card:m,text:'ATK +1'})}
  if(d==='wheel'&&from==='gy'){c.tA+=2;await this.ev('fx',{card:c,text:'ATK +2'})}
  if(d==='worker'){const hp=q.hp<this.cap,i=await this.ask(p,{title:L('Underpaid Worker: เลือกสิ่งที่จะได้รับ'),opts:['+1 HP','+2 Mana','+2 Counter'],ai:()=>hp?0:1});await this.paid(c,p,[['hp',1,'HP'],['mana',2,'Mana'],['ct',2,'Counter']][i])}
  if(d==='armed'&&mats.some(m=>m.d.base==='roomba')){c.pA++;c.pPierce=1;await this.ev('fx',{card:c,text:'ATK +1 Piercing'})}
  if(d==='fpv'&&mats.some(m=>nameOf(m)==='Drone Bot')){c.pA+=2;await this.ev('fx',{card:c,text:'ATK +2'})}
  if(d==='gdog'&&this.once(q,'gdog')){const cs=q.bones.filter(x=>isMon(x.d)&&(x.d.blood||0)<=1&&!x.d.bones);if(cs.length){const [t]=await this.ask(p,{title:L('Poor Gray Dog: เลือกมอนสเตอร์ที่มีคอสต์ไม่เกิน 1 Blood จาก Bones ขึ้นมือ'),cards:cs,min:0,max:1,score:x=>this.handVal(x)+1})||[];if(t){this.use(q,'gdog');this.move(t,'hand');this.say(`${L('นำ')} ${t.d.n} ${L('ขึ้นมือ')}`,p);await this.ev('move')}}}
  if(d==='gator'&&hand){const cs=[...q.gy,...q.bones].filter(x=>isFree(x.d)&&x.d.base!=='gator');
   if(cs.length){const [t]=await this.ask(p,{title:L('Alligator: เลือกการ์ดที่ไม่มีคอสต์ 1 ใบเพื่อสับกลับเข้าเด็ค'),cards:cs,min:0,max:1,score:x=>x.zone==='gy'?1:-1})||[];if(t){this.move(t,'deck');this.shuffle(q.deck);this.say(`${t.d.n} ${L('กลับเข้าเด็ค')}`,p);await this.ev('move')}}}
  if(d==='roomba'&&this.once(q,'roombaA'))await this.popBackrow(p,'roombaA');
  if(d==='notw'&&hand&&this.once(q,'notw')){const cs=q.gy.filter(x=>x.d.k==='t');if(cs.length){const [t]=await this.ask(p,{title:L('Not A Waifu: เลือก Trap 1 ใบเพื่อนำขึ้นมือ'),cards:cs,min:0,max:1,score:()=>1})||[];if(t){this.use(q,'notw');this.move(t,'hand');this.say(`${L('นำ')} ${t.d.n} ${L('ขึ้นมือ')}`,p);await this.ev('move')}}}
  if(d==='unexa'&&how==='sacrifice')await this.search(p,L('Unexa AI Bot: เลือก "Bot" 1 ใบจากเด็คขึ้นมือ'),x=>isMon(x.d)&&isBot(x)&&x.d.base!=='unexa');
  if(d==='hellborn'&&hand&&c.zone==='mon'){c.pA+=2;await this.ev('fx',{card:c,text:'ATK +2'})}
  if(d==='albert'&&hand&&this.once(q,'albert')&&await this.search(p,L('Albert: เลือก "Doll" 1 ใบจากเด็คขึ้นมือ'),x=>/\bDoll\b/.test(nameOf(x))))this.use(q,'albert');
  if(d==='hr')await this.search(p,L('H.R Guy: เลือกมอนสเตอร์ "Guy" ที่มีคอสต์ไม่เกิน 2 Blood จากเด็คขึ้นมือ'),x=>isMon(x.d)&&/\bGuy\b/.test(nameOf(x))&&(x.d.blood||0)<=2&&!x.d.bones);
  if(d==='eye'){const cs=[...this.field(opp),...this.field(p)].filter(x=>x!==c);for(const x of cs)this.move(x,'void','effect');if(cs.length){this.say(L('The Purple Eye ส่งการ์ดบนสนาม {0} ใบไป Void',cs.length),p);await this.ev('move')}
   const k=this.P[0].void.length+this.P[1].void.length;if(k&&c.zone==='mon'){c.pA+=k;await this.ev('fx',{card:c,text:`ATK +${k}`})}}
  await this.flush();return true}
 async paid(c,p,[k,n,t]){this.gain(p,k,n);this.say(`${c.d.n}: ${t} +${n}`,p);await this.ev('fx',{card:c,text:`${t} +${n}`})}
 async search(p,title,f){const q=this.P[p],cs=q.deck.filter(f);if(!cs.length)return false;const [t]=await this.ask(p,{title,cards:cs,min:0,max:1,score:x=>this.handVal(x)})||[];
  if(t){this.move(t,'hand');this.say(`${L('หยิบ')} ${t.d.n} ${L('จากเด็คขึ้นมือ')}`,p)}this.shuffle(q.deck);await this.ev('move');return!!t}
 async popBackrow(p,key){const opp=this.P[1-p],cs=[...opp.trap,...opp.mag].filter(Boolean);if(!cs.length)return false;
  const [t]=await this.ask(p,{title:L('Roomba Bot: เลือก Trap หรือ Magic ของคู่ต่อสู้ที่จะทำลาย'),cards:cs,min:0,max:1,score:()=>1})||[];if(!t)return false;this.use(this.P[p],key);await this.destroy(t,'Roomba Bot');return true}
 handVal(c){const d=c.d;if(d.base==='clanker')return 1+1.2*(2+this.cybs(c.owner).length);return isMon(d)?d.a*1.2+d.p*.8+1:({buylow:4,wild4:4,hijack:6,rock:5,stick:4,chair:4,flare:5,cookies:4,cookie:4,needles:5,lego:5,baiter:4,luck:3,forgot:4,readit:4}[d.base])}
 // ---------- เลือกเครื่องสังเวย ----------
 bestSac(p,need,exact,t){const m=this.mons(p);let best=null;for(let b=1;b<1<<m.length;b++){const s=m.filter((_,i)=>b>>i&1);if(exact?s.length!==exact:!this.sacOk(s,need,t))continue;const v=s.reduce((t,c)=>t+this.val(c)*(c.d.base==='cutest'||c.d.base==='pocket'?.3:isFree(c.d)?.5:1),0);if(!best||v<best.v)best={s,v}}return best}
 sacOk(s,need,x){const t=s.reduce((a,c)=>a+this.bloodOf(c,x),0);return t>=need&&s.every(c=>t-this.bloodOf(c,x)<need)}
 async sacrifice(cs){await this.ev('sacrifice',{cards:cs});for(const c of cs){this.say(`${L('สังเวย|log')} ${c.d.n}`,c.ctrl);this.move(c,'gy','sacrifice')}await this.ev('move')}
 // ---------- การกระทำที่ทำได้ ----------
 actions(p){const A=[],q=this.P[p],opp=1-p,ph=PHASES[this.phase],main=ph==='Main',setup=ph==='Setup',canSum=main||setup&&this.rules.setup==='summon',add=(card,label,ai,run,x={})=>A.push({card,label,ai,run,...x});
  const all=()=>[...this.mons(0),...this.mons(1)],foe=c=>c.ctrl!==p;
  if(main||setup)for(const c of q.hand){const d=c.d;
   if(canSum&&isMon(d)){
    if(isFree(d)&&this.free(p,'mon')>=0)add(c,'Normal Summon',()=>2+d.a,slot=>this.summon(c,p,{how:'normal',slot}),{zone:'mon'});
    if(d.blood&&this.mons(p).reduce((s,m)=>s+this.bloodOf(m,c),0)>=d.blood)add(c,`Sacrifice Summon (${d.blood} Blood)`,()=>{const b=this.bestSac(p,d.blood,0,c);if(!b)return-1;let v=this.handVal(c)*1.5+1-b.v;if(d.base==='eye')v=this.field(opp).reduce((s,x)=>s+(x.zone==='mon'?this.val(x):2),0)-this.field(p).filter(x=>!b.s.includes(x)).reduce((s,x)=>s+(x.zone==='mon'?this.val(x):2),0)+2+.5*(this.P[0].void.length+this.P[1].void.length)-b.v;return v>0?3+v:-1},async slot=>{
     const s=await this.ask(p,{title:`${L('เลือกมอนสเตอร์ที่จะสังเวยให้ครบ')} ${d.blood} Blood`,cards:this.mons(p),min:1,max:5,ok:L('สังเวย'),cancel:true,valid:s=>this.sacOk(s,d.blood,c),note:s=>`${s.reduce((a,x)=>a+this.bloodOf(x,c),0)}/${d.blood} Blood`,ai:()=>this.bestSac(p,d.blood,0,c).s});if(!s||!s.length)return;
     await this.sacrifice(s);await this.summon(c,p,{how:'sacrifice',slot,mats:s});await this.flush()},{zone:'mon'});
    if(d.bones&&this.boneTotal(p)>=d.bones&&this.free(p,'mon')>=0)add(c,`Summon (${d.bones} Bones)`,()=>3,async slot=>{
     const ok=s=>{const t=s.reduce((a,x)=>a+this.bonesOf(x),0);return t>=d.bones&&s.every(x=>t-this.bonesOf(x)<d.bones)};
     const s=await this.ask(p,{title:`${L('จ่าย')} ${d.bones} ${L('Bones (ย้ายไป Remove)')}`,cards:[...q.bones],min:1,max:d.bones,ok:L('จ่าย'),cancel:true,valid:ok,note:s=>`${s.reduce((a,x)=>a+this.bonesOf(x),0)}/${d.bones} Bones`,ai:()=>{const s=[];for(const x of[...q.bones].sort((a,b)=>this.bonesOf(a)-this.bonesOf(b))){s.push(x);if(s.reduce((a,y)=>a+this.bonesOf(y),0)>=d.bones)break}while(!ok(s)&&s.length)s.shift();return s}});if(!s||!s.length)return;
     for(const x of s)this.move(x,'removed');this.say(`${L('จ่าย')} ${d.bones} Bones`,p);await this.summon(c,p,{how:'normal',slot})},{zone:'mon'});
    if(d.base==='hblade'&&this.mons(p).some(m=>m.d.base==='hellborn'))add(c,L('Special Summon: สังเวย Hellborn'),()=>6,async slot=>{const h=this.mons(p).filter(m=>m.d.base==='hellborn'),s=h.length>1?await this.ask(p,{title:L('Hell Blade: เลือก Hellborn ที่จะสังเวย'),cards:h,min:1,max:1,cancel:true,score:x=>-this.val(x)}):h;if(!s||!s.length)return;
     await this.sacrifice(s);this.gain(p,'mana',2);this.say(L('Hellborn: ได้ 2 Mana'),p);await this.ev('fx',{card:c,text:'Mana +2'});await this.summon(c,p,{how:'special',slot});await this.flush()},{zone:'mon'});
    const roo=this.mons(p).filter(m=>m.d.base==='roomba');
    if(d.base==='armed'&&roo.length)add(c,L('Special Summon: สังเวย Roomba Bot'),()=>this.handVal(c)>this.val(roo[0])+1?5:-1,async slot=>{const s=roo.length>1?await this.ask(p,{title:L('Armed Roomba Bot: เลือก Roomba Bot ที่จะสังเวย'),cards:roo,min:1,max:1,cancel:true,score:x=>-this.val(x)}):roo;if(!s||!s.length)return;await this.sacrifice(s);await this.summon(c,p,{how:'special',slot,mats:s});await this.flush()},{zone:'mon'});
    const spec=(ok,key,lab,ai,pre)=>{if(ok&&(!key||this.once(q,key))&&this.free(p,'mon')>=0)add(c,lab,ai,async slot=>{if(pre&&await pre()===false)return;if(key)this.use(q,key);await this.summon(c,p,{how:'special',slot});await this.flush()},{zone:'mon'})};
    if(d.base==='unarmed')spec(this.mons(p).some(m=>m.d.base==='hr'),'unarmedFx',L('Special Summon: มี H.R Guy'),()=>5);
    if(d.base==='hr')spec(this.field(p).some(x=>['The Tower','The Twin Towers'].includes(x.d.n)),'hrFx',L('Special Summon: มี The Tower'),()=>5);
    if(d.base==='ant')spec(this.mons(p).some(x=>x.d.n==='Queen Ant'),0,L('Special Summon: มี Queen Ant'),()=>5);
    const bt=q.trap.filter(x=>x&&x.up&&x.d.base==='baiter');
    if(d.base==='eye')spec(q.void.length>=5,0,L('Special Summon: ส่งการ์ดใน Void 5 ใบไป Remove'),()=>7,async()=>{const s=q.void.length===5?[...q.void]:await this.ask(p,{title:L('The Purple Eye: เลือกการ์ดใน Void 5 ใบเพื่อส่งไป Remove'),cards:[...q.void],min:5,max:5,valid:s=>s.length===5,note:s=>`${s.length}/5`,ok:L('ตกลง'),cancel:true,ai:()=>q.void.slice(0,5)});if(!s||s.length!==5)return false;for(const x of s)this.move(x,'removed','effect');await this.ev('move')});
    const cy=[...this.mons(p),...q.gy,...q.bones].filter(x=>isMon(x.d)&&['Cyber','Machine'].includes(x.d.ty));
    if(d.base==='clanker')spec(cy.length>=6,'clankerFx',L('Special Summon: ส่ง Cyber หรือ Machine 6 ตัวไป Remove'),()=>7,async()=>{const cost=x=>x.zone==='mon'?this.val(x)+3:x.zone==='gy'?.3:.1;const s=await this.ask(p,{title:L('Clanker: เลือก Cyber หรือ Machine 6 ตัวเพื่อส่งไป Remove'),cards:cy,min:6,max:6,valid:s=>s.length===6,note:s=>`${s.length}/6`,ok:L('ตกลง'),cancel:true,ai:()=>[...cy].sort((a,b)=>cost(a)-cost(b)).slice(0,6)});if(!s||s.length!==6)return false;for(const x of s)this.move(x,'removed','effect');await this.ev('move')});
    if(d.base==='wbob'&&this.once(q,'wbobFx')&&this.mons(p).some(m=>m.d.base==='bob'))add(c,L('Special Summon: ส่ง The Blue Doll: Bob ไป Remove'),()=>7,async slot=>{const h=this.mons(p).filter(m=>m.d.base==='bob'),s=h.length>1?await this.ask(p,{title:L('เลือก The Blue Doll: Bob ที่จะส่งไป Remove'),cards:h,min:1,max:1,cancel:true,score:x=>-this.val(x)}):h;if(!s||!s.length)return;
     this.use(q,'wbobFx');this.move(s[0],'removed','effect');this.say(L('ส่ง The Blue Doll: Bob ไป Remove'),p);await this.ev('move');await this.summon(c,p,{how:'special',slot});await this.flush()},{zone:'mon'});
    if(d.base==='fish')spec(bt.length,0,L('Special Summon: ส่ง Master Baiter ที่หงายอยู่ลง Graveyard'),()=>6,async()=>{this.move(bt[0],'gy','effect');this.say(L('ส่ง Master Baiter ลง Graveyard'),p);await this.ev('move')})}
   if(main&&d.base==='fatcat'&&q.deck.length)add(c,L('ทิ้งใบนี้: เปิดการ์ด 5 ใบบนสุดของเด็ค'),()=>q.deck.slice(-5).some(x=>isFree(x.d))&&q.hand.length<6?3:-1,async()=>{this.move(c,'gy','discard');this.say(L('ทิ้ง Fat Cat'),p);await this.ev('move');const top=q.deck.slice(-5),okc=top.filter(x=>isFree(x.d));
    const [g]=await this.ask(p,{title:L('Fat Cat เปิดการ์ด 5 ใบ: เลือกการ์ด Req:None 1 ใบขึ้นมือ'),cards:top,can:x=>okc.includes(x),min:0,max:1,score:x=>1})||[];
    if(g){this.move(g,'hand');this.say(`${L('Fat Cat นำ')} ${g.d.n} ${L('ขึ้นมือ')}`,p)}this.shuffle(q.deck);await this.ev('move')});
   if(main&&d.base==='afgan'){const bs=all().filter(isClank);if(bs.some(x=>x.ctrl===p))add(c,L('ทิ้งใบนี้: Bot หรือ Clanker 1 ตัวได้ ATK +1'),()=>this.mons(p).some(isClank)&&q.hand.length>3?2:-1,async()=>{const s=await this.ask(p,{title:L('Afgan Bot: เลือก Bot หรือ Clanker 1 ตัว ให้ ATK +1'),cards:bs,min:1,max:1,cancel:true,score:x=>(foe(x)?-50:0)+this.atk(x)});if(!s||!s.length)return;this.move(c,'gy','discard');s[0].pA++;this.say(`${s[0].d.n} ATK +1`,p);await this.ev('move');await this.ev('fx',{card:s[0],text:'ATK +1'})})}
   if(d.k==='t'&&this.free(p,'trap')>=0)add(c,L('หมอบ Trap'),()=>4,async slot=>{if(slot==null||q.trap[slot])slot=this.free(p,'trap');this.detach(c);c.zone='trap';c.up=false;q.trap[slot]=c;this.say(L('หมอบ Trap 1 ใบ'),p);await this.ev('set',{card:c})},{zone:'trap'});
   if(d.base==='buylow'&&q.deck.length)add(c,L('ใช้ Magic'),()=>this.rules.emptydeck==='lose'&&q.deck.length<8?-1:7,async()=>{if(!await this.cast(c,p))return;await this.draw(p,3);
     for(const [z,t] of[['gy','Graveyard'],['bones','Bones']]){if(!q.hand.length)break;const s=await this.ask(p,{title:`${L('เลือกการ์ดบนมือ 1 ใบเพื่อส่งไป')} ${t}`,cards:[...q.hand],min:1,max:1,score:x=>20-this.handVal(x)});this.move(s[0],z,'effect');await this.ev('move')}this.endCast(c);await this.ev('move');await this.flush()},{zone:'mag'});
   if(d.base==='cookie')add(c,L('ใช้ Magic'),()=>q.hp<this.cap||q.mana<12?5:-1,async()=>{if(!await this.cast(c,p))return;const n=1+Math.floor(this.rng()*6);await this.ev('dice',{r:[n],t:d.n,who:p});
     const i=await this.ask(p,{title:L('Cookies: ทอยได้ {0} เลือกสิ่งที่จะได้รับ',n),opts:[`+${n} HP`,`+${n} Mana`],ai:()=>q.hp<this.cap&&(q.hp+n<=this.cap||q.hp<=this.cap/2)?0:1});this.gain(p,i?'mana':'hp',n);this.say(`Cookies: ${i?'Mana':'HP'} +${n}`,p);this.endCast(c);await this.ev('move')},{zone:'mag'});
   if(d.base==='wild4'&&q.mana>=4)add(c,L('ใช้ Magic (4 Mana)'),()=>q.hand.length>7||this.rules.emptydeck==='lose'&&q.deck.length+q.special.length<8?-1:5,async()=>{q.mana-=4;if(!await this.cast(c,p))return;await this.wild4(p);this.endCast(c);await this.ev('move');await this.flush()},{zone:'mag'});
   if(d.base==='hijack'&&q.mana>=6&&this.hijackable(opp).length&&this.free(p,'mon')>=0)add(c,L('ใช้ Magic (6 Mana)'),()=>main&&!this.noFirst()&&this.hijackable(opp).some(x=>this.val(x)>=3.5&&this.atk(x)>0)?8:-1,async()=>{const s=await this.ask(p,{title:L('Hijacker: เลือกมอนสเตอร์ที่มีคอสต์ไม่เกิน 4 Blood ที่จะยึดการควบคุม'),cards:this.hijackable(opp),min:1,max:1,cancel:true,score:x=>this.val(x)});if(!s||!s.length)return;
     q.mana-=6;if(!await this.cast(c,p))return;const t=s[0];if(t.zone==='mon'){this.P[opp].mon[this.P[opp].mon.indexOf(t)]=null;t.ctrl=p;t.taken=this.turnNo;q.mon[this.free(p,'mon')]=t;this.say(`${L('ยึดการควบคุม')} ${t.d.n}`,p)}this.endCast(c);await this.ev('move')},{zone:'mag'});
   if(d.k==='e'&&this.free(p,'mag')>=0&&all().length)add(c,L('ติดตั้ง Equip'),()=>d.base==='flare'?(!main||this.noFirst()||!this.mons(p).some(x=>!x.noAttack&&!x.attacks)?-1:this.mons(opp).length?(Math.max(...this.mons(opp).map(x=>this.val(x)))>=4?4:-1):-1):this.mons(p).length||d.base==='rock'&&this.mons(opp).some(x=>this.val(x)>3)?3.5:-1,async slot=>{const s=await this.ask(p,{title:d.base==='chair'?L('{0}: เลือกมอนสเตอร์ที่จะปกป้อง',d.n):d.base==='flare'?L('{0}: เลือกมอนสเตอร์ที่จะให้ ATK เป็น 99',d.n):(d.base==='rock'?L('{0}: เลือกมอนสเตอร์ที่จะติดตั้ง',d.n):L('{0}: เลือกมอนสเตอร์ที่จะให้ ATK +1',d.n)),cards:all(),min:1,max:1,cancel:true,score:x=>(foe(x)?-50:0)+(d.base==='chair'?this.val(x)-(this.chairOf(x)?20:0):d.base==='flare'?20-this.val(x)+(this.chairOf(x)?9:0)-(x.noAttack?15:0):this.atk(x))});if(!s||!s.length)return;
     if(!await this.cast(c,p,1))return;if(s[0].zone!=='mon'){this.endCast(c);await this.ev('move');return}
     if(slot==null||q.mag[slot])slot=this.free(p,'mag');this.detach(c);c.zone='mag';c.equipTo=s[0];q.mag[slot]=c;this.say(`${L('ติดตั้ง {0} ให้ {1}',d.n,s[0].d.n)}`,p);await this.ev('summon',{card:c})},{zone:'mag'})}
  if(main||setup)for(const c of q.mag)if(c&&c.d.base==='rock'&&all().some(x=>x!==c.equipTo))add(c,L('ขว้างหิน: ทำลายมอนสเตอร์ 1 ตัว'),()=>this.mons(opp).some(x=>this.val(x)>=4)?6:-1,async()=>{const s=await this.ask(p,{title:L('เลือกมอนสเตอร์ที่จะทำลาย'),cards:all().filter(x=>x!==c.equipTo),min:1,max:1,cancel:true,score:x=>foe(x)?this.val(x):-50});if(!s||!s.length)return;this.move(c,'gy');await this.destroy(s,'Throwable Rock');await this.flush()});
  if(main)for(const c of this.mons(p)){const b=c.d.base,ready=this.once(c,'skill');
   if(b==='dog'&&ready&&[...this.field(0),...this.field(1)].length>1)add(c,L('Skill: ทำลายการ์ด 1 ใบ'),()=>{const can=!this.noFirst()&&!c.attacks,best=Math.max(-1,...this.mons(opp).map(x=>this.val(x)));return best>=4||(!can&&this.field(opp).length)?6:-1},async()=>{const s=await this.ask(p,{title:L('.50Cal: เลือกการ์ดบนสนาม 1 ใบที่จะทำลาย'),cards:[...this.field(opp),...this.field(p)],min:1,max:1,cancel:true,score:x=>foe(x)?(x.zone==='mon'?this.val(x):2):-50});if(!s||!s.length)return;this.use(c,'skill');c.noAttack=1;await this.ev('snipe',{card:c,target:s[0]});await this.destroy(s,c.d.n);await this.flush()});
   if(b==='shark'&&ready&&q.mana>=3)add(c,'Skill (3 Mana): ATK +1',()=>{const lo=Math.min(99,...this.mons(opp).map(x=>this.prot(x)));return!this.noFirst()&&!c.attacks&&!c.noAttack&&this.atk(c)===lo?4:-1},async()=>{this.use(c,'skill');q.mana-=3;c.tA++;this.say(`${c.d.n}: ATK +1`,p);await this.ev('fx',{card:c,text:'ATK +1'})});
   if(b==='wbob'&&q.mana>=2&&this.dolls(p)>=2){const k=Math.floor(this.dolls(p)/2);add(c,`Skill (2 Mana): ATK +${k}`,()=>this.noFirst()||this.phase>3?-1:2.5,async()=>{q.mana-=2;c.tA+=k;this.say(`${c.d.n}: ATK +${k}`,p);await this.ev('fx',{card:c,text:`ATK +${k}`})})}
   if(b==='bob'&&q.mana>=3&&this.dolls(p)>=3){const k=Math.floor(this.dolls(p)/3);add(c,`Skill (3 Mana): ATK +${k}`,()=>this.noFirst()?-1:2.5,async()=>{q.mana-=3;c.pA+=k;this.say(`${c.d.n}: ATK +${k}`,p);await this.ev('fx',{card:c,text:`ATK +${k}`})})}
   if(b==='chef'&&q.ct>=4)add(c,'Skill (4 Counter)',()=>this.mons(opp).some(x=>(x.d.blood||0)<=2&&!x.d.bones)?6:-1,async()=>{const cs=all().filter(x=>(x.d.blood||0)<=2&&!x.d.bones);const s=await this.ask(p,{title:L('Chef: เลือกมอนสเตอร์ที่มีคอสต์ไม่เกิน 2 Blood เพื่อส่งไป Bones'),cards:cs,min:1,max:1,cancel:true,score:x=>foe(x)?this.val(x):-50});if(!s||!s.length)return;q.ct-=4;this.move(s[0],'bones','effect');this.say(`${s[0].d.n} ${L('ถูกส่งไป Bones')}`,p);await this.ev('move');await this.search(p,L('เลือก Jerky 1 ใบ'),x=>/jerky/i.test(x.d.n));await this.flush()});
   if(b==='hr'&&q.ct>=3)add(c,'Skill (3 Counter)',()=>this.mons(opp).some(x=>!isFree(x.d))?6:-1,async()=>{const s=await this.ask(p,{title:L('H.R Guy: เลือกมอนสเตอร์ที่จะส่งกลับขึ้นมือเจ้าของ'),cards:all(),min:1,max:1,cancel:true,score:x=>foe(x)?this.val(x):-50});if(!s||!s.length)return;q.ct-=3;this.move(s[0],'hand');this.say(`${s[0].d.n} ${L('กลับขึ้นมือ')}`,p);await this.ev('move')});
   if(b==='fish'&&ready&&q.mana>=3&&this.mons(opp).length)add(c,L('Skill (3 Mana): มอนสเตอร์ของคู่ต่อสู้ PROT -1'),()=>!this.noFirst()&&this.mons(p).some(m=>!m.attacks&&!m.noAttack&&this.mons(opp).some(x=>this.prot(x)>0&&this.atk(m)===this.prot(x)-(['shark','fish'].includes(m.d.base)?1:0)))?4:-1,async()=>{this.use(c,'skill');q.mana-=3;this.say(L('มอนสเตอร์ทุกตัวของ {0} PROT -1',this.names[opp]),p);for(const x of this.mons(opp)){x.tP--;await this.ev('fx',{card:x,text:'PROT -1'})}});
   if(b==='priest'&&ready&&q.mana>=4)add(c,'Skill (4 Mana): PROT -1',()=>this.mons(opp).some(x=>EVIL.includes(x.d.ty)&&this.prot(x))?4:-1,async()=>{this.use(c,'skill');q.mana-=4;for(const x of all())if(EVIL.includes(x.d.ty)){x.tP--;await this.ev('fx',{card:x,text:'PROT -1'})}this.say(L('Undead, Shadows, Spirit และ Fiend ทุกตัว PROT -1'),p)});
   if(b==='maid'&&ready&&q.mana>=4)add(c,'Skill (4 Mana)',()=>this.mons(p).some(x=>x!==c&&this.atk(x)>1)&&!this.noFirst()?3:-1,async()=>{const s=await this.ask(p,{title:L('Magical Maid: เลือกมอนสเตอร์ของเรา 1 ตัว'),cards:this.mons(p),min:1,max:1,cancel:true,score:x=>this.atk(x)});if(!s||!s.length)return;const o=await this.ask(p,{title:`${L('เลือกความสามารถให้')} ${s[0].d.n}`,opts:[L('โจมตีได้ 2 ครั้ง'),L('เมื่อโจมตี เป้าหมาย PROT -1')],ai:()=>0});this.use(c,'skill');q.mana-=4;s[0][['tDouble','tWeak'][o]]=1;c.noAttack=1;await this.ev('fx',{card:s[0],text:[L('โจมตี 2 ครั้ง'),L('เป้าหมาย PROT -1')][o]})});
   if(b==='gdog'&&ready&&q.mana>=4&&this.free(p,'mon')>=0){const hs=()=>q.hand.filter(x=>isMon(x.d)&&x.d.blood===1&&!x.d.bones);if(hs().length)add(c,L('Skill (4 Mana): Special Summon 1 Blood จากมือ'),()=>4,async()=>{const s=await this.ask(p,{title:L('Poor Gray Dog: เลือกมอนสเตอร์ 1 Blood จากมือเพื่อ Special Summon'),cards:hs(),min:1,max:1,cancel:true,score:x=>this.handVal(x)});if(!s||!s.length)return;this.use(c,'skill');q.mana-=4;await this.summon(s[0],p,{how:'special'});await this.flush()})}
   if(b==='hblade'&&ready&&q.mana>=3&&[0,1].some(x=>[...this.P[x].trap,...this.P[x].mag].some(Boolean)))add(c,L('Skill (3 Mana): ทำลาย Magic หรือ Trap'),()=>[...this.P[opp].trap,...this.P[opp].mag].some(Boolean)?4:-1,async()=>{const s=await this.ask(p,{title:L('Hell Blade: เลือก Magic หรือ Trap 1 ใบที่จะทำลาย'),cards:[0,1].flatMap(x=>[...this.P[x].trap,...this.P[x].mag]).filter(Boolean),min:1,max:1,cancel:true,score:x=>foe(x)?2:-50});if(!s||!s.length)return;this.use(c,'skill');q.mana-=3;await this.destroy(s,c.d.n,p);await this.flush()});
  }
  if(main){
   for(const c of q.gy)if(c.d.base==='unexa'&&this.once(c,'gy')&&this.mons(p).reduce((s,m)=>s+this.bloodOf(m,c),0)>=c.d.blood)add(c,L('Sacrifice Summon จาก Graveyard ({0} Blood)',c.d.blood),()=>{const b=this.bestSac(p,c.d.blood,0,c);return b&&b.v<3.5?4:-1},async slot=>{const s=await this.ask(p,{title:`${L('เลือกมอนสเตอร์ที่จะสังเวยให้ครบ')} ${c.d.blood} Blood`,cards:this.mons(p),min:1,max:5,ok:L('สังเวย'),cancel:true,valid:s=>this.sacOk(s,c.d.blood,c),note:s=>`${s.reduce((a,x)=>a+this.bloodOf(x,c),0)}/${c.d.blood} Blood`,ai:()=>this.bestSac(p,c.d.blood,0,c).s});if(!s||!s.length)return;this.use(c,'gy');await this.sacrifice(s);await this.summon(c,p,{how:'sacrifice',slot,mats:s});await this.flush()});
   if(this.once(q,'albertV')&&this.free(p,'mon')>=0){const dolls=x=>[...q.gy,...q.void].filter(y=>y!==x&&isMon(y.d)&&/\bDoll\b/.test(nameOf(y))&&(y.d.blood||0)<=3);
    for(const c of q.void)if(c.d.base==='albert'&&dolls(c).length)add(c,L('ส่งใบนี้ไป Remove เพื่อชุบชีวิต Doll'),()=>3,async()=>{const s=await this.ask(p,{title:L('Albert: เลือก Doll ได้สูงสุด 2 ใบ (ใบแรกที่เลือกจะถูกอัญเชิญ)'),cards:dolls(c),min:1,max:2,ok:L('ตกลง'),cancel:true,score:()=>1});if(!s||!s.length)return;this.use(q,'albertV');this.move(c,'removed');for(const x of s.slice(1))this.move(x,'deck','effect',true);await this.summon(s[0],p,{how:'special'})})}
   if(this.once(q,'hrG')&&this.free(p,'mon')>=0&&this.field(p).some(x=>x.d.n==='The Tower'))for(const c of q.gy)if(c.d.base==='hr')add(c,L('Special Summon จาก Graveyard'),()=>5,async()=>{this.use(q,'hrG');await this.summon(c,p,{how:'special'})})}
  if(ph==='Battle'){for(const c of this.mons(p)){const t=this.targets(c);if(t)add(c,t.length?L('โจมตี'):L('โจมตีผู้เล่นโดยตรง'),()=>0,x=>this.attack(c,x),{attack:t})}}
  if(main||ph==='Battle')for(const x of this.quicks(p))add(x.card,x.label,x.ai,x.run);
  if((main||setup)&&q.mana>=3)for(const c of q.hand)if(c.d.base==='needles')add(c,L('ใช้ Quick-Magic (3 Mana)'),()=>{if(this.noFirst()||this.hv1(opp))return-1;if(!main)return-1;const mine=this.mons(p).filter(m=>!m.noAttack&&m.attacks<1&&this.atk(m)>0),them=this.mons(opp);return them.some(t=>mine.some(m=>this.atk(m)<=this.prot(t)&&this.atk(m)>Math.floor(this.prot(t)/2))&&this.val(t)>=2.5)?5:-1},()=>this.needles(c,p),{zone:'mag'});
  if((main||setup)&&q.mana>=6&&this.open(this.field(p)).length)for(const c of q.hand)if(c.d.base==='readit')add(c,L('ใช้ Quick-Magic (6 Mana)'),()=>main&&!this.noFirst()&&this.P[opp].trap.some(x=>x&&!x.up)&&this.open(this.mons(p)).some(m=>!m.noAttack&&!m.attacks&&this.atk(m)>=4)?4.5:-1,()=>this.readit(c,p),{zone:'mag'});
  if(main||setup)for(const c of q.hand)if(c.d.quick&&this.free(p,'trap')>=0)add(c,L('หมอบ Quick-Magic'),()=>setup?4:2,async slot=>{if(slot==null||q.trap[slot])slot=this.free(p,'trap');this.detach(c);c.zone='trap';c.up=false;q.trap[slot]=c;this.say(L('หมอบ Quick-Magic 1 ใบ'),p);await this.ev('set',{card:c})},{zone:'trap'});
  return A}
 quicks(p){const q=this.P[p],R=[];for(const c of this.mons(p)){if(!this.once(c,'quick'))continue;const b=c.d.base;
  if(b!=='eye'||!q.hand.length)continue;R.push({card:c,label:L('Quick-Skill: ทิ้งการ์ด 1 ใบไป Void'),ai:()=>-1,run:async()=>{
   const s=await this.ask(p,{title:`${c.d.n}: ${L('ทิ้งการ์ด 1 ใบ')}`,cards:[...q.hand],min:1,max:1,cancel:true,score:x=>20-this.handVal(x)});if(!s||!s.length)return;this.use(c,'quick');this.move(s[0],'void','discard');await this.ev('move');
   this.say(`${c.d.n} ${L('ใช้ Quick-Skill')}`,p);await this.flush()}})}return R}
 // The Needles: มอนสเตอร์ทุกตัวของคู่แข่งของ p มี ATK และ PROT เหลือครึ่งเดียวจนจบเทิร์นนี้
 hv1(o){return this.mons(o).some(m=>(m.hv||[]).includes(this.turnNo))}
 async needles(c,p){const q=this.P[p];q.mana-=3;if(!await this.cast(c,p)){await this.flush();return}for(const m of this.mons(1-p)){(m.hv??=[]).push(this.turnNo);await this.ev('fx',{card:m,text:'1/2'})}
  this.say(L('The Needles: ATK และ PROT ของมอนสเตอร์ฝั่ง {0} ลดลงครึ่งหนึ่ง',this.names[1-p]),p);this.endCast(c);await this.ev('move');await this.flush()}
 // The Wild Draw Four: เลือกสีลับ คู่แข่งเดา 2 ครั้ง แล้วจั่วตามผล
 async wild4(p){const o=1-p,N4=[0,1,2,3],pick=(who,title,ids)=>this.ask(who,{title,opts:ids.map(i=>L(WILD[i][0])),sw:ids.map(i=>WILD[i][1]),ai:()=>Math.floor(Math.random()*ids.length)}).then(i=>ids[i]);
  const col=await pick(p,L('The Wild Draw Four: แอบเลือกสี 1 สี คู่ต่อสู้จะไม่เห็น'),N4);this.say(`${this.names[p]} ${L('เลือกสีแล้ว')}`,p);
  const a=await pick(o,L('ทายสีที่ {0} เลือก (ครั้งที่ 1 จาก 2)',this.names[p]),N4);let me=4,foe=0;
  if(a===col){me=2;foe=2}else{this.say(L('{0} ทายสี{1} ผิด',this.names[o],L(WILD[a][0])),o);const b=await pick(o,L('ผิด ลองทายอีกครั้ง (ครั้งที่ 2 จาก 2)'),N4.filter(i=>i!==a));if(b===col){me=3;foe=1}else this.say(L('{0} ทายสี{1} ผิด',this.names[o],L(WILD[b][0])),o)}
  this.say(L('เฉลย: สี{0}',L(WILD[col][0])),p);await this.drawAny(p,me);if(foe)await this.drawAny(o,foe)}
 // จั่ว n ใบ เลือกกองได้ทีละใบ หรือหยุดก่อนครบ
 async drawAny(p,n){const q=this.P[p];for(let i=1;i<=n;i++){const z=['deck','special'].filter(x=>q[x].length);if(!z.length)return;const low=this.rules.emptydeck==='lose'&&q.deck.length<6;
   const k=await this.ask(p,{title:L('จั่วใบที่ {0} จาก {1} ใบ: เลือกกองที่จะจั่ว',i,n),draw:z.length===2,opts:[...z.map(x=>`${PILES[x]} (${q[x].length})`),L('หยุดจั่ว')],ai:()=>{const s=z.indexOf('special');if(s>=0&&(low||i>1&&!q.hand.some(c=>c.d.k==='s')))return s;return low?z.length:0}});
   if(k>=z.length)return;await this.draw(p,1,z[k]);this.say(`${this.names[p]} ${L('จั่วการ์ด 1 ใบจาก {0}',PILES[z[k]])}`,p)}}
 // เปิดใช้ Magic: คืน false ถ้าถูก I Forgot That Sorry ยกเลิก (คอสต์ที่จ่ายแล้วไม่คืน)
 async cast(c,p,quiet){this.detach(c);c.zone='cast';c.up=true;if(!quiet){this.say(`${L('ใช้')} ${c.d.n}`,p);await this.ev('cast',{card:c})}
  if(!await this.negated(c,p))return true;this.say(L('{0} ถูกยกเลิกและทำลาย',c.d.n),p);this.move(c,'gy','destroy');await this.ev('move');return false}
 async negated(c,p){const o=1-p;for(;;){if(this.immune(c))return false;const R=[],q=this.P[o],f=q.trap.find(x=>x&&!x.up&&x.d.base==='forgot');
   if(f)R.push([L('I Forgot That Sorry: ยกเลิก {0}',c.d.n),c.d.base==='cookie'?-1:5,()=>this.forgot(f,o,c,p)]);
   if(!R.length)return false;
   const i=await this.ask(o,{title:L('{0} ใช้ {1}',this.names[p],c.d.n),opts:[...R.map(x=>x[0]),L('ไม่ใช้')],ai:()=>{let b=R.length,v=0;R.forEach((x,j)=>{if(x[1]>v){v=x[1];b=j}});return b}});
   if(i>=R.length)return false;if(await R[i][2]()==='neg')return true}}
 // I Forgot That Sorry: คู่แข่งเปิดใช้ Read It ตอบโต้ได้ฟรี
 async forgot(f,o,c,p){f.up=true;this.say(L('I Forgot That Sorry ยกเลิก {0}',c.d.n),o);await this.ev('flip',{card:f});
  const q=this.P[p],r=q.trap.find(x=>x&&!x.up&&x.d.base==='readit')||(this.cur===p&&[2,4].includes(this.phase)?q.hand.find(x=>x.d.base==='readit'):null);
  if(r){const i=await this.ask(p,{title:L('คู่ต่อสู้ใช้ I Forgot That Sorry กับ {0}: ใช้ Read It ฟรีหรือไม่?',c.d.n),opts:[L('ใช้ Read It (ฟรี)'),L('ไม่ใช้')],ai:()=>0});if(i===0)await this.readit(r,p,c)}
  if(f.zone==='trap'){this.move(f,'gy','effect');await this.ev('move')}
  if(this.immune(c)){this.say(L('{0} ไม่ได้รับผล',c.d.n),p);return'safe'}return'neg'}
 // Read It ที่หมอบไว้และจ่ายไหว ใช้ได้ในเทิร์นคู่แข่ง
 shield(o){return this.cur!==o&&this.P[o].mana>=6?this.P[o].trap.find(x=>x&&!x.up&&x.d.base==='readit'):null}
 // Read It: free = Magic ใบที่กำลังถูกยกเลิก (ใช้ฟรีและเลือกปกป้องใบนั้นได้)
 async readit(c,p,free){const q=this.P[p],cs=[...(free?[free]:[]),...this.open(this.field(p).filter(x=>x!==c))];if(!cs.length)return;
  const s=cs.length===1&&free?cs:await this.ask(p,{title:L('Read It: เลือกการ์ดของเรา 1 ใบ ให้ไม่ได้รับผลจากการ์ด Trap ในเทิร์นนี้'),cards:cs,min:1,max:1,cancel:!free,score:x=>(x===free?100:0)+(x.zone==='mon'?this.val(x)+(x.noAttack||x.attacks?0:3):.5)});if(!s||!s.length)return;
  if(!free)q.mana-=6;if(!await this.cast(c,p))return;const t=s[0];
  if(t===free||['mon','trap','mag'].includes(t.zone)){t.imm=this.turnNo;this.say(L('Read It: {0} ไม่ได้รับผลจากการ์ด Trap ในเทิร์นนี้',this.pub(t)),p);if(t!==free)await this.ev('fx',{card:t,text:L('ไม่ได้รับผล')})}
  this.endCast(c);await this.ev('move')}
 endCast(c){this.move(c,'gy','effect')}
 // ---------- การต่อสู้ ----------
 targets(c){if(this.noFirst()||c.noAttack||c.attacks>=(c.tDouble||c.d.base==='wbob'?2:1)+(c.d.base==='clanker'?Math.floor(this.cybs(c.ctrl,1).length/3):0)||this.atk(c)<1)return null;const m=this.mons(1-c.ctrl),b=m.filter(x=>x.d.base==='bird');if(!m.length&&this.gunOf(c))return null;return b.length?b:m} // .50Cal Flare Gun โจมตีผู้เล่นโดยตรงไม่ได้
 async attack(a,t){await this.battle(a,t)}
 async battle(a,t){const p=a.ctrl,o=1-p,list=this.targets(a);if(!list||(list.length?!list.includes(t):t))return;a.attacks++;
  this.say(`${a.d.n} ${L('โจมตี|log')}${t?' '+t.d.n:L('ผู้เล่นโดยตรง')}`,p);const st={neg:false};
  try{await this.ev('declare',{card:a,target:t,o});
  if(t&&a.d.base==='shark'){t.tP--;await this.ev('fx',{card:t,text:'PROT -1'})}else if(t&&(a.d.base==='fish'||a.tWeak)){t.bP--;await this.ev('fx',{card:t,text:'PROT -1'})}
  if(t)for(const [x,y] of[[a,t],[t,a]])if(x.d.base==='priest'&&EVIL.includes(y.d.ty)){x.bA+=x.d.a;x.bP+=x.d.p;await this.ev('fx',{card:x,text:'x2'})}
  for(const tr of this.P[o].trap.slice())if(tr&&tr.up&&tr.d.base==='baiter'){await this.destroy(tr,L('ผลของตัวเอง'),undefined,1);const sh=this.P[o].hand.filter(x=>x.d.base==='shark');
   if(sh.length&&this.free(o,'mon')>=0){const s=await this.ask(o,{title:L('Master Baiter: Special Summon Big Shark จากมือหรือไม่?'),cards:sh,min:0,max:1,score:()=>1})||[];if(s[0]&&await this.summon(s[0],o,{how:'special'})!==false&&s[0].zone==='mon'){s[0].pA++;s[0].pP++;await this.ev('fx',{card:s[0],text:'+1 / +1'})}}}
  await this.respond(o,a,t,st);
  if(st.neg||a.zone!=='mon'||a.ctrl!==p)return;if(t&&t.zone!=='mon'){this.say(L('เป้าหมายไม่อยู่แล้ว การโจมตีจึงสิ้นสุด'),p);return}
  if(!t&&this.mons(o).length){this.say(L('มีมอนสเตอร์มาขวาง การโจมตีโดยตรงจึงสิ้นสุด'),p);return}
  await this.ev('strike',{card:a,target:t,o});
  if(!t){if(this.atk(a)>0)await this.hurt(o,(this.rules.direct==='atk'?this.atk(a):1)+(this.pierce(a)?1:0));return}
  if(this.atk(a)>this.prot(t)){const g=await this.bobGuard(t,o);if(g){const v=this.atk(a)>this.prot(g);await this.ev('fx',{card:g,text:L('รอด')});if(v&&this.pierce(a)&&!g.d.noPierce)await this.hurt(o,1);await this.flush();return}
   const pc=this.pierce(a)&&!t.d.noPierce,gun=this.gunOf(a);
   // .50Cal Flare Gun: ส่งตัวที่แพ้ไป Remove แทนการทำลาย แล้วส่งปืนกับตัวที่ติดตั้งไป Remove ด้วย
   if(gun){if(!await this.cookies(t,o)){this.say(L('{1} ส่ง {0} ไป Remove',t.d.n,gun.d.n),p);this.move(t,'removed','effect');if(gun.zone==='mag')this.move(gun,'removed','effect');if(a.zone==='mon')this.move(a,'removed','effect');await this.ev('move')}await this.flush();return}
   if(!await this.cookies(t,o)&&await this.destroy(t,a.d.n,p,1)&&t.zone!=='mon'&&a.zone==='mon'){if(a.d.base==='hblade'||a.d.base==='wbob'){a.kills=(a.kills||0)+1;await this.ev('fx',{card:a,text:'ATK +1'})}if(a.d.base==='eye'&&this.once(a,'eyeX')){this.use(a,'eyeX');a.attacks--;this.say(L('{0} โจมตีได้อีกครั้ง',a.d.n),p);await this.ev('fx',{card:a,text:L('โจมตีอีกครั้ง')})}} // Piercing เสีย HP แม้เป้าหมายรอด ยกเว้นการ์ดที่มี noPierce:1 (กัน Piercing)
   if(pc)await this.hurt(o,1);await this.flush()}
  // ATK เท่ากับ PROT: ทำลายทั้งคู่ (ไม่มี Piercing)
  else if(this.atk(a)===this.prot(t)){this.say(`ATK ${this.atk(a)} ${L('เท่ากับ PROT')} ${this.prot(t)} ${L('ถูกทำลายทั้งคู่')}`,p);
   const g=await this.bobGuard(t,o);if(g)await this.ev('fx',{card:g,text:L('รอด')});else if(!await this.cookies(t,o))await this.destroy(t,a.d.n,p,1);
   if(a.zone==='mon'&&!await this.cookies(a,p))await this.destroy(a,t.d.n,o,1);await this.flush()}
  else{this.say(`ATK ${this.atk(a)} ${L('น้อยกว่า PROT')} ${this.prot(t)} ${L('การโจมตีไร้ผล')}`,p);await this.ev('fx',{card:t,text:'Void'})}
  }finally{for(const x of[a,t])if(x){x.bA=0;x.bP=0}}await this.flush()}
 noFirst(){return this.turnNo<=1&&this.rules.first==='no'}
 // The Blue Doll Bob: รับการโจมตีแทน Doll ตัวอื่นและไม่ถูกทำลาย เทิร์นละครั้ง
 async bobGuard(t,o){if(!isDoll(t))return null;const c=this.mons(o).find(x=>x!==t&&x.d.base==='bob'&&this.once(x,'guard'));if(!c)return null;
  const i=await this.ask(o,{title:L('{0} กำลังจะถูกทำลาย: ให้ Bob รับการโจมตีแทนหรือไม่?',t.d.n),opts:[L('ให้ Bob รับแทน'),L('ไม่ใช้')],ai:()=>0});if(i!==0)return null;
  this.use(c,'guard');this.say(L('{0} รับการโจมตีแทน {1}',c.d.n,t.d.n),o);return c}
 // Cookies Box: มอนสเตอร์ของเรากำลังจะถูกทำลายจากการต่อสู้
 async cookies(t,o){if(this.immune(t))return false;const c=this.P[o].trap.find(x=>x&&!x.up&&x.d.base==='cookies');if(!c)return false;
  const i=await this.ask(o,{title:L('{0} กำลังจะถูกทำลาย: ใช้ Cookies Box หรือไม่?',t.d.n),opts:[L('ใช้ Cookies Box'),L('ไม่ใช้')],ai:()=>this.val(t)>=2.5?0:1});if(i!==0)return false;
  c.up=true;this.say(L('Cookies Box ช่วยไม่ให้ {0} ถูกทำลาย',t.d.n),o);await this.ev('flip',{card:c});if(c.zone==='trap')this.move(c,'gy','effect');await this.ev('move');
  await this.search(o,L('Cookies Box: เลือก Cookies หรือ Needles 1 ใบจากเด็คขึ้นมือ'),x=>/\b(Cookies|Needles)\b/i.test(nameOf(x))&&x.d.base!=='cookies');return true}
 wins(a,t){return t?this.atk(a)>this.prot(t):this.atk(a)>0}
 async respond(o,a,t,st){for(;;){if(st.neg||a.zone!=='mon')return;const q=this.P[o],R=[],threat=this.wins(a,t)&&(!t||this.val(t)>=2);
   for(const c of q.trap)if(c&&!c.up){const b=c.d.base;
    if(b==='lego'&&this.upTo4(a))R.push({card:c,label:L('Lego Brick: ทำลายมอนสเตอร์ที่โจมตี'),ai:this.immune(a)?-1:this.val(a)>=2.5||threat?9:-1,run:async()=>{c.up=true;await this.ev('flip',{card:c});await this.destroy(a,'Lego Brick',o,0,1);if(c.zone==='trap')this.move(c,'gy');await this.flush()}});
    if(b==='baiter')R.push({card:c,label:L('Master Baiter: ยกเลิกการโจมตี'),ai:threat?7:-1,run:async()=>{c.up=true;st.neg=true;this.say(L('Master Baiter ยกเลิกการโจมตี'),o);await this.ev('flip',{card:c})}});
    if(b==='luck')R.push({card:c,label:L('Test My Luck: ยกเลิกการโจมตี แล้วทอยลูกเต๋า D6'),ai:threat&&this.field(o).length<=this.field(1-o).length?6:-1,run:()=>this.luck(c,o,st)})}
   if(q.mana>=3)for(const c of q.trap)if(c&&!c.up&&c.d.base==='needles'){const gun=this.gunOf(a),h=gun?99:Math.floor(this.atk(a)/2);R.push({card:c,label:L('The Needles (3 Mana): ลด ATK และ PROT ของศัตรูลงครึ่งหนึ่ง'),ai:this.hv1(1-o)?-1:t?(threat&&h<=this.prot(t)?8:-1):h<1||this.rules.direct==='atk'&&!gun&&this.atk(a)>=3?6:-1,run:()=>this.needles(c,o)});break}
   const rd=this.shield(o);if(rd&&this.open(this.field(o).filter(x=>x!==rd)).length)R.push({card:rd,label:L('Read It (6 Mana): การ์ดของเรา 1 ใบไม่ได้รับผลจากการ์ด Trap'),ai:-1,run:()=>this.readit(rd,o)});
   for(const c of this.mons(o))if(c.d.base==='wheel'&&this.once(c,'fx'))R.push({card:c,label:L('Wheelchair Spirit: ส่งใบนี้และมอนสเตอร์ที่โจมตีไป Void'),ai:(threat||t===c)&&this.val(a)>=3?8:-1,run:async()=>{this.use(c,'fx');await this.ev('flip',{card:c});this.move(c,'void','effect');this.say(`${L('Wheelchair Spirit พา')} ${a.d.n} ${L('ไป Void')}`,o);this.move(a,'void','effect');await this.ev('move');await this.flush()}});
   for(const x of this.quicks(o))R.push({...x,ai:-1});
   if(!R.length)return;
   const i=await this.ask(o,{title:`${a.d.n} (ATK ${this.atk(a)}) ${L('โจมตี|log')}${t?` ${t.d.n} (PROT ${this.prot(t)})`:L('คุณโดยตรง')}`,respond:true,attacker:a,target:t,opts:[...R.map(r=>r.label),L('ปล่อยให้โจมตี')],cards2:R.map(r=>r.card),ai:()=>{let b=R.length,v=0;R.forEach((r,j)=>{if(r.ai>v){v=r.ai;b=j}});return b}});
   if(i>=R.length)return;await R[i].run()}}
 async luck(c,o,st){c.up=true;st.neg=true;this.say(L('Test My Luck ยกเลิกการโจมตี'),o);await this.ev('flip',{card:c});let r;do{r=[0,1].map(()=>1+Math.floor(this.rng()*6));await this.ev('dice',{r})}while(r[0]===r[1]);
  const l=r[0]<r[1]?0:1;this.say(`${L('ทอยได้')} ${r[0]} ${L('ต่อ')} ${r[1]}: ${this.names[l]} ${L('เสียการ์ดบนสนามทั้งหมด')}`,l);await this.destroy(this.field(l).filter(x=>x!==c),'Test My Luck',o,0,1);if(c.zone==='trap')this.move(c,'gy');await this.ev('move');await this.flush()}
 // Comeback: เสีย HP สะสมครบทุก 5 เลือกการ์ดไม่มีคอสต์ 5 ใบจากเด็ค คู่แข่งสุ่มหยิบ 2 ใบแบบไม่เห็นหน้าให้ขึ้นมือ
 async comeback(p){const q=this.P[p],cs=q.deck.filter(c=>isFree(c.d)),need=Math.min(5,cs.length);if(!need)return;
  const top=()=>[...cs].sort((a,b)=>this.handVal(b)-this.handVal(a)).slice(0,need);
  const s=await this.ask(p,{title:L('Comeback: เลือกการ์ดที่ไม่มีคอสต์ {0} ใบจากเด็ค',need),cards:cs,min:0,max:need,valid:s=>s.length===need,note:s=>`${s.length}/${need}`,ai:top});if(!s||!s.length)return;
  this.say(`${this.names[p]} ${L('ใช้ Comeback')}`,p);const pool=[...s];this.shuffle(pool);let got=pool;
  if(pool.length>2)got=await this.ask(1-p,{title:L('Comeback: สุ่มเลือกการ์ด 2 ใบให้ {0}',this.names[p]),cards:pool,blind:true,min:2,max:2,ok:L('เลือก'),score:()=>0});
  for(const c of got)this.move(c,'hand');this.shuffle(q.deck);this.say(`${this.names[p]}: ${L('ได้ {0} ขึ้นมือจาก Comeback',N(got.length))}`,p);await this.ev('move')}
 async hurt(p,n){const q=this.P[p],lost=Math.min(q.hp,n),k=Math.floor(q.dmg/5);q.dmg+=lost;if(this.rules.comeback==='on')for(let i=k;i<Math.floor(q.dmg/5);i++)this.queue.push(()=>this.comeback(p));
  this.gain(p,'hp',-n);this.say(`${this.names[p]} ${L('เสีย')} ${n} HP`,p);await this.ev('hurt',{p,n});if(this.P[p].hp<=0)await this.finish(1-p)}
 async finish(w){if(this.over)return;this.over=true;this.winner=w;this.say(`${this.names[w]} ${L('ชนะ')}`,w);await this.ev('over',{w});throw new GameOver}
 surrender(p){if(!this.over){this.over=true;this.winner=1-p;this.say(`${this.names[p]} ${L('ยอมแพ้')}`,p);this.hooks.ev&&this.hooks.ev('over',{w:1-p})}}
 // ---------- เทิร์น ----------
 // Hijacker ยึดได้ถึงจบเทิร์น: คืนมอนสเตอร์ให้เจ้าของ ถ้าสนามเจ้าของเต็มให้ลง Graveyard
 async giveBack(){for(const p of[0,1])for(const c of this.mons(p))if(c.taken&&c.ctrl!==c.owner){const i=this.free(c.owner,'mon');c.taken=0;
  if(i<0)this.move(c,'gy','effect');else{this.detach(c);c.ctrl=c.owner;this.P[c.owner].mon[i]=c}
  this.say(`${c.d.n} ${i<0?L('ถูกส่งลง Graveyard เพราะสนามเจ้าของเต็ม'):L('กลับไปหาเจ้าของ')}`,c.owner);await this.ev('move')}await this.flush()}
 async setPhase(i){this.phase=i;await this.ev('phase',{i})}
 async turn(){const p=this.cur,o=1-p,q=this.P[p];this.turnNo++;this.phase=0;this.say(`${L('เทิร์น')} ${this.turnNo}: ${this.names[p]}`,p);this.log.at(-1).tn=1;await this.ev('turn',{p});
  for(const x of[0,1])if(x===p||this.rules.mana==='both')this.gain(x,'mana',1);await this.ev('move');
  for(const c of this.mons(p))if(c.d.base==='worker'){const i=await this.ask(p,{title:L('Underpaid Worker: เลือกสิ่งที่จะได้รับ'),opts:['+1 Mana','+1 Counter'],ai:()=>this.mons(p).some(x=>['chef','hr'].includes(x.d.base))&&q.ct<4?1:0});await this.paid(c,p,[['mana',1,'Mana'],['ct',1,'Counter']][i])}
  for(const [b,res,key,t] of[['chef','ct','chefA','Counter'],['priest','mana','priestA','Mana'],['maid','mana','maidA','Mana']]){const c=this.mons(p).find(m=>m.d.base===b);if(c&&this.once(q,key)){this.use(q,key);this.gain(p,res,1);this.say(`${c.d.n}: ${t} +1`,p);await this.ev('fx',{card:c,text:`${t} +1`})}}
  for(const x of[0,1]){const c=this.mons(x).find(m=>m.d.base==='hr');if(c&&this.once(this.P[x],'hrA')){this.use(this.P[x],'hrA');this.gain(x,'ct',1);this.say(`${c.d.n}: Counter +1`,x);await this.ev('fx',{card:c,text:'Counter +1'})}}
  await this.setPhase(1);let from=q.deck.length?'deck':q.special.length?'special':null;
  // Win Condition: เริ่ม Draw Phase โดย Deck หมด = แพ้ แม้ยังมี Special Deck
  if(this.rules.emptydeck==='lose'&&!q.deck.length){this.why=L('การ์ดใน Deck ของ {0} หมดแล้ว',this.names[p]);this.say(this.why,p);await this.finish(o)}
  if(q.deck.length&&q.special.length)from=['deck','special'][await this.ask(p,{title:L('จั่วการ์ดจากกองไหน?'),draw:true,opts:[`Deck (${q.deck.length})`,`Special Deck (${q.special.length})`],ai:()=>this.rules.emptydeck==='lose'&&q.deck.length<4?1:!q.hand.some(c=>c.d.k==='s')&&this.turnNo>4&&this.rng()<.3?1:0})];
  if(from)await this.draw(p,1,from);
  await this.setPhase(2);
  const n=this.ants(o);if(n)for(const c of this.mons(o))if(c.d.base==='ant'){c.tP+=n;await this.ev('fx',{card:c,text:`PROT +${n}`})}
  await this.loop(p);
  if(!this.noFirst()&&!this.skip){await this.setPhase(3);await this.loop(p)}
  if(!this.skip){await this.setPhase(4);await this.loop(p)}
  this.skip=false;await this.setPhase(5);
  await this.giveBack();
  for(const x of[0,1])for(const c of this.mons(x))Object.assign(c,{tA:0,tP:0,attacks:0,tPierce:0,tDouble:0,tWeak:0,noAttack:0,gP:(c.gP||[]).filter(x=>x.till>this.turnNo),gA:(c.gA||[]).filter(x=>x.till>this.turnNo),hv:(c.hv||[]).filter(x=>x>this.turnNo)});
  for(const q of this.P)for(const z of['mon','trap','mag',...Object.keys(PILES)])for(const c of q[z])if(c)delete c.alias;
  this.cur=o}
 async loop(p){for(;;){const a=await this.agents[p].act(this,p);if(this.over)throw new GameOver;if(a==='next')return;if(a==='end'){this.skip=true;return}await a.run(a.arg);await this.flush();await this.ev('move')}}
 async play(){try{await this.ev('start');for(const p of[0,1])await this.draw(p,5);for(;;)await this.turn()}catch(e){if(!(e instanceof GameOver))throw e}return this.winner}
}
// ---------- บอท ----------
const Bot={
 async ask(g,p,r){if(r.opts)return r.ai();if(r.ai)return r.ai();const cs=r.cards.filter(c=>!r.can||r.can(c)).map(c=>[c,r.score?r.score(c):0]).sort((a,b)=>b[1]-a[1]);
  return cs.filter((x,i)=>i<r.max&&(i<r.min||x[1]>0)).map(x=>x[0])},
 async act(g,p){const A=g.actions(p),ph=PHASES[g.phase];
  if(ph==='Battle'){let best=null,v=0;for(const a of A)if(a.attack){const c=a.card;
    const gun=g.gunOf(c);if(!a.attack.length){const s=20-Math.min(19,g.atk(c));if(v<s){v=s;best={run:a.run}}continue}
    for(const t of a.attack){const pr=c.d.base==='priest'&&EVIL.includes(t.d.ty),weak=['shark','fish'].includes(c.d.base)||c.tWeak?1:0,A2=g.atk(c)+(pr?c.d.a:0),P2=Math.max(0,g.prot(t)-weak+(t.d.base==='priest'&&EVIL.includes(c.d.ty)?t.d.p:0));if(A2>P2&&!(gun&&g.val(t)<2.5)){const s=5+g.val(t)-Math.min(10,A2-P2)*.2;if(s>v){v=s;best={run:a.run,arg:t}}}else if(A2===P2&&!gun&&g.val(t)>=g.val(c)+.5){const s=3+g.val(t)-g.val(c);if(s>v){v=s;best={run:a.run,arg:t}}}}}
   return best||'next'}
  let best=null,v=0;if(g.botT!==g.turnNo){g.botT=g.turnNo;g.botUse={}}const key=a=>a.card.uid+a.label; // กันบอทวนคำสั่งเดิมไม่รู้จบ เช่น Pocket Bot สองใบ
  for(const a of A){if(a.attack||(g.botUse[key(a)]||0)>=2)continue;const s=a.ai();if(s>v){v=s;best=a}}if(best)g.botUse[key(best)]=(g.botUse[key(best)]||0)+1;return best||'next'}};
