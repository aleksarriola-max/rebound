import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import TwinTile, { tintOf } from './components/TwinTile.jsx';
import { INIT, viewOf } from './App.jsx';
import { buildCtx } from './engine.js';
import Shelf from './views/Shelf.jsx';
import Today from './views/Today.jsx';

it('tint follows the curve: high early, low when settled, clamped', () => {
  expect(tintOf(7)).toBe(1); expect(tintOf(0)).toBe(0); expect(tintOf(3.5)).toBeCloseTo(0.5); expect(tintOf(99)).toBe(1); expect(tintOf(NaN)).toBe(0);
});
it('tile renders its image fallback with a label', () => {
  const h = renderToString(<TwinTile value={0.4} day={9} />).replace(/<!-- -->/g, '');
  expect(h).toContain('/3d/tile.webp');
  expect(h).toMatch(/aria-label="3D skin tile, day 9/);
});
it('today shows the tile and shelf shows 3D product images', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 9 }), c = buildCtx(S), p = { c, S, up: () => {}, go: () => {}, copy: () => {}, toast: () => {} };
  expect(renderToString(<Today {...p} />)).toContain('/3d/tile.webp');
  const sh = renderToString(<Shelf {...p} />);
  expect(sh).toContain('/3d/kind-cleanser.webp');
  expect(sh).toContain('/3d/kind-active.webp');
});
