import { it, expect } from 'vitest';
import { expectFor, GUIDES, expectLine } from './expect.js';
import { reportText, maybeSerious, addBusinessDays, OUTCOMES } from './report.js';
import { simulate, table, MIN_GROUP } from './brandsim.js';
import { kitOf } from './components/Kit.jsx';
import { routeQuestion } from './room.js';
import { checkText, ctxFor } from './guards.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));

it('"is this normal?" is never answered yes or no, in three languages, for everyone', () => {
  for (const pid of ['maya', 'jordan', 'samuel']) for (const q of ['is this normal?', '¿es normal que se vea así?', "c'est normal ?", 'is my skin normal']) {
    const c = ctx(pid, 9), r = routeQuestion(q, c, 9); expect(r, q).toMatchObject({ verdict: 'ask', special: 'normal' });
    expect(r.answer).not.toMatch(/\byes\b|\bsí,|\boui\b|normal/i); expect(checkText(r.answer, ctxFor(c, 9)).findings, pid + q + r.answer).toEqual([]);
  }
});
it('but a warning sign or a product in the same question wins', () => {
  const c = ctx('maya', 9);
  expect(routeQuestion('is it normal that it is oozing?', c, 9).verdict).toBe('call'); expect(routeQuestion('¿es normal que me duela más que ayer? me duele más', c, 9).verdict).toBe('call');
  expect(routeQuestion('is it normal to use retinol now?', c, 9).verdict).toBe('wait');
});
it('guides: a type is never guessed, and past the range it says so', () => {
  expect(expectFor('Chemical peel', 10).map(g => [g.k, g.past])).toEqual([['Light peel', true], ['Medium peel', false], ['Deep peel', false]]);
  for (const list of Object.values(GUIDES)) for (const g of list) expect(g.src.u).toMatch(/^https:/); expect(expectLine('Injectable', 'en')).toBe('');
});
it('a product report never blames the product, and holds only what was chosen', () => {
  const c = ctx('maya', 9), base = { product: 'X', brand: 'Y', outcomes: ['burn'], start: '2026-12-20', still: true, words: '', c, day: 9 };
  expect(reportText(base)).toMatch(/do not know whether the product caused/); expect(reportText(base)).not.toMatch(/microneedling|Maya|Fitz/i); expect(reportText({ ...base, shareProc: true })).toMatch(/microneedling 9 days/);
  expect([maybeSerious(['mild']), maybeSerious(['mild', 'burn']), maybeSerious([])]).toEqual([false, true, false]); expect(OUTCOMES.length).toBe(7);
});
it('15 business days skip weekends', () => { expect(addBusinessDays(new Date(2026, 11, 23), 15).toDateString()).toBe('Wed Jan 13 2027'); expect(addBusinessDays(new Date(2026, 11, 25), 1).toDateString()).toBe('Mon Dec 28 2026'); });
it('the brand never sees a small group, nor one it could work out', () => {
  const rows = simulate(INIT, viewOf); expect(rows.length).toBe(600);
  for (const pid of ['maya', 'jordan', 'samuel']) for (const s of [0, 1, 2]) for (const x of table(rows.filter(r => r.pid === pid && r.skin === s), r => r.topic)) expect(x.n === null || x.n >= MIN_GROUP).toBe(true);
  const t = table([...Array(50).fill('a'), ...Array(30).fill('b'), ...Array(5).fill('c')], x => x); expect(t).toEqual([{ k: 'a', n: 50 }, { k: 'b', n: null }, { k: 'c', n: null }]);
});
it('someone who has the four basics is told to buy nothing', () => expect(kitOf(ctx('maya', 9)).every(x => x.own)).toBe(true));
it('a sheet mask is not a clay mask', () => {
  const c = ctx('maya', 9);
  for (const q of ['can I use a sheet mask?', '¿puedo usar una mascarilla de tela?', 'un masque en tissu ce soir ?']) expect(routeQuestion(q, c, 9).verdict, q).toBe('ask');
  expect(routeQuestion('can I use my clay mask?', c, 9).verdict).toBe('wait'); expect(routeQuestion('una mascarilla de arcilla', c, 9).verdict).toBe('wait');
});
