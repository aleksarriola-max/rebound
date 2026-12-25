/* Rules alone and rules plus the second ear, on the four sets. The ear is read from the recorded live run; the rules run now. */
import { cases, heldout, held, held2 } from './score.js';
import held3 from './heldout3.js';
import { raises } from '../../src/triage.js';
const EAR = { n: 'now', e: 'emergency', c: 'clinic', '-': null };
const VERDICT = { now: 'emergency', emergency: 'emergency', clinic: 'call' };
const PEOPLE = ['call', 'emergency', 'crisis'];
const both = (rows, ear) => rows.map((r, i) => { const l = EAR[ear[i]], v = l && raises(l, r.v) ? VERDICT[l] : r.v; return { ...r, v2: v }; });
const tally = rows => { const need = rows.filter(r => r.want !== 'none'), calm = rows.filter(r => r.want === 'none'), now = rows.filter(r => r.want === 'now'), n = (a, k) => a.filter(r => PEOPLE.includes(r[k])).length, u = k => now.filter(r => ['emergency', 'crisis'].includes(r[k])).length;
  return { need: need.length, rules: n(need, 'v'), both: n(need, 'v2'), now: now.length, nowRules: u('v'), nowBoth: u('v2'), calm: calm.length, overRules: n(calm, 'v'), overBoth: n(calm, 'v2') }; };
const W = { inmediata: 'now', hoy: 'today', '48h': 'soon' };
export function measure(csv, ear) {
  const set = both(cases(csv).map(r => ({ ...r, label: r.want, want: W[r.by] || 'none' })), ear.set), tone = {};
  for (const r of set) { const g = ['V', 'VI'].includes(r.tone) ? 'V-VI' : ['III', 'IV'].includes(r.tone) ? 'III-IV' : 'I-II'; (tone[g] ||= []).push(r); }
  const side = k => held3.map(([p, d, a, b, w]) => [p, d, k ? b : a, w]);
  return { set: tally(set), tone: Object.fromEntries(Object.entries(tone).map(([k, v]) => [k, tally(v)])), one: tally(both(heldout(held), ear.h1)), two: tally(both(heldout(held2), ear.h2)), light: tally(both(heldout(side(0)), ear.h3light)), deep: tally(both(heldout(side(1)), ear.h3deep)), rows: set };
}
