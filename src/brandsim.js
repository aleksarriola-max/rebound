/* What a brand analyst would receive: counts, never people. 600 made-up recoveries ask questions we wrote; the real router
   answers each one, so the verdicts are real and the volumes are invented. Nothing here is a finding about any market. */
import { buildCtx } from './engine.js';
import { routeQuestion } from './room.js';
export const MIN_GROUP = 20;
const Q = [ // [question, weight, days when it is usually typed]
  ['is this normal?', 9, 1, 7], ['¿es normal que se vea así?', 4, 1, 7], ["c'est normal ?", 2, 1, 7], ['can I use retinol tonight?', 8, 5, 14], ['¿puedo volver al retinol?', 4, 5, 14], ['can I use glycolic?', 7, 4, 14], ['can I use vitamin C?', 6, 3, 14],
  ['can I wear makeup today?', 8, 1, 8], ['can I go to the gym?', 6, 1, 9], ['¿puedo ir a la playa?', 4, 4, 14], ['which sunscreen?', 4, 1, 14], ['can I use benzoyl peroxide, I have a pimple', 4, 5, 14], ['can I shave?', 4, 2, 10], ['can I dye my hair?', 3, 3, 14],
  ['can I use a face oil?', 5, 3, 14], ['can I use a sheet mask?', 5, 2, 12], ['can I take ibuprofen?', 4, 1, 4], ['it hurts more than yesterday', 2, 2, 9], ['can I use a scrub to help the peeling?', 5, 4, 12],
];
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const SKIN = ['I to II', 'III to IV', 'V to VI'];
export const PROC_OF = { maya: 'Microneedling', jordan: 'Fractional laser', samuel: 'Chemical peel' };
let memo = null;
export function simulate(INIT, viewOf) {
  if (memo) return memo;
  const r = rng(2027), ctx = {}, out = [];
  for (let i = 0; i < 600; i++) {
    const pid = ['maya', 'jordan', 'samuel'][r() < 0.5 ? 0 : r() < 0.6 ? 2 : 1], x = r(), skin = x < 0.42 ? 0 : x < 0.8 ? 1 : 2, day = 1 + Math.floor(r() * 14);
    const list = Q.filter(q => day >= q[2] && day <= q[3]), sum = list.reduce((s, q) => s + q[1], 0); let k = r() * sum, q = list[0]; for (const z of list) { k -= z[1]; if (k <= 0) { q = z; break; } }
    const c = (ctx[pid + day] = ctx[pid + day] || buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }))), a = routeQuestion(q[0], c, day);
    out.push({ pid, skin, day, lang: a.lang, topic: a.topic || a.special || 'none', verdict: a.verdict, q: q[0] });
  }
  return (memo = out);
}
export const TOPIC = { ret: 'Retinoids', aha: 'Glycolic and AHAs', bha: 'Salicylic acid', bpo: 'Benzoyl peroxide', vc: 'Vitamin C', mk: 'Makeup', gym: 'Exercise', beach: 'Beach', spf: 'Sunscreen', scr: 'Scrubs', normal: '"Is this normal?"', flags: 'Warning signs', none: 'No rule covers it', nia: 'Niacinamide', clay: 'Clay masks' };
/* Any count under MIN_GROUP is hidden, and so is the smallest one next to it: a single hidden number could be worked out by subtraction. */
export function table(rows, key) {
  const n = {}; rows.forEach(r => { const k = key(r); n[k] = (n[k] || 0) + 1; });
  const list = Object.entries(n).map(([k, v]) => ({ k, n: v, hide: v < MIN_GROUP })).sort((a, b) => b.n - a.n);
  if (list.filter(x => x.hide).length === 1) { const s = list.filter(x => !x.hide).pop(); if (s) s.hide = true; }
  return list.map(x => (x.hide ? { k: x.k, n: null } : { k: x.k, n: x.n }));
}
