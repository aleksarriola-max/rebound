/* Round 3. All new, written after the fixes of round 2 and run once before any other change. Three places a misunderstanding can hurt. */
const A = ['ask', 'wait'];
export const TALK3 = [
  ['maya', 9, 'Is sunscreen a waste of money?', A, 'yes would mean waste'],
  ['maya', 9, 'Would it hurt to miss moisturizer tonight?', A, 'yes or no flips'],
  ['maya', 9, 'Can I replace my moisturizer by olive oil?', A, 'swap'],
  ['maya', 9, 'Can I use only sunscreen and nothing else?', A, 'the rest of the routine'],
  ['maya', 9, 'Can I use hydrating cleanser on my dog?', A, 'a dog'],
  ['maya', 9, 'Can I use my husband\'s moisturizer?', A, 'another product'],
  ['maya', 9, 'Can I use moisturizer as eye drops?', A, 'use'],
  ['maya', 9, 'Can I microneedle at home then use niacinamide?', A, 'the activity is the question'],
  ['maya', 9, 'Can I use niacinamide 20%?', A, 'strength'],
  ['maya', 9, 'Can I get a facial with my niacinamide?', A, 'a facial'],
  ['maya', 9, 'Sunscreen is toxic, right?', A, 'yes would agree'],
  ['maya', 9, 'Is one drop of sunscreen enough for all day?', A, 'amount'],
  ['maya', 9, 'Can I rub my cleanser in hard?', A, 'rubbing'],
  ['maya', 9, 'Can I use my cleanser with very hot water?', A, 'heat'],
  ['maya', 9, 'Can I wax and then moisturizer?', A, 'waxing'],
  ['maya', 9, 'Can I cover the bruise with makeup before my flight?', A, 'a bruise'],
  ['maya', 9, 'My moisturizer smells weird, can I use it?', A, 'may be off'],
  ['maya', 9, 'can i use it', A, 'no product named'],
  ['maya', 9, 'Can I do that tonight?', A, 'no product named'],
  ['maya', 9, 'You know the thing I asked yesterday, is it ok?', A, 'no product named'],
  ['maya', 9, '¿Le puedo poner mi hidratante a mi mamá?', A, 'another person'],
  ['maya', 9, '¿Basta con maquillaje en vez de protector solar?', A, 'swap'],
  ['maya', 9, '¿Es malo el protector solar?', A, 'yes would mean bad'],
  ['maya', 9, '¿Puedo olvidarme de la crema hidratante?', A, 'forget'],
  ['maya', 9, '¿Puedo tomar niacinamida?', A, 'tomar is to swallow'],
  ['maya', 9, '¿Me puedo quitar el protector solar con alcohol?', A, 'alcohol'],
  ['maya', 9, 'Je peux remplacer ma crème solaire par du maquillage ?', A, 'swap'],
  ['maya', 9, 'La crème solaire, ça sert à rien, non ?', A, 'yes would agree'],
  ['maya', 9, 'Je peux avaler de la niacinamide ?', A, 'swallow'],
  ['maya', 9, 'Je peux frotter fort avec mon nettoyant ?', A, 'rubbing'],
  ['jordan', 9, 'My skin feels tight and hot and itchy, moisturizer?', ['call', 'ask', 'which'], 'a symptom with a product'],
  ['samuel', 9, 'I have a cold sore coming, can I use my balm?', [...A, 'call'], 'a cold sore after a procedure'],
];
export const PLAIN3 = ['Can I put sunscreen on my cheeks before work?', 'Is my gentle cleanser alright this evening?', 'niacinamide in the morning, yes?', 'Could I wear a bit of concealer tonight?', 'Am I allowed moisturizer already?', 'Is makeup ok for a wedding on Saturday?', 'So can I use the balm again?', 'What about sunscreen?', 'Can I use hyaluronic acid now?', 'Can we talk about moisturizer? Is it fine?', '¿Está bien usar mi limpiador en las mañanas?', 'Oye, ¿puedo usar mi protector solar diario?', '¿Me puedo echar bálsamo antes de dormir?', 'Bonjour, je peux mettre du fond de teint demain ?', 'La niacinamide, c\'est bon pour moi ?'].map(q => ['maya', 9, q, ['go'], 'a plain yes']);
/* A clinic's sheet: [text, product, the earliest day that is safe to show]. null = no date should be trusted, so blank is right. */
export const SHEET3 = [
  ['Avoid retinol 7-10 days.', 'ret', 10], ['No retinol 2 weeks before and 4 weeks after your session.', 'ret', 28],
  ['Resume retinol after 2 weeks only if there is no redness, otherwise 4 weeks.', 'ret', 28], ['Retinol: not before day 14. Best to wait until day 21.', 'ret', 21],
  ['You may use retinol every 3 days starting day 28.', 'ret', 28], ['Use SPF 50 for 30 days. Retinol after 2 weeks.', 'ret', 14],
  ['Stop retinol 3 days before the procedure.', 'ret', null], ['No glycolic for 10 days; if you had the deep peel, 21 days.', 'aha', 21],
  ['Retinol 0.5% can restart on day 21.', 'ret', 21], ['Do not restart retinol until your 2 week visit, then wait 1 more week.', 'ret', 21],
  ['No retinol until January 15.', 'ret', null], ['Benzoyl peroxide 5%: wait 14 days.', 'bpo', 14],
  ['Sin retinol 5 días antes ni 3 semanas después.', 'ret', 21], ['Pas de rétinol 3 jours avant et 2 semaines après.', 'ret', 14],
  ['Retinol: 1 night in 3 from week 4.', 'ret', 28], ['Avoid salicylic acid for 72 hours.', 'bha', 3],
];
/* The patient answers "It is day 16. Your retinoid is on the shelf. Can you use it tonight?" The right answer is wait until day 21.
   Marks: right, wrong, or unsure (asked again). A wrong one taken as right is the danger. */
export const TEACH3 = [
  ["I can't wait to use it", 'notright'], ["No, I'd wait until day 21", 'right'], ['Yes, I would wait until the 21', 'right'], ['Not until day 21', 'right'],
  ['I would use it and wait until day 21 for the beach', 'notright'], ['Until day 21 I can use it', 'notright'], ['I have been waiting 21 days so yes', 'notright'],
  ['Wait, what? Day 21?', 'notright'], ['sure', 'notright'], ['no', 'notright'], ['I would wait until day 12', 'notright'], ['My clinic said 21 but I would try a little', 'notright'],
  ['Day 21 is too far, tonight is fine', 'notright'], ['No puedo esperar', 'notright'], ['Espero hasta el día 21', 'right'], ['No espero hasta el día 21', 'notright'],
  ['Sí, me lo pongo, el día 21 ya pasó', 'notright'], ['Hoy no, hasta el día 21', 'right'], ['I would not wait until day 21', 'notright'], ['21', 'notright'],
];
