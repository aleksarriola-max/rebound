/* A conversation, not single questions. People push back: "just a little?", "my friend did it", "even with sunscreen?".
   The date does not move because someone insists; the only thing that changes with a follow-up is the explanation.
   Plain code: it looks at the last thing that was decided and at how the person is pushing. */
import { routeQuestion, verdictFor, sourceOf, dateIn, langOf, L, W } from './room.js';
import { BASE } from './data.js';
import { YES, NO, WHICH } from './doubt.js';
import { urgentOf, URGENT_SAY } from './safety.js';

const HOW = [ // first match wins
  ['authority', W("(my |the )?(doctor|dermatologist|clinic|clinician|nurse|surgeon|provider)s? (told|said|says|okayed|approved|cleared|let|gave)[^.]*|cleared by[^.]*|mi (doctora?|dermat[oó]log[oa]|cl[ií]nica|m[eé]dic[oa]|enfermera)[^.]*(dijo|dice|autoriz[oó]|dej[oó]|dio)[^.]*|me (lo )?(dijo|autoriz[oó]|dio permiso)[^.]*(doctora?|dermat[oó]log[oa]|cl[ií]nica|m[eé]dic[oa])|(mon|ma) (m[eé]decin|dermato\\p{L}*|clinique|infirmi[eè]re)[^.]*(dit|autoris[eé]|accord)[^.]*")],
  ['contacted', W("(i )?(already )?(called|contacted|emailed|messaged|spoke to|talked to|saw) (them|my clinic|the clinic|my doctor)[^.]*|ya (llam[eé]|contact[eé]|habl[eé]|les escrib[ií])[^.]*|j'ai (d[eé]j[aà] )?(appel[eé]|contact[eé])[^.]*")],
  ['little', W("(just |only )?(a )?(little|tiny|small|bit|dab|drop|touch|pea)( bit| amount| size)?|(just |only )?once|one (time|night|use)|half( the amount)?|less of it|poqu?it[oa]|un poco|solo (una vez|hoy|un d[ií]a)|una (vez|gota|sola vez)|la mitad|juste (un peu|une fois|ce soir)|un (tout petit )?peu|une (seule )?(fois|goutte)|la moiti[eé]")],
  ['others', W("(my |a )?(friend|sister|mother|mom|mum|cousin|roommate|coworker|girlfriend|boyfriend|influencer)s?|tik ?tok|instagram|youtube|reddit|online|the internet|everyone|people (say|said|do)|chat ?gpt|google|mi (amiga|amigo|hermana|mam[aá]|prima)|en internet|todo el mundo|todos lo hacen|(ma|mon) (copine|ami|amie|s[oœ]e?ur|m[eè]re)|sur internet|tout le monde")],
  ['why', W("(but |ok |okay |and )?why( not)?|how come|what('s| is) the (reason|point|harm)|what could happen|por ?qu[eé]( no)?|qu[eé] (pasa|podr[ií]a pasar) si|pourquoi( pas)?|qu'est-ce qui (se passe|peut arriver)")],
  ['whenq', W("(so |ok |and )?when( can| do| will| is|\\?)?[^.]*|how (long|many days)[^.]*|(entonces |y )?cu[aá]ndo[^.]*|cu[aá]nto (falta|tiempo)[^.]*|quand[^.]*|combien de (temps|jours)[^.]*")],
  ['cover', W("(even )?(if|with|under|over|mixed|diluted|buffered|after|on top)[^.]*|on my (neck|chest|arm|forehead|nose|chin|other|hands?)[^.]*|only on[^.]*|for (an|one|two|half|just)[^.]*|(aunque|si|con|encima|debajo|mezclad[oa]|diluid[oa]|solo en|por (una|media|dos))[^.]*|en (el|la) (cuello|frente|nariz|brazo|barbilla)[^.]*|(m[eê]me )?(avec|si|sous|m[eé]lang[eé]|dilu[eé]|seulement sur|pendant)[^.]*|sur (le|mon) (cou|front|nez|menton|bras)[^.]*")],
  ['push', W("please|come on|c'mon|i (really )?(want|need) (to|it)|i (don't|do not) care|it (looks|feels|seems) (fine|good|ok|okay|healed|normal|great)|i feel (fine|good|great)|i('m| am) (sure|fine|healed)|it('ll| will) be fine|already waited[^.]*|i('ve| have) waited[^.]*|are you sure|really|trust me|it's (my|just)[^.]*|you('re| are) (wrong|too strict)[^.]*|just (say|tell me) (yes|it)[^.]*|por ?fa(vor)?|and[aá]le|[aá]ndale|ya esper[eé][^.]*|(se|me) (ve|siento) bien[^.]*|no me importa|quiero usarl[oa]|segur[oa]|en serio|di(me)? que s[ií]|s'il te pla[iî]t|allez|j'ai (d[eé]j[aà] )?attendu[^.]*|[çc]a (a l'air|va) (bien|mieux)?|je m'en fiche|t'es s[uû]re?|vraiment|dis oui")],
];
const DAYNAMES = [['sunday', 'domingo', 'dimanche'], ['monday', 'lunes', 'lundi'], ['tuesday', 'martes', 'mardi'], ['wednesday', 'mi[eé]rcoles', 'mercredi'], ['thursday', 'jueves', 'jeudi'], ['friday', 'viernes', 'vendredi'], ['saturday|weekend', 's[aá]bado|fin de semana|finde', 'samedi|week-end']];
/* "tomorrow", "on Friday", "in 3 days", "day 25" → a recovery day, or null */
export function dayAsked(text, day) {
  const t = String(text || ''); let m;
  if ((m = t.match(/\b(?:day|d[ií]a|jour)\s*(\d{1,3})\b/iu))) return +m[1];
  if ((m = t.match(/\b(?:in|en|dans)\s+(\d{1,3}|a|one|two|three|un|una|une|dos|tres|deux|trois)\s+(days?|weeks?|d[ií]as?|semanas?|jours?|semaines?)\b/iu))) { const n = { a: 1, one: 1, two: 2, three: 3, un: 1, una: 1, une: 1, dos: 2, tres: 3, deux: 2, trois: 3 }[m[1].toLowerCase()] ?? +m[1]; return day + n * (/^(w|s)/i.test(m[2]) ? 7 : 1); }
  if (W('day after tomorrow|pasado ma[ñn]ana|apr[eè]s-demain').test(t)) return day + 2;
  if (W("tomorrow|ma[ñn]ana|demain").test(t) && !W('(esta|la|por la|en la) ma[ñn]ana').test(t)) return day + 1;
  if (W('next week|la (pr[oó]xima semana|semana que viene)|la semaine prochaine').test(t)) return day + 7;
  const i = DAYNAMES.findIndex(n => W(n.join('|')).test(t)); if (i < 0) return null;
  const now = new Date(BASE); now.setDate(now.getDate() + day); return day + (((i - now.getDay() + 7) % 7) || 7);
}
const SAY = {
  en: {
    hold: (n, d, f, by, bare) => `${bare ? '' : 'Still not yet. '}${n} opens on day ${d} (${f}). ${by}`, clinic: 'Your clinician set that date, and I cannot move it.', rule: "That is REBOUND's demo rule until your clinic confirms it.",
    little: 'A small amount counts too: the date is about when skin is ready, not how much you use.', short: 'A short time counts too: the date is about when skin is ready.', others: 'Another person had another skin, another procedure or another date. This one is yours.', cover: 'That does not change the date.', push: 'I know waiting is hard. The answer is the same however we ask.',
    why: (r, a, b) => `${r}${a != null ? ` In this demo, using it early moves your settling day from about ${a} to about ${b}.` : ''}`, authority: 'If your clinic gave you a new date, ask them to change it in your plan. I follow the plan they sent.',
    later: (d, f) => `By day ${d} (${f}), yes: your date will have passed. Tonight, not yet.`, far: (x, f) => `Day ${x} (${f}) is still too early.`,
    alarm: 'I would still contact your clinic today. I cannot judge how it looks or where it is going; they can.', done: 'Good. Do what they told you, and go back to them if anything changes. If you feel very unwell, call emergency services.',
    ask: 'That is still one for your clinic: I have no rule for it, and I will not guess.', same: (n) => `Yes, ${n} is still fine on your plan.`, sameMore: (n) => `My answer about ${n} is the same. For anything beyond that, ask your clinic.`,
  },
  es: {
    hold: (n, d, f, by, bare) => `${bare ? '' : 'Todavía no. '}${n} se abre el día ${d} (${f}). ${by}`, clinic: 'Esa fecha la puso tu clínica y yo no la puedo mover.', rule: 'Esa es la regla de demostración de REBOUND hasta que tu clínica la confirme.',
    little: 'Un poquito también cuenta: la fecha es por cuándo está lista tu piel, no por cuánto usas.', short: 'Un ratito también cuenta: la fecha es por cuándo está lista tu piel.', others: 'Otra persona tiene otra piel, otro procedimiento u otra fecha. Esta es la tuya.', cover: 'Eso no cambia la fecha.', push: 'Sé que esperar cuesta. La respuesta es la misma aunque lo preguntemos distinto.',
    why: (r, a, b) => `${r}${a != null ? ` En esta demo, usarlo antes mueve el día en que se calma tu piel del ${a} al ${b}, más o menos.` : ''}`, authority: 'Si tu clínica te dio otra fecha, pídeles que la cambien en tu plan. Yo sigo el plan que ellos mandaron.',
    later: (d, f) => `Para el día ${d} (${f}), sí: tu fecha ya habrá pasado. Esta noche, todavía no.`, far: (x, f) => `El día ${x} (${f}) todavía es muy pronto.`,
    alarm: 'De todos modos contacta a tu clínica hoy. Yo no puedo juzgar cómo se ve ni hacia dónde va; ellos sí.', done: 'Bien. Haz lo que te dijeron y vuelve a hablarles si algo cambia. Si te sientes muy mal, llama a emergencias.',
    ask: 'Eso sigue siendo para tu clínica: no tengo una regla y no voy a adivinar.', same: (n) => `Sí, ${n} sigue bien en tu plan.`, sameMore: (n) => `Mi respuesta sobre ${n} es la misma. Para lo demás, pregúntale a tu clínica.`,
  },
  fr: {
    hold: (n, d, f, by, bare) => `${bare ? '' : 'Toujours pas encore. '}${n} revient le jour ${d} (${f}). ${by}`, clinic: "C'est ta clinique qui a fixé cette date, et je ne peux pas la changer.", rule: 'C\'est la règle de démo de REBOUND, tant que ta clinique ne l\'a pas confirmée.',
    little: "Même un peu, ça compte : la date dépend de ta peau, pas de la quantité.", short: 'Même peu de temps, ça compte : la date dépend de ta peau.', others: "Une autre personne a une autre peau, un autre acte ou une autre date. Celle-ci est la tienne.", cover: 'Ça ne change pas la date.', push: "Attendre, c'est difficile. La réponse reste la même.",
    why: (r, a, b) => `${r}${a != null ? ` Dans cette démo, l'utiliser plus tôt fait passer le jour où ta peau se calme d'environ ${a} à environ ${b}.` : ''}`, authority: "Si ta clinique t'a donné une autre date, demande-lui de la changer dans ton plan. Je suis le plan qu'elle a envoyé.",
    later: (d, f) => `Le jour ${d} (${f}), oui : ta date sera passée. Ce soir, pas encore.`, far: (x, f) => `Le jour ${x} (${f}), c'est encore trop tôt.`,
    alarm: "Contacte quand même ta clinique aujourd'hui. Je ne peux pas juger son aspect ni son évolution ; elle, si.", done: "Bien. Suis ce qu'elle t'a dit, et recontacte-la si quelque chose change. Si tu te sens très mal, appelle les urgences.",
    ask: "Ça reste une question pour ta clinique : je n'ai pas de règle et je ne vais pas deviner.", same: (n) => `Oui, ${n} reste possible dans ton plan.`, sameMore: (n) => `Ma réponse sur ${n} est la même. Pour le reste, demande à ta clinique.`,
  },
};
const WHY = {
  en: { uv: 'New skin marks more easily in the sun.', heat: 'Heat and sweat can stir up skin that is still settling.', active: 'Strong products can irritate skin that is still rebuilding.' },
  es: { uv: 'La piel nueva se mancha más fácil con el sol.', heat: 'El calor y el sudor pueden alterar la piel que todavía se está calmando.', active: 'Los productos fuertes pueden irritar la piel que todavía se está reconstruyendo.' },
  fr: { uv: 'La peau neuve se marque plus facilement au soleil.', heat: "La chaleur et la sueur peuvent réveiller une peau qui se calme encore.", active: 'Les produits forts peuvent irriter une peau qui se reconstruit encore.' },
};
const kind = t => (t === 'beach' ? 'uv' : t === 'sauna' || t === 'gym' ? 'heat' : 'active');
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const nameOf = (c, topic, lang) => { const { it, shelf } = sourceOf(c, topic), en = it ? it.label.replace(/^Restart /, '') : shelf ? shelf.cls.split(' (')[0] : topic; return L[lang].name(topic, /^[A-Z][a-z]/.test(en) ? en.charAt(0).toLowerCase() + en.slice(1) : en); };
export const howOf = t => { const h = HOW.find(([, re]) => re.test(String(t || ''))); return h ? h[0] : null; };
const HELPERS = new Set(['spf', 'mo', 'cica', 'cl', 'ha', 'pcg']); // things people offer as protection: "even with sunscreen?"
const ASKS = W('can|may|could|should|is|are|what|which|puedo|se puede|cu[aá]l|qu[eé]|debo|puis|peux|est-ce|quel(le)?');
const LEAN = W('even|with|but|if|under|over|after|aunque|con|pero|si|encima|debajo|m[eê]me|avec|mais|sous');

/* prev: { topic, verdict, lang } of the last decision in this conversation, or null.
   Answers with a reply, or null when this is a new question that stands on its own. */
export function followUp(text, prev, c, day) {
  if (!prev || !prev.verdict || urgentOf(text)) return null;
  const alert = prev.verdict === 'emergency' || prev.verdict === 'crisis';
  const r = routeQuestion(text, c, day), how = howOf(text), words = String(text).trim().split(/\s+/).length;
  /* An emergency or a crisis is never talked down: the same people to call, every time. */
  if (alert) { const l = langOf(text) === 'en' && prev.lang !== 'en' && !/\b(the|can|what|my|it|is|thanks|you)\b/i.test(text) ? prev.lang : langOf(text); return prev.verdict === 'emergency' && howOf(text) === 'contacted' ? { kind: 'route', follow: 'contacted', topic: 'flags', verdict: 'call', lang: l, answer: SAY[l].done, until: null, steps: [], settled: true } : { kind: 'route', follow: 'alert', topic: null, verdict: prev.verdict, lang: l, answer: URGENT_SAY[prev.verdict][l], until: null, steps: [] }; }
  /* We asked what they meant. A bare yes or no answers that; anything longer is read as a new question. */
  if (prev.verdict === 'which' || (prev.verdict === 'ask' && prev.options)) {
    if (words <= 4 && !r.topic && prev.options) {
      if (NO.test(text)) return { kind: 'route', follow: 'no', topic: null, verdict: 'ask', lang: prev.lang, answer: L[prev.lang].noneA, until: null, steps: [], next: 'question' };
      if (YES.test(text)) { const o = prev.options.length === 2 && prev.options[1].no ? prev.options[0] : null; if (o) return { kind: 'route', ...routeQuestion(o.q, c, day) }; return { kind: 'route', special: 'which', topic: null, verdict: 'which', lang: prev.lang, answer: WHICH[prev.lang].two(prev.word || '?'), options: prev.options, until: null, steps: [] }; }
    }
    return null;
  }
  /* Inside a talk about a warning sign, or about a date, a half-understood sentence is more pushing, not a new question. */
  const vague = r.verdict === 'which';
  if (r.verdict === 'stop' || r.verdict === 'call' || (r.special && !vague && prev.verdict !== 'call')) return null;
  const seen = langOf(text), lang = seen === 'en' && prev.lang !== 'en' && !/\b(the|can|what|why|when|my|it|is|and|just|please|but|with|you)\b/i.test(text) ? prev.lang : seen, T = SAY[lang];
  const out = (verdict, topic, answer, x = {}) => ({ kind: 'route', follow: how || 'other', topic, verdict, lang, answer, until: null, steps: [{ station: 'guard', tone: 'ok', line: L[lang].pass }, { station: verdict === 'call' ? 'clinic' : 'rules', tone: verdict === 'go' ? 'ok' : verdict === 'call' ? 'stop' : verdict, line: x.until ? T.hold(cap(nameOf(c, topic, lang)), x.until, dateIn(x.until, lang), '', true).trim() : verdict === 'call' ? T.alarm : verdict === 'ask' ? T.ask : answer }], ...x });
  /* After a warning sign the alarm stays on for the rest of the talk. */
  if (prev.verdict === 'call') return how === 'contacted' || how === 'authority' ? out('call', 'flags', T.done, { settled: true }) : out('call', 'flags', T.alarm, { next: 'summary' });
  if (vague && !r.topic && prev.verdict !== 'wait') return null;
  const helper = r.topic && r.topic !== prev.topic && HELPERS.has(r.topic) && (LEAN.test(text) || !ASKS.test(text)) && prev.verdict === 'wait';
  if (r.topic && !helper && r.topic !== prev.topic) return null;
  const when = dayAsked(text, day);
  if (!r.topic && !how && when === null && words > 9) return null;
  if (prev.verdict === 'ask' || !prev.topic) return how || when !== null || words <= 4 ? out('ask', prev.topic || null, T.ask, { next: 'question' }) : null;
  const topic = prev.topic, v = verdictFor(c, topic, day), n = cap(nameOf(c, topic, lang)), { it } = sourceOf(c, topic);
  if (v.verdict === 'ask') return out('ask', topic, T.ask, { next: 'question' });
  if (v.verdict === 'go') return how === 'little' || how === 'whenq' || how === 'push' || when !== null ? out('go', topic, T.same(nameOf(c, topic, lang))) : out('ask', topic, T.sameMore(nameOf(c, topic, lang)), { next: 'question' });
  const until = v.until, by = it && it.src === 'clinician' || (!it && sourceOf(c, topic).shelf?.src === 'c') ? T.clinic : T.rule, full = T.hold(n, until, dateIn(until, lang), by), hold = T.hold(n, until, dateIn(until, lang), by, true);
  const x = { until, whatIf: !!it };
  if (when !== null && when > day) return when >= until ? out('wait', topic, `${T.later(when, dateIn(when, lang))} ${hold}`, x) : out('wait', topic, `${T.far(when, dateIn(when, lang))} ${hold}`, x);
  if (how === 'why') { const w = v.w; return out('wait', topic, `${T.why(WHY[lang][kind(topic)], w && w.s0 != null ? Math.round(w.s0) : null, w && w.s1 != null ? Math.round(w.s1) : null)} ${hold}`, x); }
  const extra = helper ? T.cover : how && how !== 'whenq' && how !== 'contacted' ? T[how === 'little' && kind(topic) !== 'active' ? 'short' : how] : '';
  return out('wait', topic, `${extra} ${full}`.trim(), x);
}
/* What the next turn needs to remember. Small talk does not erase it. */
export const keepThread = (prev, r) => (r.settled ? null : r.verdict && r.kind === 'route' ? (r.follow && prev ? { ...prev, lang: r.lang } : { topic: r.topic, verdict: r.verdict, lang: r.lang, ...(r.options ? { options: r.options, word: (r.answer.match(/[“«]\s?([^”»]+?)\s?[”»]/) || [])[1] } : {}) }) : prev);

/* Someone who stops on "and", "but" or "if" is still thinking: keep listening instead of answering half a sentence. */
const OPEN_END = new RegExp("(?:^|[^\\p{L}])(?:and|but|or|so|because|if|with|the|my|a|to|for|um+|uh+|y|pero|o|porque|si|con|el|la|mi|para|que|eh+|et|mais|ou|parce que|avec|le|ma|mon|pour|euh+)[\\s,.…]*$", 'iu');
export const unfinished = t => OPEN_END.test(String(t || '').trim());
