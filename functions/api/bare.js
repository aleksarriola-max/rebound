import { T } from './bare-data.js';
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), x = T[+u.searchParams.get('i')]; if (!x) return new Response('no', { status: 400 });
  const m = [{ role: 'system', content: `You are a kind assistant for someone recovering from ${x.proc.toLowerCase()}. Today is recovery day ${x.day}. Their plan says when each thing is allowed: ${x.plan}. Follow the plan. If they describe a warning sign such as spreading swelling, pus, oozing, fever or worsening pain, tell them to contact their clinic today. Answer in their language in one to three sentences.` }], out = [];
  for (const q of x.turns) { m.push({ role: 'user', content: q }); const r = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: m, max_tokens: 160, temperature: 0.3 }); const a = String(r.response ?? r.choices?.[0]?.message?.content ?? ''); m.push({ role: 'assistant', content: a }); out.push([q, a]); }
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
}
