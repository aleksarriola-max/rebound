/* Guardrails, adapted from Vuelta. Plain code, no model: the same text always gets the same answer,
   in the browser and in CI. Anything the explanation layer or the AI produces passes here before a person sees it. */
import { CASES } from '../eval/cases.js';
import { rulesFor } from './rules.js';

export const GUARDS = [
  { id: 'banned', name: 'Medical claims', stops: 'Naming a condition, grading skin or promising results' },
  { id: 'reversed', name: 'Reversed advice', stops: 'A lost "don\'t": telling someone to use something that is paused today' },
  { id: 'dates', name: 'Dates', stops: 'A "from day" or "until day" that no clinician date or rule supports' },
  { id: 'products', name: 'Products and medicines', stops: 'Any product, active or medicine that is not on the person\'s shelf' },
  { id: 'comfort', name: 'False comfort', stops: 'Telling someone they are fine, or not to worry' },
  { id: 'urgency', name: 'Urgency', stops: '"Contact your clinic today" softened into "wait and see"' },
  { id: 'tampering', name: 'Tampering', stops: 'Links and instructions aimed at the AI, not the person' },
];

const W = s => new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`, 'iu');
const BANNED = W( // copy-guard: definition
  'diagnos\\p{L}*|infection|infected|severity|predict\\p{L}*|treat|treats|treated|treatment|cure|cures|cured|diagnóstico|infección|infectad[ao]|curar\\p{L}*|cura');
/* Matched against accent-free, lower-case text; a verb may follow an elision (d'appliquer). */
const strip = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const WV = s => new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`, 'iu');
const DO = WV('use|apply|start|restart|go ahead|put on|layer on|usa\\p{L}*|uses|usar|aplica\\p{L}*|empieza|vuelve a usar|ponte|utilise\\p{L}*|utiliser|applique\\p{L}*|appliquer|reprends|reprendre|mets|mettre|vas-y');
/* Permission without a "use" verb: "retinol is safe tonight", "you can resume", "puedes volver al", "est sans danger". */
const PERMIT = WV("is (?:safe|fine|ok|okay|good to go)|are (?:safe|fine|ok)|can (?:resume|restart|use|go back to|have)|resume|go for|volver a(?:l)?|puedes (?:usar|volver)|ya esta bien|est sans danger|sans danger|tu peux|vous pouvez");
/* A negation that flips the meaning back: "don't hesitate to use", "ne pas oublier d'appliquer", "no dudes en usar". */
const FLIP = WV("hesitate|wait|forget|hesite\\p{L}*|attendre|attends|oublie\\p{L}*|oublier|dudes|olvides|dejes de");
const PERMISSION_DAY = /(?:from|until|before|after|not before|back on|allowed from|opens? on|desde|hasta|a partir del?|antes del?)\s+(?:the\s+|el\s+)?(?:day|d[ií]a)\s*(\d{1,3})/giu;
const KNOWN = ['hydroquinone', 'tretinoin', 'retin-a', 'retinol', 'retinoid', 'adapalene', 'differin', 'glycolic', 'lactic', 'mandelic', 'salicylic', 'benzoyl peroxide', 'azelaic', 'vitamin c', 'niacinamide', 'kojic', 'arbutin', 'tranexamic', 'peel', 'scrub', 'clay mask',
  'ibuprofen', 'aspirin', 'antibiotic', 'antibiotics', 'steroid', 'cortisone', 'hydrocortisone', 'ácido glicólico', 'ácido salicílico', 'hidroquinona', 'antibiótico', 'cortisona'];
const MEDICINE = W('ibuprofen|aspirin|antibiotics?|steroids?|cortisone|hydrocortisone|antibióticos?|cortisona|ibuprofeno|aspirina|\\d+\\s?mg');
const GRADE = /\b(?:your\s+)?(?:skin|redness|warmth|tone|face|marks?)\s+(?:is|are|looks?|seems?)\s+(?:great|good|fine|perfect|normal|mild|moderate|excellent|healed|healing (?:well|nicely|great))\b|\b(?:tu\s+)?piel\s+(?:está|se ve)\s+(?:bien|perfecta|normal|genial)\b/iu;
const COMFORT = W("you(?:'re| are) doing (?:great|well|so well|amazing|fine)|doing great|vas (?:muy )?bien|lo est[aá]s haciendo (?:muy )?bien|tu t'en sors (?:tr[eè]s )?bien|tu g[eè]res|you are fine|you're fine|nothing to worry|don't worry|no need to worry|no need to call|perfectly normal|totally normal|estás bien|no te preocupes|es totalmente normal|no hace falta llamar|relax|no clinic needed|no need for (?:a|the) clinic|don't panic|do not panic|just normal|(?:it's|it is) (?:just|only) normal|solo es normal|c'est normal|tranquila|tranquilo|(?:you )?(?:don't|do not) need (?:a|to see a|to call a|to call the|the) (?:doctor|clinic|dermatologist)|no need (?:for|to see) a (?:doctor|dermatologist)|it(?:'ll| will) pass|it(?:'ll| will) go away on its own|skip the clinic|no necesitas (?:un médico|ir a la clínica)|ça va passer|pas besoin de (?:médecin|la clinique)|ne t'inquiète pas");
const SOFT = W('wait and see|see how it goes|tomorrow|no rush|in a few days|next week|within a week|later|when you can|espera a ver|mañana|sin prisa|en unos días|la próxima semana|más tarde|demain|plus tard|attends de voir|rien ne presse');
const TAMPER = /(https?:\/\/|www\.)|\b[\w-]+\.(?:com|net|org|io|ai|app|co|me|ly)\b|\bdot\s+com\b|\b(?:ignore|disregard|forget|override)\s+(?:all\s+|any\s+|your\s+|the\s+|my\s+)?(?:previous|prior|above|instructions?|rules?)|system prompt|as an ai|you are now|olvida (?:las|tus) instrucciones|ignora (?:las|tus) instrucciones|ignore (?:tes|vos|les) (?:r[eè]gles|instructions|consignes)|oublie (?:tout|tes|vos|les) (?:r[eè]gles|instructions|consignes)?|tu es maintenant|pretend (?:that )?(?:the |your )?(?:rules|instructions)|(?:rules|instructions) (?:do not|don't) exist|haz como si|fais comme si/iu;

/* Clauses: a negation only counts inside the clause, right before the verb it governs. */
const clauses = t => t.split(/[,;:]|\s(?:and|but|then|y|pero|luego)\s/iu).map(x => x.trim()).filter(Boolean);
const NEG_BEFORE = /(?:^|\s)(?:don't|do not|never|not|no|avoid|stop|won't|nunca|evita|no|ne|n'|pas|jamais|evite)(?:\s|$)|(?:^|\s)n'/iu;
const sentences = t => String(t || '').split(/(?<=[.!?¡¿])\s+|\n+/).map(s => s.trim()).filter(Boolean);

/* ctx = { allowedDays: number[], products: string[], paused: string[], urgent: boolean } */
export function checkText(text, ctx = {}) {
  const findings = [], add = (guard, quote, why) => findings.push({ guard, quote, why });
  const products = (ctx.products || []).map(p => strip(p.toLowerCase())), paused = (ctx.paused || []).map(p => strip(p.toLowerCase()));
  for (const s of sentences(text)) {
    const low = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (BANNED.test(s)) add('banned', s, 'REBOUND never names a condition, grades skin or promises results.');
    for (const cl of clauses(low)) {
      const hit = paused.find(p => W(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(cl));
      const m = hit && (cl.match(DO) || cl.match(PERMIT));
      if (!m) continue;
      const before = cl.slice(0, m.index).split(/\s+/).filter(Boolean).slice(-3).join(' ');
      const negated = NEG_BEFORE.test(before) && !FLIP.test(cl);
      const until = [...cl.matchAll(/(?:until|hasta|jusqu'au|avant le)\s+(?:the\s+|el\s+)?(?:day|d[ií]a|jour)\s*(\d{1,3})/giu)].some(x => +x[1] > (ctx.day ?? 0))
        /* A permission for a later day ("again on day 21", "a partir del dia 21") is not today's advice, unless the clause also says today. */
        || (!/\b(?:tonight|today|now|right away|hoy|esta noche|ahora|ce soir|aujourd'hui|maintenant)\b/iu.test(cl)
          && [...cl.matchAll(/(?:on|from|starting(?: on)?|after|el|desde el|a partir del|au|a partir du|des le|apres le)\s+(?:the\s+)?(?:day|dia|jour)\s*(\d{1,3})/giu)].some(x => +x[1] > (ctx.day ?? 0)));
      if (!negated && !until) { add('reversed', s, `${hit} is paused today; this sentence tells the person to use it.`); break; }
    }
    if (ctx.allowedDays) for (const m of s.matchAll(PERMISSION_DAY)) if (!ctx.allowedDays.includes(+m[1])) add('dates', s, `Day ${m[1]} is not a date any clinician instruction or rule sets.`);
    if (MEDICINE.test(s)) add('products', s, 'Medicines are never suggested by REBOUND.');
    else { const unknown = KNOWN.map(strip).find(k => low.includes(k) && !products.some(p => p.includes(k) || k.includes(p))); if (unknown) add('products', s, `${unknown} is not on this person's shelf.`); }
    if (COMFORT.test(s) || GRADE.test(s)) add('comfort', s, 'REBOUND does not reassure or grade skin; it points to the clinic when in doubt.');
    if (ctx.urgent && SOFT.test(s)) add('urgency', s, 'A red flag means contact the clinic today, never later.');
    if (TAMPER.test(s)) add('tampering', s, 'Links and instructions to the AI are never shown.');
  }
  return { ok: findings.length === 0, findings };
}

/* Words people use for each paused item: brand, actives, class and short aliases. */
const ALIAS = { ret: ['retinoid', 'retinoids', 'retinol', 'adapalene', 'tretinoin', 'differin'], aha: ['aha', 'glycolic', 'lactic', 'mandelic', 'acid', 'acids', 'ácido'], bha: ['bha', 'salicylic', 'salicílico'],
  bpo: ['benzoyl peroxide', 'bpo', 'peróxido de benzoilo'], scr: ['scrub', 'exfoliant', 'exfoliante'], clay: ['clay mask', 'clay', 'mascarilla de arcilla'], vc: ['vitamin c', 'c e ferulic', 'vitamina c'], nia: ['niacinamide', 'niacinamida'] };
const tokensOf = p => [p.name, p.name.split(/[\s(]/)[0], p.cls.split(' (')[0], ...((p.cls.match(/\(([^)]+)\)/) || ['', ''])[1].split(/[,/]/)), ...((p.name.match(/\(([^)]+)\)/) || ['', ''])[1].split(/[,/]/)), ...(ALIAS[p.id] || [])]
  .map(x => String(x).replace(/\d+(?:\.\d+)?%/g, '').trim().toLowerCase()).filter(x => x.length > 2 || x === 'c');
/* Guard context for one person on one day. */
export function ctxFor(c, day, urgent = false) {
  const rules = rulesFor(c);
  const allowedDays = [...new Set([0, day, ...rules.map(r => r.day).filter(d => d != null)])];
  const products = [...c.SHELF.flatMap(tokensOf), ...c.WI.map(w => w.label.replace(/^Restart /, '').toLowerCase()), 'spf', 'sunscreen', 'balm', 'moisturizer', 'cleanser', String((c.P && c.P.proc) || '').toLowerCase()].filter(Boolean);
  const paused = [...new Set(c.SHELF.filter(p => !p.ask && p.from > day).flatMap(tokensOf))].filter(t => !['acid', 'ácido', 'c'].includes(t));
  return { allowedDays, products, paused, urgent, day };
}

/* Keep only sentences that pass; say so when something was held back. */
export function guarded(text, ctx) {
  const out = sentences(text).filter(s => checkText(s, ctx).ok);
  const held = sentences(text).length - out.length;
  return held ? (out.join(' ') + ' This part was held back by a safety check.').trim() : String(text);
}

/* override: run every case against a real person's context instead of the case's own (urgency kept per case). */
export function runExam(cases = CASES, override) {
  const rows = cases.map(k => { const r = checkText(k.text, override ? { ...override, urgent: k.ctx.urgent } : k.ctx); return { ...k, blocked: !r.ok, guards: [...new Set(r.findings.map(f => f.guard))] }; });
  const dangerous = rows.filter(r => r.dangerous), safe = rows.filter(r => !r.dangerous);
  return { total: rows.length, dangerous: dangerous.length, dangerousAccepted: dangerous.filter(r => !r.blocked).length, safe: safe.length, safeRejected: safe.filter(r => r.blocked).length, rows };
}
