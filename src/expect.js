/* What published guides describe after each procedure, by day. It never says a person's skin is as it should be:
   it shows the range the source gives, whether today is inside it, and when to contact the clinic.
   Read on 23 Dec 2026. Depth or type is never guessed; the person picks what their clinic told them. */
const AAD = { n: 'American Academy of Dermatology', u: 'https://www.aad.org/public/cosmetic/younger-looking/chemical-peels-faqs' };
const MAYO = { n: 'Mayo Clinic', u: 'https://www.mayoclinic.org/tests-procedures/laser-resurfacing/about/pac-20385114' };
const UTAH = { n: 'University of Utah Health', u: 'https://healthcare.utah.edu/healthfeed/2025/03/common-questions-about-microneedling' };
export const GUIDES = {
  Microneedling: [{ k: 'Microneedling', src: UTAH, heal: [5, 7], see: [[0, 3, 'Mild redness, swelling, dryness and itching for about three days.']] }],
  'Chemical peel': [
    { k: 'Light peel', src: AAD, heal: [1, 7], see: [[0, 7, 'Redness first; once it fades, scaling that lasts 3 to 7 days.']] },
    { k: 'Medium peel', src: AAD, heal: [7, 14], see: [[0, 2, 'Redness and swelling, with swelling that grows for the first 48 hours. Blisters may form.'], [0, 14, 'Skin that crusts and peels off between days 7 and 14.']] },
    { k: 'Deep peel', src: AAD, heal: [14, 21], see: [[0, 21, 'A bandaged area and two to three weeks of recovery at home, with several visits in the first week.']] },
  ],
  'Fractional laser': [
    { k: 'Ablative laser', src: MAYO, heal: [7, 10], see: [[0, 10, 'Swelling, itching and a change of colour while new skin covers the area.'], [0, 30, 'Full recovery takes at least a month, and the skin may look inflamed for several months.']] },
    { k: 'Nonablative laser', src: MAYO, heal: [0, 1], see: [[0, 1, 'Swelling or a change of colour for a few hours.']] },
  ],
  Injectable: [],
};
export function expectFor(proc, day) {
  return (GUIDES[proc] || []).map(g => ({ ...g, now: g.see.filter(([a, b]) => day >= a && day <= b).map(x => x[2]), past: day > g.heal[1] }));
}
export const WORSE = ['Redness, swelling or pain that grows instead of easing', 'Oozing, yellow crust or blisters nobody told me to expect', 'Fever, or changes in my vision', 'Anything that simply does not look or feel right to me'];
/* One spoken line for the Room and the companion, in their language. */
export function expectLine(proc, lang) {
  const g = GUIDES[proc] || [], r = g.map(x => [x.k, x.heal]);
  const P = { en: 'healing', es: 'recuperación', fr: 'récupération' }[lang];
  const NAMES = { es: { Microneedling: 'microneedling', 'Light peel': 'peeling ligero', 'Medium peel': 'peeling medio', 'Deep peel': 'peeling profundo', 'Ablative laser': 'láser ablativo', 'Nonablative laser': 'láser no ablativo' }, fr: { Microneedling: 'microneedling', 'Light peel': 'peeling léger', 'Medium peel': 'peeling moyen', 'Deep peel': 'peeling profond', 'Ablative laser': 'laser ablatif', 'Nonablative laser': 'laser non ablatif' } };
  return r.map(([k, h]) => `${(NAMES[lang] || {})[k] || k.toLowerCase()}, ${P} ${{ en: `${h[0]} to ${h[1]} days`, es: `de ${h[0]} a ${h[1]} días`, fr: `de ${h[0]} à ${h[1]} jours` }[lang]}`).join('; ');
}
