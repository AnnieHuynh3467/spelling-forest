/* ============ SPELLING FOREST — TRAINING ENGINE (no DOM) ============ */
var SF = (function(){
'use strict';

/* ---------- random helpers ---------- */
let rnd = Math.random;
const R = {
  int:(a,b)=>a+Math.floor(rnd()*(b-a+1)),
  pick:a=>a[Math.floor(rnd()*a.length)],
  chance:p=>rnd()<p,
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
};

/* ---------- letters ---------- */
const CONF_SETS=[['A','E','I','R'],['B','P','V'],['D','T'],['G','J'],['M','N'],['S','F','X'],['C','S','Z'],['K','Q'],['U','W'],['A','H'],['I','Y']];
const LETTER_IPA={A:'eɪ',B:'biː',C:'siː',D:'diː',E:'iː',F:'ef',G:'dʒiː',H:'eɪtʃ',I:'aɪ',J:'dʒeɪ',K:'keɪ',L:'el',M:'em',N:'en',O:'əʊ',P:'piː',Q:'kjuː',R:'ɑː',S:'es',T:'tiː',U:'juː',V:'viː',W:'ˈdʌbl juː',X:'eks',Y:'waɪ',Z:'zed (Mỹ: ziː)'};
const LETTER_HINT={
A:'"ây" — trượt từ /e/ sang /ɪ/, có đuôi "i"',B:'"bi" — hai môi khép rồi bật ra, dây thanh rung',C:'"xi" — gió /s/ xì qua răng, không rung',
D:'"đi" — đầu lưỡi chạm lợi trên, có rung',E:'"i" kéo dài, miệng bè, KHÔNG có đuôi trượt',F:'"ép-f" — kết thúc bằng răng trên chạm môi dưới, thổi hơi',
G:'"dzi" — mở đầu /dʒ/, kết thúc bằng "i"',H:'"ây-ch" — /eɪtʃ/, kết thúc bằng "ch"',I:'"ai" — mở miệng rộng rồi khép về "i"',
J:'"dzây" — mở đầu /dʒ/, kết thúc bằng "ây"',K:'"khây" — /k/ bật hơi + "ây"',L:'"eo-l" — lưỡi chạm lợi ở cuối',M:'"em" — kết thúc NGẬM môi',
N:'"en" — kết thúc môi MỞ, lưỡi chạm lợi',O:'"âu" — /əʊ/ trượt từ "ơ" sang "u"; cũng là cách đọc số 0',P:'"pi" — bật hơi mạnh, KHÔNG rung',
Q:'"kiu" — giống từ "queue"',R:'"aa" — Anh-Anh: "a" dài, không uốn lưỡi (Anh-Mỹ có "r" cuối)',S:'"ét-s" — kết thúc bằng /s/ xì',
T:'"thi" — bật hơi, không rung',U:'"iu" — giống từ "you"',V:'"vi" — răng trên chạm môi dưới, có rung, nghe hơi "rè"',
W:'"đắp-bồ-liu" — 3 âm tiết, dài nhất bảng chữ cái',X:'"éc-x" — /eks/, có /k/ trước /s/',Y:'"quai" — /waɪ/, giống từ "why"',Z:'"zed" (Anh-Anh) / "zi" (Anh-Mỹ)'};
const PAIR_NOTE={
'A/E':'Lỗi kinh điển của người Việt: nghe A /eɪ/ thành chữ "Ê" nên viết E. Có đuôi trượt "i" → A; "i" dài phẳng → E.',
'A/I':'A /eɪ/ mở đầu bằng "e"; I /aɪ/ mở đầu bằng "a" (miệng mở rộng hơn).',
'A/R':'R /ɑː/ là "a" dài, không có đuôi; A /eɪ/ có đuôi "i".',
'E/I':'E /iː/ chỉ có "i"; I /aɪ/ có "a" phía trước.',
'E/R':'E /iː/ miệng bè; R /ɑː/ miệng mở to.',
'I/R':'I /aɪ/ có đuôi "i"; R /ɑː/ không có.',
'B/P':'Cùng khẩu hình hai môi. P bật hơi mạnh và không rung; B rung, hơi nhẹ.',
'B/V':'B: hai môi chạm nhau; V: răng trên chạm môi dưới — V nghe "rè" hơn.',
'P/V':'P bật hơi qua hai môi; V rung qua răng-môi.',
'D/T':'T bật hơi, không rung; D rung, không bật hơi.',
'G/J':'Đầu giống nhau (/dʒ/) — chỉ khác đuôi: G kết thúc "i", J kết thúc "ây".',
'M/N':'Nghe phần kết: M ngậm môi, N môi mở. Trong điện thoại/loa kém, hãy chờ người nói xác nhận.',
'F/S':'S xì qua răng (/s/); F thổi qua răng-môi (/f/), mềm hơn.',
'S/X':'X = /eks/: có thêm /k/ trước /s/.','F/X':'F kết thúc /f/ mềm; X kết thúc /ks/ sắc.',
'C/S':'C /siː/ đuôi "i"; S /es/ đuôi "s" — vị trí nguyên âm ngược nhau.',
'C/Z':'C /siː/ không rung; Z /zed/ (Anh) có "d" ở cuối.','S/Z':'S /es/ kết thúc xì; Z /zed/ kết thúc bằng "d".',
'K/Q':'K /keɪ/ đuôi "ây"; Q /kjuː/ đuôi "iu".',
'U/W':'W dài 3 âm tiết ("double-u"); U chỉ 1 âm "iu".',
'A/H':'H /eɪtʃ/ = A + "ch". Có "ch" ở cuối → H.',
'I/Y':'Y /waɪ/ có "qu" ở đầu; I /aɪ/ thì không.'
};
const PAIR_SET=new Set();CONF_SETS.forEach(s=>{for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)PAIR_SET.add(pairKey(s[i],s[j]));});
function pairKey(a,b){return [a,b].sort().join('/');}

/* ---------- number words ---------- */
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function nw(n){ // British number words 0..999999
  if(n<20)return ONES[n];
  if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
  if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' and '+nw(n%100):'');
  const th=Math.floor(n/1000),r=n%1000;
  return nw(th)+' thousand'+(r?(r<100?' and ':' ')+nw(r):'');
}
const ORD={1:'first',2:'second',3:'third',5:'fifth',8:'eighth',9:'ninth',12:'twelfth',20:'twentieth',30:'thirtieth'};
function ordw(n){
  if(ORD[n])return ORD[n];
  if(n<20)return ONES[n]+'th';
  const t=Math.floor(n/10),o=n%10;
  return o?TENS[t]+'-'+(ORD[o]||ONES[o]+'th'):TENS[t].replace(/y$/,'ieth');
}
const DIGIT_SAY=['oh','one','two','three','four','five','six','seven','eight','nine'];
function sayDigits(str){ // "0794655" -> "oh seven nine four six double five"
  const out=[];let i=0;
  while(i<str.length){
    const d=str[i];let k=1;while(str[i+k]===d)k++;
    if(k>=3){out.push('triple '+DIGIT_SAY[+d]);i+=3;}
    else if(k===2){out.push('double '+DIGIT_SAY[+d]);i+=2;}
    else{out.push(DIGIT_SAY[+d]);i++;}
  }
  return out.join(' ');
}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

/* ---------- content banks ---------- */
const SURNAMES=['Thornton','Bexley','Gawthorpe','Russell','Whitfield','Pengelly','Harcourt','Fairbanks','Kingsley','Mackenzie','Lowther','Ashworth','Bradshaw','Pemberton','Gillespie','Hennessy','Jarvis','Vaughan','Bellamy','Huxley','Dawkins','Fenwick','Greaves','Merriman','Yardley','Zimmerman','Elphick','Abbott','Bennett','Elliott','Kellett','Haddow','Pennington','Quigley','Jessop','Prewitt','Vickers','Maxwell','Gregson','Duffield'];
const STREETS=['Glebe','Rookwood','Carrington','Fernleigh','Whitmore','Bridgewater','Hazeldene','Abbeyfield','Copperbeech','Mulberry','Juniper','Wexford','Briarwood','Quayside','Kestrel'];
const TOWNS=['Stockport','Hexham','Welwyn','Keswick','Yeovil','Penrith','Ludlow','Godalming','Buxton','Thirsk','Wantage','Bicester','Exmouth','Frome','Jedburgh'];
const FIRSTS=['Jake','Sophie','Gavin','Petra','Bianca','Vivian','Quentin','Imogen','Tamsin','Zara','Declan','Maeve','Yvette','Hugo','Jasmine'];
const DOMAINS=['fastmail.com','postbox.co.uk','mailhub.net','greenpost.org'];
const POST_AREAS=['CB','SW','LS','M','B','NE','EH','BS','OX','GL','PE','YO','DH','BN'];
const INWARD_OK='ABDEFGHJLNPQRSTUWXYZ'.split('');

/* ---------- script helpers ---------- */
// segment: {r: role(0|1), t:text} or {r, sp:'X'} (spelled letter) ; flags: a (answer-bearing), d (distractor), g (gap index), gap (ms after)
function S(r,t,extra){return Object.assign({r,t},extra||{});}
function spell(word,r,opt){ // returns segments spelling the word
  opt=opt||{};const segs=[];const w=word.toUpperCase();const useDouble=opt.double!==false;
  let i=0;
  while(i<w.length){
    const c=w[i];
    if(c==='-'){segs.push({r,t:'hyphen',a:1,k:'H',gap:260});i++;continue;}
    if(c==='.'){segs.push({r,t:'dot',a:1,k:'.',gap:260});i++;continue;}
    if(useDouble&&w[i+1]===c&&/[A-Z]/.test(c)){segs.push({r,sp:c,dbl:1,a:1,k:'D',gap:300});i+=2;continue;}
    if(/[0-9]/.test(c)){segs.push({r,t:DIGIT_SAY[+c],a:1,k:'G',gap:300});i++;continue;}
    segs.push({r,sp:c,a:1,k:'L',gap:300});i++;
  }
  if(segs.length)segs[segs.length-1].gap=550;
  return segs;
}
function letterSay(L,accent){ if(L==='Z')return accent==='US'?'zee':'zed'; return L+'.'; }
function segText(seg,accent){
  if(seg.sp) return seg.dbl?('double '+(seg.sp==='Z'?(accent==='US'?'zee':'zed'):seg.sp)+'.'):letterSay(seg.sp,accent);
  return seg.t;
}
function transcript(script,accent,roles){
  const lines=[];let cur=null;
  script.forEach(s=>{
    const isSp=!!s.sp;const txt=isSp?(s.dbl?'double '+s.sp:s.sp):s.t;
    if(!cur||cur.r!==s.r){cur={r:s.r,parts:[]};lines.push(cur);}
    const last=cur.parts[cur.parts.length-1];
    if(isSp&&last&&last.sp)last.txt+='-'+txt; else cur.parts.push({sp:isSp,txt});
  });
  return lines.map(l=>({who:roles?roles[l.r]:(l.r?'B':'A'),text:l.parts.map(p=>p.txt).join(' ')}));
}

/* ---------- weakness-aware letter picking ---------- */
let STATS=null; // set by app: {pairs:{'A/E':{seen,wrong}}}
function pairWeight(pk){const p=STATS&&STATS.pairs[pk];if(!p)return 1;return 1+4*((p.wrong+1)/(p.seen+2));}
function pickConfSet(focusPair){
  if(focusPair){const [a,b]=focusPair.split('/');return [a,b];}
  const weights=CONF_SETS.map(s=>{let w=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)w+=pairWeight(pairKey(s[i],s[j]));return w/((s.length*(s.length-1))/2);});
  let tot=weights.reduce((a,b)=>a+b,0),x=rnd()*tot;
  for(let i=0;i<CONF_SETS.length;i++){x-=weights[i];if(x<=0)return CONF_SETS[i];}
  return CONF_SETS[0];
}

/* ================= MODULE GENERATORS ================= */
const ROLES_DEFAULT=['Speaker','Speaker'];
function baseItem(module,kind,label,instruction){return {id:'i'+Math.floor(rnd()*1e9),module,kind,label,instruction,script:[],answer:'',meta:{},roles:['Receptionist','Caller']};}

/* 1. Letters */
function genLetters(level,focus){
  const it=baseItem('letters','code','Letters you hear','Write the LETTERS you hear (no spaces needed).');
  const set=pickConfSet(focus&&focus.pair);
  const n=R.int(3,level>1?6:5);
  let s='';
  for(let i=0;i<n;i++){ s+= R.chance(0.75)?R.pick(set):R.pick('ABCDEFGHIJKLMNOPRSTUVWXYZ'.split('')); }
  it.answer=s;it.roles=['Speaker','Speaker'];
  it.script=[S(0,'Listen and write the letters.',{gap:600}),...spell(s,0,{double:false})];
  it.meta.letters=s;
  return it;
}

/* 2. Names */
function nameHasPair(name,pair){if(!pair)return true;const [a,b]=pair.split('/');const u=name.toUpperCase();return u.includes(a)||u.includes(b);}
function genNames(level,focus){
  const type=R.pick(['surname','surname','street','town','first']);
  let bank=type==='street'?STREETS:type==='town'?TOWNS:type==='first'?FIRSTS:SURNAMES;
  let pool=bank;
  if(focus&&focus.pair){pool=SURNAMES.concat(STREETS,TOWNS,FIRSTS).filter(n=>nameHasPair(n,focus.pair));}
  if(focus&&focus.type==='double'){pool=SURNAMES.concat(STREETS,TOWNS,FIRSTS).filter(n=>/(.)\1/i.test(n));}
  if(!pool.length)pool=bank;
  const name=R.pick(pool);
  const labels={surname:'Surname',street:'Street name',town:'Town',first:'First name'};
  const it=baseItem('names','text',labels[type]+':','Write ONE WORD for the answer.');
  const lines={surname:['Could I have your surname, please?','Yes, it\'s '+name+'.'],
    street:['And which street do you live on?','It\'s '+name+' Road.'],
    town:['Which town are you travelling from?','From '+name+'.'],
    first:['And the first name?','It\'s '+name+'.']}[type];
  const useDouble=R.chance(0.7);
  it.script=[S(0,lines[0],{gap:450}),S(1,lines[1],{gap:400}),S(0,'How do you spell that?',{gap:400}),S(1,'That\'s',{gap:250}),...spell(name,1,{double:useDouble})];
  it.answer=name;it.meta.hasDouble=/(.)\1/i.test(name);
  return it;
}

/* 3. Numbers */
function teenTyPair(){const b=R.int(3,9);return R.chance(0.5)?[10+b,b*10]:[b*10,10+b];}
function genNumbers(level,focus){
  const sub=focus&&focus.type==='teenty'?'teenty':focus&&focus.type==='digit'?'phone':R.pick(['teenty','teenty','phone','phone','price','large','date','time','year']);
  const it=baseItem('numbers','num','','Write A NUMBER for the answer.');it.roles=['Receptionist','Caller'];
  if(sub==='teenty'){
    const [v,alt]=teenTyPair();
    const ctx=R.pick([['Room number:','Your room is number ',' on the second floor.'],['Bus number:','You need to take the number ',' bus.'],['Number of students:','There are ',' students in the class.'],['Age:','He\'s ',' years old.'],['Price: £','It costs ',' pounds.'],['Page:','Please turn to page ','.']]);
    it.label=ctx[0];it.answer=String(v);it.kind='num';it.meta={teenTy:true,alt:String(alt)};
    it.script=[S(0,ctx[1]+nw(v)+ctx[2],{a:1,k:'NS',val:v,gap:300})];
  } else if(sub==='phone'){
    let d='07'+String(R.int(1,9));while(d.length<11){const x=String(R.int(0,9));d+=x;if(R.chance(0.25)&&d.length<10)d+=x;}
    d=d.slice(0,11);
    it.label='Phone number:';it.kind='digits';it.answer=d;
    const groups=[d.slice(0,5),d.slice(5,8),d.slice(8)];
    it.script=[S(0,'Can I take a contact number?',{gap:400}),S(1,'Sure, it\'s',{gap:300}),...groups.map((g,i)=>S(1,sayDigits(g)+(i<2?',':'.'),{a:1,k:'G',gap:i<2?450:500}))];
  } else if(sub==='price'){
    const p=R.int(5,95),c=R.pick([0,25,50,75,95,99,45]);
    it.label='Price: £';it.kind='num';it.answer=c?p+'.'+String(c).padStart(2,'0'):String(p);
    const spoken=c?(R.chance(0.5)?nw(p)+' pounds '+nw(c):nw(p)+' '+nw(c)):nw(p)+' pounds';
    it.script=[S(0,'How much is the course?',{gap:400}),S(1,'It\'s '+spoken+' per week.',{a:1,k:'P',val:it.answer,gap:300})];
  } else if(sub==='large'){
    const v=R.pick([1500,15000,1300,13000,2400,24000,1750,17500,3600,36000,1200,120000,4950]);
    const spoken=(v%100===0&&v<10000&&v%1000!==0&&R.chance(0.5))?nw(v/100)+' hundred':nw(v);
    it.label='Number of visitors per year:';it.kind='num';it.answer=String(v);
    it.script=[S(0,'How many visitors do you get?',{gap:400}),S(1,'About '+spoken+' a year.',{a:1,k:'NS',val:v,gap:300})];
  } else if(sub==='date'){
    const day=R.chance(0.4)?R.pick([13,14,15,16,30,3,4,5]):R.int(1,30),m=R.int(0,11);
    it.label='Date:';it.kind='date';it.answer=day+' '+MONTHS[m];it.meta={day,month:m};
    const spoken=R.chance(0.5)?'the '+ordw(day)+' of '+MONTHS[m]:MONTHS[m]+' the '+ordw(day);
    it.script=[S(0,'When would you like to start?',{gap:400}),S(1,'On '+spoken+', please.',{a:1,k:'DATE',gap:300})];
  } else if(sub==='time'){
    const forms=[['quarter to six',5,45],['half past seven',7,30],['ten past nine',9,10],['twenty-five to four',3,35],['quarter past eleven',11,15],['six forty-five',6,45],['eight fifteen',8,15],['twenty to ten',9,40],['five past two',2,5]];
    const f=R.pick(forms);
    it.label='Time:';it.kind='time';it.answer=f[1]+'.'+String(f[2]).padStart(2,'0');it.meta={h:f[1],m:f[2]};
    it.script=[S(0,'What time does it start?',{gap:400}),S(1,'At '+f[0]+'.',{a:1,k:'TIME',gap:300})];
  } else { // year
    const y=R.pick([1998,2009,2015,2026,1987,2003,2019,1975]);
    const spoken=y>=2000&&y<2010?'two thousand and '+nw(y-2000):nw(Math.floor(y/100))+' '+(y%100<10?'oh '+nw(y%100):nw(y%100));
    it.label='Year:';it.kind='num';it.answer=String(y);
    it.script=[S(0,'When was the building opened?',{gap:400}),S(1,'In '+spoken+'.',{a:1,k:'YEAR',val:y,gap:300})];
  }
  it.meta.sub=sub;
  return it;
}

/* 4. Codes */
function makePostcode(){
  const area=R.pick(POST_AREAS),dist=R.int(1,area.length===1?20:9);
  return area+dist+' '+R.int(0,9)+R.pick(INWARD_OK)+R.pick(INWARD_OK);
}
function makeRef(){const L='ABDEFGHJKLMNPRSTVWXYZ'.split('');return R.pick(L)+R.pick(L)+R.int(1,9)+R.int(0,9)+R.pick(L)+R.pick(L);}
function makePlate(){const L='ABCDEFGHJKLMNPRSTVWXY'.split('');return R.pick(L)+R.pick(L)+R.int(1,7)+R.int(0,9)+' '+R.pick(L)+R.pick(L)+R.pick(L);}
function spellCode(code,r){ // letters+digits, space -> pause
  const segs=[];
  code.split(' ').forEach((part,pi,arr)=>{
    const s=spell(part,r,{double:R.chance(0.5)});
    if(pi<arr.length-1&&s.length)s[s.length-1].gap=700;
    segs.push(...s);
  });
  return segs;
}
function genCodes(level,focus){
  const sub=R.pick(['postcode','postcode','ref','ref','email','plate']);
  const it=baseItem('codes','code','','Write the answer exactly as you hear it.');
  if(sub==='postcode'){
    const pc=makePostcode();it.label='Postcode:';it.answer=pc;
    it.script=[S(0,'And what\'s the postcode?',{gap:400}),S(1,'It\'s',{gap:250}),...spellCode(pc,1)];
  } else if(sub==='ref'){
    const ref=makeRef();it.label='Booking reference:';it.answer=ref;
    it.script=[S(0,'Your booking reference is',{gap:300}),...spellCode(ref,0)];
    it.roles=['Receptionist','Caller'];
  } else if(sub==='plate'){
    const pl=makePlate();it.label='Car registration:';it.answer=pl;
    it.script=[S(0,'And your car registration number?',{gap:400}),S(1,'It\'s',{gap:250}),...spellCode(pl,1)];
  } else {
    const first=R.pick(FIRSTS),sur=R.pick(SURNAMES),dom=R.pick(DOMAINS);
    const local=(first[0]+'.'+sur).toLowerCase();
    it.label='Email:';it.kind='email';it.answer=local+'@'+dom;
    const domName=dom.split('.')[0],tail=dom.slice(domName.length+1).split('.').join(' dot ');
    it.script=[S(0,'Could I have your email address?',{gap:400}),S(1,'Yes, it\'s',{gap:250}),
      ...spell(first[0],1),S(1,'dot',{a:1,k:'.',gap:300}),...spell(sur,1,{double:true}),
      S(1,'at',{a:1,k:'@',gap:300}),S(1,domName+', all one word,',{a:1,k:'W',val:domName,gap:300}),S(1,'dot '+tail+'.',{a:1,k:'TLD',val:'.'+dom.slice(domName.length+1),gap:300})];
    it.meta.email=true;
  }
  it.meta.sub=sub;
  return it;
}

/* 5. Form completion */
const FORM_TEMPLATES=[
  {title:'Riverside Sports Centre — Membership form',open:['Good morning, Riverside Sports Centre. How can I help?','Hi, I\'d like to join the gym, please.'],fields:['surname','postcode','phone','date','price'],labels:{surname:'Surname',postcode:'Postcode',phone:'Phone',date:'Start date',price:'Monthly fee: £'}},
  {title:'Oakfield Language School — Enrolment',open:['Hello, Oakfield Language School.','Hello, I\'m calling to enrol on the evening course.'],fields:['surname','street','date','time','price'],labels:{surname:'Family name',street:'Address: 14 ______ Road',date:'Course starts',time:'Class time',price:'Course fee: £'}},
  {title:'Lakeview Hotel — Booking details',open:['Lakeview Hotel, reception speaking.','Hi, I\'d like to book a room for next month.'],fields:['surname','date','teenty','ref','phone'],labels:{surname:'Name',date:'Arrival date',teenty:'Room number',ref:'Booking reference',phone:'Contact number'}}
];
function genForm(level){
  const tp=R.pick(FORM_TEMPLATES);
  const it=baseItem('form','form',tp.title,'Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.');
  it.roles=['Receptionist','Caller'];it.gaps=[];
  const script=[S(0,tp.open[0],{gap:450}),S(1,tp.open[1],{gap:450})];
  const fields=R.shuffle(tp.fields.slice(1)).slice(0,3);fields.unshift(tp.fields[0]);
  fields.forEach((f,gi)=>{
    const tag=s=>{s.forEach(x=>{if(x.a)x.g=gi;});return s;};
    let ans,kind='text',meta={};
    if(f==='surname'){const n=R.pick(SURNAMES);ans=n;script.push(S(0,'Can I have your '+(tp.labels.surname==='Name'?'name':'surname')+'?',{gap:400}),S(1,'It\'s '+n+'.',{gap:300}),...tag(spell(n,1,{double:R.chance(0.7)})));}
    else if(f==='street'){const n=R.pick(STREETS);ans=n;script.push(S(0,'And your address?',{gap:400}),S(1,'Fourteen '+n+' Road. That\'s',{gap:300}),...tag(spell(n,1)));}
    else if(f==='postcode'){const pc=makePostcode();ans=pc;kind='code';script.push(S(0,'And the postcode?',{gap:400}),...tag(spellCode(pc,1)));}
    else if(f==='phone'){let d='07'+R.int(1,9);while(d.length<11)d+=R.int(0,9);ans=d;kind='digits';script.push(S(0,'What\'s the best number to reach you on?',{gap:400}),...tag([d.slice(0,5),d.slice(5,8),d.slice(8)].map((g,i)=>S(1,sayDigits(g)+(i<2?',':'.'),{a:1,k:'G',gap:450}))));}
    else if(f==='date'){const day=R.int(1,30),m=R.int(0,11);ans=day+' '+MONTHS[m];kind='date';meta={day,month:m};script.push(S(0,'And which date would suit you?',{gap:400}),...tag([S(1,'The '+ordw(day)+' of '+MONTHS[m]+', if possible.',{a:1,k:'DATE',gap:400})]));}
    else if(f==='time'){const t=R.pick([['half past six',6,30],['quarter to seven',6,45],['seven fifteen',7,15]]);ans=t[1]+'.'+String(t[2]).padStart(2,'0');kind='time';meta={h:t[1],m:t[2]};script.push(S(0,'Which class time would you prefer?',{gap:400}),...tag([S(1,'The one at '+t[0]+', please.',{a:1,k:'TIME',gap:400})]));}
    else if(f==='price'){const p=R.pick([35,42,49,55,64,78]),c=R.pick([0,50,99]);ans=c?p+'.'+String(c).padStart(2,'0'):String(p);kind='num';script.push(S(0,'The fee is '+(c?nw(p)+' pounds '+nw(c):nw(p)+' pounds')+'.',{a:1,k:'P',val:ans,g:gi,gap:400}));}
    else if(f==='teenty'){const [v,alt]=teenTyPair();ans=String(v);kind='num';meta={teenTy:true,alt:String(alt)};script.push(S(0,'You\'ll be in room '+nw(v)+'.',{a:1,k:'NS',val:v,g:gi,gap:400}));}
    else if(f==='ref'){const ref=makeRef();ans=ref;kind='code';script.push(S(0,'Your booking reference is',{gap:300}),...tag(spellCode(ref,0)));}
    it.gaps.push({label:tp.labels[f],answer:ans,kind,meta});
  });
  script.push(S(0,'Lovely, that\'s all done.',{gap:300}));
  it.script=script;it.answer=it.gaps.map(g=>g.answer).join(' | ');
  return it;
}

/* 6. Trap mode */
function swapLetter(name){
  const u=name.toUpperCase();const opts=[];
  for(let i=0;i<u.length;i++){for(const s of CONF_SETS){if(s.includes(u[i])){s.forEach(o=>{if(o!==u[i])opts.push([i,o]);});}}}
  if(!opts.length)return null;
  const [i,o]=R.pick(opts);const arr=name.split('');arr[i]=i===0?o:o.toLowerCase();return {wrong:arr.join(''),pos:i,right:u[i],said:o};
}
function genTrap(level,focus){
  const sub=R.pick(['teenty','spell','offer','price','postcode']);
  const it=baseItem('trap','num','','Write the FINAL, correct answer.');it.roles=['Receptionist','Caller'];
  if(sub==='teenty'){
    const [v,alt]=teenTyPair();
    it.label='Room number:';it.answer=String(v);it.meta={teenTy:true,alt:String(alt),distractor:String(alt)};
    it.script=[S(0,'You\'re in room '+nw(alt)+'...',{d:1,k:'NS',val:alt,gap:500}),S(0,'Oh, sorry, I mean room '+nw(v)+'. The other room is being painted.',{a:1,k:'NS',val:v,gap:300})];
  } else if(sub==='spell'){
    let name,sw;for(let t=0;t<20&&!sw;t++){name=R.pick(SURNAMES);sw=swapLetter(name);}
    it.kind='text';it.label='Surname:';it.answer=name;it.meta={distractor:sw.wrong};
    it.script=[S(0,'So that\'s',{gap:250}),...spell(sw.wrong,0,{double:false}).map(s=>Object.assign(s,{a:0,d:1})),S(0,'?',{gap:400}),
      S(1,'Not quite. It\'s '+sw.right+', not '+sw.said+'.',{gap:350}),S(1,'So',{gap:250}),...spell(name,1,{double:false})];
  } else if(sub==='offer'){
    const d1=R.int(10,19),d2=d1+2,m=R.int(0,11);
    it.kind='date';it.label='Appointment date:';it.answer=d2+' '+MONTHS[m];it.meta={day:d2,month:m,distractor:d1+' '+MONTHS[m]};
    it.script=[S(0,'We have an appointment on the '+ordw(d1)+' of '+MONTHS[m]+'.',{d:1,k:'DATE',gap:400}),S(1,'Oh, I\'m away that day. Is there anything later?',{gap:400}),S(0,'Yes, the '+ordw(d2)+'.',{a:1,k:'DATE',gap:300}),S(1,'Perfect, I\'ll take that one.',{gap:300})];
  } else if(sub==='price'){
    const full=R.pick([25,30,40,45,60]),disc=full-R.pick([5,7,10,12]);
    it.label='Price for students: £';it.answer=String(disc);it.meta={distractor:String(full)};
    it.script=[S(0,'The normal price is '+nw(full)+' pounds.',{d:1,k:'NS',val:full,gap:400}),S(1,'I\'m a student — is there a discount?',{gap:400}),S(0,'Yes, for students it\'s '+nw(disc)+' pounds.',{a:1,k:'NS',val:disc,gap:300})];
  } else {
    const pc=makePostcode();const parts=pc.split(' ');const inward=parts[1];
    const sw=swapLetter(inward[1]+inward[2])||{wrong:'XX'};
    const wrongPc=parts[0]+' '+inward[0]+sw.wrong.toUpperCase();
    it.kind='code';it.label='Postcode:';it.answer=pc;it.meta={distractor:wrongPc};
    it.script=[S(0,'Let me read that back:',{gap:250}),...spellCode(wrongPc,0).map(s=>Object.assign(s,{a:0,d:1})),S(0,'?',{gap:400}),S(1,'No, sorry. It\'s',{gap:250}),...spellCode(pc,1)];
  }
  it.meta.sub=sub;
  return it;
}

const MODULES={
  letters:{id:'letters',title:'Single letters',gen:genLetters},
  names:{id:'names',title:'Letter chunks & names',gen:genNames},
  numbers:{id:'numbers',title:'Numbers',gen:genNumbers},
  codes:{id:'codes',title:'Mixed codes',gen:genCodes},
  form:{id:'form',title:'Mini form completion',gen:genForm},
  trap:{id:'trap',title:'Trap mode',gen:genTrap}
};
function registerModule(m){MODULES[m.id]=m;}

/* ================= CHECKING ================= */
function parseDate(s){
  s=s.toLowerCase().replace(/(\d+)(st|nd|rd|th)/g,'$1').replace(/\b(the|of|on)\b/g,' ').replace(/[,]/g,' ');
  let day=null,month=null;
  const num=s.match(/\b(\d{1,2})\b/g);
  MONTHS.forEach((mm,i)=>{if(s.includes(mm.toLowerCase())||s.match(new RegExp('\\b'+mm.toLowerCase().slice(0,3)+'\\b')))month=i;});
  if(month!==null&&num)day=+num[0];
  else{const m=s.match(/^\s*(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*$/);if(m){day=+m[1];month=+m[2]-1;}}
  return day!==null&&month!==null?{day,month}:null;
}
function parseTime(s){const m=s.replace(/\s/g,'').toLowerCase().match(/^(\d{1,2})[.:h]?(\d{2})(am|pm)?$/);if(!m)return null;let h=+m[1];if(m[3]==='pm'&&h<12)h+=12;return {h,m:+m[2]};}
function norm(kind,s){
  s=String(s||'').trim();
  if(kind==='text')return s.toUpperCase().replace(/\s+/g,' ');
  if(kind==='code')return s.toUpperCase().replace(/\s+/g,'');
  if(kind==='email')return s.toLowerCase().replace(/\s+/g,'');
  if(kind==='digits')return s.replace(/[\s\-]/g,'');
  if(kind==='num')return s.replace(/[£$€\s,]/g,'');
  return s.toUpperCase();
}
function isCorrect(kind,ans,correct,meta){
  if(!String(ans||'').trim())return false;
  if(kind==='date'){const p=parseDate(ans);return !!p&&p.day===meta.day&&p.month===meta.month;}
  if(kind==='time'){const p=parseTime(ans);return !!p&&p.m===meta.m&&(p.h===meta.h||p.h===meta.h+12);}
  if(kind==='num'){const a=norm('num',ans),c=norm('num',correct);if(!/^\d+(\.\d+)?$/.test(a))return false;return parseFloat(a)===parseFloat(c);}
  return norm(kind,ans)===norm(kind,correct);
}
// Levenshtein alignment -> ops
function align(a,b){ // a=answer, b=correct
  const n=a.length,m=b.length,D=[];
  for(let i=0;i<=n;i++){D[i]=[i];}for(let j=0;j<=m;j++)D[0][j]=j;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  const ops=[];let i=n,j=m;
  while(i>0||j>0){
    if(i>0&&j>0&&D[i][j]===D[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){ops.push(a[i-1]===b[j-1]?{o:'=',c:b[j-1]}:{o:'~',a:a[i-1],c:b[j-1]});i--;j--;}
    else if(j>0&&D[i][j]===D[i][j-1]+1){ops.push({o:'-',c:b[j-1]});j--;}
    else{ops.push({o:'+',a:a[i-1]});i--;}
  }
  return ops.reverse();
}
const collapse=s=>s.replace(/(.)\1+/g,'$1');
function wordCount(s){return String(s).trim().split(/\s+/).filter(Boolean).length;}

function classify(kind,ans,correct,meta){
  meta=meta||{};
  const res={type:'other',pairs:[],ops:null,detail:''};
  const raw=String(ans||'').trim();
  if(!raw){res.type='empty';return res;}
  if(meta.distractor&&isCorrect(kind,ans,meta.distractor,Object.assign({},meta,kind==='date'?parseDate(meta.distractor)||{}:{}))){res.type='trap';return res;}
  if(meta.teenTy&&norm('num',ans)===meta.alt){res.type='teenty';return res;}
  if(kind==='date'){
    const p=parseDate(ans);
    if(!p){res.type='format';res.detail='date';return res;}
    if(p.month===meta.month&&isTeenTy(p.day,meta.day)){res.type='teenty';return res;}
    res.type=p.month!==meta.month?'month':'digit';return res;
  }
  if(kind==='time'){const p=parseTime(ans);res.type=p?'time':'format';res.detail='time';return res;}
  let A=norm(kind==='num'?'num':kind,ans),C=norm(kind==='num'?'num':kind,correct);
  if(kind==='num'&&/[a-z]/i.test(A)){res.type='format';res.detail='numword';return res;}
  if(kind==='num'&&isTeenTy(parseFloat(A),parseFloat(C))){res.type='teenty';return res;}
  if(kind==='num'&&A!==C&&A.replace(/0/g,'')===C.replace(/0/g,'')){res.type='zeros';return res;}
  if(kind==='text'&&wordCount(raw)>2){res.type='format';res.detail='limit';return res;}
  res.ops=align(A,C);
  if(A!==C&&collapse(A)===collapse(C)){res.type='double';return res;}
  const subs=res.ops.filter(o=>o.o==='~'),ins=res.ops.filter(o=>o.o==='+'),del=res.ops.filter(o=>o.o==='-');
  subs.forEach(s=>{if(/[A-Z]/i.test(s.a)&&/[A-Z]/i.test(s.c))res.pairs.push(pairKey(s.a.toUpperCase(),s.c.toUpperCase()));});
  if(subs.length>2||(subs.length+ins.length+del.length)>3){res.type='mixed';return res;}
  if(subs.length&&!ins.length&&!del.length){
    const letterSubs=subs.filter(s=>/[A-Z]/i.test(s.c)&&/[A-Z]/i.test(s.a));
    if(letterSubs.length){res.type=res.pairs.some(p=>PAIR_SET.has(p))?'confusion':'letter';}
    else res.type='digit';
    return res;
  }
  if(del.length&&!ins.length&&!subs.length){res.type='missing';return res;}
  if(ins.length&&!del.length&&!subs.length){res.type='extra';return res;}
  res.type=res.pairs.length?(res.pairs.some(p=>PAIR_SET.has(p))?'confusion':'letter'):'mixed';
  return res;
}
function isTeenTy(a,b){if(!isFinite(a)||!isFinite(b)||a===b)return false;for(let x=3;x<=9;x++){if((a===10+x&&b===x*10)||(a===x*10&&b===10+x))return true;}return false;}

/* ---------- explanations (Vietnamese) ---------- */
const TYPE_NAME={empty:'Bỏ trống',trap:'Dính bẫy (distractor)',teenty:'Nhầm -teen / -ty',double:'Sót/thừa chữ đôi (double)',confusion:'Nhầm cặp chữ cái',letter:'Sai chữ cái',digit:'Nghe nhầm chữ số',missing:'Thiếu ký tự',extra:'Thừa ký tự',format:'Sai định dạng / số từ',month:'Sai tháng',time:'Sai giờ',zeros:'Sai số chữ số 0',mixed:'Nhiều lỗi cùng lúc',other:'Lỗi khác'};
function explain(item,gapIdx,ans,cls){
  const g=gapIdx!=null?item.gaps[gapIdx]:item;const correct=g.answer;
  const out={what:'',why:'',right:correct,tip:'',focus:null};
  const t=cls.type;
  if(t==='empty'){out.what='Bạn bỏ trống câu này.';out.why='Bỏ trống chắc chắn mất điểm, còn đoán thì vẫn có cơ hội. Nếu lỡ mất một chữ cái, cứ ghi phần nghe được và đoán phần còn lại.';out.tip='Luôn ghi gì đó. Khi luyện, ghi từng chữ ngay khi nghe, đừng đợi người nói đánh vần xong.';out.focus={module:item.module};}
  else if(t==='trap'){out.what='Bạn ghi thông tin đầu tiên. Người nói đã sửa lại thông tin đó.';out.why='Part 1 thường cài bẫy: đưa ra một thông tin rồi đổi ý. Hãy chú ý các tín hiệu "sorry", "I mean", "actually", "no, it\'s…", "not quite", "anything later?". Đáp án là thông tin CUỐI CÙNG được xác nhận.';out.tip='Ghi tạm, nhưng đừng chốt cho tới khi người nói chuyển sang câu hỏi tiếp theo.';out.focus={module:'trap',type:'trap'};}
  else if(t==='teenty'){out.what='Bạn viết '+ans+', đáp án là '+correct+'. Đây là lỗi nhầm -teen / -ty.';out.why='-teen (13–19): trọng âm rơi vào âm tiết CUỐI, /iːn/ kéo dài và có âm /n/ rõ (four-TEEN). -ty (30–90): trọng âm rơi vào âm tiết ĐẦU, /ti/ ngắn, không có /n/ (FOR-ty). Ở giọng Mỹ, /t/ trong -ty thường biến thành âm gần "đ".';out.tip='Nghe xem có /n/ ở cuối không: có "n" là -teen.';out.focus={module:'numbers',type:'teenty'};}
  else if(t==='double'){out.what='Bạn viết "'+ans+'", đáp án là "'+correct+'". Lỗi nằm ở chữ đôi.';out.why='Khi nghe "double S", phải viết 2 chữ S (SS). Một số người lại đọc chữ đó 2 lần liền (S, S). Cả hai cách đều có trong đề.';out.tip='Coi từ "double" là tín hiệu: viết ngay 2 chữ cái.';out.focus={module:'names',type:'double'};}
  else if(t==='confusion'||t==='letter'){
    const pairs=[...new Set(cls.pairs)].sort((x,y)=>(PAIR_SET.has(y)?1:0)-(PAIR_SET.has(x)?1:0)).slice(0,2);
    out.what='Bạn viết "'+ans+'", đáp án là "'+correct+'". Bạn nhầm: '+pairs.map(p=>p.replace('/',' ↔ ')).join(', ')+'.';
    out.why=pairs.map(p=>{const [a,b]=p.split('/');return a+' /'+LETTER_IPA[a]+'/: '+LETTER_HINT[a]+'.\n'+b+' /'+LETTER_IPA[b]+'/: '+LETTER_HINT[b]+'.'+(PAIR_NOTE[p]?'\n→ '+PAIR_NOTE[p]:'');}).join('\n\n');
    out.tip='Luyện riêng cặp này vài lượt cho tới khi phân biệt được mà không cần nghĩ.';out.focus={module:'letters',pair:pairs[0]};
  }
  else if(t==='digit'){out.what='Bạn viết "'+ans+'", đáp án là "'+correct+'". Bạn nghe nhầm chữ số.';out.why='Các cặp hay nhầm: five /faɪv/ và nine /naɪn/ có cùng nguyên âm "ai"; "oh" chính là số 0; "double" và "triple" nghĩa là lặp 2 hoặc 3 lần. Số điện thoại được đọc theo nhóm, nên hãy viết theo nhóm.';out.tip='Ghi theo nhóm và để khoảng trống giữa các nhóm, rồi so lại số chữ số (số di động UK có 11 số).';out.focus={module:'numbers',type:'digit'};}
  else if(t==='missing'){const miss=(cls.ops||[]).filter(o=>o.o==='-').map(o=>o.c).join(', ');out.what='Bạn thiếu: '+miss+'.';out.why='Thường do bạn đang viết chữ trước thì chữ sau đã qua. Chữ cái ngắn (E, I, O) và chữ giữa từ dễ bị bỏ sót nhất.';out.tip='Viết tắt nhanh khi nghe rồi chép sạch sau. Đếm số chữ cái người nói đọc.';out.focus={module:item.module};}
  else if(t==='extra'){const ex=(cls.ops||[]).filter(o=>o.o==='+').map(o=>o.a).join(', ');out.what='Bạn thừa: '+ex+'.';out.why='Có thể bạn đã ghi cả phần người nói đọc nhầm, hoặc đã nhân đôi một chữ không có "double".';out.tip='Chỉ ghi 2 chữ khi nghe "double", hoặc khi chữ đó được đọc 2 lần liền.';out.focus={module:item.module};}
  else if(t==='format'){out.what='Câu trả lời sai định dạng.';out.why=cls.detail==='limit'?'Đề yêu cầu ONE WORD AND/OR A NUMBER. Ghi quá số từ là mất điểm dù nội dung đúng.':cls.detail==='numword'?'Hãy ghi bằng chữ số (50) thay vì bằng chữ (fifty) để tránh sai chính tả.':cls.detail==='date'?'Ngày có thể ghi là 21 March, 21st March hoặc March 21. Cần có đủ cả ngày và tháng.':'Giờ nên ghi dạng 5.45 hoặc 5:45.';out.tip='Đọc kỹ giới hạn số từ trước khi nghe.';out.focus={module:item.module};}
  else if(t==='month'){out.what='Bạn ghi sai tháng.';out.why='Tháng nằm ngay sau "of" (the 21st of March) hoặc đứng trước ngày (March the 21st). Kiểm tra cả chính tả của tháng: February, Wednesday là các từ hay viết sai.';out.tip='Luyện chính tả 12 tháng và 7 ngày trong tuần.';out.focus={module:'numbers'};}
  else if(t==='time'){out.what='Bạn ghi sai giờ.';out.why='"quarter to six" = 5.45 (còn 15 phút nữa là 6 giờ). "half past seven" = 7.30. "twenty-five to four" = 3.35. Với "to" thì giờ phải TRỪ 1.';out.tip='Nghe "to": lấy giờ trừ 1. Nghe "past": giữ nguyên giờ.';out.focus={module:'numbers'};}
  else if(t==='zeros'){out.what='Bạn ghi sai số chữ số 0 ('+ans+' so với '+correct+').';out.why='"fifteen hundred" = 1,500; "fifteen thousand" = 15,000. Nghe kỹ "hundred" hay "thousand".';out.tip='Ghi số kèm dấu phẩy hàng nghìn để kiểm tra nhanh.';out.focus={module:'numbers'};}
  else {out.what='Bạn viết "'+ans+'", đáp án là "'+correct+'".';out.why='Có nhiều chỗ sai cùng lúc. Hãy nghe lại chậm và so từng ký tự trong bảng so sánh.';out.tip='Bật "Chậm" để nghe lại từng phần.';out.focus={module:item.module};}
  return out;
}

/* ================= SPACED REPETITION + SESSION ================= */
const BOX_GAP=[1,3,7];
function buildSession(state,module,n,focus){
  const items=[];
  if(!focus){
    const due=(state.srs||[]).filter(x=>x.item.module===module&&x.due<=state.session);
    R.shuffle(due).slice(0,Math.min(4,Math.floor(n/2))).forEach(x=>{const it=JSON.parse(JSON.stringify(x.item));it.review=true;items.push(it);});
  }
  while(items.length<n)items.push(MODULES[module].gen(1,focus));
  return items;
}
function srsUpdate(state,item,correct){
  if(item.module==='form')return; // form items reviewed via gap modules
  state.srs=state.srs||[];
  const key=item.answer+'|'+item.module;
  let e=state.srs.find(x=>x.key===key);
  if(!correct){
    if(e){e.box=0;e.due=state.session+1;}
    else state.srs.push({key,item:stripItem(item),box:0,due:state.session+1});
  } else if(e){
    e.box++; if(e.box>=BOX_GAP.length)state.srs=state.srs.filter(x=>x!==e); else e.due=state.session+BOX_GAP[e.box];
  }
  if(state.srs.length>120)state.srs=state.srs.slice(-120);
}
function stripItem(it){const c=JSON.parse(JSON.stringify(it));delete c.review;return c;}

return {R,setRandom:f=>{rnd=f;},MODULES,registerModule,CONF_SETS,PAIR_SET,pairKey,LETTER_IPA,LETTER_HINT,PAIR_NOTE,TYPE_NAME,
  nw,ordw,sayDigits,MONTHS,spell,segText,transcript,isCorrect,classify,explain,align,parseDate,parseTime,norm,
  buildSession,srsUpdate,setStats:s=>{STATS=s;},isTeenTy,DIGIT_SAY};
})();
if(typeof module!=='undefined')module.exports=SF;
