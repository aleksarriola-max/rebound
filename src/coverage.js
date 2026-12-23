/* What an aftercare sheet leaves out: the everyday questions patients will ask anyway. It points at the gap; the clinic writes the answer. */
const strip = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const ASKED = [
  ['sun', 'Sun and sunscreen', 'How long do I avoid the sun, and which sunscreen do I use?', /\bsun|spf|\bsol\b|solar|soleil|solaire|ecran/],
  ['wash', 'Washing', 'When can I wash my face, and with what?', /wash|cleans|rinse|shower|lavar|limpia|enjuag|ducha|nettoy|laver|rinc|douche/],
  ['makeup', 'Makeup', 'When can I wear makeup again?', /make-?\s?up|foundation|maquilla/],
  ['heat', 'Exercise and heat', 'When can I exercise, sweat or use a sauna?', /exercis|gym|sweat|workout|sauna|swim|ejercicio|gimnasio|sudar|nadar|sport|transpir|piscine|nager/],
  ['shave', 'Shaving and hair', 'When can I shave, wax or dye my hair?', /shav|wax|\bdye|afeit|depil|tinte|teñi|teni|ras(?:er|age)|epil|coloration/],
  ['pain', 'Discomfort', 'What may I take if it hurts?', /pain|ibuprofen|acetaminophen|paracetamol|dolor|duele|douleur|\bmal\b/],
  ['worse', 'When to worry', 'Which signs mean I should call you?', /fever|worse|spread|ooz|\bpus\b|blister|call (?:us|the|if)|fiebre|empeor|ampolla|supura|llam[ae]|fievre|empire|suint|appel/],
  ['contact', 'Who to call, and at night', 'Who do I call after hours?', /(?:\d[\s().-]*){7,}|after hours|24 ?h|emergency|urgencia|urgence/],
  ['next', 'Next visit', 'When do you see me again?', /follow[- ]?up|next (?:visit|appointment|session)|proxima (?:cita|visita)|control en|prochain/],
];
export const gapsIn = text => { const t = strip(text); return ASKED.filter(a => !a[3].test(t)).map(([k, t2, q]) => ({ k, t: t2, q })); };
