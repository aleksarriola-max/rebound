import { guarded, checkText, ctxFor } from './guards.js';
import {fmt,DEEP,PHASES,phaseOf,SHELF_T,WI_T,SW_UV,PERS,PIDX} from './data.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const r1=v=>(Math.round(v*10)/10).toFixed(1);
export const band=e=>1.0+0.25*e;
export const extract=t=>{t=t.toLowerCase();return {itch:/itch/.test(t),tight:/tight|dry/.test(t),sleep:/slept (badly|poorly)|bad sleep|didn'?t sleep|little sleep/.test(t)?'poor':/slept well|slept fine/.test(t)?'good':null,sun:/\bsun\b|sunny|beach|outside|walk/.test(t),missed:/forgot|skipped|missed/.test(t),gym:/gym|workout/.test(t)}};
/* Dates in plain text, in days: "day 21", "4 weeks", "3-4 weeks" (the later one), "two weeks", "10 days", "4 semanas", "un mois".
   Frequencies ("once a week", "2 times a day") are not dates. */
const NUMW={one:1,two:2,three:3,four:4,five:5,six:6,un:1,una:1,une:1,dos:2,deux:2,tres:3,trois:3,cuatro:4,quatre:4,cinco:5,cinq:5,seis:6,a:1,seven:7,ten:10,fourteen:14,fifteen:15,thirty:30,siete:7,diez:10,quince:15,catorce:14,treinta:30,sept:7,dix:10,quinze:15,quatorze:14,trente:30};
const NW='one|two|three|four|five|six|una?|une|dos|deux|tres|trois|cuatro|quatre|cinco|cinq|seis|seven|ten|fourteen|fifteen|thirty|siete|diez|quince|catorce|treinta|sept|dix|quinze|quatorze|trente';
const FREQ=/(?:once|twice|times?|vez|veces|fois|every|cada|chaque|per|toutes les)\s*(?:a|an|per|al?|por|par)?\s*$/;
export function datesIn(s){
  const out=[],put=(i,d)=>{if(d>=1&&!FREQ.test(s.slice(Math.max(0,i-16),i)))out.push({i,day:Math.round(d)})};
  const unit=new RegExp(`(?<![\\p{L}\\d.])(?:(\\d{1,3}|${NW})\\s*(?:-|–|to|or|a|o|ou)\\s*)?(\\d{1,3}|${NW}|a)\\s*(?:full |whole )?(days?|dias?|jours?|weeks?|wks?|semanas?|semaines?|months?|mes|meses|mois|hours?|hrs?|horas?|heures?)(?![\\p{L}])`,'gu');
  for(const m of s.matchAll(unit)){const u=m[3];if(m[2]==='a'&&!/^(w|m)/.test(u))continue;const n=NUMW[m[2]]||+m[2];
    put(m.index,/^(w|sem)/.test(u)?n*7:/^m/.test(u)?n*30:/^h/.test(u)?Math.ceil(n/24):n);}
  for(const m of s.matchAll(/(?<!\p{L})(?:day|dia|jour|d|j)\s*(\d{1,3})(?:\s*(?:-|–|to|or|a|o|ou)\s*(?:day |dia |jour )?(\d{1,3}))?(?!\d)/gu))put(m.index,+(m[2]||m[1]));
  for(const m of s.matchAll(/(?:until|before|after|till|hasta|jusqu'?a|avant)\s*(?:the\s*|el\s*|le\s*)?(\d{1,3})(?!\s*\p{L}|\d|\s*(?:-|–)|\/)/gu))put(m.index,+m[1]);
  return out.sort((x,y)=>x.i-y.i);
}
/* What a sheet really says for each product, with doubt. A date counts only in the product's own sentence, in the heading of the list it
   sits in, or in the next sentence when that one goes on about waiting. Two dates: the later one is kept and the clinician is told.
   "Before the procedure" is not a pause after it, and "one more week" needs a person to add it up. */
const plainText=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’`]/g,"'").replace(/(?:a |one )?fortnight/g,'2 weeks').replace(/(?:une )?quinzaine(?: de jours)?/g,'15 jours').replace(/(?:una )?quincena/g,'15 dias');
const PRODUCT={ret:/retin(?!al\b)|adapalen|tretino|differin/,aha:/glycoli|glicoli|lactic|mandelic|\bahas?\b|\bacid/,bha:/\bbhas?\b|salicyli|salicili/,bpo:/benzo(?:yl|il)|\bbpo\b/};
const OTHER=/\b(?:visit|appointment|see you|follow|check-?up|cita|consulta|vemos|rendez|spf|sunscreen|sun|protector|solaire|makeup|maquillaje|gym|exercise|swim|clean|wash|call|phone|contact|llam|appel|follow|control|review)/;
const ADDS=/\b(?:more|another|additional|extra|mas|otra|adicional|de plus|encore|supplementaire)\b/, PRE=/^\S+\s*(?:to\s*\d+\s*|-\s*\d+\s*)?(?:days?|weeks?|dias?|semanas?|jours?|semaines?)\s*(?:before|prior|antes|avant|ago|earlier|atras)/, AGO=/(?:hace|il y a)\s*$/;
/* Every number has to be accounted for. What is left after taking out dates, strengths and SPF is something this code did not understand. */
const UNITS='(?:days?|weeks?|wks?|months?|hours?|hrs?|nights?|dias?|semanas?|mes(?:es)?|horas?|noches?|jours?|semaines?|mois|heures?|nuits?)';
const EXPLAINED=[new RegExp(`(?:\\d+|\\b(?:${NW}|a)\\b)(?:\\s*(?:-|–|to|or|a|o|ou)\\s*(?:\\d+|(?:${NW})\\b))?\\s*(?:full |whole )?${UNITS}\\b`,'g'),/(?:\bday|\bdia|\bjour|\bd|\bj)\s*\d+(?:\s*(?:-|–|to|a|o|ou)\s*(?:day |dia |jour )?\d+)?/g,/(?:until|before|after|till|hasta|jusqu'?a|avant)\s*(?:the\s*|el\s*|le\s*)?\d+/g,/\d+(?:[.,]\d+)?\s*(?:%|percent|mg|ml|x\b)/g,/spf\s*\d+/g,/\bin (?:three|\d)\b/g];
/* "Until the scabs are gone, usually 10 days": the skin decides, not the number. */
const DEPENDS=/\b(?:usually|around|about|approx\w*|scabs?|healed|heals|gone|unless|depend\w*|gradual\w*|normalmente|costras?|sane|cicatri\w*|habituellement|environ|croutes?|gueri\w*)\b/;
/* "35 days after the retinol": a wait on top of another product's wait, never a day of its own. */
const prodIn=s=>Object.keys(PRODUCT).filter(k=>PRODUCT[k].test(s)&&!(k==='aha'&&/salic|hialuron|hyaluron|azela/.test(s)&&!/glycoli|glicoli|lactic|mandelic|ahas?\b/.test(s)));
const THEN=new RegExp(`(?:\\d+|\\b(?:${NW}|a))\\s*${UNITS}\\s*(?:after|despues del?|apres|once)\\s+(.{3,60})`);
export const unexplained=s=>{if(DEPENDS.test(s)&&/\d|\b(?:one|two|three|four|dos|tres|cuatro|deux|trois|quatre)\b/.test(s))return true;let t=s;for(const re of EXPLAINED)t=t.replace(re,' ');return /\d|\b(?:second|third|fourth|double|twice as|half|segunda|tercera|cuarta|doble|deuxieme|troisieme|quatrieme|january|february|march|april|june|july|august|september|october|november|december|enero|febrero|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/.test(t)};
export function sheetSays(t){
  const out={};let head=[],last=null;
  const own=s=>datesIn(s).filter(d=>!PRE.test(s.slice(d.i))&&!AGO.test(s.slice(0,d.i))).map(d=>d.day);
  plainText(t).split(/\.(?!\d)|[\n;]/).forEach(s=>{
    if(!s.trim())return;const ds=own(s),ids=prodIn(s);
    if(/:\s*$/.test(s)){head=ds;last=null}
    const then=s.match(THEN),base=then&&prodIn(then[1]);
    if(base&&base.length&&ids.some(k=>!base.includes(k))){last=null;ids.filter(k=>!base.includes(k)).forEach(id=>{(out[id]=out[id]||{days:[],raise:[],adds:false,odd:''}).adds=true})}
    else if(ids.length){last=ids;ids.forEach(id=>{const o=out[id]=out[id]||{days:[],raise:[],adds:false,odd:''};if(unexplained(s))o.odd=o.odd||s.trim();const use=ds.length?ds:head;o.days.push(...use);if(ids.length===1&&!OTHER.test(s))o.raise.push(...use);if(ADDS.test(s)&&ds.length)o.adds=true})}
    else if(last&&!/:\s*$/.test(s)&&(ds.length||unexplained(s))&&!OTHER.test(s))last.forEach(id=>{if(unexplained(s))out[id].odd=out[id].odd||s.trim();out[id].days.push(...ds);out[id].raise.push(...ds);if(ADDS.test(s))out[id].adds=true});
    else{last=null;if(ds.length&&!/:\s*$/.test(s))head=[]}
  });
  return out;
}
export const daysFor=(id,t)=>new Set((sheetSays(t)[id]||{days:[]}).days);
/* items from the AI or the rules, checked against the text */
export function settle(items,t){
  const says=sheetSays(t);
  return items.map(x=>{const o=says[x.id]||{days:[],raise:[]},day=+x.day;
    if(o.odd)return{...x,day:'',lost:day,why:'odd',odd:o.odd};
    if(o.adds)return{...x,day:'',lost:day,why:'adds'};
    if(!o.days.includes(day)&&!o.raise.some(d=>d>day))return{...x,day:'',lost:day};
    const top=Math.max(day,...o.raise),many=[...new Set(o.raise)].filter(d=>d!==top);
    if(!o.days.includes(day))return{...x,day:top,read:day};
    return many.length?{...x,day:top,many:[...many,top].sort((a,b)=>a-b)}:{...x,day:top}});
}
export function parseClinic(t){
  const map=[[/retin(?!al\b)|adapalen|tretino/g,'ret','retinoid'],[/glycoli|glicoli|\bahas?\b|acid/g,'aha','AHA'],[/\bbhas?\b|salicyli|salicili/g,'bha','BHA'],[/benzo(?:yl|il)/g,'bpo','benzoyl peroxide']],out=[];
  const low=plainText(t);
  low.split(/\.(?!\d)|[\n;]/).forEach(s=>{const ds=datesIn(s);if(!ds.length)return;
    const names=[];map.forEach(([re,id])=>{for(const m of s.matchAll(re))names.push({i:m.index,id})});names.sort((x,y)=>x.i-y.i);
    map.forEach(([,id,lab])=>{const at=names.filter(n=>n.id===id).map(n=>n.i);if(!at.length)return;
      /* Each product takes the dates that follow it, up to the next product named after a date; else the date before it. The latest wins. */
      const day=Math.max(...at.map(i=>{const after=ds.filter(d=>d.i>i);if(!after.length)return Math.max(...ds.map(d=>d.day));const next=names.find(n=>n.i>after[0].i);return Math.max(...after.filter(d=>!next||d.i<next.i).map(d=>d.day))}));
      const old=out.find(o=>o.id===id);if(old)old.day=Math.max(old.day,day);else out.push({id,lab,day})})});
  return out;
}
/* Build the rule engine for one app state S. Clinician > rules > explanation text. */
const realDay=o=>Number.isInteger(o)&&o>=0,NO_DATE='Your instructions name this, but the date was not clear. Ask your clinic for it.';
export function buildCtx(S){
let P,M,SHELF,WI,EVENT,UV,XMAX=44;
function buildPersona(){
  let base=S.pid==='custom'?Object.assign({},PERS[S.custom.base],S.custom.fields):PERS[S.pid];
  P=base;
  const deep=DEEP(P.fitz);
  M={red:{label:deep?'Warmth & tone':'Redness',name:deep?'warmth and tone':'redness',be:deep?'are':'is',exp:P.E.red,seed:P.seed.red,settle:0.6},
     com:{label:'Tightness',name:'tightness',be:'is',exp:P.E.com,seed:P.seed.com,settle:0.6}};
  const baseId=S.pid==='custom'?S.custom.base:P.id,pi=PIDX[baseId]||0;
  const ov=(S.pid==='custom'&&S.custom.over)||{};
  SHELF=SHELF_T.filter(t=>!S.ob.owned||S.pid!=='custom'||S.ob.owned.includes(t.id)).map(t=>{
    const o=ov[t.id],known=realDay(o);const from=known?o:t.f[pi];const src=o!==undefined?'c':t.s[pi];
    const p=Object.assign({},t,{from,src});
    if(o!==undefined&&!known){p.ask=true;p.why=NO_DATE;return p;} // the sheet named it, but its date was not clear
    p.why=t.ask?t.r:src==='b'?t.r:src==='c'?(from===0?'Clinician: '+t.r:`Clinician: no ${t.cls.split(' (')[0].toLowerCase()} until day ${from}.`):(from===0?t.r:`Rule: ${t.r} From day ${from}.`);
    return p;});
  WI=WI_T.map(t=>{const w=P.wi[t.id];const o=S.pid==='custom'&&S.custom.over&&S.custom.over[t.id]!==undefined?S.custom.over[t.id]:undefined;
    return Object.assign({},t,{min:o!==undefined?(realDay(o)?o:null):w&&w[0],src:o!==undefined?'clinician':w?(w[1]==='c'?'clinician':'rule'):null})});
  EVENT={...P.event,day:Number.isFinite(+P.event.day)?Math.min(120,Math.max(17,Math.round(+P.event.day))):35,label:String(P.event.label||'').trim().slice(0,40)||'Event'};UV=SW_UV[baseId]||SW_UV.maya;
  XMAX=Math.max(36,EVENT.day+2);
}
const key=()=>S.pid==='custom'?'custom':S.pid;
const A=(m,d)=>{const o=S.over[key()]&&S.over[key()][m]&&S.over[key()][m][d];return o!=null&&isFinite(o)?o:M[m].seed[d]};
const E=(m,d)=>M[m].exp(d);

function lagOf(m,day){
  if(day<3)return null;let best=0,bs=1e9;
  for(let s=-3;s<=8;s+=.5){let sum=0;for(let d=Math.max(1,day-4);d<=day;d++){const x=A(m,d)-M[m].exp(d-s);sum+=x*x}
    if(sum<bs-1e-9){bs=sum;best=s}}
  return best;
}
const above=(m,d)=>A(m,d)>E(m,d)+band(E(m,d));
function dir(m,d){if(d<1)return 'flat';const x=A(m,d)-A(m,d-1);return x<=-0.12?'settling':x>=0.3?'reversing':'flat'}
function proj(m,day){const lag=lagOf(m,day)||0,off=A(m,day)-M[m].exp(day-lag);return d=>Math.max(0,M[m].exp(d-lag)+off*Math.exp(-(d-day)/6))}
function settle(fn,day,thr){for(let d=day;d<90;d+=.25)if(fn(d)<=thr)return d;return null}
const statusOf=(p,day)=>p.ask?{k:'ask',t:'Ask clinician'}:day>=p.from?{k:'go',t:'Use'}:{k:'wait',t:'Pause until D'+p.from};
function gapText(m,day){
  const lag=lagOf(m,day),Mm=M[m];
  if(lag===null)return `Day ${day}: two more check-ins and your Twin can compare your ${Mm.name} with the expected curve.`;
  const L=Math.round(lag),ok=!above(m,day),n=Math.abs(L),pl_=n>1?'s':'';
  const head=L===0?`Your ${Mm.name} ${Mm.be==='are'?'are':'is'} tracking the expected curve for your skin type`:
    L>0?`Your ${Mm.name} ${Mm.be} settling about <em>${n} day${pl_} slower</em> than expected for your skin type`:
    `Your ${Mm.name} ${Mm.be} settling about <em>${n} day${pl_} ahead</em> of the expected curve for your skin type`;
  const mid=ok?` — that is inside the usual band`:` — that is above the usual band today, so keep checking in daily and contact your clinic if it keeps rising`;
  return head+mid+`, and here is what changes today.`;
}
function nextPause(day){const n=SHELF.filter(p=>!p.ask&&p.from>day).sort((a,b)=>a.from-b.from)[0];return n?n.from:null}
function changes(day){
  const nx=nextPause(day),nxs=nx?`Paused actives return from day ${nx} (${fmt(nx)}), set by your clinician or a rule.`:'No paused actives left.';
  if(dir('red',day)==='reversing')return `Keep it simple today: cleanser, Cicaplast, SPF. Skip anything new and send your summary to the clinic.`;
  if(day<=2)return `Keep skin cool and moisturised. Cleanser, Cicaplast and SPF only. No actives.`;
  if(day<7)return `Barrier is rebuilding. Hyaluronic booster joins in the morning. ${nxs}`;
  if(day<14)return `Niacinamide is in. ${nxs}`;
  return `Transition has started. Vitamin C can be patch-tested on one side of the jaw. ${nxs}`;
}
function whatIf(it,day){
  const base=proj('red',day),lag=lagOf('red',day)||0,uv=UV[day];
  if(it.ask||it.min==null)return {verdict:'ask',layer:'No rule covers this',early:0};
  const early=Math.max(0,it.min-day),verdict=early>0?'wait':'go';
  const bump=early>0?clamp(0.15*early+0.3,0,1.2):(it.base||0.15),tau=early>0?2+0.35*early:(it.tau||1.5);
  const fn=d=>base(d)+(d>day?bump*Math.exp(-(d-day)/tau):0);
  const s0=settle(base,day,M.red.settle),s1=settle(fn,day,M.red.settle);
  return {verdict,early,bump,tau,fn,base,s0,s1,delay:s0!==null&&s1!==null?Math.max(0,Math.round(s1-s0)):0,lag,uv,layer:it.src==='clinician'?"Your clinician's instructions":'REBOUND safety rule (demo)'};
}
/* Explanation layer: returns [label, text] points. It words what the clinician date or rule decided; it never changes the verdict. */
function explain(it,w,day){
  const ph=phaseOf(day).k,lag=Math.round(w.lag||0),ev=EVENT.day-day,nm=M.red.name;
  const who=it.src==='clinician'?"Your clinician":"REBOUND's demo rule";
  if(w.verdict==='ask')return [['Why ask',`${it.label} is not in your clinician's instructions and no REBOUND rule covers it.`],['What to do','Add it to your questions for the clinic. One tap below.']];
  if(w.verdict==='go'){
    const pts=[['Decided by',`${who}: allowed from day ${it.min}. Today is day ${day}.`],['Why it is fine',`${it.why}.`],['On your curve',`A small, short bump (about +${r1(w.bump)}) that fades within a day or two.`]];
    const tip={vc:'Patch-test one side of the jaw first and skip it if you feel itching.',gym:'Rinse with cool water after, then Cicaplast and SPF.',mk:'Remove it fully tonight before your PM routine.',ret:day>=it.min?'Start one night in three and keep acids and benzoyl peroxide paused.':null}[it.id];
    if(tip)pts.push(['How',tip]);
    return pts;
  }
  const sd=w.s0!==null?`day ${Math.round(w.s0)} (${fmt(Math.round(w.s0))})`:'later',sd1=w.s1!==null?`day ${Math.round(w.s1)} (${fmt(Math.round(w.s1))})`:'later';
  const lagTxt=lag>0?`${lag} day${lag===1?'':'s'} slower than expected`:lag<0?`${-lag} day${lag===-1?'':'s'} ahead of expected`:'right on the expected curve';
  const pts=[
    ['Decided by',`${who}: not before day ${it.min} (${fmt(it.min)}). That is ${w.early} day${w.early>1?'s':''} from now.`],
    ['Why wait',`${it.why}. You are in ${ph} and your ${nm} ${M.red.be} ${lagTxt}.`],
    ['What waiting buys',`Near baseline by about ${sd} if you wait, about ${sd1} if you do it today. Your ${EVENT.label.toLowerCase()} is in ${ev} days.`]];
  if(it.uv)pts.push(['Today',`UV is ${w.uv}. Reapply SPF every 2 hours and stay in shade between 11 and 15.`]);
  return pts;
}
function summaryText(day){
  const d=day,flag=S.flags.length?`Self-screen items ticked: ${S.flags.join('; ')}.`:'No red-flag items ticked.';
  const trend=dir('red',d),paused=SHELF.filter(p=>!p.ask&&p.from>d).map(p=>p.cls.split(' (')[0].toLowerCase());
  return `REBOUND recovery summary (demo data)
${P.name} · Fitzpatrick ${P.fitz||'not shared'} · ${P.proc.toLowerCase()} on ${fmt(0)} · today is day ${d} (${fmt(d)})
${M.red.label} (self-rating 0–10): ${r1(A('red',d))} today, ${d>0?r1(A('red',d-1)):'–'} yesterday, expected ${r1(E('red',d))} (usual band up to ${r1(E('red',d)+band(E('red',d)))}).
Tightness: ${r1(A('com',d))} today, expected ${r1(E('com',d))}.
Direction vs yesterday: ${trend}${trend==='reversing'?` (changed direction on day ${d})`:''}.
Paused per clinician or rule: ${paused.length?paused.join(', '):'none'}.
${flag}
Questions for the clinic: ${S.questions.length?S.questions.join('; '):'none yet'}.
This summary reports my own check-ins and the direction of change in my photos. It is not a medical assessment.`;
}

/* ---------- Views ---------- */
const routine=(day,slot)=>SHELF.filter(p=>!p.ask&&day>=p.from&&p.slot.includes(slot)&&!(p.id==='vc'&&S.adj&&S.adj.itch)).sort((a,b)=>a.step-b.step);
buildPersona();
const C={S,P,M,SHELF,WI,EVENT,UV,XMAX,key,A,E,lagOf,above,dir,proj,settle,statusOf,gapText,nextPause,changes,whatIf,routine,fmt,DEEP,PHASES,phaseOf};
/* Everything the explanation layer writes passes the coded guards before a person sees it. */
C.explain=(it,w,day)=>explain(it,w,day).map(([k,v])=>[k,guarded(v,ctxFor(C,day))]);
C.summaryText=day=>{const g=ctxFor(C,day,S.flags.length>0);return summaryText(day).split('\n').map(l=>checkText(l,g).ok?l:'[One line was held back by a safety check.]').join('\n');};
return C;
}
