import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { toneOf, frameUrl } from './components/HealSequence.jsx';
import TwinTile from './components/TwinTile.jsx';
import { INIT, viewOf } from './App.jsx';
import { buildCtx } from './engine.js';
import Today from './views/Today.jsx';

it('every Fitzpatrick type maps to a rendered skin tone', () => {
  expect(['I', 'II', 'III'].map(toneOf)).toEqual(['light', 'light', 'light']);
  expect(['IV', 'V'].map(toneOf)).toEqual(['medium', 'medium']);
  expect(toneOf('VI')).toBe('deep');
  expect(toneOf('')).toBe('medium');
  expect(frameUrl(0)).toBe('/3d/heal/f0001.webp');
  expect(frameUrl(47, 'deep')).toBe('/3d/heal-deep/f0048.webp');
  expect(frameUrl(3, 'light')).toBe('/3d/heal-light/f0004.webp');
});
it('the tile shows the person\'s own tone, further healed when the curve is lower', () => {
  const hi = renderToString(<TwinTile value={1} day={2} fitz="VI" />), lo = renderToString(<TwinTile value={0} day={20} fitz="VI" />);
  expect(hi).toContain('/3d/heal-deep/f0001.webp');
  expect(lo).toContain('/3d/heal-deep/f0048.webp');
});
it('Today uses each person\'s tone', () => {
  for (const [pid, dir] of [['maya', '/3d/heal/'], ['jordan', '/3d/heal-light/'], ['samuel', '/3d/heal-deep/']]) {
    const S = viewOf({ ...INIT, screen: 'app', pid, day: 9 }), c = buildCtx(S);
    expect([pid, renderToString(<Today c={c} S={S} up={() => {}} go={() => {}} copy={() => {}} toast={() => {}} />).includes(dir)]).toEqual([pid, true]);
  }
});
