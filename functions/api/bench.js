/* TEMPORARY, preview branch only: runs one reader on one sheet for nvidia/MEDIDO.md. */
import { readJson } from '../../server/body.js';
import { PROMPTS, clean } from './extract.js';
const M = { llama: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', nemotron: '@cf/nvidia/nemotron-3-120b-a12b' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
export async function onRequestPost({ request, env }) {
  const g = await readJson(request, 8000); if (g.error) return json({ error: g.error }, g.status);
  const { m, think, text } = g.value || {}; if (!Object.hasOwn(M, m) || typeof text !== 'string') return json({ error: 'invalid_input' }, 400);
  const t = Date.now();
  try {
    const r = await env.AI.run(M[m], { messages: [{ role: 'system', content: PROMPTS.clinic }, { role: 'user', content: text }], max_tokens: think ? 2500 : 400, temperature: 0, ...(m === 'nemotron' ? { chat_template_kwargs: think ? { enable_thinking: true, low_effort: true } : { enable_thinking: false } } : {}) });
    const raw = r.response !== undefined ? r.response : r.choices?.[0]?.message?.content;
    let o = raw; if (typeof raw === 'string') { const x = raw.replace(/<think>[\s\S]*?<\/think>/g, '').match(/\{[\s\S]*\}/); o = x ? JSON.parse(x[0]) : null; }
    return json({ items: clean('clinic', o)?.items ?? null, ms: Date.now() - t, usage: r.usage, raw: o ? undefined : JSON.stringify(r).slice(0, 600) });
  } catch (e) { return json({ error: String(e && e.message || e).slice(0, 300), ms: Date.now() - t }, 502); }
}
