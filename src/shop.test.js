import { describe, it, expect, vi, afterEach } from 'vitest';
import { shelfLines, onRequestPost } from '../functions/api/sheet.js';
import { onRequestGet } from '../functions/api/barcode.js';
import { race } from '../server/race.js';
import { mend, blank } from './pass.js';
afterEach(() => vi.unstubAllGlobals());
const rq = b => new Request('https://x.test/api/sheet', { method: 'POST', headers: { origin: 'https://x.test', 'content-type': 'application/json', 'cf-connecting-ip': Math.random() + '' }, body: JSON.stringify(b) }), IMG = 'data:image/jpeg;base64,AAAA';
describe('reading a shelf without guessing', () => {
  it('keeps a line only with a brand, a name and what the pack looks like', () => { expect(shelfLines('CeraVe | Moisturizing Cream | white\n2. CeraVe | CeraVe PM Lotion | white\nOrigins |  | green\nNARS | not visible | black\nVichy\nLAB SERIES | LAB SERIES | white\nCeraVe | Moisturizing Cream | blue')).toBe('CeraVe Moisturizing Cream\nCeraVe PM Lotion'); });
  it('throws away the long list a model writes when it cannot see: found with a real photo of a mesh pouch, Dec 29', () => { const brands = ['LAB SERIES', 'The Face Shop', 'Dr. Jart+', 'NO7', 'Pixi', 'NARS', 'Origins', 'Garnier', 'Vichy', 'Skinfood', 'Neutrogena', 'Olay', 'Clinique', 'Caudalie', 'Lancome']; expect(shelfLines(brands.map(b => b + ' | Cream | white').join('\n'))).toBe(null); expect(shelfLines(brands.join('\n'))).toBe(null); expect(shelfLines('NO_TEXT')).toBe(null); });
  it('the server says it could not read instead of passing guesses on', async () => { const r = await onRequestPost({ request: rq({ image: IMG, kind: 'shelf' }), env: { AI: { run: async () => ({ response: 'Vichy\nNARS\nOrigins' }) } } }); expect(r.status).toBe(502); });
  it('a second try asks the other model first', async () => { const seen = []; const env = { AI: { run: async m => { seen.push(m); return { response: 'CeraVe | Moisturizing Cream | white' }; } } }; await onRequestPost({ request: rq({ image: IMG, kind: 'shelf' }), env }); await onRequestPost({ request: rq({ image: IMG, kind: 'shelf', again: true }), env }); expect(seen.length).toBe(2); expect(seen[0]).not.toBe(seen[1]); });
});
describe('a slow model does not make a person wait', () => {
  const later = (v, ms) => () => new Promise(r => setTimeout(() => r(v), ms));
  it('the second one starts and wins', async () => { const r = await race([{ name: 'a', run: later('A', 400) }, { name: 'b', run: later('B', 20) }], v => v, 40); expect(r).toEqual({ value: 'B', by: 'b' }); });
  it('the second is not asked when the first is quick', async () => { let n = 0; const r = await race([{ name: 'a', run: later('A', 5) }, { name: 'b', run: async () => { n++; return 'B'; } }], v => v, 60); await later(0, 90)(); expect(r.by).toBe('a'); expect(n).toBe(0); });
  it('falls over at once on an error, and gives up in time', async () => { const bad = async () => { throw new Error('down'); }; expect((await race([{ name: 'a', run: bad }, { name: 'b', run: later('B', 5) }], v => v, 5000)).by).toBe('b'); expect((await race([{ name: 'a', run: bad }, { name: 'b', run: bad }], v => v)).errs.length).toBe(2); expect((await race([{ name: 'a', run: later('A', 500) }], v => v, 10, 50)).errs).toContain('too slow'); });
});
describe('a barcode that is not on our list', () => {
  const ask = (code, h = {}) => onRequestGet({ request: new Request('https://x.test/api/barcode?code=' + code, { headers: { 'cf-connecting-ip': Math.random() + '', ...h } }) });
  it('asks the open database once, for one code, and cleans what comes back', async () => { let url = '', ua = ''; vi.stubGlobal('fetch', async (u, o) => { url = u; ua = o.headers['user-agent']; return new Response(JSON.stringify({ product: { product_name: '  Soft <b>Cream</b> ', brands: 'Nivea, Beiersdorf' } })); }); const r = await ask('4005808155828'); expect(url).toContain('/product/4005808155828.json'); expect(ua).toContain('REBOUND'); expect(await r.json()).toEqual({ name: 'Soft b Cream /b', brand: 'Nivea' }); });
  it('says so when it is not there, is a wrong number, or comes from another site', async () => { vi.stubGlobal('fetch', async () => new Response('{"status":0}', { status: 404 })); expect((await ask('4005808155828')).status).toBe(404); expect((await ask('4005808155829')).status).toBe(400); expect((await ask('4005808155828', { 'sec-fetch-site': 'cross-site' })).status).toBe(403); vi.stubGlobal('fetch', async () => { throw new Error('x'); }); expect((await ask('4005808155828')).status).toBe(502); });
});
it('an order survives storage and junk does not', () => { const p = mend({ ...blank(), cart: ['lrp-anth', 'lrp-anth', 5, '<x>'], orders: [{ day: '2026-12-29', items: ['cer-ha'], in: true }, { day: 'x', items: ['cer-ha'] }, { day: '2026-12-29', items: [] }] }); expect(p.cart).toEqual(['lrp-anth']); expect(p.orders).toEqual([{ day: '2026-12-29', items: ['cer-ha'], in: true }]); });
