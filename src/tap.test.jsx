import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { buildCtx } from './engine.js';
import { viewOf, INIT, sanitize } from './App.jsx';
import { tapOf, tapUrl, TAPS, TAP_PEOPLE, TAP_DAY } from './tap.js';
import OneBottle from './components/OneBottle.jsx';
import Tap from './views/Tap.jsx';

const ctx = (pid, day = TAP_DAY, more = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day, ...more }));
const plans = Object.fromEntries(TAP_PEOPLE.map(p => [p, ctx(p)]));

it('one bottle gives three different answers on the same day', () => {
  expect(TAP_PEOPLE.map(p => { const t = tapOf(plans[p], 'ret', TAP_DAY); return [t.st, t.left, t.by]; })).toEqual([['wait', 7, 'clinic'], ['go', 0, 'clinic'], ['wait', 14, 'clinic']]);
});
it('never opens a product before the date in the plan', () => {
  for (const p of TAP_PEOPLE) for (const id of Object.keys(TAPS)) for (let d = 0; d <= 40; d++) { const t = tapOf(ctx(p), id, d), from = ctx(p).SHELF.find(x => x.id === id).from; expect(t.st === 'go').toBe(d >= from); }
});
it('a warning sign comes before any date', () => { expect(tapOf(ctx('jordan', 14, { flagsBy: { 'jordan|14': ['x'] } }), 'ret', 14).st).toBe('call'); });
it('a product that is not on the plan is never opened', () => { const c = ctx('maya'); expect(tapOf({ ...c, SHELF: [] }, 'ret', 40).st).toBe('ask'); expect(tapOf(c, 'nope', 40)).toBe(null); });
it('the tag holds only the kind of product', () => { expect(tapUrl('ret', 'https://a.test')).toBe('https://a.test/?tap=ret'); });
it('an address nobody wrote falls back to a known bottle', () => { expect(sanitize({ ...INIT, screen: 'tap', tapId: 'constructor' }).tapId).toBe('ret'); });
it('the count reads one night, and speaks three languages', () => { const c = ctx('maya'); expect(tapOf(c, 'ret', 20).line).toContain('One more night'); expect(tapOf(c, 'ret', 20, 'es').line).toContain('Falta una noche'); expect(tapOf(c, 'ret', 14, 'fr').line).toContain('7 nuits'); });
it('both screens show the answer and where the date came from', () => {
  const a = renderToString(<OneBottle plans={plans} initial="maya" />), b = renderToString(<Tap plans={plans} id="ret" initialWho="samuel" />);
  expect(a).toContain('Not yet'); expect(a).toMatch(/7(<!-- -->)? more nights/); expect(a).toContain('clinic&#x27;s date');
  expect(b).toContain('<b>14</b>'); expect(b).toContain('REBOUND cannot move it');
});
it("a person's own plan counts real days, past the 14 the demo covers", () => { expect(renderToString(<Tap plans={plans} own={plans.maya} ownDay={20} id="ret" />)).toContain('<b>1</b>'); });
