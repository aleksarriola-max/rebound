/* The Lab: a small agent that looks for product needs in recoveries. It only ever sees counts, never a person.
   Every week it: 1) looks for something people in one group run into more often, 2) writes down what it expects to see,
   3) waits for NEW people and checks, 4) keeps, drops or retires the lead, and 5) corrects how much it
   trusts a first look: faint and strong signals each get their own correction, learned from how past leads turned out.
   The same code reads the invented data here and the real counts in /api/lab. */
export const FRICTIONS = {
  greasy: 'Night balm felt too greasy', white: 'Sunscreen left a white cast', sting: 'Sunscreen stung', shave: 'Shaving hurt or felt risky',
  cover: 'Wanted to cover the redness', hot: 'Skin felt hot at night', steps: 'Too many steps, skipped some', touch: 'Did not want to touch the skin to apply',
};
export const PHASE = ['days 1 to 3', 'days 4 to 7', 'days 8 to 14'];
export const PROC = ['Microneedling', 'Fractional laser', 'Chemical peel'];
export const SKINS = ['I to II', 'III to IV', 'V to VI'];
export const phaseIdx = d => (d <= 3 ? 0 : d <= 7 ? 1 : 2);
export const F = Object.keys(FRICTIONS);
export const segName = s => [s.p >= 0 ? PROC[s.p] : null, s.s >= 0 ? `skin ${SKINS[s.s]}` : null].filter(Boolean).join(', ');
const SEGS = [];
for (let p = -1; p < 3; p++) for (let s = -1; s < 3; s++) if (p >= 0 || s >= 0) SEGS.push({ p, s });
export const idOf = (f, h, g) => `${f}|${h}|${g.p}|${g.s}`;

/* cube.n[w][p][s] = people; cube.k[w][f][h][p][s] = how many of them met that problem in that phase */
export const emptyCube = weeks => ({ weeks, n: Array.from({ length: weeks }, () => PROC.map(() => SKINS.map(() => 0))), k: Array.from({ length: weeks }, () => F.map(() => PHASE.map(() => PROC.map(() => SKINS.map(() => 0))))) });
export function compare(cube, f, h, g, from, to) {
  let a = 0, na = 0, b = 0, nb = 0; const fi = F.indexOf(f);
  for (let w = Math.max(0, from); w <= to; w++) for (let p = 0; p < 3; p++) for (let s = 0; s < 3; s++) {
    const inS = (g.p < 0 || g.p === p) && (g.s < 0 || g.s === s), n = cube.n[w][p][s], k = cube.k[w][fi][h][p][s];
    if (inS) { a += k; na += n; } else { b += k; nb += n; }
  }
  const ra = na ? a / na : 0, rb = nb ? b / nb : 0, q = na + nb ? (a + b) / (na + nb) : 0, se = na && nb ? Math.sqrt(q * (1 - q) * (1 / na + 1 / nb)) : 0;
  return { k: a, n: na, rate: ra, rest: rb, z: se ? (ra - rb) / se : 0 };
}
const OPEN = 3, LOOK = 2.4, KEEP = 2.6, MIN_NEW = 25, GIVE_UP = 60;
/* What one report without a second look would list: every group that stands out today. */
export const standsOut = (cube, w) => { const out = []; for (const f of F) for (let h = 0; h < 3; h++) for (const g of SEGS) { const c = compare(cube, f, h, g, 0, w); if (c.z >= LOOK && c.k >= 5) out.push({ f, h, g, c }); } return out; };

export const START = { faint: [1, 1], strong: [1, 1] }; // [sum of what came true, how many], one imaginary lead that came fully true
export const kindOf = z => (z < 3.6 ? 'faint' : 'strong');
export function runLab(cube, { upTo = cube.weeks - 1, votes = {}, memory = true, past = START } = {}) {
  const leads = [], log = [], trust = { faint: [...past.faint], strong: [...past.strong] }, say = (w, kind, lead, x = {}) => log.push({ w, kind, id: lead.id, ...x });
  const keep = z => (memory ? trust[kindOf(z)][0] / trust[kindOf(z)][1] : 1), weight = f => (votes[f] > 0 ? 1.5 : votes[f] < 0 ? 0.5 : 1);
  const learn = l => { const t = trust[kindOf(l.saw.z)], saw = l.saw.rate - l.saw.rest; t[0] += Math.max(-1, Math.min(2, (l.check.rate - l.check.rest) / saw)); t[1]++; l.off = Math.abs(l.check.rate - l.guess); };
  for (let w = 0; w <= upTo; w++) {
    for (const l of leads) {
      if (l.status === 'checking') {
        const c = (l.check = compare(cube, l.f, l.h, l.g, l.w + 1, w));
        if (c.n >= MIN_NEW && c.z >= KEEP && c.k >= 5) { l.status = 'kept'; l.end = w; learn(l); say(w, 'kept', l); }
        else if (c.n >= GIVE_UP && c.z < 1.6 || w - l.w >= 6) { l.status = 'dropped'; l.end = w; learn(l); say(w, 'dropped', l); }
      } else if (l.status === 'kept') {
        l.check = compare(cube, l.f, l.h, l.g, l.w + 1, w);
        const late = compare(cube, l.f, l.h, l.g, w - 3, w);
        if (w - l.end >= 4 && late.n >= MIN_NEW && late.z < 0.8) { l.status = 'faded'; l.end = w; l.late = late; say(w, 'faded', l); }
      }
    }
    if (w < 1) continue;
    const near = (a, f, h, g) => a.f === f && a.h === h && (a.g.p < 0 || g.p < 0 || a.g.p === g.p) && (a.g.s < 0 || g.s < 0 || a.g.s === g.s);
    const busy = l => l.status === 'checking' || l.status === 'kept' || w - l.end < 3;
    const c = standsOut(cube, w).map(x => ({ ...x, score: x.c.z * weight(x.f) })).sort((a, b) => b.score - a.score);
    for (const x of c) {
      if (leads.filter(l => l.status === 'checking').length >= OPEN) break;
      if (x.score < LOOK || leads.some(l => busy(l) && near(l, x.f, x.h, x.g))) continue;
      const l = { id: idOf(x.f, x.h, x.g) + '@' + w, f: x.f, h: x.h, g: x.g, w, saw: x.c, guess: x.c.rest + (x.c.rate - x.c.rest) * keep(x.c.z), check: { k: 0, n: 0, rate: 0, rest: 0, z: 0 }, status: 'checking', end: null };
      leads.push(l); say(w, 'noticed', l);
    }
  }
  return { leads, log, trust };
}
/* Best first: how many people it touches, times how far above the others it sits. */
export const ranked = r => r.leads.filter(l => l.status === 'kept').sort((a, b) => (b.check.rate - b.check.rest) * b.check.n - (a.check.rate - a.check.rest) * a.check.n);
