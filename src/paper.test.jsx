import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { planFrom, planUrl, planPersona } from './paper.js';
import { readCode } from './passcode.js';
import { INIT, viewOf, sanitize } from './App.jsx';
import { buildCtx } from './engine.js';
import Paper from './views/Paper.jsx';

it('a confirmed sheet becomes a plan with the clinician\'s own dates', () => {
  const plan = planFrom('Chemical peel', [{ id: 'ret', lab: 'retinoid', day: 30 }, { id: 'aha', lab: 'AHA', day: 21 }]);
  expect(plan.base).toBe('samuel');
  expect(plan.over).toEqual({ ret: 30, aha: 21 });
  const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: plan, day: 5 }));
  expect(c.SHELF.find(p => p.id === 'ret')).toMatchObject({ from: 30, src: 'c' });
  expect(c.P.clinic[0]).toMatch(/until day 30/);
});
it('the patient link carries only the base, the day and the dates, and opens the plan', () => {
  const url = planUrl(planFrom('Microneedling', [{ id: 'ret', lab: 'retinoid', day: 28 }]), 'https://x.test');
  expect(url).toMatch(/^https:\/\/x\.test\/\?plan=/);
  const code = decodeURIComponent(url.split('plan=')[1]), r = readCode(code);
  expect(r).toMatchObject({ ok: true, pid: 'maya', custom: { base: 'maya', over: { ret: 28 } } });
  expect(planPersona(r.custom).fields.name).toBe('You');
});
it('the clinic screen explains itself and starts empty', () => {
  const h = renderToString(<Paper S={viewOf({ ...INIT })} exit={() => {}} openPlan={() => {}} />).replace(/<!-- -->/g, '');
  expect(h).toContain('From paper to plan');
  expect(h).toMatch(/Take a photo/);
  expect(h).toMatch(/Use a sample sheet/);
  expect(sanitize({ ...INIT, screen: 'paper' }).screen).toBe('paper');
});
