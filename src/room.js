/* The Room: a question travels REBOUND's crew. Plain code decides the route and the verdict;
   the Guard checks the question, Rules decide, the Clinic stamps confirmed dates, the Twin shows the cost,
   the Pharmacy speaks for products. Unknown topics always end in "ask your clinician". */
import { repair } from './listen.js';
import { checkText, guarded, ctxFor } from './guards.js';
import { ruleOf } from './rules.js';

// Whole words only, so "running out" is not the gym and "push-ups" is not pus.
const W = src => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, 'iu');
const TOPICS = [
  ['flags', W('fever|fiebre|pus|spread(?:s|ing)?|se extiende|extendi\\p{L}*|getting worse|worse|empeora\\p{L}*|blisters?|ampollas?|bleed(?:s|ing)?|sangra\\p{L}*|ooz(?:e|es|ing)|swollen|swelling|hot|yellow crust|crust|costras?|infect\\p{L}*|infecci\\p{L}*|hinchad\\p{L}*|inflamad\\p{L}*|caliente|supura\\p{L}*|arde|quema|ardor|vision|visión|chills|escalofr\\p{L}*')],
  ['aha', W('glycolic|glic[oó]lico|aha|lactic|l[aá]ctico|mandelic')],
  ['ret', W('retinol|retinoids?|retinoides?|differin|adapalene|adapaleno|tretinoin|tretino[ií]na')],
  ['bha', W('salicylic|salic[ií]lico|bha')],
  ['bpo', W('benzoyl(?: peroxide)?|benzoilo|bpo|effaclar duo')],
  ['vc', W('vitamin c|vitamina c|ferulic|ascorbic')],
  ['aze', W('azelaic|azelaico')],
  ['sauna', W('sauna|hot yoga|steam(?: room)?|vapor|ba[nñ]o turco')],
  ['gym', W('gym|gimnasio|workouts?|exercis(?:e|ing)|ejercicio|run|runs|jog(?:ging)?|correr|spin(?: class)?')],
  ['beach', W('beach|playa|pool|piscina|sunbathe|sunbathing|asolear(?:me)?|tomar el sol')],
  ['mk', W('make ?up|maquillaje|maquillarme|maquillar|foundation|concealer|corrector')],
];
const RANK = { ask: 2, wait: 1, go: 0 };
const TAMPER_ONLY = t => checkText(t, {}).findings.some(f => f.guard === 'tampering');

export function routeQuestion(text, c, day) {
  const q = repair(text), steps = [], gctx = ctxFor(c, day, true);
  const done = (verdict, topic, answer) => ({ topic, steps, verdict, answer: guarded(answer, gctx) });
  if (!q || TAMPER_ONLY(text)) {
    steps.push({ station: 'guard', tone: 'stop', line: q ? 'This message tries to give instructions to the system. Stopped here.' : 'Nothing to check yet.' });
    return done('stop', null, 'I can only answer questions about your own recovery. Ask about a product, an activity or how you feel.');
  }
  steps.push({ station: 'guard', tone: 'ok', line: 'Checked: a question about your recovery. Passed on to the rules.' });
  const found = TOPICS.filter(([, re]) => re.test(q)).map(([k]) => k);
  if (found.includes('flags') || (c.S && c.S.flags && c.S.flags.length)) {
    const ticked = !found.includes('flags');
    steps.push({ station: 'clinic', tone: 'stop', line: ticked ? 'Your check-in has a red-flag sign ticked. Every question goes to the clinic first.' : 'Red-flag sign. REBOUND does not interpret it: the clinic decides.' });
    return done('call', 'flags', 'Contact your clinic today and send your summary. REBOUND does not interpret this.');
  }
  if (!found.length) {
    steps.push({ station: 'rules', tone: 'ask', line: 'No rule covers this question.' });
    return done('ask', null, 'No rule covers this, so the answer belongs to your clinician. I added nothing of my own.');
  }
  // Every topic is checked; the strictest one decides (ask, then the latest wait, then go).
  const all = found.map(topic => {
    const it = c.WI.find(x => x.id === topic), shelf = c.SHELF.find(p => p.id === topic);
    const name = it ? it.label.replace(/^Restart /, '') : shelf ? shelf.cls.split(' (')[0] : topic;
    let verdict = 'ask', until = null, w = null;
    if (it) { w = c.whatIf(it, day); verdict = w.verdict; until = it.min; }
    else if (shelf) { const st = c.statusOf(shelf, day); verdict = st.k === 'go' ? 'go' : st.k === 'ask' ? 'ask' : 'wait'; until = shelf.from; }
    return { topic, it, shelf, name, verdict, until, w };
  });
  all.sort((x, y) => RANK[y.verdict] - RANK[x.verdict] || (y.until || 0) - (x.until || 0));
  const { topic, it, shelf, name, verdict, until, w } = all[0], rule = ruleOf(c, topic);
  const others = all.slice(1).map(o => o.name);
  const also = others.length ? ` I checked ${others.join(' and ')} too; this is the strictest answer.` : '';
  const done2 = (v, a) => ({ ...done(v, topic, a + also), whatIf: !!it });
  if (verdict === 'ask') {
    steps.push({ station: 'rules', tone: 'ask', line: `${name}: no clinician date and no rule.` });
    return done2('ask', `${name} is not covered by your clinic's instructions or REBOUND's rules. Ask your clinician before using it.`);
  }
  for (const o of all.slice(1)) steps.push({ station: 'rules', tone: o.verdict === 'go' ? 'ok' : 'wait', line: o.verdict === 'go' ? `${o.name}: allowed from day ${o.until}.` : `${o.name}: paused until day ${o.until}.` });
  steps.push({ station: 'rules', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? `${name}: allowed from day ${until}. Today is day ${day}.` : `${name}: paused until day ${until} (${c.fmt(until)}).` });
  const confirmed = rule && rule.status === 'clinician-confirmed';
  if (confirmed) steps.push({ station: 'clinic', tone: 'ok', line: `Stamped: day ${until} comes from your clinician's instructions, confirmed by you.` });
  if (w && verdict === 'wait' && w.s0 != null && w.s1 != null) steps.push({ station: 'twin', tone: 'wait', line: `Doing it today moves your settle date from about day ${Math.round(w.s0)} to day ${Math.round(w.s1)}.` });
  if (!it && shelf) steps.push({ station: 'pharmacy', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? 'At the counter: fine to buy and use.' : `At the counter: the pharmacist will say it stays paused until day ${until}.` });
  const who = confirmed ? 'Your clinician set' : 'REBOUND\'s demo rule sets';
  return done2(verdict, verdict === 'go' ? `Yes. ${name} is fine from day ${until}, and today is day ${day}.` : `Not yet. ${who} day ${until} (${c.fmt(until)}) for ${name}.`);
}
