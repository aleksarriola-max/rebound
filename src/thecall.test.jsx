import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf } from './App.jsx';
import { buildCtx } from './engine.js';
import TheCall, { sceneOf } from './components/TheCall.jsx';
import Start from './views/Start.jsx';

const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 9 }));
it('the scene is computed from Maya\'s own plan, not written by hand', () => {
  const s = sceneOf(c);
  expect(s.day).toBe(9);
  expect(s.until).toBe(21);
  expect(s.wait).toBe(21);
  expect(s.use).toBeGreaterThan(s.wait);
  expect(s.extra).toBe(s.use - s.wait);
  expect(s.frames.wait).toBeGreaterThan(s.frames.use);
});
it('before a choice: one question a 15-year-old understands, two buttons, no jargon', () => {
  const h = renderToString(<TheCall c={c} />).replace(/<!-- -->/g, '');
  expect(h).toContain('Tonight, should she use it?');
  expect(h).toContain('Use it tonight');
  expect(h).toContain('Wait');
  expect(h).not.toMatch(/AHA|PIH|Fitzpatrick|microneedling/);
});
it('after a choice: the cost in days, the contrast without and with REBOUND, and who decided', () => {
  for (const pick of ['use', 'wait']) {
    const h = renderToString(<TheCall c={c} initial={pick} />).replace(/<!-- -->/g, '');
    expect(h).toMatch(/day 21/);
    expect(h).toContain('Without REBOUND');
    expect(h).toContain('With REBOUND');
    expect(h).toMatch(/her clinician/i);
    expect(h).toMatch(/demo model/i);
  }
});
it('the start screen opens on the scene', () => {
  const h = renderToString(<Start sceneCtx={c} loadPersona={() => {}} startOnboard={() => {}} openPharm={() => {}} />);
  expect(h).toContain('Tonight, should she use it?');
});
