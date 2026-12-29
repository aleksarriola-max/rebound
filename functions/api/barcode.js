/* GET /api/barcode?code=3337875597180 -> { name, brand } from Open Beauty Facts, a public database made by volunteers (ODbL).
   Only for a product that is not on our list. One code per call, kept for a week, and never a search. */
import { ean } from '../../src/store.js';
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const tidy = (t, n) => String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n), hits = new Map();
export async function onRequestGet({ request, waitUntil }) {
  const code = ean(new URL(request.url).searchParams.get('code')); if (!code) return json({ error: 'bad_code' }, 400);
  const site = request.headers.get('sec-fetch-site'); if (site && site !== 'same-origin') return json({ error: 'forbidden' }, 403);
  const ip = request.headers.get('cf-connecting-ip') || 'local', now = Date.now(), w = (hits.get(ip) || []).filter(t => now - t < 60000); w.push(now); hits.set(ip, w); if (hits.size > 5000) hits.clear(); if (w.length > 10) return json({ error: 'rate_limited' }, 429);
  const key = new Request(new URL('/api/barcode?code=' + code, request.url)), store = typeof caches !== 'undefined' && caches.default; if (store) { const c = await store.match(key); if (c) return c; }
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch(`https://world.openbeautyfacts.org/api/v2/product/${code}.json?fields=product_name,brands,quantity`, { headers: { 'user-agent': 'REBOUND-student-prototype/1.0 (https://github.com/aleksarriola-max/rebound)' }, signal: ctl.signal });
    if (r.status !== 200 && r.status !== 404) return json({ error: 'busy' }, 502);
    const p = ((await r.json()) || {}).product || {}, name = tidy(p.product_name, 60), brand = tidy(String(p.brands || '').split(',')[0], 30), out = name ? json({ name, brand }, 200, { 'cache-control': 'public, max-age=604800' }) : json({ error: 'unknown' }, 404, { 'cache-control': 'public, max-age=86400' });
    if (store && waitUntil) waitUntil(store.put(key, out.clone())); return out;
  } catch (e) { return json({ error: 'busy' }, 502); } finally { clearTimeout(tm); }
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
