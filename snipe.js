// .50Cal Boston Bot Dog: ปืนโฮโลแกรม 3D เล็งและยิงการ์ดที่เลือก (โหลด three.js เฉพาะตอนใช้ครั้งแรก)
const Snipe={p:null,
 js(s){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)})},
 load(){return this.p||=(async()=>{if(!window.THREE)await this.js('lib/three.min.js');if(!THREE.GLTFLoader)await this.js('lib/GLTFLoader.js');
  if(!window.RIFLE_GLB)await this.js('models/rifle_holo.js');const bin=Uint8Array.from(atob(RIFLE_GLB),c=>c.charCodeAt(0)).buffer,g=await new THREE.GLTFLoader().parseAsync(bin,''),gun=g.scene;
  gun.traverse(o=>{if(o.isMesh){const m=o.material;m.transparent=true;m.depthWrite=false;m.blending=THREE.AdditiveBlending;m.color.set(0);m.emissive.set(0xffffff);m.emissiveIntensity=1.5;m.side=THREE.FrontSide}});
  const r=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});r.setPixelRatio(1);r.setClearColor(0,0);r.domElement.className='snipe gun';
  const box=new THREE.Box3().setFromObject(gun),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,-2000,2000);sc.add(gun);
  // อุ่นเครื่อง: คอมไพล์ shader และอัปโหลด texture ล่วงหน้า ไม่ให้กระตุกตอนยิงครั้งแรก
  r.setSize(64,64);r.compile(sc,cam);r.render(sc,cam);return{r,gun,sc,cam,len:box.max.x-box.min.x,muz:box.min.x}})().catch(e=>{console.warn('snipe',e);this.p=null;return null})},
 async run(a,b,sp=1){if(!a||!b)return;const T=await Promise.race([this.load(),new Promise(r=>setTimeout(()=>r(null),5000))]);if(!T)return;
  const{r,gun,sc,cam,len,muz}=T,W=innerWidth;
  const ax=a.left+a.width/2,ay=a.top+a.height/2,bx=b.left+b.width/2,by=b.top+b.height/2,
   k=Math.min(Math.max(W*.24,260),520)/len,ang=Math.atan2(-(by-ay),bx-ax),right=bx>ax,
   // ปืนลอยเหนือการ์ด Dog เล็กน้อย ห่างจากเป้าไปทางตรงข้าม
   ox=ax,oy=ay-a.height*.15;gun.scale.setScalar(k);
  // วาดเฉพาะกรอบรอบปืน ไม่ใช่ทั้งจอ
  const h=Math.ceil(len*k*.62+40),cv=r.domElement;r.setSize(2*h,2*h);Object.assign(cam,{left:ox-h,right:ox+h,top:-oy+h,bottom:-oy-h});cam.updateProjectionMatrix();
  cv.style.left=ox-h+'px';cv.style.top=oy-h+'px';document.querySelector('#fx').append(cv);
  const E=t=>t<0?0:t>1?1:1-(1-t)**3,mats=[];gun.traverse(o=>o.isMesh&&mats.push(o.material));
  const D=2000/sp,t0=performance.now();let shot=false;
  await new Promise(done=>{const f=now=>{const t=(now-t0)/D;
    const ap=E(t/.22),aim=E((t-.17)/.38),out=E((t-.825)/.175),a0=ang+(right?.9:-.9),az=a0+(ang-a0)*aim,
     back=t>.62&&t<.84?Math.sin(Math.min(1,(t-.62)/.03)*Math.PI/2)*(1-(t-.62)/.22)*26:0;
    // ปากกระบอกอยู่ทางแกน -X ของโมเดล: หมุน Z ให้ -X ชี้ไปที่เป้า มองจากด้านบน (พลิกให้ด้านบนของปืนหันเข้าหากล้อง)
    gun.position.set(ox-Math.cos(az)*back,-oy-Math.sin(az)*back,0);
    gun.rotation.set(Math.PI/2,(1-ap)*1.4,az+Math.PI,'ZYX');
    const fl=t<.22?(Math.random()<.35?.4:1):1,op=ap*fl*(1-out);mats.forEach(m=>m.opacity=op);
    r.render(sc,cam);
    if(!shot&&t>=.62){shot=true;const mx=ox+Math.cos(ang)*(-muz*k),my=oy-Math.sin(ang)*(-muz*k);Snipe.blast(mx,my,bx,by,sp)}
    if(t<1)requestAnimationFrame(f);else done()};requestAnimationFrame(f)});
  cv.remove()},
 warm(){(window.requestIdleCallback||setTimeout)(()=>this.load(),{timeout:3000})},
 blast(mx,my,bx,by,sp){const fx=document.querySelector('#fx'),s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','snipe');s.setAttribute('width','100%');s.setAttribute('height','100%');
  s.innerHTML=`<line x1="${mx}" y1="${my}" x2="${bx}" y2="${by}" stroke="#bff" stroke-width="5" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="22" fill="#dff"/><circle cx="${bx}" cy="${by}" r="30" fill="none" stroke="#7ef" stroke-width="6"/>`;
  fx.append(s);s.animate([{opacity:1},{opacity:0}],{duration:420/sp,easing:'ease-out'}).onfinish=()=>s.remove()}};
