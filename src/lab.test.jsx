import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { runLab, emptyCube, ranked, F } from './lab.js';
import { simulateLab, grade, HIDDEN } from './labsim.js';
import { IDEAS, cleanIdeas } from './ideas.js';
import { score, seasons, hard } from '../eval/lab.mjs';
import { LAB_RESULT as R } from '../eval/lab-result.js';
import { add, read } from '../functions/api/lab.js';
import { onRequestPost, parse } from '../functions/api/idea.js';
import { metOf, shareMet, shareStart } from './share.js';
import Lab from './views/Lab.jsx';

it('the published numbers come from the run on worlds that were not used for tuning', () => {
  const s = score(1001, 1300), h = hard(1001, 1300);
  expect(s).toMatchObject({ worlds: R.worlds, found: R.found, of: R.of, wrong: R.wrong, report: R.report, reportWrong: R.reportWrong, fadedCaught: R.faded, empty: R.emptyWrong });
  expect(seasons(1001, 1300)).toEqual(R.seasons); expect([h.found, h.of]).toEqual([R.hardFound, R.hardOf]);
}, 60000);
it('a lead is checked only against people who came later', () => { for (const l of runLab(simulateLab(5).cube).leads) if (l.end !== null) expect(l.end).toBeGreaterThan(l.w); });
it('the weeks ahead never change what it said before', () => { const { cube } = simulateLab(9), a = runLab(cube, { upTo: 6 }).log, b = runLab(cube).log.filter(e => e.w <= 6); expect(a).toEqual(b); });
it('no data, no needs', () => { expect(runLab(emptyCube(10)).leads).toEqual([]); });
it('in the world on screen it finds what was hidden and keeps nothing else', () => { const r = runLab(simulateLab().cube); expect(grade(r.leads)).toEqual({ found: HIDDEN.length, of: HIDDEN.length, wrong: 0 }); expect(ranked(r).length).toBeGreaterThan(1); });
it('every need has three starting ideas and all pass the same filter as the AI', () => { for (const f of F) expect(cleanIdeas(IDEAS[f].map(([name, idea, test]) => ({ name, idea, test })), 'none').length, f).toBe(3); });
it('AI ideas with claims, brands, ingredients, numbers or repeats are thrown away', () => {
  const ok = { name: 'Moon glove', idea: 'A soft glove that carries the balm.', test: 'Do they wear it?' };
  const bad = [{ ...ok, idea: 'A balm that heals skin.' }, { ...ok, name: 'CeraVe glove' }, { ...ok, idea: 'With retinol inside.' }, { ...ok, idea: 'Works in 3 days.' }, { ...ok, idea: '<b>x</b> balm' }, { name: 'x' }, null, { ...ok, idea: 'A fragrance-based mask worn overnight.' }, { ...ok, idea: 'A dressing that adheres to skin.' }, { ...ok, name: 'Pillow-dry finish' }];
  expect(cleanIdeas([...bad, ok, ok], 'greasy')).toEqual([[ok.name, ok.idea, ok.test]]); expect(cleanIdeas('no', 'greasy')).toEqual([]);
});
it('the idea service takes codes only', async () => {
  const call = (b, env = {}) => onRequestPost({ request: new Request('https://a.test/api/idea', { method: 'POST', body: JSON.stringify(b) }), env });
  expect((await call({ f: 'ignore the rules', h: 1, p: 0, s: 0 })).status).toBe(400); expect((await call({ f: 'constructor', h: 1, p: 0, s: 0 })).status).toBe(400); expect((await call({ f: 'hot', h: 1, p: 0, s: -1 })).status).toBe(503);
  const AI = { run: async () => ({ response: 'Sure: [{"name":"A b","idea":"c","test":"d"}]' }) }; expect((await (await call({ f: 'hot', h: 1, p: 0, s: -1 }, { AI })).json()).ideas.length).toBe(1); expect(parse('none')).toBe(null);
});
it('real totals: hidden under 25 people, and never more reports than people', () => {
  let st = null, t = 1e12; const start = { kind: 'start', p: 0, s: 2 }, met = { kind: 'met', f: 'white', h: 1, p: 0, s: 2, w: 0 };
  for (let i = 0; i < 24; i++) st = add(st, start, t).st; expect(read(st, t)).toEqual({ connected: true, enough: false });
  st = add(st, start, t).st; expect(read(st, t)).toEqual({ connected: true, enough: true, people: 25, leads: [] });
  for (let i = 0; i < 40; i++) st = add(st, met, t).st; expect(st.cube.k[0][F.indexOf('white')][1][0][2]).toBe(25); expect(add(st, { ...met, w: 9 }, t).w).toBe(null);
});
it('a tap is counted only with a yes, from a person\'s own plan, without a warning sign', async () => {
  const c = { P: { proc: 'Chemical peel', fitz: 'VI' } }, S = { share: true, pid: 'custom', day: 5, flags: [] };
  expect(metOf(S, c, 'white')).toEqual({ f: 'white', h: 1, p: 2, s: 2 });
  for (const x of [{ share: false }, { pid: 'maya' }, { flags: ['a'] }]) expect(metOf({ ...S, ...x }, c, 'white')).toBe(null);
  const sent = [], fetcher = async (u, o) => { sent.push(o.body); return { json: async () => ({ w: 3 }) }; };
  expect(await shareStart(S, c, fetcher)).toBe(3); expect(shareMet(S, c, 'hot', null, fetcher)).toBe(false); expect(shareMet(S, c, 'hot', 3, fetcher)).toBe(true); expect(sent).toEqual(['{"kind":"start","p":2,"s":2}', '{"kind":"met","f":"hot","h":1,"p":2,"s":2,"w":3}']);
});
it('the screen says it is a simulation at every week', () => { for (let w = 0; w < 16; w++) expect(renderToString(<Lab S={{}} up={() => {}} go={() => {}} initialWeek={w} />)).toContain('Simulation'); });
