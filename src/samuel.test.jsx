import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import { PERS, SHELF_T } from './data.js';
import { makeCode, readCode } from './passcode.js';
import { routeQuestion } from './room.js';
import { More } from './views/Tools.jsx';

const ctx = (day = 10) => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'samuel', day }));

it('a third person widens the demo: older, a man, Fitzpatrick VI, chemical peel', () => {
  const P = PERS.samuel;
  expect(P).toMatchObject({ fitz: 'VI', proc: 'Chemical peel', gender: 'man' });
  expect(P.age).toBeGreaterThanOrEqual(55);
  expect(PERS.maya.age).toBeLessThan(30);
  expect(sanitize({ ...INIT, pid: 'samuel' }).pid).toBe('samuel');
});
it('his plan is his own: every shelf product has a third date', () => {
  for (const t of SHELF_T) { expect(t.f.length).toBe(3); expect(t.s.length).toBe(3); }
  const c = ctx();
  expect(c.SHELF.find(p => p.id === 'ret').from).toBe(28);
  expect(c.M.red.label).toBe('Warmth & tone');
});
it('the Room answers from his dates', () => {
  const r = routeQuestion('can I restart retinol', ctx(), 10);
  expect(r.verdict).toBe('wait');
  expect(r.answer).toMatch(/day 28/);
});
it('his passport code round-trips', () => {
  const code = makeCode('samuel', null, 10, { checkins: true, shelf: true, days: 7 });
  expect(readCode(code).pid).toBe('samuel');
});
it('More lets you switch to him', () => {
  const S = viewOf({ ...INIT, screen: 'app', pid: 'samuel', day: 10 }), c = buildCtx(S);
  expect(renderToString(<More c={c} S={S} up={() => {}} go={() => {}} openPharm={() => {}} loadPersona={() => {}} restart={() => {}} resetDemo={() => {}} />)).toContain('Samuel');
});
