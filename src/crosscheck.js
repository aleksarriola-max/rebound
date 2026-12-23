/* Our own rules, questioned. What published guides say about the same thing, re-read on 23 Dec 2026.
   A demo rule may never be more generous than the strictest guide for that procedure when we do not know which kind the person had.
   A clinician's confirmed date always wins: they know the depth, we do not. */
const AAD = { n: 'American Academy of Dermatology', u: 'https://www.aad.org/public/cosmetic/younger-looking/chemical-peels-faqs' };
const UTAH = { n: 'University of Utah Health', u: 'https://healthcare.utah.edu/healthfeed/2025/03/common-questions-about-microneedling' };
export const GUIDE = {
  Microneedling: { mk: [{ day: 2, src: UTAH }], gym: [{ day: 7, src: UTAH }], beach: [{ day: 7, src: UTAH }] },
  'Chemical peel': {
    mk: [{ kind: 'medium', day: 5, src: AAD }, { kind: 'deep', day: 14, src: AAD }],
    beach: [{ kind: 'medium', day: 14, src: AAD }, { kind: 'deep', day: 90, src: AAD }],
  },
};
/* 'ok' our date is at least as late as every guide; 'depends' some kinds need longer; 'early' all need longer; 'none' we found no guide */
export function crosscheck(proc, id, day) {
  const g = (GUIDE[proc] || {})[id]; if (!g || day == null) return { state: 'none' };
  const longer = g.filter(x => x.day > day);
  return { state: !longer.length ? 'ok' : longer.length < g.length || g[0].kind ? 'depends' : 'early', need: Math.max(...g.map(x => x.day)), kind: longer.length ? longer[longer.length - 1].kind : null, src: g[0].src };
}
