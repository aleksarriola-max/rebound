/* Faults found by the eight audit rounds. Each one failed before its fix. */
import { describe, it, expect } from 'vitest';
import * as brk from '../functions/api/break.js';
import * as comp from '../functions/api/companion.js';
const req = (body, ip = Math.random() + '') => new Request('https://a.dev/x', { method: 'POST', body, headers: { 'cf-connecting-ip': ip } });
describe('round 1, server', () => {
  it('a failed save does not leak into the next visitor\'s totals', async () => {
    const env = { BREAKS: { get: async () => null, put: async () => { throw new Error('x'); } } };
    await brk.onRequestPost({ request: req('{"stopped":true,"guard":"dates"}'), env });
    expect((await (await brk.onRequestGet({ env })).json()).byGuard).toEqual({});
  });
  it('a language named "constructor" is not a language', async () => {
    let sys = ''; const env = { AI: { run: async (m, i) => { sys = i.messages[0].content; return { response: 'Wait.' }; } } };
    await comp.onRequestPost({ request: req('{"answer":"Wait until day 14.","lang":"constructor","tone":"toString"}'), env });
    expect(sys).toContain('English'); expect(sys).not.toContain('native code');
  });
  it('every endpoint refuses an oversized body that does not declare its size', async () => {
    const mods = import.meta.glob('../functions/api/*.js', { eager: true });
    for (const [f, m] of Object.entries(mods)) {
      const r = await m.onRequestPost({ request: req(JSON.stringify({ pad: 'x'.repeat(1600000) })), env: { AI: { run: async () => ({}) } } });
      expect([f, r.status]).toEqual([f, 413]);
    }
  });
});
import { repair, validPlan } from './state.js';
import { INIT, viewOf, sanitize, scannedPersona } from './App.jsx';
import { planFrom } from './paper.js';
import { buildCtx } from './engine.js';
describe('round 2, damaged storage', () => {
  const plan = planFrom('Chemical peel', [{ id: 'ret', day: 28 }]), st = x => ({ ...INIT, screen: 'app', pid: 'custom', custom: plan, ...x });
  it('a good plan is untouched', () => { expect(validPlan(plan)).toBe(true); expect(repair(st({}), INIT).custom).toEqual(plan); });
  it('a damaged date drops the plan and says so', () => { for (const d of ['28', NaN, -1]) { const r = repair(st({ custom: { ...plan, over: { ret: d } } }), INIT); expect(r.custom).toBe(null); expect(r.notice).toMatch(/clinic/); } });
  it('any wrong shape still builds', () => { for (const k of [...Object.keys(INIT), 'custom', 'ob', 'priv']) for (const j of [null, 5, 'zz', [], {}, [null]]) { expect(() => buildCtx(viewOf(sanitize(repair(st({ [k]: j }), INIT))))).not.toThrow(); } });
});
import { makeCode, readCode } from './passcode.js';
import { routeQuestion } from './room.js';
describe('round 3, a date nobody could read', () => {
  const custom = { base: 'maya', over: { ret: null, aha: 180 }, fields: { ...planFrom('Microneedling', []).fields } };
  const c = p => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: p, day: 14 })), get = (x, id) => x.SHELF.find(p => p.id === id);
  it('is never a yes: shelf, what-if and the Room all say ask', () => {
    const x = c(custom); expect(x.statusOf(get(x, 'ret'), 14).k).toBe('ask'); expect(x.whatIf(x.WI.find(w => w.id === 'ret'), 14).verdict).toBe('ask');
    for (const day of [1, 14, 60]) expect(routeQuestion('Can I use retinol tonight?', x, day).verdict).toBe('ask');
    expect(x.routine(14, 'PM').some(p => p.id === 'ret')).toBe(false);
  });
  it('stays unknown, and long pauses stay long, when a pharmacist scans the passport', () => {
    const r = readCode(makeCode('custom', custom, 1, { days: 7 })); expect(r.custom.over).toEqual({ ret: null, aha: 180 });
    const x = c(scannedPersona(r.custom)); expect(x.statusOf(get(x, 'ret'), 14).k).toBe('ask'); expect(get(x, 'aha').from).toBe(180);
  });
});
import React from 'react'; import { renderToString } from 'react-dom/server'; import App from './App.jsx';
const open = (hash, state) => { const loc = { hash, search: '', pathname: '/', origin: 'https://x.test', href: 'https://x.test/' + hash }, on = { addEventListener() {}, removeEventListener() {} };
  const g = { window: { location: loc, matchMedia: () => ({ matches: true, ...on }), ...on }, location: loc, localStorage: { getItem: k => (k === 'rebound.demo.v2' ? JSON.stringify(state) : null), setItem() {}, removeItem() {} }, history: { replaceState() {} } }, old = {};
  for (const k in g) { old[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: g[k], configurable: true, writable: true }); }
  try { return renderToString(<App />).replace(/<!-- -->/g, ''); } finally { for (const k in g) old[k] ? Object.defineProperty(globalThis, k, old[k]) : delete globalThis[k]; } };
it('no screen ever prints a missing date as a word', () => {
  const custom = { base: 'maya', over: { ret: null }, fields: planFrom('Microneedling', []).fields };
  for (const t of ['today', 'whatif', 'shelf', 'checkin', 'timeline', 'passport', 'clinic', 'understood', 'rules', 'room', 'talk', 'expect', 'report', 'brand', 'lab', 'proof']) {
    const h = open('#/custom/5/' + t, { ...INIT, pid: 'custom', custom }); expect([t, (h.replace(/<[^>]+>/g, ' ').match(/.{0,30}\b(null|undefined|NaN|Invalid Date|\[object)\b.{0,20}/) || [''])[0]]).toEqual([t, '']);
  }
}, 20000);
it('round 4: every screen with an address opens from that address', () => {
  for (const [h, w] of [['#/pharmacy', 'Pharmacist counter'], ['#/setup', 'Set up my recovery'], ['#/clinic-setup', 'From paper to plan'], ['#/break', 'Try to break it']]) expect(open(h, null)).toContain(`<h1 class="sr">${w}`);
});
