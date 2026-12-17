import { describe, it, expect } from 'vitest';
import { viewOf, applyPatch, sanitize, INIT } from './App.jsx';

describe('state scoping and safety', () => {
  it('routine ticks and red flags stay on one person and one day', () => {
    let s = { ...INIT, pid: 'maya', day: 14 };
    s = applyPatch(s, { done: { AMcl: true }, flags: ['Fever or feeling unwell'] });
    expect(viewOf(s).done.AMcl).toBe(true);
    expect(viewOf({ ...s, day: 13 }).done.AMcl).toBeUndefined();
    expect(viewOf({ ...s, pid: 'jordan' }).flags).toEqual([]);
    expect(viewOf(s).flags.length).toBe(1);
  });
  it('questions follow the person across days', () => {
    let s = applyPatch({ ...INIT, pid: 'jordan', day: 9 }, { questions: ['Can I use azelaic acid?'] });
    expect(viewOf({ ...s, day: 3 }).questions).toEqual(['Can I use azelaic acid?']);
    expect(viewOf({ ...s, pid: 'maya' }).questions).toEqual([]);
  });
  it('check-in adjustments are kept after saving and scoped to the day', () => {
    let s = applyPatch({ ...INIT, pid: 'maya', day: 10 }, { adj: { itch: true } });
    s = applyPatch(s, { ex: null });
    expect(viewOf(s).adj.itch).toBe(true);
    expect(viewOf({ ...s, day: 11 }).adj).toBeNull();
  });
  it('what a check-in heard belongs to its own day', () => {
    let s = applyPatch({ ...INIT, pid: 'maya', day: 14 }, { ex: { itch: true }, adj: { itch: true } });
    expect(viewOf(s).ex.itch).toBe(true);
    expect(viewOf({ ...s, day: 10 }).ex).toBeNull();
  });
  it('bad stored state falls back to safe values', () => {
    const o = sanitize({ ...INIT, pid: 'hacker', day: 99, tab: 'admin', screen: 'x', doneBy: [] });
    expect(o).toMatchObject({ pid: 'maya', day: 14, tab: 'today', screen: 'start', doneBy: {} });
    expect(sanitize({ ...INIT, pid: 'custom', custom: null }).pid).toBe('maya');
    expect(sanitize({ ...INIT, day: 0 }).day).toBe(1);
    expect(sanitize({ ...INIT, day: 'x' }).day).toBe(14);
  });
});

import { buildCtx } from './engine.js';
import { PERS } from './data.js';
describe('custom persona from onboarding', () => {
  const custom = { base: 'maya', over: { ret: 28 }, fields: { id: 'custom', name: 'Sofia', fitz: 'V', proc: 'Microneedling', goal: 'your recovery', event: { day: 35, label: 'Wedding' }, clinic: PERS.maya.clinic } };
  it('missing or null stored ratings fall back to the curve, never null', () => {
    for (const over of [{}, { custom: null }, { custom: { red: { 14: null } } }]) {
      const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', day: 14, custom, over }));
      for (let d = 0; d <= 14; d++) expect(Number.isFinite(c.A('red', d))).toBe(true);
    }
  });
});
