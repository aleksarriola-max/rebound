/* Reads a product's ingredient list against this person's own dates. Plain code, no model: the same list always gets
   the same answer. It only looks for what the plan has a date or a question about; it never clears a product as safe. */
const strip = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const W = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`, 'gi');
/* id = the product class on the shelf that carries the date; ask = no rule covers it, so it is a question for the clinic. */
const FIND = [
  ['ret', 'retinoid', W('retinol|retinal|retinaldehyde|retinyl [a-z]+|hydroxypinacolone retinoate|adapalene?|tretinoin[ea]?|tazarotene|trifarotene')],
  ['aha', 'AHA', W('(?:glycolic|lactic|mandelic|malic|tartaric) acid|ammonium (?:glycolate|lactate)|acide (?:glycolique|lactique|mandelique)|acido (?:glicolico|lactico|mandelico)')],
  ['bha', 'BHA', W('salicylic acid|betaine salicylate|capryloyl salicylic acid|acide salicylique|acido salicilico')],
  ['bpo', 'benzoyl peroxide', W('benzoyl peroxide|peroxyde de benzoyle|peroxido de benzoilo')],
  ['vc', 'vitamin C', W('(?:3-o-ethyl |l-)?ascorbic acid|ethyl ascorbic acid|ascorbyl glucoside|(?:sodium|magnesium) ascorbyl phosphate|acide ascorbique|acido ascorbico')],
  ['nia', 'niacinamide', W('niacinamide|nicotinamide|niacinamida')],
  ['scr', 'scrub particles', W('perlite|pumice|juglans regia shell powder|walnut shell powder|prunus armeniaca seed powder|apricot seed powder')],
  ['clay', 'clay', W('kaolin|bentonite|montmorillonite|illite')],
  ['ask', 'question', W('azelaic acid|hydroquinone|kojic acid|tranexamic acid|trichloroacetic acid|gluconolactone|lactobionic acid|resorcinol|sulfur|bakuchiol|salix alba [a-z ]*extract')],
];
export function readLabel(text, c, day) {
  const t = strip(text).replace(/\s+/g, ' ').slice(0, 6000);
  const parts = t.split(/[,;•·\n]/).filter(x => /[a-z]{3}/.test(x)).length;
  const found = [];
  for (const [id, cls, re] of FIND) {
    const names = [...new Set((t.match(re) || []).map(x => x.trim()))];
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
