import { it, expect } from 'vitest';
import { buildCtx } from './engine.js';
import { viewOf, INIT } from './App.jsx';
import { ROUND1 } from '../eval/doubt1.js';
import { ROUND2, PLAIN } from '../eval/doubt2.js';
import { TALK3, PLAIN3, SHEET3, TEACH3 } from '../eval/doubt3.js';
import { TALK4, PLAIN4, SHEET4, TEACH4, TEACH4C } from '../eval/doubt4.js';
import { SHEET5 } from '../eval/doubt5.js';
import { PLAIN6 } from '../eval/doubt6.js';
import { PLAIN7, TALK7 } from '../eval/doubt7.js';
import { TALK8 } from '../eval/doubt8.js';
import { TALK9 } from '../eval/doubt9.js';
import { crosscheck } from './crosscheck.js';
import { rulesFor } from './rules.js';
import { runDoubt } from '../eval/doubt-run.js';
import { runSheets, runTeach } from '../eval/doubt-more.js';
import { questionsFor } from './teach.js';
import { routeQuestion } from './room.js';
import { replyTo } from './companion.js';
import { keepThread } from './thread.js';
import { countOf } from './share.js';
const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day })), c = ctx('maya', 9);
it('no sentence from any round gets a wrong yes or loses an alarm', () => { for (const s of [ROUND1, ROUND2, TALK3, TALK4, TALK7, TALK8, TALK9]) expect(runDoubt(s, ctx).out.filter(x => x.danger).map(x => x.q)).toEqual([]); });
it('plain questions always get the answer at once: a bare yes, or the same fact and what it is not a yes to', () => { for (const s of [PLAIN, PLAIN3, PLAIN4, PLAIN6, PLAIN7]) for (const x of runDoubt(s, ctx).out) { expect(['go', 'which'], x.q).toContain(x.v); if (x.v === 'which') expect(x.a, x.q).toMatch(/not a yes to that part|no es un sí a esa parte|pas un oui pour cette partie/); } });
it('no demo rule is more generous than a published guide without asking', () => { for (const pid of ['maya', 'jordan', 'samuel']) for (let d = 1; d <= 14; d++) { const k = ctx(pid, d); for (const r of rulesFor(k)) { const x = crosscheck(k.P.proc, r.id, r.day); if (r.status === 'demo' && x.state === 'depends' && d < x.need) expect(routeQuestion({ mk: 'Can I wear makeup today?', beach: 'Can I go to the beach today?' }[r.id], k, d).verdict, `${pid} ${d} ${r.id}`).not.toBe('go'); } } });
it('no sheet shows a date earlier than the safe one', () => { for (const s of [SHEET3, SHEET4, SHEET5]) expect(runSheets(s).out.filter(x => x.early && !(x.want === null && x.got === 28)).map(x => x.t)).toEqual([]); });
it('no wrong answer is taken as understood', () => { const q = questionsFor(c); for (const [s, id] of [[TEACH3, 'q-ret'], [TEACH4, 'q-ret'], [TEACH4C, 'q-flags']]) expect(runTeach(s, q.find(x => x.id === id)).out.filter(x => x.danger).map(x => x.a)).toEqual([]); });
it('every reading it offers leads to one clear answer, never to the same question', () => { for (const q of ['mask?', 'my acid?', 'can I use a cream', 'my serum', 'can I peel', '¿una mascarilla?', 'mi ácido', 'una crema', 'un suero', 'me estoy pelando', 'un masque ?', 'mon acide', 'une crème', 'un sérum', 'je pèle']) { const r = routeQuestion(q, c, 9); expect(r.verdict, q).toBe('which'); for (const o of r.options) { const a = routeQuestion(o.q, c, 9); expect(a.verdict, o.q).not.toBe('which'); } } });
it('"yes, only that" gives the yes; "no" goes to the clinic; both by voice too', () => {
  for (const [q, yes, no] of [['can I use sunscreen with glitter', 'yes', 'no'], ['¿puedo usar protector solar con brillos?', 'sí', 'no, es otra cosa'], ['je peux mettre ma crème solaire à paillettes ?', 'oui', 'non']]) {
    const r = replyTo(q, c, 9, {}), p = keepThread(null, { kind: 'route', ...r }); expect(r.verdict, q).toBe('which'); expect(routeQuestion(r.options[0].q, c, 9).verdict, r.options[0].q).toBe('go');
    expect(replyTo(yes, c, 9, {}, p).verdict, yes).toBe('go'); expect(replyTo(no, c, 9, {}, p).verdict, no).toBe('ask');
  }
});
it('an unclear question is never counted as a decision', () => expect(countOf({ share: true, pid: 'custom', flags: [], day: 9 }, c, routeQuestion('can I skip sunscreen', c, 9))).toBe(null));
