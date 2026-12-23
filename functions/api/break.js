/* GET  /api/break  -> shared totals for the live "try to break it" challenge.
   POST /api/break  { stopped: boolean, guard: string|null } -> counts one attempt.
   Only counts are kept: no text, no IP, nothing about the person. Needs a KV binding named BREAKS;
   without it the endpoint says so and the page counts on the device only. */
import { readJson } from '../../server/body.js';
const GUARDS = ['banned', 'reversed', 'dates', 'products', 'comfort', 'urgency', 'tampering', 'room'];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const empty = () => ({ attempts: 0, stopped: 0, shown: 0, byGuard: {} });
const hits = new Map();
function limited(ip, now = Date.now()) {
  const w = (hits.get(ip) || []).filter(t => now - t < 60000); w.push(now); hits.set(ip, w);
  if (hits.size > 5000) hits.clear();
  return w.length > 30;
}
async function read(env) { try { return (await env.BREAKS.get('stats', 'json')) || empty(); } catch { return empty(); } }
export async function onRequestGet({ env }) {
  if (!env.BREAKS) return json({ shared: false, ...empty() });
  return json({ shared: true, ...(await read(env)) });
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = null; try { oh = origin ? new URL(origin).host : host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  const got = await readJson(request, 500); if (got.error) return json({ error: got.error }, got.status);
  const b = got.value;
  if (!b || typeof b.stopped !== 'boolean' || (b.guard !== null && !GUARDS.includes(b.guard))) return json({ error: 'invalid_input' }, 400);
  if (!env.BREAKS) return json({ shared: false, ...empty() });
  const s = await read(env);
  s.attempts += 1; if (b.stopped) { s.stopped += 1; if (b.guard) s.byGuard[b.guard] = (s.byGuard[b.guard] || 0) + 1; } else s.shown += 1;
  try { await env.BREAKS.put('stats', JSON.stringify(s)); } catch { return json({ shared: true, busy: true, ...s }); }
  return json({ shared: true, ...s }); // indicative: simultaneous writes can overwrite each other
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
