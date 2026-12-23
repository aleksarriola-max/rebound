import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import FedSim from './components/FedSim.jsx';
import Brief from './views/Brief.jsx';
import { PLAIN, BY_PEOPLE } from './fair.js';
import mirror from '../nvidia/mirror.json';
it('the numbers on screen are the measured ones, and both sides are shown', () => {
  for (const [arm, T] of [['plain', PLAIN], ['people', BY_PEOPLE]]) for (const [n, a, b] of T) expect(mirror.find(x => x.arm === arm && x.spread === 3 && x.clinics === n).off).toEqual([a, expect.any(Number), b]);
  expect(PLAIN.at(-1)[2]).toBeGreaterThan(PLAIN[0][2] * 2); expect(PLAIN.at(-1)[1]).toBeLessThan(PLAIN[0][1]);
});
it('it says the people are invented and when the usual average catches up', () => {
  expect(renderToString(<FedSim />)).toMatch(/Invented people, 20 rounds. With 200 rounds the usual average catches up/);
  expect(renderToString(<Brief go={() => {}} up={() => {}} />)).toMatch(/NVIDIA FLARE/);
});
