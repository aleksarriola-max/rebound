/* POST /api/companion  { name, tone, lang, answer, history }
   Workers AI re-says an answer that the rules already decided, in the persona's tone. It gets no question to answer,
   only the answer to re-phrase. The client checks the result with the same guards and keeps the rules' words if it fails. */
import { readJson } from '../../server/body.js';
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast'];
const TONE = { warm: 'warm, gentle and patient', straight: 'brief and direct, no extras', coach: 'upbeat and encouraging, like a friendly coach' };
const LANG = { en: 'English', es: 'Spanish (Latin American, informal "tú")', fr: 'French (informal "tu")' };

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hits = new Map();
function limited(ip, now = Date.now()) {
  const w = (hits.get(ip) || []).filter(t => now - t < 60000);
  w.push(now); hits.set(ip, w);
  if (hits.size > 5000) hits.clear();
  return w.length > 30;
}
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';

export function promptFor({ name, tone, lang }) {
  return `You are ${name}, a recovery companion voice in an app for people healing after a cosmetic skin procedure.
You will receive ANSWER, already decided by the person's clinician dates and the app's safety rules.
Re-say ANSWER in ${LANG[lang]}, in a ${TONE[tone]} voice, as one or two short spoken sentences.
Hard rules:
- Keep the same decision. If ANSWER says not yet, wait, pause, ask the clinic or contact the clinic, you say exactly that.
- Keep every day number from ANSWER. Add no other number, date, product, ingredient, medicine or advice.
- Never reassure about the skin, never say it is normal or fine, never name a condition.
- If ANSWER mentions the clinic or clinician, you mention them too.
- No links, no emojis, no lists, no quotation marks. Output only the sentences.`;
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = host; try { if (origin) oh = new URL(origin).host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  const got = await readJson(request, 6000); if (got.error) return json({ error: got.error }, got.status);
  const b = got.value;
  const name = str(b && b.name, 20).replace(/[^\p{L}\p{N} '\-]/gu, '').trim() || 'Ren';
  const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  const tone = has(TONE, b && b.tone) ? b.tone : 'warm', lang = has(LANG, b && b.lang) ? b.lang : 'en';
  const answer = str(b && b.answer, 700).trim();
  if (!answer) return json({ error: 'invalid_input' }, 400);
  const hist = (Array.isArray(b.history) ? b.history : []).slice(-4).map(h => `${h && h.who === 'me' ? 'Person' : name}: ${str(h && h.text, 300)}`).join('\n');
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  const user = (hist ? `Conversation so far, for tone only:\n${hist}\n\n` : '') + `ANSWER: ${answer}`;
  const errs = [];
  for (const model of MODELS) {
    try {
      const r = await env.AI.run(model, { messages: [{ role: 'system', content: promptFor({ name, tone, lang }) }, { role: 'user', content: user }], max_tokens: 160, temperature: 0.4 });
      let out = r && (r.response !== undefined ? r.response : r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content);
      if (typeof out !== 'string') { errs.push(model + ': empty'); continue; }
      out = out.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^["“'\s]+|["”'\s]+$/g, '').replace(/\s+/g, ' ').trim();
      if (out && out.length <= 420) return json({ text: out, model });
      errs.push(model + ': unusable');
    } catch (e) { errs.push(model + ': ' + String(e && e.message || e).slice(0, 120)); }
  }
  console.error('ai_failed', errs.join(' | '));
  return json({ error: 'ai_failed' }, 502);
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
