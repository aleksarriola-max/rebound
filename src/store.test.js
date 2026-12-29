import { describe, it, expect } from 'vitest';
import { STORE, SETS, ean, byEan, find, search, next, complete, facts, byId } from './store.js';
import { KINDS, blank, addItem, add, demo, mend } from './pass.js';
const T = '2026-12-29', LDB = ['La Roche-Posay', 'CeraVe', 'Vichy', 'SkinCeuticals', 'Skinbetter Science'];
const mk = (...ids) => ids.reduce((p, id) => addItem(p, { ...byId(id) }, add(T, -30)), blank());
describe('the product list', () => {
  it('is only L’Oréal Dermatological Beauty, with an official link and a known kind', () => { for (const x of STORE) { expect(LDB).toContain(x.brand); expect(KINDS[x.kind], x.id).toBeTruthy(); expect(x.url).toMatch(/^https:\/\/www\.(laroche-posay\.us|vichyusa\.com|cerave\.com|skinceuticals\.com)/); } expect(new Set(STORE.map(x => x.id)).size).toBe(STORE.length); });
  it('brand routines hold real entries of that brand', () => { for (const s of SETS) for (const i of s.items) expect(byId(i).brand).toBe(s.brand); });
  it('recognises what a label says, and admits when it cannot', () => { expect(find('La Roche-Posay Toleriane Double Repair Face Moisturizer').id).toBe('lrp-tol-moist'); expect(find('VICHY MINERAL 89 Hydrating & Plumping Daily Booster').id).toBe('vic-89'); expect(find('CeraVe Hydrating Facial Cleanser').id).toBe('cer-clean'); expect(find('Cream')).toBe(null); expect(find('Hydrating serum')).toBe(null); expect(find('')).toBe(null); });
  it('finds itself by its own name', () => { for (const x of STORE) expect(find(x.name).id).toBe(x.id); });
  it('searches by brand, line or name, with or without accents', () => { expect(search('toleriane').length).toBeGreaterThan(8); expect(search('mineral 89').every(x => x.name.includes('Minéral 89'))).toBe(true); expect(search('zzz')).toEqual([]); });
});
describe('barcodes and size', () => {
  it('holds at least 150 products and no repeated names or codes', () => { expect(STORE.length).toBeGreaterThanOrEqual(150); expect(new Set(STORE.map(x => x.name)).size).toBe(STORE.length); const e = STORE.map(x => x.ean).filter(Boolean); expect(new Set(e).size).toBe(e.length); for (const x of STORE) expect(x.name.length).toBeLessThanOrEqual(48); });
  it('every code on the list is a real one: its last digit adds up', () => { for (const x of STORE) if (x.ean) expect(ean(x.ean), x.id).toBe(x.ean); });
  it('finds by code with 12 or 13 digits, and refuses a wrong digit', () => { expect(byEan('3337875694469').id).toBe('lrp-ret'); expect(byEan('0883140012993').id).toBe('lrp-an-60'); expect(byEan('883140012993').id).toBe('lrp-an-60'); expect(byEan('3337875694468')).toBe(null); expect(ean('12')).toBe(null); expect(ean('')).toBe(null); });
  it('what packs really say', () => { expect(find('CeraVe Moisturizing Cream').id).toBe('cer-cream'); expect(find('CeraVe Skin Renewing Night Cream').id).toBe('cer-night'); expect(find('CeraVe PM Facial Moisturizing Lotion Ultra Lightweight').id).toBe('cer-pm'); expect(find('CeraVe Foaming Facial Cleanser for normal to oily skin').id).toBe('cer-foam'); expect(find('Aveeno ultra-calming foaming cleanser')).toBe(null); expect(find('Cetaphil Gentle Skin Cleanser')).toBe(null); expect(find('equate beauty Gentle Skin Cleanser')).toBe(null); });
});
describe('what is missing', () => {
  it('A and B of one brand: C is the one the brand itself puts next to them, and other brands are offered too', () => { const n = next(mk('lrp-tol-clean', 'lrp-tol-moist'), T); expect(n.step).toBe('sun'); expect(n.pick.x.id).toBe('lrp-anth'); expect(n.pick.set.id).toBe('lrp'); expect(n.others.length).toBe(2); for (const o of n.others) expect(o.x.brand).not.toBe('La Roche-Posay'); });
  it('a basic step goes before an extra, and the extra says so', () => { expect(next(mk('cer-clean', 'cer-am'), T).step).toBe('water'); const n = next(mk('vic-clean', 'vic-89c', 'vic-spf'), T); expect(n.step).toBe('serum'); expect(n.extra).toBe(true); expect(n.pick.x.id).toBe('vic-89'); });
  it('sells nothing when nothing is missing', () => { const p = mk('vic-clean', 'vic-89c', 'vic-spf', 'vic-89'); expect(next(p, T)).toBe(null); expect(complete(p)).toBe(true); });
  it('sells nothing on bad days', () => { const p = mk('lrp-tol-clean', 'lrp-tol-moist'); for (const n of [0, 1, 2]) p.feel[add(T, -n)] = 2; expect(facts(p, T).rough).toBe(true); expect(next(p, T)).toBe(null); });
  it('a "no, thanks" is kept for 60 days and moves on', () => { const p = mend({ ...mk('lrp-tol-clean', 'lrp-tol-moist'), no: { spf: add(T, -10) } }); expect(next(p, T).step).toBe('serum'); expect(next({ ...p, no: { spf: add(T, -61) } }, T).step).toBe('sun'); });
  it('does not suggest what is already on its way', () => { const p = { ...mk('lrp-tol-clean', 'lrp-tol-moist'), orders: [{ day: T, items: ['lrp-anth'] }] }; expect(next(p, T).step).toBe('serum'); expect(next({ ...p, orders: [{ ...p.orders[0], in: true }] }, T).step).toBe('sun'); });
  it('never pushes an active', () => { for (const a of STORE) for (const b of STORE) { const n = next(mk(a.id, b.id), T); if (n) for (const o of [n.pick, ...n.others]) expect(KINDS[o.x.kind].active).toBeFalsy(); } });
  it('says nothing about a bag with one product, and Maya’s bag shows the idea', () => { expect(next(mk('cer-clean'), T)).toBe(null); expect(next(demo(T), T).step).toBe('sun'); });
});
