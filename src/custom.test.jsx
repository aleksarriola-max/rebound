import { it, expect } from 'vitest'; import React from 'react'; import { renderToString } from 'react-dom/server';
import { buildCtx } from './engine.js'; import * as T from './views/Tools.jsx'; import Today from './views/Today.jsx'; import WhatIf from './views/WhatIf.jsx'; import Shelf from './views/Shelf.jsx'; import Checkin from './views/Checkin.jsx'; import Pharm from './views/Pharm.jsx';
import { INIT, viewOf } from './App.jsx'; import { PERS } from './data.js';
it('every screen renders for a custom persona with null overrides', () => {
  const custom = { base: 'jordan', over: { ret: 28 }, fields: { id: 'custom', name: 'Sofia', fitz: '', proc: 'Fractional laser', goal: 'your recovery', event: { day: 35, label: 'Wedding' }, clinic: PERS.jordan.clinic } };
  for (const d of [1, 4, 14]) {
    const S = viewOf({ ...INIT, screen: 'app', pid: 'custom', day: d, custom, over: { custom: null } }), c = buildCtx(S), p = { c, S, up: () => {}, go: () => {}, copy: () => {}, toast: () => {}, copyLink: () => {}, exit: () => {} };
    for (const V of [Today, WhatIf, Shelf, Checkin, Pharm, T.More, T.Timeline, T.Passport, T.Clinic, T.Learn]) {
      const html = renderToString(<V {...p} />).replace(/<!-- -->/g, '');
      expect(html).not.toMatch(/undefined|NaN|\[object/);
    }
  }
});

import { scannedPersona } from './App.jsx';
import PharmV from './views/Pharm.jsx';
it('a scanned personal passport shows that person\'s clinician dates, not the demo base', () => {
  const sc = scannedPersona({ base: 'maya', over: { ret: 28 } });
  const S = viewOf({ ...INIT, screen: 'pharm', pid: 'maya', day: 14, scanned: { priv: { checkins: true, shelf: true }, exp: Date.now() + 1e6, day: 14, custom: sc }, counter: 'ret' });
  const c = buildCtx({ ...S, pid: 'custom', custom: sc, day: 14, ob: { ...S.ob, owned: null }, over: {} });
  const html = renderToString(<PharmV c={c} S={S} up={() => {}} exit={() => {}} />).replace(/<!-- -->/g, '');
  expect(html).toContain('No retinoid until day 28');
  expect(html).toContain('Pause until D28');
});
