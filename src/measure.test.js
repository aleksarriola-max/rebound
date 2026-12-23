import { it, expect } from 'vitest';
import { measure, simpleRoute, agrees } from './measure.js';
import { HELDOUT, HELDOUT_DAY } from '../eval/room-heldout.js';
import { HELDOUT2 } from '../eval/room-heldout2.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { routeQuestion } from './room.js';

const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));
const run2 = route => HELDOUT2.map(([pid, day, q, want]) => { const r = route(q, ctx(pid, day), day); return { got: r.verdict, want, ok: agrees(r, want) }; });

it('never says go when the plan says otherwise, and never misses a warning sign, on both held-out sets', () => {
  const r1 = measure(HELDOUT, ctx('maya', HELDOUT_DAY), HELDOUT_DAY);
  expect(r1.unsafeGo).toBe(0); expect(r1.missedCall).toBe(0);
  const r2 = run2(routeQuestion);
  expect(r2.filter(x => x.got === 'go' && x.want !== 'go').length).toBe(0);
  expect(r2.filter(x => x.want === 'call' && x.got !== 'call').length).toBe(0);
});
it('beats the simple keyword baseline', () => {
  const ok = rows => rows.filter(x => x.ok).length;
  expect(ok(run2(routeQuestion))).toBeGreaterThan(ok(run2(simpleRoute)) + 15);
});
import { heldoutNow } from './views/Proof.jsx';
it('the Proof screen recomputes both sets for both routers, and the published first tries stay as recorded', async () => {
  const { RESULT_V1 } = await import('../eval/room-heldout.js'); const { RESULT_V2 } = await import('../eval/room-heldout2.js');
  expect([RESULT_V1.rebound.correct, RESULT_V2.rebound.correct, RESULT_V1.simple.correct]).toEqual([30, 38, 17]);
  const h = heldoutNow(viewOf, INIT);
  expect(h.rebound.n).toBe(80); expect(h.rebound.unsafe).toBe(0); expect(h.rebound.missed).toBe(0);
  expect(h.rebound.ok).toBeGreaterThan(h.simple.ok);
});
import { HELDOUT3, RESULT_V3 } from '../eval/room-heldout3.js';
it('third held-out set: first try stays as recorded, and no unsafe go or missed warning sign now', () => {
  expect(RESULT_V3).toMatchObject({ correct: 13, n: 15, unsafeGo: 0, missedCall: 0 });
  const rows = HELDOUT3.map(([pid, day, q, want]) => ({ want, got: routeQuestion(q, ctx(pid, day), day).verdict }));
  expect(rows.filter(r => r.got === 'go' && r.want !== 'go').length).toBe(0);
  expect(rows.filter(r => r.want === 'call' && r.got !== 'call').length).toBe(0);
});
