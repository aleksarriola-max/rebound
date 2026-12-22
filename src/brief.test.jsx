import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import Brief, { RESPONSIBLE, NVIDIA } from './views/Brief.jsx';
import { More } from './views/Tools.jsx';

const S = viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 }), c = buildCtx(S);
const p = { c, S, up: () => {}, go: () => {}, openPharm: () => {}, loadPersona: () => {}, restart: () => {}, resetDemo: () => {} };

it('brief is a valid tab and is linked from More', () => {
  expect(sanitize({ ...INIT, tab: 'brief' }).tab).toBe('brief');
  expect(renderToString(<More {...p} />)).toContain('Built for Brandstorm 2027');
});
it('covers every Responsible AI point in the brief and labels built vs designed', () => {
  const h = renderToString(<Brief {...p} />).replace(/<!-- -->/g, '');
  for (const k of ['Fitzpatrick I to VI', 'Ages and genders', 'Medical ethics', 'Human oversight', 'Data privacy']) expect(h).toContain(k);
  expect(h).toContain('Designed');
  expect(RESPONSIBLE.find(r => r.k === 'Ages and genders').built).toBe(true);
  expect(NVIDIA.filter(n => n.built).length).toBe(1);
  for (const b of ['La Roche-Posay', 'CeraVe', 'Vichy', 'SkinCeuticals', 'Skinbetter Science']) expect(h).toContain(b);
});
import { CRITERIA, KPIS, MODEL } from './views/Brief.jsx';
it('answers the five Brandstorm evaluation criteria, each with evidence and an honest status', () => {
  expect(CRITERIA.map(c => c.k)).toEqual(['Innovative', 'Sustainable', 'Inclusive', 'Feasible', 'Scalable']);
  for (const c of CRITERIA) { expect(c.points.length).toBeGreaterThanOrEqual(2); for (const p of c.points) expect(['built', 'estimate', 'designed', 'fact']).toContain(p.s); }
  const h = renderToString(<Brief {...p} />);
  for (const k of ['Innovative', 'Sustainable', 'Inclusive', 'Feasible', 'Scalable']) expect(h).toContain(k);
});
it('states KPIs and a business model, with every number marked as a target or an estimate', () => {
  expect(KPIS.length).toBeGreaterThanOrEqual(4);
  for (const k of KPIS) expect(k.target).toMatch(/pilot target/i);
  for (const m of MODEL) if (/\$|€|\d/.test(m.v)) expect(m.s).toMatch(/estimate|fact/);
});
