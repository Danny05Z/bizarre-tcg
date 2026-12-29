{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';'),sleep=ms=>new Promise(r=>setTimeout(r,ms/(S.speed||1)));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('btcg.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('btcg.'+k,JSON.stringify(v))}catch{}}};
const img=id=>`img/${id}.webp`,full=id=>`full/${id}.webp`,ic=n=>`<img src="img/_${n}.webp" alt="">`;
const S={speed:store.get('speed',1),g:null,view:0,net:null};
const isMe=p=>!S.two&&p===S.view;
let toastT;const toast=t=>{$('#toast').textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').textContent='',2400)};
// ---------- หน้าต่างซ้อน ----------
let closeModal=null;
function modal(html,{cls='',onClose,bind}={}){$('#modal').innerHTML=`<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`;$('#modal').hidden=false;closeModal=onClose||null;bind&&bind($('#modal'));$('#modal .box button:not(:disabled)')?.focus({preventScroll:true})}
function shut(){$('#modal').hidden=true;$('#modal').innerHTML='';closeModal=null}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&closeModal)closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modal').hidden&&closeModal)closeModal();else{hidePop();cancelAtk()}}});
const costT=d=>d.blood?`${d.blood} Blood`:d.bones?`${d.bones} Bones`:isMon(d)?L('ไม่มีคอสต์'):'';
const info=d=>`<p class="s">${[d.ty,d.el,costT(d),isMon(d)?`PROT ${d.p} / ATK ${d.a}`:''].filter(Boolean).join(' · ')}</p><p>${DESC(d)}</p>`;
const KINDS={m:'Monster',s:'Special Monster',g:'Magic',e:'Equip',t:'Trap'};
// รายละเอียดเต็มของการ์ด ใช้ทั้งหน้ารวมการ์ดและหน้าต่างดูการ์ด
function detail(d){const I=d.info,ico=(n,k=1)=>`<img src="img/_${n}.webp" alt="">`.repeat(k),arts=artsOf(d),lim=limitOf(d,'standard',bans),mx=maxCopies(d);
 const rows=[[L('รหัส'),esc(I.c)],[L('ประเภท'),KINDS[d.k]],[L('เผ่า|type'),esc(d.ty)],d.el&&[L('ธาตุ'),ico(d.el)+d.el],isMon(d)&&[L('คอสต์'),d.blood?ico('Blood',d.blood)+d.blood+' Blood':d.bones?ico('Bones',d.bones)+d.bones+' Bones':L('ไม่มีคอสต์')],isMon(d)&&['PROT / ATK',`${d.p} / ${d.a}`],[L('ใส่ในกอง'),d.k==='s'?'Special Deck':'Deck'],[L('ใส่ได้สูงสุด'),`Standard ${lim||L('ถูกแบน')} · Ultimate ${mx}`],[L('ศิลปิน'),esc(I.a)],[L('ผู้สร้าง'),'ZeroFiveZ']].filter(Boolean);
 return`<h2>${esc(d.n)}</h2><dl class="dt">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><h3>${L('ความสามารถในเกม')}</h3><p>${DESC(d)}</p><h3>${L('ข้อความบนการ์ด')}</h3><div class="tx" lang="en">${I.x.map(([k,t])=>`<p>${k?`<b>${k}</b> `:''}${esc(t)}</p>`).join('')}${I.f?`<p class="fl">${esc(I.f)}</p>`:''}</div>${arts.length>1?`<h3>${L('ภาพทั้งหมด')}</h3><div class="arts">${arts.map(a=>`<button data-art="${a}"${a===d.id?' aria-current="true"':''} aria-label="${esc(d.n)} ${arts.indexOf(a)+1}"><img src="${img(a)}" alt=""></button>`).join('')}</div>`:''}`}
function zoom(d,back){modal(`<div class="zoom"><img src="${full(d.id)}" alt="${esc(d.n)}"><div class="det">${detail(d)}</div></div><div class="acts"><button class="btn" data-x>${L('ปิด')}</button></div>`,{cls:'wide',onClose:back||shut,bind:m=>{m.querySelector('[data-x]').onclick=back||shut;m.querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>zoom(CARDS[b.dataset.art],back));m.querySelector('[data-x]').focus({preventScroll:true})}});if(S.tut?.view===d.base)S.tut.seen?.()}
// ---------- หน้ารวมการ์ด ----------
const cl={q:'',k:''};
function drawCards(){$('#cards').innerHTML=`<header class="bar"><button class="btn sm" data-go="menu">${L('กลับ')}</button><h2>${L('การ์ดทั้งหมด')}</h2></header><div class="filt two2"><input type="search" id="cQ" placeholder="${L('ค้นหาจากชื่อ รหัส ศิลปิน หรือข้อความ')}" aria-label="${L('ค้นหาการ์ด')}" value="${esc(cl.q)}"><select id="cK" aria-label="${L('ประเภท')}">${opts([['',L('ทุกแบบ')],...Object.entries(KINDS)],cl.k)}</select></div><div class="cdl" id="cdl"></div>`;
 $('#cQ').oninput=e=>{cl.q=e.target.value;paintCards()};$('#cK').oninput=e=>{cl.k=e.target.value;paintCards()};paintCards()}
function paintCards(){const q=cl.q.trim().toLowerCase(),list=Object.values(CARDS).filter(d=>d.base===d.id&&(!cl.k||d.k===cl.k)&&(!q||[d.n,d.ty,d.el,DESC(d),d.info.c,d.info.a,d.info.f,...d.info.x.flat()].join(' ').toLowerCase().includes(q))).sort((a,b)=>a.info.c.localeCompare(b.info.c));
 $('#cdl').innerHTML=list.map(d=>`<article class="cd"><button data-z="${d.id}" aria-label="${L('ดู')} ${esc(d.n)}"><img src="${full(d.id)}" alt="${esc(d.n)}" loading="lazy"></button><div class="det">${detail(d)}</div></article>`).join('')||`<p>${L('ไม่พบการ์ดที่ตรงกับตัวกรอง')}</p>`}
function confirmBox(t,yes,label){modal(`<h2>${t}</h2><div class="acts"><button class="btn" data-n>${L('ยกเลิก')}</button><button class="btn go" data-y>${label}</button></div>`,{cls:'sm',onClose:shut,bind:m=>{m.querySelector('[data-n]').onclick=shut;m.querySelector('[data-y]').onclick=()=>{shut();yes()}}})}
// ---------- เปลี่ยนหน้า ----------
let banBack='decks';
function go(v){if(v!=='game')coach.hide();if(v==='online'||v==='quickplay')$('#sBack').dataset.go=v==='online'?'menu':'play';if(v==='bans'){const c=$('.view:not([hidden])')?.id;banBack=['menu','setup','decks'].includes(c)?c:'menu'}if(v==='online'){M.foe='net';M.tab='find';v='setup'}else if(v==='quickplay'){M.foe='bot';v='setup'}if(v!=='setup')stopFinder();$$('.view').forEach(x=>x.hidden=x.id!==v);hidePop();if(v==='decks')drawDecks();if(v==='setup')drawSetup();if(v==='bans')drawBans();if(v==='cards')drawCards();if(v==='tutorial')drawTut();const h=v==='decks'||v==='rules'||v==='bans'||v==='patch'||v==='cards'?'#'+v:'';if(location.hash!==h)try{history.replaceState(null,'',h||location.pathname+location.search)}catch{}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
const route=()=>{const h=location.hash.slice(1);if(/^room-[a-z0-9]{5}$/.test(h)){joinCode=h.slice(5).toUpperCase();M.tab='find';go('online');return}if(h==='decks'||h==='rules'||h==='bans'||h==='patch'||h==='cards')go(h)};addEventListener('hashchange',()=>route());
$('.fan').innerHTML=[['shark',-2],['dog',2],['priest',-1],['maid',1],['eye',0]].map(([c,i])=>`<img src="${full(c)}" alt="" style="--i:${i}">`).join('');
// ลิงก์ Google Form สำหรับรับ Feedback ถ้าว่างไว้ ปุ่มในเมนูจะซ่อน
const FEEDBACK_URL='https://docs.google.com/forms/d/e/1FAIpQLSdzflmYRGTsRBQzz4xASvAGYUjt3SBwIvDSCM13AfhPkt6wNg/viewform';if(FEEDBACK_URL){$('#fb').href=FEEDBACK_URL;$('#fb').hidden=false}
const TXT=[];{const w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();)if(/[\u0e00-\u0e7f]/.test(n.data)&&!n.parentElement.closest('script,#lang'))TXT.push([n,n.data])}
function paintStatic(){document.documentElement.lang=lang;for(const[n,t]of TXT){const k=t.trim();n.data=t.replace(k,()=>L(k))}$$('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
$('#ver').textContent=`${L('Patch notes เวอร์ชัน')} ${PATCHES[0].v}`;
$('#patchList').innerHTML=patchHTML();$('#speed').setAttribute('aria-label',L('ความเร็วเกม'))}
$('#lang').onclick=e=>{const l=e.target.dataset.l;if(l){setLang(l);paintStatic()}};
const PC={'ใหม่':'#04482f','สมดุล':'#56177f','ปรับ':'#5a3200','แก้ไข':'#8f0e0a'};
const patchHTML=()=>PATCHES.map((p,i)=>`<article class="pt"><header><h3>${esc(p.v)}</h3><p>${esc(L(p.d))}</p>${i?'':`<p><b>${L('เวอร์ชันปัจจุบัน')}</b></p>`}</header><div><h3>${esc(L(p.t))}</h3><ul>${p.n.map(([k,t])=>`<li><b style="background:${PC[k]}">${L(k)}</b><span>${esc(L(t))}</span></li>`).join('')}</ul></div></article>`).join('');
// ---------- เด็ค ----------
const copy=o=>JSON.parse(JSON.stringify(o));
let decks=store.get('decks',null);
const cleanDeck=d=>{const o={id:String(d.id||'d'+Date.now()),name:String(d.name||L('เด็คใหม่')).slice(0,40),main:{},special:{}};for(const z of['main','special'])for(const id0 in d[z]||{}){const id=GONE[id0]||id0,c=CARDS[id],n=Math.floor(+d[z][id0]);if(c&&n>0&&(c.k==='s')===(z==='special'))o[z][id]=Math.min((o[z][id]||0)+n,5)}return o};
if(!Array.isArray(decks)||!decks.length)decks=copy(STARTERS);decks=decks.map(cleanDeck);
let bans=cleanBans(store.get('bans',BANS));
if(JSON.stringify(Object.entries(bans).sort())==='[["dog",1],["hijack",0],["lego",2],["pocket",1]]')bans=cleanBans(BANS); // รายการตั้งต้นรุ่นก่อน
// เด็คตัวอย่างรุ่นก่อนที่ยังไม่ถูกแก้ เปลี่ยนเป็นรุ่นที่ใช้ใน Standard ได้ เด็คที่ผู้เล่นแก้เองไม่แตะ
if(store.get('deckV',1)<2){const key=o=>JSON.stringify([o.main,o.special].map(z=>Object.entries(z).sort())),old={starter1:STARTERS[2],starter2:{main:{gator:5,rabbit:5,micro:5,cutest2:3,albert:3,hr:2,priest2:3,maid2:1,ant:3,unarmed:1,rock:3,lego:3,hijack:2,buylow:1},special:{dog:2,eye:1}}};
 decks=decks.map(d=>Object.hasOwn(old,d.id)&&key(d)===key(old[d.id])?cleanDeck(STARTERS.find(s=>s.id===d.id)):d);if(!decks.some(d=>d.id==='starter3'))decks.push(cleanDeck(STARTERS[2]));store.set('decks',decks);store.set('deckV',2)}
if(store.get('deckV',1)<3){if(!decks.some(d=>d.id==='starter4'))decks.push(cleanDeck(STARTERS[3]));store.set('decks',decks);store.set('deckV',3)}
const ed={id:store.get('deck',decks[0].id),q:'',k:'',el:'',cost:'',mode:'normal',fmt:store.get('match',{}).fmt==='ultimate'?'ultimate':'standard',undo:[],tab:'lib'};
const deck=()=>decks.find(d=>d.id===ed.id)||(ed.id=decks[0].id,decks[0]);
const saveDecks=()=>{store.set('decks',decks);store.set('deck',ed.id)};
const zoneOf=d=>d.k==='s'?'special':'main',copies=(D,d)=>[...Object.entries(D.main),...Object.entries(D.special)].reduce((s,[id,n])=>s+(CARDS[id].base===d.base?n:0),0);
const lm=d=>limitOf(d,ed.fmt,bans);
const snap=()=>{const c=copy(decks);c.sel=ed.id;ed.undo.push(c);if(ed.undo.length>50)ed.undo.shift()};
function addCard(id,n){const D=deck(),d=CARDS[id],z=D[zoneOf(d)];const lim=lm(d);if(n>0&&copies(D,d)>=lim)return toast(lim?`${d.n} ${L('ใส่ได้ไม่เกิน')} ${N(lim)}`:`${d.n} ${L('ถูกแบนในรูปแบบ Standard')}`);if(n<0&&!z[id])return;snap();z[id]=(z[id]||0)+n;if(!z[id])delete z[id];saveDecks();paintDeck()}
const KIND={m:'Monster',s:'Special',g:'Magic',e:'Equip',t:'Trap'},KC={m:'#b56a06',s:'#a90000',g:'#0c9a66',e:'#0c9a66',t:'#7a2a9c'};
const opts=(o,v)=>o.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${esc(t)}</option>`).join('');
function drawDecks(){$('#decks').innerHTML=`<header class="bar"><button class="btn sm" data-go="menu">${L('กลับ')}</button><h2>Deck Edit</h2><select id="dSel" aria-label="${L('เลือกเด็ค')}"></select><button class="btn sm" data-go="bans">Ban list</button><button class="btn sm" id="dNew">${L('สร้างเด็ค')}</button><button class="btn sm go" id="dDel">Remove Deck</button><div class="sp"></div><button class="btn sm" id="dUndo">${L('เลิกทำ')}</button><div class="tabs"><button class="btn sm" data-tab="lib">${L('คลังการ์ด')}</button><button class="btn sm" data-tab="mine">${L('เด็คนี้')}</button></div></header>
<div class="ed" data-tab="${ed.tab}"><section class="col"><div class="filt"><input type="search" id="fQ" placeholder="${L('ค้นหาจากชื่อ เผ่า หรือความสามารถ')}" aria-label="${L('ค้นหาการ์ด')}" value="${esc(ed.q)}"><select id="fK" aria-label="${L('ประเภท')}">${opts([['',L('ทุกแบบ')],...Object.entries(KIND)],ed.k)}</select><select id="fEl" aria-label="${L('ธาตุ')}">${opts([['',L('ทุกธาตุ')],...['Dark','Light','Fire','Water','Wind','Earth'].map(x=>[x,x])],ed.el)}</select><select id="fC" aria-label="${L('คอสต์')}">${opts([['',L('ทุกคอสต์')],['0',L('ไม่มีคอสต์')],['1','1 Blood'],['2','2 Blood'],['3','3 Blood'],['4','4 Blood'],['5','5 Blood'],['6','6 Blood'],['b','Bones']],ed.cost)}</select></div><div class="lib" id="lib"></div></section>
<section class="mine"><div class="hd"><input type="text" id="dName" maxlength="40" aria-label="${L('ชื่อเด็ค')}"><div class="seg tight">${Object.entries(FORMATS).map(([k,t])=>`<label><input type="radio" name="edf" value="${k}"${ed.fmt===k?' checked':''}><span>${t}</span></label>`).join('')}</div><div class="seg tight">${Object.entries(MODES).map(([k,m])=>`<label><input type="radio" name="edm" value="${k}"${ed.mode===k?' checked':''}><span>${m.name}</span></label>`).join('')}</div><div id="dErr"></div></div><div class="ls" id="ls"></div><div class="ft"><button class="btn sm" id="dDup">${L('ทำสำเนา')}</button><button class="btn sm" id="dCode">${L('คัดลอกโค้ด')}</button><button class="btn sm" id="dImp">${L('นำเข้าโค้ด')}</button></div></section></div>`;
 const f=(id,k)=>$(id).oninput=e=>{ed[k]=e.target.value;paintLib()};f('#fQ','q');f('#fK','k');f('#fEl','el');f('#fC','cost');
 $('#dSel').onchange=e=>{ed.id=e.target.value;saveDecks();paintDeck()};$('#dName').onchange=e=>{snap();deck().name=e.target.value.trim()||L('เด็คใหม่');saveDecks();paintDeck()};
 const mk=d=>{snap();d.id='d'+Date.now();decks.push(d);ed.id=d.id;saveDecks();paintDeck()};
 $('#dNew').onclick=()=>mk({name:L('เด็คใหม่'),main:{},special:{}});$('#dDup').onclick=()=>{const d=copy(deck());d.name=(d.name+' 2').slice(0,40);mk(d)};
 $('#dDel').onclick=()=>confirmBox(`${L('ลบเด็ค')} "${esc(deck().name)}"?`,()=>{snap();const i=decks.indexOf(deck());decks.splice(i,1);if(!decks.length)decks=copy(STARTERS);ed.id=decks[Math.min(i,decks.length-1)].id;saveDecks();paintDeck();toast(L('ลบเด็คแล้ว กด "เลิกทำ" เพื่อเอากลับมา'))},L('ลบเด็ค'));
 $('#dUndo').onclick=()=>{if(ed.undo.length){decks=ed.undo.pop();if(decks.some(d=>d.id===decks.sel))ed.id=decks.sel;saveDecks();paintDeck()}};
 $('#dCode').onclick=()=>{const D=deck(),t=JSON.stringify({name:D.name,main:D.main,special:D.special});const show=()=>modal(`<h2>${L('โค้ดเด็ค')}</h2><textarea rows="6" readonly aria-label="${L('โค้ดเด็ค')}">${esc(t)}</textarea><div class="acts"><button class="btn" data-x>${L('ปิด')}</button></div>`,{cls:'sm',onClose:shut,bind:m=>{m.querySelector('[data-x]').onclick=shut;m.querySelector('textarea').select()}});try{navigator.clipboard.writeText(t).then(()=>toast(L('คัดลอกโค้ดเด็คแล้ว')),show)}catch{show()}};
 $('#dImp').onclick=()=>modal(`<h2>${L('นำเข้าเด็ค')}</h2><textarea id="imp" rows="6" placeholder="${L('วางโค้ดเด็คที่คัดลอกมา')}" aria-label="${L('โค้ดเด็ค')}"></textarea><p class="err" id="impE"></p><div class="acts"><button class="btn" data-x>${L('ยกเลิก')}</button><button class="btn go" data-y>${L('นำเข้า')}</button></div>`,{cls:'sm',onClose:shut,bind:m=>{m.querySelector('[data-x]').onclick=shut;m.querySelector('[data-y]').onclick=()=>{try{const d=cleanDeck(JSON.parse($('#imp').value));if(!sum(d.main)&&!sum(d.special))throw 0;shut();mk(d)}catch{$('#impE').textContent=L('อ่านโค้ดนี้ไม่ได้ ลองคัดลอกมาใหม่อีกครั้ง')}}}});
 $$('[name=edf]').forEach(x=>x.onchange=()=>{ed.fmt=x.value;paintDeck()});$$('[name=edm]').forEach(x=>x.onchange=()=>{ed.mode=x.value;paintDeck()});$$('[data-tab].btn').forEach(x=>x.onclick=()=>{ed.tab=x.dataset.tab;$('.ed').dataset.tab=ed.tab});
 paintLib();paintDeck()}
function paintLib(){const q=ed.q.trim().toLowerCase(),list=Object.values(CARDS).filter(d=>(!ed.k||d.k===ed.k)&&(!ed.el||d.el===ed.el)&&(!q||(d.n+d.ty+d.th+DESC(d)).toLowerCase().includes(q))&&(!ed.cost||(ed.cost==='b'?d.bones:ed.cost==='0'?isFree(d):d.blood==ed.cost)));
 $('#lib').innerHTML=list.map(d=>`<div class="lc" data-id="${d.id}"><button data-z="${d.id}" aria-label="${L('ดู')} ${esc(d.n)}"><img src="${full(d.id)}" alt="${esc(d.n)}" loading="lazy"><em hidden></em></button><div class="step"><button data-m="${d.id}" aria-label="${L('เอา {0} ออก',esc(d.n))}">−</button><span></span><button data-a="${d.id}" aria-label="${L('เพิ่ม')} ${esc(d.n)}">+</button></div></div>`).join('')||`<p>${L('ไม่พบการ์ดที่ตรงกับตัวกรอง')}</p>`;paintCounts()}
function paintCounts(){const D=deck();$$('#lib .lc').forEach(el=>{const d=CARDS[el.dataset.id],n=D[zoneOf(d)][d.id]||0,t=copies(D,d),mx=lm(d),cut=mx<maxCopies(d),em=el.querySelector('em');em.hidden=!cut;em.textContent=mx?`${L('จำกัด')} ${mx}`:L('ถูกแบน');el.querySelector('span').innerHTML=`${t} / ${mx}${artsOf(d).length>1?`<small>${L('ภาพนี้')} ${n}</small>`:''}`;el.querySelector('[data-m]').disabled=!n;el.querySelector('[data-a]').disabled=t>=mx;el.querySelector('.step').classList.toggle('full',t>=mx);el.classList.toggle('out',!t)})}
function paintDeck(){const D=deck(),m=MODES[ed.mode],e=deckErrors(D,ed.mode,ed.fmt,bans);$('#dSel').innerHTML=opts(decks.map(d=>[d.id,d.name]),D.id);$('#dName').value=D.name;$('#dUndo').disabled=!ed.undo.length;
 $('#dErr').innerHTML=e.length?`<p class="err">${e.map(esc).join('<br>')}</p>`:`<p class="ok">${L('พร้อมเล่น')} ${FORMATS[ed.fmt]}, ${m.name}</p>`;
 const ord='mgets',list=z=>Object.keys(D[z]).sort((a,b)=>ord.indexOf(CARDS[a].k)-ord.indexOf(CARDS[b].k)||(CARDS[a].blood||0)-(CARDS[b].blood||0)).map(id=>{const d=CARDS[id];return`<div class="row" style="--c:${KC[d.k]}"><img class="th" src="${img(id)}" alt=""><b>${esc(d.n)}${artsOf(d).length>1?`<small>${L('ภาพแบบที่')} ${artsOf(d).indexOf(id)+1} · ${L('รวม')} ${copies(D,d)} / ${lm(d)}</small>`:''}</b><span>x${D[z][id]}</span><button data-m="${id}" aria-label="${L('เอา {0} ออก',esc(d.n))}">−</button><button data-a="${id}" aria-label="${L('เพิ่ม')} ${esc(d.n)}"${copies(D,d)>=lm(d)?' disabled':''}>+</button></div>`}).join('');
 $('#ls').innerHTML=`<h3><span>Deck</span><span>${sum(D.main)} ${L('ใบ (ต้องมี')} ${m.min} ${L('ถึง')} ${m.max})</span></h3>${list('main')||`<p>${L('กด + ใต้การ์ดเพื่อเพิ่มลงเด็ค')}</p>`}<h3><span>Special Deck</span><span>${sum(D.special)} ${L('ใบ (ไม่เกิน')} ${m.smax})</span></h3>${list('special')||`<p>${L('ใช้ใส่การ์ดกรอบแดง จะไม่ใส่เลยก็เล่นได้')}</p>`}`;paintCounts()}
$('#decks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)addCard(b.dataset.a,1);else if(b.dataset.m)addCard(b.dataset.m,-1);else if(b.dataset.z)zoom(CARDS[b.dataset.z])});
// ---------- ban list ----------
let banOrder=[];
function drawBans(){const r=d=>bans[d.id]??9;banOrder=Object.values(CARDS).filter(d=>!d.alt).sort((a,b)=>r(a)-r(b));
 $('#bans').innerHTML=`<header class="bar"><button class="btn sm" data-go="${banBack}">${L('กลับ')}</button><h2>Ban list</h2><div class="sp"></div><button class="btn sm" id="bDef">${L('กลับไปใช้ค่าเริ่มต้น')}</button></header><div class="bn"><p id="bSum"></p><p>${L('Ban list มีผลเฉพาะ Standard ส่วน Ultimate ใช้การ์ดได้ทุกใบ รายการที่แก้ไขจะบันทึกไว้ในเบราว์เซอร์นี้ แมตช์ออนไลน์จะใช้รายการของเจ้าของห้อง')}</p></div><div class="lib">${banOrder.map(d=>`<div class="lc" data-b="${d.id}"><button data-z="${d.id}" aria-label="${L('ดู')} ${esc(d.n)}"><img src="${full(d.id)}" alt="${esc(d.n)}" loading="lazy"><em hidden></em></button><div class="step"><button data-d="-1" aria-label="${L('ลดจำนวนสูงสุดของ')} ${esc(d.n)}">−</button><span></span><button data-d="1" aria-label="${L('เพิ่มจำนวนสูงสุดของ')} ${esc(d.n)}">+</button></div></div>`).join('')}</div>`;
 $('#bDef').onclick=()=>confirmBox(L('กลับไปใช้ ban list เริ่มต้นหรือไม่?'),()=>{bans=cleanBans(BANS);store.set('bans',null);drawBans()},L('กลับไปใช้ค่าเริ่มต้น'));paintBans()}
function paintBans(){$$('[data-b]').forEach(el=>{const d=CARDS[el.dataset.b],mx=maxCopies(d),n=limitOf(d,'standard',bans),em=el.querySelector('em'),[a,b]=el.querySelectorAll('[data-d]');em.hidden=n===mx;em.textContent=n?`${L('จำกัด')} ${n}`:L('ถูกแบน');el.querySelector('span').textContent=n===mx?`${N(mx)}`:n?`${N(n)}`:L('ถูกแบน');a.disabled=!n;b.disabled=n===mx;el.classList.toggle('out',!n)});
 const g=n=>Object.keys(bans).filter(b=>n?bans[b]>0:!bans[b]).map(b=>CARDS[b].n+(n?` (${bans[b]})`:''));$('#bSum').innerHTML=`<b>${L('ถูกแบน')}:</b> ${g(0).map(esc).join(', ')||L('ไม่มี')}<br><b>${L('จำกัดจำนวน')}:</b> ${g(1).map(esc).join(', ')||L('ไม่มี')}`}
$('#bans').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)return zoom(CARDS[b.dataset.z]);if(b.dataset.d){const d=CARDS[b.closest('[data-b]').dataset.b],n=Math.max(0,Math.min(maxCopies(d),limitOf(d,'standard',bans)+ +b.dataset.d));if(n===maxCopies(d))delete bans[d.id];else bans[d.id]=n;store.set('bans',bans);paintBans()}});
// ---------- ตั้งค่าแมตช์ ----------
const M=Object.assign({mode:'normal',fmt:'standard',hp:18,foe:'bot',d0:ed.id,d1:'starter2',name:'',rules:{}},store.get('match',{}));M.rules=cleanRules(M.rules);M.name=String(M.name||'').slice(0,16);let joinCode='';
function drawSetup(){const all=()=>decks;if(!MODES[M.mode])M.mode='normal';if(!FORMATS[M.fmt])M.fmt='standard';const m=MODES[M.mode];if(!m.hps.includes(M.hp))M.hp=m.hps.at(-1);for(const k of['d0','d1'])if(!all().some(d=>d.id===M[k]))M[k]=((k==='d1'&&all().find(d=>d.id!==M.d0))||all()[0]).id;
 const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<label><input type="radio" name="${k}" value="${v}"${String(M[k])===String(v)?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
 const find=id=>all().find(d=>d.id===id),err=k=>deckErrors(find(M[k]),M.mode,M.fmt,bans).join(', '),e0=err('d0'),net=M.foe==='net',e1=net?'':err('d1'),ds=all().map(d=>[d.id,d.name]);
 const rules=`<fieldset><legend>${L('กติกาเพิ่มเติม')}</legend><div class="two">${Object.entries(RULES).map(([k,r])=>`<label class="rl" for="r_${k}"><span>${L(r.t)}</span><select id="r_${k}" name="r_${k}">${opts(Object.entries(r.opts).map(([a,b])=>[a,L(b)]),M.rules[k])}</select></label>`).join('')}</div></fieldset>`;
 const cfg=`<fieldset><legend>${L('รูปแบบการ์ดที่ใช้ได้')}</legend>${seg('fmt',[['standard',`Standard<small>${L('ใช้ ban list')}</small>`],['ultimate',`Ultimate<small>${L('ใช้การ์ดได้ทุกใบ')}</small>`]])}${M.fmt==='standard'?`<button class="lnk" type="button" data-go="bans">${L('ดูหรือแก้ไข ban list')}</button>`:''}</fieldset><fieldset><legend>${L('รูปแบบแมตช์')}</legend>${seg('mode',Object.entries(MODES).map(([k,x])=>[k,x.name]))}</fieldset><fieldset><legend>${L('HP เริ่มต้น')}</legend>${seg('hp',m.hps.map(x=>[x,x]))}</fieldset>`;
 const pick=(k,t,e)=>`<label><span class="lbl">${t}</span><select name="${k}" id="${k}">${opts(ds,M[k])}</select><span class="err">${esc(e)}</span></label>`;
 $('#setup h2').textContent=net?L('เล่นออนไลน์'):M.foe==='two'?L('2 คน เครื่องเดียวกัน'):L('เล่นกับบอท');
 if(net&&!['find','make'].includes(M.tab))M.tab='find';if(M.pub!=='private')M.pub='public';
 const other=M.foe==='two'?['bot',L('เปลี่ยนไปเล่นกับบอท')]:['two',L('เล่น 2 คนในเครื่องเดียวกัน')];
 const who=`<div class="two"><label><span class="lbl">${L('ชื่อของคุณ')}</span><input type="text" id="nName" maxlength="16" placeholder="${L('ผู้เล่น')}" value="${esc(M.name)}"></label>${pick('d0',L('เด็คของคุณ'),M.tab==='make'?e0:'')}</div>`;
 $('#setupForm').innerHTML=net?seg('tab',[['find',L('หาห้อง')],['make',L('สร้างห้อง')]])+who+(M.tab==='find'
 ?`<section class="nbox"><div class="hd2"><h3>${L('ห้อง Public')}</h3><button class="btn sm" type="button" id="pubRe">${L('ค้นหาอีกครั้ง')}</button></div><ul id="pubList" class="pub" aria-live="polite"></ul></section>
 <section class="nbox"><h3>${L('เข้าห้อง Private ด้วยรหัส')}</h3><div class="join"><input type="text" id="nCode" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="${L('รหัสห้อง 5 ตัวอักษร')}" aria-label="${L('รหัสห้อง')}" value="${esc(joinCode)}"><button class="btn go" type="button" id="nJoin">${L('เข้าห้อง')}</button></div></section>`
 :`<fieldset><legend>${L('ใครเข้าห้องได้บ้าง')}</legend>${seg('pub',[['public',`Public<small>${L('ทุกคนค้นหาเจอและเข้าได้')}</small>`],['private',`Private<small>${L('เฉพาะคนที่มีรหัส')}</small>`]])}</fieldset>${cfg}${rules}<button class="btn big" type="submit"${e0?' disabled':''}>${L('สร้างห้อง')}</button>`)+netHint()
 :`${cfg}<div class="two">${pick('d0',M.foe==='bot'?L('เด็คของคุณ'):L('เด็คผู้เล่น 1'),e0)}${pick('d1',M.foe==='bot'?L('เด็คของบอท'):L('เด็คผู้เล่น 2'),e1)}</div>${rules}
 <button class="btn big" type="submit"${e0||e1?' disabled':''}>${L('เริ่มแมตช์')}</button><button class="lnk" type="button" data-foe="${other[0]}">${other[1]}</button>`;
 const save=()=>store.set('match',M);
 const f2=$('#setupForm [data-foe]');if(f2)f2.onclick=()=>{M.foe=f2.dataset.foe;drawSetup();$('#setup').scrollTop=0};
 myDeck=()=>find(M.d0);
 if(net)$('#nName').oninput=e=>{M.name=e.target.value.trim();save()};
 if(net&&M.tab==='find'){startFinder();$('#pubRe').onclick=()=>{stopFinder();startFinder()};$('#pubList').onclick=e=>{const b=e.target.closest('[data-join]');if(b)new NetMatch('guest',b.dataset.join,find(M.d0))}}else stopFinder();
 if(net&&M.tab==='find'){$('#nCode').oninput=e=>{joinCode=e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};$('#nCode').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#nJoin').click()}};
  $('#nJoin').onclick=()=>{if(joinCode.length!==5){toast(L('รหัสห้องต้องมี 5 ตัวอักษร'));return $('#nCode').focus()}new NetMatch('guest',joinCode,find(M.d0))}}
 $('#setupForm').onchange=e=>{const n=e.target.name,v=e.target.value;if(!n)return;if(n.startsWith('r_'))M.rules[n.slice(2)]=v;else M[n]=n==='hp'?+v:v;save();drawSetup();($(`input[name=${n}][value="${CSS.escape(v)}"]`)||$(`select[name=${n}]`))?.focus()};
 $('#setupForm').onsubmit=e=>{e.preventDefault();if(net){if(M.tab==='make'&&!e0)new NetMatch('host',newCode(),find(M.d0))}else start(find(M.d0),find(M.d1))}}
// ---------- หาห้อง Public ----------
let finder=null,pubs=[],pubState='',myDeck=null;
const cleanRoom=r=>{try{if(r.v!==NETV||!/^[A-Z0-9]{5}$/.test(r.code)||!MODES[r.mode]||!Object.hasOwn(FORMATS,r.fmt)||!MODES[r.mode].hps.includes(r.hp))return null;return{code:r.code,name:NAME(r.name),mode:r.mode,fmt:r.fmt,hp:r.hp,bans:cleanBans(r.bans),rules:cleanRules(r.rules)}}catch{return null}};
function startFinder(){if(!finder){pubs=[];pubState='wait';finder=findRooms(l=>{const m=new Map;for(const r of l.slice(0,40).map(cleanRoom))if(r)m.set(r.code,r);pubs=[...m.values()];paintRooms()},s=>{pubState=s;paintRooms()})}paintRooms()}
function stopFinder(){finder?.close();finder=null}
function paintRooms(){const el=$('#pubList');if(!el)return;const fu=document.activeElement?.dataset?.join,d=myDeck(),base=cleanRules();
 el.innerHTML=pubs.map(r=>{const e=deckErrors(d,r.mode,r.fmt,r.bans).join(', '),x=Object.keys(RULES).filter(k=>r.rules[k]!==base[k]).map(k=>`${L(RULES[k].t)}: ${L(RULES[k].opts[r.rules[k]])}`);
  return`<li><div><b>${esc(r.name)}</b><p>${FORMATS[r.fmt]} · ${MODES[r.mode].name} · HP ${r.hp}</p>${x.length?`<p>${x.map(esc).join(' · ')}</p>`:''}${e?`<p class="err">${L('เด็คนี้ใช้ในห้องนี้ไม่ได้')}: ${esc(e)}</p>`:''}</div><button class="btn go" type="button" data-join="${r.code}"${e?' disabled':''} aria-label="${L('เข้าห้อง')} ${esc(r.name)}">${L('เข้าห้อง')}</button></li>`}).join('')||`<li class="none">${pubState==='error'?L('ค้นหาห้องไม่ได้ในขณะนี้ ตรวจสอบอินเทอร์เน็ตแล้วกด "ค้นหาอีกครั้ง"'):pubState==='wait'?L('กำลังค้นหาห้อง'):L('ยังไม่มีห้อง Public ลองสร้างห้องแล้วรอคนอื่นเข้ามา')}</li>`;
 if(fu)el.querySelector(`[data-join="${fu}"]`)?.focus()}
// ---------- เกม ----------
const ZN={mon:['Monsters Zone','#ab6200'],trap:['Traps Zone','#56177f'],mag:['Equip and Magic Zone','#0c9a66']};
const PL=[['deck','Deck','#ab6200'],['special','Special\nDeck','#a90000'],['gy','Grave\nyard','#7341c5'],['void','Void','#9a2fa8'],['bones','Bones','#d3aea3'],['removed','Remove','#5b5955']];
function start(a,b){shut();const two=M.foe==='two';const names=two?[L('ผู้เล่น 1'),L('ผู้เล่น 2')]:[L('คุณ'),L('บอท')];
 Object.assign(S,{two,tut:null,view:0,req:null,act:null,atk:null,acts:[],last:new Map,shown:0,names});
 S.net=null;const bot={ask:async(g,p,r)=>{await sleep(350);return Bot.ask(g,p,r)},act:async(g,p)=>{await sleep(420);return Bot.act(g,p)}};
 const hooks={ev:(t,d)=>onEv(g,t,d)};const g=new Game({decks:[a,b],hp:M.hp,cap:MODES[M.mode].cap,rules:M.rules,agents:[Human,two?Human:bot],names,hooks});S.g=g;if(two)S.view=g.cur;
 $('#pv').innerHTML=`<img src="${full('back')}" alt="">`;go('game');render();g.play().catch(e=>{console.error(e);toast(L('เกมหยุดเพราะเกิดข้อผิดพลาด กรุณาเริ่มแมตช์ใหม่'))})}
async function turnTo(p){if(!S.two||S.view===p)return;hidePop();await new Promise(r=>modal(`<h2>${L('ส่งเครื่องให้')}${S.names[p]}</h2><p>${L('การ์ดบนมือจะแสดงเมื่อกด "พร้อม"')}</p><div class="acts"><button class="btn go">${L('พร้อม')}</button></div>`,{cls:'sm',bind:m=>m.querySelector('button').onclick=()=>{shut();r()}}));S.view=p;S.last=new Map;render()}
const Human={
 async act(g,p){await turnTo(p);return new Promise(r=>{S.acts=g.actions(p);S.act=a=>{if(a.run)a.i=S.acts.findIndex(x=>x.run===a.run);S.act=null;S.acts=[];S.atk=null;hidePop();r(a)};render()})},
 async ask(g,p,r){await turnTo(p);
  if(r.respond)return new Promise(res=>{modal(`<h2>${esc(r.title)}</h2><div class="duel"><img src="${full(r.attacker.id)}" alt="${esc(r.attacker.d.n)}"><span>${L('โจมตี|log')}</span>${r.target?`<img src="${full(r.target.id)}" alt="${esc(r.target.d.n)}">`:`<span>${S.names[p]} HP ${g.P[p].hp}</span>`}</div><div class="resp">${r.opts.map((o,i)=>`<button class="btn${i===r.opts.length-1?'':' go'}" data-i="${i}">${esc(o)}</button>`).join('')}</div>`,{cls:'sm',bind:m=>m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{shut();res(+b.dataset.i)})})});
  if(r.opts)return new Promise(res=>{S.req={r,pick:i=>{S.req=null;res(i)}};render()});
  return new Promise(res=>{const done=v=>{S.req=null;if(!$('#modal').hidden)shut();render();res(v)};S.req={r,sel:[],done,open:true};
   const here=r.cards.every(c=>['mon','trap','mag'].includes(c.zone))||(!r.can&&r.cards.every(c=>c.zone==='hand'&&c.owner===S.view));S.req.here=here;render();if(!here)pickModal()})}};
const ready=q=>q.sel.length>=q.r.min&&(!q.r.valid||q.r.valid(q.sel))&&q.sel.length;
function togglePick(c){const q=S.req,r=q.r;if(r.can&&!r.can(c)||!r.cards.includes(c))return;const i=q.sel.indexOf(c);if(i>=0)q.sel.splice(i,1);else{if(q.sel.length>=r.max){if(r.max===1)q.sel=[];else return}q.sel.push(c)}
 if(q.here){if(r.max===1&&q.sel.length&&!r.ok)return q.done(q.sel);render()}else pickModal()}
const skipBtn=r=>r.cancel?`<button class="btn sm" data-skip>${L('ยกเลิก')}</button>`:r.min===0?`<button class="btn sm" data-skip>${L('ไม่ใช้')}</button>`:'';
function pickModal(){const q=S.req,r=q.r,sc=$('#modal .box')?.scrollTop||0;modal(`<h2>${esc(r.title)}</h2><div class="grid">${r.cards.map((c,i)=>`<button class="card${q.sel.includes(c)?' sel':''}${r.can&&!r.can(c)?' no':''}" data-i="${i}" aria-label="${r.blind?L('การ์ดที่คว่ำอยู่'):esc(c.d.n)}"><img src="${full(r.blind?'back':c.id)}" alt=""></button>`).join('')}</div><div class="acts"><span class="sp">${r.note?esc(r.note(q.sel)):''}</span>${skipBtn(r)}<button class="btn go" data-ok${ready(q)?'':' disabled'}>${r.ok||L('เลือก')}</button></div>`,{bind:m=>{m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>togglePick(r.cards[b.dataset.i]));m.querySelector('[data-ok]').onclick=()=>q.done(q.sel);const s=m.querySelector('[data-skip]');if(s)s.onclick=()=>q.done(r.cancel?null:[])}});$('#modal .box').scrollTop=sc}
// ---------- วาดกระดาน ----------
const hidden=c=>c.zone==='hand'?c.owner!==S.view:c.zone==='deck'||c.zone==='special'||c.zone==='trap'&&!c.up&&c.ctrl!==S.view;
function cardEl(c){const g=S.g,h=hidden(c),q=S.req,cl=['card'];
 if(q&&q.sel&&q.here){if(q.r.cards.includes(c))cl.push(q.sel.includes(c)?'sel':'tgt')}else if(S.atk){if(S.atk.attack.includes(c))cl.push('tgt');if(S.atk.card===c)cl.push('sel')}else if(S.acts.some(a=>a.card===c))cl.push('can');
 if(c.zone==='mon'&&c.attacks&&c.ctrl===g.cur&&g.phase===3&&!S.acts.some(a=>a.card===c)||c.zone==='trap'&&!c.up&&!h)cl.push('done');
 const a=g.atk(c),p=g.prot(c),x=(v,b)=>v>b?'up':v<b?'dn':'';
 return`<button class="${cl.join(' ')}" data-uid="${c.uid}" aria-label="${h?L('การ์ดที่คว่ำอยู่'):esc(c.d.n)+(c.zone==='mon'?` PROT ${p} ATK ${a}`:'')}"><img src="${img(h?'back':c.id)}" alt="" decoding="sync">${c.zone==='mon'?`<span class="st"><b class="${x(p,c.d.p)}"><i class="ic ip"></i>${p}</b><b class="${x(a,c.d.a)}"><i class="ic ia"></i>${a}</b></span>${g.equips(c)?'<i class="eq"></i>':''}`:''}${g.immune(c)?`<i class="im" title="${L('ไม่ได้รับผลจากการ์ดอื่นในเทิร์นนี้')}"></i>`:''}</button>`}
function halfHTML(p){const g=S.g,P=g.P[p],foe=p!==S.view;
 const trk=(k,t,c,ic,max)=>`<div class="trk" style="--c:${c};--t:url(img/_${ic}.webp)"><b>${t}</b><div class="dots">${Array.from({length:18},(_,i)=>`<i class="${i<P[k]?'on':i>=max?'off':''}"></i>`).join('')}</div></div>`;
 const pile=([z,t,c])=>{const a=P[z],top=a.at(-1),has=S.acts.some(x=>x.card.zone===z&&x.card.owner===p)||S.req?.r.draw&&p===S.view&&(z==='deck'||z==='special')&&a.length;return`<button class="pile${has?' can':''}" style="--c:${c}" data-pile="${p}-${z}" aria-label="${t.replace('\n',' ')} ${N(a.length)}">${t}${top?`<img src="${img(z==='deck'||z==='special'?'back':top.id)}" alt="">`:''}${a.length?`<span class="cnt">${a.length}</span>`:''}</button>`};
 const lane=(z,i)=>`<div class="lane">${P[z].map((c,j)=>`<div class="slot" style="--c:${ZN[z][1]}" data-slot="${p}-${z}-${j}">${c?cardEl(c):''}</div>`).join('')}<div class="zl">${P[z].every(c=>!c)||1?ZN[z][0]:''}</div></div><span></span>${pile(PL[i*2])}${pile(PL[i*2+1])}`;
 return`<div class="half${foe?' foe':''}"><div class="wood"><div class="felt track" style="height:100%">${trk('hp','Hits Point','#4d0b07','HP',g.cap)}${trk('ct','Counter Point','#5c4700','CTPoint',18)}${trk('mana','Mana','#04405f','MP',18)}</div></div><div class="wood"><div class="felt zones">${lane('trap',0)}${lane('mon',1)}${lane('mag',2)}</div></div></div>`}
const byUid=u=>{for(const P of S.g.P)for(const z of['mon','trap','mag','hand','gy','bones','void','removed'])for(const c of P[z])if(c&&c.uid===u)return c};
const rectOf=c=>{const e=document.querySelector(`#game [data-uid="${c.uid}"]`)||document.querySelector(`[data-pile="${c.owner}-${c.zone}"]`)||(c.zone==='hand'?$('#whoO .bk'):null);return e?e.getBoundingClientRect():null};
function render(){const g=S.g;if(!g||$('#game').hidden)return;const v=S.view,o=1-v,me=g.P[v],foe=g.P[o],fu=document.activeElement?.dataset?.uid,mine=!!S.act;
 const who=(p,q)=>`<span>${S.names[p]}</span><i>${ic('HP')}${q.hp}/${g.cap}</i><i>${ic('CTPoint')}${q.ct}</i><i>${ic('MP')}${q.mana}</i><i>${ic('Bones')}${g.boneTotal(p)}</i><i>${L('มือ')} ${q.hand.length}</i>${g.rules.comeback==='on'?`<i>${L('ดาเมจ')} ${q.dmg%5}/5</i>`:''}`;
 $('#whoO').innerHTML=who(o,foe)+`<span class="bk">${foe.hand.slice(0,12).map(()=>`<img src="${img('back')}" alt="">`).join('')}</span>`;$('#whoM').innerHTML=who(v,me);
 $('#board').innerHTML=halfHTML(o)+halfHTML(v);$('#hand').innerHTML=me.hand.map(cardEl).join('');
 $('#phases').className=g.cur===v?'':'foe';$('#phases').innerHTML=PHASES.map((n,i)=>`<li class="${i===g.phase&&g.turnNo?'on':''}"${i===g.phase?' aria-current="step"':''}>${n}</li>`).join('');
 const nx=g.phase===2?(g.noFirst()?'Setup':'Battle'):g.phase===3?'Setup':L('จบเทิร์น');$('#next').textContent=mine?L('ไป ')+nx:g.cur===v?L('กำลังเล่น'):L('เทิร์นของคู่ต่อสู้');if(nx===L('จบเทิร์น')&&mine)$('#next').textContent=nx;$('#next').disabled=!mine;$('#endTurn').disabled=!mine||g.phase===4;
 const q=S.req;let pr='';if(q?.r.opts)pr=`<span>${esc(q.r.title)}</span>${q.r.opts.map((t,i)=>`<button class="btn sm" data-opt="${i}"${q.r.sw?` style="background:${q.r.sw[i]};color:#fff"`:''}>${esc(t)}</button>`).join('')}`;else if(q?.here)pr=`<span>${esc(q.r.title)}${q.r.note?' '+esc(q.r.note(q.sel)):''}</span>${q.r.max>1||q.r.ok?`<button class="btn sm go" data-ok${ready(q)?'':' disabled'}>${q.r.ok||L('เลือก')}</button>`:''}${skipBtn(q.r)}`;else if(S.atk)pr=`<span>${L('เลือกเป้าหมายให้')} ${esc(S.atk.card.d.n)}</span><button class="btn sm" data-cancel>${L('ยกเลิก')}</button>`;if(!pr&&S.net)pr=S.net.notice();$('#prompt').innerHTML=pr;
 paintLog();if(fu)document.querySelector(`#game [data-uid="${fu}"]`)?.focus({preventScroll:true});if(S.tut){if(!S.tut.free){$('#next').disabled=!mine||S.tut.key!=='next';$('#endTurn').disabled=!mine||S.tut.key!=='end'}coach.mark()}
 // การ์ดบินระหว่างโซน
 const now=new Map;for(const P of g.P)for(const z of['deck','special','hand','gy','bones','void','removed','mon','trap','mag'])for(const c of P[z])if(c)now.set(c.uid,{k:c.zone+c.ctrl,c});
 let n=0;for(const [u,x] of now){const r=x.c.zone==='deck'&&S.last.get(u)?.k===x.k?S.last.get(u).r:rectOf(x.c);x.r=r;const l=S.last.get(u);if(l&&l.k!==x.k&&l.r&&r&&n<14){n++;fly(hidden(x.c)?'back':x.c.id,l.r,r,x.c.uid)}}S.last=now}
function fly(id,a,b,uid){if(still||!a.width)return;const e=document.createElement('img');e.src=img(id);e.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;border-radius:5px;object-fit:contain`;$('#fx').append(e);const t=document.querySelector(`#game [data-uid="${uid}"]`);if(t)t.style.opacity=0;
 const end=()=>{e.remove();if(t)t.style.opacity=''};e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:300/S.speed,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=end;setTimeout(end,500)}
const logLi=x=>`<li class="p${x.who} ${x.tn?'tn':''}">${esc(x.t)}</li>`;
function paintLog(){const lg=S.g.log,el=$('#log');if(S.shown>lg.length||!S.shown)el.innerHTML='',S.shown=0;if(lg.length>S.shown){el.insertAdjacentHTML('beforeend',lg.slice(S.shown).map(logLi).join(''));S.shown=lg.length;el.scrollTop=1e9}}
function preview(c){if(!c||hidden(c))return;const g=S.g,f=c.zone==='mon';$('#pv').innerHTML=`<img src="${full(c.id)}" alt="${esc(c.d.n)}">${f?`<p class="s">${L('PROT ตอนนี้')} ${g.prot(c)} / ATK ${g.atk(c)}${g.pierce(c)?' · Piercing':''}${c.tDouble?L(' · โจมตี 2 ครั้ง'):''}</p>`:''}${g.immune(c)?`<p class="s">${L('ไม่ได้รับผลจากการ์ดอื่นในเทิร์นนี้')}</p>`:''}<p>${DESC(c.d)}</p><button class="btn sm ghost" data-det="${c.id}">${L('รายละเอียดการ์ด')}</button>`}
// ---------- แอนิเมชันตามเหตุการณ์ ----------
function floatAt(r,t){if(!r)return;const e=document.createElement('div');e.className='ft2';e.textContent=t;e.style.left=r.left+r.width/2+'px';e.style.top=r.top+r.height/2+'px';$('#fx').append(e);if(!still)e.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1,offset:.2},{transform:'translateY(-30px)',opacity:0}],{duration:1000});setTimeout(()=>e.remove(),960)}
const cen=r=>[r.left+r.width/2,r.top+r.height/2];
async function onEv(g,t,d){if(S.g!==g)return g.over||(g.over=true),undefined;
 if(t==='destroy'||t==='sacrifice'){render();for(const c of d.cards){const e=document.querySelector(`#game [data-uid="${c.uid}"]`);if(e&&!still)e.animate([{filter:'none'},{filter:t==='destroy'?'brightness(3) saturate(0)':'sepia(1) saturate(9) hue-rotate(-50deg)',transform:'scale(1.12)'}],{duration:260/S.speed})}return sleep(260)}
 if(t==='fx'){render();floatAt(rectOf(d.card),d.text);return sleep(420)}
 if((t==='start'||t==='summon'||t==='draw')&&typeof Snipe!=='undefined'&&!still&&!Snipe.p&&[0,1].some(p=>['deck','hand','special','mon'].some(z=>(g.P[p][z]||[]).some(c=>c?.d?.base==='dog'))))Snipe.warm();
 if(t==='snipe'){render();if(!still&&typeof Snipe!=='undefined')await Snipe.run(rectOf(d.card),rectOf(d.target),S.speed||1);return}
 if(t==='draw'){render();return sleep(g.turnNo?260:110)}
 if(t==='declare'||t==='strike'){render();const a=document.querySelector(`#game [data-uid="${d.card.uid}"]`),b=d.target?document.querySelector(`#game [data-uid="${d.target.uid}"]`):$(d.o===S.view?'#whoM':'#whoO');if(!a||!b)return;const ra=a.getBoundingClientRect(),[x,y]=cen(ra),[u,w]=cen(b.getBoundingClientRect());
  if(t==='declare'){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','100%');s.setAttribute('height','100%');s.innerHTML=`<line x1="${x}" y1="${y}" x2="${u}" y2="${w}" stroke="#160a07" stroke-width="14" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${u}" y2="${w}" stroke="#ff4a35" stroke-width="7" stroke-linecap="round"/><circle cx="${u}" cy="${w}" r="13" fill="#ff4a35" stroke="#160a07" stroke-width="4"/>`;$('#fx').append(s);await sleep(650);s.remove()}
  else if(!still){const e=document.createElement('img');e.src=img(d.card.id);e.style.cssText=`left:${ra.left}px;top:${ra.top}px;width:${ra.width}px;border-radius:5px`;$('#fx').append(e);e.animate([{transform:'none'},{transform:`translate(${(u-x)*.85}px,${(w-y)*.85}px) scale(1.15)`,offset:.45},{transform:'none'}],{duration:380/S.speed,easing:'ease-in'});await sleep(360);e.remove()}return}
 if(t==='hurt'){render();floatAt($(d.p===S.view?'#whoM':'#whoO').getBoundingClientRect(),`HP -${d.n}`);if(!still)$('#board').animate([{translate:'0'},{translate:'-9px'},{translate:'8px'},{translate:'0'}],{duration:260});return sleep(500)}
 if(t==='cast'||t==='flip'){render();const e=document.createElement('img');e.src=full(d.card.id);e.alt='';e.style.cssText='left:50%;top:46%;height:min(56vh,460px);translate:-50% -50%;border-radius:12px;box-shadow:0 20px 60px #000';$('#fx').append(e);if(!still)e.animate([{transform:'scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:180});await sleep(850);e.remove();return}
 if(t==='dice'){const pip=n=>{const m={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];return`<div class="die">${Array.from({length:9},(_,i)=>`<i class="${m.includes(i)?'d':''}"></i>`).join('')}</div>`};const show=r=>modal(`<h2>${esc(d.t||'Test My Luck')}</h2><div class="dice">${r.map((n,i)=>`<div>${S.names[d.who??i]}${pip(n)}</div>`).join('')}</div>`,{cls:'sm'});if(!still)for(let i=0;i<7;i++){show(d.r.map(()=>1+Math.random()*6|0));await sleep(90)}show(d.r);await sleep(1300);shut();return}
 if(t==='turn'){render();const b=document.createElement('div');b.className='ft2';b.style.cssText='left:50%;top:45%;font-size:34px;padding:16px 30px';b.textContent=isMe(d.p)?L('เทิร์นของคุณ'):`${L('เทิร์นของ')} ${S.names[d.p]}`;$('#fx').append(b);await sleep(750);b.remove();return}
 if(t==='over'){S.act=null;S.req=null;S.acts=[];S.atk=null;hidePop();render();if(S.tut)return tutEnd();const two=S.two,net=S.net;modal(`<p class="win">${two?S.names[d.w]+L(' ชนะ'):isMe(d.w)?L('คุณชนะ'):L('คุณแพ้')}</p><p style="text-align:center">${net&&net.why?esc(net.why)+' · ':''}${g.why?esc(g.why)+' · ':''}${L('จบในเทิร์นที่')} ${g.turnNo} · HP ${g.P[0].hp} ${L('ต่อ')} ${g.P[1].hp}</p><div class="acts"><button class="btn" data-m>Main Menu</button><button class="btn go" data-r${net&&net.why?' disabled':''}>${L('เล่นอีกครั้ง')}</button></div>`,{cls:'sm',bind:m=>{m.querySelector('[data-m]').onclick=()=>{net&&net.leave();S.g=null;shut();go('menu')};m.querySelector('[data-r]').onclick=()=>{if(net)return net.rematch(m.querySelector('[data-r]'));S.g=null;shut();go('setup')}}});return}
 render();if(t==='phase')return sleep(d.i===5||d.i===1?160:60);if(t==='summon'||t==='set')return sleep(330);if(t==='move')return sleep(120)}
// ---------- Tutorial: แต่ละบทเป็นแมตช์ฝึกที่จัดการ์ดไว้ล่วงหน้า ผู้เล่นทำได้เฉพาะสิ่งที่ขั้นนั้นสอน ----------
// ขั้น: want/key = ต้องทำ (n ครั้ง), asks = คำถามที่ตามมา, resp = ตอบโต้หรือเลือกกองจั่ว, นอกนั้นเป็นคำอธิบาย
const uidEl=c=>c?`[data-uid="${c.uid}"]`:'',onF=(g,p,z,b)=>g.P[p][z].find(c=>c&&c.d.base===b);
const LESSONS=()=>{const hand=b=>g=>uidEl(onF(g,0,'hand',b)),mon=b=>g=>uidEl(onF(g,0,'mon',b)),use=(b,z)=>a=>a.card.d.base===b&&a.card.zone===z,is=b=>c=>c.d.base===b,ph=n=>()=>`#phases li:nth-child(${n})`,foe=b=>g=>uidEl(onF(g,1,'mon',b)),pile=z=>()=>`[data-pile="0-${z}"]`,trk=n=>()=>`#board .half:not(.foe) .trk:nth-child(${n})`,lane=n=>()=>`#board .half:not(.foe) .lane:nth-of-type(${n*1})`,dt=n=>()=>`#modal .dt div:nth-child(${n})`,hit=(b,t)=>a=>a.attack&&a.card.d.base===b&&a.attack.some(x=>x.d.base===t);return[
{id:'first',story:1,img:['rabbit','unarmed','notw'],t:'Basic Tutorial',d:L('เล่นแมตช์จริงตั้งแต่ต้นจนจบ เรียนรู้สนาม เฟส การอัญเชิญ การต่อสู้ และเงื่อนไขแพ้ชนะ'),
 end:L('ชนะเมื่อ HP ของคู่ต่อสู้เหลือ 0 แพ้เมื่อ HP ของเราเหลือ 0 หรือเมื่อเริ่ม Draw Phase โดยไม่มีการ์ดเหลือใน Deck'),
 hp:6,foeHp:2,hand:['rabbit','rabbit','rabbit','rabbit'],top:['unarmed','notw','unarmed'],foeHand:['micro','afgan'],fill:{micro:5,rabbit:5},names:[L('คุณ'),'Zero'],
 intro:[
  {t:L('ว่าไงเจ้ามนุษย์')},
  {t:L('แกดูจะเป็นหน้าใหม่สินะ')},
  {t:L('ก่อนอื่นเลยก็... ยินดีต้อนรับสู่เกมการ์ดของฉันนะเจ้ามนุษย์')},
  {t:L('เอาละ ฉันขออธิบายเกมการ์ดของฉันเลยแล้วกัน')},
  {t:L('เกมการ์ดของฉันได้แรงบันดาลใจมาจาก Yu-Gi-Oh! Master Duel, Cardfight!! Vanguard, Inscryption และ Legends of Runeterra')},
  {t:L('ถึงแม้แรงบันดาลใจหลักๆ จะมาจาก Yu-Gi-Oh! Master Duel และ Inscryption ก็ตามเถอะ')},
  {t:L('เป็นว่าเรามาเริ่มเล่นกันก่อนดีกว่า ฉันจะสอนแกเองเจ้ามนุษย์')},
  {t:L('ส่วนคู่ต่อสู้ของแกก็......')},
  {t:L('ไอ้ Zero มานี่ดิ!!!'),mad:1},
  {who:'zero',t:L('เรียกผมมามีอะไรเหรอครับคุณ Planis')},
  {t:L('ฉันอยากจะให้แกมาเป็นคู่ต่อสู้ให้กับเจ้ามนุษย์นี่หน่อยนะ')},
  {t:L('ก่อนเริ่ม ดูสนามก่อน ฝั่งล่างของแก ฝั่งบนของ Zero ช่องกลางนี้คือ Monsters Zone ลงมอนสเตอร์ได้ 5 ตัว'),el:lane(2)},
  {t:L('Traps Zone ใช้หมอบกับดัก ส่วนแถวล่างสุดใช้วาง Equip กับ Magic'),el:lane(1)},
  {t:L('Hits Point คือพลังชีวิต แกมี 6 ส่วน Zero มี 2 ใครเหลือ 0 ก่อนแพ้'),el:trk(1)},
  {t:L('Mana กับ Counter Point ใช้จ่ายค่า Skill และเวท Mana เพิ่มเองทุกเทิร์น'),el:trk(3)},
  {t:L('นี่ Deck ของแก ถ้าเริ่ม Draw Phase แล้วไม่มีการ์ดเหลือใน Deck แกก็แพ้เหมือนกัน'),el:pile('deck')},
  {t:L('Graveyard เก็บการ์ดที่ใช้แล้วหรือถูกทำลาย ข้างๆ กันคือ Bones, Void และ Remove'),el:pile('gy')},
  {t:L('ต่อไปเรื่องเฟส หนึ่งเทิร์นมี 6 เฟส เริ่มที่ Standby ทุกคนได้ 1 Mana'),el:ph(1)},
  {t:L('Draw จั่วการ์ด 1 ใบ'),el:ph(2)},
  {t:L('Main คือเฟสหลัก ใช้อัญเชิญมอนสเตอร์ หมอบกับดัก ใช้เวทกับ Skill'),el:ph(3)},
  {t:L('Battle ใช้โจมตี แต่เทิร์นแรกของเกมยังโจมตีไม่ได้'),el:ph(4)},
  {t:L('Setup หมอบกับดักหรือใช้เวทเพิ่มได้ก่อนจบเทิร์น แล้วก็ End จบเทิร์น เท่านี้แหละ เริ่มกันเลย'),el:ph(5)}],
 steps:[
  {t:L('นี่เจ้ามนุษย์ แกเห็นการ์ด Rabbit อยู่ในมือแกใช่ไหม?'),el:()=>'#hand',opts:[L('เห็น'),L('ไม่เห็น')],then:[[
  {t:L('โอ้ดีเลย ฉันดีใจนะเนี่ยที่แกไม่ได้เป็นเหมือนไอ้เจ้ามนุษย์ก่อนหน้านี้')},
  {t:L('เอาเป็นว่าฉันอยากให้แกกดดูการ์ด Rabbit หน่อยนะเจ้ามนุษย์ แล้วก็กด "รายละเอียดการ์ด"'),el:hand('rabbit'),view:'rabbit'}],[
  {t:L('ไอ้สัตว์ นี่มึงกวนตีนกูเหรอ'),mad:1},
  {t:L('กูล็อกการ์ดในมือมึงให้มีแค่ Rabbit กับ Unarmed Guy มึงจะไม่เห็นได้ไง'),mad:1},
  {t:L('*ถอนหายใจ* เจ้าพวกมนุษย์มันเป็นแบบนี้กันทุกคนเลยหรือยังไง ฉุนว่ะ'),mad:1},
  {t:L('กดที่การ์ด Rabbit แล้วกด "รายละเอียดการ์ด" เดี๋ยวนี้'),el:hand('rabbit'),view:'rabbit',mad:1}]]},
  {t:L('ตรงนี้คือคอสต์ บนการ์ดดูที่ Req มุมซ้ายบน Rabbit เป็น None คือลงฟรี ถ้าเป็นหยดเลือดต้องสังเวยมอนสเตอร์'),el:dt(5)},
  {t:L('นี่คือธาตุ บนการ์ดเป็นรูปวงกลมมุมขวาบน Rabbit เป็นธาตุ Dark'),el:dt(4)},
  {t:L('ส่วนนี่คือเผ่า อยู่ใต้ธาตุ Rabbit เป็นเผ่า Wildlife การ์ดบางใบใช้ได้กับเผ่าหรือธาตุที่กำหนดเท่านั้น'),el:dt(3),shut:1},
  {t:L('เข้าใจแล้วก็ลง Rabbit ซะ กด Rabbit บนมือ แล้วกด Normal Summon'),el:hand('rabbit'),want:use('rabbit','hand')},
  {t:L('ดี การ์ดคอสต์ None ลงกี่ตัวก็ได้ในเทิร์นเดียว ส่วน Rabbit ได้ ATK +1 ในเทิร์นที่ลง'),el:mon('rabbit')},
  {t:L('ต่อไปดูการ์ด Unarmed Guy กดการ์ดแล้วกด "รายละเอียดการ์ด"'),el:hand('unarmed'),view:'unarmed'},
  {t:L('ใบนี้ใช้ 1 Blood ต้องสังเวยมอนสเตอร์บนสนาม 1 ตัวถึงจะลงได้'),el:dt(5)},
  {t:L('ส่วนตรงนี้บอกความสามารถ Unarmed Guy ได้ PROT +1 และ ATK +1 ตอนลงสนาม จนถึงเริ่มเทิร์นหน้าของแก'),el:()=>'#modal .tx',shut:1},
  {t:L('กด Unarmed Guy แล้วกด Sacrifice Summon'),el:hand('unarmed'),want:use('unarmed','hand'),asks:[{t:L('กด Rabbit บนสนาม แล้วกด "สังเวย"'),el:mon('rabbit'),pick:is('rabbit')}]},
  {t:L('ปกติตัวที่ถูกสังเวยจะลง Graveyard แต่ Rabbit ไปกอง Bones ซึ่งเอาไว้จ่ายคอสต์ของการ์ดบางใบ'),el:pile('bones')},
  {t:L('เทิร์นแรกโจมตีไม่ได้ เก็บ Rabbit ที่เหลือไว้ก่อน แล้วกด "จบเทิร์น"'),el:()=>'#endTurn',key:'end'},
  {t:L('แกจั่วได้ Not A Waifu มาแล้ว ใบนี้ใช้ 2 Blood ลง Rabbit เพิ่มแล้วสังเวยได้เลย'),el:hand('notw')},
  {t:L('จากนี้เล่นเองได้แล้ว โจมตีให้ Zero เหลือ 0 HP ก็ชนะ ถ้าสนามมันว่างก็ตีตัวมันได้เลย'),free:1}],
 zero:[
  {who:'zero',t:L('นี่เป็นเกมแรกของคุณ ในเทิร์นนี้ผมจะยังไม่ตีคุณก็แล้วกันนะครับ'),opts:[L('จัดมาสักหมัดดิ'),L('ขอบคุณครับ')],then:[[{who:'zero',t:L('พูดแบบนี้ก็สวยสิครับ')}],[]]}],hit:[{t:L('เห็นไหม Afgan Bot มี ATK 3 แต่ Unarmed Guy ของแกมี PROT แค่ 1 เลยโดนทำลาย'),el:pile('gy')}],fight:[
  {t:L('มา ฉันจะอธิบายเรื่องการต่อสู้ ตัวเลขข้างโล่คือ PROT ย่อมาจาก Protection ใช้ป้องกัน'),el:foe('afgan')},
  {t:L('ส่วนข้างดาบคือ ATK ย่อมาจาก Attack อันนี้ไม่บอกก็รู้ใช่ไหม'),el:foe('afgan')},
  {t:L('ATK มากกว่า PROT ทำลายเป้าหมายได้ ถ้าเท่ากันทำลายทั้งคู่ ถ้าน้อยกว่าก็ไม่เกิดอะไรขึ้น')},
  {t:L('ถ้าคู่แข่งไม่มีมอนสเตอร์ โจมตีตัวผู้เล่นได้โดยตรง เสียครั้งละ 1 HP'),el:()=>'#whoO'}],late:[
  {t:L('มึงสามารถจบเกมได้แต่มึงไม่จบ แอคทำเหี้ยอะไรวะ'),mad:1},
  {who:'zero',t:L('เขาอาจจะลืมเข้า Battle Phase ก็ได้นะครับคุณ Planis')},
  {who:'zero',t:L('งั้นผมขอยอมแพ้ก็แล้วกันนะครับ')}]},
{id:'bones',lv:1,img:['cutest','chef'],t:L('Bones และ Counter Point'),d:L('อัญเชิญมอนสเตอร์ด้วย Bones และใช้ Skill ที่ต้องจ่าย Counter'),
 end:L('Bones ใช้จ่ายคอสต์ของการ์ดที่มีรูปกระดูก ส่วน Counter จะสะสมจากความสามารถของการ์ด แล้วนำไปจ่ายเพื่อใช้ Skill'),
 turn:2,ct:4,bones:['rabbit','micro','rabbit'],hand:['cutest'],mon:['chef'],foe:['unexa'],steps:[
 {t:L('กอง Bones เก็บการ์ดที่ถูกส่งมาเมื่อโดนสังเวย เช่น Rabbit และ Micro Bot ตอนนี้มีอยู่ 3 ใบ'),el:pile('bones')},
 {t:L('Cutest Waifu ไม่ใช้ Blood แต่ใช้ 3 Bones ดูที่ช่อง Req บนการ์ด รูปกระดูกหมายถึงคอสต์ Bones'),el:hand('cutest')},
 {t:L('กด Cutest Waifu แล้วกด Summon (3 Bones)'),el:hand('cutest'),want:use('cutest','hand'),asks:[{t:L('เลือกการ์ดทั้ง 3 ใบใน Bones แล้วกด "จ่าย"'),pick:()=>true}]},
 {t:L('Bones ที่จ่ายไปแล้วจะย้ายไปกอง Remove และนำกลับมาใช้อีกไม่ได้'),el:pile('removed')},
 {t:L('แถบสีเหลืองคือ Counter Point การ์ดบางใบเพิ่ม Counter ให้ เช่น Chef เพิ่ม 1 ทุก Standby ตอนนี้คุณมี 4 Counter'),el:trk(2)},
 {t:L('กด Chef แล้วกด Skill (4 Counter) เพื่อส่งมอนสเตอร์ที่มีคอสต์ไม่เกิน 2 Blood ไป Bones'),el:mon('chef'),want:use('chef','mon'),asks:[{t:L('กด Unexa AI Bot ของบอท แล้วกดยืนยัน'),el:foe('unexa'),pick:is('unexa')}]},
 {t:L('Unexa AI Bot ถูกส่งไป Bones ไม่ใช่ Graveyard จึงอัญเชิญตัวเองกลับมาจาก Graveyard ไม่ได้ ส่วน Counter ของคุณลดลง 4'),el:trk(2)}]},
{id:'equip',lv:1,img:['stick','needles'],t:L('Equip และ Quick-Magic'),d:L('ติดตั้งไอเทมให้มอนสเตอร์ และหมอบ Quick-Magic ไว้ใช้ในเทิร์นของคู่ต่อสู้'),
 end:L('การ์ด Equip จะอยู่ในช่อง Equip and Magic และเสริมพลังให้มอนสเตอร์ที่ติดตั้ง ส่วน Quick-Magic ต้องหมอบไว้ก่อน จึงจะใช้ในเทิร์นของคู่ต่อสู้ได้'),
 turn:2,mana:4,hand:['stick','needles'],mon:['bird','unarmed'],foe:['hblade'],bot:['next','hblade','end'],steps:[
 {t:L('Equip คือไอเทมสำหรับติดตั้งให้มอนสเตอร์ กด Stick แล้วกด "ติดตั้ง Equip"'),el:hand('stick'),want:use('stick','hand'),asks:[{t:L('กด Unarmed Guy เพื่อติดตั้ง Stick'),el:mon('unarmed'),pick:is('unarmed')}]},
 {t:L('Stick อยู่ในช่อง Equip and Magic และให้ ATK +1 กับ Unarmed Guy จนกว่า Stick จะออกจากสนาม'),el:mon('unarmed')},
 {t:L('The Needles เป็น Quick-Magic ใช้ใน Main หรือ Setup ได้เหมือน Magic ทั่วไป แต่ถ้าจะใช้ในเทิร์นของคู่ต่อสู้ ต้องหมอบไว้ก่อน'),el:hand('needles')},
 {t:L('กด The Needles แล้วกด "หมอบ Quick-Magic"'),el:hand('needles'),want:a=>a.card.d.base==='needles'&&a.zone==='trap'},
 {t:L('Hell Blade ของบอทมี ATK 4 สูงกว่า PROT 3 ของนก กด "จบเทิร์น" แล้วรอให้บอทโจมตี'),el:()=>'#endTurn',key:'end'},
 {resp:'needles',t:L('บอทกำลังโจมตีนกของคุณ กดใช้ The Needles (3 Mana) เพื่อลด ATK และ PROT ของ Hell Blade ลงครึ่งหนึ่ง')},
 {t:L('Hell Blade เหลือ ATK 2 ซึ่งต่ำกว่า PROT 3 ของนก การโจมตีจึงไม่เกิดผล ผลของ The Needles จะอยู่จนจบเทิร์นนี้'),el:mon('bird')}]},
{id:'combat',lv:1,img:['dog','unexa'],t:L('ผลการโจมตีและ Piercing'),d:L('เมื่อ ATK น้อยกว่า เท่ากับ หรือมากกว่า PROT และการโจมตีแบบ Piercing'),
 end:L('ATK มากกว่า PROT: ทำลายเป้าหมาย เท่ากัน: ถูกทำลายทั้งคู่ น้อยกว่า: ไม่เกิดผล ส่วน Piercing ทำให้คู่ต่อสู้เสีย HP เพิ่มอีก 1'),
 turn:2,mon:['unarmed','chef','dog'],foe:['hr','unexa','rabbit'],steps:[
 {t:L('กดปุ่ม "ไป Battle"'),el:()=>'#next',key:'next'},
 {t:L('ถ้า ATK น้อยกว่า PROT การโจมตีจะไม่เกิดผล ลองดู: กด Unarmed Guy (ATK 2) แล้วโจมตี H.R Guy (PROT 3)'),el:g=>S.atk?foe('hr')(g):mon('unarmed')(g),want:hit('unarmed','hr'),tgt:is('hr')},
 {t:L('ไม่มีมอนสเตอร์ตัวไหนถูกทำลาย และ Unarmed Guy ใช้สิทธิ์โจมตีของเทิร์นนี้ไปแล้ว'),el:mon('unarmed')},
 {t:L('ถ้า ATK เท่ากับ PROT จะถูกทำลายทั้งคู่ กด Chef (ATK 2) แล้วโจมตี Unexa AI Bot (PROT 2)'),el:g=>S.atk?foe('unexa')(g):mon('chef')(g),want:hit('chef','unexa'),tgt:is('unexa')},
 {t:L('Chef และ Unexa AI Bot ถูกทำลายทั้งคู่ และลง Graveyard ของเจ้าของแต่ละฝ่าย'),el:pile('gy')},
 {t:L('.50Cal Boston Bot Dog มี Piercing เมื่อชนะการต่อสู้ คู่ต่อสู้จะเสีย HP เพิ่มอีก 1 กด Dog แล้วโจมตี Rabbit'),el:g=>S.atk?foe('rabbit')(g):mon('dog')(g),want:hit('dog','rabbit'),tgt:is('rabbit')},
 {t:L('Rabbit ถูกทำลาย และบอทเสีย 1 HP จาก Piercing'),el:()=>'#whoO'}]},
{id:'void',lv:1,img:['eye','clanker'],t:L('Void และ Special Summon'),d:L('ใช้การ์ดใน Void เพื่อ Special Summon โดยไม่ต้องสังเวยมอนสเตอร์'),
 end:L('การ์ด Special บางใบมีวิธีอัญเชิญเฉพาะตัว ให้อ่านข้อความบนการ์ด เช่น The Purple Eye ใช้การ์ดใน Void ส่วน Clanker ใช้การ์ด Cyber'),
 turn:2,foeHp:1,void:['rabbit','micro','fatcat','micro','rabbit'],hand:['eye'],mon:['chef'],foe:['shark','unexa'],steps:[
 {t:L('Void คือกองเก็บการ์ดที่ถูกความสามารถส่งออกจากสนาม ตอนนี้มีอยู่ 5 ใบ'),el:pile('void')},
 {t:L('The Purple Eye มีคอสต์ 5 Blood แต่ยังมีอีกวิธี คือส่งการ์ดใน Void 5 ใบไป Remove เพื่อ Special Summon โดยไม่ต้องสังเวย'),el:hand('eye')},
 {t:L('กด The Purple Eye แล้วกด Special Summon'),el:hand('eye'),want:use('eye','hand')},
 {t:L('การ์ด 5 ใบจาก Void ถูกย้ายไปกอง Remove แล้ว'),el:pile('removed')},
 {t:L('เมื่อลงสนาม The Purple Eye จะส่งการ์ดอื่นทั้งหมดบนสนามไป Void แล้วได้ ATK เพิ่มเท่ากับจำนวนการ์ดใน Void'),el:mon('eye')},
 {t:L('สนามของบอทว่างแล้ว กดปุ่ม "ไป Battle"'),el:()=>'#next',key:'next'},
 {t:L('กด The Purple Eye แล้วโจมตีบอทโดยตรงเพื่อชนะ'),el:mon('eye'),want:a=>a.attack&&a.card.d.base==='eye'}]}]};
const tutDone=store.get('tut',{})||{};
const lesNo=(all,i)=>all.slice(0,i+1).filter(x=>(x.lv||0)===(all[i].lv||0)).length;
function drawTut(){const all=LESSONS(),sec=(lv,h,d)=>`<h3>${h}</h3><p class="sub">${d}</p>`+all.map((s,i)=>(s.lv||0)!==lv?'':`<button data-les="${i}"><span class="pcs" aria-hidden="true">${s.img.map(c=>`<img src="${full(c)}" alt="">`).join('')}</span><span><b>${s.story?'':lesNo(all,i)+'. '}${esc(s.t)}</b><small>${esc(s.d)}</small>${tutDone[s.id]?`<em>${L('เรียนจบแล้ว')}</em>`:''}</span></button>`).join('');
 $('#tutorial').innerHTML=`<header class="bar"><button class="btn sm" data-go="play">${L('กลับ')}</button><h2>Tutorial</h2></header><div class="les">${sec(0,L('บทเรียนพื้นฐาน'),L('สำหรับผู้เล่นใหม่: เล่นแมตช์แรกตั้งแต่ต้นจนจบ โดยมี Planis เป็นผู้สอนและ Zero เป็นคู่ต่อสู้'))}${sec(1,L('บทเรียนขั้นสูง'),L('เรียนรู้ระบบเชิงลึก: Bones, Counter, Equip, Quick-Magic, Piercing และ Void'))}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-les]');if(b)lesson(+b.dataset.les)});
const coach={
 show(s,next){const T=S.tut,c=$('#coach');T.el=s.el;T.opt=s.opt;c.hidden=false;c.classList.toggle('over',!$('#modal').hidden);const z=s.who==='zero';this.who=z?'zero':'';this.mad=s.mad;T.pick=!!s.opts;c.innerHTML=`<i class="tutor${z?' zero':''}" aria-hidden="true"></i><div class="say"><b>${T.l.story?(z?'Zero':'Planis'):`${Math.min(T.i+1,T.steps.length)}/${T.steps.length}`}</b><p>${esc(s.t)}</p>${next?`<div class="sb">${(s.opts||[L('ถัดไป')]).map((o,i)=>`<button class="btn sm go" data-o="${i}">${esc(o)}</button>`).join('')}${s.skip?`<button class="btn sm" data-o="-1">${L('ข้ามบทสนทนา')}</button>`:''}</div>`:''}</div>`;if(next){c.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>next(+b.dataset.o));if(!s.opts)c.querySelector('button').focus({preventScroll:true})}
  if(!$('#modal').hidden&&s.el)$(s.el(S.g))?.scrollIntoView({block:'center'});this.pt=!next&&!z&&!T.free;this.talk(Math.min(2600,Math.max(900,s.t.length*28)));this.mark()},
 // ท่าทางของครูมังกร: 1 ปกติ 2 พูด 3 หงุดหงิด, 4-6 แบบชี้ไม้ (4 หงุดหงิด 5 พูด 6 ปกติ)
 pose(k){const e=$('#coach .tutor');if(this.mad)k='mad';if(e)e.dataset.p=this.who?(k==='talk'?2:1):this.pt?{idle:6,talk:5,mad:4}[k]:{idle:1,talk:2,mad:3}[k]},
 talk(ms){clearTimeout(this.tm);this.pose('talk');this.tm=setTimeout(()=>this.pose('idle'),ms)},
 annoy(){clearTimeout(this.tm);this.pose('mad');this.tm=setTimeout(()=>this.pose('idle'),1400)},
 mark(){$$('.hl').forEach(e=>e.classList.remove('hl'));const T=S.tut;if(!T)return;const s=T.el?.(S.g);if(s)[...$$(s)].at(0)?.classList.add('hl');if(T.opt!=null)$$('#prompt [data-opt]').forEach((b,i)=>b.disabled=i!==T.opt)},
 clear(){const T=S.tut;if(T)T.el=T.opt=T.key=null;$('#coach').classList.remove('over');this.mark()},
 // ลูกศรชี้สิ่งที่ต้องกดถัดไป คืน [element, ด้านที่วางลูกศร]
 aim(){const v=e=>e&&e.getBoundingClientRect().width?e:null,q=s=>v($(s));if(!$('#modal').hidden&&!q('#coach button'))return[q('#modal .hl')||q('#modal .grid .card:not(.sel):not(.no)')||q('#modal [data-ok]:not([disabled])'),'l'];const n=q('#coach button');if(n)return S.tut?.pick?[]:[n,innerWidth>=1200?'l':'b'];if(S.tut?.free)return[];
  if(S.tut?.view){const c=S.tut.view,b=q(`#pop [data-v]`)||q(`#pv [data-det="${c}"]`);return[b||q('.hl'),'t']}
  if(!$('#pop').hidden)return[q('#pop [data-a]'),'t'];if(S.req)return[q('#prompt [data-ok]:not([disabled])')||S.req.sel&&q('#board .card.tgt')||q('#prompt.hl [data-opt]')||q('.hl'),'t'];if(S.atk)return[q('#board .card.tgt'),'t'];if(!S.act)return[];const h=q('.hl');return[h,h?.closest('.ctl')?(innerWidth>=1200?'l':'b'):'t']},
 // ลูกศรเหลือง = สิ่งที่ต้องกด, ลูกศรฟ้า = สิ่งที่ให้ดู (ขั้นที่มีปุ่ม "ถัดไป")
 look(){if(!$('#coach button'))return[];const h=[...$$('.hl')].find(e=>!e.closest('#coach')&&e.getBoundingClientRect().width);return[h,h?.closest('.ctl')?(innerWidth>=1200?'l':'b'):'t']},
 place(a,e,d){a.hidden=!e;if(!e)return;const r=e.getBoundingClientRect(),z=a.offsetWidth,g=4;
  if(d==='t'&&r.top<z+20)d='b';if(d==='b'&&r.bottom+z+20>innerHeight)d='t';if(d==='l'&&r.left<z+20)d='t';
  const x=d==='l'?r.left-z-g:Math.max(4,Math.min(innerWidth-z-4,r.left+r.width/2-z/2)),y=d==='l'?r.top+r.height/2-z/2:d==='t'?r.top-z-g:r.bottom+g;if(a.dataset.d!==d)a.dataset.d=d;const sp=a.querySelector('span'),lf=d!=='l'&&!!sp&&x+z+sp.offsetWidth+8>innerWidth;if(a.classList.contains('lf')!==lf)a.classList.toggle('lf',lf);a.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`},
 track(){const a=$('#arrow'),b=$('#look'),T=S.tut;a.querySelector('span').textContent=L('กดตรงนี้');b.querySelector('span').textContent=L('ดูตรงนี้');
  const f=()=>{if(S.tut!==T){if(!S.tut)a.hidden=b.hidden=true;return}requestAnimationFrame(f);const[e,d]=this.aim(),[h,k]=this.look();{const t=$('#coach .tutor');if(t){const r=t.getBoundingClientRect(),q=e?.getBoundingClientRect(),fl=!!(q&&this.pt&&q.left+q.width/2>r.left+r.width/2);if(t.classList.contains('flip')!==fl)t.classList.toggle('flip',fl)}}this.place(a,e,d);this.place(b,h!==e?h:null,k);if(!b.hidden){const c=$('#coach').getBoundingClientRect(),r=b.getBoundingClientRect();if(r.right>c.left&&r.left<c.right&&r.bottom>c.top&&r.top<c.bottom)b.hidden=true}};f()},
 hide(){S.tut=null;clearTimeout(this.tm);this.mark();const c=$('#coach');c.hidden=true;c.innerHTML=''}};
for(let i=1;i<=6;i++)new Image().src=`img/tutor${i}.webp?v=2`;for(const i of[1,2])new Image().src=`img/zero${i}.webp`;
// กดการ์ดผิดตัวระหว่างบทเรียน: ครูหงุดหงิด
document.addEventListener('click',e=>{const T=S.tut,t=e.target;if(!T||T.free||$('#coach').hidden||!(T.key||S.acts.length||S.req||S.atk))return;const c=t.closest('#hand .card,#board .card');if(c&&!c.closest('.hl,.tgt')&&!c.classList.contains('sel'))coach.annoy()},true);
// บทพูด: ขั้นที่ไม่ต้องลงมือ เล่นต่อกันจนจบ คืนลำดับตัวเลือกสุดท้ายที่ผู้เล่นกด (opts)
const never=()=>new Promise(()=>{});
async function talk(list,skip){const T=S.tut;let pick;const Q=[...list];while(Q.length){const s=Q.shift();
  if(s.view){T.view=s.view;await new Promise(r=>{T.seen=r;render();coach.show(s)});T.view=T.seen=null}
  else{const i=await new Promise(r=>coach.show(skip?{...s,skip:1}:s,r));if(S.tut!==T)return never();if(i<0)break;if(s.opts){pick=i;Q.unshift(...s.then[i])}if(s.shut&&!$('#modal').hidden)shut()}
  if(S.tut!==T)return never()}
 T.pick=false;coach.clear();return pick}
const Pupil={
 async act(g,p){const T=S.tut;if(T.free)return Human.act(g,p);for(;;){const s=T.steps[T.i];if(s?.free){T.free=1;T.hint=s;coach.show(s);return Human.act(g,p)}if(!s){g.over=true;tutEnd();return new Promise(()=>{})}
   if(s.want||s.key){if(T.c<(s.n||1))break}else if(T.l.story)await talk([s]);else if(!s.resp){S.acts=g.actions(p);render();await new Promise(r=>coach.show(s,r));S.acts=[];if(S.tut!==T)return never()}T.i++;T.c=0}
  const s=T.steps[T.i];return new Promise(r=>{S.acts=s.want?g.actions(p).filter(s.want).map(a=>s.tgt&&a.attack?{...a,attack:a.attack.filter(s.tgt)}:a):[];T.key=s.key;S.act=a=>{if((typeof a==='string'?a:undefined)!==s.key)return;T.c++;T.k=0;S.act=null;S.acts=[];S.atk=null;hidePop();coach.clear();r(a)};render();coach.show(s)})},
 async ask(g,p,r){const T=S.tut;if(T.free)return Human.ask(g,p,r);let s=T.steps[T.i];
  if(r.draw||r.respond){if(s.key&&T.c)s=T.steps[T.i+1];if(r.draw&&s?.resp!=='draw')return 0;T.i=T.steps.indexOf(s);T.c=0}
  if(r.respond&&!s?.resp)return r.opts.length-1;if(r.respond){const i=r.cards2.findIndex(c=>c.d.base===s.resp),a=Human.ask(g,p,r);await 0;$$('#modal [data-i]').forEach(b=>b.disabled=+b.dataset.i!==i);coach.show({...s,el:()=>`#modal [data-i="${i}"]`});const v=await a;T.i++;coach.clear();return v}
  const q=r.draw?s:s.asks[T.k++],a=Human.ask(g,p,r.opts?r:{...r,cancel:false,cards:r.cards.filter(q.pick)});await 0;if(q.opt!=null){const f=S.req.pick;S.req.pick=i=>{if(i===q.opt)f(i)}}coach.show(q);const v=await a;if(r.draw)T.i++;coach.clear();return v}};
const tutBot=l=>{const todo=[...l.bot||['end']];return{ask:async(g,p,r)=>{await sleep(350);return Bot.ask(g,p,r)},
 act:async(g,p)=>{await sleep(700);const w=todo.shift()||'end';if(w==='next'||w==='end')return w;const a=g.actions(p).find(a=>a.attack&&a.card.d.base===w);return a?{run:a.run,arg:a.attack[0]}:'end'}}};
// Zero: เทิร์น 2 เล่นตามบท หลังจากนั้นโจมตีอย่างเดียว ไม่ลงมอนสเตอร์เพิ่ม ผู้เล่นใหม่จะได้ชนะได้ก่อนเทิร์น 6
const zeroBot=l=>{let k=0,punch=false;const wait=()=>{const T=S.tut;coach.show({t:L('เทิร์นของ Zero ดูว่ามันทำอะไร')});return T};
 return{ask:async(g,p,r)=>{await sleep(450);return Bot.ask(g,p,r)},act:async(g,p)=>{await sleep(800);if(g.turnNo>2)return g.phase===3?Bot.act(g,p):'next';
  const find=(id,z)=>g.actions(p).find(a=>a.card.d.base===id&&(z==='atk'?a.attack:!a.attack&&a.card.zone===z&&a.zone==='mon')),step=k++;
  if(step<2){const a=find(step?'afgan':'micro','hand');return{run:a.run}}
  if(step===2){punch=await talk(l.zero)===0;if(punch){wait();return'next'}await talk(l.fight);wait();return'end'}
  if(step===3){const a=find('afgan','atk');return{run:a.run,arg:a.attack[0]}}
  await talk([...l.hit,...l.fight]);wait();return'end'}}};
async function storyTurn(g,d){const T=S.tut;if(g.turnNo>=6){await talk(T.l.late);g.surrender(1);return}
 coach.show(d.p===1?{t:L('เทิร์นของ Zero ดูว่ามันทำอะไร')}:T.free?T.hint:{t:L('เริ่มเทิร์นของแก Standby ได้ Mana แล้ว Draw จั่วการ์ด')})}
function lesson(n){shut();const l=LESSONS()[n],names=l.names||[L('คุณ'),L('บอท')];Object.assign(S,{two:false,net:null,view:0,req:null,act:null,atk:null,acts:[],last:new Map,shown:0,names,tut:{n,l,i:0,c:0,k:0,steps:l.steps}});
 const hp=l.hp||9,fill={main:{rabbit:5,micro:5,unarmed:3,shark:2}},g=new Game({decks:[fill,l.fill?{main:l.fill}:fill],hp,cap:hp,first:0,agents:[Pupil,l.story?zeroBot(l):tutBot(l)],names,hooks:{ev:async(t,d)=>{if(S.g===g&&S.tut&&l.story){if(t==='turn'){await storyTurn(g,d);if(g.over)return}}else if(S.g===g&&S.tut&&t==='turn'&&d.p===1)coach.show({t:L('ถึงเทิร์นของบอทแล้ว ดูว่าบอทจะทำอะไร')});return onEv(g,t,d)}}});
 const put=(p,z,ids)=>(ids||[]).forEach((id,i)=>{const c=g.make(id,p,z);if(z==='mon')g.P[p].mon[i]=c;else g.P[p][z].push(c)});
 put(0,'hand',l.hand);put(0,'deck',[...l.top||[]].reverse());put(0,'special',l.special);put(0,'mon',l.mon);put(0,'bones',l.bones);put(0,'void',l.void);g.P[0].ct=l.ct||0;put(1,'mon',l.foe);put(1,'hand',l.foeHand||['rabbit','micro','unarmed']);g.turnNo=l.turn||0;g.P[0].mana=l.mana||0;if(l.foeHp)g.P[1].hp=l.foeHp;
 S.g=g;$('#pv').innerHTML=`<img src="${full('back')}" alt="">`;go('game');render();coach.track();(async()=>{if(l.intro)await talk(l.intro,1);for(;;)await g.turn()})().catch(e=>{if(e instanceof GameOver)return;console.error(e);toast(L('เกมหยุดเพราะเกิดข้อผิดพลาด กรุณาเริ่มแมตช์ใหม่'))})}
function tutEnd(){const{n,l}=S.tut,all=LESSONS(),nx=all[n+1];tutDone[l.id]=1;store.set('tut',tutDone);coach.hide();modal(`<p class="win">${L('จบบทเรียนที่ {0}',lesNo(all,n))}</p><p>${esc(l.end)}</p><div class="acts"><button class="btn" data-l>${L('เลือกบทเรียน')}</button><button class="btn go" data-n>${nx?`${L('บทเรียนถัดไป')}: ${esc(nx.t)}`:L('เล่นกับบอท')}</button></div>`,{cls:'sm',bind:m=>{m.querySelector('[data-l]').onclick=()=>{S.g=null;shut();go('tutorial')};const b=m.querySelector('[data-n]');b.onclick=()=>{S.g=null;shut();nx?lesson(n+1):go('quickplay')};b.focus({preventScroll:true})}})}
// ---------- การควบคุม ----------
$('#pv').onclick=e=>{const b=e.target.closest('[data-det]');if(b){e.stopPropagation();zoom(CARDS[b.dataset.det])}};
$('#cards').onclick=e=>{const a=e.target.closest('[data-art]'),z=e.target.closest('[data-z]');if(a||z)zoom(CARDS[a?a.dataset.art:z.dataset.z])};
function hidePop(){$('#pop').hidden=true;$('#pop').innerHTML=''}
function cancelAtk(){if(S.atk){S.atk=null;render()}}
function doAct(a,slot){hidePop();if(a.attack&&a.attack.length){S.atk=a;return render()}S.act({run:a.run,arg:a.attack?undefined:slot})}
function popFor(c,rect,A,slot){preview(c);const small=innerWidth<=1020;if(!A.length&&!small)return hidePop();
 $('#pop').innerHTML=A.map((a,i)=>`<button class="btn sm go" data-a="${i}">${esc(a.label)}</button>`).join('')+(small?`<button class="btn sm" data-v>${L('ดูการ์ด')}</button>`:'');const P=$('#pop');P.hidden=false;const w=P.offsetWidth,h=P.offsetHeight;P.style.left=Math.max(8,Math.min(innerWidth-w-8,rect.left+rect.width/2-w/2))+'px';P.style.top=(rect.top-h-8>8?rect.top-h-8:Math.min(innerHeight-h-8,rect.bottom+8))+'px';
 P.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)doAct(A[b.dataset.a],slot);else{hidePop();zoom(c.d)}}}
function pileView(p,z){const g=S.g,a=g.P[p][z],nm=L(PILES[z]);if(z==='deck'||z==='special')return toast(`${nm}: ${L('เหลือ')} ${N(a.length)}`);
 const A=S.acts,show=()=>modal(`<h2>${nm} ${L('ของ')}${S.names[p]} (${a.length})</h2><div class="grid">${a.map((c,i)=>`<div><button class="card" data-i="${i}" aria-label="${esc(c.d.n)}"><img src="${full(c.id)}" alt=""></button>${A.filter(x=>x.card===c).map(x=>`<button class="btn sm go" style="white-space:normal;width:100%;margin-top:6px" data-a="${A.indexOf(x)}">${esc(x.label)}</button>`).join('')}</div>`).reverse().join('')||`<p>${L('ยังไม่มีการ์ดในกองนี้')}</p>`}</div><div class="acts"><button class="btn" data-x>${L('ปิด')}</button></div>`,{onClose:shut,bind:m=>{m.querySelector('[data-x]').onclick=shut;m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>zoom(a[b.dataset.i].d,show));m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const x=A[b.dataset.a];shut();if(S.act)doAct(x)})}});show()}
let drag=null,noClick=false;
$('#game').addEventListener('click',e=>{if(noClick){noClick=false;return}if(e.target.closest('#pop')||!S.g)return;const b=e.target.closest('button');
 if(!b){hidePop();return}const q=S.req;
 if(b.dataset.opt)return q.pick(+b.dataset.opt);if('ok'in b.dataset)return q.done(q.sel);if('skip'in b.dataset)return q.done(q.r.cancel?null:[]);if('cancel'in b.dataset)return cancelAtk();
 if(b.dataset.pile){const [p,z]=b.dataset.pile.split('-');if(q?.r.draw&&+p===S.view&&(z==='deck'||z==='special'))return q.pick(z==='deck'?0:1);return pileView(+p,z)}
 if(b.dataset.uid){const c=byUid(b.dataset.uid);if(!c)return;if(q?.here&&q.r.cards.includes(c))return togglePick(c);
  if(S.atk){const a=S.atk;if(a.attack.includes(c))return S.act({run:a.run,arg:c});if(a.card===c)return cancelAtk();S.atk=null;render()}
  popFor(c,b.getBoundingClientRect(),S.act?S.acts.filter(a=>a.card===c):[]);}});

$('#game').addEventListener('pointerdown',e=>{noClick=false;const b=e.target.closest('[data-uid]');if(!b||!S.act||S.req||e.button)return;const c=byUid(b.dataset.uid),A=S.acts.filter(a=>a.card===c&&(a.zone||a.attack));if(!A.length||(c.zone!=='hand'&&e.pointerType!=='mouse'))return;drag={c,A,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!drag)return;if(!drag.el){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;hidePop();drag.el=document.createElement('img');drag.el.className='ghost2';drag.el.src=img(drag.c.id);document.body.append(drag.el);const zs=new Set(drag.A.map(a=>a.zone));$$('[data-slot]').forEach(s=>{const[p,z]=s.dataset.slot.split('-');if(+p===S.view&&zs.has(z)&&(z!=='mon'||!s.firstChild||drag.c.d.blood))s.classList.add('drop')});for(const a of drag.A)for(const t of a.attack||[])document.querySelector(`#game [data-uid="${t.uid}"]`)?.classList.add('tgt')}
 drag.el.style.left=e.clientX+'px';drag.el.style.top=e.clientY+'px'});
const endDrag=e=>{const d=drag;drag=null;if(!d?.el)return;d.el.remove();noClick=true;setTimeout(()=>noClick=false,0);if(!S.act)return;const at=document.elementFromPoint(e.clientX,e.clientY);render();if(e.type==='pointercancel')return;
 const s=at?.closest('[data-slot]'),u=at?.closest('[data-uid]')?.dataset.uid,atk=d.A.find(a=>a.attack);
 if(atk){if(!atk.attack.length){if(at?.closest('.half.foe,#whoO'))S.act({run:atk.run})}else{const t=atk.attack.find(x=>x.uid===u);if(t)S.act({run:atk.run,arg:t})}return}
 if(!s)return;const[p,z,i]=s.dataset.slot.split('-');if(+p!==S.view)return;const A=d.A.filter(a=>a.zone===z);if(A.length===1)doAct(A[0],+i);else if(A.length)popFor(d.c,s.getBoundingClientRect(),A,+i)};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
$('#next').onclick=()=>S.act?.('next');$('#endTurn').onclick=()=>S.act?.('end');
$('#speed').onclick=()=>{S.speed=S.speed===1?2:1;store.set('speed',S.speed);$('#speed').textContent='x'+S.speed};$('#speed').textContent='x'+S.speed;
$('#logBtn').onclick=()=>modal(`<h2>${L('บันทึกการเล่น')}</h2><ol style="font-size:15px">${S.g.log.map(logLi).reverse().join('')}</ol><div class="acts"><button class="btn" data-x>${L('ปิด')}</button></div>`,{cls:'sm',onClose:shut,bind:m=>m.querySelector('[data-x]').onclick=shut});
$('#quit').onclick=()=>{if(!S.req||S.req.here||S.req.r.opts)confirmBox(S.tut?L('ออกจากบทเรียนนี้หรือไม่?'):L('ออกจากแมตช์นี้หรือไม่?'),()=>{const g=S.g;if(S.net)S.net.leave();S.g=null;if(g)g.over=true;S.act=S.req=null;go(S.tut?'tutorial':'menu')},L('ออก'))};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{hidePop();if(S.g){S.last=new Map;render()}},120)});
// ---------- ออนไลน์: สองเครื่องรันเกมชุดเดียวกัน ส่งหากันเฉพาะการตัดสินใจ ----------
const onClaude=()=>!!window.claude?.use;
const netHint=()=>`<p class="hint">${onClaude()?L('วิธีเล่นออนไลน์บนหน้านี้: เชิญเพื่อนเข้าหน้านี้เป็นรายบุคคล ให้เพื่อนล็อกอิน claude.ai แล้วใส่รหัสห้องเดียวกัน'):L('ผู้เล่นทั้งสองคนต้องต่ออินเทอร์เน็ตและเปิดหน้านี้ค้างไว้จนจบแมตช์')}</p>`;
const newCode=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const stamp=g=>{let h=g.turnNo*31+g.phase;for(const p of g.P)for(const z of['hp','mana','ct','deck','special','hand','gy','bones','void','removed'])h=(h*33+(p[z].length??p[z]))|0;for(const p of g.P)for(const c of p.mon)h=(h*33+(c?+c.uid.slice(1):0))|0;return h};
const NAME=n=>String(n||'').replace(/[^\p{L}\p{M}\p{N} _.!?-]/gu,'').trim().slice(0,16)||L('ผู้เล่น');
const NETV=22; // เพิ่มทุกครั้งที่การ์ดหรือกติกาเปลี่ยน เวอร์ชันต่างกันเล่นด้วยกันไม่ได้
let curNet=null;
class NetMatch{
 constructor(role,code,d){stopFinder();curNet=this;this.pub=role==='host'&&M.pub==='public';Object.assign(this,{role,code,me:{v:NETV,pid:Math.random().toString(36).slice(2,12),role,name:M.name,deck:{main:d.main,special:d.special},ack:0,base:0,mv:[],hb:0},peer:null,inq:[],gone:new Set,wait:null,seen:0,lost:false,gid:0});
  if(role==='host')this.me.cfg={mode:M.mode,fmt:M.fmt,bans:M.fmt==='standard'?{...bans}:{},hp:M.hp,rules:{...M.rules}};this.lobby(L('กำลังเชื่อมต่อ'));this.open()}
 async open(){try{this.t=await openNet(this.code,this.role,s=>{this.recv(s);this.syncAd()},e=>this.fail(e));if(this.closed)return this.t.close();this.push();this.hbT=setInterval(()=>{this.me.hb++;this.push();this.watch()},2500);if(!this.peer)this.lobby(this.role==='host'?L('รอเพื่อนเข้าห้อง'):L('กำลังหาห้อง'));this.syncAd()}catch(e){this.fail(e.message)}}
 // ประกาศห้อง Public เฉพาะตอนที่ยังรอคนอยู่
 syncAd(){const want=this.pub&&this.t&&!this.closed&&!this.gid&&!this.peer;if(want&&!this.ad){const c=this.me.cfg;this.ad=advertise({v:NETV,code:this.code,name:this.me.name,mode:c.mode,fmt:c.fmt,hp:c.hp,bans:c.bans,rules:c.rules},()=>toast(L('ห้อง Public เต็มแล้ว ให้เพื่อนเข้าห้องด้วยรหัสแทน')))}else if(!want&&this.ad){this.ad.close();this.ad=null}}
 setPub(v){this.pub=v;M.pub=v?'public':'private';store.set('match',M);this.syncAd()}
 push(){if(this.t&&!this.closed)this.t.put(JSON.parse(JSON.stringify(this.me)))}
 lobby(t,x=''){if(S.net===this&&S.g||this.lt===t&&!$('#modal').hidden)return;this.lt=t;const link=!onClaude()&&location.protocol.startsWith('http')?location.href.split('#')[0]+'#room-'+this.code.toLowerCase():'';modal(`<h2>${this.role==='host'?L('ห้องของคุณ'):L('เข้าห้อง')}</h2><p class="code">${esc(this.code)}</p><p class="mid" role="status">${esc(t)}</p>${this.role==='host'?`<div class="seg tight">${[['1','Public',L('ทุกคนค้นหาเจอและเข้าได้')],['','Private',L('เฉพาะคนที่มีรหัส')]].map(([v,n,d])=>`<label><input type="radio" name="lpub" value="${v}"${!!v===this.pub?' checked':''}><span>${n}<small>${d}</small></span></label>`).join('')}</div>`:''}${x}<div class="acts">${this.role==='host'?`<button class="btn" data-c>${link?L('คัดลอกลิงก์ห้อง'):L('คัดลอกรหัส')}</button>`:''}<button class="btn" data-x>${L('ยกเลิก')}</button></div>`,{cls:'sm',bind:m=>{m.querySelector('[data-x]').onclick=()=>{this.leave();shut()};m.querySelectorAll('[name=lpub]').forEach(r=>r.onchange=()=>this.setPub(!!r.value));const c=m.querySelector('[data-c]');if(c)c.onclick=()=>{try{navigator.clipboard.writeText(link||this.code).then(()=>toast(L('คัดลอกแล้ว')),()=>toast(link||this.code))}catch{toast(link||this.code)}}}})}
 fail(msg){if(this.closed)return;if(S.net===this&&S.g){toast(msg);return}this.leave();modal(`<h2>${L('เชื่อมต่อไม่ได้')}</h2><p>${esc(msg)}</p><div class="acts"><button class="btn" data-x>${L('ปิด')}</button></div>`,{cls:'sm',onClose:shut,bind:m=>m.querySelector('[data-x]').onclick=shut})}
 recv(s){if(this.closed||!s||typeof s!=='object'||s.v!==NETV||s.role===this.role||typeof s.pid!=='string'||this.gone.has(s.pid))return;if(s.bye)this.gone.add(s.pid);
  if(this.role==='host'){if(this.peer&&this.peer.pid!==s.pid)return;if(!this.peer){this.me.guest=s.pid}}
  else{if(this.peer&&this.peer.pid!==s.pid)return;if(s.guest&&s.guest!==this.me.pid&&!this.gid)return this.fail(L('ห้องนี้เต็มแล้ว'))}
  const first=!this.peer;this.peer=s;this.seen=Date.now();if(this.lost){this.lost=false;render()}
  if(s.bye){if(S.net===this&&S.g){if(!S.g.over){this.why=`${NAME(s.name)} ${L('ออกจากแมตช์')}`;S.g.surrender(1-S.view)}else{const b=$('#modal [data-r]');if(b){b.disabled=true;b.textContent=L('คู่ต่อสู้ออกจากแมตช์แล้ว')}}return}return this.role==='host'?(this.peer=null,delete this.me.guest,this.push(),this.lobby(L('เพื่อนออกจากห้องแล้ว กำลังรอผู้เล่นคนใหม่'))):this.fail(L('เจ้าของห้องปิดห้องแล้ว'))}
  if(this.role==='host'){if(first)this.push();if(!this.gid){const e=this.badDeck(s.deck,this.me.cfg);if(e){this.lobby(`${NAME(s.name)} ${L('เข้าห้องแล้ว แต่เด็คใช้ในห้องนี้ไม่ได้')}: ${e}`);return}return this.begin()}
   if(S.g?.over&&s.again===this.gid&&this.me.again===this.gid)return this.begin()}
  else{if(!this.gid&&s.cfg&&MODES[s.cfg.mode]){const e=this.badDeck(this.me.deck,s.cfg);if(e)return this.lobby(`${L('ห้องนี้เป็น')} ${FORMATS[s.cfg.fmt]||''} ${MODES[s.cfg.mode].name} ${L('และเด็คของคุณใช้ไม่ได้')}: ${e}`)}
   const st=s.start;if(st&&st.gid!==this.gid&&s.guest===this.me.pid)return this.launch(st)}
  if(this.gid&&s.gid===this.gid)this.sync(s)}
 badDeck(d,c){try{return deckErrors(cleanDeck(d),c.mode,c.fmt,cleanBans(c.bans)).join(', ')}catch{return L('อ่านข้อมูลเด็คไม่ได้')}}
 begin(){this.launch({gid:(Math.random()*1e9|0)+1,seed:Math.random()*2**31|0,cfg:this.me.cfg,decks:[this.me.deck,this.peer.deck],names:[this.me.name,String(this.peer.name||'')]})}
 launch(st){try{const c=st.cfg,m=MODES[c.mode],decks=st.decks.map(cleanDeck);if(!m||!m.hps.includes(c.hp)||!Object.hasOwn(FORMATS,c.fmt)||decks.some(d=>deckErrors(d,c.mode,c.fmt,cleanBans(c.bans)).length))throw 0;
   let names=st.names.map(NAME);if(names[0]===names[1])names=names.map((n,i)=>`${n} ${i+1}`);
   this.gid=st.gid;this.inq=[];this.wait=null;this.why='';Object.assign(this.me,{gid:st.gid,ack:0,base:0,mv:[]});delete this.me.again;if(this.role==='host')this.me.start=st;this.push();
   const my=this.role==='host'?0:1,rng=seeded(st.seed);shut();Object.assign(S,{two:false,tut:null,net:this,view:my,req:null,act:null,atk:null,acts:[],last:new Map,shown:0,names});
   const ag=[0,1].map(i=>i===my?this.local():this.remote());
   const g=new Game({decks,hp:c.hp,cap:m.cap,rules:c.rules,agents:ag,names,rng,hooks:{ev:(t,d)=>onEv(g,t,d)}});S.g=g;$('#pv').innerHTML=`<img src="${full('back')}" alt="">`;go('game');render();g.play().catch(e=>{console.error(e);this.broken()});if(this.peer?.gid===this.gid)this.sync(this.peer)}catch(e){console.error(e);this.fail(L('ข้อมูลห้องไม่ถูกต้อง กรุณาสร้างห้องใหม่'))}}
 broken(){if(this.closed)return;const g=S.g;if(g)g.over=true;this.leave();S.act=S.req=null;S.g=null;modal(`<h2>${L('แมตช์หยุดกลางคัน')}</h2><p>${L('ข้อมูลเกมของทั้งสองเครื่องไม่ตรงกัน กรุณารีเฟรชหน้าทั้งสองเครื่องแล้วสร้างห้องใหม่')}</p><div class="acts"><button class="btn" data-x>${L('กลับ Main Menu')}</button></div>`,{cls:'sm',bind:m=>m.querySelector('[data-x]').onclick=()=>{shut();go('menu')}})}
 // ส่งรายการที่อีกฝ่ายยังไม่ยืนยันซ้ำทุกครั้ง ข้อความหายจึงไม่ทำให้เกมค้าง
 sync(s){const a=Math.min(Math.max(+s.ack||0,this.me.base),this.me.base+this.me.mv.length);let ch=false;if(a>this.me.base){this.me.mv.splice(0,a-this.me.base);this.me.base=a;ch=true}
  if(this.me.start&&this.me.start.gid===this.gid){delete this.me.start;ch=true}
  if(Array.isArray(s.mv)){const skip=this.me.ack-(+s.base||0);if(skip>=0){const nw=s.mv.slice(skip);if(nw.length){this.inq.push(...nw);this.me.ack+=nw.length;ch=true}}}
  if(ch)this.push();this.pump()}
 pump(){if(this.wait&&this.inq.length){const w=this.wait;this.wait=null;w(this.inq.shift())}}
 next(){return new Promise(r=>{this.wait=r;this.pump()})}
 out(g,v){this.me.mv.push([this.st,v]);this.push()}
 local(){return{act:async(g,p)=>{this.st=stamp(g);const a=await Human.act(g,p);if(g.over)return a;const v=typeof a==='string'?a:[a.i,a.arg==null?null:typeof a.arg==='number'?a.arg:a.arg.uid];this.out(g,v);return a},
  ask:async(g,p,r)=>{this.st=stamp(g);const a=await Human.ask(g,p,r);if(!g.over)this.out(g,a==null?null:typeof a==='number'?a:a.map(c=>r.cards.indexOf(c)));return a}}}
 async take(g,asking){this.asking=asking;render();const m=await this.next();this.asking=false;if(g.over)throw new GameOver;if(!Array.isArray(m)||m[0]!==stamp(g))throw Error('desync');return m[1]}
 remote(){const bad=()=>{throw Error('bad move')};return{
  act:async(g,p)=>{const v=await this.take(g,false);if(v==='next'||v==='end')return v;const a=Array.isArray(v)&&g.actions(p)[v[0]];if(!a)bad();let arg;if(a.attack){if(a.attack.length)arg=a.attack.find(c=>c.uid===v[1])||bad()}else if(v[1]!=null)arg=[0,1,2,3,4].includes(v[1])?v[1]:bad();return{run:a.run,arg}},
  ask:async(g,p,r)=>{const v=await this.take(g,true);if(r.opts)return Number.isInteger(v)&&v>=0&&v<r.opts.length?v:bad();if(v===null)return r.cancel?null:bad();if(!Array.isArray(v)||new Set(v).size!==v.length)bad();const c=v.map(i=>r.cards[i]||bad());if(c.length<(r.cancel?0:r.min)||c.length>r.max||c.length&&(r.valid&&!r.valid(c)||r.can&&!c.every(r.can)))bad();return c}}}
 watch(){if(this.role==='host'&&!this.gid&&this.peer&&Date.now()-this.seen>12000){this.peer=null;delete this.me.guest;this.push();this.lobby(L('เพื่อนออกจากห้องแล้ว กำลังรอผู้เล่นคนใหม่'))}this.syncAd();const l=!!this.gid&&Date.now()-this.seen>12000;if(l!==this.lost){this.lost=l;render()}}
 notice(){if(!S.g||S.g.over)return'';const n=esc(S.names[1-S.view]);return this.lost?`<span>${L('ขาดการเชื่อมต่อกับ')} ${n} ${L('กำลังรอให้กลับเข้ามา')}</span>`:this.asking?`<span>${L('รอ')} ${n} ${L('ตัดสินใจ')}</span>`:''}
 rematch(b){this.me.again=this.gid;b.disabled=true;b.textContent=L('รอคู่ต่อสู้ตอบรับ');this.push();if(this.peer)this.recv(this.peer)}
 leave(){if(this.closed)return;this.me.bye=1;this.push();this.closed=true;this.syncAd();if(curNet===this)curNet=null;setTimeout(()=>{if(!curNet&&!$('#setup').hidden)drawSetup()},0);clearInterval(this.hbT);const t=this.t,again=()=>{if(t){this.me.hb++;t.put(JSON.parse(JSON.stringify(this.me)))}};for(const ms of[150,350,600,900,1200])setTimeout(again,ms);setTimeout(()=>t&&t.close(),1600);if(S.net===this)S.net=null}
}
addEventListener('pagehide',()=>{curNet?.leave();stopFinder()});
paintStatic();window.__S=S;route();
}
