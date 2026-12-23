/* POST /api/extract  { mode: 'clinic' | 'checkin', text }
   Workers AI reads free text into a fixed set of fields. It never decides anything:
   the client shows every field for the person to confirm, and rules decide what follows.
   Output is validated here, so only known fields and values ever reach the app. */
import { readJson } from '../../server/body.js';
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/qwen/qwen3-30b-a3b-fp8', '@cf/meta/llama-3.1-8b-instruct'];
const LAB = { ret: 'retinoid', aha: 'AHA', bha: 'BHA', bpo: 'benzoyl peroxide' };

export const PROMPTS = {
  clinic: `You extract dates from skin aftercare instructions written by a clinician.
Return ONLY JSON: {"items":[{"id":"ret|aha|bha|bpo","day":N}]}
ret = retinoids (retinol, tretinoin, adapalene, Differin). aha = glycolic, lactic, mandelic or other AHA acids.
bha = salicylic acid. bpo = benzoyl peroxide.
day = the first recovery day the product may be used again (day 0 is the procedure day).
"2 weeks" = 14, "3 weeks" = 21, "1 week" = 7. Only include products the text names with a day or week. No other keys, no prose.`,
  checkin: `You read a short daily skin check-in after a cosmetic skin procedure.
Return ONLY JSON with exactly these keys:
{"itch":bool,"tight":bool,"sleep":"poor"|"good"|null,"sun":bool,"missed":bool,"gym":bool}
itch: mentions itching. tight: tight, dry or pulling skin. sleep: how they slept, null if not said.
sun: time in sun or outdoors. missed: forgot or skipped a routine step. gym: exercise or sweating.
Never add medical interpretation. No other keys, no prose.`,
};

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export function clean(mode, o) {
  if (!o || typeof o !== 'object') return null;
  if (mode === 'clinic') {
    const seen = new Set(), items = [];
    for (const x of Array.isArray(o.items) ? o.items : []) {
      const day = Math.round(Number(x && x.day));
      if (!x || !LAB[x.id] || seen.has(x.id) || !(day >= 1 && day <= 999)) continue;
      seen.add(x.id); items.push({ id: x.id, lab: LAB[x.id], day });
    }
    return { items };
  }
  const b = k => o[k] === true;
  return { itch: b('itch'), tight: b('tight'), sleep: o.sleep === 'poor' || o.sleep === 'good' ? o.sleep : null, sun: b('sun'), missed: b('missed'), gym: b('gym') };
}

/* Abuse guard: same-site requests only, and a best-effort per-IP limit per isolate. */
const hits = new Map();
function limited(ip, now = Date.now()) {
  const w = (hits.get(ip) || []).filter(t => now - t < 60000);
  w.push(now); hits.set(ip, w);
  if (hits.size > 5000) hits.clear();
  return w.length > 20;
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = host; try { if (origin) oh = new URL(origin).host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  const got = await readJson(request, 8000); if (got.error) return json({ error: got.error }, got.status);
  const body = got.value;
  const { mode, text } = body || {};
  if (!PROMPTS[mode] || typeof text !== 'string' || !text.trim() || text.length > 2000) return json({ error: 'invalid_input' }, 400);
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  const errs = [];
  for (const model of MODELS) {
    try {
      const r = await env.AI.run(model, {
        messages: [{ role: 'system', content: PROMPTS[mode] }, { role: 'user', content: text }],
        max_tokens: 400, temperature: 0,
      });
      let out = r && (r.response !== undefined ? r.response : r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content);
      if (typeof out === 'string') { out = out.replace(/<think>[\s\S]*?<\/think>/g, ''); const m = out.match(/\{[\s\S]*\}/); out = m ? JSON.parse(m[0]) : null; }
      const result = clean(mode, out);
      if (result) return json({ result, model });
      errs.push(model + ': unreadable');
    } catch (e) {
      errs.push(model + ': ' + String(e && e.message || e).slice(0, 120));
    }
  }
  console.error('ai_failed', errs.join(' | '));
  return json({ error: 'ai_failed' }, 502);
}

export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
