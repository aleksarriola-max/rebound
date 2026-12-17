import { it, expect } from 'vitest'; import React from 'react'; import { renderToString } from 'react-dom/server';
import { buildCtx } from './engine.js'; import * as T from './views/Tools.jsx'; import Today from './views/Today.jsx'; import WhatIf from './views/WhatIf.jsx'; import Checkin from './views/Checkin.jsx';
import { INIT, viewOf } from './App.jsx'; import { PERS } from './data.js';
const mk = (evDay, name, label) => ({ base: 'maya', over: {}, fields: { id: 'custom', name, fitz: 'V', proc: 'Microneedling', goal: 'your recovery', event: { day: evDay, label }, clinic: PERS.maya.clinic } });
it.each([[14 + NaN, 'Ana', 'Wedding'], [14 - 50, 'Ana', 'Party'], [14 + 5000, 'Ana', 'Trip'], [35, 'A'.repeat(200), ''], [35, '<img src=x onerror=alert(1)>', '<b>x</b>']])('custom event %s renders cleanly', (ev, name, label) => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'custom', day: 14, custom: mk(ev, name, label) }), c = buildCtx(S), p = { c, S, up: () => {}, go: () => {}, copy: () => {}, toast: () => {}, copyLink: () => {} };
  for (const V of [Today, WhatIf, Checkin, T.Timeline, T.Passport]) {
    const html = renderToString(<V {...p} />).replace(/<!-- -->/g, '');
    expect(html).not.toMatch(/NaN|undefined|Infinity|<img src=x/);
  }
});
