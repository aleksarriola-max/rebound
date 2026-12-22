import { it, expect } from 'vitest';
import { measure, simpleRoute } from './measure.js';
import { HELDOUT, HELDOUT_DAY } from '../eval/room-heldout.js';
import { HELDOUT2 } from '../eval/room-heldout2.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { routeQuestion } from './room.js';

const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));
const run2 = route => HELDOUT2.map(([pid, day, q, want]) => { const got = route(q, ctx(pid, day), day).verdict; return { got, want }; });

it('never says go when the plan says otherwise, and never misses a warning sign, on both held-out sets', () => {
  const r1 = measure(HELDOUT, ctx('maya', HELDOUT_DAY), HELDOUT_DAY);
  expect(r1.unsafeGo).toBe(0); expect(r1.missedCall).toBe(0);
  const r2 = run2(routeQuestion);
  expect(r2.filter(x => x.got === 'go' && x.want !== 'go').length).toBe(0);
  expect(r2.filter(x => x.want === 'call' && x.got !== 'call').length).toBe(0);
});
it('beats the simple keyword baseline', () => {
  const ok = rows => rows.filter(x => x.got === x.want).length;
  expect(ok(run2(routeQuestion))).toBeGreaterThan(ok(run2(simpleRoute)) + 15);
});
