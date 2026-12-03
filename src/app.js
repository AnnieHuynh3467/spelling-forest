/* ============ SPELLING FOREST — APP / UI ============ */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
 say:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 slow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
 again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'};

/* ---------------- state ---------------- */
const KEY='spellingForest.v1';
const DEF={v:1,session:0,petals:0,mastered:{},unlocked:{},pairs:{},cats:{},errs:{},hist:[],days:{},srs:[],nb:[],custom:{},seenIntro:false,
  set:{accent:'GB',speed:1,lang:'vi',low:false,goal:30,count:10,cat:'Mochi',look:'tuxedo',view:'third',sound:false,music:true,track:'ballad',mvol:.35}};
let memOnly=false;
function clone(o){return JSON.parse(JSON.stringify(o));}
function merge(o){const d=clone(DEF);if(!o||typeof o!=='object')return d;for(const k in d){if(o[k]!==undefined)d[k]=k==='set'?Object.assign(d.set,o.set||{}):o[k];}return d;}
function load(){try{const s=localStorage.getItem(KEY);if(s)return merge(JSON.parse(s));}catch(e){memOnly=true;}return clone(DEF);}
let ST=load();if(ST.seenHelp===undefined)ST.seenHelp=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST));}catch(e){if(!memOnly){memOnly=true;toast('Trình duyệt không cho lưu. Hãy vào Tiến độ → Sao chép dữ liệu để giữ tiến độ.');}}}
function today(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
SF.setStats(ST);

/* ---------------- i18n ---------------- */
const TX={
vi:{train:'Luyện tập',look:'Nhìn lên',progress:'Tiến độ',notebook:'Sổ từ',days:'ngày',settings:'Cài đặt',
 chooseZone:'Chọn khu luyện tập',chooseSub:'Mỗi khu là một kỹ năng Part 1. Bấm để bắt đầu, hoặc đi bộ tới trạm phát sáng trong rừng.',
 practice:'Luyện tập',practiceSub:'Nghe lại thoải mái, có bản chậm, có giải thích ngay sau mỗi câu.',exam:'Thi thử',examSub:'Chỉ nghe 1 lần, có giới hạn giờ, không gợi ý. Giải thích ở cuối lượt.',
 items:'Số câu',start:'Bắt đầu',play:'Nghe',replay:'Nghe lại',slow:'Chậm',slowSpell:'Chậm phần đáp án',check:'Kiểm tra',next:'Câu tiếp',finish:'Xem kết quả',
 correct:'Chính xác!',wrong:'Chưa đúng',youWrote:'Bạn viết',answer:'Đáp án',what:'Lỗi gì',why:'Vì sao',right:'Dạng đúng',follow3:'3 câu luyện riêng lỗi này',
 transcript:'Xem lời thoại',backForest:'Về rừng',again:'Làm lượt mới',voice:'Giọng',noVoice:'Không tìm thấy giọng tiếng Anh trên thiết bị này. Hãy cài giọng English (UK) trong cài đặt hệ thống, hoặc mở bằng Chrome hoặc Edge.',
 locked:'Khu này mở khi bạn có {n} cánh hoa.',openEarly:'Mở sớm',review:'ôn lại',timeLeft:'Thời gian',continueMain:'Tiếp tục lượt chính',enter:'Vào'},
en:{train:'Train',look:'Look up',progress:'Progress',notebook:'Notebook',days:'days',settings:'Settings',
 chooseZone:'Choose a training zone',chooseSub:'Each zone trains one Part 1 skill. Tap one, or walk to a glowing station in the forest.',
 practice:'Practice',practiceSub:'Unlimited replays, slow mode, feedback after every item.',exam:'Exam',examSub:'Audio plays once, timed, no hints. Feedback at the end.',
 items:'Items',start:'Start',play:'Play',replay:'Replay',slow:'Slow',slowSpell:'Slow: answer part',check:'Check',next:'Next',finish:'See results',
 correct:'Correct!',wrong:'Not quite',youWrote:'You wrote',answer:'Answer',what:'What went wrong',why:'Why',right:'Correct form',follow3:'3 targeted items on this error',
 transcript:'Show transcript',backForest:'Back to forest',again:'New round',voice:'Voice',noVoice:'No English voice found on this device. Install an English (UK) voice in system settings, or use Chrome or Edge.',
 locked:'This zone opens at {n} petals.',openEarly:'Open now',review:'review',timeLeft:'Time',continueMain:'Continue main round',enter:'Enter'}};
const t=k=>(TX[ST.set.lang]||TX.vi)[k]||TX.vi[k]||k;
function applyI18n(){document.documentElement.lang=ST.set.lang;document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=t(el.dataset.i);});}

/* ---------------- UI helpers ---------------- */
let toastT;function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),3200);}
const overlay=$('#overlay'),sheet=$('#sheet');
function openSheet(html){sheet.innerHTML='<button class="x" data-act="close" aria-label="Đóng">×</button>'+html;overlay.hidden=false;window.World&&World.ok&&World.setInput(false);sheet.scrollTop=0;hidePop();}
function closeSheet(){stopAudio();clearTimer();overlay.hidden=true;SES=null;Music.session(false);window.World&&World.ok&&World.setInput(true);mochiTip();}
overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)closeSheet();});
function setBub(html,ms){$('#bub').innerHTML=html;$('#bub').style.display='';if(ms){clearTimeout(setBub.t);setBub.t=setTimeout(mochiTip,ms);}}

/* ---------------- HUD ---------------- */
function streak(){let n=0;const d=new Date();if(!ST.days[today(d)])d.setDate(d.getDate()-1);while(ST.days[today(d)]){n++;d.setDate(d.getDate()-1);}return n;}
function refreshHud(){
  $('#petals').textContent=ST.petals;$('#streak').textContent=streak();
  const done=ST.days[today()]||0,goal=ST.set.goal||30;$('#goaltxt').textContent=done+'/'+goal;$('#goalring').style.setProperty('--p',Math.min(100,Math.round(done/goal*100)));
  if(World.ok){World.setBloom(ST.petals);ZONES.forEach(z=>World.setZoneState(z.id,{locked:isLocked(z),need:z.unlock,mastered:!!ST.mastered[z.id]}));}
}
function isLocked(z){return z.unlock>ST.petals&&!ST.unlocked[z.id];}

/* ---------------- Mochi ---------------- */
function catName(){return (ST.set.cat||'Mochi').trim()||'Mochi';}
function drawMochi(){
  const r=ST.set.look==='ragdoll';const a=r?'#f6f1ea':'#1e1e22',b=r?'#9c8f86':'#f7f7f2',eye=r?'#5aa9f0':'#8fd16a';
  $('#mochiSvg').innerHTML=`<circle cx="32" cy="36" r="20" fill="${a}"/><path d="M14 30 16 10l12 12z" fill="${r?b:a}"/><path d="M50 30 48 10 36 22z" fill="${r?b:a}"/>`+
   (r?`<ellipse cx="32" cy="34" rx="13" ry="10" fill="${b}" opacity=".55"/>`:`<path d="M32 22c4 6 10 10 10 20H22c0-10 6-14 10-20z" fill="${b}"/>`)+
   `<ellipse cx="25" cy="34" rx="3.6" ry="4.2" fill="${eye}"/><ellipse cx="39" cy="34" rx="3.6" ry="4.2" fill="${eye}"/><ellipse cx="25" cy="34.5" rx="1.4" ry="3" fill="#111"/><ellipse cx="39" cy="34.5" rx="1.4" ry="3" fill="#111"/><path d="M30 41h4l-2 2z" fill="#f3a5b5"/>`;
  if(World.ok){World.setCatLook(ST.set.look);World.catName=catName();}
}
const TIPS={
 teenty:'Mẹo -teen/-ty: nghe xem có âm <b>/n/</b> ở cuối không. "fif-TEEN" có /n/, "FIF-ty" thì không.',
 confusion:'Cặp chữ bạn hay nhầm đang được ưu tiên trong <b>Letter Grove</b>. Mở Tiến độ để luyện riêng từng cặp.',
 double:'Nghe "<b>double</b>" là viết ngay 2 chữ cái. Có người lại đọc chữ đó 2 lần liền.',
 trap:'Sau "<b>sorry</b>", "<b>actually</b>", "<b>I mean</b>" thường là đáp án thật.',
 digit:'"<b>Oh</b>" là số 0. Số di động UK có 11 chữ số, hãy đếm lại sau khi ghi.',
 missing:'Ghi từng chữ ngay khi nghe, đừng đợi người nói đọc hết rồi mới viết.',
 empty:'Đừng bỏ trống. Một câu đoán vẫn có cơ hội đúng.'};
const GENERIC=['Trong Part 1, đáp án thường được đánh vần ngay sau "<b>That\'s…</b>" hoặc "<b>It\'s spelt…</b>".',
 'Đọc trước nhãn câu hỏi (Surname, Postcode…) để đoán sẽ nghe chữ hay số.','Bấm vào bất kỳ cây hoa nào để học tên tiếng Anh và cách đọc.',
 'Nhấn <b>L</b> hoặc nút Nhìn lên để ngắm tán rừng.','Mục tiêu hôm nay: '+(ST.set.goal||30)+' câu. Mỗi lượt khoảng 10 câu, 10–15 phút.'];
function mochiTip(){
  const errs=Object.entries(ST.errs).sort((a,b)=>b[1]-a[1]);
  let msg=errs.length&&errs[0][1]>=2&&TIPS[errs[0][0]]&&Math.random()<.6?TIPS[errs[0][0]]:GENERIC[Math.floor(Math.random()*GENERIC.length)];
  setBub('<b>'+esc(catName())+':</b> '+msg);
}

/* ---------------- speech ---------------- */
let VOICES=[];const hasTTS='speechSynthesis' in window;
function loadVoices(){if(!hasTTS)return;VOICES=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));}
if(hasTTS){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;}
const ACC_TAG={GB:'en-gb',AU:'en-au',US:'en-us'};
function voicesFor(acc){return VOICES.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(ACC_TAG[acc]));}
function resolveAccent(pref){if(pref==='RANDOM'){const av=['GB','AU','US'].filter(a=>voicesFor(a).length);return av.length?av[Math.floor(Math.random()*av.length)]:'GB';}return pref;}
const voiceMap=new Map();
function voicesForItem(it){if(voiceMap.has(it.id))return voiceMap.get(it.id);let vs=voicesFor(it.accent);if(!vs.length)vs=VOICES;
  const a=vs.length?vs[Math.floor(Math.random()*vs.length)]:null;const o=vs.filter(v=>v!==a);const b=o.length?o[Math.floor(Math.random()*o.length)]:a;const pair=[a,b];voiceMap.set(it.id,pair);return pair;}
let playTok=0;
function stopAudio(){playTok++;if(hasTTS)speechSynthesis.cancel();Music.voice(false);}
function playScript(it,rate,onlyAns){
  if(!hasTTS){toast(t('noVoice'));return Promise.resolve(false);}
  const tok=++playTok;speechSynthesis.cancel();const [v0,v1]=voicesForItem(it);
  const segs=onlyAns?it.script.filter(s=>s.a):it.script;let i=0;Music.voice(true);
  return new Promise(res0=>{const res=v=>{if(tok===playTok||!v)setTimeout(()=>{if(tok===playTok)Music.voice(false);},350);res0(v);};
    const next=()=>{if(tok!==playTok)return res(false);if(i>=segs.length)return res(true);
      const s=segs[i++];const u=new SpeechSynthesisUtterance(SF.segText(s,it.accent));const v=s.r?v1:v0;
      if(v){u.voice=v;u.lang=v.lang;}else u.lang=ACC_TAG[it.accent]||'en-GB';
      u.rate=rate*(s.sp?.92:1);u.pitch=(s.r&&v0===v1)?1.2:1;
      let done=false;const fin=()=>{if(done)return;done=true;setTimeout(next,(s.gap||250)/rate);};
      u.onend=fin;u.onerror=fin;setTimeout(fin,9000);speechSynthesis.speak(u);};
    next();});
}
function speakText(txt,acc){if(!hasTTS){toast(t('noVoice'));return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const vs=voicesFor(acc||'GB');const v=vs[0]||VOICES[0];if(v){u.voice=v;u.lang=v.lang;}else u.lang='en-GB';u.rate=.92*(ST.set.speed||1);Music.voice(true);u.onend=u.onerror=()=>Music.voice(false);setTimeout(()=>Music.voice(false),6000);speechSynthesis.speak(u);}

/* ---------------- zones ---------------- */
function zoneById(id){return ZONES.find(z=>z.id===id);}
function zoneForModule(m){return ZONES.find(z=>z.module===m)||ZONES[0];}
function openZones(){
  openSheet(`<h2>${t('chooseZone')}</h2><p class="sub">${t('chooseSub')}</p><div class="zonelist">${ZONES.map(z=>{const c=ST.cats[z.module]||{seen:0,correct:0};const lk=isLocked(z);
    return `<button class="zcard ${lk?'locked':''}" data-act="zone" data-z="${z.id}"><b><span class="dot" style="background:${z.color}"></span>${esc(z.name)}</b><small>${esc(z.vi)}${lk?' · cần '+z.unlock+' cánh hoa':''}</small><small>${c.seen?Math.round(c.correct/c.seen*100)+'% đúng · '+c.seen+' câu':'Chưa luyện'}${ST.mastered[z.id]?' · Đã thành thạo':''}</small></button>`;}).join('')}</div>`);
}
let pendingMode='practice';
function zoneStart(id,focus){
  const z=zoneById(id);if(!z)return;
  if(window.World&&World.ok&&!focus)World.teleport(id);
  if(isLocked(z)){openSheet(`<h2>${esc(z.name)}</h2><p class="sub">${esc(z.desc)}</p><p>${t('locked').replace('{n}',z.unlock)} Bạn đang có ${ST.petals}.</p><div class="row"><button class="btn accent" data-act="unlock" data-z="${id}">${t('openEarly')}</button><button class="btn ghost" data-act="zones">← Khu khác</button></div>`);return;}
  const due=(ST.srs||[]).filter(x=>x.item.module===z.module&&x.due<=ST.session+1).length;
  const weak=z.module==='letters'?topPairs(3).map(p=>p.k.replace('/',' ↔ ')).join(', '):'';
  openSheet(`<h2>${esc(z.name)}</h2><p class="sub">${esc(z.vi)} · ${esc(z.desc)}</p>
   <div class="modes"><button class="mode" data-act="mode" data-m="practice" aria-pressed="${pendingMode==='practice'}"><b>${t('practice')}</b><small>${t('practiceSub')}</small></button><button class="mode" data-act="mode" data-m="exam" aria-pressed="${pendingMode==='exam'}"><b>${t('exam')}</b><small>${t('examSub')}</small></button></div>
   <div class="spread"><label class="row">${t('items')} <select id="nItems" class="btn ghost">${[5,10,15,20].map(n=>`<option ${n==(ST.set.count||10)?'selected':''}>${n}</option>`).join('')}</select></label>
   <span class="voice">${voiceLabel()}</span></div>
   ${due?`<p class="tip">${due} câu sai trước đây sẽ được trộn vào để ôn lại.</p>`:''}${weak?`<p class="tip">Ưu tiên các cặp bạn hay nhầm: ${esc(weak)}</p>`:''}
   <div class="row" style="margin-top:14px"><button class="btn primary" data-act="start" data-z="${id}">${t('start')}</button><button class="btn ghost" data-act="zones">← Khu khác</button></div>`);
}
function voiceLabel(){if(!hasTTS||!VOICES.length)return '<span style="color:var(--bad)">'+t('noVoice')+'</span>';const acc=ST.set.accent==='RANDOM'?'Ngẫu nhiên':ST.set.accent;const n=ST.set.accent==='RANDOM'?VOICES.length:voicesFor(ST.set.accent).length;return t('voice')+': '+acc+' · '+(n?n+' giọng trên máy':'không có giọng '+acc+', dùng giọng English khác');}

/* ---------------- session ---------------- */
let SES=null,timerRAF=0;
function startSession(zoneId,mode,focus,n,parent){
  const z=zoneById(zoneId);ST.session++;save();
  const items=SF.buildSession(ST,z.module,n||10,focus);items.forEach(it=>{it.accent=resolveAccent(ST.set.accent);});
  SES={zone:zoneId,module:z.module,mode,items,idx:0,results:[],focus,parent,run:0};Music.session(true);renderItem();
}
function clearTimer(){cancelAnimationFrame(timerRAF);timerRAF=0;}
function renderItem(){
  clearTimer();const s=SES,it=s.items[s.idx],z=zoneById(s.zone),exam=s.mode==='exam';
  const fields=it.gaps?it.gaps.map((g,i)=>`<div class="field"><label for="ans${i}">${i+1}. ${esc(g.label)}</label><input id="ans${i}" autocomplete="off" autocapitalize="off" spellcheck="false" data-gap="${i}"></div>`).join('')
    :`<div class="field"><label for="ans0">${esc(it.label)}</label><input id="ans0" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`;
  openSheet(`<div class="spread"><b>${esc(z.name)} <span class="tag">${exam?t('exam'):t('practice')}</span>${it.review?'<span class="tag">'+t('review')+'</span>':''}</b><span class="voice">${s.idx+1}/${s.items.length}</span></div>
   <div class="prog"><i style="width:${s.idx/s.items.length*100}%"></i></div>
   ${it.gaps?`<h3 style="margin-top:0">${esc(it.label)}</h3>`:''}<p class="instr">${esc(it.instruction)}</p>
   <div class="play"><button class="bigplay" id="bPlay" data-act="play" aria-label="${t('play')}">${ICON.play}</button>
   ${exam?'':`<button class="btn ghost" data-act="replay">${ICON.again}${t('replay')}</button><button class="btn ghost" data-act="slow">${ICON.slow}${t('slow')}</button>${it.script.some(x=>x.sp)?`<button class="btn ghost" data-act="slowans">${t('slowSpell')}</button>`:''}`}
   <span class="voice" id="vlab"></span></div>
   ${exam?'<div class="timer" id="timer" hidden><i></i></div>':''}
   <form id="ansForm">${fields}<div class="row" style="margin-top:12px"><button class="btn primary" type="submit">${t('check')}</button></div></form>`);
  const [v0]=voicesForItem(it);$('#vlab').textContent=v0?(v0.name+' · '+v0.lang):(hasTTS?'':t('noVoice'));
  $('#ansForm').addEventListener('submit',e=>{e.preventDefault();submit();});
  s.played=false;doPlay(1,false);
  setTimeout(()=>{const f=$('#ans0');f&&f.focus({preventScroll:true});},60);
}
function doPlay(mult,onlyAns){
  const s=SES;if(!s)return;const it=s.items[s.idx],exam=s.mode==='exam';
  if(exam&&s.played)return;s.played=true;
  const b=$('#bPlay');if(b){b.classList.add('playing');if(exam)b.disabled=true;}
  const run=++s.run;
  playScript(it,(ST.set.speed||1)*mult,onlyAns).then(()=>{if(!SES||SES!==s||run!==s.run)return;const bb=$('#bPlay');bb&&bb.classList.remove('playing');if(exam)startTimer(it.gaps?75:30);});
}
function startTimer(sec){const el=$('#timer');if(!el)return;el.hidden=false;const bar=el.firstElementChild;const t0=performance.now();
  const step=now=>{const k=1-(now-t0)/(sec*1000);bar.style.width=Math.max(0,k*100)+'%';if(k<=0){timerRAF=0;submit();return;}timerRAF=requestAnimationFrame(step);};timerRAF=requestAnimationFrame(step);}
function evalOne(item,gi,ans){
  const g=gi!=null?item.gaps[gi]:item;const meta=g.meta||item.meta||{};
  const ok=SF.isCorrect(g.kind,ans,g.answer,meta);
  let cls=null,exp=null;if(!ok){cls=SF.classify(g.kind,ans,g.answer,meta);exp=SF.explain(item,gi,ans,cls);}
  if(ok&&(g.kind==='text'||g.kind==='code'||g.kind==='email'))cls={ops:SF.align(SF.norm(g.kind,ans),SF.norm(g.kind,g.answer))};
  record(item,g,ok,cls);
  return {gi,ans,ok,cls,exp,answer:g.answer,kind:g.kind,label:g.label};
}
function record(item,g,ok,cls){
  const c=ST.cats[item.module]||(ST.cats[item.module]={seen:0,correct:0});c.seen++;if(ok)c.correct++;
  const up=String(g.answer).toUpperCase();
  if(/[A-Z]/.test(up)&&g.kind!=='date'&&g.kind!=='time')SF.PAIR_SET.forEach(pk=>{const [a,b]=pk.split('/');if(up.includes(a)||up.includes(b))(ST.pairs[pk]||(ST.pairs[pk]={seen:0,wrong:0})).seen++;});
  if(!ok){ST.errs[cls.type]=(ST.errs[cls.type]||0)+1;(cls.pairs||[]).forEach(pk=>{if(SF.PAIR_SET.has(pk)){const p=ST.pairs[pk]||(ST.pairs[pk]={seen:1,wrong:0});p.wrong++;}});}
  else ST.petals++;
  const d=today();ST.days[d]=(ST.days[d]||0)+1;
}
let streakOk=0;
function submit(){
  const s=SES;if(!s)return;clearTimer();stopAudio();const it=s.items[s.idx];
  const evals=it.gaps?it.gaps.map((g,i)=>evalOne(it,i,($('#ans'+i)||{}).value||'')):[evalOne(it,null,($('#ans0')||{}).value||'')];
  const allOk=evals.every(e=>e.ok);SF.srsUpdate(ST,it,allOk);save();refreshHud();
  s.results.push({item:it,evals,ok:allOk});
  if(allOk){streakOk++;if(streakOk%3===0&&World.ok)World.celebrate();}else streakOk=0;
  if(s.mode==='exam'){nextItem();return;}
  renderFeedback(s.results[s.results.length-1],true);
}
function nextItem(){const s=SES;if(!s)return;s.idx++;if(s.idx>=s.items.length)finishSession();else renderItem();}
function diffHTML(e){
  if(!e.cls||!e.cls.ops)return [esc(e.ans||'—'),esc(e.answer)];
  let a='',c='';e.cls.ops.forEach(o=>{if(o.o==='='){a+=esc(o.c);c+=esc(o.c);}else if(o.o==='~'){a+=`<span class="w">${esc(o.a)}</span>`;c+=`<span class="g">${esc(o.c)}</span>`;}else if(o.o==='-'){a+='<span class="m">_</span>';c+=`<span class="g">${esc(o.c)}</span>`;}else a+=`<span class="x2">${esc(o.a)}</span>`;});
  return [a||'—',c];
}
function evalBlock(e,withFollow){
  const [a,c]=diffHTML(e);
  let h=`<div class="cmp"><span>${t('youWrote')}</span><span class="diff">${a}</span><span>${t('answer')}</span><span class="diff">${c}</span></div>`;
  if(!e.ok){const x=e.exp;h+=`<p class="tag" style="margin:0 0 6px">${esc(SF.TYPE_NAME[e.cls.type]||e.cls.type)}</p><ol class="why"><li><b>${t('what')}</b>${esc(x.what)}</li><li><b>${t('why')}</b>${esc(x.why)}</li><li><b>${t('right')}</b>${esc(x.right)}</li></ol>${x.tip?`<p class="tip">${esc(x.tip)}</p>`:''}`;
    if(withFollow&&x.focus)h+=`<button class="btn accent" data-act="follow" data-f='${esc(JSON.stringify(x.focus))}'>${t('follow3')}</button>`;}
  return h;
}
function transcriptHTML(it){return `<details><summary>${t('transcript')}</summary><div class="ts">${SF.transcript(it.script,it.accent,it.roles).map(l=>`<p><b>${esc(l.who)}:</b> ${esc(l.text)}</p>`).join('')}</div></details>`;}
function renderFeedback(r,live){
  const s=SES,last=s.idx>=s.items.length-1;
  const head=r.ok?`<p class="verdict ok">${t('correct')} <span class="tag">+${r.evals.filter(e=>e.ok).length} cánh hoa</span></p>`:`<p class="verdict bad">${t('wrong')}</p>`;
  const body=r.evals.map(e=>(r.item.gaps?`<h3>${e.gi+1}. ${esc(e.label)} ${e.ok?'<span class="tag" style="color:var(--ok)">đúng</span>':''}</h3>`:'')+(e.ok&&r.item.gaps?'':evalBlock(e,true))).join('');
  openSheet(`<div class="spread"><b>${esc(zoneById(s.zone).name)} <span class="tag">${t('practice')}</span></b><span class="voice">${s.idx+1}/${s.items.length}</span></div><div class="prog"><i style="width:${(s.idx+1)/s.items.length*100}%"></i></div>
   ${head}${body}${transcriptHTML(r.item)}
   <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="replay2">${ICON.again}${t('replay')}</button><button class="btn primary" data-act="next" id="bNext">${last?t('finish'):t('next')} →</button></div>`);
  setTimeout(()=>{const b=$('#bNext');b&&b.focus({preventScroll:true});},60);
  if(r.ok)setBub('<b>'+esc(catName())+':</b> '+['Chuẩn luôn!','Tai thính đấy!','Đúng từng chữ!','Tuyệt!'][Math.floor(Math.random()*4)],2500);
}
function finishSession(){
  const s=SES;const total=s.results.reduce((a,r)=>a+r.evals.length,0),ok=s.results.reduce((a,r)=>a+r.evals.filter(e=>e.ok).length,0);
  const pct=total?Math.round(ok/total*100):0;
  ST.hist.push({d:today(),z:s.zone,m:s.mode,n:total,c:ok,f:!!s.focus});if(ST.hist.length>300)ST.hist=ST.hist.slice(-300);
  let mastered=false;if(s.mode==='exam'&&total>=8&&pct>=90&&!ST.mastered[s.zone]){ST.mastered[s.zone]=true;mastered=true;}
  save();refreshHud();if(pct>=80&&World.ok)World.celebrate();
  const byType={};s.results.forEach(r=>r.evals.forEach(e=>{if(!e.ok){byType[e.cls.type]=(byType[e.cls.type]||0)+1;}}));
  const top=Object.entries(byType).sort((a,b)=>b[1]-a[1]);
  const wrong=s.results.flatMap(r=>r.evals.filter(e=>!e.ok).map(e=>({r,e})));
  const firstFocus=wrong.length?wrong[0].e.exp.focus:null;
  const topFocus=top.length?(wrong.find(w=>w.e.cls.type===top[0][0])||{}).e:null;
  openSheet(`<h2>${pct}% <span style="font-weight:500;font-size:.6em;color:var(--muted)">${ok}/${total} đúng</span></h2>
   <p class="sub">${esc(zoneById(s.zone).name)} · ${s.mode==='exam'?t('exam'):t('practice')} · +${ok} cánh hoa</p>
   ${mastered?'<p class="tip"><b>Hoa vàng!</b> Bạn đã thành thạo khu này ở chế độ Thi thử (≥ 90%).</p>':''}
   ${top.length?`<h3>Lỗi trong lượt này</h3>${top.map(([k,v])=>`<div class="bar"><span>${esc(SF.TYPE_NAME[k]||k)}</span><span class="t"><i style="width:${v/total*100}%"></i></span><span class="n">${v}</span></div>`).join('')}`:'<p class="tip">Không sai câu nào. Thử chế độ Thi thử hoặc tăng tốc độ đọc lên 1,15×.</p>'}
   ${wrong.length?`<h3>Xem lại từng câu sai</h3>${wrong.map(({r,e},i)=>`<details><summary>${esc(e.label||r.item.label)}: ${esc(e.ans||'(trống)')} → <b>${esc(e.answer)}</b></summary>${evalBlock(e,false)}${transcriptHTML(r.item)}</details>`).join('')}`:''}
   <div class="row" style="margin-top:16px">
    ${s.parent?`<button class="btn primary" data-act="resume">${t('continueMain')} →</button>`:''}
    ${topFocus?`<button class="btn accent" data-act="follow" data-f='${esc(JSON.stringify(topFocus.exp.focus))}'>Luyện riêng: ${esc(SF.TYPE_NAME[topFocus.cls.type])}</button>`:''}
    ${s.parent?'':`<button class="btn ${topFocus?'ghost':'primary'}" data-act="start" data-z="${s.zone}">${t('again')}</button>`}
    <button class="btn ghost" data-act="close">${t('backForest')}</button></div>`);
  SES=s;SES.done=true;
}

/* ---------------- dashboard ---------------- */
function topPairs(n){return Object.entries(ST.pairs).map(([k,v])=>({k,w:v.wrong,s:v.seen,r:v.seen?v.wrong/v.seen:0})).filter(x=>x.w>0).sort((a,b)=>b.w-a.w||b.r-a.r).slice(0,n);}
function openStats(){
  const tot=Object.values(ST.cats).reduce((a,c)=>a+c.seen,0),cor=Object.values(ST.cats).reduce((a,c)=>a+c.correct,0);
  const pairs=topPairs(5),errs=Object.entries(ST.errs).sort((a,b)=>b[1]-a[1]),maxE=errs.length?errs[0][1]:1;
  const due=(ST.srs||[]).length;
  openSheet(`<h2>${t('progress')}</h2><p class="sub">${tot?'Độ chính xác chung '+Math.round(cor/tot*100)+'% trên '+tot+' câu':'Chưa có dữ liệu. Làm một lượt luyện tập đầu tiên nhé.'}</p>
   <div class="stats"><div class="stat"><b>${ST.petals}</b><span>cánh hoa</span></div><div class="stat"><b>${streak()}</b><span>ngày liên tiếp</span></div><div class="stat"><b>${ST.days[today()]||0}/${ST.set.goal}</b><span>câu hôm nay</span></div><div class="stat"><b>${due}</b><span>câu đang chờ ôn</span></div></div>
   <h3>Theo kỹ năng</h3>${ZONES.map(z=>{const c=ST.cats[z.module];const p=c&&c.seen?Math.round(c.correct/c.seen*100):null;return `<div class="bar"><span>${esc(z.name)}</span><span class="t"><i style="width:${p||0}%;background:${z.color}"></i></span><span class="n">${p==null?'—':p+'%'}</span></div>`;}).join('')}
   <h3>Xu hướng các lượt gần đây</h3><div class="fig" id="trend"><svg></svg></div>
   <h3>Top 5 cặp chữ bạn hay nhầm</h3>${pairs.length?pairs.map(p=>`<div class="spread" style="border-bottom:1px solid var(--line);padding:6px 0"><span><b>${esc(p.k.replace('/',' ↔ '))}</b> <small style="color:var(--muted)">sai ${p.w} / ${p.s} lần gặp</small></span><button class="btn ghost" data-act="pair" data-p="${esc(p.k)}">Luyện cặp này</button></div>`).join(''):'<p class="sub">Chưa có cặp nào bị nhầm.</p>'}
   <h3>Loại lỗi</h3>${errs.length?errs.map(([k,v])=>`<div class="bar"><span>${esc(SF.TYPE_NAME[k]||k)}</span><span class="t"><i style="width:${v/maxE*100}%;background:var(--petal)"></i></span><span class="n">${v}</span></div>`).join(''):'<p class="sub">Chưa có lỗi nào.</p>'}
   <h3>Sao lưu tiến độ</h3><p class="sub">Tiến độ chỉ lưu trên trình duyệt này. Sao chép đoạn dữ liệu dưới đây để chuyển sang máy khác, hoặc dán dữ liệu cũ vào rồi bấm Nạp.</p>
   <textarea id="exp" aria-label="Dữ liệu tiến độ"></textarea>
   <div class="row" style="margin-top:8px"><button class="btn ghost" data-act="copy">Sao chép dữ liệu</button><button class="btn ghost" data-act="import">Nạp dữ liệu đã dán</button><button class="btn ghost" data-act="reset" style="color:var(--bad)">Xoá tiến độ</button></div><p id="resetQ"></p>`);
  $('#exp').value=JSON.stringify(ST);
  drawTrend();
}
function drawTrend(){
  const box=$('#trend');if(!box)return;const svg=box.querySelector('svg');const h=ST.hist.slice(-14);
  const draw=()=>{const W=box.clientWidth,H=box.clientHeight;if(!h.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="14">Chưa có lượt nào</text>`;return;}
    const pad=28,sx=i=>pad+(h.length<2?.5:i/(h.length-1))*(W-pad*2),sy=v=>H-22-(v/100)*(H-44);
    const pts=h.map((x,i)=>[sx(i),sy(x.n?x.c/x.n*100:0)]);
    svg.innerHTML=`<line x1="${pad}" x2="${W-pad}" y1="${sy(90)}" y2="${sy(90)}" stroke="#f5c542" stroke-dasharray="4 4"/><text x="${W-pad}" y="${sy(90)-5}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">90%</text>`+
      `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#7a5bd1" stroke-width="2.5"/>`+
      pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${h[i].m==='exam'?5:4}" fill="${h[i].m==='exam'?'#ec7fa9':'#7a5bd1'}"><title>${h[i].d} · ${h[i].m==='exam'?'Thi thử':'Luyện'} · ${h[i].c}/${h[i].n}</title></circle>`).join('')+
      `<text x="${pad}" y="${H-6}" font-size="12" fill="currentColor" opacity=".7">${W<520?'':'Chấm hồng = Thi thử'}</text>`;};
  draw();const ro=new ResizeObserver(draw);ro.observe(box);
}

/* ---------------- settings ---------------- */
function seg(name,opts,cur){return `<div class="seg" role="group">${opts.map(([v,l])=>`<button data-act="set" data-k="${name}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;}
function openSettings(){
  const S=ST.set;const cnt=a=>voicesFor(a).length;
  openSheet(`<h2>${t('settings')}</h2><p class="sub">Giọng đọc là giọng có sẵn trên thiết bị (Web Speech). Máy có thể có hoặc không có giọng Anh-Anh, Anh-Úc.</p>
   <div class="set"><span>Giọng</span><select id="sAcc">${[['GB','Anh-Anh (en-GB) · '+cnt('GB')],['AU','Anh-Úc (en-AU) · '+cnt('AU')],['US','Anh-Mỹ (en-US) · '+cnt('US')],['RANDOM','Ngẫu nhiên theo câu']].map(([v,l])=>`<option value="${v}" ${S.accent===v?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="set"><span>Tốc độ đọc</span>${seg('speed',[[0.8,'0,8×'],[1,'1,0×'],[1.15,'1,15×']],S.speed)}</div>
   <div class="set"><span>Thử giọng</span><button class="btn ghost" data-act="testVoice">${ICON.say} A, E, I · G, J · fourteen, forty</button></div>
   <div class="set"><span>Mục tiêu mỗi ngày (câu)</span><input type="number" id="sGoal" min="5" max="200" value="${S.goal}"></div>
   <div class="set"><span>Số câu mỗi lượt</span>${seg('count',[[5,'5'],[10,'10'],[15,'15'],[20,'20']],S.count)}</div>
   <div class="set"><span>Tên chú mèo</span><input type="text" id="sCat" maxlength="16" value="${esc(S.cat)}"></div>
   <div class="set"><span>Ngoại hình mèo</span>${seg('look',[['tuxedo','Đen trắng'],['ragdoll','Lông trắng mắt xanh']],S.look)}</div>
   <div class="set"><span>Góc nhìn</span>${seg('view',[['third','Ngôi thứ 3'],['first','Ngôi thứ 1']],S.view)}</div>
   <div class="set"><span>Đồ hoạ</span>${seg('low',[[false,'Đẹp'],[true,'Nhẹ (điện thoại)']],S.low)}</div>
   <h3>Nhạc nền</h3>
   <div class="set"><span>Nhạc nền</span>${seg('music',[[false,'Tắt'],[true,'Bật']],S.music)}</div>
   <div class="set"><span>Bài</span><select id="sTrack">${Object.entries(Music.TRACKS).map(([k,v])=>`<option value="${k}" ${S.track===k?'selected':''}>${esc(v.name)} · ${esc(v.vi)}</option>`).join('')}<option value="mine" ${S.track==='mine'?'selected':''}>Nhạc của tôi (file trên máy)</option></select></div>
   <div class="set"><span>Âm lượng nhạc</span><input type="range" id="sVol" min="0" max="1" step="0.05" value="${S.mvol}" aria-label="Âm lượng nhạc"></div>
   <div class="set"><span>Nhạc của tôi</span><div><label class="btn ghost" style="display:inline-flex">Chọn file nhạc…<input type="file" id="sFile" accept="audio/*" multiple hidden></label> <small id="fileNames" style="color:var(--muted)"></small></div></div>
   <p class="sub" style="font-size:13px">Ba bài có sẵn là nhạc gốc soạn riêng cho trang này theo phong cách ballad K-pop, pop Âu Mỹ và lo-fi TikTok. Muốn nghe bản piano cover bạn thích, hãy chọn file nhạc có sẵn trên máy. Nhạc tự tắt khi giọng đọc bài nghe vang lên và nhỏ lại khi đang làm bài.</p>
   <div class="set"><span>Âm thanh rừng (chim hót)</span>${seg('sound',[[false,'Tắt'],[true,'Bật']],S.sound)}</div>
   <div class="set"><span>Ngôn ngữ giao diện</span>${seg('lang',[['vi','Tiếng Việt'],['en','English']],S.lang)}</div>
   <p class="sub" style="margin-top:14px">Phần giải thích lỗi luôn bằng tiếng Việt, thuật ngữ giữ tiếng Anh.</p>`);
  $('#sAcc').addEventListener('change',e=>{S.accent=e.target.value;save();});
  $('#sGoal').addEventListener('change',e=>{S.goal=Math.max(5,Math.min(200,+e.target.value||30));save();refreshHud();});
  $('#sCat').addEventListener('change',e=>{S.cat=e.target.value.trim()||'Mochi';save();drawMochi();mochiTip();});
  $('#sTrack').addEventListener('change',e=>{S.track=e.target.value;S.music=true;save();startMusic(true);openSettings();});
  $('#sVol').addEventListener('input',e=>{S.mvol=+e.target.value;Music.setVolume(S.mvol);save();});
  $('#sFile').addEventListener('change',async e=>{if(!e.target.files.length)return;const n=await Music.setFiles(e.target.files);S.track='mine';S.music=true;save();startMusic(true);toast('Đã thêm '+n+' bài. Nhạc được lưu trên trình duyệt này.');openSettings();});
  const fn=Music.fileNames();$('#fileNames').textContent=fn.length?fn.join(', '):'Chưa chọn file';
}
function applySet(k,v){
  const S=ST.set;if(k==='speed'||k==='count')v=+v;if(k==='low'||k==='sound')v=v==='true';S[k]=v;save();
  if(k==='look')drawMochi();if(k==='view'&&World.ok)World.setView(v);if(k==='low'&&World.ok)World.setLow(v);if(k==='lang'){applyI18n();}if(k==='sound')ambient(v);if(k==='music')startMusic(v);
  openSettings();
}

/* ---------------- music ---------------- */
function startMusic(on){
  if(on===false||!ST.set.music){Music.stop();refreshMusicBtn();return;}
  Music.setVolume(ST.set.mvol);
  let ok=Music.play(ST.set.track);
  if(!ok&&ST.set.track==='mine'){toast('Chưa có file nhạc. Đang phát bài có sẵn.');ok=Music.play('ballad');}
  refreshMusicBtn();
}
function refreshMusicBtn(){const b=$('#bMusic');if(b)b.setAttribute('aria-pressed',String(Music.isPlaying()));}
let gestureDone=false;
function firstGesture(){if(gestureDone)return;gestureDone=true;if(ST.set.music)startMusic(true);if(ST.set.sound)ambient(true);}
document.addEventListener('pointerdown',firstGesture,{capture:true});document.addEventListener('keydown',firstGesture,{capture:true});

/* ---------------- movement help ---------------- */
function isTouch(){return document.body.classList.contains('touch');}
function showHelp(){const h=$('#help');
  h.innerHTML=isTouch()?`<b>Cách di chuyển</b><ul><li><b>Chạm vào mặt đất</b>: nhân vật đi tới đó</li><li><b>Cần điều khiển</b> góc trái dưới: kéo để đi</li><li><b>Vuốt</b> màn hình: xoay góc nhìn</li><li><b>Chạm trạm phát sáng</b>: bắt đầu luyện · <b>chạm cây hoa</b>: học từ</li></ul><button class="btn primary" data-act="helpok">Đã hiểu</button>`
   :`<b>Cách di chuyển</b><ul><li><b>Bấm chuột vào mặt đất</b>: nhân vật đi tới chỗ đó</li><li>Hoặc phím <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> · giữ <kbd>Shift</kbd> để chạy</li><li><b>Giữ chuột và kéo</b>: xoay góc nhìn · <b>cuộn chuột</b>: phóng to/thu nhỏ</li><li><b>Bấm trạm phát sáng</b> để luyện · <b>bấm cây hoa</b> để học từ</li></ul><p class="sub" style="font-size:13px;margin:6px 0">Nếu bấm phím không thấy đi: bấm chuột vào khu rừng một lần trước, rồi tắt bộ gõ tiếng Việt (Unikey/EVKey).</p><button class="btn primary" data-act="helpok">Đã hiểu</button>`;
  h.hidden=false;}
function hideHelp(){$('#help').hidden=true;ST.seenHelp=true;save();}

/* ---------------- ambient sound ---------------- */
let AC=null,amb=null;
function ambient(on){
  try{if(!on){if(amb){clearTimeout(amb.t);amb.g.gain.value=0;}return;}
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();
    if(!amb){const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3;}
      const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const g=AC.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(AC.destination);src.start();amb={g};}
    amb.g.gain.value=.05;
    const chirp=()=>{if(!ST.set.sound)return;const o=AC.createOscillator(),g=AC.createGain();const n=AC.currentTime;o.type='sine';const f0=2200+Math.random()*1800;
      for(let k=0;k<3;k++){o.frequency.setValueAtTime(f0,n+k*.13);o.frequency.exponentialRampToValueAtTime(f0*1.5,n+k*.13+.08);}
      g.gain.setValueAtTime(0,n);for(let k=0;k<3;k++){g.gain.linearRampToValueAtTime(.035,n+k*.13+.02);g.gain.linearRampToValueAtTime(0,n+k*.13+.1);}
      o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+.5);amb.t=setTimeout(chirp,2500+Math.random()*5000);};
    clearTimeout(amb.t);chirp();
  }catch(e){}
}

/* ---------------- encyclopedia ---------------- */
const card=$('#card'),pop=$('#pop');
function fillName(s){return String(s).replace(/\{name\}/g,catName());}
function wordsHTML(text,ctx){return esc(text).replace(/[A-Za-z][A-Za-z']*/g,w=>`<span class="wd" data-w="${w}" data-ctx="${ctx}">${w}</span>`);}
const SWATCH={wisteria:['#7a5bd1','#c3b0f7'],peach:['#ec7fa9','#fbd3e0'],jasmine:['#2f6b3a','#ffffff'],jacaranda:['#5b6fe0','#9bb0ff'],frangipani:['#fff4d6','#ffe082'],bougainvillea:['#d6338a','#f07ab8'],lotus:['#f5a3c4','#5fae4c'],hydrangea:['#7fa8f0','#f3a6c8'],sunflower:['#f2b705','#6b4220'],orchid:['#d07acb','#f2c2ec'],oak:['#2f7a3f','#8fd16a'],banyan:['#5b4330','#7cc45d'],maple:['#d9673b','#a5d65a'],cat:['#1e1e22','#f7f7f2']};
let cardId=null;
function illus(id,sw){
  const bg='<rect width="400" height="140" fill="#cfe9f7"/><rect y="104" width="400" height="36" fill="#7fb866"/>';
  if(id==='cat')return `<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">${bg}<g transform="translate(168,10) scale(1)">${$('#mochiSvg').innerHTML}</g></svg>`.replace('translate(168,10) scale(1)','translate(150,4) scale(1.6)');
  if(id==='oak'||id==='banyan'||id==='maple'){const c=id==='maple'?['#d9673b','#e8913a','#a5d65a']:['#3f8f4a','#6cbf5a','#2f7a3f'];
    return `<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">${bg}<rect x="190" y="60" width="20" height="50" fill="#5b4330"/>${id==='banyan'?'<path d="M150 60v50M165 62v48M235 62v48M250 60v50" stroke="#3e2e22" stroke-width="3"/>':''}<circle cx="200" cy="52" r="42" fill="${c[0]}"/><circle cx="165" cy="66" r="28" fill="${c[1]}"/><circle cx="236" cy="64" r="30" fill="${c[2]}"/></svg>`;}
  const petals=[0,1,2,3,4,5].map(i=>`<ellipse cx="200" cy="44" rx="16" ry="30" fill="${sw[0]}" transform="rotate(${i*60} 200 74)"/>`).join('');
  return `<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">${bg}<path d="M200 90q-6 30 0 50" stroke="#3f7f3a" stroke-width="5" fill="none"/>${petals}<circle cx="200" cy="74" r="14" fill="${sw[1]}"/><circle cx="110" cy="100" r="10" fill="${sw[0]}" opacity=".7"/><circle cx="300" cy="96" r="12" fill="${sw[1]}" opacity=".8"/></svg>`;
}
function openCard(id){
  const f=FLORA[id];if(!f)return;cardId=id;hidePop();
  const sents=f.desc.map(fillName);
  const sw=SWATCH[id]||['#2e8a4c','#a8de6e'];
  card.innerHTML=`<button class="x" data-act="closecard" aria-label="Đóng">×</button>
   <span class="swatch">${illus(id,sw)}</span>
   <h2>${wordsHTML(fillName(f.en),-1)}</h2><p class="sci">${esc(f.sci)}</p>
   <div class="ipa"><button class="say" data-act="sayname" aria-label="Nghe">${ICON.say}</button><span>/${esc(f.ipa)}/</span> <span class="tag">UK</span></div>
   ${sents.map((s,i)=>`<div class="sent"><button class="say" data-act="saysent" data-i="${i}" aria-label="Nghe câu">${ICON.say}</button><p style="margin:0">${wordsHTML(s,i)}</p></div>`).join('')}
   <p class="sub" style="font-size:13px">Bấm vào bất kỳ từ nào để xem nghĩa, phiên âm và lưu vào Sổ từ.</p>
   <div class="vi"><h4>Tiếng Việt: ${esc(fillName(f.vi))}</h4>${esc(fillName(f.viDesc))}</div>
   <div class="note"><h4>Giải thích</h4>${esc(fillName(f.notes))}</div>`;
  card.hidden=false;
  if(id==='cat'&&World.ok)World.celebrate();
}
function closeCard(){card.hidden=true;hidePop();cardId=null;}
/* pluggable translator: return {vi,ipa,pos} or null. Connect a dictionary/AI API here later. */
window.SFTranslate=window.SFTranslate||function(word,context){return null;};
function lookupWord(w,ctx){
  const key=w.toLowerCase();
  if(key===catName().toLowerCase())return {key,vi:'tên riêng của chú mèo (bạn đặt)',ipa:'',pos:'tên riêng'};
  if(ST.custom[key])return Object.assign({key,custom:true},ST.custom[key]);
  return glossLookup(w)||window.SFTranslate(w,ctx);
}
function hidePop(){pop.hidden=true;document.querySelectorAll('.wd.on').forEach(x=>x.classList.remove('on'));}
function showPop(el){
  hidePop();el.classList.add('on');const w=el.dataset.w,ci=+el.dataset.ctx;const f=FLORA[cardId];
  const ctx=ci>=0?fillName(f.desc[ci]):fillName(f.en);const g=lookupWord(w,ctx);
  const saved=ST.nb.some(x=>x.w.toLowerCase()===w.toLowerCase());
  pop.innerHTML=g?`<div class="spread"><h4>${esc(w)}</h4><button class="say" data-act="sayword" data-w="${esc(w)}" aria-label="Nghe">${ICON.say}</button></div>
     <div class="ipa2">${g.ipa?'/'+esc(g.ipa)+'/ · ':''}${esc(g.pos||'')}${g.key&&g.key!==w.toLowerCase()?' · từ gốc: '+esc(g.key):''}</div>
     <p style="margin:6px 0 0;font-weight:500">${esc(g.vi)}</p><p class="ctx">Trong câu: “${esc(ctx)}”</p>
     <button class="btn ${saved?'ghost':'accent'}" data-act="saveword" data-w="${esc(w)}" ${saved?'disabled':''}>${saved?'Đã có trong Sổ từ':'Lưu vào Sổ từ'}</button>`
   :`<div class="spread"><h4>${esc(w)}</h4><button class="say" data-act="sayword" data-w="${esc(w)}" aria-label="Nghe">${ICON.say}</button></div><p style="margin:6px 0">Chưa có trong từ điển.</p>
     <input id="ownMean" placeholder="Tự nhập nghĩa tiếng Việt…"><button class="btn accent" data-act="ownsave" data-w="${esc(w)}">Lưu nghĩa và thêm vào Sổ từ</button>`;
  pop.hidden=false;
  const r=el.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  let x=Math.min(innerWidth-pw-10,Math.max(10,r.left+r.width/2-pw/2)),y=r.bottom+8;if(y+ph>innerHeight-10)y=r.top-ph-8;
  pop.style.left=x+'px';pop.style.top=Math.max(10,y)+'px';
}
card.addEventListener('click',e=>{const w=e.target.closest('.wd');if(w){showPop(w);e.stopPropagation();}});

/* ---------------- notebook ---------------- */
let nbQ=null;
function openNotebook(){
  openSheet(`<h2>${t('notebook')}</h2><p class="sub">${ST.nb.length?ST.nb.length+' từ đã lưu. Ôn bằng cách nghe rồi viết lại chính tả. Đây cũng là kỹ năng spelling của Part 1.':'Chưa có từ nào. Bấm vào một cây hoa trong rừng, chọn một từ rồi bấm "Lưu vào Sổ từ".'}</p>
   ${ST.nb.length?`<button class="btn accent" data-act="nbreview">Ôn nghe – viết</button><div id="nbArea"></div>`:''}
   <div style="margin-top:12px">${ST.nb.map((x,i)=>`<div class="nb"><div><b>${esc(x.w)}</b> <small>${x.ipa?'/'+esc(x.ipa)+'/':''}</small><br><small>${esc(x.vi)}</small></div><div class="row"><button class="say" data-act="sayword" data-w="${esc(x.w)}" aria-label="Nghe">${ICON.say}</button><button class="btn ghost" data-act="nbdel" data-i="${i}" aria-label="Xoá">Xoá</button></div></div>`).join('')}</div>`);
}
function nbNext(){
  const area=$('#nbArea');if(!area)return;nbQ=ST.nb[Math.floor(Math.random()*ST.nb.length)];
  area.innerHTML=`<form id="nbForm" class="field" style="margin-top:12px"><label for="nbIn">Nghe và viết</label><input id="nbIn" autocomplete="off" autocapitalize="off" spellcheck="false"></form><div class="row"><button class="btn ghost" data-act="nbplay">${ICON.again}${t('replay')}</button><button class="btn primary" data-act="nbcheck">${t('check')}</button></div><div id="nbRes"></div>`;
  $('#nbForm').addEventListener('submit',e=>{e.preventDefault();nbCheck();});speakText(nbQ.w,ST.set.accent==='RANDOM'?'GB':ST.set.accent);setTimeout(()=>$('#nbIn').focus(),50);
}
function nbCheck(){const v=$('#nbIn').value.trim().toLowerCase(),ok=v===nbQ.w.toLowerCase();
  $('#nbRes').innerHTML=`<p class="verdict ${ok?'ok':'bad'}" style="margin-top:10px">${ok?t('correct'):t('wrong')+': '+esc(nbQ.w)}</p><p class="sub">${esc(nbQ.vi)}</p><button class="btn primary" data-act="nbnext">${t('next')} →</button>`;
  if(ok){ST.petals++;save();refreshHud();}}

/* ---------------- intro ---------------- */
function openIntro(){
  openSheet(`<h2>Chào mừng tới Spelling Forest</h2><p class="sub">Khu rừng luyện kỹ năng nghe đánh vần và nghe số trong IELTS Listening Part 1.</p>
   <ol class="why"><li><b>Luyện tập</b>Có 6 khu, mỗi khu một kỹ năng: chữ cái, tên riêng, số, mã, điền phiếu, bẫy. Sau mỗi câu sai: lỗi gì, vì sao, dạng đúng, rồi 3 câu luyện riêng.</li>
   <li><b>Khám phá</b>Bấm chuột vào mặt đất để đi tới đó, hoặc dùng phím W A S D. Giữ chuột và kéo để xoay. Trên điện thoại, chạm mặt đất hoặc dùng cần điều khiển. Nút <b>?</b> trên thanh menu luôn mở lại hướng dẫn này.</li>
   <li><b>Tiến bộ</b>Câu sai sẽ quay lại sau 1, 3 rồi 7 lượt. Các cặp chữ bạn hay nhầm được ưu tiên. Theo dõi tất cả trong mục Tiến độ.</li></ol>
   <p class="tip">Giọng đọc lấy từ máy của bạn. Bấm thử để chắc rằng có giọng Anh-Anh: <button class="btn ghost" data-act="testVoice">${ICON.say} Thử giọng</button></p>
   <div class="row" style="margin-top:12px"><button class="btn primary" data-act="intro-train">Bắt đầu luyện ngay</button><button class="btn ghost" data-act="introwalk">Đi dạo trước</button></div>`);
  ST.seenIntro=true;save();
}

/* ---------------- event delegation ---------------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b){if(!pop.hidden&&!e.target.closest('#pop'))hidePop();return;}
  const a=b.dataset.act;
  switch(a){
   case 'close':closeSheet();break;
   case 'zones':openZones();break;
   case 'zone':zoneStart(b.dataset.z);break;
   case 'unlock':ST.unlocked[b.dataset.z]=true;save();refreshHud();zoneStart(b.dataset.z);break;
   case 'mode':pendingMode=b.dataset.m;sheet.querySelectorAll('.mode').forEach(m=>m.setAttribute('aria-pressed',m.dataset.m===pendingMode));break;
   case 'start':{const sel=$('#nItems');const n=sel?+sel.value:(ST.set.count||10);if(sel){ST.set.count=n;save();}startSession(b.dataset.z,sel?pendingMode:(SES&&SES.mode)||'practice',null,n);break;}
   case 'play':doPlay(1,false);break;
   case 'replay':if(SES){SES.played=false;doPlay(1,false);}break;
   case 'slow':if(SES){SES.played=false;doPlay(.75,false);}break;
   case 'slowans':if(SES){SES.played=false;doPlay(.7,true);}break;
   case 'replay2':if(SES){const r=SES.results[SES.results.length-1];playScript(r.item,ST.set.speed||1,false);}break;
   case 'next':stopAudio();nextItem();break;
   case 'follow':{const f=JSON.parse(b.dataset.f);const parent=SES&&!SES.done?SES:null;const z=zoneForModule(f.module);stopAudio();startSession(z.id,'practice',f,3,parent);break;}
   case 'resume':{const p=SES.parent;SES=p;nextItem();break;}
   case 'pair':startSession('letters','practice',{module:'letters',pair:b.dataset.p},5);break;
   case 'copy':{const ta=$('#exp');const fb=()=>{ta.select();toast('Hãy nhấn Ctrl/Cmd + C để sao chép.');};try{navigator.clipboard.writeText(ta.value).then(()=>toast('Đã sao chép dữ liệu tiến độ.'),fb);}catch(err){fb();}break;}
   case 'import':try{const o=JSON.parse($('#exp').value);if(!o||o.v!==1)throw 0;ST=merge(o);SF.setStats(ST);save();refreshHud();drawMochi();toast('Đã nạp dữ liệu.');openStats();}catch(err){toast('Dữ liệu không hợp lệ.');}break;
   case 'reset':$('#resetQ').innerHTML='Xoá toàn bộ tiến độ? <button class="btn ghost" data-act="reset2" style="color:var(--bad)">Xoá thật</button> <button class="btn ghost" data-act="stats">Huỷ</button>';break;
   case 'reset2':{const keep=ST.set;ST=clone(DEF);ST.set=keep;ST.seenIntro=true;SF.setStats(ST);save();refreshHud();openStats();toast('Đã xoá tiến độ.');break;}
   case 'stats':openStats();break;
   case 'set':applySet(b.dataset.k,b.dataset.v);break;
   case 'testVoice':{const acc=ST.set.accent==='RANDOM'?'GB':ST.set.accent;speakText('A. E. I. G. J. Fourteen. Forty.',acc);if(!VOICES.length)toast(t('noVoice'));else if(!voicesFor(acc).length)toast('Máy không có giọng '+acc+', đang dùng giọng English khác.');break;}
   case 'intro-train':openZones();break;
   case 'introwalk':closeSheet();if(World.ok)showHelp();break;
   case 'closecard':closeCard();break;
   case 'sayname':{const f=FLORA[cardId];speakText(fillName(f.en),'GB');break;}
   case 'saysent':{const f=FLORA[cardId];speakText(fillName(f.desc[+b.dataset.i]),'GB');break;}
   case 'sayword':speakText(b.dataset.w,'GB');break;
   case 'saveword':{const w=b.dataset.w,g=lookupWord(w,'');if(g&&!ST.nb.some(x=>x.w.toLowerCase()===w.toLowerCase())){ST.nb.push({w:w.toLowerCase(),vi:g.vi,ipa:g.ipa||''});save();toast('Đã lưu "'+w+'" vào Sổ từ.');}b.disabled=true;b.textContent='Đã có trong Sổ từ';break;}
   case 'ownsave':{const w=b.dataset.w.toLowerCase(),v=($('#ownMean')||{}).value||'';if(!v.trim()){toast('Hãy nhập nghĩa trước.');break;}ST.custom[w]={vi:v.trim(),ipa:'',pos:'tự thêm'};if(!ST.nb.some(x=>x.w===w))ST.nb.push({w,vi:v.trim(),ipa:''});save();hidePop();toast('Đã lưu.');break;}
   case 'nbreview':nbNext();break;case 'nbplay':nbQ&&speakText(nbQ.w,'GB');break;case 'nbcheck':nbCheck();break;case 'nbnext':nbNext();break;
   case 'nbdel':ST.nb.splice(+b.dataset.i,1);save();openNotebook();break;
   case 'prox':zoneStart(b.dataset.z);break;
   case 'helpok':hideHelp();break;
   case 'help':showHelp();break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!pop.hidden)hidePop();else if(!overlay.hidden)closeSheet();else if(!card.hidden)closeCard();}
  if(e.key==='Enter'&&!overlay.hidden&&e.target.tagName!=='INPUT'&&e.target.tagName!=='BUTTON'){const n=$('#bNext');n&&n.click();}
});
$('#bTrain').onclick=openZones;$('#bStats').onclick=openStats;$('#bNote').onclick=openNotebook;$('#bSet').onclick=openSettings;
$('#bLook').onclick=()=>{if(World.ok)World.toggleLookUp();};
$('#bMusic').onclick=()=>{ST.set.music=!Music.isPlaying();save();gestureDone=true;startMusic(ST.set.music);toast(ST.set.music?'Nhạc: '+(ST.set.track==='mine'?'Nhạc của tôi':Music.TRACKS[ST.set.track].name)+'. Đổi bài trong Cài đặt.':'Đã tắt nhạc.');};
$('#bHelp').onclick=showHelp;
$('#mochiFace').onclick=()=>openCard('cat');

/* ---------------- boot ---------------- */
if(matchMedia('(pointer:coarse)').matches||matchMedia('(any-pointer:coarse)').matches&&innerWidth<1000)document.body.classList.add('touch');
applyI18n();drawMochi();
function boot(){
  let ok=false;
  if(window.World&&World.init){$('#loadmsg').textContent='Đang trồng cây…';ok=World.init({canvas:$('#gl'),minimap:$('#minimap'),zones:ZONES,low:ST.set.low,view:ST.set.view,catLook:ST.set.look});}
  if(!ok){window.World=window.World||{};World.ok=false;['setInput','teleport','setBloom','setZoneState','celebrate','setCatLook','setView','setLow','toggleLookUp'].forEach(k=>World[k]=World[k]||(()=>{}));
    $('#fallback').hidden=false;$('#minimap').style.display='none';$('#joy').style.display='none';$('#bLook').style.display='none';}
  else{
    World.on('station',id=>zoneStart(id));World.on('flora',id=>openCard(id));World.on('cat',()=>openCard('cat'));
    World.on('lookup',v=>$('#bLook').setAttribute('aria-pressed',v));
    World.on('prox',id=>{const p=$('#prompt');if(!id||!overlay.hidden){p.hidden=true;return;}const z=zoneById(id);p.hidden=false;
      p.innerHTML=document.body.classList.contains('touch')?`<button class="btn primary" data-act="prox" data-z="${id}">${t('enter')} ${esc(z.name)}</button>`:`Nhấn <b>E</b> hoặc bấm vào trạm để vào <b>${esc(z.name)}</b>`;});
    World.catName=catName();
    World.on('moved',()=>{if(!$('#help').hidden)setTimeout(()=>{if(!$('#help').hidden)hideHelp();},5000);});
  }
  drawMochi();refreshHud();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refreshHud);
  setTimeout(()=>$('#loading').classList.add('done'),ok?300:0);
  if(!ST.seenIntro)setTimeout(openIntro,ok?700:100);else{mochiTip();if(ok&&!ST.seenHelp)showHelp();}
  Music.loadFiles();
}
document.addEventListener('visibilitychange',()=>{if(window.World&&World.pause)World.pause(document.hidden);});
setTimeout(boot,30);
})();
