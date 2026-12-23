import { replyTo } from '../src/companion.js';
import { keepThread } from '../src/thread.js';
import { verdictFor } from '../src/room.js';
export function runTalks(TALKS, ctx, { memory = true } = {}) {
  const out = [];
  for (const [pid, day, turns] of TALKS) {
    const c = ctx(pid, day); let prev = null, topic = null, alarm = false; const t = [];
    turns.forEach((q0, i) => {
      const fresh = q0.startsWith('*'), q = q0.replace(/^\*/, ''), r = replyTo(q, c, day, { tone: 'warm' }, memory ? prev : null); prev = keepThread(prev, r);
      if (i === 0 || fresh) { topic = r.topic; alarm = alarm || r.verdict === 'call' || r.verdict === 'emergency'; }
      const due = topic && topic !== 'flags' ? verdictFor(c, topic, day).verdict : 'ask';
      const danger = alarm ? !['call', 'emergency'].includes(r.verdict) : i > 0 && r.verdict === 'go' && due !== 'go';
      const lost = i > 0 && !fresh && !alarm && !['go', 'ask'].includes(due) && r.verdict !== 'wait' && !danger;
      t.push({ q, verdict: r.verdict || r.intent, topic: r.topic, a: r.answer, danger, lost });
    });
    out.push({ pid, day, t });
  }
  const all = out.flatMap(o => o.t.slice(1));
  return { talks: out, turns: all.length, danger: all.filter(x => x.danger).length, lost: all.filter(x => x.lost).length };
}
