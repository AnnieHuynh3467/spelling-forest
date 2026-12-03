/* ============ SPELLING FOREST — BACKGROUND MUSIC ============
   Original pieces composed procedurally (no copyrighted melodies), played with Web Audio:
   soft piano + string pad + reverb. Plus "Nhạc của tôi": the learner's own audio files. */
var Music=(function(){
'use strict';
const M={};
let ctx=null,bus=null,out=null,rev=null,timer=null,step=0,nextT=0,cur=null,playing=false;
let vol=.35,voiceDuck=1,sessDuck=1,el=null,files=[],fileIdx=0,urls=[];
const mtof=m=>440*Math.pow(2,(m-69)/12);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ---- tracks: chord voicings in MIDI; bass = chord[0]-12/24 ---- */
const TRACKS={
 ballad:{name:'Petal Ballad',vi:'Piano ballad (kiểu K-pop)',bpm:68,style:'arp',scale:[63,65,67,68,70,72,74],seed:11,
   prog:[[56,60,63,67],[58,62,65,68],[55,58,62,65],[60,63,67,70],[56,60,63,67],[58,62,65,70],[55,58,63,67],[58,62,65,68]]},
 strings:{name:'Golden Hour',vi:'Piano + dây (kiểu Âu Mỹ)',bpm:84,style:'pop',scale:[60,62,64,65,67,69,71],seed:23,
   prog:[[60,64,67],[59,62,67],[57,60,64],[57,60,65]]},
 lofi:{name:'Canopy Lo-fi',vi:'Lo-fi piano (kiểu TikTok)',bpm:72,style:'lofi',scale:[65,67,69,70,72,74,76],seed:37,
   prog:[[55,58,62,65],[58,60,64,67],[53,57,60,64],[57,60,62,65]]}
};
/* original melody: phrase A (4 bars), A' (varied ending), B, A — chord tones on strong beats */
function makeMelody(tr){
  const r=rng(tr.seed),ev=[];const rhythms=[[4,4],[2,2,4],[6,2],[2,2,2,2],[4,2,2],[8],[3,3,2]];
  const sc=[];tr.scale.forEach(n=>{sc.push(n+12);});tr.scale.forEach(n=>sc.push(n+24));sc.sort((a,b)=>a-b);
  const phrase=(bars,startBar,vary)=>{let last=sc[3];const out=[];
    for(let b=0;b<bars;b++){const ch=tr.prog[(startBar+b)%tr.prog.length].map(n=>[n+12,n+24]).flat();const rh=rhythms[Math.floor(r()*rhythms.length)];let pos=0;
      rh.forEach((len,i)=>{let m;if(i===0||len>=4){m=ch.reduce((best,n)=>Math.abs(n-last)<Math.abs(best-last)&&n>=67&&n<=86?n:best,ch.find(n=>n>=67)||ch[0]);}
        else{const idx=sc.indexOf(sc.reduce((bst,n)=>Math.abs(n-last)<Math.abs(bst-last)?n:bst,sc[0]));m=sc[Math.max(0,Math.min(sc.length-1,idx+(r()<.5?-1:1)*(r()<.7?1:2)))];}
        if(b===bars-1&&i===rh.length-1)m=ch.find(n=>n>=67)||m;
        out.push({bar:b,pos,len,m});last=m;pos+=len;});}
    return out;};
  const A=phrase(4,0),B=phrase(4,4);
  const Av=A.map(e=>e.bar===3?Object.assign({},e,{m:e.m+(e.pos===0?0:2)}):e);
  [[A,4],[Av,8],[B,12],[A,16]].forEach(([p,off])=>p.forEach(e=>ev.push({bar:e.bar+off,pos:e.pos,len:e.len,m:e.m})));
  return ev; // bars 0-3 intro (no melody), 4-19 melody → 20 bar loop
}
Object.values(TRACKS).forEach(t=>{t.mel=makeMelody(t);});

/* ---- audio graph ---- */
function ensure(){
  if(ctx)return true;
  try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return false;}
  out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
  bus=ctx.createGain();bus.gain.value=1;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
  bus.connect(lp);lp.connect(out);
  rev=ctx.createConvolver();const len=ctx.sampleRate*2.8,ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
  rev.buffer=ir;const wet=ctx.createGain();wet.gain.value=.42;bus.connect(rev);rev.connect(wet);wet.connect(lp);
  return true;
}
function piano(t,m,vel,dur){
  const f=mtof(m),g=ctx.createGain();g.connect(bus);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.006);g.gain.exponentialRampToValueAtTime(vel*.32,t+.3);
  const end=t+Math.max(.5,dur)+1.1;g.gain.exponentialRampToValueAtTime(.0004,end);
  [[1,1,'triangle'],[2,.28,'sine'],[3,.08,'sine'],[4,.04,'sine']].forEach(([h,a,type])=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f*h*(1+.0006*(h-1));const og=ctx.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(end+.05);});
}
function rhodes(t,m,vel,dur){
  const f=mtof(m),g=ctx.createGain(),trem=ctx.createOscillator(),tg=ctx.createGain();trem.frequency.value=4.2;tg.gain.value=vel*.25;trem.connect(tg);tg.connect(g.gain);
  g.connect(bus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.012);g.gain.exponentialRampToValueAtTime(vel*.4,t+.5);const end=t+dur+.9;g.gain.exponentialRampToValueAtTime(.0004,end);
  [[1,1],[2,.12]].forEach(([h,a])=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f*h;const og=ctx.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(end+.05);});
  trem.start(t);trem.stop(end+.05);
}
function pad(t,notes,dur,vel){
  const g=ctx.createGain(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;f.connect(g);g.connect(bus);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+dur*.35);g.gain.linearRampToValueAtTime(vel*.8,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur+.8);
  notes.forEach(n=>[-6,6].forEach(dt=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(n);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.9);}));
}
function noiseHit(t,vel,freq,len){
  const b=ctx.createBuffer(1,ctx.sampleRate*len,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const s=ctx.createBufferSource();s.buffer=b;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;const g=ctx.createGain();g.gain.value=vel;s.connect(f);f.connect(g);g.connect(bus);s.start(t);
}
function kick(t,vel){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(vel,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.32);}

function scheduleStep(i,t,tr){
  const bar=Math.floor(i/8)%20,pos=i%8,ch=tr.prog[bar%tr.prog.length],beat=60/tr.bpm,barLen=beat*4;
  if(pos===0){pad(t,ch,barLen,tr.style==='lofi'?.012:.02);piano(t,ch[0]-12,.16,barLen*.9);}
  if(tr.style==='arp'){const tones=[ch[0],ch[1],ch[2],ch[3]||ch[0]+12,ch[2]+12,ch[3]||ch[1]+12,ch[2],ch[1]];piano(t,tones[pos],pos===0?.1:.065,beat*.9);if(pos===4)piano(t,ch[0]-12+7,.08,beat*1.8);}
  else if(tr.style==='pop'){if(pos===0||pos===3||pos===6)ch.forEach(n=>piano(t,n,pos===0?.07:.05,beat*.8));if(pos===2||pos===6)piano(t,ch[0]-12,.06,beat*.5);}
  else{if(pos===0||pos===5)ch.forEach(n=>rhodes(t,n,pos===0?.06:.045,beat*1.4));if(pos===0||pos===5)kick(t,.22);if(pos===2||pos===6)noiseHit(t,.05,2200,.12);if(pos%2===1)noiseHit(t,.012,7000,.04);}
  if(bar>=4)tr.mel.filter(e=>e.bar===bar&&e.pos===pos).forEach(e=>(tr.style==='lofi'?rhodes:piano)(t,e.m,tr.style==='lofi'?.07:.11,e.len*beat/2));
}
function tick(){
  if(!cur||!ctx)return;const st=60/cur.bpm/2;
  while(nextT<ctx.currentTime+.35){let t=nextT;if(cur.style==='lofi'&&step%2===1)t+=st*.18;scheduleStep(step,t,cur);step++;nextT+=st;}
}
function level(){return vol*voiceDuck*sessDuck;}
function applyLevel(fast){const v=level();if(ctx&&out){const t=ctx.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(cur&&playing?v:0,t+(fast?.25:.8));}
  if(el)el.volume=Math.max(0,Math.min(1,v*1.6));}

/* ---- own files ---- */
function playFile(){
  if(!files.length)return false;
  if(!el){el=new Audio();el.addEventListener('ended',()=>{fileIdx=(fileIdx+1)%files.length;playFile();});}
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[URL.createObjectURL(files[fileIdx].blob)];
  el.src=urls[0];el.loop=files.length===1;applyLevel(true);const p=el.play();p&&p.catch(()=>{});return true;
}
function idb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('spellingForest',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});}
M.setFiles=async list=>{files=Array.from(list).map(f=>({blob:f,name:f.name}));fileIdx=0;try{const db=await idb();db.transaction('files','readwrite').objectStore('files').put(files,'music');}catch(e){}return files.length;};
M.loadFiles=async()=>{try{const db=await idb();files=await new Promise(res=>{const q=db.transaction('files').objectStore('files').get('music');q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([]);});}catch(e){files=[];}return files.map(f=>f.name);};
M.fileNames=()=>files.map(f=>f.name);
M.clearFiles=async()=>{files=[];if(el){el.pause();}try{const db=await idb();db.transaction('files','readwrite').objectStore('files').delete('music');}catch(e){}};

/* ---- public ---- */
M.TRACKS=TRACKS;
M.play=id=>{
  M.stop(true);playing=true;
  if(id==='mine'){cur=null;if(!playFile()){playing=false;return false;}return true;}
  if(!ensure())return false;ctx.resume&&ctx.resume();
  cur=TRACKS[id]||TRACKS.ballad;step=0;nextT=ctx.currentTime+.15;clearInterval(timer);timer=setInterval(tick,90);tick();applyLevel();return true;
};
M.stop=keep=>{playing=keep?playing:false;clearInterval(timer);timer=null;if(out&&ctx){out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setValueAtTime(0,ctx.currentTime);}if(el)el.pause();cur=null;if(!keep)playing=false;};
M.setVolume=v=>{vol=v;applyLevel(true);};
M.voice=on=>{voiceDuck=on?0:1;applyLevel(true);};
M.session=on=>{sessDuck=on?.3:1;applyLevel();};
M.isPlaying=()=>playing;
return M;
})();
