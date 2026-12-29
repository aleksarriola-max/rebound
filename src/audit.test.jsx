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
      if (!m.onRequestPost) { expect(typeof m.onRequestGet).toBe('function'); continue; }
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
import { questionsFor, judge } from './teach.js';
import { makeCode, readCode } from './passcode.js';
import { routeQuestion, dateIn } from './room.js';
describe('round 3, a date nobody could read', () => {
  const custom = { base: 'maya', over: { ret: null, aha: 180 }, fields: { ...planFrom('Microneedling', []).fields } };
  const c = p => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: p, day: 14 })), get = (x, id) => x.SHELF.find(p => p.id === id);
  it('is never a yes: shelf, what-if and the Room all say ask', () => {
    const x = c(custom); expect(x.statusOf(get(x, 'ret'), 14).k).toBe('ask'); expect(x.whatIf(x.WI.find(w => w.id === 'ret'), 14).verdict).toBe('ask');
    for (const day of [1, 14, 60]) expect(routeQuestion('Can I use retinol tonight?', x, day).verdict).toBe('ask');
    expect(x.routine(14, 'PM').some(p => p.id === 'ret')).toBe(false);
  });
  it('the teach-back never teaches a date nobody gave', () => {
    const q = questionsFor(c(custom))[0]; expect(q.correct).toEqual({ kind: 'call' }); expect(q.explain.join(' ')).not.toMatch(/day \d/); expect(judge(q, 'I would ask my clinic').result).toBe('right');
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
import { readLabel } from './label.js';
import { startFor, daySince, setBase } from './data.js';
describe('round 5, dates', () => {
  const Q = { ret: ['Can I use retinol tonight?', 'Adapalene'], aha: ['Can I use glycolic acid tonight?', 'Glycolic Acid'], bha: ['¿Puedo usar ácido salicílico hoy?', 'Salicylic Acid'], bpo: ['Can I use benzoyl peroxide tonight?', 'Benzoyl Peroxide'] };
  it('shelf, Room, what-if, label and passport give the same answer for every date', () => {
    for (const proc of ['Microneedling', 'Fractional laser', 'Chemical peel', 'Injectable']) for (const D of [1, 7, 14, 15, 28, 120, 180, 365]) {
      const plan = planFrom(proc, Object.keys(Q).map(id => ({ id, day: D })), startFor(0)), back = scannedPersona(readCode(makeCode('custom', plan, 1, { days: 7 })).custom);
      for (const day of [1, 6, 7, 13, 14]) { const [a, b] = [plan, back].map(p => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: p, day })));
        for (const id in Q) { const want = day >= D ? 'go' : 'wait', at = x => x.statusOf(x.SHELF.find(p => p.id === id), day).k, w = a.WI.find(x => x.id === id);
          expect([proc, D, day, id, at(a), at(b), routeQuestion(Q[id][0], a, day).verdict, w ? a.whatIf(w, day).verdict : want, (l => (l === 'none' ? 'go' : l))(readLabel(`Aqua, Glycerin, Carbomer, ${Q[id][1]}, Panthenol, Tocopherol, Xanthan Gum, Phenoxyethanol`, a, day).verdict)]).toEqual([proc, D, day, id, want, want, want, want, want]); } } }
  }, 30000);
  it('a start date survives the link on every day of two years', () => {
    for (let i = 0; i < 730; i++) { const now = new Date(2027, 0, 1 + i, [0, 2, 23][i % 3], 30), s = startFor(1, now); expect(daySince(s, now)).toBe(1); expect(readCode(makeCode('custom', planFrom('Microneedling', [], s), 1, { days: 7 })).custom.start).toBe(s); }
  });
  it('the pharmacist sees the person\'s real date in French too', () => {
    setBase('2027-03-01'); expect(dateIn(28, 'fr')).toMatch(/29 mars/); setBase(null);
  });
});
import sw from '../public/sw.js?raw';
describe('round 8, offline copy', () => {
  const run = async (path, mode, type, body = 'x') => {
    const on = {}, kept = new Map(), key = r => (typeof r === 'string' ? r : new URL(r.url).pathname), cache = { put: async (k, r) => { kept.set(key(k), await r.text()); }, match: async k => kept.get(key(k)), addAll: async () => {} };
    const caches = { open: async () => cache, match: async k => cache.match(k), keys: async () => [], delete: async () => {} };
    new Function('self', 'caches', 'location', 'fetch', sw)({ addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim() {} } }, caches, { origin: 'https://a.dev' }, async () => new Response(body, { headers: { 'content-type': type } }));
    let out; on.fetch({ request: { url: 'https://a.dev' + path, method: 'GET', mode }, respondWith: p => { out = p; }, waitUntil() {} }); await out; await new Promise(r => setTimeout(r, 5)); return kept;
  };
  it('keeps the app page', async () => { expect((await run('/', 'navigate', 'text/html')).has('/')).toBe(true); expect((await run('/assets/a.js', 'cors', 'application/javascript')).size).toBe(1); });
  it('opening a file never replaces the app page', async () => { expect((await run('/print/rebound-tag.stl', 'navigate', 'model/stl')).size).toBe(0); });
  it('a page sent in place of code is never kept as code', async () => { expect((await run('/assets/a.js', 'cors', 'text/html; charset=utf-8')).size).toBe(0); });
});
