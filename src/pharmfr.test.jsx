import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf } from './App.jsx';
import { buildCtx } from './engine.js';
import Pharm from './views/Pharm.jsx';
it('the counter offers French and reads its advice aloud', () => {
  const S = viewOf({ ...INIT, screen: 'pharm', pid: 'maya', day: 9 }), c = buildCtx(S);
  const h = renderToString(<Pharm c={c} S={S} up={() => {}} exit={() => {}} />).replace(/<!-- -->/g, '');
  expect(h).toMatch(/aria-label="Counter language"/); expect(h).toContain('FR'); expect(h).toContain('Read aloud');
  expect(h).toMatch(/This customer(&#x27;|')s clinician set day 21/);
});
