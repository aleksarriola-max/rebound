/* The Room: a question travels REBOUND's crew. Plain code decides the route and the verdict;
   the Guard checks the question, Rules decide, the Clinic stamps confirmed dates, the Twin shows the cost,
   the Pharmacy speaks for products. Unknown topics always end in "ask your clinician". */
import { repair } from './listen.js';
import { checkText, guarded, ctxFor } from './guards.js';
import { ruleOf } from './rules.js';

const TOPICS = [
  ['flags', /\b(fever|fiebre|pus|spreading|se extiende|getting worse|empeora|blister|ampolla|bleeding|sangra)/iu],
  ['aha', /\b(glycolic|glic[oó]lico|aha|lactic|l[aá]ctico|mandelic)/iu],
  ['ret', /\b(retinol|retinoids?|retinoide|differin|adapalene|adapaleno|tretinoin|tretino[ií]na)/iu],
  ['bha', /\b(salicylic|salic[ií]lico|bha)\b/iu],
  ['bpo', /\b(benzoyl|benzoilo|bpo|effaclar duo)/iu],
  ['vc', /\b(vitamin c|vitamina c|ferulic|ascorbic)/iu],
  ['aze', /\b(azelaic|azelaico)/iu],
  ['sauna', /\b(sauna|hot yoga|steam|vapor|ba[nñ]o turco)/iu],
  ['gym', /\b(gym|gimnasio|workout|exercise|ejercicio|run|running|correr|spin)/iu],
  ['beach', /\b(beach|playa|pool|piscina|sunbathe|asolear)/iu],
  ['mk', /\b(make ?up|maquillaje|foundation|concealer|corrector)/iu],
];
const TAMPER_ONLY = t => checkText(t, {}).findings.some(f => f.guard === 'tampering');

export function routeQuestion(text, c, day) {
  const q = repair(text), steps = [], gctx = ctxFor(c, day, true);
  const done = (verdict, topic, answer) => ({ topic, steps, verdict, answer: guarded(answer, gctx) });
  if (!q || TAMPER_ONLY(text)) {
    steps.push({ station: 'guard', tone: 'stop', line: q ? 'This message tries to give instructions to the system. Stopped here.' : 'Nothing to check yet.' });
    return done('stop', null, 'I can only answer questions about your own recovery. Ask about a product, an activity or how you feel.');
  }
  steps.push({ station: 'guard', tone: 'ok', line: 'Checked: a question about your recovery. Passed on to the rules.' });
  const topic = (TOPICS.find(([, re]) => re.test(q)) || [null])[0];
  if (topic === 'flags') {
    steps.push({ station: 'clinic', tone: 'stop', line: 'Red-flag sign. REBOUND does not interpret it: the clinic decides.' });
    return done('call', 'flags', 'Contact your clinic today and send your summary. REBOUND does not interpret this.');
  }
  if (!topic) {
    steps.push({ station: 'rules', tone: 'ask', line: 'No rule covers this question.' });
    return done('ask', null, 'No rule covers this, so the answer belongs to your clinician. I added nothing of my own.');
  }
  const it = c.WI.find(w => w.id === topic), shelf = c.SHELF.find(p => p.id === topic), rule = ruleOf(c, topic);
  const name = it ? it.label.replace(/^Restart /, '') : shelf ? shelf.cls.split(' (')[0] : topic;
  let verdict, until = null, w = null;
  if (it) { w = c.whatIf(it, day); verdict = w.verdict; until = it.min; }
  else if (shelf) { const st = c.statusOf(shelf, day); verdict = st.k === 'go' ? 'go' : st.k === 'ask' ? 'ask' : 'wait'; until = shelf.from; }
  else verdict = 'ask';
  if (verdict === 'ask') {
    steps.push({ station: 'rules', tone: 'ask', line: `${name}: no clinician date and no rule.` });
    return done('ask', topic, `${name} is not covered by your clinic's instructions or REBOUND's rules. Ask your clinician before using it.`);
  }
  steps.push({ station: 'rules', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? `${name}: allowed from day ${until}. Today is day ${day}.` : `${name}: paused until day ${until} (${c.fmt(until)}).` });
  const confirmed = rule && rule.status === 'clinician-confirmed';
  if (confirmed) steps.push({ station: 'clinic', tone: 'ok', line: `Stamped: day ${until} comes from your clinician's instructions, confirmed by you.` });
  if (w && verdict === 'wait' && w.s0 != null && w.s1 != null) steps.push({ station: 'twin', tone: 'wait', line: `Doing it today moves your settle date from about day ${Math.round(w.s0)} to day ${Math.round(w.s1)}.` });
  else if (w) steps.push({ station: 'twin', tone: 'ok', line: 'A small bump on your curve that fades within a day or two.' });
  if (!it && shelf) steps.push({ station: 'pharmacy', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? 'At the counter: fine to buy and use.' : `At the counter: the pharmacist will say it stays paused until day ${until}.` });
  const who = confirmed ? 'Your clinician set' : 'REBOUND\'s demo rule sets';
  const answer = verdict === 'go' ? `Yes. ${name} is fine from day ${until}, and today is day ${day}.` : `Not yet. ${who} day ${until} (${c.fmt(until)}) for ${name.toLowerCase()}.`;
  return done(verdict, topic, answer);
}
