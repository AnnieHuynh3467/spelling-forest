// Self-test: regenerate answers from the spoken script ONLY, compare to answer keys.
const SF=require('../src/engine.js');
const W={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const ORDS={first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,eighteenth:18,nineteenth:19,twentieth:20,thirtieth:30};
const MONTHS=SF.MONTHS;
function numSeqs(text){ // returns list of numbers parsed from number-word runs
  const toks=text.toLowerCase().replace(/[^a-z\- ]/g,' ').split(/[\s\-]+/).filter(Boolean);
  const out=[];let cur=null,total=0,any=false;
  const flush=()=>{if(any)out.push(total+cur);cur=0;total=0;any=false;};
  cur=0;
  for(const t of toks){
    if(t in W){if(any&&cur%100>=10&&W[t]>=10)flush();cur+=W[t];any=true;}
    else if(t==='hundred'&&any){cur*=100;}
    else if(t==='thousand'&&any){total+=cur*1000;cur=0;}
    else if(t==='and'&&any){}
    else flush();
  }
  flush();return out;
}
function ordinal(text){const toks=text.toLowerCase().replace(/[^a-z\- ]/g,' ').split(/[\s\-]+/);for(let i=0;i<toks.length;i++){if(ORDS[toks[i]]){let v=ORDS[toks[i]];if(i>0&&W[toks[i-1]]>=20&&ORDS[toks[i]]<10)v+=W[toks[i-1]];return v;}}return null;}
function digitsFrom(text){const toks=text.toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean);let s='',rep=1;for(const t of toks){if(t==='double'){rep=2;continue;}if(t==='triple'){rep=3;continue;}if(t==='oh'){s+='0'.repeat(rep);rep=1;continue;}if(t in W&&W[t]<10){s+=String(W[t]).repeat(rep);rep=1;}}return s;}
function timeFrom(text){
  const t=text.toLowerCase();let m;
  const H=w=>W[w];
  if(m=t.match(/quarter to (\w+)/))return [H(m[1])-1,45];
  if(m=t.match(/quarter past (\w+)/))return [H(m[1]),15];
  if(m=t.match(/half past (\w+)/))return [H(m[1]),30];
  if(m=t.match(/([\w-]+) to (\w+)/)){const mm=numSeqs(m[1])[0];return [H(m[2])-1,60-mm];}
  if(m=t.match(/([\w-]+) past (\w+)/)){const mm=numSeqs(m[1])[0];return [H(m[2]),mm];}
  const n=numSeqs(t.replace(/-/g,' ').replace(/\bat\b/,''));// "six forty-five"
  const toks=t.replace(/[^a-z\- ]/g,' ').split(/\s+/).filter(x=>x&&x!=='at'&&x!=='the'&&x!=='one'&&x!=='please');
  const h=W[toks[0]];const rest=toks.slice(1).join(' ');return [h,numSeqs(rest)[0]];
}
function yearFrom(text){const t=text.toLowerCase().replace(/[^a-z\- ]/g,' ');let m;
  if(m=t.match(/two thousand and ([\w-]+)/))return 2000+numSeqs(m[1])[0];
  const toks=t.split(/\s+/).filter(Boolean).filter(x=>x!=='in');const a=W[toks[0]];
  if(toks[1]==='oh')return a*100+W[toks[2]];
  return a*100+numSeqs(toks.slice(1).join(' '))[0];}

function rebuild(segs){ // concat answer-bearing segs into a raw answer string by kind
  let s='';let kinds=new Set();
  for(const g of segs){
    kinds.add(g.k);
    if(g.k==='L')s+=g.sp;else if(g.k==='D')s+=g.sp+g.sp;else if(g.k==='G')s+=digitsFrom(g.t);
    else if(g.k==='H')s+='-';else if(g.k==='.')s+='.';else if(g.k==='@')s+='@';
    else if(g.k==='W')s+=g.t.split(',')[0].trim();
    else if(g.k==='TLD')s+=g.t.replace(/\.$/,'').replace(/dot /g,'.').replace(/\s/g,'');
    else if(g.k==='NS'){const ns=numSeqs(g.t);s+=String(ns[ns.length-1]);}
    else if(g.k==='P'){const ns=numSeqs(g.t);s+=ns.length>1?ns[0]+'.'+String(ns[1]).padStart(2,'0'):String(ns[0]);}
    else if(g.k==='YEAR')s+=yearFrom(g.t);
    else if(g.k==='DATE'){const d=ordinal(g.t);const mo=MONTHS.find(m=>g.t.includes(m));s+=d+' '+(mo||'');}
    else if(g.k==='TIME'){const [h,m]=timeFrom(g.t);s+=h+'.'+String(m).padStart(2,'0');}
  }
  return s.trim();
}
let fails=0,total=0;const N=+process.argv[2]||20;
for(const mod of Object.keys(SF.MODULES)){
  for(let i=0;i<N;i++){
    const it=SF.MODULES[mod].gen(1);
    const checks=it.gaps?it.gaps.map((g,gi)=>({g,segs:it.script.filter(s=>s.a&&s.g===gi)})):[{g:it,segs:it.script.filter(s=>s.a)}];
    for(const {g,segs} of checks){
      total++;
      let raw=rebuild(segs);
      // date answers for trap 'offer' only have day in final seg: month from distractor seg
      if(g.kind==='date'&&!/[A-Z]/.test(raw.replace(/\d|\s/g,''))){const mo=MONTHS.find(m=>it.script.some(s=>s.t&&s.t.includes(m)));raw+=' '+mo;}
      const ok=SF.isCorrect(g.kind,raw,g.answer,g.meta||it.meta);
      if(!ok){fails++;console.log('FAIL',mod,it.meta.sub||'', 'key=',g.answer,'rebuilt=',raw);}
      // distractor must NOT equal answer
      if(it.meta&&it.meta.distractor&&SF.isCorrect(g.kind,it.meta.distractor,g.answer,g.meta||it.meta)){fails++;console.log('DISTRACTOR==ANSWER',mod,it.meta);}
    }
  }
}
console.log(`answer-key check: ${total-fails}/${total} ok`);
// classifier spot checks
const C=(k,a,c,m)=>SF.classify(k,a,c,m||{}).type;
const cases=[['num','40','14',{teenTy:true,alt:'40'},'teenty'],['text','RUSEL','RUSSELL',{},'double'],['code','BEV','BEB',{},'confusion'],['code','CB21TM','CB21TN',{},'confusion'],
['digits','07946552019','07946552018',{},'digit'],['text','THRNTON','THORNTON',{},'missing'],['num','1500','15000',{},'zeros'],['num','','5',{},'empty'],['num','15','50',{distractor:'15'},'trap'],['num','fifty','50',{},'format']];
cases.forEach(([k,a,c,m,exp])=>{const got=C(k,a,c,m);if(got!==exp){fails++;console.log('CLASSIFY FAIL',a,c,'got',got,'exp',exp);}});
console.log('classifier cases done; total fails:',fails);
process.exit(fails?1:0);
