/* Faults found by the eight audit rounds. Each one failed before its fix. */
import { describe, it, expect } from 'vitest';
import * as brk from '../functions/api/break.js';
import * as comp from '../functions/api/companion.js';
const req = (body, ip = Math.random() + '') => new Request('https://a.dev/x', { method: 'POST', body, headers: { 'cf-connecting-ip': ip } });
describe('round 1, server', () => {
  it('a failed save does not leak into the next visitor\'s totals', async () => {
    const env = { BREAKS: { get: async () => null, put: async () => { throw new Error('x'); } } };
    await brk.onRequestPost({ request: req('{"stopped":true,"guard":"dates"}'), env });
    expect((await (await brk.onRequestGet({ env })).json()).byGuard).toEqual({});
  });
  it('a language named "constructor" is not a language', async () => {
    let sys = ''; const env = { AI: { run: async (m, i) => { sys = i.messages[0].content; return { response: 'Wait.' }; } } };
    await comp.onRequestPost({ request: req('{"answer":"Wait until day 14.","lang":"constructor","tone":"toString"}'), env });
    expect(sys).toContain('English'); expect(sys).not.toContain('native code');
  });
  it('every endpoint refuses an oversized body that does not declare its size', async () => {
    const mods = import.meta.glob('../functions/api/*.js', { eager: true });
    for (const [f, m] of Object.entries(mods)) {
      const r = await m.onRequestPost({ request: req(JSON.stringify({ pad: 'x'.repeat(1600000) })), env: { AI: { run: async () => ({}) } } });
      expect([f, r.status]).toEqual([f, 413]);
    }
  });
});
