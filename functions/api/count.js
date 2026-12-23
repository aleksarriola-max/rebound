/* POST /api/count { topic, verdict, proc } adds one to a total, only when the person said yes in the app.
   GET  /api/count gives the totals, with every number under 20 hidden and the rest rounded down to fives.
   No text, no person, no time of day, no address is stored. Uses the KV binding BREAKS; without it nothing is kept. */
export const TOPICS = ['ret', 'aha', 'bha', 'bpo', 'vc', 'nia', 'mk', 'gym', 'beach', 'spf', 'scr', 'clay', 'normal', 'none', 'other'];
export const VERDICTS = ['go', 'wait', 'ask'];
export const PROCS = ['Microneedling', 'Fractional laser', 'Chemical peel', 'Injectable'];
const MIN = 20, KEY = 'counts-v1';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hits = new Map();
function limited(ip, now = Date.now()) { const w = (hits.get(ip) || []).filter(t => now - t < 60000); w.push(now); hits.set(ip, w); if (hits.size > 5000) hits.clear(); return w.length > 20; }
const total = o => Object.values(o).reduce((a, b) => a + b, 0);
/* If only one number in a list would be hidden, the next smallest is hidden too: otherwise it could be worked out. */
export function safe(o) {
  const e = Object.entries(o).sort((a, b) => a[1] - b[1]), low = e.filter(x => x[1] < MIN).length, cut = low === 1 ? 2 : low;
  return Object.fromEntries(e.map(([k, v], i) => [k, i < cut ? null : Math.floor(v / 5) * 5]));
}
export async function onRequestGet({ env }) {
  if (!env.BREAKS) return json({ connected: false });
  let s; try { s = (await env.BREAKS.get(KEY, 'json')) || { topic: {}, early: {}, proc: {} }; } catch { return json({ connected: false }); }
  const n = total(s.topic);
  if (n < MIN) return json({ connected: true, enough: false });
  return json({ connected: true, enough: true, total: Math.floor(n / 5) * 5, topic: safe(s.topic), early: safe(s.early), proc: safe(s.proc) });
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = null; try { oh = origin ? new URL(origin).host : host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  if ((+request.headers.get('content-length') || 0) > 300) return json({ error: 'too_large' }, 413);
  let b; try { b = await request.json(); } catch { return json({ error: 'invalid_json' }, 400); }
  if (!b || !TOPICS.includes(b.topic) || !VERDICTS.includes(b.verdict) || !PROCS.includes(b.proc)) return json({ error: 'invalid_input' }, 400);
  if (!env.BREAKS) return json({ connected: false });
  try {
    const s = (await env.BREAKS.get(KEY, 'json')) || { topic: {}, early: {}, proc: {} };
    s.topic[b.topic] = (s.topic[b.topic] || 0) + 1; s.proc[b.proc] = (s.proc[b.proc] || 0) + 1;
    if (b.verdict === 'wait') s.early[b.topic] = (s.early[b.topic] || 0) + 1;
    await env.BREAKS.put(KEY, JSON.stringify(s));
  } catch { return json({ connected: true, kept: false }); }
  return json({ connected: true, kept: true }); // indicative: two writes at once can lose one
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
