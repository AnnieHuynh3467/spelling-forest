/* ============ SPELLING FOREST — 3D WORLD (Three.js r128) ============ */
var World=(function(){
'use strict';
const W={ok:false};
if(typeof THREE==='undefined'){return W;}
const T=THREE;
let renderer,scene,camera,clock,player,cat,sunLight,hemi,ray=new T.Raycaster(),sky;
let yaw=0,pitch=0.32,dist=8,view='third',lookUp=false,lookAmt=0,inputOn=true,low=false;
const keys={},joy={x:0,y:0};
const clickables=[],stations={},trunks=[],sway=[],lightShafts=[];
const cbs={};
let petals,petalData=[],grass,bloom,bloomShown=0,celebrateT=0,catLook='tuxedo',catMats=null,catParts={};
let moveTarget=null,marker=null,movedOnce=false,lastProx=null,frame=0,tipEl=null,mini=null,ZDEF=[],zoneState={};
const tmp=new T.Object3D(),tmpC=new T.Color();
function emit(e,a){cbs[e]&&cbs[e](a);}
W.on=(e,f)=>{cbs[e]=f;};

/* ---------- seeded random ---------- */
let seed=20261203;
function rand(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const rr=(a,b)=>a+rand()*(b-a),rp=a=>a[Math.floor(rand()*a.length)];

/* ---------- materials ---------- */
const lam=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
const flat=(c,o)=>new T.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:4,specular:'#141414'},o||{}));
const M={bark:flat('#5b4330'),barkDark:flat('#3e2e22'),barkLight:flat('#8a6b4f'),stone:flat('#a9a79c'),wood:flat('#9a6a43'),roof:flat('#3f4a4a'),wall:flat('#efe6d4'),
  white:lam('#ffffff'),inst:flat('#ffffff'),instSmooth:lam('#ffffff'),leafDark:flat('#2f6b3a'),path:lam('#b89d72'),water:new T.MeshPhongMaterial({color:'#5fb4e0',shininess:90,transparent:true,opacity:.88})};

/* ---------- helpers ---------- */
function inst(geo,mat,n,tag,cast){const m=new T.InstancedMesh(geo,mat,n);m._n=0;m._cap=n;if(tag)m.userData=tag;if(cast&&!low)m.castShadow=true;m.receiveShadow=false;return m;}
function addInst(m,x,y,z,sx,sy,sz,rx,ry,rz,color){tmp.position.set(x,y,z);tmp.rotation.set(rx||0,ry||0,rz||0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();if(m._n>=m._cap)return;m.setMatrixAt(m._n,tmp.matrix);if(color){tmpC.set(color);m.setColorAt(m._n,tmpC);}m._n++;}
function done(m){m.count=Math.min(m._n,m._cap);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m;}
function finish(m,click){done(m);scene.add(m);if(click)clickables.push(m);return m;}
function mesh(geo,mat,x,y,z,tag){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(tag)m.userData=tag;return m;}
function distSeg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));const x=ax+t*dx-px,z=az+t*dz-pz;return Math.sqrt(x*x+z*z);}

/* ---------- layout ---------- */
const STATION={letters:[0,-34],names:[29,-16],numbers:[28,16],codes:[0,31],form:[-29,16],trap:[-29,-16]};
let riverPts=[];
const FEATURES={pond:[8,14,4.2],hydrangea:[-7,12],frangipani:[8,-13],sunflower:[19,0],banyan:[-7,-12]};
function blocked(x,z,pad){
  if(Math.hypot(x,z)<10)return true;
  for(const k in STATION){const s=STATION[k];if(Math.hypot(x-s[0],z-s[1])<11+(pad||0))return true;if(distSeg(x,z,0,0,s[0],s[1])<3.6)return true;}
  for(const p of riverPts)if(Math.hypot(x-p.x,z-p.z)<5.2)return true;
  for(const k in FEATURES){const f=FEATURES[k];if(Math.hypot(x-f[0],z-f[1])<6.5)return true;}
  return false;
}

/* ================= BUILD ================= */
function build(zones){
  ZDEF=zones;
  scene=new T.Scene();
  scene.fog=new T.Fog('#cfe8de',30,low?95:135);
  // sky dome
  const skyGeo=new T.SphereGeometry(400,24,12);
  const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#3f9ee0')},mid:{value:new T.Color('#9fd3f2')},bot:{value:new T.Color('#dff3ea')}},
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.25?mix(mid,top,smoothstep(0.25,0.9,h)):mix(bot,mid,smoothstep(-0.05,0.25,h));gl_FragColor=vec4(c,1.0);}'});
  sky=new T.Mesh(skyGeo,skyMat);scene.add(sky);
  hemi=new T.HemisphereLight('#d8efff','#3d6b38',0.85);scene.add(hemi);
  sunLight=new T.DirectionalLight('#fff0d0',0.95);sunLight.position.set(30,60,20);
  sunLight.castShadow=!low;sunLight.shadow.mapSize.set(1024,1024);const sc=sunLight.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=160;sunLight.shadow.bias=-0.0015;
  scene.add(sunLight);scene.add(sunLight.target);

  // river curve
  const curve=new T.CatmullRomCurve3([new T.Vector3(92,0,-6),new T.Vector3(60,0,4),new T.Vector3(40,0,18),new T.Vector3(34,0,30),new T.Vector3(30,0,52),new T.Vector3(36,0,92)]);
  riverPts=curve.getSpacedPoints(90);

  buildGround();buildPaths();buildRiver(curve);
  buildForest();buildBanyan();
  buildLetterGrove();buildPeachGarden();buildCourtyard();buildFormClearing();buildThicket();
  buildFrangipani();buildHydrangea();buildSunflowers();buildPond();
  buildStations();buildBloom();buildPetals();buildShafts();
  buildPlayer();buildCat();
}
function buildGround(){
  const g=new T.PlaneGeometry(260,260,90,90);g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,cols=[];const a=new T.Color('#4a8a3c'),b=new T.Color('#6aa64b'),d=new T.Color('#2b5228'),c=new T.Color();
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);
    const n=(Math.sin(x*.11)+Math.sin(z*.13+1.3)+Math.sin((x+z)*.07))*0.18+0.5;
    c.copy(a).lerp(b,Math.max(0,Math.min(1,n)));
    const td=Math.hypot(x-STATION.trap[0],z-STATION.trap[1]);if(td<16)c.lerp(d,(1-td/16)*0.75);
    const r=Math.hypot(x,z);if(r>95)c.lerp(d,Math.min(1,(r-95)/30));
    cols.push(c.r,c.g,c.b);}
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;scene.add(m);
  // grass tufts
  grass=inst(new T.ConeGeometry(.12,.7,4),M.inst,1400);
  for(let i=0;i<1400;i++){const x=rr(-90,90),z=rr(-90,90);if(Math.hypot(x,z)>92)continue;
    let onPath=false;for(const k in STATION){const s=STATION[k];if(distSeg(x,z,0,0,s[0],s[1])<1.6)onPath=true;}if(onPath)continue;
    addInst(grass,x,.3,z,1,rr(.6,1.4),1,rr(-.2,.2),0,rr(-.2,.2),rp(['#4f9a42','#6db54e','#3d8a3c','#8cc95e']));}
  finish(grass);
}
function buildPaths(){
  for(const k in STATION){const s=STATION[k];const L=Math.hypot(s[0],s[1]);
    const p=new T.Mesh(new T.PlaneGeometry(2.8,L),M.path);p.rotation.x=-Math.PI/2;p.rotation.z=Math.atan2(s[0],s[1]);
    // plane local Y aligns along (sin, cos) after rotation; rotate so it points from 0 to station
    p.position.set(s[0]/2,0.03,s[1]/2);p.receiveShadow=true;scene.add(p);
    const c=new T.Mesh(new T.CircleGeometry(4.2,28),M.path);c.rotation.x=-Math.PI/2;c.position.set(s[0],0.035,s[1]);c.receiveShadow=true;scene.add(c);}
  const c0=new T.Mesh(new T.CircleGeometry(7,32),M.path);c0.rotation.x=-Math.PI/2;c0.position.y=0.03;c0.receiveShadow=true;scene.add(c0);
}
function buildRiver(curve){
  const pts=curve.getSpacedPoints(160),pos=[],idx=[];
  pts.forEach((p,i)=>{const t=curve.getTangentAt(i/160);const nx=-t.z,nz=t.x,w=3.2+Math.sin(i*.2)*.4;pos.push(p.x+nx*w,.06,p.z+nz*w,p.x-nx*w,.06,p.z-nz*w);if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,M.water);m.receiveShadow=true;scene.add(m);W._water=m;
  // banks + stepping stones near station
  const stones=inst(new T.DodecahedronGeometry(.7,0),M.stone,60,null,true);
  pts.forEach((p,i)=>{if(i%3)return;const t=curve.getTangentAt(i/160);const nx=-t.z,nz=t.x;[1,-1].forEach(s=>addInst(stones,p.x+nx*3.8*s+rr(-.3,.3),.1,p.z+nz*3.8*s,rr(.5,1),.35,rr(.5,1),0,rr(0,3),0,rp(['#9e9c90','#b8b5a8','#8a887d'])));});
  finish(stones);
  // crossing stones near Number River station
  const near=riverPts.reduce((b,p)=>{const d=Math.hypot(p.x-STATION.numbers[0],p.z-STATION.numbers[1]);return d<b.d?{d,p}:b;},{d:1e9}).p;
  const dx=near.x-STATION.numbers[0],dz=near.z-STATION.numbers[1],L=Math.hypot(dx,dz);
  const step=inst(new T.CylinderGeometry(.75,.85,.3,8),M.stone,8,null,true);
  for(let i=0;i<7;i++){const f=(L-3.6+i*1.2)/L;addInst(step,STATION.numbers[0]+dx*f+rr(-.2,.2),.15,STATION.numbers[1]+dz*f+rr(-.2,.2),1,1,1,0,rr(0,2),0,'#c9c4b4');}
  finish(step);
}
function treeAt(trunkM,canM,x,z,h,r,colors,blobs){
  addInst(trunkM,x,h/2,z,r,h,r,0,rr(0,6),0);
  trunks.push([x,z,r*0.9+.2]);
  for(let i=0;i<blobs;i++){const s=rr(2.4,4.2)*(h/13);addInst(canM,x+rr(-2,2)*(h/13),h+rr(-1.6,1.8),z+rr(-2,2)*(h/13),s,s*rr(.75,1),s,rr(0,3),rr(0,3),0,rp(colors));}
}
function buildForest(){
  const n=low?150:230;
  const trunkGeo=new T.CylinderGeometry(.55,1,1,7),canGeo=new T.IcosahedronGeometry(1,1);
  const oakT=inst(trunkGeo,M.bark,n,{kind:'flora',id:'oak'},true),oakC=inst(canGeo,M.inst,n*4,{kind:'flora',id:'oak'},true);
  const mapT=inst(trunkGeo,M.barkLight,n,{kind:'flora',id:'maple'},true),mapC=inst(canGeo,M.inst,n*4,{kind:'flora',id:'maple'},true);
  const oakCols=['#3f8f4a','#4fa257','#6cbf5a','#2f7a3f','#8fd16a','#a8de6e'],mapCols=['#7cc45d','#a5d65a','#d9673b','#e8913a','#c9e36a'];
  let placed=0,tries=0;
  while(placed<n&&tries<6000){tries++;const a=rand()*Math.PI*2,r=Math.sqrt(rand())*86+6;const x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(blocked(x,z))continue;
    if(trunks.some(t=>Math.hypot(t[0]-x,t[1]-z)<4.2))continue;
    const h=rr(10,18);
    if(rand()<.17)treeAt(mapT,mapC,x,z,h*.75,rr(.45,.6),mapCols,3);else treeAt(oakT,oakC,x,z,h,rr(.6,.95),oakCols,4);
    placed++;}
  [oakT,oakC,mapT,mapC].forEach(m=>finish(m,true));
}
function hangCluster(m,x,y,z,len,colors){ // hanging cone pointing down
  addInst(m,x,y-len/2,z,1,len,1,Math.PI,rr(0,3),rr(-.08,.08),rp(colors));
}
function buildBanyan(){
  const [x,z]=FEATURES.banyan,tag={kind:'flora',id:'banyan'},g=new T.Group();g.position.set(x,0,z);
  const trunk=new T.Mesh(new T.CylinderGeometry(1.4,2.4,15,9),M.bark);trunk.position.y=7.5;trunk.castShadow=!low;g.add(trunk);
  const roots=inst(new T.CylinderGeometry(.08,.14,1,5),M.barkDark,70);
  for(let i=0;i<120&&roots._n<26;i++){const a=rand()*Math.PI*2,r=rr(2.4,7.5),hh=rr(9,14),wx=x+Math.cos(a)*r,wz=z+Math.sin(a)*r;
    if(Math.hypot(wx,wz)<7.6||Object.values(STATION).some(s=>distSeg(wx,wz,0,0,s[0],s[1])<2.2))continue;addInst(roots,Math.cos(a)*r,hh/2,Math.sin(a)*r,.8,hh,.8,rr(-.05,.05),0,rr(-.05,.05));}
  done(roots);g.add(roots);
  const br=inst(new T.CylinderGeometry(.25,.5,1,6),M.bark,10);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;tmp.position.set(Math.cos(a)*3.5,13,Math.sin(a)*3.5);tmp.rotation.set(0,0,0);tmp.lookAt(Math.cos(a)*9,15,Math.sin(a)*9);tmp.rotateX(Math.PI/2);tmp.scale.set(1,8,1);tmp.updateMatrix();br.setMatrixAt(br._n++,tmp.matrix);}
  done(br);g.add(br);
  const can=inst(new T.IcosahedronGeometry(1,1),M.inst,24,null,true);
  for(let i=0;i<22;i++){const a=rand()*Math.PI*2,r=rr(0,9),s=rr(3,5);addInst(can,Math.cos(a)*r,rr(14,19),Math.sin(a)*r,s,s*.75,s,0,rr(0,3),0,rp(['#3f8f4a','#5aa84f','#7cc45d','#a8de6e','#2f7a3f']));}
  done(can);g.add(can);
  [trunk,roots,can].forEach(o=>{o.userData=tag;clickables.push(o);});
  scene.add(g);trunks.push([x,z,2.6]);
}
/* Letter Grove: wisteria tunnel */
function buildLetterGrove(){
  const [sx,sz]=STATION.letters,tag={kind:'flora',id:'wisteria'};
  const posts=inst(new T.CylinderGeometry(.18,.22,4.4,6),M.barkDark,40,tag,true),beams=inst(new T.BoxGeometry(7.2,.25,.3),M.barkDark,20,tag,true);
  const hang=inst(new T.ConeGeometry(.3,1,6),M.inst,900,tag);
  const cols=['#7a5bd1','#8f6fe0','#a58cf0','#6a4cc4','#c3b0f7','#9b7be6'];
  for(let i=0;i<8;i++){const z=sz+9-i*2.6;[-3.3,3.3].forEach(x=>{addInst(posts,sx+x,2.2,z,1,1,1);trunks.push([sx+x,z,.4]);});addInst(beams,sx,4.4,z,1,1,1);
    for(let k=0;k<26;k++){hangCluster(hang,sx+rr(-3.5,3.5),4.35,z+rr(-1.3,1.3),rr(.8,2.2),cols);}
    for(let k=0;k<12;k++){const side=rand()<.5?-1:1;hangCluster(hang,sx+side*rr(3.1,3.6),4.3,z+rr(-1.3,1.3),rr(1.5,3.2),cols);}}
  // big wisteria tree (reference c)
  const tx=sx+9,tz=sz-6;
  const trunk=mesh(new T.CylinderGeometry(.5,.8,6,7),M.barkDark,tx,3,tz,tag);trunk.rotation.z=.15;trunk.castShadow=!low;scene.add(trunk);clickables.push(trunk);trunks.push([tx,tz,.9]);
  const leaf=inst(new T.IcosahedronGeometry(1,0),M.inst,30,tag,true);
  for(let i=0;i<18;i++){const a=rand()*Math.PI*2,r=rr(0,4);addInst(leaf,tx+Math.cos(a)*r,rr(6,8),tz+Math.sin(a)*r,rr(1.2,2),rr(.8,1.2),rr(1.2,2),0,0,0,rp(['#a9d98a','#c6e8a2','#8cc86c']));}
  for(let i=0;i<190;i++){const a=rand()*Math.PI*2,r=rr(.5,5.5);hangCluster(hang,tx+Math.cos(a)*r,rr(6.2,7.6),tz+Math.sin(a)*r,rr(1.5,4.2),cols);}
  finish(leaf,true);finish(posts,true);finish(beams,true);finish(hang,true);
}
/* Name Garden: peach orchard */
function buildPeachGarden(){
  const [sx,sz]=STATION.names,tag={kind:'flora',id:'peach'};
  const br=inst(new T.CylinderGeometry(.06,.12,1,5),M.bark,120,tag,true),bl=inst(new T.IcosahedronGeometry(.22,0),M.inst,1400,tag);
  const cols=['#f7b6cc','#f39ab8','#fbd3e0','#ec7fa9','#ffe3ec'];
  for(let t=0;t<9;t++){const a=t/9*Math.PI*2+.3,r=rr(5.5,9);const x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(distSeg(x,z,0,0,sx,sz)<3)continue;
    addInst(br,x,1.1,z,1.8,2.2,1.8);trunks.push([x,z,.4]);
    for(let b=0;b<7;b++){const ba=rand()*Math.PI*2,len=rr(1.4,2.6),tilt=rr(.5,1.1);
      tmp.position.set(x+Math.cos(ba)*Math.sin(tilt)*len/2,2.2+Math.cos(tilt)*len/2,z+Math.sin(ba)*Math.sin(tilt)*len/2);tmp.rotation.set(0,-ba,-tilt,'YXZ');tmp.scale.set(1,len,1);tmp.updateMatrix();br.setMatrixAt(br._n++,tmp.matrix);
      const ex=x+Math.cos(ba)*Math.sin(tilt)*len,ey=2.2+Math.cos(tilt)*len,ez=z+Math.sin(ba)*Math.sin(tilt)*len;
      for(let k=0;k<20;k++){const f=rand();addInst(bl,x+(ex-x)*f+rr(-.35,.35),2.2+(ey-2.2)*f+rr(-.3,.35),z+(ez-z)*f+rr(-.35,.35),rr(.7,1.3),rr(.7,1.3),rr(.7,1.3),rr(0,3),rr(0,3),0,rp(cols));}}}
  finish(br,true);finish(bl,true);
}
/* Code Courtyard: walls, curved eaves, blue blossom tree, bougainvillea */
function buildCourtyard(){
  const [cx,cz0]=STATION.codes,cz=cz0+6,half=8;
  const g=new T.Group();
  const wallGeo=new T.BoxGeometry(1,1,1);
  const roofGeo=new T.BoxGeometry(1,1,1);
  const walls=[[cx,cz+half,2*half,.6],[cx-half,cz,.6,2*half],[cx+half,cz,.6,2*half],[cx-5.1,cz-half,5.8,.6],[cx+5.1,cz-half,5.8,.6]];
  walls.forEach(([x,z,w,d])=>{const m=mesh(wallGeo,M.wall,x,1.6,z);m.scale.set(w,3.2,d);m.castShadow=!low;m.receiveShadow=true;g.add(m);
    const r=mesh(roofGeo,M.roof,x,3.45,z);r.scale.set(w+(d<1?1.2:1.6),.35,d+(d<1?1.6:1.2));g.add(r);
    // upturned eave horns at both ends
    const horizontal=w>d;[-1,1].forEach(s=>{const h=mesh(new T.TorusGeometry(.7,.13,5,8,Math.PI/2),M.roof,x+(horizontal?s*(w/2+.6):0),3.5,z+(horizontal?0:s*(d/2+.6)));h.rotation.y=horizontal?(s>0?0:Math.PI):(s>0?-Math.PI/2:Math.PI/2);h.position.y=4.15;g.add(h);});
    if(horizontal){for(let k=-w/2;k<w/2;k+=1.2)trunks.push([x+k,z,.7]);}else{for(let k=-d/2;k<d/2;k+=1.2)trunks.push([x,z+k,.7]);}
  });
  scene.add(g);
  // blue blossom tree (reference b)
  const tag={kind:'flora',id:'jacaranda'};
  const tcurve=new T.CatmullRomCurve3([new T.Vector3(cx,0,cz+1),new T.Vector3(cx+.6,2,cz+.6),new T.Vector3(cx-.4,4,cz+1.2),new T.Vector3(cx+.3,6,cz+.8)]);
  const trunk=new T.Mesh(new T.TubeGeometry(tcurve,20,.75,8,false),M.bark);trunk.castShadow=!low;trunk.userData=tag;scene.add(trunk);clickables.push(trunk);trunks.push([cx,cz+1,1]);
  const brs=inst(new T.CylinderGeometry(.12,.3,1,6),M.bark,8,tag,true),bl=inst(new T.IcosahedronGeometry(.3,0),M.inst,900,tag),hang=inst(new T.ConeGeometry(.18,1,5),M.inst,160,tag);
  const cols=['#5b6fe0','#6f7cf0','#7d6ae0','#9bb0ff','#4f5fd0','#8fa0ff'];
  for(let b=0;b<6;b++){const a=b/6*Math.PI*2,len=rr(3.5,5);const ex=cx+Math.cos(a)*len,ez=cz+1+Math.sin(a)*len,ey=rr(8,9.5);
    tmp.position.set((cx+ex)/2,(6+ey)/2,(cz+1+ez)/2);tmp.rotation.set(0,0,0);tmp.scale.set(1,1,1);tmp.lookAt(ex,ey,ez);tmp.rotateX(Math.PI/2);tmp.scale.set(1,Math.hypot(ex-cx,ey-6,ez-cz-1),1);tmp.updateMatrix();brs.setMatrixAt(brs._n++,tmp.matrix);
    for(let k=0;k<140;k++){const f=rr(.35,1.15);addInst(bl,cx+(ex-cx)*f+rr(-1.3,1.3),6+(ey-6)*f+rr(-.6,1.2),cz+1+(ez-cz-1)*f+rr(-1.3,1.3),rr(.8,1.5),rr(.8,1.5),rr(.8,1.5),rr(0,3),rr(0,3),0,rp(cols.concat(['#a8d98a'])));}
    for(let k=0;k<24;k++){const f=rr(.6,1.1);hangCluster(hang,cx+(ex-cx)*f+rr(-.8,.8),ey-.2,cz+1+(ez-cz-1)*f+rr(-.8,.8),rr(1,3),cols);}}
  finish(brs,true);finish(bl,true);finish(hang,true);
  // bougainvillea spilling over walls
  const bg=inst(new T.IcosahedronGeometry(.32,0),M.inst,600,{kind:'flora',id:'bougainvillea'});
  for(let i=0;i<520;i++){const side=rp([0,1,2]);let x,z;if(side===0){x=cx+rr(-half,half);z=cz+half;}else{x=cx+(side===1?-half:half);z=cz+rr(-half,half);}
    addInst(bg,x+rr(-.6,.6),rr(1.2,3.6),z+rr(-.6,.6),rr(.7,1.3),rr(.7,1.3),rr(.7,1.3),rr(0,3),rr(0,3),0,rp(['#d6338a','#e0559c','#c2267a','#f07ab8','#5f9e4a']));}
  finish(bg,true);
}
/* Form Clearing: star jasmine ring, booth, orchid */
function buildFormClearing(){
  const [sx,sz]=STATION.form,tag={kind:'flora',id:'jasmine'};
  const bush=inst(new T.IcosahedronGeometry(1,1),M.inst,40,tag,true),fl=inst(new T.OctahedronGeometry(.13,0),M.inst,1200,tag);
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2,r=rr(7,8.5);const x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(distSeg(x,z,0,0,sx,sz)<3.2)continue;
    const s=rr(1.1,1.7);addInst(bush,x,s*.7,z,s,s*.8,s,0,rr(0,3),0,rp(['#2f6b3a','#2a5f33','#3b7a42']));
    for(let k=0;k<50;k++){const u=rand()*Math.PI*2,v=rand()*Math.PI/2;addInst(fl,x+Math.cos(u)*Math.cos(v)*s*1.02,s*.7+Math.sin(v)*s*.82,z+Math.sin(u)*Math.cos(v)*s*1.02,1,.45,1,rr(0,3),rr(0,3),0,rp(['#ffffff','#fffbe8','#f4f1e4']));}}
  finish(bush,true);finish(fl,true);
  // reception booth
  const bx=sx-3.5,bz=sz+4;
  const desk=mesh(new T.BoxGeometry(3,1.1,1),M.wood,bx,.55,bz);desk.castShadow=!low;scene.add(desk);
  [-1.4,1.4].forEach(o=>{const p=mesh(new T.CylinderGeometry(.08,.08,2.6,6),M.wood,bx+o,1.3,bz+.4);scene.add(p);});
  const roof=mesh(new T.ConeGeometry(2.4,1,4),M.roof,bx,3,bz+.2);roof.rotation.y=Math.PI/4;scene.add(roof);trunks.push([bx,bz,1.6]);
  // orchid stand
  const ox=sx+4,oz=sz+4,ot={kind:'flora',id:'orchid'};
  const pot=mesh(new T.CylinderGeometry(.45,.35,.6,10),M.stone,ox,1.2,oz,ot);scene.add(pot);clickables.push(pot);
  const stand=mesh(new T.CylinderGeometry(.08,.08,.9,6),M.wood,ox,.45,oz);scene.add(stand);
  const leaves=inst(new T.SphereGeometry(.5,8,6),M.inst,5,ot);for(let i=0;i<4;i++)addInst(leaves,ox+Math.cos(i*1.6)*.35,1.55,oz+Math.sin(i*1.6)*.35,.6,.12,.25,0,i*1.6,0,'#3f7f3a');finish(leaves,true);
  const stem=mesh(new T.CylinderGeometry(.02,.02,1.4,4),M.leafDark,ox,2.2,oz);stem.rotation.z=.2;scene.add(stem);
  const flw=inst(new T.SphereGeometry(.18,8,6),M.inst,12,ot);for(let i=0;i<9;i++)addInst(flw,ox-.15+i*.05,2.0+i*.13,oz+Math.sin(i)*.12,1,.7,.35,0,0,0,rp(['#e29ad8','#d07acb','#f2c2ec']));finish(flw,true);
}
/* Trap Thicket */
function buildThicket(){
  const [sx,sz]=STATION.trap,tag={kind:'flora',id:'oak'};
  const b=inst(new T.IcosahedronGeometry(1,1),M.inst,80,null,true),th=inst(new T.ConeGeometry(.12,1,4),M.barkDark,120);
  for(let i=0;i<70;i++){const a=rand()*Math.PI*2,r=rr(5,13);const x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(distSeg(x,z,0,0,sx,sz)<2.8)continue;const s=rr(1,2.3);addInst(b,x,s*.6,z,s,s*.8,s,0,rr(0,3),0,rp(['#24502c','#1d3f24','#2f5f33','#3a5a2a']));}
  for(let i=0;i<110;i++){const a=rand()*Math.PI*2,r=rr(4.5,12);const x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;if(distSeg(x,z,0,0,sx,sz)<2.5)continue;addInst(th,x,.5,z,1,rr(.6,1.4),1,rr(-.4,.4),0,rr(-.4,.4));}
  finish(b);finish(th);
}
function smallTree(x,z,tag,flowerCols,count,leafCol){
  const t=mesh(new T.CylinderGeometry(.22,.35,2.4,6),M.barkLight,x,1.2,z,tag);t.castShadow=!low;scene.add(t);clickables.push(t);trunks.push([x,z,.5]);
  const fl=inst(new T.IcosahedronGeometry(.2,0),M.inst,count+12,tag);
  const lv=inst(new T.IcosahedronGeometry(.6,0),M.inst,12,tag,true);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;addInst(lv,x+Math.cos(a)*1.1,2.6+rr(-.2,.4),z+Math.sin(a)*1.1,rr(.8,1.2),.5,rr(.8,1.2),0,a,0,leafCol);}
  for(let i=0;i<count;i++){const a=rand()*Math.PI*2,r=rr(.3,1.6);addInst(fl,x+Math.cos(a)*r,rr(2.8,3.4),z+Math.sin(a)*r,1,.6,1,0,0,0,rp(flowerCols));}
  finish(fl,true);finish(lv,true);
}
function buildFrangipani(){const [x,z]=FEATURES.frangipani,tag={kind:'flora',id:'frangipani'};[[0,0],[3.2,1.5],[-2.6,2.4]].forEach(([dx,dz])=>smallTree(x+dx,z+dz,tag,['#fffaf0','#fff4d6','#ffe082','#fffdf5'],60,'#4f8f3f'));}
function buildHydrangea(){
  const [x,z]=FEATURES.hydrangea,tag={kind:'flora',id:'hydrangea'};
  const bush=inst(new T.IcosahedronGeometry(1,1),M.inst,10,tag,true),ball=inst(new T.IcosahedronGeometry(.45,1),M.inst,90,tag);
  for(let i=0;i<7;i++){const bx=x+rr(-4,4),bz=z+rr(-3,3),s=rr(.9,1.3);addInst(bush,bx,s*.6,bz,s,s*.7,s,0,0,0,'#3f7f3a');const blue=rand()<.6;
    for(let k=0;k<10;k++){const a=rand()*Math.PI*2;addInst(ball,bx+Math.cos(a)*s*.8,s*.9+rr(0,.5),bz+Math.sin(a)*s*.8,1,1,1,0,0,0,blue?rp(['#7fa8f0','#9db8ff','#8f9ee8']):rp(['#f3a6c8','#e98bb7','#f7c4dc']));}}
  finish(bush,true);finish(ball,true);
}
function buildSunflowers(){
  const [x,z]=FEATURES.sunflower,tag={kind:'flora',id:'sunflower'};
  const st=inst(new T.CylinderGeometry(.06,.08,1,5),M.leafDark,30,tag),hd=inst(new T.CylinderGeometry(.45,.45,.12,12),M.inst,30,tag),ct=inst(new T.CylinderGeometry(.22,.22,.14,10),M.inst,30,tag);
  for(let i=0;i<22;i++){const fx=x+rr(-3.5,3.5),fz=z+rr(-3,3),h=rr(2,3.2);addInst(st,fx,h/2,fz,1,h,1);
    addInst(hd,fx,h,fz-.1,1,1,1,Math.PI/2-.35,0,0,rp(['#f7c823','#f2b705','#ffd23f']));addInst(ct,fx,h+.03,fz-.16,1,1,1,Math.PI/2-.35,0,0,'#6b4220');}
  [st,hd,ct].forEach(m=>finish(m,true));
}
function buildPond(){
  const [x,z,r]=FEATURES.pond,tag={kind:'flora',id:'lotus'};
  const w=mesh(new T.CircleGeometry(r,32),M.water,x,.07,z);w.rotation.x=-Math.PI/2;scene.add(w);
  const rim=inst(new T.DodecahedronGeometry(.5,0),M.stone,40);for(let i=0;i<34;i++){const a=i/34*Math.PI*2;addInst(rim,x+Math.cos(a)*(r+.3),.1,z+Math.sin(a)*(r+.3),rr(.6,1),.5,rr(.6,1),0,a,0,rp(['#a9a79c','#c0bdb0']));}finish(rim);
  const pad=inst(new T.CylinderGeometry(.7,.7,.04,14),M.inst,20,tag),pet=inst(new T.SphereGeometry(.22,8,6),M.inst,140,tag);
  for(let i=0;i<14;i++){const a=rand()*Math.PI*2,rr2=rr(.5,r-.8),px=x+Math.cos(a)*rr2,pz=z+Math.sin(a)*rr2;addInst(pad,px,.1,pz,rr(.8,1.3),1,rr(.8,1.3),0,0,0,rp(['#4c9a3f','#5fae4c']));
    if(i%2===0){for(let k=0;k<8;k++){const b=k/8*Math.PI*2;addInst(pet,px+Math.cos(b)*.18,.35+(k%2)*.12,pz+Math.sin(b)*.18,.6,1.4,.6,Math.cos(b)*.5,0,-Math.sin(b)*.5,rp(['#f5a3c4','#f7bcd4','#ffffff']));}}}
  finish(pad,true);finish(pet,true);trunks.push([x,z,r-.4]);
}
/* Stations */
function labelSprite(title,sub,color){
  const c=document.createElement('canvas');c.width=512;c.height=150;const g=c.getContext('2d');
  g.fillStyle='rgba(255,255,255,0.9)';const r=40;g.beginPath();g.moveTo(r,8);g.arcTo(504,8,504,142,r);g.arcTo(504,142,8,142,r);g.arcTo(8,142,8,8,r);g.arcTo(8,8,504,8,r);g.fill();
  g.fillStyle=color;g.beginPath();g.arc(52,75,16,0,Math.PI*2);g.fill();
  g.fillStyle='#15301f';g.font='600 46px Lexend, sans-serif';g.textBaseline='middle';g.fillText(title,84,58);
  g.fillStyle='#4d6655';g.font='400 30px Lexend, sans-serif';g.fillText(sub,84,106);
  const tx=new T.CanvasTexture(c);const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));s.scale.set(4.4,1.29,1);return s;
}
function buildStations(){
  ZDEF.forEach(z=>{
    const [x,zz]=STATION[z.id];const tag={kind:'station',zone:z.id};const g=new T.Group();g.position.set(x,0,zz);
    const ped=mesh(new T.CylinderGeometry(.7,.95,1.1,8),M.stone,0,.55,0,tag);ped.castShadow=!low;g.add(ped);
    const cm=new T.MeshPhongMaterial({color:z.color,emissive:z.color,emissiveIntensity:.45,flatShading:true,shininess:60});
    const cr=mesh(new T.OctahedronGeometry(.55,0),cm,0,2,0,tag);g.add(cr);
    const ring=mesh(new T.TorusGeometry(2.1,.07,6,40),new T.MeshBasicMaterial({color:z.color,transparent:true,opacity:.75}),0,.08,0);ring.rotation.x=-Math.PI/2;g.add(ring);
    const lbl=labelSprite(z.name,z.vi,z.color);lbl.position.y=4.3;g.add(lbl);
    let light=null;if(!low){light=new T.PointLight(z.color,.9,9);light.position.y=2.2;g.add(light);}
    const gold=mesh(new T.TorusGeometry(1.1,.12,6,24),new T.MeshLambertMaterial({color:'#f5c542',emissive:'#a07a10',emissiveIntensity:.5}),0,1.15,0);gold.rotation.x=-Math.PI/2;gold.visible=false;g.add(gold);
    scene.add(g);clickables.push(ped,cr);trunks.push([x,zz,1.05]);
    stations[z.id]={g,cr,cm,ring,lbl,light,gold,color:z.color,def:z};
  });
}
W.setZoneState=(id,st)=>{const s=stations[id];if(!s)return;zoneState[id]=st;
  const locked=!!st.locked;s.cm.color.set(locked?'#9a9a9a':s.color);s.cm.emissive.set(locked?'#333':s.color);s.ring.material.color.set(locked?'#888':s.color);s.gold.visible=!!st.mastered;
  const old=s.lbl;const nl=labelSprite(s.def.name,locked?('Cần '+st.need+' cánh hoa'):(st.mastered?'Đã thành thạo':s.def.vi),locked?'#999':s.color);nl.position.y=4.3;s.g.remove(old);old.material.map.dispose();s.g.add(nl);s.lbl=nl;};
/* rewards: blooms around spawn */
function buildBloom(){bloom=inst(new T.IcosahedronGeometry(.28,0),M.inst,800);bloom.userData={kind:'bloom'};
  const cols=['#ec7fa9','#f7b6cc','#8b6fd6','#ffffff','#f7c823','#7fa8f0','#e0559c'];
  for(let i=0;i<80;i++){const a=rand()*Math.PI*2,r=rr(7.6,10.5),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Object.values(STATION).some(s=>distSeg(x,z,0,0,s[0],s[1])<2))continue;const col=rp(cols);
    for(let k=0;k<8;k++){const b=k/8*Math.PI*2;addInst(bloom,x+Math.cos(b)*.3,.45+rr(0,.15),z+Math.sin(b)*.3,1,.6,1,0,0,0,col);}addInst(bloom,x,.5,z,.8,.8,.8,0,0,0,'#ffd23f');}
  done(bloom);bloom.userData.total=bloom.count;bloom.count=0;scene.add(bloom);}
W.setBloom=p=>{if(!bloom)return;const clusters=Math.min(Math.floor(p/5),Math.floor(bloom.userData.total/9));bloom.count=clusters*9;};
/* falling petals */
function buildPetals(){const n=low?70:240;const g=new T.PlaneGeometry(.16,.1);petals=new T.InstancedMesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.9}),n);
  for(let i=0;i<n;i++){petalData.push({x:rr(-20,20),y:rr(0,16),z:rr(-20,20),s:rr(.6,1.4),p:rr(0,6),r:rr(0,6)});tmpC.set(rp(['#f7b6cc','#ffffff','#c3b0f7','#fbd3e0','#ec7fa9']));petals.setColorAt(i,tmpC);}
  petals.instanceColor.needsUpdate=true;scene.add(petals);}
function buildShafts(){const geo=new T.CylinderGeometry(.6,5,34,20,1,true);const mat=new T.MeshBasicMaterial({color:'#fff4c8',transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
  [[-14,-24],[16,-30],[22,26],[-20,28],[-38,0],[44,-2]].forEach(([x,z])=>{const m=new T.Mesh(geo,mat);m.position.set(x,19.5,z);m.rotation.set(.18,0,-.32);scene.add(m);lightShafts.push(m);});}
/* player */
function buildPlayer(){player=new T.Group();
  const skin=lam('#f6d2b5'),hairM=lam('#2b1d18'),blouse=lam('#fffaf3'),skirtM=lam('#b9a4f5'),shoeM=lam('#ec7fa9'),dark=lam('#2a1f1c'),blush=lam('#f4a6b8'),bow=lam('#ec7fa9');
  const upper=new T.Group();player.add(upper);
  const legs=[],arms=[];
  [-.1,.1].forEach(x=>{const g=new T.Group();g.position.set(x,.62,0);const leg=mesh(new T.CylinderGeometry(.065,.06,.56,8),skin,0,-.29,0);const shoe=mesh(new T.SphereGeometry(.09,10,8),shoeM,0,-.58,.04);shoe.scale.set(1,.6,1.5);g.add(leg,shoe);player.add(g);legs.push(g);});
  const skirt=mesh(new T.CylinderGeometry(.2,.46,.52,16),skirtM,0,.82,0);
  const hem=mesh(new T.TorusGeometry(.45,.025,6,24),lam('#fffaf3'),0,.57,0);hem.rotation.x=Math.PI/2;
  const torso=mesh(new T.CylinderGeometry(.18,.21,.48,14),blouse,0,1.27,0);
  const sash=mesh(new T.CylinderGeometry(.205,.205,.07,14),bow,0,1.06,0);
  [-1,1].forEach(sd=>{const g=new T.Group();g.position.set(sd*.25,1.44,0);const sl=mesh(new T.SphereGeometry(.09,10,8),blouse,0,0,0);const arm=mesh(new T.CylinderGeometry(.045,.04,.46,8),skin,0,-.25,0);const hand=mesh(new T.SphereGeometry(.05,8,6),skin,0,-.49,0);g.add(sl,arm,hand);g.rotation.z=sd*.12;upper.add(g);arms.push(g);});
  const neck=mesh(new T.CylinderGeometry(.06,.07,.12,8),skin,0,1.55,0);
  const head=mesh(new T.SphereGeometry(.26,18,14),skin,0,1.78,0);
  const eyeG=new T.SphereGeometry(.032,8,6);const eL=mesh(eyeG,dark,-.09,1.78,.235),eR=mesh(eyeG,dark,.09,1.78,.235);eL.scale.y=1.4;eR.scale.y=1.4;
  const bL=mesh(new T.SphereGeometry(.04,8,6),blush,-.15,1.71,.2),bR=mesh(new T.SphereGeometry(.04,8,6),blush,.15,1.71,.2);bL.scale.z=.4;bR.scale.z=.4;
  const mouth=mesh(new T.TorusGeometry(.03,.008,4,10,Math.PI),lam('#c4566e'),0,1.69,.245);mouth.rotation.z=Math.PI;
  const cap=mesh(new T.SphereGeometry(.285,18,14,0,Math.PI*2,0,Math.PI*.55),hairM,0,1.8,-.01);
  const bangs=mesh(new T.SphereGeometry(.275,16,10,-Math.PI*.4,Math.PI*.8,0,Math.PI*.3),hairM,0,1.82,.02);
  const hair=new T.Group();hair.position.set(0,1.86,-.08);
  const longHair=mesh(new T.CylinderGeometry(.25,.3,.78,16,1,true,Math.PI*.6,Math.PI*.8),hairM,0,-.38,0);longHair.material=hairM;
  const back=mesh(new T.BoxGeometry(.5,.72,.08),hairM,0,-.36,-.17);
  hair.add(longHair,back);
  const clip=new T.Group();clip.position.set(.2,1.95,.08);for(let i=0;i<5;i++){const pt=mesh(new T.SphereGeometry(.035,8,6),bow,Math.cos(i*1.256)*.045,Math.sin(i*1.256)*.045,0);clip.add(pt);}clip.add(mesh(new T.SphereGeometry(.025,8,6),lam('#ffd23f'),0,0,.02));
  upper.add(skirt,hem,torso,sash,neck,head,eL,eR,bL,bR,mouth,cap,bangs,hair,clip);
  player.traverse(o=>{if(o.isMesh){o.castShadow=!low;if(o.material===hairM)o.material.side=T.DoubleSide;}});
  player.userData={legs,arms,upper,hair};
  player.position.set(0,0,6);scene.add(player);
  marker=new T.Mesh(new T.RingGeometry(.35,.55,24),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.y=.06;marker.visible=false;scene.add(marker);
}
/* cat */
function buildCat(){
  cat=new T.Group();catMats={a:lam('#1e1e22'),b:lam('#f7f7f2'),eye:lam('#8fd16a'),pink:lam('#f3a5b5'),pupil:lam('#0b0b0b')};
  const tag={kind:'cat'};const P=catParts;
  P.body=mesh(new T.SphereGeometry(.32,14,10),catMats.a,0,.42,0,tag);P.body.scale.set(.85,.8,1.35);
  P.chest=mesh(new T.SphereGeometry(.26,12,8),catMats.b,0,.4,.24,tag);P.chest.scale.set(.85,.9,.9);
  P.head=new T.Group();P.head.position.set(0,.72,.42);
  const skull=mesh(new T.SphereGeometry(.26,16,12),catMats.a,0,0,0,tag);P.skull=skull;
  const muzzle=mesh(new T.SphereGeometry(.14,12,8),catMats.b,0,-.07,.17,tag);muzzle.scale.set(1.25,.8,.8);P.muzzle=muzzle;
  const blaze=mesh(new T.SphereGeometry(.1,10,8),catMats.b,0,.06,.2,tag);blaze.scale.set(.7,1.4,.5);P.blaze=blaze;
  const earG=new T.ConeGeometry(.1,.2,4);const eL=mesh(earG,catMats.a,-.15,.22,0,tag),eR=mesh(earG,catMats.a,.15,.22,0,tag);eL.rotation.z=.3;eR.rotation.z=-.3;P.ears=[eL,eR];
  const eyeG=new T.SphereGeometry(.055,10,8);const yL=mesh(eyeG,catMats.eye,-.09,.04,.22),yR=mesh(eyeG,catMats.eye,.09,.04,.22);
  const pG=new T.SphereGeometry(.028,8,6);const pL=mesh(pG,catMats.pupil,-.09,.04,.265),pR=mesh(pG,catMats.pupil,.09,.04,.265);pL.scale.z=.5;pR.scale.z=.5;
  const nose=mesh(new T.SphereGeometry(.025,8,6),catMats.pink,0,-.03,.29);
  [skull,muzzle,blaze,eL,eR,yL,yR,pL,pR,nose].forEach(m=>P.head.add(m));
  P.legs=[];[[-.13,.25],[.13,.25],[-.13,-.25],[.13,-.25]].forEach(([x,z])=>{const l=mesh(new T.CylinderGeometry(.06,.055,.32,6),catMats.b,x,.16,z,tag);P.legs.push(l);});
  P.tail=[];for(let i=0;i<7;i++){const s=mesh(new T.SphereGeometry(.065-i*.004,8,6),i>4?catMats.b:catMats.a,0,.5+i*.07,-.42-i*.05,tag);P.tail.push(s);}
  [P.body,P.chest,P.head,...P.legs,...P.tail].forEach(m=>{cat.add(m);});
  cat.traverse(o=>{if(o.isMesh){o.castShadow=!low;}});
  cat.userData={kind:'cat'};cat.position.set(1.6,0,7.5);scene.add(cat);
  cat.traverse(o=>{if(o.isMesh&&o.userData.kind==='cat')clickables.push(o);});
}
W.setCatLook=look=>{catLook=look;if(!catMats)return;
  if(look==='ragdoll'){catMats.a.color.set('#9c8f86');catMats.b.color.set('#f6f1ea');catMats.eye.color.set('#5aa9f0');
    catParts.body.material=catMats.b;catParts.chest.material=catMats.b;catParts.skull.material=catMats.b;catParts.blaze.visible=false;catParts.muzzle.material=catMats.b;
    catParts.ears.forEach(e=>e.material=catMats.a);catParts.tail.forEach(t=>t.material=catMats.a);catParts.legs.forEach(l=>l.material=catMats.b);
    catParts.body.scale.set(.95,.9,1.4);}
  else{catMats.a.color.set('#1e1e22');catMats.b.color.set('#f7f7f2');catMats.eye.color.set('#8fd16a');
    catParts.body.material=catMats.a;catParts.skull.material=catMats.a;catParts.blaze.visible=true;catParts.tail.forEach((t,i)=>t.material=i>4?catMats.b:catMats.a);catParts.body.scale.set(.85,.8,1.35);}};

/* ================= LOOP ================= */
function update(dt,t){
  // movement
  let fx=0,fz=0;
  if(inputOn){if(keys.KeyW||keys.ArrowUp)fz+=1;if(keys.KeyS||keys.ArrowDown)fz-=1;if(keys.KeyA||keys.ArrowLeft)fx-=1;if(keys.KeyD||keys.ArrowRight)fx+=1;}
  fx+=joy.x;fz+=-joy.y;
  const mag=Math.min(1,Math.hypot(fx,fz));let moving=false,mx=0,mz=0,sp=0;
  const run=keys.ShiftLeft||keys.ShiftRight;
  if(mag>.05){moveTarget=null;marker.visible=false;sp=(run?14:8)*mag;
    // forward = direction camera looks (camera sits at yaw behind player)
    const fwdX=-Math.sin(yaw),fwdZ=-Math.cos(yaw),rgtX=Math.cos(yaw),rgtZ=-Math.sin(yaw);
    mx=(fwdX*fz+rgtX*fx);mz=(fwdZ*fz+rgtZ*fx);const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;moving=true;}
  else if(moveTarget){const dx=moveTarget.x-player.position.x,dz=moveTarget.z-player.position.z,dd=Math.hypot(dx,dz);
    if(dd<.4||performance.now()-moveTarget.t>15000){moveTarget=null;marker.visible=false;}else{mx=dx/dd;mz=dz/dd;sp=Math.min(run?14:8,dd*4+1.5);moving=true;}}
  if(marker.visible){marker.rotation.z+=dt*2;marker.material.opacity=.55+Math.sin(t*6)*.25;}
  if(moving){
    if(!movedOnce){movedOnce=true;emit('moved');}
    player.position.x+=mx*sp*dt;player.position.z+=mz*sp*dt;
    const targetRot=Math.atan2(mx,mz);let d=targetRot-player.rotation.y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;player.rotation.y+=d*Math.min(1,dt*10);
    if(lookUp&&lookAmt>.5){lookUp=false;emit('lookup',false);}
  }
  // collisions
  const p=player.position;const r=Math.hypot(p.x,p.z);if(r>96){p.x*=96/r;p.z*=96/r;}
  for(const tr of trunks){const dx=p.x-tr[0],dz=p.z-tr[1],d=Math.hypot(dx,dz),min=tr[2]+.45;if(d<min&&d>0.0001){p.x=tr[0]+dx/d*min;p.z=tr[1]+dz/d*min;}}
  // walk anim
  const U=player.userData;const sw=moving?Math.sin(t*11)*.55:0;U.legs[0].rotation.x=sw;U.legs[1].rotation.x=-sw;U.arms[0].rotation.x=-sw*.8;U.arms[1].rotation.x=sw*.8;U.upper.position.y=moving?Math.abs(Math.sin(t*11))*.04:Math.sin(t*2)*.008;U.hair.rotation.x=moving?.12+Math.sin(t*11)*.04:.02;
  // cat follow
  const off=new T.Vector3(1.3,0,-1.4).applyAxisAngle(new T.Vector3(0,1,0),player.rotation.y);
  const tgt=p.clone().add(off);
  let near=null,nd=1e9;for(const id in stations){const s=stations[id].g.position;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<nd){nd=d;near=id;}}
  if(nd<4.6&&!moving){const s=stations[near].g.position;tgt.set(s.x+1.4,0,s.z+1.4);}
  const cd=tgt.clone().sub(cat.position);cd.y=0;const cl=cd.length();
  const catMoving=cl>.35;
  if(catMoving){const sp=Math.min(cl*3,13);cd.normalize();cat.position.addScaledVector(cd,sp*dt);let d=Math.atan2(cd.x,cd.z)-cat.rotation.y;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;cat.rotation.y+=d*Math.min(1,dt*8);}
  const P=catParts;const ls=catMoving?Math.sin(t*16)*.6:0;P.legs[0].rotation.x=ls;P.legs[3].rotation.x=ls;P.legs[1].rotation.x=-ls;P.legs[2].rotation.x=-ls;
  P.body.rotation.x=catMoving?0:-.35;P.body.position.y=catMoving?.42:.36;P.head.position.y=catMoving?.72:.8;P.head.rotation.y=Math.sin(t*.7)*.3;P.head.rotation.x=!catMoving&&nd<4.6?-.15:0;
  P.tail.forEach((s,i)=>{s.position.x=Math.sin(t*2.4+i*.6)*.06*i;});
  if(celebrateT>0){celebrateT-=dt;const k=1-celebrateT/1.2;cat.position.y=Math.sin(k*Math.PI)*1.1;cat.rotation.y+=dt*9;}else cat.position.y=0;
  // stations
  for(const id in stations){const s=stations[id];s.cr.rotation.y+=dt*1.2;s.cr.position.y=2+Math.sin(t*2+s.g.position.x)*.15;s.ring.material.opacity=.45+Math.sin(t*3)*.25;}
  const prox=nd<4.6?near:null;if(prox!==lastProx){lastProx=prox;emit('prox',prox);}
  // sway
  sway.forEach((s,i)=>{s.m.rotation.z=Math.sin(t*1.1+i)*s.amp;s.m.rotation.x=Math.cos(t*.9+i)*s.amp*.6;});
  // petals
  if(petals){for(let i=0;i<petalData.length;i++){const d=petalData[i];d.y-=dt*(.7+d.s*.4);d.x+=Math.sin(t*.8+d.p)*dt*.6;d.r+=dt*1.5;
      if(d.y<0){d.y=rr(10,16);d.x=p.x+rr(-22,22);d.z=p.z+rr(-22,22);}
      if(Math.abs(d.x-p.x)>26)d.x=p.x+rr(-22,22);if(Math.abs(d.z-p.z)>26)d.z=p.z+rr(-22,22);
      tmp.position.set(d.x,d.y,d.z);tmp.rotation.set(d.r,d.r*.7,d.p);tmp.scale.setScalar(d.s);tmp.updateMatrix();petals.setMatrixAt(i,tmp.matrix);}
    petals.instanceMatrix.needsUpdate=true;}
  // water shimmer
  if(W._water)W._water.material.color.setHSL(.55,.62,.6+Math.sin(t*1.5)*.03);
  // camera
  lookAmt+=((lookUp?1:0)-lookAmt)*Math.min(1,dt*3);
  const head=new T.Vector3(p.x,1.65,p.z);
  if(view==='first'){camera.position.copy(head);const pt=Math.min(1.45,pitch*(1-lookAmt)+1.35*lookAmt);const dir=new T.Vector3(-Math.sin(yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(yaw)*Math.cos(pt));camera.lookAt(head.clone().add(dir));player.visible=false;}
  else{player.visible=true;
    const el=pitch;const cpos=new T.Vector3(p.x+Math.sin(yaw)*dist*Math.cos(el),1.6+dist*Math.sin(el),p.z+Math.cos(yaw)*dist*Math.cos(el));
    const lpos=new T.Vector3(p.x+Math.sin(yaw)*2.2,0.7,p.z+Math.cos(yaw)*2.2);
    camera.position.copy(cpos).lerp(lpos,lookAmt);
    const look=head.clone();const up=new T.Vector3(p.x-Math.sin(yaw)*11,22,p.z-Math.cos(yaw)*11);look.lerp(up,lookAmt);camera.lookAt(look);}
  const fov=62+lookAmt*24;if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix();}
  sunLight.position.set(p.x+30,60,p.z+20);sunLight.target.position.set(p.x,0,p.z);
  sky.position.copy(camera.position);
}
function drawMini(){
  if(!mini)return;const g=mini.getContext('2d');const S=mini.width,c=S/2,sc=S/2/100;
  g.clearRect(0,0,S,S);g.save();g.beginPath();g.arc(c,c,c-4,0,Math.PI*2);g.clip();
  g.fillStyle='#7fb866';g.fillRect(0,0,S,S);
  g.strokeStyle='#5fb4e0';g.lineWidth=7;g.beginPath();riverPts.forEach((q,i)=>{const x=c+q.x*sc,y=c+q.z*sc;i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();
  g.strokeStyle='#e2d3ad';g.lineWidth=4;for(const id in STATION){const s=STATION[id];g.beginPath();g.moveTo(c,c);g.lineTo(c+s[0]*sc,c+s[1]*sc);g.stroke();}
  for(const id in stations){const s=STATION[id];const st=zoneState[id]||{};g.fillStyle=st.locked?'#999':stations[id].color;g.beginPath();g.arc(c+s[0]*sc,c+s[1]*sc,9,0,Math.PI*2);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();}
  const p=player.position;g.translate(c+p.x*sc,c+p.z*sc);g.rotate(-yaw);g.fillStyle='#15301f';g.beginPath();g.moveTo(0,-12);g.lineTo(8,8);g.lineTo(0,4);g.lineTo(-8,8);g.closePath();g.fill();
  g.restore();
}
function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
  if(paused){return;}
  update(dt,t);renderer.render(scene,camera);
  if(++frame%5===0)drawMini();
}
let paused=false;
W.pause=v=>{paused=v;};

/* ================= INPUT ================= */
function setupInput(canvas){
  addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;keys[e.code]=true;
    if(!inputOn)return;if(e.code==='KeyE'&&lastProx)emit('station',lastProx);if(e.code==='KeyL')W.toggleLookUp();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});
  addEventListener('keyup',e=>{keys[e.code]=false;});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
  let down=null,lastHover=0;
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now(),lx:e.clientX,ly:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(down&&down.id===e.pointerId){const dx=e.clientX-down.lx,dy=e.clientY-down.ly;down.lx=e.clientX;down.ly=e.clientY;
      yaw-=dx*.006;if(view==='first')pitch=Math.max(-1.1,Math.min(1.45,pitch-dy*.004));else pitch=Math.max(.02,Math.min(1.2,pitch+dy*.004));
      if(Math.abs(dy)>2&&lookUp){lookUp=false;emit('lookup',false);}}
    else if(e.pointerType==='mouse'&&performance.now()-lastHover>90){lastHover=performance.now();const h=pick(e.clientX,e.clientY);canvas.style.cursor=h?'pointer':'grab';showTip(h,e.clientX,e.clientY);}
  });
  const up=e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y),dtm=performance.now()-down.t;down=null;
    if(moved<7&&dtm<500){const h=pick(e.clientX,e.clientY);if(h&&h.kind!=='bloom'){if(h.kind==='station')emit('station',h.zone);else if(h.kind==='flora')emit('flora',h.id);else if(h.kind==='cat'){W.celebrate();emit('cat');}}
      else if(inputOn){const g=groundPoint(e.clientX,e.clientY);if(g){moveTarget={x:g.x,z:g.z,t:performance.now()};marker.position.set(g.x,.06,g.z);marker.visible=true;}}}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>{down=null;});
  canvas.addEventListener('wheel',e=>{dist=Math.max(3.5,Math.min(16,dist+e.deltaY*.01));e.preventDefault();},{passive:false});
  // joystick
  const jz=document.getElementById('joy'),kn=document.getElementById('knob');let jid=null;
  const jmove=e=>{const r=jz.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}joy.x=x;joy.y=y;kn.style.transform=`translate(${x*35}px,${y*35}px)`;};
  jz.addEventListener('pointerdown',e=>{jid=e.pointerId;jz.setPointerCapture(jid);jmove(e);});
  jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e);});
  const jend=()=>{jid=null;joy.x=0;joy.y=0;kn.style.transform='';};jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
}
const NAMES={wisteria:'Wisteria',peach:'Peach blossom',jasmine:'Star jasmine',jacaranda:'Jacaranda',frangipani:'Frangipani',bougainvillea:'Bougainvillea',lotus:'Lotus',hydrangea:'Hydrangea',sunflower:'Sunflower',orchid:'Moth orchid',oak:'Oak',banyan:'Banyan',maple:'Japanese maple'};
function showTip(h,x,y){if(!tipEl)return;if(!h||h.kind==='bloom'){tipEl.style.opacity=0;return;}
  tipEl.textContent=h.kind==='station'?(stations[h.zone].def.name+' — bấm để luyện'):h.kind==='cat'?(W.catName||'Mochi'):(NAMES[h.id]||h.id)+' — bấm để xem';
  tipEl.style.opacity=1;tipEl.style.left=(x+14)+'px';tipEl.style.top=(y+10)+'px';}
function groundPoint(x,y){const r=renderer.domElement.getBoundingClientRect();const v=new T.Vector2(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(v,camera);ray.far=200;
  const o=ray.ray.origin,d=ray.ray.direction;if(d.y>-0.02)return null;const k=-o.y/d.y;const gx=o.x+d.x*k,gz=o.z+d.z*k;const rr2=Math.hypot(gx,gz);if(rr2>95)return null;return {x:gx,z:gz};}
function pick(x,y){
  const r=renderer.domElement.getBoundingClientRect();const v=new T.Vector2(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1);
  ray.setFromCamera(v,camera);ray.far=60;
  const hits=ray.intersectObjects(clickables,false);
  for(const h of hits){let o=h.object;while(o&&!o.userData.kind)o=o.parent;if(o&&o.userData.kind)return o.userData;}
  return null;
}

/* ================= PUBLIC ================= */
W.init=function(opts){
  try{
    low=!!opts.low;view=opts.view||'third';catLook=opts.catLook||'tuxedo';
    const canvas=opts.canvas;mini=opts.minimap;
    renderer=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1:1.75));
    renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFSoftShadowMap;
    camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,900);
    build(opts.zones);
    W.setCatLook(catLook);
    clock=new T.Clock();
    const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};
    addEventListener('resize',resize);resize();
    setupInput(canvas);
    tipEl=document.createElement('div');tipEl.className='glass';tipEl.style.cssText='position:fixed;z-index:6;padding:6px 10px;border-radius:10px;font-size:13px;pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap';document.body.appendChild(tipEl);
    W.ok=true;loop();return true;
  }catch(err){console.error(err);W.ok=false;return false;}
};
W.setInput=v=>{inputOn=v;if(!v){for(const k in keys)keys[k]=false;joy.x=0;joy.y=0;moveTarget=null;if(marker)marker.visible=false;}};
W.teleport=id=>{moveTarget=null;if(marker)marker.visible=false;const s=STATION[id];if(!s)return;const L=Math.hypot(s[0],s[1]);player.position.set(s[0]-s[0]/L*5,0,s[1]-s[1]/L*5);yaw=Math.atan2(-s[0],-s[1]);player.rotation.y=Math.atan2(s[0],s[1]);cat.position.set(player.position.x+1,0,player.position.z+1);};
W.toggleLookUp=()=>{lookUp=!lookUp;emit('lookup',lookUp);return lookUp;};
W.setView=v=>{view=v;pitch=v==='first'?0.05:0.32;};
W.setLow=v=>{if(!renderer)return;low=v;renderer.setPixelRatio(Math.min(devicePixelRatio||1,v?1:1.75));renderer.shadowMap.enabled=!v;sunLight.castShadow=!v;
  scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});
  if(grass)grass.visible=!v;lightShafts.forEach(m=>m.visible=!v);for(const id in stations){if(stations[id].light)stations[id].light.visible=!v;}
  if(petals)petals.count=v?60:petalData.length;scene.fog.far=v?95:135;renderer.setSize(innerWidth,innerHeight,false);};
W.celebrate=()=>{celebrateT=1.2;};
W.getPos=()=>player?{x:player.position.x,z:player.position.z}:null;
return W;
})();
