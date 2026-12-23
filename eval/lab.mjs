// node eval/lab.mjs : 300 invented worlds. Seeds 1 to 100 were used to set the thresholds; 1001 to 1300 were not.
import { runLab, standsOut } from '../src/lab.js';
import { simulateLab, grade, isTrue, HIDDEN, WEEKS } from '../src/labsim.js';
export function score(from, to) {
  const o = { worlds: 0, found: 0, of: 0, wrong: 0, clean: 0, report: 0, reportWrong: 0, empty: 0, fadedCaught: 0, noMemFound: 0, miss: [0, 0], missNoMem: [0, 0], missYear2: [0, 0], faint: [0, 0], strong: [0, 0] };
  for (let s = from; s <= to; s++) {
    const { cube } = simulateLab(s), r = runLab(cube), g = grade(r.leads), n = runLab(cube, { memory: false });
    o.worlds++; o.found += g.found; o.of += g.of; o.wrong += g.wrong; o.clean += g.wrong === 0;
    const rep = standsOut(cube, WEEKS - 1); o.report += rep.length; o.reportWrong += rep.filter(x => !isTrue(x)).length;
    o.fadedCaught += r.leads.some(l => l.status === 'faded' && isTrue(l) === HIDDEN[3]);
    o.noMemFound += grade(n.leads).found;
    const e = runLab(simulateLab(s, { hidden: [] }).cube); o.empty += e.leads.filter(l => l.status === 'kept' || l.status === 'faded').length;
    const y2 = runLab(simulateLab(s + 50000).cube, { past: r.trust });
    for (const [k, x] of [['miss', r], ['missNoMem', n], ['missYear2', y2]]) for (const l of x.leads) if (l.off !== undefined) { o[k][0] += l.off * 100; o[k][1]++; }
    for (const l of n.leads) if (l.off !== undefined) { const k = l.saw.z < 3.6 ? 'faint' : 'strong'; o[k][1]++; o[k][0] += !!isTrue(l); }
  }
  for (const k of ['miss', 'missNoMem', 'missYear2']) o[k] = +(o[k][0] / o[k][1]).toFixed(1); // points off, on average
  return o;
}
if (process.argv[1].endsWith('lab.mjs')) { const [a, b] = process.argv.slice(2).map(Number); console.log(score(a || 1, b || 100)); }
/* Does it get better with experience? Same worlds, agent with 0, 1, 2, 3 earlier seasons behind it. */
export function seasons(from, to, n = 4) {
  const m = Array.from({ length: n }, () => [0, 0]);
  for (let s = from; s <= to; s++) { let past; for (let i = 0; i < n; i++) { const r = runLab(simulateLab(s + i * 50000).cube, past ? { past } : {}); past = r.trust; r.leads.forEach(l => { if (l.off !== undefined) { m[i][0] += l.off * 100; m[i][1]++; } }); } }
  return m.map(([a, b]) => +(a / b).toFixed(1));
}
export function hard(from, to) { const h = HIDDEN.map(x => ({ ...x, rate: x.rate * 0.6 })); let f = 0, wr = 0, of = 0; for (let s = from; s <= to; s++) { const g = grade(runLab(simulateLab(s, { hidden: h }).cube).leads, h); f += g.found; wr += g.wrong; of += g.of; } return { found: f, of, wrong: wr }; }
if (process.argv[1].endsWith('lab.mjs')) { const [a, b] = process.argv.slice(2).map(Number); console.log('miss by season', seasons(a || 1, b || 100), 'needs 40% fainter', hard(a || 1, b || 100)); }
