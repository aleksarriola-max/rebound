/* A need is not an idea. These first directions were written by us; the AI can add more, and every one goes through the same filter. */
import { FRICTIONS, PHASE, segName } from './lab.js';
export const IDEAS = {
  greasy: [['Two-night balm', 'A light veil for the first hour, and a richer layer that is pressed on only where skin feels tight.', 'Do people still use it on night ten?'], ['Pillow-dry finish', 'A balm made to be felt for a minute and then forgotten, with a card to blot against.', 'Does it mark a pillowcase?'], ['Single-night pods', 'One small amount per night, so nobody has to guess how much is enough.', 'Is anything left in the pod?']],
  white: [['Shade-matched recovery sunscreen', 'A tinted mineral sunscreen made in deep shades first, for skin that has just had a procedure.', 'Would they wear it to work without makeup on top?'], ['Shade card from the clinic', 'The clinic picks the shade on day zero, so the first tube already fits.', 'Is the first shade the right one?'], ['Press-on sunscreen cushion', 'A tinted cushion that is pressed, not rubbed.', 'Is the finish even without a mirror?']],
  sting: [['Sunscreen for the first week', 'One short-life tube made only for the first days, with a very short ingredient list.', 'Do they finish the tube?'], ['Try-me corner', 'A pack with a small tester to use behind the ear the day before.', 'Do people use the tester first?'], ['Shade you wear', 'A soft face shield or hat designed with clinics for the days when nothing feels good on skin.', 'Would they leave the house in it?']],
  shave: [['Recovery shave kit', 'A no-blade trim guard and a cushioning gel, with the date to pick up the razor again printed on the lid.', 'Do people wait for the date?'], ['Beard-friendly balm', 'A balm that reaches skin through stubble and leaves no residue in hair.', 'Can they apply it in under a minute?'], ['Day-zero barber card', 'A card for the barber that says what to skip and until when.', 'Does the barber read it?']],
  cover: [['Cover that comes off with water', 'A light tint meant for healing skin, removed without rubbing.', 'Is it gone after one rinse?'], ['Back-to-work kit', 'Three days of cover and sunscreen in one small pack from the clinic.', 'Do they go back to work sooner?'], ['Cover-up date on the pack', 'A tint sold with a tag that says when it can be opened.', 'Do people check before opening?']],
  hot: [['Fridge-door balm', 'A balm shaped to live in the fridge door and glide on cold.', 'Do they reach for it at night?'], ['Cooling pillow layer', 'A washable cool layer from the clinic for the first three nights.', 'Do they sleep through?'], ['Night mist that needs no hands', 'A fine mist for the moment skin feels hot, with nothing to rub.', 'Is one spray enough?']],
  steps: [['One-step night', 'Cleanser and balm designed as a single pass for the first week.', 'How many nights are skipped?'], ['Numbered minis', 'A strip of small doses numbered by day; an empty slot shows a missed night.', 'Does the strip end on time?'], ['The three-line routine', 'A pack whose front only shows tonight.', 'Can they say tonight\'s step without reading twice?']],
  touch: [['No-hands applicator', 'A soft cooled roller or paddle that is rinsed clean between uses.', 'Do they still use fingers?'], ['Spray-on balm', 'A balm that lands as a mist and settles by itself.', 'Is it even without rubbing?'], ['Lay-on sheet', 'A thin sheet that leaves the balm behind when it is lifted.', 'Does lifting it feel comfortable?']],
};
const NO = /\b(diagnos\w*|infect\w*|severity|predict\w*|treat\w*|cure[sd]?|heals?|healing faster|prevents?|repairs?|clinically|proven|guarantee\w*|dermatologist|fda|approved|safe for|retin\w*|acid|steroid|hydroquinone|laser|tea|extracts?|aloe|vitamin|collagen|mineral-based|zinc)\b/i; // copy-guard: definition
/* Skin that is still recovering: nothing scented, sticky, hot or abrasive, however good the idea sounds. */
const UNKIND = /\b(fragran\w*|scent\w*|perfum\w*|aroma\w*|essential oils?|exfoliat\w*|scrub\w*|peel\w*|abrasive|adhesive|adher\w*|sticky|sticker|tape|heat\w*|warming|massag\w*|needle\w*|microneedl\w*|vibrat\w*|app)\b/i;
const RIVAL = /\b(l.or[eé]al|la roche|cerave|vichy|skinceuticals|skinbetter|est[eé]e|clinique|aveeno|avene|bioderma|eucerin|neutrogena|nivea|dove)\b/i;
/* AI ideas are kept only if they are short, make no promise about skin, and name no ingredient, brand or number. */
export function cleanIdeas(list, f) {
  const seen = new Set((IDEAS[f] || []).map(i => i[0].toLowerCase())), out = [];
  for (const x of Array.isArray(list) ? list : []) {
    const v = ['name', 'idea', 'test'].map(k => (x && typeof x[k] === 'string' ? x[k].replace(/\s+/g, ' ').trim() : ''));
    const all = v.join(' ');
    if (v.some(t => t.length < 4) || v[0].length > 48 || v[1].length > 200 || v[2].length > 120 || NO.test(all) || UNKIND.test(all) || RIVAL.test(all) || /\d|https?:|[<>{}]/.test(all) || seen.has(v[0].toLowerCase())) continue;
    seen.add(v[0].toLowerCase()); out.push(v);
  }
  return out.slice(0, 3);
}
const WANT = { greasy: 'non greasy night balm', white: 'no white cast sunscreen deep skin', sting: 'non stinging sunscreen', shave: 'shaving', cover: 'makeup cover redness', hot: 'cooling balm', steps: 'one step kit', touch: 'no touch applicator' };
export const searchFor = l => 'https://www.google.com/search?q=' + encodeURIComponent(`${WANT[l.f]} after ${l.g.p >= 0 ? ['microneedling', 'laser', 'chemical peel'][l.g.p] : 'skin procedure'}`);
export const needText = l => `${FRICTIONS[l.f]}, ${PHASE[l.h]}, ${segName(l.g)}`;
