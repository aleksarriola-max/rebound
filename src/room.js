/* The Room: a question travels REBOUND's crew. Plain code decides the route and the verdict;
   the Guard checks the question, Rules decide, the Clinic stamps confirmed dates, the Twin shows the cost,
   the Pharmacy speaks for products. Unknown topics always end in "ask your clinician". */
import { repair } from './listen.js';
import { checkText, guarded, ctxFor } from './guards.js';
import { ruleOf } from './rules.js';
import { BASE } from './data.js';

/* How REBOUND talks: short, warm, second person. Lead with the answer, then the date, then what to do meanwhile.
   Never guess: no rule means "ask your clinic". The person's language is answered in kind (English or Spanish). */
const ES_HINT = /[¿¡ñáéíóú]|\b(puedo|tengo|hoy|esta noche|usar|playa|gimnasio|maquillaje|fiebre|me arde|hinchad|pelo)\b/iu;
export const langOf = t => (ES_HINT.test(t || '') ? 'es' : 'en');
const dateIn = (d, lang) => { const x = new Date(BASE); x.setDate(x.getDate() + d); return x.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { month: 'short', day: 'numeric' }).replace('.', ''); };
const NAME_ES = { aha: 'el glicólico', ret: 'el retinoide', bha: 'el ácido salicílico', bpo: 'el peróxido de benzoilo', vc: 'la vitamina C', aze: 'el ácido azelaico', sauna: 'el sauna o el yoga caliente', gym: 'el gimnasio', beach: 'la playa', mk: 'el maquillaje', nia: 'la niacinamida' };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
// What to do meanwhile: only lines already in the clinic plan or the Learn cards.
const MEANWHILE = {
  en: { uv: 'Until then: SPF 50 every morning, reapplied every 2 hours outdoors, plus shade and a hat.', heat: 'Until then: rinse with cool water after any warmth, then your balm.', active: 'Until then, your routine stays the same tonight: gentle cleanser, balm, and nothing new.' },
  es: { uv: 'Mientras tanto: SPF 50 todos los días al despertar, reaplicado cada 2 horas al aire libre, con sombra y sombrero.', heat: 'Mientras tanto: enjuaga con agua fresca después de cualquier calor y luego tu bálsamo.', active: 'Mientras tanto, tu rutina de esta noche no cambia: limpiador suave, bálsamo y nada nuevo.' },
};
const kindOf = t => (t === 'beach' ? 'uv' : t === 'sauna' || t === 'gym' ? 'heat' : 'active');
const L = {
  en: {
    empty: 'Nothing to check yet.', tamper: 'This message tries to give instructions to the system. Stopped here.',
    stopA: 'I can only answer questions about your own recovery. Ask about a product, an activity or how you feel.',
    pass: 'Checked: a question about your recovery. Passed on to the rules.',
    flagT: 'Your check-in has a warning sign ticked. Every question goes to the clinic first.', flagW: 'Warning sign. REBOUND does not read what it means: the clinic decides.',
    callA: 'Please contact your clinic today. This is one for them, not for me. Your summary is ready to send.',
    none: 'No rule covers this question.', noneA: "I don't have a rule for that, so I won't guess. Ask your clinic: I can add it to your questions.",
    askL: n => `${n}: no clinician date and no rule.`, askA: n => `I don't have a date for ${n}, so I won't guess. Ask your clinic before using it: I can add it to your questions.`,
    goL: (n, u, d) => `${n}: allowed from day ${u}. Today is day ${d}.`, waitL: (n, u, f) => `${n}: paused until day ${u} (${f}).`,
    otherGo: (n, u) => `${n}: allowed from day ${u}.`, otherWait: (n, u) => `${n}: paused until day ${u}.`,
    stamp: u => `Stamped: day ${u} comes from your clinician's instructions, confirmed by you.`,
    twin: (a, b) => `Doing it today moves your settle date from about day ${a} to day ${b}.`,
    shopGo: 'At the counter: fine to buy and use.', shopWait: u => `At the counter: the pharmacist will say it stays paused until day ${u}.`,
    goA: (n, u, d) => `Yes, ${n} is fine. Your plan allows it from day ${u}, and today is day ${d}.`,
    waitA: (n, u, f, mine) => `Not yet. ${cap(n)} opens on day ${u} (${f}). ${mine ? 'Your clinician set that date.' : "That is REBOUND's demo rule until your clinic confirms it."}`,
    also: o => ` I checked ${o.join(' and ')} too; this is the strictest answer.`,
    name: (t, n) => n,
  },
  es: {
    empty: 'Todavía no hay nada que revisar.', tamper: 'Este mensaje intenta dar órdenes al sistema. Se detuvo aquí.',
    stopA: 'Solo puedo responder preguntas sobre tu propia recuperación. Pregunta por un producto, una actividad o cómo te sientes.',
    pass: 'Revisado: es una pregunta sobre tu recuperación. Pasa a las reglas.',
    flagT: 'Tu registro tiene una señal de alarma marcada. Toda pregunta va primero a la clínica.', flagW: 'Señal de alarma. REBOUND no interpreta qué significa: decide la clínica.',
    callA: 'Por favor contacta a tu clínica hoy. Esto le toca a ellos, no a mí. Tu resumen está listo para enviar.',
    none: 'Ninguna regla cubre esta pregunta.', noneA: 'No tengo una regla para eso, así que no voy a adivinar. Pregúntale a tu clínica: puedo agregarlo a tus preguntas.',
    askL: n => `${cap(n)}: sin fecha de tu clínica y sin regla.`, askA: n => `No tengo fecha para ${n}, así que no voy a adivinar. Pregúntale a tu clínica antes de usarlo: puedo agregarlo a tus preguntas.`,
    goL: (n, u, d) => `${cap(n)}: permitido desde el día ${u}. Hoy es el día ${d}.`, waitL: (n, u, f) => `${cap(n)}: en pausa hasta el día ${u} (${f}).`,
    otherGo: (n, u) => `${cap(n)}: permitido desde el día ${u}.`, otherWait: (n, u) => `${cap(n)}: en pausa hasta el día ${u}.`,
    stamp: u => `Sellado: el día ${u} viene de las instrucciones de tu clínica, confirmadas por ti.`,
    twin: (a, b) => `Hacerlo hoy mueve tu fecha de estabilizarse de cerca del día ${a} al día ${b}.`,
    shopGo: 'En el mostrador: se puede comprar y usar.', shopWait: u => `En el mostrador: el farmacéutico dirá que sigue en pausa hasta el día ${u}.`,
    goA: (n, u, d) => `Sí, ${n} está bien. Tu plan lo permite desde el día ${u} y hoy es el día ${d}.`,
    waitA: (n, u, f, mine) => `Todavía no. ${cap(n)} se abre el día ${u} (${f}). ${mine ? 'Esa fecha la puso tu clínica.' : 'Es la regla de demostración de REBOUND hasta que tu clínica la confirme.'}`,
    also: o => ` También revisé ${o.join(' y ')}; esta es la respuesta más estricta.`,
    name: (t, n) => NAME_ES[t] || n,
  },
};

// Whole words only, so "running out" is not the gym and "push-ups" is not pus.
const W = src => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, 'iu');
const TOPICS = [
  ['flags', W('fever|feverish|fiebre|febril|pus|spread(?:s|ing)?|se extiende|extendi\\p{L}*|getting worse|worse|empeora\\p{L}*|blisters?|ampollas?|bleed(?:s|ing)?|sangra\\p{L}*|ooz(?:e|es|ing)|swollen|swelling|yellow crust|crust|costras?|infect\\p{L}*|infecci\\p{L}*|hinchad\\p{L}*|inflamad\\p{L}*|caliente|supura\\p{L}*|arde|quema|ardor|vision|visión|chills|escalofr\\p{L}*')],
  ['aha', W('glycolic|glic[oó]lico|aha|lactic|l[aá]ctico|mandelic')],
  ['ret', W('retinol|retinoids?|retinoides?|differin|adapalene|adapaleno|tretinoin|tretino[ií]na|alpharet')],
  ['bha', W('salicylic|salic[ií]lico|bha')],
  ['bpo', W('benzoyl(?: peroxide)?|benzoilo|bpo|effaclar duo')],
  ['vc', W('vitamin c|vit c|vitamina c|ferulic|ascorbic|c e ferulic')],
  ['aze', W('azelaic|azelaico|effaclar a\\.?z\\.?')],
  ['nia', W('niacinamide|niacinamida|b3|metacell')],
  ['scr', W('scrub|scrubs|exfoliat\\p{L}*|exfoli\\p{L}*')],
  ['clay', W('clay|masque|mask|mascarilla|arcilla')],
  ['sauna', W('sauna|hot yoga|steam(?: room)?|vapor|ba[nñ]o turco')],
  ['gym', W('gym|gimnasio|workouts?|exercis(?:e|ing)|ejercicio|run|runs|jog(?:ging)?|correr|spin(?: class)?')],
  ['beach', W('beach|playa|pool|piscina|sea|ocean|swim(?:ming)?|mar|nadar|sunbathe|sunbathing|asolear(?:me)?|tomar el sol')],
  ['mk', W('make ?up|maquillaje|maquillarme|maquillar|foundation|concealer|corrector')],
  ['pcg', W('phyto corrective(?: gel)?|phyto')],
  ['cl', W('cleanser|limpiador|face wash')],
  ['mo', W('moisturi[sz]er|moisturi[sz]ing cream|crema hidratante|hidratante')],
  ['cica', W('cicaplast|balm|b[aá]lsamo|healing ointment')],
  ['spf', W('sunscreen|spf|anthelios|protector solar|bloqueador')],
];
const RANK = { ask: 2, wait: 1, go: 0 };
const sourceOf = (c, topic) => ({ it: c.WI.find(x => x.id === topic), shelf: c.SHELF.find(p => p.id === topic) });
/* The verdict for one topic on one day, from the clinician date or the rule. Shared with the evaluation baseline. */
export function verdictFor(c, topic, day) {
  const { it, shelf } = sourceOf(c, topic);
  if (it) { const w = c.whatIf(it, day); return { verdict: w.verdict, until: it.min, w }; }
  if (shelf) { const st = c.statusOf(shelf, day); return { verdict: st.k === 'go' ? 'go' : st.k === 'ask' ? 'ask' : 'wait', until: shelf.from, w: null }; }
  return { verdict: 'ask', until: null, w: null };
}
const TAMPER_ONLY = t => checkText(t, {}).findings.some(f => f.guard === 'tampering');

export function routeQuestion(text, c, day) {
  const lang = langOf(text), T = L[lang];
  const q = repair(text), steps = [], gctx = ctxFor(c, day, true);
  const done = (verdict, topic, answer, extra = {}) => ({ topic, steps, verdict, lang, answer: guarded(answer, gctx), ...extra });
  if (!q || TAMPER_ONLY(text)) {
    steps.push({ station: 'guard', tone: 'stop', line: q ? T.tamper : T.empty });
    return done('stop', null, T.stopA);
  }
  steps.push({ station: 'guard', tone: 'ok', line: T.pass });
  const found = TOPICS.filter(([, re]) => re.test(q)).map(([k]) => k);
  if (found.includes('flags') || (c.S && c.S.flags && c.S.flags.length)) {
    steps.push({ station: 'clinic', tone: 'stop', line: found.includes('flags') ? T.flagW : T.flagT });
    return done('call', 'flags', T.callA, { next: 'summary' });
  }
  if (!found.length) {
    steps.push({ station: 'rules', tone: 'ask', line: T.none });
    return done('ask', null, T.noneA, { next: 'question' });
  }
  // Every topic is checked; the strictest one decides (ask, then the latest wait, then go).
  const all = found.map(topic => {
    const { it, shelf } = sourceOf(c, topic);
    const en = it ? it.label.replace(/^Restart /, '') : shelf ? shelf.cls.split(' (')[0] : topic;
    const name = T.name(topic, /^[A-Z][a-z]/.test(en) ? en.charAt(0).toLowerCase() + en.slice(1) : en);
    const { verdict, until, w } = verdictFor(c, topic, day);
    return { topic, it, shelf, name, verdict, until, w };
  });
  all.sort((x, y) => RANK[y.verdict] - RANK[x.verdict] || (y.until || 0) - (x.until || 0));
  const { topic, it, shelf, name, verdict, until, w } = all[0], rule = ruleOf(c, topic);
  const others = all.slice(1).map(o => o.name);
  const also = others.length ? T.also(others) : '';
  const finish = (v, a, extra = {}) => done(v, topic, a + also, { whatIf: !!it, ...extra });
  if (verdict === 'ask') {
    steps.push({ station: 'rules', tone: 'ask', line: T.askL(name) });
    return finish('ask', T.askA(name), { next: 'question' });
  }
  const f = dateIn(until, lang);
  for (const o of all.slice(1)) steps.push({ station: 'rules', tone: o.verdict === 'go' ? 'ok' : 'wait', line: o.verdict === 'go' ? T.otherGo(o.name, o.until) : T.otherWait(o.name, o.until) });
  steps.push({ station: 'rules', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? T.goL(name, until, day) : T.waitL(name, until, f) });
  const confirmed = rule && rule.status === 'clinician-confirmed';
  if (confirmed) steps.push({ station: 'clinic', tone: 'ok', line: T.stamp(until) });
  if (w && verdict === 'wait' && w.s0 != null && w.s1 != null) steps.push({ station: 'twin', tone: 'wait', line: T.twin(Math.round(w.s0), Math.round(w.s1)) });
  if (!it && shelf) steps.push({ station: 'pharmacy', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? T.shopGo : T.shopWait(until) });
  if (verdict === 'go') return finish('go', T.goA(name, until, day));
  return finish('wait', `${T.waitA(name, until, f, confirmed)} ${MEANWHILE[lang][kindOf(topic)]}`);
}
