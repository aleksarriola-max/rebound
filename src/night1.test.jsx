import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import Today from './views/Today.jsx';
import Brief from './views/Brief.jsx';
import { simpleLines } from './views/Simple.jsx';
import { costOf } from './components/CostSim.jsx';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
const html = x => { const S = viewOf({ ...INIT, screen: 'app', simple: true, ...x }); return renderToString(<Today c={buildCtx(S)} S={S} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, ''); };
it('Simple view never puts a paused product in the routine, for anyone, any day', () => {
  for (const pid of ['maya', 'jordan', 'samuel']) for (let d = 1; d <= 14; d++) {
    const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid, day: d })), L = simpleLines(c, d);
    const closed = c.SHELF.filter(p => p.ask || p.from > d).map(p => p.name.replace(/\s*\(.*\)$/, ''));
    expect(L.use.filter(n => closed.includes(n))).toEqual([]); expect(L.use.length).toBeGreaterThan(1);
  }
});
it('Simple view says to contact the clinic when a warning sign is ticked, and nothing else', () => {
  const h = html({ pid: 'samuel', day: 10, flagsBy: { 'samuel|10': ['Fever or feeling unwell'] } });
  expect(h).toContain('Contact your clinic today'); expect(h).not.toContain('in this order');
});
it('Simple view shows three steps and a way back', () => { const h = html({ pid: 'samuel', day: 10 }); expect(h).toContain('Leave closed'); expect(h).toMatch(/Azelaic acid \(ask your clinic first\)/); expect(h).toContain('Show everything'); });
it('the audience section names its sources, and the price is what it says', () => {
  const h = renderToString(<Brief go={() => {}} up={() => {}} />); expect((h.match(/>Source</g) || []).length).toBe(4); expect(costOf(60)).toBe(240);
});
