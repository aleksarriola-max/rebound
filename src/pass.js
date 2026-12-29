/* The skin passport: what someone puts on, stamped the day they do it, and what their own notes say since.
   Plain rules on plain data. Nothing here says a product works: it compares how skin felt before and after,
   and says so when that cannot be told. The numbers of days are our demo rules, not clinical ones. */
import { checkOf } from './passcode.js';
export const KINDS = {
  cleanser: { en: 'Cleanser', es: 'Limpiador', slot: ['AM', 'PM'], c: '#8FC7E8' }, moist: { en: 'Moisturizer', es: 'Crema hidratante', slot: ['AM', 'PM'], c: '#F4A6B7' }, calm: { en: 'Calming cream', es: 'Crema calmante', slot: ['PM'], c: '#7CCDBE' },
  spf: { en: 'Sunscreen', es: 'Protector solar', slot: ['AM'], c: '#F6B93B' }, ha: { en: 'Hydrating serum', es: 'Suero hidratante', slot: ['AM'], c: '#7FA8F0' },
  vc: { en: 'Vitamin C', es: 'Vitamina C', slot: ['AM'], c: '#F58B3C', active: 1 }, nia: { en: 'Niacinamide', es: 'Niacinamida', slot: ['AM', 'PM'], c: '#A98BE0', active: 1 },
  ret: { en: 'Retinoid', es: 'Retinoide', slot: ['PM'], c: '#D9702A', active: 1 }, aha: { en: 'AHA acid', es: 'Ácido AHA', slot: ['PM'], c: '#8DBB4C', active: 1 }, bha: { en: 'Salicylic acid', es: 'Ácido salicílico', slot: ['PM'], c: '#4FA3A0', active: 1 },
  bpo: { en: 'Benzoyl peroxide', es: 'Peróxido de benzoilo', slot: ['PM'], c: '#E0596B', active: 1 }, mask: { en: 'Mask or scrub', es: 'Mascarilla o exfoliante', slot: ['PM'], c: '#B78A66', active: 1 }, other: { en: 'Something else', es: 'Otro', slot: ['PM'], c: '#A99AA5', active: 1 },
  eye: { en: 'Eye cream', es: 'Contorno de ojos', slot: ['PM'], c: '#B79BEA', active: 1 }, toner: { en: 'Toner or mist', es: 'Tónico o bruma', slot: ['AM', 'PM'], c: '#79BFCB', active: 1 }, lip: { en: 'Lip balm', es: 'Bálsamo labial', slot: ['AM', 'PM'], c: '#E27C7C' },
};
export const KEYS = Object.keys(KINDS), MIN_USES = 10, MIN_NOTES = 5, ALONE = 14, QUIET = 28;
const DAY = 864e5, p2 = n => String(n).padStart(2, '0');
/* a night that runs past midnight still belongs to the day it began: the page turns at 4 in the morning */
export const pageDay = (n = Date.now()) => iso(new Date(n - 4 * 36e5));
export const iso = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const num = s => Math.round(Date.parse(s + 'T00:00:00Z') / DAY), back = n => new Date(n * DAY).toISOString().slice(0, 10);
export const add = (s, n) => back(num(s) + n), gap = (a, b) => num(b) - num(a);
export const blank = () => ({ v: 1, items: [], stamps: {}, feel: {}, proc: null });
const isDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && back(num(s)) === s;
const clean = t => String(t || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 48);
let seq = 0; const newId = () => 'p' + Date.now().toString(36) + (seq++).toString(36);

/* Whatever was stored or edited, only a passport of the right shape comes back. */
export function mend(x) {
  const o = blank(); if (!x || typeof x !== 'object') return o; const ids = new Set();
  for (const i of Array.isArray(x.items) ? x.items.slice(0, 24) : []) {
    if (!i || typeof i.id !== 'string' || ids.has(i.id) || !KINDS[i.kind] || !clean(i.name)) continue; ids.add(i.id);
    const slot = (Array.isArray(i.slot) ? i.slot : []).filter(s => s === 'AM' || s === 'PM');
    o.items.push({ id: i.id.slice(0, 24), name: clean(i.name), kind: i.kind, slot: slot.length ? [...new Set(slot)] : KINDS[i.kind].slot, since: isDay(i.since) ? i.since : null, by: i.by === 'pro' ? 'pro' : 'me', ...(i.had === true ? { had: true } : {}), ...(isDay(i.end) ? { end: i.end, ...(['yes', 'no'].includes(i.again) ? { again: i.again } : {}) } : {}) });
  }
  for (const [d, s] of Object.entries(x.stamps && typeof x.stamps === 'object' ? x.stamps : {})) if (isDay(d) && s && typeof s === 'object') { const r = {}; for (const k of ['AM', 'PM']) { const l = (Array.isArray(s[k]) ? s[k] : []).filter(i => ids.has(i)); if (l.length) r[k] = [...new Set(l)]; } if (Object.keys(r).length) o.stamps[d] = r; }
  for (const [d, v] of Object.entries(x.feel && typeof x.feel === 'object' ? x.feel : {})) if (isDay(d) && Number.isInteger(v) && v >= 1 && v <= 5) o.feel[d] = v;
  const no = Object.entries(x.no && typeof x.no === 'object' ? x.no : {}).filter(([k, d]) => KINDS[k] && isDay(d)); if (no.length) o.no = Object.fromEntries(no);
  const refs = l => (Array.isArray(l) ? l : []).filter(i => typeof i === 'string' && /^[a-z0-9-]{3,20}$/.test(i)).slice(0, 12), cart = [...new Set(refs(x.cart))]; if (cart.length) o.cart = cart;
  const orders = (Array.isArray(x.orders) ? x.orders : []).filter(q => q && isDay(q.day) && refs(q.items).length).slice(-10).map(q => ({ day: q.day, items: refs(q.items), ...(q.in === true ? { in: true } : {}) })); if (orders.length) o.orders = orders;
  const p = x.proc; if (p && isDay(p.on) && typeof p.name === 'string') o.proc = { name: clean(p.name), on: p.on, until: Object.fromEntries(Object.entries(p.until && typeof p.until === 'object' ? p.until : {}).filter(([k, v]) => KINDS[k] && Number.isInteger(v) && v >= 1 && v <= 365)) };
  return o;
}
export const addItem = (p, { name, kind, slot, by = 'me', had = false }, day, start = true) => ({ ...p, items: [...p.items, { id: newId(), name: clean(name) || KINDS[kind].en, kind, slot: slot && slot.length ? slot : KINDS[kind].slot, since: start ? day : null, by, ...(had ? { had: true } : {}) }] });
export const using = p => p.items.filter(i => i.since && !i.end), queued = p => p.items.filter(i => !i.since && !i.end);
export const usedOn = (p, id, day, slot) => { const s = p.stamps[day] || {}; return slot ? (s[slot] || []).includes(id) : ['AM', 'PM'].some(k => (s[k] || []).includes(id)); };
export const usesOf = (p, id) => Object.keys(p.stamps).filter(d => usedOn(p, id, d)).length;
export function stamp(p, id, day, slot, on = true) { const s = { ...(p.stamps[day] || {}) }, l = (s[slot] || []).filter(x => x !== id); s[slot] = on ? [...l, id] : l; return { ...p, stamps: { ...p.stamps, [day]: s } }; }

/* May this be used today? After a procedure the clinic's date rules. An active with no date waits for the clinic, never for a guess. */
export function status(p, kind, day) {
  const k = KINDS[kind], q = p.proc; if (!k || !q || !k.active) return { st: 'ok' };
  const n = gap(q.on, day), u = q.until[kind]; if (n < 0) return { st: 'ok' };
  if (u != null) return n < u ? { st: 'sleep', left: u - n, day: u, on: add(q.on, u) } : { st: 'ok' };
  return n < QUIET ? { st: 'ask' } : { st: 'ok' };
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
/* What the person's own notes say since they began. Order matters: anything that makes the comparison unfair comes first. */
export function since(p, item, day) {
  if (!item.since) return { v: 'next' };
  const uses = usesOf(p, item.id), days = Object.keys(p.feel).filter(d => d <= day).sort(), before = days.filter(d => gap(d, item.since) > 0 && gap(d, item.since) <= 14).map(d => p.feel[d]), after = days.filter(d => gap(item.since, d) >= 3).slice(-7).map(d => p.feel[d]);
  const base = { uses, need: MIN_USES, before, after }, twin = p.items.find(o => o.id !== item.id && o.since && Math.abs(gap(o.since, item.since)) < 7), out = p.items.find(o => o.end && Math.abs(gap(o.end, item.since)) < 7);
  if (after.length >= 3 && mean(after.slice(-3)) <= 2) return { ...base, v: 'rough' };
  if (uses < MIN_USES || after.length < MIN_NOTES) return { ...base, v: 'early' };
  if (p.proc && gap(p.proc.on, item.since) > -14 && gap(p.proc.on, item.since) < QUIET) return { ...base, v: 'healing' };
  if (twin || out) return { ...base, v: 'mixed', other: (twin || out).name };
  if (before.length < MIN_NOTES) return { ...base, v: 'nobase' };
  const d = mean(after) - mean(before);
  return { ...base, v: d >= .6 ? 'calmer' : d <= -.6 ? 'worse' : 'same', d: Math.round(d * 10) / 10 };
}
const CLASH = [['vc', 'bpo'], ['ret', 'bpo'], ['ret', 'aha'], ['ret', 'bha'], ['aha', 'bha'], ['ret', 'mask'], ['aha', 'mask'], ['bha', 'mask']];
/* Would this new product fit? One answer, the first that applies: the clinic's date, a repeat, a clash, too much at once, or it fits. */
export function fit(p, kind, day) {
  const s = status(p, kind, day), mine = using(p); if (s.st !== 'ok') return { v: s.st, ...s };
  const same = mine.find(i => i.kind === kind); if (same && kind !== 'other') return { v: 'have', with: same.name };
  const c = mine.find(i => CLASH.some(([a, b]) => (a === kind && b === i.kind) || (b === kind && a === i.kind))); if (c) return { v: 'clash', with: c.name };
  const young = mine.filter(i => !i.had && gap(i.since, day) < ALONE && gap(i.since, day) >= 0).sort((a, b) => (a.since < b.since ? 1 : -1))[0];
  if (young && mine.length > 1 && KINDS[kind].active) return { v: 'crowd', with: young.name, left: ALONE - gap(young.since, day) };
  return { v: 'fits' };
}
/* The basics a passport may be missing. */
export const missing = p => ['cleanser', 'moist', 'spf'].filter(k => !using(p).some(i => i.kind === k || (k === 'moist' && i.kind === 'calm')));
export const streak = (p, day) => { let n = 0, d = day; if (!p.stamps[d]) d = add(d, -1); while (p.stamps[d] && Object.values(p.stamps[d]).some(l => l.length)) { n++; d = add(d, -1); } return n; };

/* The QR. Everything travels after the # of the address, which a browser never sends to a server. No name of the person. */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const V = ['next', 'rough', 'early', 'healing', 'mixed', 'nobase', 'calmer', 'worse', 'same'], bits = s => (s.includes('AM') ? 1 : 0) | (s.includes('PM') ? 2 : 0), slots = b => ['AM', 'PM'].filter((_, i) => b & (1 << i));
const pack = o => { const t = b64(JSON.stringify(o)); return t + '.' + checkOf(t); };
const open = t => { try { const i = String(t).lastIndexOf('.'), b = t.slice(0, i); return t.length < 4000 && i > 0 && checkOf(b) === t.slice(i + 1) ? JSON.parse(un(b)) : null; } catch (e) { return null; } };
export function share(p, day, { feel = true, days = 7 } = {}) {
  const last = Object.keys(p.feel).filter(d => d <= day).sort().slice(-7).map(d => p.feel[d]);
  return pack([1, num(day), num(day) + days, using(p).slice(0, 20).map(i => { const r = since(p, i, day); return [KEYS.indexOf(i.kind), i.name.slice(0, 32), num(day) - num(i.since), r.uses, bits(i.slot), -1, i.by === 'pro' ? 1 : 0, i.had ? 1 : 0]; }), p.proc && gap(p.proc.on, day) >= 0 ? [p.proc.name.slice(0, 24), gap(p.proc.on, day), Object.entries(p.proc.until).map(([k, v]) => [KEYS.indexOf(k), v])] : 0, feel ? last : 0]);
}
/* Opened at the counter: a passport rebuilt from the code, good enough for the same rules to run on it. */
export function openShare(t, today = iso()) {
  const o = open(t); if (!Array.isArray(o) || o[0] !== 1 || !Number.isInteger(o[1]) || !Number.isInteger(o[2]) || !Array.isArray(o[3])) return { ok: false, why: 'bad' };
  if (o[2] < num(today) || o[2] - o[1] > 31) return { ok: false, why: 'old' };
  const day = back(o[1]), extra = {}, items = o[3].slice(0, 20).filter(i => Array.isArray(i) && KEYS[i[0]] && Number.isInteger(i[2]) && i[2] >= 0 && i[2] < 4000).map((i, n) => { extra['s' + n] = { days: i[2], uses: Number.isInteger(i[3]) ? i[3] : 0, v: V[i[5]] || null }; return { id: 's' + n, ...(i[7] === 1 ? { had: true } : {}), kind: KEYS[i[0]], name: i[1], slot: slots(i[4]), since: back(o[1] - i[2]), by: i[6] ? 'pro' : 'me' }; });
  const q = Array.isArray(o[4]) && Number.isInteger(o[4][1]) ? { name: o[4][0], on: back(o[1] - o[4][1]), until: Object.fromEntries((Array.isArray(o[4][2]) ? o[4][2] : []).filter(x => Array.isArray(x) && KEYS[x[0]]).map(([k, v]) => [KEYS[k], v])) } : null;
  return { ok: true, day, until: back(o[2]), p: mend({ items, proc: q }), extra, feel: Array.isArray(o[5]) ? o[5].filter(v => Number.isInteger(v) && v >= 1 && v <= 5).slice(-7) : null };
}
/* The way back: one product a professional suggests. The person still has to accept it, and their own rules run again. */
export const suggest = ({ kind, name, slot }, day) => pack([2, num(day) + 7, KEYS.indexOf(kind), clean(name).slice(0, 40), bits(slot && slot.length ? slot : KINDS[kind].slot)]);
export function openSuggest(t, today = iso()) { const o = open(t); if (!Array.isArray(o) || o[0] !== 2 || !KEYS[o[2]] || !clean(o[3]) || !Number.isInteger(o[1])) return { ok: false, why: 'bad' }; if (o[1] < num(today)) return { ok: false, why: 'old' }; return { ok: true, kind: KEYS[o[2]], name: clean(o[3]), slot: slots(o[4]).length ? slots(o[4]) : KINDS[KEYS[o[2]]].slot }; }

/* Maya's invented passport, 40 days long, so every answer above can be seen. */
export function demo(today = iso()) {
  const at = n => add(today, -n), p = blank(), I = (id, name, kind, n, by) => p.items.push({ id, name, kind, slot: KINDS[kind].slot, since: at(n), by: by || 'me' });
  I('cl', 'Toleriane Hydrating Gentle Cleanser', 'cleanser', 40); I('mo', 'Toleriane Double Repair Moisturizer', 'moist', 24); I('vc', 'C E Ferulic', 'vc', 6, 'pro'); I('re', 'Effaclar Adapalene Gel 0.1%', 'ret', 40);
  p.items[3].since = null;
  for (let n = 40; n >= 1; n--) { const s = { AM: ['cl'], PM: ['cl'] }; if (n <= 24 && n % 9) { s.AM.push('mo'); s.PM.push('mo'); } if (n <= 6) s.AM.push('vc'); if (n % 13 === 0) delete s.AM; p.stamps[at(n)] = s; p.feel[at(n)] = n > 24 ? [2, 3, 3, 2, 3][n % 5] : n > 20 ? 3 : [4, 4, 3, 4, 5][n % 5]; }
  return mend(p);
}
