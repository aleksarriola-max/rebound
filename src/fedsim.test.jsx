import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import FedSim, { uncertainty } from './components/FedSim.jsx';
import Brief from './views/Brief.jsx';
it('the band narrows as clinics join, and deep skin gains the most', () => {
  const one = uncertainty(1), all = uncertainty(12);
  for (let t = 0; t < 3; t++) expect(all[t]).toBeLessThan(one[t]);
  const gain = t => one[t] / all[t];
  expect(gain(2)).toBeGreaterThan(gain(0));
});
it('it is labelled a simulation and shown in the brief next to NVIDIA FLARE', () => {
  expect(renderToString(<FedSim />)).toMatch(/Simulation with made-up clinic sizes; designed, not built/);
  expect(renderToString(<Brief go={() => {}} up={() => {}} />)).toMatch(/NVIDIA FLARE/);
});
