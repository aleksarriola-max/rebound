import { describe, it, expect } from 'vitest';
import { rulesFor, STATUS_LABEL } from './rules.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { PERS } from './data.js';

const ctx = (pid, extra = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day: 14, ...extra }));
const byId = (c, id) => rulesFor(c).find(r => r.id === id);

describe('rule registry', () => {
  it('clinician-confirmed rule carries day, source and status', () => {
    const r = byId(ctx('maya'), 'aha');
    expect(r).toMatchObject({ status: 'clinician-confirmed', day: 21, decides: 'pause' });
    expect(r.source).toMatch(/clinician instructions/i);
    expect(r.date).toBe('2026-12-02');
  });
  it('demo rules are labelled as demo', () => {
    const r = byId(ctx('maya'), 'vc');
    expect(r.status).toBe('demo');
    expect(STATUS_LABEL[r.status]).toBe('Demo rule, awaiting dermatology review');
  });
  it('red flags always mean call', () => expect(byId(ctx('jordan'), 'flags')).toMatchObject({ decides: 'call', day: 0 }));
  it('activities are included', () => expect(byId(ctx('maya'), 'beach')).toMatchObject({ decides: 'pause' }));
  it('custom clinician overrides win', () => {
    const custom = { base: 'maya', over: { ret: 28 }, fields: { id: 'custom', name: 'Sofia', fitz: 'V', proc: 'Microneedling', goal: 'x', event: { day: 35, label: 'Wedding' }, clinic: PERS.maya.clinic } };
    expect(byId(ctx('custom', { custom }), 'ret')).toMatchObject({ day: 28, status: 'clinician-confirmed' });
  });
});

import React from 'react';
import { renderToString } from 'react-dom/server';
import Shelf from './views/Shelf.jsx';
import WhatIf from './views/WhatIf.jsx';
describe('screens show where a rule comes from', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14, wi: 'aha' }), c = buildCtx(S), p = { c, S, up: () => {}, go: () => {} };
  it('shelf rows show status and source', () => {
    const h = renderToString(<Shelf {...p} />);
    expect(h).toContain('Clinician-confirmed');
    expect(h).toContain('Demo rule, awaiting dermatology review');
  });
  it('what-if shows the rule status', () => expect(renderToString(<WhatIf {...p} />)).toContain('Clinician-confirmed'));
});
