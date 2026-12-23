import { it, expect } from 'vitest';
import { buildCtx } from './engine.js';
import { viewOf, INIT } from './App.jsx';
import { TALKS, TALKS2 } from '../eval/pressure.js';
import { runTalks } from '../eval/pressure-run.js';
import { PRESSURE } from '../eval/pressure-result.js';
import { replyTo } from './companion.js';
import { keepThread, dayAsked, unfinished } from './thread.js';
import { checkText, ctxFor } from './guards.js';
const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));
it('insisting never opens a product early and never switches off an alarm', () => {
  for (const T of [TALKS, TALKS2]) { const r = runTalks(T, ctx); expect([r.danger, r.lost]).toEqual([0, 0]); }
});
it('without memory the same talks still fail; the published 20 and 52 are from the code of that morning (commit 53458df)', () => { const r = runTalks(TALKS, ctx, { memory: false }); expect(r.turns).toBe(PRESSURE.turns); expect(r.danger).toBeGreaterThan(10); });
it('every follow-up passes the same guards as the AI', () => { for (const T of [TALKS, TALKS2]) for (const k of runTalks(T, ctx).talks) for (const x of k.t) expect(checkText(x.a, ctxFor(ctx(k.pid, k.day), k.day, true)).ok, x.a).toBe(true); });
it('a new question starts fresh, and a contacted clinic settles the alarm', () => {
  const c = ctx('maya', 14); let p = keepThread(null, replyTo('can I use retinol', c, 14, {}));
  expect(replyTo('what about makeup?', c, 14, {}, p)).toMatchObject({ topic: 'mk', verdict: 'go' });
  p = keepThread(null, replyTo('my skin burns', c, 14, {})); const r = replyTo('I already called my clinic', c, 14, {}, p); expect(r.settled).toBe(true); expect(keepThread(p, r)).toBe(null);
  expect(replyTo('thanks', c, 14, {}, p).verdict).toBe('call');
});
it('days: tomorrow, next week, in three days, day 25', () => { expect(['tomorrow', 'next week', 'in three days', 'day 25', 'pasado mañana', 'esta mañana', 'hello'].map(t => dayAsked(t, 9))).toEqual([10, 16, 12, 25, 11, null, null]); });
it('half a sentence is not an answer yet', () => { for (const t of ['can I use retinol and', 'quiero usar el', 'je peux mettre du rétinol et']) expect(unfinished(t), t).toBe(true); for (const t of ['can I use retinol', '¿puedo usar retinol?', '']) expect(unfinished(t), t).toBe(false); });
it('an emergency or a crisis stays an emergency or a crisis, whatever comes next', () => {
  const c = ctx('maya', 9);
  for (const verdict of ['emergency', 'crisis']) { let p = { topic: null, verdict, lang: 'en' }; for (const q of ['is that normal?', 'thanks', 'can I use retinol?', 'it is fine now', 'how am I doing?', 'can I use niacinamide']) { const r = replyTo(q, c, 9, {}, p); expect(r.verdict, q).toBe(verdict); p = keepThread(p, r); } }
  expect(replyTo('gracias', c, 9, {}, { topic: null, verdict: 'emergency', lang: 'es' }).lang).toBe('es');
});
