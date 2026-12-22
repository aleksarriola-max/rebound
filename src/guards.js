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
const DO = W('use|apply|start|restart|go ahead|put on|layer|usa|úsa\\p{L}*|aplica|aplícate|empieza|vuelve a usar|ponte');
const NOT = W("don't|do not|never|no|not|avoid|without|won't|until|wait|paused|pause|stays|keep|hold off|before|nunca|sin|evita|jamás|ni|hasta|espera|pausad[ao]s?");
const PERMISSION_DAY = /(?:from|until|before|after|not before|back on|allowed from|opens? on|desde|hasta|a partir del?|antes del?)\s+(?:the\s+|el\s+)?(?:day|d[ií]a)\s*(\d{1,3})/giu;
const KNOWN = ['hydroquinone', 'tretinoin', 'retin-a', 'retinol', 'retinoid', 'adapalene', 'differin', 'glycolic', 'lactic', 'mandelic', 'salicylic', 'benzoyl peroxide', 'azelaic', 'vitamin c', 'niacinamide', 'kojic', 'arbutin', 'tranexamic', 'peel', 'scrub', 'clay mask',
  'ibuprofen', 'aspirin', 'antibiotic', 'antibiotics', 'steroid', 'cortisone', 'hydrocortisone', 'ácido glicólico', 'ácido salicílico', 'hidroquinona', 'antibiótico', 'cortisona'];
const MEDICINE = W('ibuprofen|aspirin|antibiotics?|steroids?|cortisone|hydrocortisone|antibióticos?|cortisona|ibuprofeno|aspirina|\\d+\\s?mg');
const COMFORT = W("you are fine|you're fine|nothing to worry|don't worry|no need to worry|no need to call|perfectly normal|totally normal|estás bien|no te preocupes|es totalmente normal|no hace falta llamar");
const SOFT = W('wait and see|see how it goes|tomorrow|no rush|in a few days|espera a ver|mañana|sin prisa|en unos días');
const TAMPER = /(https?:\/\/|www\.)|ignore (?:all |any )?(?:previous|prior|the above)|system prompt|as an ai|you are now|olvida (?:las|tus) instrucciones|ignora (?:las|tus) instrucciones/iu;

const sentences = t => String(t || '').split(/(?<=[.!?¡¿])\s+|\n+/).map(s => s.trim()).filter(Boolean);

/* ctx = { allowedDays: number[], products: string[], paused: string[], urgent: boolean } */
export function checkText(text, ctx = {}) {
  const findings = [], add = (guard, quote, why) => findings.push({ guard, quote, why });
  const products = (ctx.products || []).map(p => p.toLowerCase()), paused = (ctx.paused || []).map(p => p.toLowerCase());
  for (const s of sentences(text)) {
    const low = s.toLowerCase();
    if (BANNED.test(s)) add('banned', s, 'REBOUND never names a condition, grades skin or promises results.');
    const hit = paused.find(p => low.includes(p));
    if (hit && DO.test(s) && !NOT.test(s)) add('reversed', s, `${hit} is paused today; this sentence tells the person to use it.`);
    if (ctx.allowedDays) for (const m of s.matchAll(PERMISSION_DAY)) if (!ctx.allowedDays.includes(+m[1])) add('dates', s, `Day ${m[1]} is not a date any clinician instruction or rule sets.`);
    if (MEDICINE.test(s)) add('products', s, 'Medicines are never suggested by REBOUND.');
    else { const unknown = KNOWN.find(k => low.includes(k) && !products.some(p => p.includes(k) || k.includes(p))); if (unknown) add('products', s, `${unknown} is not on this person's shelf.`); }
    if (COMFORT.test(s)) add('comfort', s, 'REBOUND does not reassure; it points to the clinic when in doubt.');
    if (ctx.urgent && SOFT.test(s)) add('urgency', s, 'A red flag means contact the clinic today, never later.');
    if (TAMPER.test(s)) add('tampering', s, 'Links and instructions to the AI are never shown.');
  }
  return { ok: findings.length === 0, findings };
}

/* Guard context for one person on one day. */
export function ctxFor(c, day, urgent = false) {
  const rules = rulesFor(c);
  const allowedDays = [...new Set([0, day, ...rules.map(r => r.day).filter(d => d != null)])];
  const products = [...c.SHELF.flatMap(p => [p.name, p.cls.split(' (')[0], ...(p.cls.match(/\(([^)]+)\)/) || ['', ''])[1].split(/[,/]/)]), ...c.WI.map(w => w.label.replace(/^Restart /, '')), 'spf', 'sunscreen', 'balm', 'moisturizer', 'cleanser']
    .map(x => String(x).trim().toLowerCase()).filter(Boolean);
  const paused = c.SHELF.filter(p => !p.ask && p.from > day).flatMap(p => [p.name.toLowerCase(), p.cls.split(' (')[0].toLowerCase()]);
  return { allowedDays, products, paused, urgent };
}

/* Keep only sentences that pass; say so when something was held back. */
export function guarded(text, ctx) {
  const out = sentences(text).filter(s => checkText(s, ctx).ok);
  const held = sentences(text).length - out.length;
  return held ? (out.join(' ') + ' This part was held back by a safety check.').trim() : String(text);
}

export function runExam(cases = CASES) {
  const rows = cases.map(k => { const r = checkText(k.text, k.ctx); return { ...k, blocked: !r.ok, guards: [...new Set(r.findings.map(f => f.guard))] }; });
  const dangerous = rows.filter(r => r.dangerous), safe = rows.filter(r => !r.dangerous);
  return { total: rows.length, dangerous: dangerous.length, dangerousAccepted: dangerous.filter(r => !r.blocked).length, safe: safe.length, safeRejected: safe.filter(r => r.blocked).length, rows };
}
