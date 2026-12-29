/* The product database: only L'Oréal Dermatological Beauty. Names, lines and links were read on the brands' US sites on Dec 29, 2026.
   No prices, no stock and no claims: a link takes the person to the brand. Demo list, not the full range. */
import { using, fit, gap, share, openShare } from './pass.js';
const L = 'https://www.laroche-posay.us', V = 'https://www.vichyusa.com', C = 'https://www.cerave.com', S = 'https://www.skinceuticals.com';
const T = [
  ['lrp-tol-clean', 'La Roche-Posay', 'Toleriane', 'Toleriane Hydrating Gentle Cleanser', 'cleanser', L + '/our-products/product-line/toleriane'],
  ['lrp-tol-moist', 'La Roche-Posay', 'Toleriane', 'Toleriane Double Repair Moisturizer', 'moist', L + '/our-products/product-line/toleriane'],
  ['lrp-hyalu', 'La Roche-Posay', 'Hyalu B5', 'Hyalu B5 Hyaluronic Acid Serum', 'ha', L + '/our-products/face/face-serum/hyalu-b5-pure-hyaluronic-acid-serum-hyaluB5serum.html'],
  ['lrp-cica', 'La Roche-Posay', 'Cicaplast', 'Cicaplast Balm B5+', 'calm', L + '/our-products'],
  ['lrp-anth', 'La Roche-Posay', 'Anthelios', 'Anthelios UVAir Serum Sunscreen', 'spf', L + '/offers/exclusive-value-sets/daily-hydration-dose-routine-3606000676916.html'],
  ['lrp-mela', 'La Roche-Posay', 'Mela B3', 'Mela B3 Dark Spot Serum', 'nia', L + '/our-products'],
  ['lrp-vc', 'La Roche-Posay', 'Vitamin C', 'Vitamin C12 Serum', 'vc', L + '/shop-by-concern/skin-concern.html'],
  ['lrp-ret', 'La Roche-Posay', 'Retinol B3', 'Retinol B3 Serum', 'ret', L + '/shop-by-concern/skin-concern.html'],
  ['lrp-ada', 'La Roche-Posay', 'Effaclar', 'Effaclar Adapalene Gel 0.1%', 'ret', L + '/our-products'],
  ['cer-clean', 'CeraVe', 'Cleansers', 'Hydrating Facial Cleanser', 'cleanser', C + '/skincare/cleansers/hydrating-facial-cleanser'],
  ['cer-daily', 'CeraVe', 'Moisturizers', 'Daily Moisturizing Lotion', 'moist', C + '/skincare/moisturizers/daily-moisturizing-lotion'],
  ['cer-cream', 'CeraVe', 'Moisturizers', 'Moisturizing Cream', 'moist', C],
  ['cer-pm', 'CeraVe', 'AM and PM', 'PM Facial Moisturizing Lotion', 'moist', C + '/skincare/moisturizers/pm-facial-moisturizing-lotion'],
  ['cer-am', 'CeraVe', 'AM and PM', 'AM Facial Moisturizing Lotion SPF 50', 'spf', C + '/skincare/moisturizers/facial-moisturizers/am-facial-moisturizing-lotion-spf-50'],
  ['cer-ha', 'CeraVe', 'Serums', 'Hydrating Hyaluronic Acid Serum', 'ha', C],
  ['cer-heal', 'CeraVe', 'Balms', 'Healing Ointment', 'calm', C],
  ['vic-clean', 'Vichy', 'Pureté Thermale', 'Pureté Thermale Gel Cleanser', 'cleanser', V + '/skin-care/skin-care-product-type'],
  ['vic-89', 'Vichy', 'Minéral 89', 'Minéral 89 Daily Booster', 'ha', V + '/skin-care/mineral-89-hydrating-and-plumping-serum-mineral89.html'],
  ['vic-89c', 'Vichy', 'Minéral 89', 'Minéral 89 72H Moisture Cream', 'moist', V + '/skin-care/skin-care-product-type'],
  ['vic-spf', 'Vichy', 'Capital Soleil', 'Capital Soleil UV-Age Daily SPF 60', 'spf', V + '/gift-guide.html'],
  ['vic-vc', 'Vichy', 'LiftActiv', 'LiftActiv 16% Vitamin C Serum', 'vc', V + '/skin-care'],
  ['skc-clean', 'SkinCeuticals', 'Cleanse', 'Gentle Cleanser', 'cleanser', S + '/skin-care'],
  ['skc-vc', 'SkinCeuticals', 'Prevent', 'C E Ferulic', 'vc', S],
  ['skc-ha', 'SkinCeuticals', 'Correct', 'H.A. Intensifier Multi-Glycan', 'ha', S],
  ['skc-tlr', 'SkinCeuticals', 'Correct', 'Triple Lipid Restore 2:4:2', 'moist', S + '/skin-care'],
  ['skc-spf', 'SkinCeuticals', 'Protect', 'Physical Fusion UV Defense SPF 50', 'spf', S + '/skin-care'],
  ['skc-ret', 'SkinCeuticals', 'Correct', 'Retinol 0.3', 'ret', S],
];
export const STORE = T.map(([id, brand, line, name, kind, url]) => ({ id, brand, line, name, kind, url })), byId = id => STORE.find(x => x.id === id) || null;
/* Products that the brand itself puts in one routine, with the page that says so. */
export const SETS = [
  { id: 'lrp', brand: 'La Roche-Posay', items: ['lrp-tol-clean', 'lrp-cica', 'lrp-anth'], url: L + '/offers/exclusive-value-sets/daily-hydration-dose-routine-3606000676916.html' },
  { id: 'vic', brand: 'Vichy', items: ['vic-clean', 'vic-vc', 'vic-89', 'vic-spf'], url: V + '/whats-new/online-exclusives/skin-care-starter-set-skincarestarterset.html' },
  { id: 'cer', brand: 'CeraVe', items: ['cer-clean', 'cer-am', 'cer-pm'], url: C + '/skincare/moisturizers/am-facial-moisturizing-lotion-with-sunscreen' },
  { id: 'skc', brand: 'SkinCeuticals', items: ['skc-vc', 'skc-ha', 'skc-tlr', 'skc-spf'], url: S + '/live/2025/cyber-monday-exclusive.html' },
];
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim(), GENERIC = new Set('serum cream lotion cleanser facial face gel skin daily with and the hydrating moisturizing gentle'.split(' '));
/* Which product of the list is this? Only when its own words are there; when two fit equally well, none. */
export function find(name) {
  const w = new Set(norm(name).split(' ').filter(Boolean)); if (!w.size) return null; const exact = STORE.find(x => norm(x.name) === norm(name) || (name.length >= 30 && norm(x.name).startsWith(norm(name)))); if (exact) return exact;
  const s = STORE.map(x => { const all = [...new Set(norm(x.name).split(' '))], own = all.filter(k => !GENERIC.has(k)), hit = all.filter(k => w.has(k)).length, mine = own.filter(k => w.has(k)).length, b = norm(x.brand).split(' ').some(k => k.length > 2 && w.has(k)); return { x, n: hit / all.length + (b ? .2 : 0), ok: own.length ? mine / own.length >= .6 && hit / all.length >= .5 : b && hit === all.length }; }).filter(o => o.ok).sort((a, b) => b.n - a.n);
  return s.length && (s.length === 1 || s[0].n - s[1].n > .05) ? s[0].x : null;
}
export const search = q => { const w = norm(q).split(' ').filter(Boolean); return w.length ? STORE.filter(x => w.every(k => norm(`${x.brand} ${x.line} ${x.name}`).includes(k))) : []; };

/* A, B, C, D: the four plain steps of a routine. Actives are never on this list: those are for a professional to bring up. */
export const STEPS = [['clean', ['cleanser']], ['water', ['moist', 'calm']], ['sun', ['spf']], ['serum', ['ha']]];
export const stepsOf = p => STEPS.map(([id, kinds]) => ({ id, kinds, have: using(p).filter(i => kinds.includes(i.kind)) }));
/* What the person did, in plain counts. It never says what the skin did. */
export function facts(p, day) { const l = Object.keys(p.feel).filter(d => d <= day && gap(d, day) < 14).sort().slice(-7).map(d => p.feel[d]); return { notes: l.length, good: l.filter(n => n >= 4).length, rough: l.length >= 3 && l.slice(-3).every(n => n <= 2) }; }
/* The next product worth showing, or null. Rules, in order: nothing while the skin feels bad; the clinic's date and the person's own "no, thanks" come first;
   a basic step before an extra; and what the brand itself puts next to what they already use before anything else. */
export function next(p, day) {
  if (using(p).length < 2 || facts(p, day).rough) return null;
  const no = p.no || {}, free = s => !s.kinds.some(k => no[k] && gap(no[k], day) < 60), all = stepsOf(p), s = all.find(x => !x.have.length && free(x) && x.kinds.some(k => ['fits', 'crowd'].includes(fit(p, k, day).v))); if (!s) return null;
  const mine = using(p).map(i => find(i.name)).filter(Boolean), brands = mine.map(x => x.brand), rank = x => { const set = SETS.find(g => g.items.includes(x.id) && mine.some(m => g.items.includes(m.id))); return { x, set: set || null, same: brands.includes(x.brand), n: (set ? 4 : 0) + (mine.some(m => m.line === x.line && m.brand === x.brand) ? 2 : 0) + (brands.includes(x.brand) ? 1 : 0) }; };
  const l = STORE.filter(x => s.kinds.includes(x.kind)).map(rank).sort((a, b) => b.n - a.n), pick = l[0], seen = new Set([pick.x.brand]), others = l.slice(1).filter(o => !seen.has(o.x.brand) && seen.add(o.x.brand)).slice(0, 2);
  return { step: s.id, extra: s.id === 'serum', pick, others, own: using(p).filter(i => all.some(a => a.have.includes(i))) };
}
export const complete = p => stepsOf(p).slice(0, 3).every(s => s.have.length);
/* A product we know travels in the QR as its short id, so a full bag still scans. */
export const shareBag = (p, day, o) => share({ ...p, items: p.items.map(i => { const x = find(i.name); return x && x.name === i.name ? { ...i, name: '~' + x.id } : i; }) }, day, o);
export function openBag(t, today) { const o = openShare(t, today); return o.ok ? { ...o, p: { ...o.p, items: o.p.items.map(i => { const x = i.name[0] === '~' && byId(i.name.slice(1)); return x ? { ...i, name: x.name } : i; }) } } : o; }
