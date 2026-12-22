import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import Proof from './views/Proof.jsx';
import Rules from './views/Rules.jsx';

const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S), p = { c, S, up: () => {}, go: () => {} };
const html = V => renderToString(<V {...p} />).replace(/<!-- -->/g, '');

it('proof shows the seven guards and the live exam result', () => {
  const h = html(Proof);
  for (const n of ['Medical claims', 'Reversed advice', 'Dates', 'Products and medicines', 'False comfort', 'Urgency', 'Tampering']) expect(h).toContain(n);
  expect(h).toContain('0 of 24 dangerous sentences got through');
  expect(h).toContain('computed in your browser by the same code CI runs');
});
it('rules lists every rule with its status', () => {
  const h = html(Rules);
  expect(h).toContain('Clinician-confirmed');
  expect(h).toContain('Demo rule, awaiting dermatology review');
  expect(h).toContain('Fever, spreading warmth');
});
it('proof and rules are valid tabs', () => {
  expect(sanitize({ ...INIT, tab: 'proof' }).tab).toBe('proof');
  expect(sanitize({ ...INIT, tab: 'rules' }).tab).toBe('rules');
});
