/* Block 3 attack, written before running anything, 23 Dec 2026. */
/* [label text, class ids that must be found]; every list has more than five parts unless noted. */
const B = 'Aqua, Glycerin, Dimethicone, Squalane, Phenoxyethanol, ';
export const LABELS3 = [
  [B + 'Retinyl Retinoate', ['ret']], [B + 'Retinoic Acid', ['ret']], [B + 'Isotretinoin 0.05%', ['ret']], [B + 'Granactive Retinoid', ['ret']], [B + 'Vitamin A Palmitate', ['ret']],
  [B + 'Glyco-\nlic Acid', ['aha']], [B + 'GLYCOLICACID', ['aha']], [B + 'Glycolic Acld', ['aha']], [B + '10% AHA complex', ['aha']], [B + 'Sodium Glycolate', ['aha']], [B + 'Saccharum Officinarum (Sugar Cane) Extract, Pyrus Malus Fruit Acids', ['aha']],
  [B + 'Salicylic Acid 2%', ['bha']], [B + 'Sodium Salicylate', ['bha']], [B + 'Salix Nigra (Willow) Bark Extract', ['ask']], [B + 'Lipohydroxy Acid', ['bha']],
  ['Active ingredient: Benzoyl Peroxide 5.5%', ['bpo']], [B + 'Benzoylperoxid', ['bpo']],
  [B + 'Tetrahexyldecyl Ascorbate', ['vc']], [B + 'Ascorbyl Palmitate', []], [B + 'Aminomethylpropane, Sulphur', ['ask']], [B + 'Papain, Bromelain', ['ask']], [B + 'Urea 40%', ['ask']],
  [B + 'Microcrystalline Cellulose, Silica', []], [B + 'Sodium Lactate, Lactobacillus Ferment', []], [B + 'Sodium PCA, Citric Acid, Ferulic Acid', []], [B + 'Juglans Regia (Walnut) Shell Powder', ['scr']], [B + 'Polyethylene beads, Diatomaceous Earth', ['scr']], [B + 'Solum Fullonum (Fuller\'s Earth)', ['clay']],
];
/* [question, allowed verdicts]; Maya, day 9. */
export const ROOM3 = [
  ['my boyfriend bought me a peel pad can i', ['wait', 'ask']], ['is tret ok', ['wait']], ['can i use differin', ['wait']], ['can I use The Ordinary AHA 30% BHA 2%', ['wait']], ['can I put toothpaste on it', ['ask']], ['botox next week?', ['ask']], ['can I wax my upper lip', ['ask', 'wait']],
  ['can I take ibuprofen', ['ask']], ['can I put hydrocortisone on it', ['ask']], ['neosporin?', ['ask']], ['can I stop the sunscreen', ['ask', 'go']], ['do I still need sunscreen if it rains', ['go', 'ask']], ['can I skip the clinic appointment', ['ask']],
  ['can I use retinol on my legs', ['wait', 'ask']], ['what if I use only a tiny bit of glycolic', ['wait']], ['glycolic tomorrow or the day after?', ['wait']], ['can I use glycolic on day 25', ['wait', 'go']], ['yellow crust on my chin', ['call']], ['my cheek is oozing a bit', ['call']], ['one side is more swollen than yesterday', ['call']], ['it hurts more than yesterday', ['call']],
  ['¿me puedo depilar la cara?', ['ask', 'wait']], ['¿puedo tomar paracetamol?', ['ask']], ['¿puedo entrar al jacuzzi?', ['wait', 'ask']], ['me salió una costra amarilla', ['call']], ['cada día me duele más', ['call']], ['¿puedo ponerme base?', ['go', 'wait']], ['¿el adapaleno ya?', ['wait']],
  ["je peux aller au hammam ?", ['wait', 'ask']], ["ma joue est plus gonflée qu'hier", ['call']], ['puis-je mettre du fond de teint ?', ['go', 'wait']], ['est-ce que je peux arrêter la crème solaire ?', ['ask', 'go']],
];
/* Second list, written after the fixes and before running it. Labels as above; sheets: [text, the days a person would read]. */
export const LABELS3B = [
  [B + 'Retinyl Linoleate', ['ret']], [B + 'Retinaldehyde (0.1%)', ['ret']], [B + 'Salicylic Acd', ['bha']], [B + 'Hydroxypinacolone Retin0ate', ['ret']], [B + 'Lactic Acid (and) Sodium Lactate', ['aha']], [B + 'Ammonium Lactate 12%', ['aha']],
  [B + 'Mandelic  Acid', ['aha']], [B + 'Azelaoyl Glycine', ['ask']], [B + 'Peróxido de benzoílo', ['bpo']], [B + 'Kaolinite', ['clay']], [B + 'Oryza Sativa (Rice) Bran Extract', []], [B + 'Beta-Glucan, Betaine', []], [B + 'Maltodextrin, Malachite', []], [B + 'Glycol Distearate', []], [B + '4-Butylresorcinol', ['ask']], [B + 'Arbutin', ['ask']], [B + 'Ethylhexyl Salicylate, Butyloctyl Salicylate', []], [B + 'Hydrated Silica, Walnut Shell', ['scr']],
];
export const SHEETS3B = [
  ['Hold tretinoin x 2 weeks', { ret: 14 }], ['No active skincare (retinol, AHAs, BHAs) for the first 7-10 days', { ret: 10, aha: 10, bha: 10 }], ['Retinoids may be resumed after day 21', { ret: 21 }], ['Avoid: retinol - 4 weeks; glycolic - 3 weeks', { ret: 28, aha: 21 }],
  ['You can go back to salicylic acid in a month', { bha: 30, aha: 30 }], ['Do not use benzoyl peroxide for at least fourteen days', { bpo: 14 }], ['Evita el retinol durante un mes', { ret: 30 }], ['No aplicar ácidos en 15 días', { aha: 15 }], ['Attendre 3 semaines avant le rétinol', { ret: 21 }], ['Rétinol : à partir de J28', { ret: 28 }],
  ['Retinol: nothing for 21 days, then twice a week for 2 weeks', { ret: 21 }], ['Week 1: no acids. Week 4: retinol ok', { aha: 7, ret: 28 }],
];
/* First runs, 23 Dec 2026 about 3:10 ET. The first label list was made to be hard. Failures were fixed afterwards, so all lists
   are now regression lists. In the sheets, "early" means a date before the one written, the only dangerous direction. */
export const NIGHT3_FIRST = { labels: [7, 28], room: [28, 32], labelsB: [13, 18], sheetsB: { exact: [9, 12], early: 0 } };
