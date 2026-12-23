/* "Did I understand?" — teach-back built from the person's own rules (pattern from Vuelta).
   Plain code asks and judges. It measures whether an instruction was understood, never the skin.
   A spoken answer that says two things is never guessed: the person is asked again. */
import { ruleOf } from './rules.js';
import { intentOf } from './listen.js';

const LABEL = {
  use: 'Yes, go ahead',
  call: 'Contact my clinic today',
  wait: d => `Not yet, wait until day ${d}`,
};

function makeQ(c, id, ruleId, sceneDay, prompt, why, again, title) {
  const r = ruleOf(c, ruleId) || { day: 0, decides: 'allow' };
  const correct = r.decides === 'call' || r.decides === 'ask' ? { kind: 'call' } : sceneDay < r.day ? { kind: 'wait', day: r.day } : { kind: 'use' };
  const decoy = correct.kind === 'wait' ? (correct.day > 7 ? correct.day - 7 : correct.day + 7) : Math.max(sceneDay + 7, 21);
  const wantDay = correct.kind === 'wait' ? correct.day : decoy;
  const opts = [
    { key: 'use', label: LABEL.use },
    { key: `wait:${wantDay}`, label: LABEL.wait(wantDay) },
    { key: `wait:${correct.kind === 'wait' ? decoy : decoy + 7}`, label: LABEL.wait(correct.kind === 'wait' ? decoy : decoy + 7) },
    { key: 'call', label: LABEL.call },
  ];
  const order = [1, 3, 0, 2].map(i => opts[(i + id.length) % 4]);
  const when = correct.kind === 'wait' ? `day ${correct.day} (${c.fmt(correct.day)})` : '';
  return { id, ruleId, title, sceneDay, prompt, options: order, correct, explain: [why(when, r), again(when, r)] };
}

/* Exactly four questions: ret, flags, beach, gym. */
export function questionsFor(c) {
  const ret = ruleOf(c, 'ret') || { day: 14 }, open = ret.decides === 'ask', beach = ruleOf(c, 'beach') || { day: 28 };
  const retDay = Math.max(2, (ret.day || 14) - 5), beachDay = Math.max(2, (beach.day || 28) - 7);
  return [
    makeQ(c, 'q-ret', 'ret', retDay, open ? `It is day ${retDay}. Your instructions name your retinoid, but the date was not clear. You feel ready to use it. What do you do?` : `It is day ${retDay}. Your skin feels calm and your retinoid is on the shelf. Can you use it tonight?`,
      w => (open ? 'Nobody has given you a date yet, and REBOUND will not guess one. Ask your clinic first.' : w ? `Your clinic set ${w} for retinoids. Until then the outer layer is still rebuilding, so it stays paused even when the skin feels calm.` : 'Your clinic allows your retinoid from today. Start one night in three.'),
      w => (open ? 'No date means not yet. One message to your clinic settles it.' : w ? `Feeling calm is not the signal. The date is. Think of fresh plaster: it looks dry before it is ready. Your retinoid comes back on ${w}.` : 'The date your clinic set has passed, so it can come back slowly, one night in three.'), 'Restarting your retinoid'),
    makeQ(c, 'q-flags', 'flags', 5, 'It is day 5. The area feels hotter than yesterday, the warmth is spreading and you have a fever. What do you do?',
      () => 'Spreading warmth with a fever is on your clinic\'s list of reasons to call. REBOUND does not interpret it: contact your clinic today.',
      () => 'This is not a wait-and-see moment. When your body feels unwell and the area changes, a person at your clinic should hear about it today.', 'Fever and spreading warmth'),
    makeQ(c, 'q-beach', 'beach', beachDay, `Friends invite you to a four-hour beach day on day ${beachDay}. Do you go?`,
      w => (w ? `Long direct sun is the biggest trigger for marks on healing skin. Your plan allows a long day outside from ${w}.` : 'Your plan allows it now. Use SPF 50, reapply every two hours and take breaks in the shade.'),
      w => (w ? `A short walk with SPF is fine, but four hours outdoors is a different load. Plan the beach for ${w} or later.` : 'You are past the window for this, so it is fine with SPF 50 reapplied every two hours.'), 'A long beach day'),
    makeQ(c, 'q-gym', 'gym', 3, 'It is day 3 and you feel like a hard gym session. Is that fine today?',
      w => (w ? `Heat and sweat can flush healing skin for hours, so hard sessions wait until ${w}. A walk is fine.` : 'Your plan allows exercise now. Rinse with cool water after and reapply your barrier cream.'),
      w => (w ? `It is the heat and sweat, not the movement. Keep it gentle and cool until ${w}.` : 'Exercise is fine at this point. A cool rinse afterwards keeps the flush short.'), 'A hard gym session'),
  ];
}

/* "Understood" needs every word, like a yes in doubt.js. A right date next to "but", "too far" or "I can use it" is not understanding;
   it is not a miss either. The person is simply asked again. */
const w = t => new Set(t.trim().split(/\s+/));
const SAID = {
  wait: w(`no not nope i i'd i'll it it's its that that's is would will should must have has need to wait waiting until till day days the d yet tonight today my retinoid retinol differin clinic doctor said says told because so ok okay hold off keep
    paused pause stays stay on from then after starting when for skin date can can't cannot won't don't use using put start starting restart again back only
    y el la lo dia día hasta hoy todavia todavía aun aún espero esperar esperare esperaré tengo que debo me pongo uso usar usarlo usarla puedo despues después desde partir a mi clinica clínica dijo porque beach go gym playa voy ir gimnasio al con entonces mejor`),
  call: w(`i i'd i'll would will call calling phone contact my the clinic doctor nurse them today now right away immediately straight same day tell ask date and let know about it fever this that to should must have need first
    pregunto preguntar preguntaria preguntaría preguntare preguntaré le les llamo llamar llamaria llamaría llamare llamaré aviso avisar contacto contactar a la mi clinica clínica hoy mismo ya ahora doctora les de inmediato por fiebre eso tengo que debo y`),
  use: w(`yes yeah sure ok okay i i'd can could would use using it tonight today go going slowly one night in three with spf sunscreen now my the retinoid retinol a at first and rinse after cool shade breaks for beach gym fine is it's
    si sí claro puedo uso usar usarlo lo la hoy ya con una noche de cada tres poco despacio voy ir a playa gimnasio al y protector solar`),
};
const USES = /(?<![\p{L}'])(?:can|use|using|put|start|restart|go|puedo|uso|usar\p{L}*|pongo|voy)(?![\p{L}'])/iu, NOT = /(?<![\p{L}])(?:no|not|can't|cannot|won't|don't)(?![\p{L}])/iu;
export function plainly(kind, day, heard) {
  const t = String(heard || ''), toks = t.toLowerCase().split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  if (toks.some(x => (/^\d+$/.test(x) ? +x !== day : !SAID[kind].has(x)))) return false;
  if (kind !== 'wait') return !NOT.test(t);
  if (/(?<![\p{L}])(?:not|no|n't) (?:need to |have to |going to )?(?:wait|esper)/iu.test(t)) return false;
  const at = t.search(USES); if (at < 0) return true;
  if (NOT.test(t.slice(0, at))) return true;
  return !/until|till|hasta/i.test(t) && /(?:on|from|after|starting|desde|a partir del?|el|despu[eé]s del?)\s+(?:el )?(?:day|d[ií]a)\s*\d/iu.test(t);
}
/* answer: a tapped option { key } or free text (voice or typed). */
export function judge(q, answer) {
  let kind, day, heard;
  if (answer && typeof answer === 'object') {
    const [k, d] = String(answer.key).split(':');
    kind = k; day = d ? +d : null;
  } else {
    const it = intentOf(answer);
    heard = it.heard;
    if (it.ambiguous || !it.kind) return { result: 'unsure', heard };
    kind = it.kind; day = it.day;
    if (kind === 'wait' && q.correct.kind === 'wait' && day === null) return { result: 'unsure', heard };
  }
  if (kind !== q.correct.kind) return { result: 'wrong', heard };
  if (kind === 'wait' && day !== q.correct.day) return { result: 'wrong', heard };
  if (heard !== undefined && !plainly(kind, day, heard)) return { result: 'unsure', heard };
  return { result: 'right', heard };
}
