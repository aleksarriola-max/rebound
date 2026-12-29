/* POST /api/sheet  { image: "data:image/jpeg;base64,..." }
   A vision model transcribes a photographed aftercare sheet into plain text. It only transcribes: the dates are then
   read by /api/extract (or the on-device rules) and confirmed by the clinician before anything is made. */
import { readJson } from '../../server/body.js';
import { race } from '../../server/race.js';
const MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/google/gemma-4-26b-a4b-it'];
const PROMPT = 'Transcribe every line of text in this skin aftercare instruction sheet, exactly as written, in reading order. Return only the text. If there is no readable text, return NO_TEXT.';
const LABEL = 'Transcribe the ingredient list printed on this product label, exactly as written, in order, separated by commas. Include active ingredients if they are listed. Do not add, correct or guess ingredients. Return only the list. If no ingredient list is readable, return NO_TEXT.';
const PRODUCT = 'Transcribe the text printed on this skincare product, exactly as written: first the brand and the product name, then the ingredient list if it is visible. Do not add, correct or guess anything. Return only the text. If no text is readable, return NO_TEXT.';
const SHELF = `List the skincare products whose printed name you can clearly read in this photo, at most 12, one per line, in this exact form:
brand | product name | main colour of that pack
Copy only words that are printed on that pack. Never complete a name from memory. If only the brand can be read, or the name is hidden, blurred or cut off, leave that pack out. Never list a brand that is not in the photo. If you cannot read any product, return NO_TEXT. Return only the lines.`;
/* A line counts only with a brand and a name of its own. A long list or one that repeats is what a model writes when it is guessing: none of it is kept. */
export function shelfLines(text) {
  const raw = String(text || '').split('\n').map(l => l.replace(/^\s*(?:[-*\u2022]+|\d{1,2}[.)])\s+/, '').trim()).filter(Boolean); if (raw.length > 14) return null;
  const bad = /^(unknown|none|n\/?a|not (visible|readable|legible).*|unreadable|illegible|blurred|hidden|-+|\?+)$/i, seen = new Set(), out = [];
  for (const l of raw) { const [b, n, c] = l.split('|').map(x => (x || '').trim()); if (!b || !n || bad.test(b) || bad.test(n) || !c) continue; const t = (n.toLowerCase().startsWith(b.toLowerCase()) ? n : b + ' ' + n).replace(/\s+/g, ' ').slice(0, 80); if (n.toLowerCase() === b.toLowerCase() || seen.has(t.toLowerCase())) continue; seen.add(t.toLowerCase()); out.push(t); }
  return out.length ? out.join('\n') : null;
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const hits = new Map();
function limited(ip, now = Date.now()) {
  const w = (hits.get(ip) || []).filter(t => now - t < 60000);
  w.push(now); hits.set(ip, w);
  if (hits.size > 5000) hits.clear();
  return w.length > 6;
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = host; try { if (origin) oh = new URL(origin).host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  const got = await readJson(request, 1500000); if (got.error) return json({ error: got.error }, got.status);
  const body = got.value;
  const image = body && body.image;
  if (typeof image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 1400000) return json({ error: 'invalid_image' }, 400);
  const prompt = body.kind === 'label' ? LABEL : body.kind === 'product' ? PRODUCT : body.kind === 'shelf' ? SHELF : PROMPT;
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  const shelf = body.kind === 'shelf', run = model => async () => {
    const r = await env.AI.run(model, { messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image } }] }], max_tokens: shelf ? 420 : 900, temperature: 0 });
    const out = r && (r.response !== undefined ? r.response : r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content); return typeof out === 'string' ? out.trim().slice(0, 4000) : '';
  };
  /* "again" asks the other model first: a second try should not repeat the first one */
  const order = body.again === true ? [...MODELS].reverse() : MODELS, got2 = await race(order.map(m => ({ name: m, run: run(m) })), t => (/^NO_TEXT$/i.test(t) ? null : shelf ? shelfLines(t) : t || null), shelf || body.kind === 'product' ? 4500 : 9000);
  if (got2.value) return json({ text: got2.value, model: got2.by }); const errs = got2.errs || [];
  console.error('ai_failed', errs.join(' | '));
  return json({ error: 'ai_failed' }, 502);
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
