/* POST /api/idea { f, h, p, s }  A need the Lab kept, as four small codes. No free text comes in, so nobody can steer the prompt.
   Workers AI suggests product or packaging directions. Skin is fragile here, so nothing scented, sticky, hot or abrasive is allowed.
   The app filters them again before showing any. */
import { readJson } from '../../server/body.js';
import { FRICTIONS, PHASE, PROC, SKINS } from '../../src/lab.js';
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast'];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hits = new Map();
function limited(ip, now = Date.now()) { const w = (hits.get(ip) || []).filter(t => now - t < 60000); w.push(now); hits.set(ip, w); if (hits.size > 5000) hits.clear(); return w.length > 10; }
const RULES = `You help a skincare product team. You receive one need seen in people recovering after a cosmetic skin procedure.
Picture the exact moment the person meets this problem: where they are, what is in their hands, why the usual product fails them there.
Suggest five different directions that solve that moment. For each one, borrow a mechanism from a different trade: a kitchen, a print shop, a camera bag, baby care, sports, travel, stationery, gardening, a bakery. Say what the object is and how it works.
Do not suggest plain mists, sprays, patches, masks, capsules, or "a lighter gel": everyone has thought of those.
Example for the need "Balm runs out on trips": {"name": "Butter-knife balm", "idea": "A firm block of balm with a flat spreader that lifts one thin curl at a time, like butter from a dish.", "test": "Can they lift the same amount twice?"}
Return only a JSON array of five objects: {"name": two to four words, "idea": one full plain sentence saying what it is and how it works, fifteen to twenty five words, "test": one short question that would show whether it works}.
The skin is fragile and still recovering: nothing scented, sticky, hot, abrasive or that needs rubbing. Answer the need itself, not something near it. No apps.
Never name a brand, an ingredient, a condition, a number or a percentage. Never promise a result on skin. Never say safe, proven, heals, repairs, prevents or treats.`; // copy-guard: definition
export function parse(t) { const a = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, ''), i = a.indexOf('['), j = a.lastIndexOf(']'); if (i < 0 || j < i) return null; try { const v = JSON.parse(a.slice(i, j + 1)); return Array.isArray(v) ? v.slice(0, 6) : null; } catch { return null; } }
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = host; try { if (origin) oh = new URL(origin).host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  const got = await readJson(request, 200); if (got.error) return json({ error: got.error }, got.status);
  const b = got.value;
  const idx = (v, n) => Number.isInteger(v) && v >= -1 && v < n;
  if (!b || typeof b.f !== 'string' || !Object.hasOwn(FRICTIONS, b.f) || !Number.isInteger(b.h) || !PHASE[b.h] || !idx(b.p, 3) || !idx(b.s, 3)) return json({ error: 'invalid_input' }, 400);
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  const need = `Need: "${FRICTIONS[b.f]}". When: ${PHASE[b.h]} after the procedure. Who: ${[b.p >= 0 ? `people after ${PROC[b.p].toLowerCase()}` : 'people after any procedure', b.s >= 0 ? `with Fitzpatrick skin type ${SKINS[b.s]}` : ''].filter(Boolean).join(', ')}.`;
  const errs = [];
  for (const model of MODELS) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: RULES }, { role: 'user', content: need }], max_tokens: 700, temperature: 0.8 });
      const raw = r && (r.response !== undefined ? r.response : r.choices?.[0]?.message?.content), ideas = Array.isArray(raw) ? raw.slice(0, 6) : parse(raw);
      if (ideas && ideas.length) return json({ ideas, model, errs });
      errs.push(`${model}: ${typeof raw} ${JSON.stringify(raw ?? r ?? null).slice(0, 300)}`);
    } catch (e) { errs.push(`${model}: ${String((e && e.message) || e).slice(0, 160)}`); }
  }
  return json({ error: 'ai_failed', errs }, 502);
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
