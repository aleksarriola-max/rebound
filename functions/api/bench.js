/* TEMPORARY, preview branch only: runs one reader on one sheet for nvidia/MEDIDO.md. */
import { readJson } from '../../server/body.js';
import { PROMPTS, clean } from './extract.js';
const M = { llama: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', mistral: '@cf/mistralai/mistral-small-3.1-24b-instruct', oss: '@cf/openai/gpt-oss-120b', l8f: '@cf/meta/llama-3.1-8b-instruct-fast', l8: '@cf/meta/llama-3.1-8b-instruct', qwen: '@cf/qwen/qwen3-30b-a3b-fp8', scout: '@cf/meta/llama-4-scout-17b-16e-instruct', gemma3: '@cf/google/gemma-3-12b-it', gemma4: '@cf/google/gemma-4-26b-a4b-it' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
export async function onRequestPost({ request, env }) {
  const g = await readJson(request, 8000); if (g.error) return json({ error: g.error }, g.status);
  const { m, think, text } = g.value || {}; if (!Object.hasOwn(M, m) || typeof text !== 'string') return json({ error: 'invalid_input' }, 400);
  const t = Date.now();
  try {
    const r = await env.AI.run(M[m], { messages: [{ role: 'system', content: PROMPTS.clinic }, { role: 'user', content: text }], max_tokens: m === 'oss' ? 1500 : 400, temperature: 0, ...(m === 'oss' ? { reasoning_effort: 'low' } : {}) });
    const raw = r.response !== undefined ? r.response : r.choices?.[0]?.message?.content;
    let o = raw; if (typeof raw === 'string') { const x = raw.replace(/<think>[\s\S]*?<\/think>/g, '').match(/\{[\s\S]*\}/); o = x ? JSON.parse(x[0]) : null; }
    return json({ items: clean('clinic', o)?.items ?? null, ms: Date.now() - t, usage: r.usage, raw: o ? undefined : JSON.stringify(r).slice(0, 600) });
  } catch (e) { return json({ error: String(e && e.message || e).slice(0, 300), ms: Date.now() - t }, 502); }
}
