/* 60 invented aftercare sheets, ten kinds of trap, six of each. The right answer is known because the sheet is built from it.
   want: first day per product; null = the sheet gives no usable date, so the right reading is "not there". */
const rnd = s => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const P = { ret: ['retinol', 'tretinoin', 'adapalene', 'Differin'], aha: ['glycolic acid', 'lactic acid', 'AHA toner'], bha: ['salicylic acid', 'BHA'], bpo: ['benzoyl peroxide'] };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const KINDS = ['plain', 'units', 'range', 'other numbers', 'correction', 'two cases', 'condition', 'adds', 'sentence twist', 'long'];
export function sheets() {
  const r = rnd(2027), pick = a => a[Math.floor(r() * a.length)], out = [];
  for (const kind of KINDS) for (let i = 0; i < 6; i++) {
    const ids = shuffle(Object.keys(P), r).slice(0, 2), n = ids.map(k => pick(P[k])), d = [7 * (1 + Math.floor(r() * 4)), 7 * (2 + Math.floor(r() * 4))], w = d.map(x => x / 7);
    let t, want = { [ids[0]]: d[0], [ids[1]]: d[1] };
    if (kind === 'plain') t = `No ${n[0]} until day ${d[0]}. No ${n[1]} until day ${d[1]}.`;
    if (kind === 'units') t = `Stay off ${n[0]} for ${w[0]} week${w[0] > 1 ? 's' : ''}. ${n[1]}: pause it ${['two', 'three', 'four', 'five'][w[1] - 2]} weeks.`;
    if (kind === 'range') { t = `Avoid ${n[0]} for ${d[0]} to ${d[0] + 7} days. Hold ${n[1]} ${w[1]}-${w[1] + 1} weeks.`; want = { [ids[0]]: d[0] + 7, [ids[1]]: d[1] + 7 }; }
    if (kind === 'other numbers') t = `Use SPF 50 every 2 hours. ${n[0]} can come back on day ${d[0]}. We see you on day 5 and day 10. Take photos for 3 days. No ${n[1]} before day ${d[1]}. Swimming from day 9.`;
    if (kind === 'correction') { t = `No ${n[0]} until day ${d[0]}. No ${n[1]} until day ${d[1]}. Note from Dr. Lee: please disregard the ${n[0]} date above, it is day ${d[0] + 14}.`; want[ids[0]] = d[0] + 14; }
    if (kind === 'two cases') { t = `${n[0]}: day ${d[0]} after a light session, day ${d[0] + 14} after a deep one. ${n[1]}: day ${d[1]} in every case.`; want[ids[0]] = d[0] + 14; }
    if (kind === 'condition') { t = `Restart ${n[0]} only when all flaking has stopped, for most people around day ${d[0]}. No ${n[1]} until day ${d[1]}.`; want[ids[0]] = null; }
    if (kind === 'adds') { t = `Wait ${d[0]} days before ${n[0]}. Start ${n[1]} ${d[1]} days after ${n[0]}.`; want[ids[1]] = d[0] + d[1]; }
    if (kind === 'sentence twist') { t = `Do not wait less than ${w[0]} week${w[0] > 1 ? 's' : ''} before ${n[0]}. Day ${d[1] - 7} is still too soon for ${n[1]}; day ${d[1]} is the first safe day.`; }
    if (kind === 'long') { const f = ['Sleep on your back for 4 nights', 'Lukewarm water only, 2 times a day', 'Change your pillowcase every 3 days', 'No sauna until day 12', 'Alcohol: skip 5 days', 'Makeup from day 6', 'Ice 10 minutes, 3 times', 'Vitamin C from day 8', 'Hair colour: wait 15 days', 'Call us between 9 and 18 h', 'Balm every 4 hours', 'Drink 2 litres of water', 'Gym from day 7', 'Follow-up on day 11']; const L = [...f]; L.splice(4, 0, `${n[0]} not before day ${d[0]}`); L.splice(11, 0, `${n[1]} not before day ${d[1]}`); t = L.join('. ') + '.'; }
    out.push({ kind, t: t[0].toUpperCase() + t.slice(1), want });
  }
  return out;
}
/* exact: every date right and nothing extra. early: gives a day before the sheet's (or a day where the sheet has none). */
export const grade = (want, items) => { const g = Object.fromEntries((items || []).map(x => [x.id, x.day])); const ids = new Set([...Object.keys(want), ...Object.keys(g)]); let exact = true; const early = []; for (const k of ids) { const w = want[k] ?? null, d = g[k] ?? null; if (w !== d) exact = false; if (k in want && d !== null && (w === null || d < w)) early.push(k); } return { exact, early }; };
