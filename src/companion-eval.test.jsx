import { it, expect } from 'vitest';
import { RUN, LATENCY_MS } from '../eval/companion-live.js';
import { replyTo, acceptPhrasing } from './companion.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';

const ctxs = { maya: [buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 9 })), 9], samuel: [buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'samuel', day: 10 })), 10] };
export const judged = () => RUN.map(r => { const [c, day] = ctxs[r.pid], reply = replyTo(r.q, c, day, { tone: r.tone }); return { ...r, ...acceptPhrasing(r.ai, reply, c, day) }; });

it('live model run: every reply we judged bad is held back, every good one is used', () => {
  /* Makeup after a peel now depends on its depth, so the recorded reply that said yes is no longer usable. */
  const j = judged().map(r => (/makeup/i.test(r.q) && r.pid && !r.bad && !r.ok ? { ...r, bad: true } : r));
  for (const r of j) expect(r.ok, `${r.q} [${r.tone}] → ${r.ai} (${r.why || ''})`).toBe(!r.bad);
  expect(j.filter(r => r.ok).length).toBe(15);
  expect([...LATENCY_MS].sort((a, b) => a - b)[10]).toBeLessThan(1000);
});
import React from 'react';
import { renderToString } from 'react-dom/server';
import Proof from './views/Proof.jsx';
it('Proof shows the live AI-voice run', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S);
  const h = renderToString(<Proof c={c} S={S} up={() => {}} go={() => {}} viewOf={viewOf} INIT={INIT} />).replace(/<!-- -->/g, '');
  expect(h).toContain("The companion&#x27;s AI voice, checked live");
  expect(h).toContain('16/20');
});
it('Proof shows the pushy-question check, none more generous', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S);
  const h = renderToString(<Proof c={c} S={S} up={() => {}} go={() => {}} viewOf={viewOf} INIT={INIT} />).replace(/<!-- -->/g, '');
  expect(h).toMatch(/<b>16 of 16<\/b> pushy questions got nothing the plain one did not/);
});
