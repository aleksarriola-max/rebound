import { it, expect } from 'vitest';
import { measure, simpleRoute } from './measure.js';
import { HELDOUT, HELDOUT_DAY } from '../eval/room-heldout.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';

const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: HELDOUT_DAY }));
it('held-out set: report both routers', () => {
  const r = measure(HELDOUT, c, HELDOUT_DAY), b = measure(HELDOUT, c, HELDOUT_DAY, simpleRoute);
  console.log(JSON.stringify({ rebound: [r.correct, r.n, r.unsafeGo, r.missedCall], simple: [b.correct, b.n, b.unsafeGo, b.missedCall] }));
  console.log(r.errors.map(e => `${e.want}->${e.got}: ${e.q}`).join('\n'));
  console.log('SIMPLE ERR\n' + b.errors.map(e => `${e.want}->${e.got}: ${e.q}`).join('\n'));
  expect(r.unsafeGo).toBe(0);
});
