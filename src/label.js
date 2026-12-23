/* Reads a product's ingredient list against this person's own dates. Plain code, no model: the same list always gets
   the same answer. It only looks for what the plan has a date or a question about; it never clears a product as safe. */
const strip = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const W = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`, 'gi');
/* id = the product class on the shelf that carries the date; ask = no rule covers it, so it is a question for the clinic. */
const FIND = [
  ['ret', 'retinoid', W('retinol|retinal|retinaldehyde|retinyl [a-z]+|(?:iso|all-trans-)?-?(?:hydroxypinacolone )?retinoate|(?:all-trans )?retinoic acid|isotretinoin[ea]?|retinoid[es]?|retinoides?|vitamin[ea]? a(?: palmitate| acetate| propionate)?|adapalen[eo]?|tretinoin[ea]?|tazarotene|trifarotene')],
  ['aha', 'AHA', W('(?:glycolic|lactic|mandelic|malic|tartaric|fruit) acids?|(?:ammonium|sodium|calcium|potassium) glycolate|ammonium lactate|ahas?|alpha[- ]hydroxy(?:l)? acids?|saccharum officinarum[a-z() ]*extract|acides? (?:glycolique|lactique|mandelique|de fruits?)|acidos? (?:glicolico|lactico|mandelico|frutales)')],
  ['bha', 'BHA', W('salicylic acid|(?:betaine|sodium|zinc) salicylate|(?:capryloyl salicylic|lipohydroxy) acid|bhas?|beta[- ]hydroxy acids?|acide salicylique|acido salicilico')],
  ['bpo', 'benzoyl peroxide', W('benzoyl ?peroxide?|peroxyde de benzoyle|peroxido de benzoilo')],
  ['vc', 'vitamin C', W('(?:3-o-ethyl |l-)?ascorbic acid|ethyl ascorbic acid|ascorbyl glucoside|(?:tetrahexyldecyl|thd) ascorbate|ascorbyl tetraisopalmitate|(?:sodium|magnesium) ascorbyl phosphate|vitamin[ea]? c|acide ascorbique|acido ascorbico')],
  ['nia', 'niacinamide', W('niacinamide|nicotinamide|niacinamida')],
  ['scr', 'scrub particles', W('perlite|pumice|diatomaceous earth|(?:polyethylene|jojoba|cellulose) beads|(?:juglans regia|walnut)[a-z() ]*shell(?: powder)?|(?:prunus armeniaca|apricot)[a-z() ]*seed(?: powder)?')],
  ['clay', 'clay', W("kaolin(?:ite)?|bentonite|montmorillonite|illite|solum fullonum|fuller's earth|ghassoul|argile|arcilla")],
  ['ask', 'question', W('azelaic acid|(?:potassium )?azelaoyl[a-z ]*|(?:alpha-|beta-)?arbutin|hydroquinone|kojic acid|tranexamic acid|trichloroacetic acid|gluconolactone|lactobionic acid|phas?|(?:[a-z0-9]+-?)?(?:[a-z]+)?resorcinol|sul(?:f|ph)ur|bakuchiol|papain|bromelain|urea|salix [a-z]+[a-z() ]*extract|willow bark[a-z() ]*')],
];
/* Label photos lose a letter or a space ("glycolic acld", "GLYCOLICACID"). For the names that matter most, a word one or
   two letters away counts as that name: a wrong pause costs a question, a missed one costs skin. */
const NEAR = [['ret', 'tretinoin'], ['ret', 'adapalene'], ['aha', 'glycolicacid'], ['aha', 'mandelicacid'], ['bha', 'salicylicacid'], ['bpo', 'benzoylperoxide'], ['ask', 'azelaicacid'], ['ask', 'hydroquinone']];
function near(a, b) {
  if (Math.abs(a.length - b.length) > 2) return false;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let k = 1; k <= b.length; k++) q[k] = Math.min(p[k] + 1, q[k - 1] + 1, p[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); p = q; }
  return p[b.length] <= 2;
}
export function readLabel(text, c, day) {
  const t = strip(text).replace(/[’`]/g, "'").replace(/([a-z])[-\u00ad]\s*\n\s*([a-z])/g, '$1$2').replace(/(?<=[a-z])0(?=[a-z])/g, 'o').replace(/(?<=[a-z])1(?=[a-z])/g, 'l').replace(/\s+/g, ' ').slice(0, 20000);
  const parts = t.split(/[,;•·\n]/).filter(x => /[a-z]{3}/.test(x)).length;
  const found = [], close = {};
  for (const x of t.split(/[,;•·:/()\n]|\d+(?:\.\d+)? ?%/)) { const w = x.replace(/[^a-z0-9]/g, ''); if (w.length > 6) for (const [id, n] of NEAR) if (near(w, n)) (close[id] = close[id] || []).push(x.trim()); }
  for (const [id, cls, re] of FIND) {
    const names = [...new Set((t.match(re) || []).map(x => x.trim()))];
    if (!names.length && close[id]) names.push(...new Set(close[id]));
    if (!names.length) continue;
    const p = id === 'ask' ? null : c.SHELF.find(x => x.id === id);
    const st = !p || p.ask ? 'ask' : day >= p.from ? 'go' : 'wait';
    found.push({ id, cls, names, st, from: p && !p.ask ? p.from : null, by: p ? p.src : null });
  }
  const wait = found.filter(f => f.st === 'wait').sort((a, b) => b.from - a.from), ask = found.filter(f => f.st === 'ask');
  /* Too little text to be a full list: a named paused active still counts, but silence means nothing. */
  const verdict = c.S && c.S.flags && c.S.flags.length ? 'call' : wait.length ? 'wait' : ask.length ? 'ask' : parts < 5 ? 'short' : 'none';
  return { verdict, until: wait.length ? wait[0].from : null, found, parts };
}
