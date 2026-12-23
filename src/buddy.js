/* A message for someone the person trusts. It is written on the phone and sent by the person; nobody is notified on their own.
   It never holds ratings, photos, ticked warning signs or questions, whatever is chosen. */
const N = {
  en: { ret: 'retinoids', aha: 'glycolic and other AHAs', bha: 'salicylic acid', bpo: 'benzoyl peroxide', vc: 'vitamin C', nia: 'niacinamide', scr: 'scrubs', clay: 'clay masks', ha: 'hydrating serum' },
  es: { ret: 'retinoides', aha: 'glicólico y otros AHA', bha: 'ácido salicílico', bpo: 'peróxido de benzoilo', vc: 'vitamina C', nia: 'niacinamida', scr: 'exfoliantes', clay: 'mascarillas de arcilla', ha: 'sérum hidratante' },
  fr: { ret: 'rétinoïdes', aha: 'glycolique et autres AHA', bha: 'acide salicylique', bpo: 'peroxyde de benzoyle', vc: 'vitamine C', nia: 'niacinamide', scr: 'gommages', clay: 'masques à l’argile', ha: 'sérum hydratant' },
};
const PROC = { es: { Microneedling: 'microneedling', 'Fractional laser': 'láser fraccionado', 'Chemical peel': 'peeling químico', Injectable: 'inyectable' }, fr: { Microneedling: 'microneedling', 'Fractional laser': 'laser fractionné', 'Chemical peel': 'peeling chimique', Injectable: 'injectable' } };
const T = {
  en: { a: d => `Hi! I'm on day ${d} of recovering from a skin procedure and I'd like your help.`, p: (d, x) => `Hi! I'm on day ${d} of recovering from ${x} and I'd like your help.`, skip: 'I am skipping these for now:', day: 'until day', spf: 'If we go outside, remind me about sunscreen, a hat and shade.', call: 'If I mention fever, pain getting worse, swelling that spreads, oozing or changes in my vision, ask me to contact my clinic that same day. If I feel very unwell, call emergency services.', end: 'You do not need to check my skin or decide anything. Thank you!' },
  es: { a: d => `¡Hola! Voy en el día ${d} de recuperación de un procedimiento de piel y me gustaría que me ayudes.`, p: (d, x) => `¡Hola! Voy en el día ${d} de recuperación de ${x} y me gustaría que me ayudes.`, skip: 'Por ahora no uso:', day: 'hasta el día', spf: 'Si salimos, recuérdame el protector solar, el sombrero y la sombra.', call: 'Si menciono fiebre, dolor que empeora, hinchazón que se extiende, supuración o cambios en la vista, pídeme que contacte a mi clínica ese mismo día. Si me siento muy mal, llama a emergencias.', end: 'No tienes que revisar mi piel ni decidir nada. ¡Gracias!' },
  fr: { a: d => `Salut ! J'en suis au jour ${d} après un soin de la peau en clinique et j'aimerais ton aide.`, p: (d, x) => `Salut ! J'en suis au jour ${d} après un acte (${x}) et j'aimerais ton aide.`, skip: "Pour l'instant, je n'utilise pas :", day: "jusqu'au jour", spf: "Si on sort, rappelle-moi la crème solaire, le chapeau et l'ombre.", call: "Si je parle de fièvre, d'une douleur qui empire, d'un gonflement qui s'étend, de suintement ou de changements de vue, demande-moi de contacter ma clinique le jour même. Si je me sens très mal, appelle les urgences.", end: "Tu n'as pas à regarder ma peau ni à décider quoi que ce soit. Merci !" },
};
export function buddyText(c, day, { lang = 'en', proc = false, paused = true } = {}) {
  const t = T[lang] || T.en, n = N[lang] || N.en, by = {};
  c.SHELF.filter(p => !p.ask && p.from > day && n[p.id]).forEach(p => (by[p.from] = by[p.from] || []).push(n[p.id]));
  const lines = [proc ? t.p(day, (PROC[lang] && PROC[lang][c.P.proc]) || c.P.proc.toLowerCase()) : t.a(day)];
  if (paused && Object.keys(by).length) lines.push(t.skip + '\n' + Object.keys(by).map(Number).sort((a, b) => a - b).map(d => `- ${[...new Set(by[d])].join(', ')} (${t.day} ${d})`).join('\n'));
  lines.push(t.spf, t.call, t.end);
  return lines.join('\n\n');
}
/* What the clinic can send, one tap from the triage list. No health detail in the text: it may show on a lock screen. */
export function clinicMessage(p) {
  if (p.lvl >= 3) return 'Hi, this is your clinic. We saw your update and would like to talk with you today. Please call us at (555) 555-0100, or reply with a good time in the next hours.';
  if (p.lvl === 2) return /missed \d+ instruction/i.test(p.why) ? 'Hi, this is your clinic. We would like to go over your instructions together, it takes two minutes. When can we call you today?' : 'Hi, this is your clinic. We have not heard from you and want to know how you are. Could you do your 30-second check-in, or reply here? If something feels wrong, call us at (555) 555-0100.';
  if (p.lvl === 1) return 'Hi, this is your clinic. We received your question and someone from the team will answer you today.';
  return '';
}
