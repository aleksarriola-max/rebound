/* The product database: only L'Oréal Dermatological Beauty. The list itself is in catalog.js.
   No stock and no claims: a link takes the person to the brand. */
import { CATALOG_LDB } from './catalog.js';
import { using, fit, gap, share, openShare } from './pass.js';
const L = 'https://www.laroche-posay.us', V = 'https://www.vichyusa.com', C = 'https://www.cerave.com', S = 'https://www.skinceuticals.com';
export const STORE = CATALOG_LDB, byId = id => STORE.find(x => x.id === id) || null;
/* Products that the brand itself puts in one routine, with the page that says so. */
export const SETS = [
  { id: 'lrp', brand: 'La Roche-Posay', items: ['lrp-tol-clean', 'lrp-cica', 'lrp-anth'], url: L + '/offers/exclusive-value-sets/daily-hydration-dose-routine-3606000676916.html' },
  { id: 'vic', brand: 'Vichy', items: ['vic-clean', 'vic-vc', 'vic-89', 'vic-spf'], url: V + '/whats-new/online-exclusives/skin-care-starter-set-skincarestarterset.html' },
  { id: 'cer', brand: 'CeraVe', items: ['cer-clean', 'cer-am', 'cer-pm'], url: C + '/skincare/moisturizers/am-facial-moisturizing-lotion-with-sunscreen' },
  { id: 'skc', brand: 'SkinCeuticals', items: ['skc-vc', 'skc-ha', 'skc-tlr', 'skc-spf'], url: S + '/live/2025/cyber-monday-exclusive.html' },
];
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim(), PLAIN = new Set('vitamin c retinol acid hyaluronic eye spf mineral sunscreen 10 0 3 5 lip balm toner mist gel oil water'.split(' ')), NOISE = new Set('oz fl ml g the and with for by laboratoire dermatologique laboratoires new skin normal dry oily sensitive broad spectrum'.split(' ')), BRANDS = [...new Set(STORE.map(x => x.brand))], GENERIC = new Set('serum cream lotion cleanser facial face gel skin daily with and the hydrating moisturizing gentle night day'.split(' '));
/* Which product of the list is this? Only when its own words are there; when two fit equally well, none. */
export function find(name) {
  const w = new Set(norm(name).split(' ').filter(Boolean)); if (!w.size) return null; const exact = STORE.find(x => norm(x.name) === norm(name) || (name.length >= 30 && norm(x.name).startsWith(norm(name)))); if (exact) return exact;
  const said = BRANDS.find(b => norm(b).split(' ').every(k => w.has(k))), q = [...w].filter(k => !NOISE.has(k) && !(said && norm(said).split(' ').includes(k)));
  const s = STORE.filter(x => !said || x.brand === said).map(x => { const all = [...new Set(norm(x.name).split(' '))], own = all.filter(k => !GENERIC.has(k)), has = k => w.has(k), hit = all.filter(has).length, mine = own.filter(has).length; return { x, n: hit / all.length * .6 + (q.length ? q.filter(k => all.includes(k)).length / q.length : 0) * .4, ok: (said || own.some(k => has(k) && !PLAIN.has(k))) && (said || !q.length || q.filter(k => all.includes(k)).length / q.length >= .75) && (own.length ? mine / own.length >= .6 && hit / all.length >= .5 : !!said && hit === all.length) }; }).filter(o => o.ok).sort((a, b) => b.n - a.n);
  if (s.length) return s.length === 1 || s[0].n - s[1].n > .04 ? s[0].x : null;
  /* a pack often shows a shorter name: taken only when every word fits one product of that brand and no other */
  const left = q.filter(k => k !== 'sunscreen' && k.length > 1), short = said && left.length > 1 ? STORE.filter(x => x.brand === said && left.every(k => norm(x.name).split(' ').includes(k))) : [];
  return short.length === 1 ? short[0] : null;
}
/* A barcode as scanned or typed: 8 to 14 digits with a right last digit. */
export function ean(t) { const d = String(t || '').replace(/\D/g, ''); if (d.length < 8 || d.length > 14) return null; const p = d.padStart(14, '0'), n = [...p].slice(0, 13).reduce((a, c, i) => a + c * (i % 2 ? 1 : 3), 0); return (10 - (n % 10)) % 10 === +p[13] ? p.slice(1) : null; }
export const byEan = t => { const e = ean(t); return (e && STORE.find(x => x.ean === e)) || null; };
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
  const no = p.no || {}, coming = (p.orders || []).filter(o => !o.in).flatMap(o => o.items).map(byId).filter(Boolean).map(x => x.kind), free = s => !s.kinds.some(k => coming.includes(k)) && !s.kinds.some(k => no[k] && gap(no[k], day) < 60), all = stepsOf(p), s = all.find(x => !x.have.length && free(x) && x.kinds.some(k => ['fits', 'crowd'].includes(fit(p, k, day).v))); if (!s) return null;
  const mine = using(p).map(i => find(i.name)).filter(Boolean), brands = mine.map(x => x.brand), rank = x => { const set = SETS.find(g => g.items.includes(x.id) && mine.some(m => g.items.includes(m.id))); return { x, set: set || null, same: brands.includes(x.brand), n: (set ? 4 : 0) + (mine.some(m => m.line === x.line && m.brand === x.brand) ? 2 : 0) + (brands.includes(x.brand) ? 1 : 0) }; };
  const l = STORE.filter(x => s.kinds.includes(x.kind)).map(rank).sort((a, b) => b.n - a.n), pick = l[0], seen = new Set([pick.x.brand]), others = l.slice(1).filter(o => !seen.has(o.x.brand) && seen.add(o.x.brand)).slice(0, 2);
  return { step: s.id, extra: s.id === 'serum', pick, others, own: using(p).filter(i => all.some(a => a.have.includes(i))) };
}
export const complete = p => stepsOf(p).slice(0, 3).every(s => s.have.length);
/* A product we know travels in the QR as its short id, so a full bag still scans. */
export const shareBag = (p, day, o) => share({ ...p, items: p.items.map(i => { const x = find(i.name); return x && x.name === i.name ? { ...i, name: '~' + x.id } : i; }) }, day, o);
export function openBag(t, today) { const o = openShare(t, today); return o.ok ? { ...o, p: { ...o.p, items: o.p.items.map(i => { const x = i.name[0] === '~' && byId(i.name.slice(1)); return x ? { ...i, name: x.name } : i; }) } } : o; }
