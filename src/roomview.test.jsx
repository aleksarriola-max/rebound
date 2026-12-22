import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import Room from './views/Room.jsx';

it('room screen renders the poster fallback, stations and suggestions before any 3D loads', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S);
  const h = renderToString(<Room c={c} S={S} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, '');
  expect(h).toContain('Ask the Room');
  expect(h).toContain('/3d/room-poster.webp');
  for (const s of ['Guard', 'Rules', 'Clinic', 'Twin', 'Pharmacy']) expect(h).toContain(s);
  expect(h).toContain('Can I use glycolic tonight?');
});
it('room is a valid tab', () => expect(sanitize({ ...INIT, tab: 'room' }).tab).toBe('room'));
