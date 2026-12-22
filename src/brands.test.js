import { it, expect } from 'vitest';
import { SHELF_T, WI_T, CATALOG } from './data.js';

// Brandstorm 2027 is run with L'Oréal Dermatological Beauty: only its five brands appear in the app.
const LDB = ['La Roche-Posay', 'CeraVe', 'Vichy', 'SkinCeuticals', 'Skinbetter Science'];
const OTHERS = /ordinary|differin|galderma|paula|kiehl|generic|cetaphil|neutrogena|bioderma|av[eè]ne/i;

it('every shelf product is from a L\'Oréal Dermatological Beauty brand', () => {
  for (const p of SHELF_T) expect([p.name, LDB.includes(p.brand)]).toEqual([p.name, true]);
});
it('every catalogue product is from a L\'Oréal Dermatological Beauty brand', () => {
  for (const [n, b] of CATALOG) expect([n, LDB.includes(b)]).toEqual([n, true]);
});
it('no other company is named in product text', () => {
  for (const w of WI_T) expect([w.id, OTHERS.test(w.sub)]).toEqual([w.id, false]);
  for (const p of SHELF_T) expect([p.id, OTHERS.test(p.name + ' ' + p.r)]).toEqual([p.id, false]);
});
it('all five brands are represented somewhere', () => {
  const used = new Set([...SHELF_T.map(p => p.brand), ...CATALOG.map(c => c[1])]);
  for (const b of LDB) expect([b, used.has(b)]).toEqual([b, true]);
});
