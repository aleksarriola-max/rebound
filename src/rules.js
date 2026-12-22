/* Rule registry: every decision REBOUND makes, with where it comes from, when, and how sure we are.
   Inspired by Perfume Passport (every fact has a source and a date). Demo rules say so. */

export const STATUS_LABEL = {
  'clinician-confirmed': 'Clinician-confirmed',
  demo: 'Demo rule, awaiting dermatology review',
};
const PROC_DATE = '2026-12-02';
const RULESET = { source: 'REBOUND demo rule set v1', date: '2026-12-16' };
const CLINIC = { source: 'Your clinician instructions, confirmed by you', date: PROC_DATE };

/* Rule = { id, label, day, decides: 'allow'|'pause'|'ask'|'call', source, date, status } */
export function rulesFor(c) {
  const out = [], seen = new Set();
  const add = (id, label, day, src, ask) => {
    if (seen.has(id)) return;
    seen.add(id);
    const clin = src === 'c' || src === 'clinician';
    out.push({ id, label, day: ask ? null : day, decides: ask ? 'ask' : day > 0 ? 'pause' : 'allow', ...(clin ? CLINIC : RULESET), status: clin ? 'clinician-confirmed' : 'demo' });
  };
  for (const p of c.SHELF) add(p.id, p.cls.split(' (')[0], p.from, p.src, p.ask);
  for (const w of c.WI) add(w.id, w.label.replace(/^Restart /, ''), w.min, w.src, w.ask);
  out.push({ id: 'flags', label: 'Fever, spreading warmth, pus-like discharge or pain that gets worse', day: 0, decides: 'call', ...RULESET, status: 'demo' });
  return out;
}
export const ruleOf = (c, id) => rulesFor(c).find(r => r.id === id);
