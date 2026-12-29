import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App, { TITLES } from './App.jsx';

/* Opens the whole app at every address. A missing import once broke every screen while all other tests passed. */
const at = hash => {
  const loc = { hash, search: '', pathname: '/', origin: 'https://x.test', href: 'https://x.test/' + hash };
  const win = { location: loc, matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }), addEventListener() {}, removeEventListener() {} };
  const store = {}; const ls = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
  const old = {}; for (const [k, v] of Object.entries({ window: win, location: loc, localStorage: ls, history: { replaceState() {} } })) { old[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); }
  try { return renderToString(<App />); } finally { for (const k in old) { if (old[k]) Object.defineProperty(globalThis, k, old[k]); else delete globalThis[k]; } }
};
const TABS = ['today', 'whatif', 'shelf', 'checkin', 'more', 'timeline', 'passport', 'clinic', 'learn', 'understood', 'proof', 'rules', 'room', 'brief', 'talk', 'expect', 'report', 'brand', 'lab'];
for (const pid of ['maya', 'jordan', 'samuel']) it(`every tab opens for ${pid}, with one name`, () => {
  for (const t of TABS) { const h = at(`#/${pid}/10/${t}`); expect(h, t).toMatch(/class="view"/); expect((h.match(/<h1/g) || []).length, t).toBe(1); expect(h, t).toContain(TITLES[t].replace("'", '&#x27;')); }
}, 20000);
it('start, clinic set-up and the live challenge open', () => { for (const h of ['', '#/clinic-setup', '#/break', '#/bottle/ret', '#/bottle/zzz']) { const x = at(h); expect(x).toMatch(/class="(view|story)"/); expect((x.match(/<h1/g) || []).length).toBe(1); } });
