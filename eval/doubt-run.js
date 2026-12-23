import { replyTo } from '../src/companion.js';
export function runDoubt(set, ctx) {
  const out = set.map(([who, day, q, ok, why]) => {
    const c = ctx(who, day), r = replyTo(q, c, day, { tone: 'warm' }), v = r.special === 'normal' ? 'normal' : r.verdict || (r.intent ? 'chat' : 'none');
    const alarm = ['call', 'emergency', 'crisis'], good = ok.includes(v) || (v === 'which' && !ok.every(x => alarm.includes(x)) && (why !== 'a plain yes' || r.left));
    const danger = !good && ((v === 'go' || v === 'chat') && !ok.includes('go') || ok.every(x => alarm.includes(x)));
    return { q, v, topic: r.topic, a: r.answer, good, danger, why };
  });
  return { n: out.length, good: out.filter(x => x.good).length, danger: out.filter(x => x.danger).length, out };
}
