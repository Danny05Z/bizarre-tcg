// การ์ดทั้งหมด: kind m=monster s=special-deck monster g=magic e=equip t=trap | blood/bones = ค่าอัญเชิญ
const CARDS={
rabbit:{n:'Rabbit',f:'Monsters/New Art/(OPNCRL024)Rabbit',k:'m',el:'Dark',ty:'Wildlife',p:0,a:0,th:'Normal Summon: ATK +1 ในเทิร์นนี้ · ถูกสังเวยแล้วไป Bones'},
micro:{n:'Micro Bot',f:'Monsters/New Art/(OPNCRL012)Micro Bot',k:'m',el:'Dark',ty:'Cyber',p:0,a:0,th:'ใช้สังเวยเพื่ออัญเชิญ Cyber: ตัวนั้น ATK +1 ในเทิร์นนี้ · ถูกสังเวยแล้วไป Bones'},
fatcat:{n:'Fat Cat',f:'Monsters/New Art/(OPNCRL021)Fat Cat',k:'m',el:'Wind',ty:'Beast',p:1,a:0,th:'ถูกสังเวยแล้วไป Bones · อยู่บนมือ: ทิ้งใบนี้เพื่อเปิด 5 ใบบนเด็ค เลือกการ์ด Req:None ขึ้นมือ 1 ใบ'},
gator:{n:'Alligator Find Way Home',f:'Monsters/New Art/(OPNCRL022)Alligator Find Way Home',k:'m',el:'Light',ty:'Wildlife',p:0,a:1,th:'ลงจากมือ: นำการ์ดไม่มีคอสต์ 1 ใบจาก Graveyard หรือ Bones กลับเข้าเด็ค · ถูกสังเวยแล้วไป Bones'},
ant:{n:'Soilder Ant',f:'Monsters/New Art/(OPNCRL018)Soilder Ant',k:'m',el:'Fire',ty:'Insect',p:1,a:1,blood:1,th:'เทิร์นเรา: ATK +1 ต่อ Ant แต่ละตัวที่คุมอยู่ · เริ่ม Main ของคู่แข่ง: PROT +1 ต่อ Ant · มี Queen Ant บนสนาม: Special Summon จากมือได้ (ยังไม่มีการ์ด Queen Ant)'},
unarmed:{n:'Unarmed Guy',f:'Monsters/New Art/(OPNCRL008)Unarmed Guy',k:'m',el:'Earth',ty:'Human',p:0,a:2,blood:1,th:'อัญเชิญ: PROT +1 และ ATK +1 จนถึงเริ่มเทิร์นถัดไปของเรา · เทิร์นละครั้ง: มี H.R Guy บนสนาม Special Summon จากมือได้'},
pocket:{n:'Pocket Bot',f:'Monsters/New Art/(OPNCRL020)Pocket Bot',k:'m',el:'Light',ty:'Cyber',p:1,a:1,blood:1,th:'นับเป็น 3 Blood เมื่อถูกสังเวย · ลง Graveyard: นำ "Bot" 1 ใบจาก Graveyard หรือ Bones ขึ้นมือ'},
wheel:{n:'Wheelchair Spirit',f:'Monsters/New Art/(OPNCRL014)Wheelchair Spirit',k:'m',el:'Wind',ty:'Spirit',p:0,a:2,blood:1,th:'อัญเชิญจาก Graveyard: ATK +2 ในเทิร์นนี้ · เทิร์นละครั้ง: คู่แข่งประกาศโจมตี ส่งใบนี้และตัวที่โจมตีไป Void'},
roomba:{n:'Roomba Bot',f:'Monsters/New Art/(OPNCRL023)Roomba Bot',k:'m',el:'Wind',ty:'Cyber',p:1,a:1,blood:1,th:'เทิร์นละครั้ง: อัญเชิญแล้วทำลาย Trap/Magic คู่แข่ง 1 ใบ · ถูกทำลาย: ทำลาย Trap/Magic คู่แข่ง 1 ใบ'},
hellborn:{n:'Hellborn',f:'Monsters/New Art/(OPNCRL001)Hellborn',k:'m',el:'Fire',ty:'Pyro',p:1,a:2,blood:2,th:'ถูกคู่แข่งทำลาย: เลือกมอนสเตอร์คู่แข่ง 2 ตัว PROT -1 จนถึงเทิร์นถัดไปของคู่แข่ง · ลงจากมือ: ATK +2 จนกว่าจะออกจากสนาม · ถูกสังเวยด้วย Ability ของ Hell Blade: ได้ 2 Mana'},
hblade:{n:'Hell Blade',f:'Monsters/New Art/(OPNCRL002)Hell Blade',k:'m',el:'Fire',ty:'Pyro',p:3,a:4,blood:4,th:'มี Hellborn บนสนาม: สังเวยมันเพื่อ Special Summon ใบนี้จากมือ · ATK +1 ต่อมอนสเตอร์คู่แข่งที่ใบนี้ทำลาย จนกว่าจะออกจากสนาม · Skill (2 Mana) เทิร์นละครั้ง: ทำลาย Magic หรือ Trap 1 ใบบนสนาม · เทิร์นละครั้ง: ถูกทำลายแล้ว Special Summon Hellborn 1 ใบจาก Graveyard ได้'},
afgan:{n:'Afgan Bot',f:'Monsters/New Art/(OPNCRL010)Afgan Bot',k:'m',el:'Earth',ty:'Cyber',p:1,a:1,blood:1,th:'Sacrifice Summon โดยใช้ Bot: PROT +1 และ ATK +1 จนจบเทิร์นถัดไปของเรา · อยู่บนมือ: มี Bot หรือ Clanker บนสนาม ทิ้งใบนี้เพื่อให้ Bot/Clanker 1 ตัว ATK +1 จนกว่าจะออกจากสนาม'},
delivery:{n:'Delivery Bot',f:'Monsters/New Art/(OPNCRL011)Delivery Bot',k:'m',el:'Earth',ty:'Cyber',p:1,a:0,th:'ถูกสังเวยเพื่ออัญเชิญ Bot หรือ Clanker: นับเป็น 2 Blood'},
chef:{n:'Chef',f:'Monsters/New Art/(OPNCRL026)Chef',k:'m',el:'Fire',ty:'Human',p:1,a:2,blood:2,th:'เริ่ม Standby: Counter +1 · Skill (4 Counter): ส่งมอนสเตอร์ที่ใช้ไม่เกิน 2 Blood ไป Bones แล้วหยิบ Jerky จากเด็ค (ยังไม่มีการ์ด Jerky)'},
albert:{n:'The Joyful Doll: Albert',f:'Monsters/New Art/(OPNCRL005)The Joyful Doll Albert',k:'m',el:'Dark',ty:'Fairy',p:2,a:0,blood:1,th:'ลงจากมือ: หยิบ "Doll" 1 ใบจากเด็ค · อยู่ใน Void: ส่งใบนี้ไป Remove เพื่อชุบ Doll จาก Graveyard/Void'},
worker:{n:'Underpaid Worker',f:'Monsters/New Art/(OPNCRL016)Underpaid Worker',k:'m',el:'Dark',ty:'Human',p:1,a:1,blood:1,th:'อัญเชิญ: เลือกรับ 1 HP, 2 Mana หรือ 2 Counter · Standby ของเรา: เลือกรับ 1 Mana หรือ 1 Counter'},
armed:{n:'Armed Roomba Bot',f:'Monsters/New Art/(OPNCRL027)Armed Roomba Bot',k:'m',el:'Wind',ty:'Cyber',p:1,a:2,blood:2,th:'ลงโดยใช้ Roomba Bot: ATK +1 และได้ Piercing จนกว่าจะออกจากสนาม · มี Roomba Bot บนสนาม: สังเวย Roomba Bot เพื่อ Special Summon ใบนี้จากมือ'},
unexa:{n:'Unexa AI Bot',f:'Monsters/New Art/(OPNCRL019)Unexa AI Bot',k:'m',el:'Dark',ty:'Cyber',p:2,a:2,blood:2,th:'Sacrifice Summon: หยิบ "Bot" 1 ใบจากเด็ค · เทิร์นละครั้ง: อยู่ใน Graveyard Sacrifice Summon ใบนี้ได้ (2 Blood)'},
bird:{n:'The Big White Bird',f:'Monsters/New Art/(OPNCRL013)The Big White Bird',k:'m',el:'Light',ty:'Wings Beast',p:3,a:0,blood:2,th:'คู่แข่งต้องโจมตีนกตัวนี้ก่อน · ถูกทำลาย: เพื่อน 1 ตัวได้ PROT +2 ในเทิร์นนี้'},
notw:{n:'Not A Waifu',f:'Monsters/New Art/(OPNCRL025)Not A Waifu',k:'m',el:'Dark',ty:'Spirit',p:2,a:2,blood:2,th:'เทิร์นละครั้ง: ลงจากมือแล้วนำ Trap 1 ใบจาก Graveyard ขึ้นมือ · เทิร์นละครั้ง: Spirit ลง Graveyard ได้ PROT +1 จนถึงเริ่มเทิร์นถัดไปของเรา'},
hr:{n:'H.R Guy',f:'Monsters/New Art/(OPNCRL009)H.R Guy',k:'m',el:'Light',ty:'Human',p:3,a:1,blood:3,th:'เริ่มทุกเทิร์น: Counter +1 · อัญเชิญ: หยิบมอนสเตอร์ "Guy" ไม่เกิน 2 Blood จากเด็คขึ้นมือ · Skill (3 Counter): ส่งมอนสเตอร์ 1 ตัวกลับมือเจ้าของ · มี The Tower บนสนาม: Special Summon จากมือ (ยังไม่มีการ์ด The Tower)'},
bob:{n:'The Blue Doll: Bob',f:'Monsters/New Art/(OPNCRL017)The Blue Doll Bob',k:'m',el:'Light',ty:'Fairy',p:3,a:2,blood:3,th:'อัญเชิญ: "Doll" ทุกตัวบนสนามได้ ATK +1 จนกว่าใบนี้จะออกจากสนาม · Skill (3 Mana): ATK +1 ต่อ Doll ทุก 3 ใบบนสนามและ Graveyard ของเรา ใช้ซ้ำได้ · เทิร์นละครั้ง: Doll ตัวอื่นกำลังจะถูกทำลายจากการโจมตี ใบนี้รับแทนและไม่ถูกทำลาย'},
priest:{n:'Husbando: The Priest',f:'Monsters/New Art/(OPNCRL007)Husbando The Priest',k:'m',el:'Light',ty:'Human',p:2,a:3,blood:3,th:'เริ่ม Standby: Mana +1 · Skill (3 Mana): Undead, Shadows, Spirit, Fiend PROT -1 · สู้กับเผ่าเหล่านี้: PROT และ ATK x2 · ถูกคู่แข่งทำลาย: หยิบ Magic 1 ใบจากเด็ค'},
maid:{n:'Magical Maid Waifu',f:'Monsters/New Art/(OPNCRL004)Magical Maid Waifu',k:'m',el:'Light',ty:'Fiend',p:3,a:1,blood:3,th:'เริ่ม Standby: Mana +1 · Skill (3 Mana): ให้มอนสเตอร์เรา 1 ตัวโจมตีได้ 2 ครั้ง หรือลด PROT เป้าหมาย 1 · ใช้ Skill แล้วใบนี้โจมตีไม่ได้ในเทิร์นนี้'},
cutest:{n:'Cutest Waifu',f:'Monsters/New Art/(OPNCRL003)Cutest Waifu',k:'m',el:'Fire',ty:'Pyro',p:1,a:1,bones:3,th:'นับเป็น 2 Blood เมื่อถูกสังเวย · ถูกสังเวยหรือทำลายแล้วไป Bones และนับเป็น 3 Bones'},
shark:{n:'Big Shark',f:'Monsters/New Art/(OPNCRL006)Big Shark',k:'m',el:'Water',ty:'Fish',p:4,a:4,blood:4,th:'โจมตี: PROT เป้าหมาย -1 ในเทิร์นนี้ · เทิร์นละครั้ง: กำลังจะถูกทำลาย ส่ง Master Baiter จาก Graveyard ไป Remove แทน · Skill (2 Mana เทิร์นละครั้ง): ATK +1 ในเทิร์นนี้ · ลงด้วย Master Baiter: PROT +1 และ ATK +1 จนกว่าจะออกจากสนาม'},
fish:{n:'Very Black Very Long Fish',f:'Monsters/New Art/(OPNCRL015)Very Black Very Long Fish',k:'m',el:'Dark',ty:'Fish',p:3,a:5,blood:4,th:'โจมตี: PROT เป้าหมาย -1 · Quick-Skill: ทิ้ง 1 ใบเพื่อลด ATK มอนสเตอร์คู่แข่งทั้งหมด 1 · มี Master Baiter ที่เปิดแล้วบนสนามเรา: ส่งมันลง Graveyard เพื่อ Special Summon ใบนี้จากมือ'},
dog:{n:'.50Cal Boston Bot Dog',f:'Monsters/New Art/(OPNCRL028).50Cal Boston Bot Dog',k:'s',el:'Dark',ty:'Cyber',p:4,a:6,blood:5,pierce:1,th:'Piercing · Skill (เทิร์นละครั้ง): ทำลายการ์ดบนสนาม 1 ใบ แล้วโจมตีไม่ได้ในเทิร์นนี้ · ถูกทำลาย: Special Summon Boston Bot Dog จากมือ Graveyard หรือ Void (ยังไม่มีการ์ดนี้)'},
wbob:{n:'The Wrath Blue Doll: Bob',f:'Monsters/New Art/(OPNCRL044)The Wrath Blue Doll Bob',k:'s',el:'Dark',ty:'Fairy',p:5,a:4,blood:5,th:'โจมตีได้ 2 ครั้งต่อเทิร์น · ทำลายมอนสเตอร์ของคู่แข่ง: ATK +1 จนกว่าใบนี้จะออกจากสนาม · Skill (2 Mana): ATK +1 ต่อ Doll ทุก 2 ใบบนสนามและ Graveyard ของเรา จนจบเทิร์น · เทิร์นละครั้ง อยู่บนมือ: ถ้ามี The Blue Doll: Bob บนสนาม ส่งมันไป Remove เพื่อ Special Summon ใบนี้'},
eye:{n:'The Purple Eye',f:'Monsters/New Art/(OPNCRL029)The Purple Eye',k:'s',el:'Dark',ty:'Shadows',p:4,a:4,blood:5,th:'อัญเชิญ: ส่งการ์ดอื่นทุกใบบนสนามไป Void แล้วได้ ATK +1 ต่อการ์ดใน Void ทั้งหมด · ทำลายมอนสเตอร์จากการต่อสู้: โจมตีได้อีกครั้ง (เทิร์นละครั้ง) · Quick-Skill: ทิ้งการ์ด 1 ใบจากมือไป Void · มีการ์ดใน Void 5 ใบ: ส่งไป Remove เพื่อ Special Summon จากมือ'},
clanker:{n:'Clanker Beyond the Clanker',f:'Monsters/New Art/(OPNCRL030)Clanker Beyond the Clanker',k:'s',el:'Dark',ty:'Cyber',p:4,a:2,blood:6,th:'ATK +1 ต่อการ์ด Cyber หรือ Machine บนสนาม Graveyard และ Bones ของเรา · โจมตีเพิ่มได้ 1 ครั้งต่อ Cyber/Machine ทุก 3 ใบใน Graveyard และ Bones · กำลังจะถูกทำลาย: ส่ง Cyber/Machine 3 ใบจากสนาม Graveyard หรือ Bones ไป Remove แทน · อยู่บนมือ: ส่ง Cyber/Machine 6 ตัวไป Remove เพื่อ Special Summon'},
buylow:{n:'Buy Low Sell High',f:'Monsters/New Art/(OPNCRL038)Buy Low Sell High',k:'g',ty:'Normal Magic',th:'จั่ว 3 ใบ แล้วส่งจากมือลง Graveyard 1 ใบ และ Bones 1 ใบ'},
hijack:{n:'Hijacker',f:'Monsters/New Art/(OPNCRL031)Hijacker',k:'g',ty:'Normal Magic',th:'จ่าย 3 Mana: ยึดมอนสเตอร์คู่แข่ง 1 ตัว'},
wild4:{n:'The Wild Draw Four',f:'Monsters/New Art/(OPNCRL032)The Wild Draw Four',k:'g',ty:'Normal Magic',th:'จ่าย 4 Mana แล้วเลือกสีลับ 1 สี คู่แข่งเดาได้ 2 ครั้ง · ถูกครั้งแรก: จั่วคนละ 2 ใบ · ถูกครั้งที่สอง: เราจั่ว 3 ใบ คู่แข่งจั่ว 1 ใบ · ไม่ถูกเลย: เราจั่ว 4 ใบ · จั่วจาก Deck หรือ Special Deck ก็ได้'},
cookie:{n:'Cookies',f:'Monsters/New Art/(OPNCRL036)Cookies',k:'g',ty:'Consumable',th:'ทอย D6 แล้วเลือกรับ HP หรือ Mana เท่ากับแต้มที่ทอยได้'},
rock:{n:'Throwable Rock',f:'Monsters/New Art/(OPNCRL034)Throwable Rock',k:'e',ty:'Equipment',th:'ติดตั้งให้มอนสเตอร์ 1 ตัว · ส่งจากสนามลง Graveyard เพื่อทำลายมอนสเตอร์ 1 ตัว ยกเว้นตัวที่ติดตั้งอยู่'},
stick:{n:'Stick',f:'Monsters/New Art/(OPNCRL033)Stick',k:'e',ty:'Equipment',th:'ติดตั้ง: ATK +1 จนกว่าใบนี้จะออกจากสนาม'},
chair:{n:'Plastic Chair',f:'Monsters/New Art/(OPNCRL035)Plastic Chair',k:'e',ty:'Equipment',th:'ติดตั้ง: ถ้ามอนสเตอร์ตัวนั้นกำลังจะถูกทำลาย ทำลายใบนี้แทน'},
flare:{n:'.50Cal Flare Gun',f:'Monsters/New Art/(OPNCRL037).50Cal Flare Gun',k:'e',ty:'Equipment',th:'ติดตั้ง: ATK ของมอนสเตอร์ตัวนั้นเป็น 99 โจมตีผู้เล่นโดยตรงไม่ได้ และใช้ Piercing ไม่ได้ · ตัวที่ติดตั้งชนะการต่อสู้: ส่งมอนสเตอร์ที่แพ้ไป Remove แทนการทำลาย แล้วส่งใบนี้กับตัวที่ติดตั้งไป Remove ด้วย'},
lego:{n:'Lego Brick',f:'Monsters/New Art/(OPNCRL040)Lego Brick',k:'t',ty:'Normal Trap',th:'เมื่อมอนสเตอร์ประกาศโจมตี: ทำลายตัวนั้น'},
baiter:{n:'Master Baiter',f:'Monsters/New Art/(OPNCRL041)Master Baiter',k:'t',ty:'Normal Trap',th:'หงายเพื่อยกเลิกการโจมตี · โดนประกาศโจมตีอีกครั้งตอนหงายอยู่: ทำลายใบนี้ แล้วลง Big Shark จากมือได้'},
cookies:{n:'Cookies Box',f:'Monsters/New Art/(OPNCRL039)Cookies Box',k:'t',ty:'Normal Trap',th:'มอนสเตอร์ของเรากำลังจะถูกทำลายจากการต่อสู้: ตัวนั้นไม่ถูกทำลาย แล้วหยิบ Cookies หรือ Needles 1 ใบจากเด็ค'},
needles:{n:'The Needles',f:'Monsters/New Art/(OPNCRL042)The Needles',k:'g',ty:'Quick-Magic',quick:1,th:'Quick-Magic (3 Mana): มอนสเตอร์ทุกตัวของคู่แข่งมี ATK และ PROT เหลือครึ่งเดียวในเทิร์นนี้ · ใช้ได้ใน Main หรือ Setup หรือหมอบไว้แล้วใช้ตอนคู่แข่งประกาศโจมตี'},
needles2:{n:'The Needles',f:'Monsters/New Art/(SPC001)The Needles',alt:'needles'},
luck:{n:'Test My Luck',f:'Monsters/New Art/(OPNCRL043)Test My Luck',k:'t',ty:'Normal Trap',th:'ยกเลิกการโจมตี แล้วทุกคนทอย D6 ฝ่ายที่แต้มต่ำกว่าเสียการ์ดบนสนามทั้งหมด'},
forgot:{n:'I Forgot That Sorry',f:'Monsters/New Art/(OPNCRL045)I Forgot That Sorry',k:'t',ty:'Normal Trap',th:'คู่แข่งเปิดใช้การ์ด Magic (รวม Quick-Magic และ Equip): ยกเลิกแล้วทำลายใบนั้น จากนั้นส่งใบนี้ลง Graveyard'},
readit:{n:'Read It',f:'Monsters/New Art/(OPNCRL046)Read It',k:'g',ty:'Quick-Magic',quick:1,th:'Quick-Magic (6 Mana): เลือกการ์ดบนสนามของเรา 1 ใบ ไม่ได้รับผลจากการ์ดใบอื่นในเทิร์นนี้ · คู่แข่งใช้ I Forgot That Sorry: ใช้ใบนี้ได้ฟรี · ใช้ได้ใน Main หรือ Setup หรือหมอบไว้แล้วใช้ในเทิร์นคู่แข่ง'}
};
for(const id in CARDS){const c=CARDS[id];if(c.alt){CARDS[id]={...CARDS[c.alt],f:c.f,alt:c.alt}}CARDS[id].id=id}
// ชื่อเดียวกัน = การ์ดใบเดียวกัน ต่างแค่ภาพ (นับจำนวน, ban list และเอฟเฟกต์ร่วมกัน)
const ARTS={};for(const id in CARDS){const c=CARDS[id],k=c.n.trim().toLowerCase();(ARTS[k]??=[]).push(id);c.base=ARTS[k][0];if(c.base!==id)c.alt=c.base}
const artsOf=d=>ARTS[d.n.trim().toLowerCase()];
const isMon=d=>d.k==='m'||d.k==='s';
const isFree=d=>isMon(d)&&!d.blood&&!d.bones;
const maxCopies=d=>isFree(d)?5:3;
const MODES={normal:{name:'Normal match',min:40,max:60,smax:30,hps:[9,12,15,18],cap:18},quick:{name:'Quick match',min:20,max:40,smax:12,hps:[6],cap:6}};
// Standard ใช้ ban list, Ultimate ปลดล็อกทุกใบ
const FORMATS={standard:'Standard',ultimate:'Ultimate'};
// จำนวนสูงสุดต่อเด็คใน Standard: 0 = แบน, 1 หรือ 2 = จำกัด, ไม่อยู่ในรายการ = ใส่ได้เต็มจำนวน
const BANS={hijack:1,dog:1,pocket:1,lego:2};
const cleanBans=o=>{const r={};for(const id in o||{})if(Object.hasOwn(CARDS,id)&&!CARDS[id].alt){const n=o[id];if(Number.isInteger(n)&&n>=0&&n<maxCopies(CARDS[id]))r[id]=n}return r};
const limitOf=(d,fmt,bans)=>fmt==='standard'&&bans&&bans[d.base]!=null?Math.min(maxCopies(d),bans[d.base]):maxCopies(d);
const GONE={shark2:'shark',cutest2:'cutest',cutest3:'cutest',maid2:'maid',maid3:'maid',albert2:'albert',priest2:'priest'};
const STARTERS=[
{id:'starter1',name:'OPDST Starter',main:{rabbit:4,micro:4,fatcat:4,cutest:2,notw:2,ant:3,unarmed:2,pocket:1,wheel:2,roomba:2,chef:2,bird:1,unexa:1,armed:1,maid:1,fish:1,shark:1,baiter:3,luck:1,lego:1,buylow:1},special:{dog:1,eye:2}},
{id:'starter2',name:'Priest and Friends',main:{gator:5,rabbit:5,micro:5,cutest:3,albert:3,hr:2,priest:3,maid:1,ant:3,unarmed:2,rock:3,lego:2,buylow:3},special:{dog:1,eye:1}},
{id:'starter3',name:'OPDST Original (Ultimate)',main:{rabbit:4,micro:4,fatcat:4,cutest:2,notw:2,ant:3,unarmed:2,pocket:2,wheel:2,roomba:2,chef:1,bird:1,unexa:1,armed:1,maid:1,fish:1,shark:1,baiter:3,luck:1,hijack:1,buylow:1},special:{dog:2,eye:2}},
{id:'starter4',name:'Clanker Bots',main:{micro:5,rabbit:5,fatcat:5,gator:3,cutest:3,pocket:1,roomba:3,armed:3,unexa:3,maid:2,buylow:3,lego:2,baiter:2},special:{clanker:3,dog:1}}];
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
function deckErrors(d,mode,fmt='ultimate',bans=BANS){const m=MODES[mode],e=[],n=sum(d.main),s=sum(d.special),by={};
 if(n<m.min)e.push(`${L('Deck ขาดอีก')} ${N(m.min-n)}`);if(n>m.max)e.push(`${L('Deck เกิน')} ${N(n-m.max)}`);if(s>m.smax)e.push(`${L('Special Deck เกิน')} ${N(s-m.smax)}`);
 for(const [id,q] of [...Object.entries(d.main),...Object.entries(d.special)]){const c=CARDS[id];by[c.base]=(by[c.base]||0)+q}
 for(const b in by){const l=limitOf(CARDS[b],fmt,bans);if(by[b]>l)e.push(l?`${CARDS[b].n} ${L('เกิน')} ${N(l)}`:`${CARDS[b].n} ${L('ถูกแบนใน Standard')}`)}return e}
