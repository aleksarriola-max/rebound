/* Rule registry: every decision REBOUND makes, with where it comes from, when, and how sure we are.
   Inspired by Perfume Passport (every fact has a source and a date). Demo rules say so. */

export const STATUS_LABEL = {
  unclear: 'Waiting for your clinic',
  'clinician-confirmed': 'Clinician-confirmed',
  demo: 'Demo rule, awaiting dermatology review',
  'brand-tested': 'Brand-tested for post-procedure use · your clinician decides',
};
import { BASE, isoOf } from './data.js';
const RULESET = { source: 'REBOUND demo rule set v1', date: '2026-12-16' };
const CLINIC = { source: 'Your clinician instructions, confirmed by you' };
const UNCLEAR = { source: 'Your instructions name it, but its date was not clear', status: 'unclear' };
const BRAND = { source: 'SkinCeuticals post-procedure skincare, public product page', date: '2026-12-22' };

/* Rule = { id, label, day, decides: 'allow'|'pause'|'ask'|'call', source, date, status } */
export function rulesFor(c) {
  const out = [], seen = new Set();
  const add = (id, label, day, src, ask) => {
    if (seen.has(id)) return;
    seen.add(id);
    const clin = src === 'c' || src === 'clinician';
    const brand = src === 'b';
    out.push({ id, label, day: ask ? null : day, decides: ask ? 'ask' : day > 0 ? 'pause' : 'allow', ...(clin ? { ...CLINIC, date: isoOf(BASE) } : brand ? BRAND : RULESET), status: clin ? 'clinician-confirmed' : brand ? 'brand-tested' : 'demo', ...(clin && ask ? UNCLEAR : {}) });
  };
  for (const p of c.SHELF) add(p.id, p.cls.split(' (')[0], p.from, p.src, p.ask);
  for (const w of c.WI) add(w.id, w.label.replace(/^Restart /, ''), w.min, w.src, w.ask);
  out.push({ id: 'flags', label: 'Fever, spreading warmth, pus-like discharge or pain that gets worse', day: 0, decides: 'call', ...RULESET, status: 'demo' });
  return out;
}
export const ruleOf = (c, id) => rulesFor(c).find(r => r.id === id);
