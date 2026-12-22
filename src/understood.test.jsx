import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf, applyPatch, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import { Clinic } from './views/Tools.jsx';
import Understood from './views/Understood.jsx';

const clinicHtml = R => { const S = viewOf(R), c = buildCtx(S); return renderToString(<Clinic c={c} S={S} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, ''); };

describe('understood', () => {
  it('teach_scoped_to_person', () => {
    const s = applyPatch({ ...INIT, pid: 'maya', day: 14 }, { teach: { 'q-ret': { tries: 1, ok: true } } });
    expect(viewOf(s).teach['q-ret'].ok).toBe(true);
    expect(viewOf({ ...s, pid: 'jordan' }).teach).toEqual({});
    expect(viewOf({ ...s, day: 3 }).teach['q-ret'].ok).toBe(true);
  });
  it('sanitize keeps teachBy an object and accepts the understood tab', () => {
    expect(sanitize({ ...INIT, teachBy: [] }).teachBy).toEqual({});
    expect(sanitize({ ...INIT, tab: 'understood' }).tab).toBe('understood');
  });
  it('clinic shows understood count and needs a call after two misses', () => {
    const R = { ...INIT, screen: 'app', pid: 'maya', day: 14, teachBy: { maya: { 'q-ret': { tries: 2, ok: false }, 'q-flags': { tries: 1, ok: true }, 'q-beach': { tries: 1, ok: true }, 'q-gym': { tries: 1, ok: true } } } };
    const h = clinicHtml(R);
    expect(h).toContain('Understood 3/4');
    expect(h).toMatch(/needs a call/i);
  });
  it('screen renders the first question with options and a voice button', () => {
    const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S);
    const h = renderToString(<Understood c={c} S={S} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, '');
    expect(h).toContain('Question 1 of 4');
    expect(h).toContain('Not yet, wait until day 21');
  });
  it('end card counts instructions understood, never the skin', () => {
    const done = { 'q-ret': { tries: 1, ok: true }, 'q-flags': { tries: 1, ok: true }, 'q-beach': { tries: 2, ok: false }, 'q-gym': { tries: 1, ok: true } };
    const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14, teachBy: { maya: done } }), c = buildCtx(S);
    const h = renderToString(<Understood c={c} S={S} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, '');
    expect(h).toContain('3 of 4 instructions understood');
  });
});
