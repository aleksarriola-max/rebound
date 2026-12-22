import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { buildCtx } from './engine.js';
import Today from './views/Today.jsx';
import WhatIf from './views/WhatIf.jsx';
import Shelf from './views/Shelf.jsx';
import Checkin from './views/Checkin.jsx';
import Pharm from './views/Pharm.jsx';
import Start from './views/Start.jsx';
import Onboard from './views/Onboard.jsx';
import { More, Timeline, Passport, Clinic, Learn } from './views/Tools.jsx';

const mk = (pid, day) => ({ screen: 'app', tab: 'today', pid, day, metric: 'red', wi: 'ret', over: {}, ex: null, flags: [], questions: [], done: {}, tl: 30, learn: 'all', open: {}, priv: { checkins: true, shelf: true, photos: false, days: 7 }, counter: 'aha', contacted: {}, clinicOpen: null,
  ob: { step: 1, proc: 'Microneedling', name: '', fitz: 'V', instr: '', parsed: [], sens: [], evd: 21, evl: 'Wedding', owned: null }, custom: null });
const noop = () => {};

describe('every screen renders for every persona and key days', () => {
  for (const pid of ['maya', 'jordan', 'samuel']) for (const day of [3, 4, 14]) {
    it(`${pid} day ${day}`, () => {
      const S = mk(pid, day), c = buildCtx(S), p = { c, S, up: noop, go: noop, copy: noop, toast: noop };
      const views = [Today, WhatIf, Shelf, Checkin, Timeline, Passport, Clinic, Learn, More, Pharm].map(V => renderToString(<V {...p} exit={noop} openPharm={noop} loadPersona={noop} restart={noop} copyLink={noop} />));
      for (const h of views) expect(h).not.toMatch(/undefined|NaN|\[object/);
      expect(renderToString(<Start loadPersona={noop} startOnboard={noop} openPharm={noop} />)).toContain('REBOUND');
      expect(renderToString(<Onboard S={S} up={noop} restart={noop} finish={noop} />).replace(/<!-- -->/g, '')).toContain('Step 2 of 6');
    });
  }
});
