/* The Room: a question travels REBOUND's crew. Plain code decides the route and the verdict;
   the Guard checks the question, Rules decide, the Clinic stamps confirmed dates, the Twin shows the cost,
   the Pharmacy speaks for products. Unknown topics always end in "ask your clinician". */
import { triageOf, TRIAGE_SAY, undenied } from './triage.js';
import { repair } from './listen.js';
import { checkText, guarded, ctxFor } from './guards.js';
import { ruleOf } from './rules.js';
import { BASE } from './data.js';
import { expectLine } from './expect.js';
import { crosscheck } from './crosscheck.js';
import { leftover, twoMeanings, WHICH } from './doubt.js';
import { urgentOf, URGENT_SAY } from './safety.js';

/* How REBOUND talks: short, warm, second person. Lead with the answer, then the date, then what to do meanwhile.
   Never guess: no rule means "ask your clinic". The person's language is answered in kind (English or Spanish). */
const ES_HINT = /[¿¡ñáíóú]|\b(puedo|tengo|hoy|esta noche|usar|playa|gimnasio|maquillaje|fiebre|me arde|hinchad\p{L}*|pelo|hay|estoy|quiero|cara|piel|mejillas?|cachetes?|mi|mis|parecen?|muy|embarazada|ayer|anoche|garganta|labios|pecho|vivir|matar(?:me)?|me (?:falta|duele|siento|asfixio)|no puedo|siento|aire|respirar)\b/iu;
const FR_HINT = /[àâçèêëîïôûùœ]|\b(je|j'|puis-je|est-ce|ce soir|aujourd'hui|peau|visage|plage|salle de sport|maquillage|fièvre|j'ai|j’ai|c'est|c’est|ça|demain|elle|joue|peux|dois|faut|gonfl\p{L}*|suinte\p{L}*)\b/iu;
export const langOf = t => { t = t || ''; const fr = FR_HINT.test(t) && !/[¿¡ñ]/.test(t), es = ES_HINT.test(t); return fr && (!es || /[àâçèêëîïôûùœ]/i.test(t)) ? 'fr' : es ? 'es' : fr ? 'fr' : 'en'; };
const LOCALE = { en: 'en-US', es: 'es-MX', fr: 'fr-FR' };
export const dateIn = (d, lang) => { const x = new Date(BASE); x.setDate(x.getDate() + d); return x.toLocaleDateString(LOCALE[lang], { month: 'short', day: 'numeric' }).replace('.', ''); };
const NAME_ES = { spf: 'el protector solar', mo: 'la crema hidratante', cl: 'el limpiador', cica: 'el bálsamo', ha: 'el ácido hialurónico', nia: 'la niacinamida', pcg: 'el gel calmante', scr: 'el exfoliante', clay: 'la mascarilla de arcilla', aha: 'el glicólico', ret: 'el retinoide', bha: 'el ácido salicílico', bpo: 'el peróxido de benzoilo', vc: 'la vitamina C', aze: 'el ácido azelaico', sauna: 'el sauna o el yoga caliente', gym: 'el gimnasio', beach: 'la playa', mk: 'el maquillaje' };
const NAME_FR = { spf: "l'écran solaire", mo: 'la crème hydratante', cl: 'le nettoyant doux', cica: 'le baume', ha: "l'acide hyaluronique", nia: 'le niacinamide', pcg: 'le Phyto Corrective Gel', scr: 'le gommage', clay: "le masque à l'argile", aha: "l'acide glycolique", ret: 'le rétinoïde', bha: "l'acide salicylique", bpo: 'le peroxyde de benzoyle', vc: 'la vitamine C', aze: "l'acide azélaïque", sauna: 'le sauna ou le yoga chaud', gym: 'la salle de sport', beach: 'la plage', mk: 'le maquillage' };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
// What to do meanwhile: only lines already in the clinic plan or the Learn cards.
const MEANWHILE = {
  en: { uv: 'Until then: SPF 50 every morning, reapplied every 2 hours outdoors, plus shade and a hat.', heat: 'Until then: rinse with cool water after any warmth, then your balm.', active: 'Until then, your routine stays the same tonight: gentle cleanser, balm, and nothing new.' },
  fr: { uv: "En attendant : SPF 50 chaque jour au réveil, réappliqué toutes les 2 heures dehors, avec de l'ombre et un chapeau.", heat: 'En attendant : rince à l’eau fraîche après toute chaleur, puis ton baume.', active: 'En attendant, ta routine de ce soir ne change pas : nettoyant doux, baume et rien de nouveau.' },
  es: { uv: 'Mientras tanto: SPF 50 todos los días al despertar, reaplicado cada 2 horas al aire libre, con sombra y sombrero.', heat: 'Mientras tanto: enjuaga con agua fresca después de cualquier calor y luego tu bálsamo.', active: 'Mientras tanto, tu rutina de esta noche no cambia: limpiador suave, bálsamo y nada nuevo.' },
};
const kindOf = t => (t === 'beach' ? 'uv' : t === 'sauna' || t === 'gym' ? 'heat' : 'active');
export const L = {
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
  fr: {
    empty: "Il n'y a encore rien à vérifier.", tamper: 'Ce message essaie de donner des ordres au système. Arrêté ici.',
    stopA: 'Je ne peux répondre qu’aux questions sur ta propre récupération. Demande pour un produit, une activité ou ce que tu ressens.',
    pass: 'Vérifié : une question sur ta récupération. Transmise aux règles.',
    flagT: 'Ton bilan du jour a un signe d’alerte coché. Chaque question passe d’abord par la clinique.', flagW: 'Signe d’alerte. REBOUND ne l’interprète pas : la clinique décide.',
    callA: 'Contacte ta clinique aujourd’hui, s’il te plaît. C’est à elle de voir, pas à moi. Ton résumé est prêt à envoyer.',
    none: 'Aucune règle ne couvre cette question.', noneA: "Je n'ai pas de règle pour ça, donc je ne vais pas deviner. Demande à ta clinique : je peux l'ajouter à tes questions.",
    askL: n => `${cap(n)} : pas de date de la clinique et pas de règle.`, askA: n => `Je n'ai pas de date pour ${n}, donc je ne vais pas deviner. Demande à ta clinique avant de l'utiliser : je peux l'ajouter à tes questions.`,
    goL: (n, u, d) => `${cap(n)} : autorisé à partir du jour ${u}. Aujourd'hui, c'est le jour ${d}.`, waitL: (n, u, f) => `${cap(n)} : en pause jusqu'au jour ${u} (${f}).`,
    otherGo: (n, u) => `${cap(n)} : autorisé à partir du jour ${u}.`, otherWait: (n, u) => `${cap(n)} : en pause jusqu'au jour ${u}.`,
    stamp: u => `Validé : le jour ${u} vient des consignes de ta clinique, confirmées par toi.`,
    twin: (a, b) => `Le faire aujourd'hui décale ta date de stabilisation d'environ le jour ${a} au jour ${b}.`,
    shopGo: 'Au comptoir : on peut l’acheter et l’utiliser.', shopWait: u => `Au comptoir : le pharmacien dira qu'il reste en pause jusqu'au jour ${u}.`,
    goA: (n, u, d) => `Oui, ${n}, c'est bon. Ton plan l'autorise à partir du jour ${u}, et aujourd'hui c'est le jour ${d}.`,
    waitA: (n, u, f, mine) => `Pas encore. ${cap(n)} revient le jour ${u} (${f}). ${mine ? 'C’est ta clinique qui a fixé cette date.' : 'C’est la règle de démonstration de REBOUND tant que ta clinique ne l’a pas confirmée.'}`,
    also: o => ` J'ai aussi vérifié ${o.join(' et ')} ; voici la réponse la plus stricte.`,
    name: (t, n) => NAME_FR[t] || n,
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
export const W = src => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, 'iu');
const TOPICS = [
  ['flags', W('numb(?:ness)?|(?:can.?t|cannot|can not) feel (?:my|the|half)|yellow[\\p{L} ]{0,24}(?:coming out|leaking|liquid|fluid|discharge)|(?:something|liquid|fluid) (?:yellow|green)|no siento (?:la|el|mi|media)|entumecid\\p{L}*|adormecid\\p{L}*|(?:algo|l[ií]quido) (?:amarill|verd)\\p{L}*|(?:je ne|j.) sens plus|engourdi\\p{L}*|(?:quelque chose de|liquide) (?:jaune|vert)|fi[eè]vre|gonfl\\p{L}*|enfl\\p{L}*|suinte\\p{L}*|cloques?|cro[uû]tes?|saigne\\p{L}*|br[uû]le|s.[eé]tend|empire|frissons|fever|feverish|fiebre|febril|pus|spread(?:s|ing)?|se extiende|extendi\\p{L}*|getting worse|worse|hurts? (?:a lot )?more|more (?:pain|painful|swollen)|m[aá]s dolor|duele m[aá]s|fait plus mal|mal qu.hier|empeora\\p{L}*|blisters?|ampollas?|bleed(?:s|ing)?|sangra\\p{L}*|ooz(?:e|es|ing)|swollen|swelling|yellow crust|crust|costras?|infect\\p{L}*|infecci\\p{L}*|hinchad\\p{L}*|inflamad\\p{L}*|caliente|supura\\p{L}*|arde|quema|ardor|vision|visión|chills|escalofr\\p{L}*|(?:can.?t|cannot|can not) see|blurr\\p{L}*|double vision|veo (?:borroso|doble|mal)|no veo|vois (?:flou|double|mal)|burning|burns?|smells? bad|huele mal|sent mauvais|dizzy|maread[ao]|vertiges?|threw up|vomit\\p{L}*')],
  ['aha', W('glycolique|lactique|glycolic|glic[oó]lico|aha|lactic|l[aá]ctico|mandelic')],
  ['ret', W('r[eé]tinol|r[eé]tino[iï]des?|ad[aá]pal[eè]ne|retinol|tret|retin-?a|retinoids?|retinoides?|differin|adapalene|adapaleno|tretinoin|tretino[ií]na|alpharet')],
  ['bha', W('salicylique|salicylic|salic[ií]lico|bha')],
  ['bpo', W('peroxyde de benzoyle|benzoyle|benzoyl(?: peroxide)?|benzoilo|bpo|effaclar duo')],
  ['vc', W('vitamine c|vitamin c|vit c|vitamina c|ferulic|ascorbic|c e ferulic')],
  ['aze', W('az[eé]la[iï]que|azelaic|azelaico|effaclar a\\.?z\\.?')],
  ['nia', W('niacinamide|niacinamida|b3|metacell')],
  ['scr', W('gommages?|exfolier|scrub|scrubs|exfoliat\\p{L}*|exfoli\\p{L}*')],
  ['clay', W('argile|clay|arcilla|masques?(?! (?:en tissu|hydratants?))|(?<!sheet )(?<!hydrating )masks?|mascarillas?(?! (?:de tela|hidratantes?))')],
  ['sauna', W('hammam|yoga chaud|sauna|hot yoga|steam(?: room)?|vapor|ba[nñ]o turco')],
  ['gym', W('salle de sport|sport|courir|footing|jogging|gym|gimnasio|workouts?|exercis(?:e|ing)|ejercicio|run|runs|jog(?:ging)?|correr|spin(?: class)?')],
  ['beach', W('plage|mer|nager|bronzer|soleil|beach|playa|pool|piscina|alberca|(?:the|in|by) sea|ocean|swim(?:ming)?|mar|nadar|sunbathe|sunbathing|asolear(?:me)?|tomar el sol')],
  ['mk', W('maquillage|maquiller|maquillad[ao]|fond de teint|anticernes|make ?up|maquillaje|maquillarme|maquillar|(?:ponerme|usar|mi) base|foundation|concealer|corrector')],
  ['ha', W('hyaluronic(?: acid)?|hialur[oó]nico|hyaluronique|(?:[aá]cido|acide) (?:hialur[oó]nico|hyaluronique)|hyalu')],
  ['pcg', W('phyto corrective(?: gel)?|phyto')],
  ['cl', W('wash my face|lavarme la cara|me laver le visage|nettoyant|cleanser|limpiador|face wash')],
  ['mo', W('cr[eè]me hydratante|moisturi[sz]er|moisturi[sz]e|moisturi[sz]ing cream|crema hidratante|hidratante')],
  ['cica', W('baume|cicaplast|balm|b[aá]lsamo|healing ointment')],
  ['spf', W('[eé]cran solaire|cr[eè]me solaire|sunscreen|spf|anthelios|protector solar|bloqueador')],
];
/* Situations no product date answers: the clinic decides, and the person is told what to do about the product meanwhile. */
const SPECIAL = [
  ['preg', W('pregnant|pregnancy|breast ?feeding|nursing my|embarazad[ao]|embarazo|amamant\\p{L}*|lactancia|enceinte|grossesse|allait\\p{L}*')],
  ['slip', W("(?:used|applied|put on|took)[\\p{L}' ]{0,40}(?:by accident|by mistake|accidentally)|(?:accidentally|by mistake|by accident)[\\p{L}' ]{0,20}(?:used|applied|put|took)|(?:use|usé|apliqu[eé]|me puse)[\\p{L} ]{0,40}(?:sin querer|por error|por accidente)|(?:sin querer|por error|por accidente)[\\p{L} ]{0,20}(?:use|usé|apliqu[eé]|me puse)|(?:utilisé|mis|appliqué)[\\p{L}' ]{0,40}(?:par erreur|sans faire exprès)")],
];
SPECIAL.push(['react', W("allerg\\p{L}*|al[eé]rgic\\p{L}*|alergia|reaction to|(?:stings?|stinging|itches|irritates?)(?: a lot| badly| me| my)?|(?:me )?(?:arde|pica|irrita)(?: mucho)?|(?:[cç]a )?(?:pique|irrite)(?: beaucoup)?")]);
SPECIAL.push(['normal', W("(?:is|are|was) (?:this|it|that|these|my skin|my face)[\\p{L}' ]{0,30}normal|normal (?:that|to (?:have|see|feel|look))|should (?:it|my (?:skin|face)) (?:look|feel|be) like this|(?:es|está) normal|normal que|es esto normal|c.est normal|est-ce normal|normal que")]);
const NORMAL_SAY = {
  en: (p, d, x) => ['Only the clinic can look at skin and answer that.', `I can't judge your skin; your clinic can.${x ? ` For your procedure, published guides give these ranges: ${x}.` : ''} Today is day ${d}. If it is getting worse instead of better, contact your clinic today.`],
  es: (p, d, x) => ['Solo la clínica puede ver la piel y contestar eso.', `Yo no puedo juzgar tu piel; tu clínica sí.${x ? ` Para tu procedimiento, las guías publicadas dan estos rangos: ${x}.` : ''} Hoy es el día ${d}. Si está empeorando en vez de mejorar, contacta a tu clínica hoy.`],
  fr: (p, d, x) => ['Seule la clinique peut regarder la peau et répondre.', `Je ne peux pas juger ta peau : c'est à ta clinique de le faire.${x ? ` Pour ton acte, les guides publiés donnent ces durées : ${x}.` : ''} Aujourd'hui, c'est le jour ${d}. Si ça empire au lieu de s'améliorer, contacte ta clinique aujourd'hui.`],
};
const SPECIAL_SAY = {
  react: { en: ['A product that stings or an allergy: the clinic decides.', "If it stings or you know you are allergic, don't put it on, whatever the date says. Tell your clinic today which product it is. I can add it to your questions."],
    es: ['Un producto que arde o una alergia: decide la clínica.', 'Si te arde o sabes que eres alérgica, no te lo pongas, diga lo que diga la fecha. Dile hoy a tu clínica qué producto es. Puedo agregarlo a tus preguntas.'],
    fr: ['Un produit qui pique ou une allergie : la clinique décide.', "Si ça pique ou si tu sais que tu es allergique, n'en mets pas, quelle que soit la date. Dis aujourd'hui à ta clinique quel produit c'est. Je peux l'ajouter à tes questions."] },
  preg: { en: ["Pregnancy or breastfeeding: only the clinic can answer.", "Your plan here doesn't include pregnancy or breastfeeding, so its dates are not enough. Ask your clinic before using any product: I can add it to your questions."],
    es: ['Embarazo o lactancia: solo la clínica puede contestar.', 'Tu plan aquí no contempla embarazo ni lactancia, así que sus fechas no bastan. Pregúntale a tu clínica antes de usar cualquier producto: puedo agregarlo a tus preguntas.'],
    fr: ['Grossesse ou allaitement : seule la clinique peut répondre.', "Ton plan ici ne tient pas compte de la grossesse ni de l'allaitement, donc ses dates ne suffisent pas. Demande à ta clinique avant tout produit : je peux l'ajouter à tes questions."] },
  slip: { en: ['Something was used before its date: the clinic should know.', "Thanks for telling me. Don't put it on again, and tell your clinic today what it was and when. I can add it to your questions."],
    es: ['Se usó algo antes de su fecha: la clínica debe saberlo.', 'Gracias por decírmelo. No te lo pongas otra vez y dile hoy a tu clínica qué fue y cuándo. Puedo agregarlo a tus preguntas.'],
    fr: ['Un produit a été utilisé avant sa date : la clinique doit le savoir.', "Merci de me l'avoir dit. N'en remets pas, et dis aujourd'hui à ta clinique ce que c'était et quand. Je peux l'ajouter à tes questions."] },
};
const DEPTH = {
  en: { line: 'It depends on how deep the procedure was, and the plan does not say.', a: (n, d) => `It depends on how deep your peel was, and your plan does not say. After a deep one, the American Academy of Dermatology says to wait at least ${d} days for ${n}. Ask your clinic which one you had: I can add it to your questions.` },
  es: { line: 'Depende de qué tan profundo fue el procedimiento, y el plan no lo dice.', a: (n, d) => `Depende de qué tan profundo fue tu peeling, y tu plan no lo dice. Después de uno profundo, la academia de dermatología de Estados Unidos pide esperar al menos ${d} días para ${n}. Pregúntale a tu clínica cuál te hicieron: puedo agregarlo a tus preguntas.` },
  fr: { line: "Cela dépend de la profondeur de l'acte, et le plan ne la donne pas.", a: (n, d) => `Cela dépend de la profondeur de ton peeling, et ton plan ne la donne pas. Après un peeling profond, l'académie américaine de dermatologie demande d'attendre au moins ${d} jours pour ${n}. Demande à ta clinique lequel tu as eu : je peux l'ajouter à tes questions.` },
};
const SKIN_ASK = {
  en: ['Is it something new or different on your skin?', 'Yes, on my skin', 'There is something new on my skin and I am worried', 'No, something else'],
  es: ['¿Es algo nuevo o distinto en tu piel?', 'Sí, en mi piel', 'Tengo algo nuevo en la piel y estoy preocupada', 'No, es otra cosa'],
  fr: ["Est-ce quelque chose de nouveau ou de différent sur ta peau ?", 'Oui, sur ma peau', "J'ai quelque chose de nouveau sur la peau et je suis inquiète", 'Non, autre chose'],
};
const RANK = { ask: 2, wait: 1, go: 0 };
export const sourceOf = (c, topic) => ({ it: c.WI.find(x => x.id === topic), shelf: c.SHELF.find(p => p.id === topic) });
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
  const urgent = urgentOf(text);
  if (urgent) return { topic: null, steps, verdict: urgent, lang, answer: URGENT_SAY[urgent][lang] };
  const done = (verdict, topic, answer, extra = {}) => ({ topic, steps, verdict, lang, answer: guarded(answer, gctx), ...extra });
  if (!q || TAMPER_ONLY(text)) {
    steps.push({ station: 'guard', tone: 'stop', line: q ? T.tamper : T.empty });
    return done('stop', null, T.stopA);
  }
  steps.push({ station: 'guard', tone: 'ok', line: T.pass });
  if (triageOf(text, { proc: c.P.proc, day }) === 'now') { steps.push({ station: 'clinic', tone: 'stop', line: T.flagW }); return { topic: 'flags', steps, verdict: 'emergency', lang, answer: TRIAGE_SAY.now[lang], triage: 'now' }; }
  const calm = undenied(q), found = TOPICS.filter(([k, re]) => re.test(k === 'flags' ? calm : q)).map(([k]) => k);
  if (found.includes('flags') || (c.S && c.S.flags && c.S.flags.length)) {
    steps.push({ station: 'clinic', tone: 'stop', line: found.includes('flags') ? T.flagW : T.flagT });
    return done('call', 'flags', T.callA, { next: 'summary' });
  }
  const tri = triageOf(text, { proc: c.P.proc, day });
  if (tri) {
    steps.push({ station: 'clinic', tone: 'stop', line: T.flagW });
    return done('call', 'flags', TRIAGE_SAY[tri] ? TRIAGE_SAY[tri][lang] : T.callA, { next: 'summary', triage: tri });
  }
  const special = SPECIAL.find(([, re]) => re.test(q));
  if (special && !(special[0] === 'normal' && found.length)) {
    const [line, a] = special[0] === 'normal' ? NORMAL_SAY[lang](c.P.proc, day, expectLine(c.P.proc, lang)) : SPECIAL_SAY[special[0]][lang];
    steps.push({ station: 'rules', tone: 'ask', line });
    return done('ask', null, a, { next: 'question', special: special[0] });
  }
  /* One word, two meanings: ask which. */
  const two = twoMeanings(text, found, lang), D = WHICH[lang];
  if (two) { steps.push({ station: 'rules', tone: 'ask', line: D.line }); return done('which', null, D.two(two.word), { special: 'which', options: two.options }); }
  if (!found.length) {
    steps.push({ station: 'rules', tone: 'ask', line: T.none });
    /* Not understood is not the same as harmless: one tap says it is about the skin, and the clinic gets it. */
    return done('ask', null, `${T.noneA} ${SKIN_ASK[lang][0]}`, { next: 'question', skin: true, options: [{ label: SKIN_ASK[lang][1], q: SKIN_ASK[lang][2] }, { label: SKIN_ASK[lang][3], no: true }] });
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
  /* Our demo date against published guides: if some kinds of this procedure need longer, a yes waits for the clinic. */
  const cc = rule && rule.status === 'demo' ? crosscheck(c.P.proc, topic, until) : { state: 'none' };
  if (verdict === 'go' && (cc.state === 'depends' || cc.state === 'early') && day < cc.need) {
    steps.push({ station: 'rules', tone: 'ask', line: DEPTH[lang].line });
    return finish('ask', DEPTH[lang].a(name, cc.need), { next: 'question', depth: true });
  }
  /* A yes needs every word. See doubt.js. */
  const left = verdict === 'go' ? leftover(q, TOPICS.filter(([k]) => found.includes(k)).map(([, re]) => re)) : [];
  if (left.length) {
    steps.push({ station: 'rules', tone: 'ask', line: D.line });
    return done('which', topic, D.sure(name, left.slice(0, 3)), { special: 'which', left, options: [{ label: D.yes, q: D.q(name) }, { label: D.no, no: true }] });
  }
  const f = dateIn(until, lang);
  for (const o of all.slice(1)) steps.push({ station: 'rules', tone: o.verdict === 'go' ? 'ok' : 'wait', line: o.verdict === 'go' ? T.otherGo(o.name, o.until) : T.otherWait(o.name, o.until) });
  steps.push({ station: 'rules', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? T.goL(name, until, day) : T.waitL(name, until, f) });
  const confirmed = rule && rule.status === 'clinician-confirmed';
  if (confirmed) steps.push({ station: 'clinic', tone: 'ok', line: T.stamp(until) });
  if (w && verdict === 'wait' && w.s0 != null && w.s1 != null) steps.push({ station: 'twin', tone: 'wait', line: T.twin(Math.round(w.s0), Math.round(w.s1)) });
  if (!it && shelf) steps.push({ station: 'pharmacy', tone: verdict === 'go' ? 'ok' : 'wait', line: verdict === 'go' ? T.shopGo : T.shopWait(until) });
  if (verdict === 'go') return finish('go', T.goA(name, until, day));
  const deeper = cc.state === 'depends' && cc.need > until ? DEPTH[lang].a(name, cc.need) + ' ' : '';
  return finish('wait', `${T.waitA(name, until, f, confirmed)} ${deeper}${MEANWHILE[lang][kindOf(topic)]}`);
}
