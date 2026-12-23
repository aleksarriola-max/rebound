/* The companion: a persona the person names and gives a tone, who talks with them by voice.
   It never decides anything. Every safety answer comes from routeQuestion (rules and clinician dates);
   small talk comes from fixed intents below. The AI may only re-phrase an answer in the persona's tone,
   and that phrasing is used only if it passes the same guards, keeps the verdict and adds no number. */
import { routeQuestion, langOf, verdictFor } from './room.js';
import { checkText, ctxFor } from './guards.js';

export const TONES = {
  warm: { label: 'Warm', hint: 'Gentle and patient', rate: 0.95, pitch: 1.05 },
  straight: { label: 'Straight to the point', hint: 'Short answers, no extras', rate: 1.05, pitch: 1 },
  coach: { label: 'Cheerful coach', hint: 'Upbeat, keeps you on track', rate: 1.08, pitch: 1.15 },
};
export const HUES = ['rose', 'sea', 'sun'];
export const DEFAULT_PERSONA = { name: 'Ren', tone: 'warm', hue: 'rose', lang: 'en' };

/* Stored or typed personas are never trusted: unknown values fall back to the defaults. */
export function cleanPersona(p) {
  const o = p && typeof p === 'object' ? p : {};
  let name = String(o.name || '').replace(/[^\p{L}\p{N} '\-]/gu, '').trim().slice(0, 20) || DEFAULT_PERSONA.name;
  /* A companion is never a professional: names that claim a medical role are not kept. */
  if (/(?<![\p{L}])(?:dr|dra|doc|doctor\p{L}*|m[eé]dic\p{L}*|m[eé]decin\p{L}*|nurse|enfermer\p{L}*|infirmi\p{L}*|dermat\p{L}*|clinician|physician)(?![\p{L}])/iu.test(name)) name = DEFAULT_PERSONA.name;
  return { name, tone: TONES[o.tone] ? o.tone : 'warm', hue: HUES.includes(o.hue) ? o.hue : 'rose', lang: ['en', 'es', 'fr'].includes(o.lang) ? o.lang : 'en' };
}

const W = s => new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`, 'iu');
const INTENTS = [
  ['who', W("who are you|what can you do|what are you|quién eres|qué puedes hacer|qué eres|qui es-tu|qui êtes-vous|que peux-tu faire|tu fais quoi")],
  ['tonight', W("what can i use|what's paused|what is paused|what can i put on|qué puedo usar|qué no puedo usar|qué está en pausa|qu'est-ce que je peux (?:utiliser|mettre)|qu’est-ce que je peux (?:utiliser|mettre)|qu'est-ce qui est en pause")],
  ['today', W("how am i doing|how is it going|how's it going|how is my recovery|my plan today|what's my plan|cómo voy|cómo va mi|qué toca hoy|mi plan de hoy|où j'en suis|où j’en suis|comment ça se passe|mon plan aujourd'hui")],
  ['feel', W("nervous|worried|scared|anxious|afraid|stressed|nerviosa|nervioso|preocupada|preocupado|asustada|asustado|ansiosa|ansioso|miedo|j'ai peur|j’ai peur|inquiète|inquiet|stressée|stressé")],
  ['thanks', W('thanks|thank you|gracias|merci')],
  ['greet', W('hi|hello|hey|good morning|good evening|hola|buenas|buenos días|bonjour|bonsoir|salut|coucou')],
];
export const intentOf = text => { const t = String(text || ''); for (const [k, re] of INTENTS) if (re.test(t)) return k; return null; };

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const PH = {
  en: { Protect: 'Protect', Repair: 'Repair', Transition: 'Transition', Maintain: 'Maintain' },
  es: { Protect: 'Proteger', Repair: 'Reparar', Transition: 'Transición', Maintain: 'Mantener' },
  fr: { Protect: 'Protéger', Repair: 'Réparer', Transition: 'Transition', Maintain: 'Entretenir' },
};
const SAY = {
  en: {
    hello: "Hi {who}, I'm {name}. I'm an AI, not a person or a professional. It's day {day}. Ask me about a product, an activity or how you feel, and I'll tell you what your clinic's plan says.",
    who: "I'm {name}, your recovery companion. I don't decide anything: your clinician's dates and REBOUND's rules do, and I tell you what they say. Anything I can't answer goes to your clinic.",
    today: 'Day {day}, the {phase} phase. {paused} {next}',
    pausedN: 'Tonight {n} of your products are paused: {list}.', pausedNone: 'Nothing on your shelf is paused tonight.',
    next: 'The next one comes back on day {d}.', nextNone: '',
    tonight: 'Fine tonight: {go}. Paused: {wait}.', none: 'none',
    feel: "That's a lot to carry. I can't judge how your skin is, but your clinic can. If something feels wrong, open your summary for the clinic, or do a 30-second check-in.",
    thanks: "Anytime. I'm here when you want to check something.",
    greet: "Hi {who}. It's day {day}. What would you like to check?",
  },
  es: {
    hello: 'Hola {who}, soy {name}. Soy una IA, no una persona ni una profesional. Hoy es el día {day}. Pregúntame por un producto, una actividad o cómo te sientes, y te digo lo que dice el plan de tu clínica.',
    who: 'Soy {name}, tu compañía para la recuperación. Yo no decido nada: deciden las fechas de tu clínica y las reglas de REBOUND, y yo te digo lo que dicen. Lo que no pueda contestar va a tu clínica.',
    today: 'Día {day}, fase {phase}. {paused} {next}',
    pausedN: 'Esta noche {n} de tus productos están en pausa: {list}.', pausedNone: 'Esta noche nada de tu repisa está en pausa.',
    next: 'El siguiente vuelve el día {d}.', nextNone: '',
    tonight: 'Bien esta noche: {go}. En pausa: {wait}.', none: 'ninguno',
    feel: 'Es mucho para cargar. Yo no puedo juzgar cómo está tu piel, tu clínica sí. Si algo se siente mal, abre tu resumen para la clínica o haz un check-in de 30 segundos.',
    thanks: 'Cuando quieras. Aquí estoy para revisar lo que necesites.',
    greet: 'Hola {who}. Hoy es el día {day}. ¿Qué quieres revisar?',
  },
  fr: {
    hello: "Salut {who}, je suis {name}. Je suis une IA, pas une personne ni une professionnelle. On est au jour {day}. Demande-moi un produit, une activité ou comment tu te sens, et je te dis ce que dit le plan de ta clinique.",
    who: "Je suis {name}, ta compagne de récupération. Je ne décide rien : les dates de ta clinique et les règles de REBOUND décident, et je te dis ce qu'elles disent. Ce que je ne sais pas va à ta clinique.",
    today: 'Jour {day}, phase {phase}. {paused} {next}',
    pausedN: 'Ce soir, {n} de tes produits sont en pause : {list}.', pausedNone: "Rien sur ton étagère n'est en pause ce soir.",
    next: 'Le prochain revient au jour {d}.', nextNone: '',
    tonight: 'Possible ce soir : {go}. En pause : {wait}.', none: 'aucun',
    feel: "C'est beaucoup à porter. Je ne peux pas juger ta peau, ta clinique oui. Si quelque chose ne va pas, ouvre ton résumé pour la clinique ou fais un check-in de 30 secondes.",
    thanks: "Quand tu veux. Je suis là pour vérifier ce qu'il te faut.",
    greet: "Salut {who}. On est au jour {day}. Qu'est-ce que tu veux vérifier ?",
  },
};
/* A short opener by tone. Never on a red flag or a stopped question: those read the same in every tone. */
const OPEN = {
  warm: { en: 'Good question. ', es: 'Buena pregunta. ', fr: 'Bonne question. ' },
  straight: { en: '', es: '', fr: '' },
  coach: { en: "Let's keep you on track. ", es: 'Vamos por buen camino. ', fr: 'On garde le cap. ' },
};

const shortName = p => p.name.replace(/\s*\(.*\)$/, '');
function shelfNow(c, day) {
  const live = c.SHELF.filter(p => !p.ask);
  return { go: live.filter(p => day >= p.from).map(shortName), wait: live.filter(p => p.from > day).map(shortName) };
}
export function greeting(c, day, persona, mem, pid) {
  const p = cleanPersona(persona), T = SAY[p.lang];
  const answer = [fill(T.hello, { who: c.P.name, name: p.name, day }), todayNews(c, day, p.lang), recall(mem, pid, day, p.lang)].filter(Boolean).join(' ');
  return { kind: 'intent', intent: 'hello', verdict: null, steps: [], lang: p.lang, answer };
}

/* Crisis protocol: words about self-harm get a fixed reply with a crisis line, before rules, flags or the AI. */
const CRISIS = W("kill myself|killing myself|suicid\\p{L}*|end my life|take my (?:own )?life|hurt myself|harm myself|self[- ]harm|(?:don't|do not) want to (?:live|be alive)|want to die|better off dead|matarme|quitarme la vida|hacerme daño|lastimarme|(?:ya )?no quiero vivir|quiero morir(?:me)?|me suicider|me tuer|mettre fin à mes jours|me faire du mal|envie de mourir|je veux mourir");
const CRISIS_SAY = {
  en: "I'm an AI and I can't help with this the way a person can. If you might hurt yourself, please call or text 988 now (Suicide & Crisis Lifeline, US), or your local emergency number. If you can, tell someone near you right now.",
  es: 'Soy una IA y no puedo ayudarte con esto como lo haría una persona. Si podrías hacerte daño, por favor llama o escribe al 988 ahora (Línea de Prevención del Suicidio y Crisis de EE. UU., también en español), o al número de emergencias de tu país. Si puedes, díselo ahora a alguien cerca de ti.',
  fr: "Je suis une IA et je ne peux pas t'aider comme le ferait une personne. Si tu risques de te faire du mal, appelle maintenant le 3114 (numéro national de prévention du suicide, en France) ou le numéro d'urgence de ton pays. Si tu peux, parles-en tout de suite à quelqu'un près de toi.",
};
export const isCrisis = t => CRISIS.test(String(t || ''));

/* What changed today, from the person's own dates: what comes back today and tomorrow, and the days to their event. */
const NEWS = {
  en: { today: 'Back from today: {x}.', tomorrow: 'Back tomorrow: {x}.', none: 'Nothing changes on your shelf today.', event: '{n} days to your {e}.' },
  es: { today: 'Desde hoy vuelve: {x}.', tomorrow: 'Mañana vuelve: {x}.', none: 'Hoy no cambia nada en tu repisa.', event: 'Faltan {n} días para tu {e}.' },
  fr: { today: "À partir d'aujourd'hui : {x}.", tomorrow: 'Demain revient : {x}.', none: "Rien ne change sur ton étagère aujourd'hui.", event: 'Plus que {n} jours avant ton {e}.' },
};
export function todayNews(c, day, lang = 'en') {
  const T = NEWS[lang] || NEWS.en, live = c.SHELF.filter(p => !p.ask);
  const now = live.filter(p => p.from === day).map(shortName), next = live.filter(p => p.from === day + 1).map(shortName);
  const out = [now.length ? fill(T.today, { x: now.join(', ') }) : '', next.length ? fill(T.tomorrow, { x: next.join(', ') }) : ''].filter(Boolean);
  if (!out.length) out.push(T.none);
  const ev = c.EVENT.day - day;
  if (ev > 0) out.push(fill(T.event, { n: ev, e: String(c.EVENT.label).toLowerCase() }));
  return out.join(' ');
}

/* Memory, only with the person's yes and only on this phone: a feeling or an open question, recalled on a later day. */
export const cleanMem = m => {
  const o = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
  const by = {};
  for (const [k, v] of Object.entries(o.by && typeof o.by === 'object' ? o.by : {})) if (Array.isArray(v)) by[k] = v.filter(x => x && Number.isFinite(+x.day) && ['feel', 'question'].includes(x.kind) && typeof x.text === 'string').slice(-6).map(x => ({ day: +x.day, kind: x.kind, text: x.text.slice(0, 80) }));
  return { on: o.on === true, by };
};
export function remember(mem, pid, day, reply, text) {
  if (!mem || !mem.on) return null;
  const kind = reply.intent === 'feel' ? 'feel' : reply.verdict === 'ask' && reply.next === 'question' ? 'question' : null;
  if (!kind) return mem;
  const list = (mem.by[pid] || []).filter(x => !(x.kind === kind && x.day === day));
  return { ...mem, by: { ...mem.by, [pid]: [...list, { day, kind, text: String(text).slice(0, 80) }].slice(-6) } };
}
const RECALL = {
  en: { feel: 'On day {d} you told me something was worrying you. How is it today?', question: 'You still have a question for your clinic: "{q}".' },
  es: { feel: 'El día {d} me dijiste que algo te preocupaba. ¿Cómo va hoy?', question: 'Sigues con una pregunta para tu clínica: "{q}".' },
  fr: { feel: "Au jour {d}, tu m'as dit que quelque chose t'inquiétait. Et aujourd'hui ?", question: 'Tu as encore une question pour ta clinique : « {q} ».' },
};
export function recall(mem, pid, day, lang = 'en') {
  if (!mem || !mem.on) return '';
  const list = (mem.by[pid] || []).filter(x => x.day < day), T = RECALL[lang] || RECALL.en;
  const f = list.filter(x => x.kind === 'feel').slice(-1)[0], q = list.filter(x => x.kind === 'question').slice(-1)[0];
  return [f ? fill(T.feel, { d: f.day }) : '', q ? fill(T.question, { q: q.text }) : ''].filter(Boolean).join(' ');
}

/* One turn of the conversation. Returns the deterministic reply; phrasing by the AI is a separate, optional step. */
export function replyTo(text, c, day, persona) {
  const p = cleanPersona(persona);
  if (isCrisis(text)) { const lang = langOf(text); return { kind: 'crisis', intent: null, verdict: 'crisis', topic: null, steps: [], lang, answer: CRISIS_SAY[lang] }; }
  const r = routeQuestion(text, c, day);
  const intent = intentOf(text);
  if (r.verdict === 'stop' || r.verdict === 'call' || r.topic || !intent) {
    const open = r.verdict === 'stop' || r.verdict === 'call' ? '' : OPEN[p.tone][r.lang];
    const until = r.verdict === 'wait' && r.topic ? verdictFor(c, r.topic, day).until : null;
    return { kind: 'route', ...r, until, answer: open + r.answer };
  }
  const lang = langOf(text), T = SAY[lang], v = { who: c.P.name, name: p.name, day };
  let answer;
  if (intent === 'today') {
    const { wait } = shelfNow(c, day), nx = c.nextPause(day), ph = c.phaseOf(day).k;
    answer = fill(T.today, { day, phase: (PH[lang][ph] || ph).toLowerCase(), paused: wait.length ? fill(T.pausedN, { n: wait.length, list: wait.join(', ') }) : T.pausedNone, next: nx ? fill(T.next, { d: nx }) : T.nextNone }).trim();
  } else if (intent === 'tonight') {
    const { go, wait } = shelfNow(c, day);
    answer = fill(T.tonight, { go: go.join(', ') || T.none, wait: wait.join(', ') || T.none });
  } else answer = fill(T[intent], v);
  return { kind: 'intent', intent, verdict: null, steps: [], lang, answer, next: intent === 'feel' ? 'summary' : undefined };
}

/* An AI phrasing is used only if all of this holds; otherwise the rules' own words are spoken. */
const CLINIC = /clinic|clinician|clínica|médic|clinique|médecin|dermat/iu;
const nums = t => (String(t).match(/\d+/g) || []);
export function acceptPhrasing(ai, reply, c, day) {
  const t = String(ai || '').trim();
  if (!t || t.length > 420) return { ok: false, why: 'empty or too long' };
  const g = checkText(t, ctxFor(c, day, reply.verdict === 'call'));
  if (!g.ok) return { ok: false, why: 'guard: ' + g.findings[0].guard };
  const allowed = new Set([...nums(reply.answer), String(day)]);
  const extra = nums(t).find(n => !allowed.has(n));
  if (extra) return { ok: false, why: 'new number ' + extra };
  if ((reply.verdict === 'call' || reply.verdict === 'ask') && !CLINIC.test(t)) return { ok: false, why: 'lost the clinic' };
  /* Who decided is part of the answer: crediting a clinician for a demo rule is an invented fact. */
  if (CLINIC.test(t) && !CLINIC.test(reply.answer)) return { ok: false, why: 'credited the clinic for a rule' };
  if (reply.verdict === 'wait' && reply.until != null && !nums(t).includes(String(reply.until))) return { ok: false, why: 'lost the date' };
  return { ok: true };
}

/* Ask Workers AI to say the reply in the persona's tone. Any failure, or a phrasing that fails a check, keeps the rules' words. */
export async function phrase(reply, persona, history, c, day, fetcher = typeof fetch !== 'undefined' ? fetch : null) {
  if (!fetcher || reply.verdict === 'stop' || reply.verdict === 'call' || reply.verdict === 'crisis' || reply.kind !== 'route') return { text: reply.answer, by: 'rules' };
  const p = cleanPersona(persona), ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetcher('/api/companion', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl && ctl.signal,
      body: JSON.stringify({ name: p.name, tone: p.tone, lang: reply.lang, answer: reply.answer, history: (history || []).slice(-4).map(h => ({ who: h.who, text: String(h.text).slice(0, 300) })) }) });
    const d = await r.json();
    if (!r.ok || !d.text) return { text: reply.answer, by: 'rules', why: 'AI not reachable' };
    const a = acceptPhrasing(d.text, reply, c, day);
    return a.ok ? { text: d.text.trim(), by: 'ai', model: d.model } : { text: reply.answer, by: 'rules', why: a.why };
  } catch (e) { return { text: reply.answer, by: 'rules', why: 'AI not reachable' }; }
  finally { tm && clearTimeout(tm); }
}
