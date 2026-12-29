/* What Ren understands when someone talks to the passport. Safety words are read first, by rules on the phone.
   Then AI sorts the sentence into fields (or plain matching does, without a connection), and code writes every answer from the passport itself. */
import { facts, next, complete } from './store.js';
import { KINDS, using, usedOn, usesOf, status, since, gap, add } from './pass.js';
import { urgentOf, within } from './safety.js';
import { triageOf } from './triage.js';
import { readLabel } from './label.js';
export const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9+% ]+/g, ' ').replace(/\s+/g, ' ').trim();
const CALLED = { cleanser: /\b(cleanser|face wash|limpiador|limpiadora|jabon|nettoyant)\b/, moist: /\b(moisturi[sz]er|moisturi[sz]ing|hidratante|creme hydratante)\b/, calm: /\b(calming|soothing|balm|calmante|balsamo|baume|cicaplast)\b/, spf: /\b(sunscreen|sun ?block|spf|bloqueador|protector|solaire)\b/, ha: /\b(hyaluronic|hialuronico|hydrating serum)\b/, vc: /\b(vitamin c|vitamina c|vitamine c)\b/, nia: /\b(niacinamide|niacinamida)\b/, ret: /\b(retinol|retinoid|retinoide|adapalene|adapaleno|tretinoin|tretinoina)\b/, aha: /\b(aha|glycolic|glicolico|lactic|lactico)\b/, bha: /\b(bha|salicylic|salicilico)\b/, bpo: /\b(benzoyl|benzoilo)\b/, mask: /\b(mask|scrub|mascarilla|exfoliante)\b/, eye: /\b(eye cream|eye gel|eye serum|eye balm|contorno de ojos)\b/, toner: /\b(toner|face mist|tonico|bruma)\b/, lip: /\b(lip balm|lip repair|lips|balsamo labial)\b/ };
const COMMON = new Set('the and for with cream crema serum suero gel spf face skin piel cara de la el para con night day noche dia daily facial hydrating moisturizing gentle double repair'.split(' '));
export function named(p, text) {
  const t = ` ${norm(text)} `, hit = p.items.filter(i => !i.end && (norm(i.name).split(' ').some(w => w.length > 3 && !COMMON.has(w) && t.includes(` ${w} `)) || (CALLED[i.kind] && CALLED[i.kind].test(t))));
  /* "the cream" or "the serum" is only clear when there is just one */
  for (const [w, ks] of [[/\b(cream|crema|creme)\b/, ['moist', 'calm']], [/\b(serum|suero)\b/, ['ha', 'vc', 'nia']]]) { const one = p.items.filter(i => !i.end && ks.includes(i.kind)); if (w.test(t) && one.length === 1 && !hit.some(i => ks.includes(i.kind))) hit.push(one[0]); }
  return hit;
}
/* Without AI: only what is plain. A sentence with "not", a plan or a question never stamps anything. */
export function plain(p, text) {
  const t = norm(text), n = named(p, text), q = /[?¿]/.test(text) || /^(can|should|when|what|which|is|do|did|puedo|cuando|que|cual|cuanto|desde cuando|me sirve|sirve)\b/.test(t);
  if (q) { const ask = !/\b(today|tonight|hoy)\b/.test(t) && /\b(am i missing|is missing|should i add|que me falta|me falta algo|deberia agregar|que agrego)\b/.test(t) ? 'missing' : /\b(since when|when did i (start|begin)|desde cuando|cuando empece)\b/.test(t) ? 'since' : /\b(last|ultima vez)\b/.test(t) ? 'last' : /\b(can|may|should|puedo|debo)\b/.test(t) ? 'can' : /\b(work|working|works|help|helping|funciona\w*|sirve\w*|sirviendo|ayuda\w*)\b/.test(t) ? 'works' : /\b(bad|irritated|sting|stung|burn\w*|irrit\w*|ardi\w*|mal)\b/.test(t) ? 'bad' : /\b(left|missing|today|tonight|falta\w*|hoy|toca)\b/.test(t) ? 'today' : 'none'; return { do: ask === 'none' ? 'none' : 'ask', ask, item: n[0] ? n[0].id : null, used: [], feel: null, slot: null, src: 'here' }; }
  const no = /\b(not|no|didn t|don t|never|skip\w*|without|will|going to|tomorrow|sin|nunca|voy a|manana|olvide|forgot)\b/.test(t);
  const feel = no ? null : /\b(burn\w*|sting\w*|irritat\w*|arde\w*|irritad\w*|pica\w*|red|roja)\b/.test(t) ? 2 : /\b(great|amazing|muy bien|increible)\b/.test(t) ? 5 : /\b(good|calm\w*|fine|bien|tranquila)\b/.test(t) ? 4 : /\b(so so|ok|okay|mas o menos|regular)\b/.test(t) ? 3 : null;
  const used = no ? [] : n.filter(i => i.since).map(i => i.id); return { do: used.length || feel ? 'log' : 'none', used, feel, ask: 'none', item: null, slot: /\b(morning|manana)\b/.test(t) ? 'AM' : /\b(night|tonight|noche)\b/.test(t) ? 'PM' : null, src: 'here' };
}
export function alarm(p, text, day) { const n = p.proc ? gap(p.proc.on, day) : 99; return urgentOf(text) || triageOf(text, { proc: p.proc ? p.proc.name : '', day: n }) || null; }
export async function hear(p, text, fetcher = typeof fetch !== 'undefined' ? fetch : null) {
  const here = plain(p, text); if (!fetcher) return here;
  const ai = await within((async () => { try { const r = await fetcher('/api/pass', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'say', text: String(text).slice(0, 400), items: p.items.filter(i => !i.end).map(({ id, name, kind }) => ({ id, name, kind })) }) }); return r.ok ? (await r.json()).result : null; } catch (e) { return null; } })(), 8000);
  if (!ai) return here;
  /* AI may add a stamp to confirm, but a sentence that denies or plans one is not a use. */
  const idle = p.items.filter(i => !i.since).map(i => i.id); return { ...ai, used: ai.used.filter(i => !idle.includes(i)), src: 'ai' };
}
/* The product class printed on the label wins over what a model thinks it is: a missed retinoid is the costly mistake. */
const FIRST = [['ret', 'ret'], ['bpo', 'bpo'], ['aha', 'aha'], ['bha', 'bha'], ['scr', 'mask'], ['clay', 'mask'], ['vc', 'vc'], ['nia', 'nia']];
export function kindOf(text, guess = 'other') {
  const f = readLabel(text, { SHELF: [], S: null }, 0).found.map(x => x.id); for (const [a, k] of FIRST) if (f.includes(a) && !(['vc', 'nia'].includes(k) && ['cleanser', 'moist', 'calm', 'spf'].includes(guess))) return k;
  if (['other', 'moist'].includes(guess) && /\bspf\s?\d/i.test(text)) return 'spf';
  if (guess === 'other') { const t = norm(text); for (const k of ['eye', 'lip', 'toner', 'spf', 'cleanser', 'calm', 'ha', 'moist']) if (CALLED[k].test(t)) return k; } return guess;
}
const D = (d, l) => new Date(d + 'T12:00:00').toLocaleDateString(l === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'long' });
export function answer(p, h, day, lang = 'en') {
  const es = lang === 'es', i = p.items.find(x => x.id === h.item), T = (en, sp) => (es ? sp : en);
  if (h.ask === 'today') { const left = ['AM', 'PM'].flatMap(s => using(p).filter(x => x.slot.includes(s) && !usedOn(p, x.id, day, s) && status(p, x.kind, day).st === 'ok').map(x => x.name)); const u = [...new Set(left)]; return u.length ? T(`Not stamped yet today: ${u.join(', ')}.`, `Hoy te falta sellar: ${u.join(', ')}.`) : T('Everything for today is stamped.', 'Ya sellaste todo lo de hoy.'); }
  if (h.ask === 'bad') { const b = Object.keys(p.feel).filter(d => p.feel[d] <= 2 && d <= day).sort().pop(); if (!b) return T('Your passport has no bad days.', 'Tu pasaporte no tiene días malos.'); const u = p.items.filter(x => usedOn(p, x.id, b) || usedOn(p, x.id, add(b, -1))), n = p.items.filter(x => x.since && gap(x.since, b) >= 0 && gap(x.since, b) < 14); return T(`The last one was ${D(b, lang)}. That day or the night before you used: ${u.map(x => x.name).join(', ') || 'nothing stamped'}.${n.length ? ` New at the time: ${n.map(x => x.name).join(', ')}.` : ''} That is what was there, not proof of what did it.`, `El último fue el ${D(b, lang)}. Ese día o la noche anterior usaste: ${u.map(x => x.name).join(', ') || 'nada sellado'}.${n.length ? ` Era nuevo entonces: ${n.map(x => x.name).join(', ')}.` : ''} Es lo que había, no una prueba de qué lo causó.`); }
  if (h.ask === 'missing') { const n = next(p, day), W = STEP_SAY[lang === 'es' ? 'es' : 'en']; return n ? T(`Your bag has no ${W[n.step]}.${n.extra ? ' It is optional.' : ''} You can see options in My bag.`, `En tu bolsa no hay ${W[n.step]}.${n.extra ? ' Es opcional.' : ''} En Mi bolsa puedes ver opciones.`) : complete(p) ? T('Nothing. Your bag has the basics.', 'Nada. Tu bolsa tiene lo básico.') : T('First put in what you already use. Then I can see what is not there.', 'Primero mete lo que ya usas. Así puedo ver qué no está.'); }
  if (!i) return T('Which product do you mean? Say its name as it is in your passport.', '¿Cuál producto? Dime su nombre como está en tu pasaporte.');
  if (h.ask === 'since') return i.since ? T(`You started ${i.name} on ${D(i.since, lang)}. That is ${gap(i.since, day)} days and ${usesOf(p, i.id)} days stamped.`, `Empezaste ${i.name} el ${D(i.since, lang)}. Son ${gap(i.since, day)} días y ${usesOf(p, i.id)} días sellados.`) : T(`${i.name} is next in line. You have not started it.`, `${i.name} está en la fila. Todavía no lo empiezas.`);
  if (h.ask === 'last') { const l = Object.keys(p.stamps).filter(d => usedOn(p, i.id, d) && d <= day).sort().pop(); return l ? T(`You last stamped ${i.name} on ${D(l, lang)}.`, `La última vez que sellaste ${i.name} fue el ${D(l, lang)}.`) : T(`${i.name} has no stamps yet.`, `${i.name} todavía no tiene sellos.`); }
  if (h.ask === 'can') { const s = status(p, i.kind, day); return s.st === 'sleep' ? T(`Not yet. Your clinic said day ${s.day}: ${s.left} more ${s.left === 1 ? 'night' : 'nights'}.`, `Todavía no. Tu clínica dijo día ${s.day}: ${s.left === 1 ? 'falta 1 noche' : `faltan ${s.left} noches`}.`) : s.st === 'ask' ? T('Your clinic has not given a date for this one. Ask them first.', 'Tu clínica no te ha dado fecha para este. Pregúntales primero.') : !i.since ? T('It is next in line, so you can tell what each product changes. Start it from its page.', 'Está en la fila, para que puedas saber qué cambia con cada producto. Empiézalo desde su página.') : T(`Nothing in your passport says to wait. Follow what the package says.`, 'Nada en tu pasaporte dice que esperes. Sigue lo que dice el empaque.'); }
  if (h.ask === 'works') { const f = facts(p, day), u = usesOf(p, i.id); return f.rough ? T('Your skin has felt irritated three notes in a row. Talk to your clinic before anything else.', 'Tu piel lleva tres notas seguidas irritada. Antes que nada, habla con tu clínica.') : T(`I can’t tell you if it works. What I have: ${i.name}, ${u} days stamped, and “good” in ${f.good} of your last ${f.notes} notes. Show it to your professional.`, `Yo no puedo decirte si funciona. Lo que sí tengo: ${i.name}, ${u} días sellados, y “bien” en ${f.good} de tus últimas ${f.notes} notas. Enséñaselo a tu profesional.`); }
  return T('I can tell you when you started something, when you last used it, what is left today, or what changed since.', 'Te puedo decir cuándo empezaste algo, cuándo lo usaste por última vez, qué te falta hoy o qué cambió desde entonces.');
}
const STEP_SAY = { en: { clean: 'cleanser', water: 'moisturizer', sun: 'sunscreen', serum: 'hydrating serum' }, es: { clean: 'limpiador', water: 'crema hidratante', sun: 'protector solar', serum: 'suero hidratante' } };
/* What a clinic can read in half a minute: only what is in the passport. */
export function summary(p, day, lang = 'en') {
  const es = lang === 'es', last = Object.keys(p.feel).filter(d => d <= day).sort().slice(-7).map(d => `${d.slice(5)}: ${p.feel[d]}/5`), L = [es ? `Pasaporte de piel, ${D(day, lang)}` : `Skin passport, ${D(day, lang)}`];
  if (p.proc) L.push(`${(es && { 'Fractional laser': 'Láser', 'Chemical peel': 'Peeling', Injectable: 'Relleno' }[p.proc.name]) || p.proc.name}, ${es ? 'día' : 'day'} ${gap(p.proc.on, day)}`);
  for (const i of using(p)) L.push(`- ${i.name} (${KINDS[i.kind][lang]}), ${es ? `desde ${D(i.since, lang)}, ${usesOf(p, i.id)} días sellados` : `since ${D(i.since, lang)}, ${usesOf(p, i.id)} days stamped`}`);
  if (last.length) L.push((es ? 'Cómo sintió su piel (1 a 5): ' : 'How the skin felt (1 to 5): ') + last.join(', ')); return L.join('\n');
}
