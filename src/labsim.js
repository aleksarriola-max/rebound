/* Invented recoveries for the Lab. Needs are hidden here on purpose, so we can check whether the agent finds them:
   it is given the counts and never this list. Volumes and rates are made up and say nothing about any market. */
import { F, PROC, SKINS, PHASE, emptyCube } from './lab.js';
export const WEEKS = 16, PER_WEEK = 110;
export const HIDDEN = [
  { f: 'white', h: 1, g: { p: -1, s: 2 }, rate: 0.36, from: 0, to: 99 },
  { f: 'shave', h: 1, g: { p: 2, s: -1 }, rate: 0.26, from: 0, to: 99 },
  { f: 'greasy', h: 2, g: { p: 0, s: -1 }, rate: 0.24, from: 5, to: 99 },
  { f: 'hot', h: 0, g: { p: 1, s: -1 }, rate: 0.34, from: 0, to: 7 }, // a passing one: a hot season that ends
];
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hit = (h, f, ph, p, s, w) => h.f === f && h.h === ph && (h.g.p < 0 || h.g.p === p) && (h.g.s < 0 || h.g.s === s) && w >= h.from && w <= h.to;
export function simulateLab(seed = 2027, { hidden = HIDDEN, weeks = WEEKS, per = PER_WEEK } = {}) {
  const r = rng(seed), cube = emptyCube(weeks), base = F.map(() => PHASE.map(() => 0.05 + 0.07 * r()));
  /* average comfort-loss by day, for people who met a problem and people who did not */
  const curve = [0, 1].map(() => Array.from({ length: 14 }, () => [0, 0]));
  for (let w = 0; w < weeks; w++) for (let i = 0; i < per; i++) {
    const x = r(), y = r(), p = x < 0.42 ? 0 : x < 0.7 ? 1 : 2, s = y < 0.36 ? 0 : y < 0.72 ? 1 : 2; let met = 0;
    cube.n[w][p][s]++;
    F.forEach((f, fi) => PHASE.forEach((_, h) => { const z = hidden.find(q => hit(q, f, h, p, s, w)); if (r() < (z ? z.rate : base[fi][h])) { cube.k[w][fi][h][p][s]++; met++; } }));
    const g = met > 1 ? 1 : 0, tau = 3.7 + p * 0.45 + (g ? 0.9 : 0) + (r() - 0.5);
    for (let d = 0; d < 14; d++) { const c = curve[g][d]; c[0]++; c[1] += Math.max(0, 0.5 + 6.8 * Math.exp(-d / tau) + (r() - 0.5)); }
  }
  return { cube, curve: curve.map(c => c.map(([n, t]) => t / n)), size: weeks * per, groups: [curve[0][0][0], curve[1][0][0]] };
}
const meets = (a, b) => a < 0 || b < 0 || a === b;
export const isTrue = (l, hidden = HIDDEN) => hidden.find(h => h.f === l.f && h.h === l.h && meets(h.g.p, l.g.p) && meets(h.g.s, l.g.s)) || null;
/* Found, missed and false, against what we hid. */
export function grade(leads, hidden = HIDDEN) {
  const kept = leads.filter(l => l.status === 'kept' || l.status === 'faded'), found = hidden.filter(h => kept.some(l => isTrue(l, [h])));
  return { found: found.length, of: hidden.length, wrong: kept.filter(l => !isTrue(l, hidden)).length };
}
export { PROC, SKINS };
