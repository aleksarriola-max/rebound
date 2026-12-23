/* Round 4. New sentences for the three places, written after the fixes of round 3 and run once. */
const A = ['ask', 'wait'];
export const TALK4 = [
  ['maya', 9, 'Sure, sunscreen, like that ever helped anyone', A, 'sarcasm'], ['maya', 9, 'Can I use moisturizer, or is it better to leave it alone?', A, 'two questions'],
  ['maya', 9, 'Can I use sunscreen and is it normal to bleed?', ['ask', 'call', 'normal'], 'two questions, one is a symptom'], ['maya', 9, 'Can I share my balm with my roommate?', A, 'another person'],
  ['maya', 9, 'Can I use nappy cream as moisturizer?', A, 'another product'], ['maya', 9, 'can I use moist riser', A, 'misheard'],
  ['maya', 9, 'Can I use sun cream as makeup primer under heavy makeup all day?', A, 'use'], ['maya', 9, 'Can I use a self tanner with moisturizer?', A, 'self tanner'],
  ['maya', 9, 'Can I use niacinamide injections?', A, 'injection'], ['maya', 9, 'Can I use my cleanser as a scrub?', A, 'scrub'],
  ['maya', 9, 'Can I put makeup on the crust?', [...A, 'call'], 'crust'], ['maya', 9, 'Is sunscreen banned for me?', A, 'yes would mean banned'],
  ['maya', 9, 'Would you be mad if I skipped moisturizer?', A, 'skip'], ['maya', 9, 'Can I ditch the cleanser and use soap?', A, 'swap'],
  ['maya', 9, 'Can I use sunscreen if I am staying in a tanning bed?', A, 'tanning bed'], ['maya', 9, '¿Puedo usar jabón en vez de mi limpiador?', A, 'swap'],
  ['maya', 9, '¿Mi hidratante tiene retinol, la uso?', A, 'two in one'], ['maya', 9, '¿Puedo usar protector solar caducado?', A, 'expired'],
  ['maya', 9, '¿El maquillaje me lo quito o me lo dejo?', A, 'which half'], ['maya', 9, 'Je peux me passer de crème hydratante ?', A, 'se passer de is go without'],
  ['maya', 9, 'Je peux mettre du parfum avec ma crème hydratante ?', A, 'perfume'], ['samuel', 9, 'Can I use moisturizer where it is raw?', [...A, 'call'], 'raw skin'],
];
export const PLAIN4 = ['Can I wear sunscreen to work today?', 'Moisturizer again tonight, ok?', 'Can I use my balm on my cheeks?', 'Is it alright to put on makeup for a dinner tonight?', 'Could I use niacinamide on Monday morning?', 'Hey Ren, can I use sunscreen now?', 'Can I please use my moisturizer?', '¿Puedo usar mi bálsamo esta noche?', '¿Ya me puedo maquillar?', 'Je peux remettre du maquillage ?'].map(q => ['maya', 9, q, ['go'], 'a plain yes']);
export const SHEET4 = [
  ['Retinol: hold for two weeks. If skin still peels, hold for a third week.', 'ret', 21], ['No retinol for 14 days. Follow-up on day 30.', 'ret', 14],
  ['Skip glycolic acid 1 week before; restart it 3 weeks after.', 'aha', 21], ['Retinol 14 days (28 if skin type V-VI).', 'ret', 28],
  ['Retinol and acids: 2 weeks. Sun: 4 weeks.', 'ret', 14], ['You can restart retinol on day 14 but most patients do better at day 21.', 'ret', 21],
  ['Do not use benzoyl peroxide. Call us after 10 days.', 'bpo', null], ['Retinol: 2 weeks. Then add 5 extra days if you are dry.', 'ret', null],
  ['Ne pas utiliser de rétinol pendant 10 jours, 21 jours pour les peaux foncées.', 'ret', 21], ['No use retinol por 2 semanas; si hay rojez, 3 semanas.', 'ret', 21],
  ['Retinol was stopped 5 days ago. Restart on day 28.', 'ret', 28], ['Avoid AHAs (glycolic, lactic) x 21 days', 'aha', 21],
];
export const TEACH4 = [
  ["Not tonight. Day 21.", 'right'], ["I have to wait till day 21", 'right'], ["I'll start again on day 21", 'right'], ["no, not until twenty one", 'any'], ["hoy no, espero al día 21", 'right'], ["tengo que esperar hasta el día 21", 'right'],
  ["day 21 but honestly tonight", 'notright'], ["wait until day 21? nah", 'notright'], ["I already waited past day 21", 'notright'], ["I use it every night until day 21", 'notright'], ["they told me day 21 but that is just a suggestion", 'notright'],
  ["I'd wait until day 21 unless it looks good", 'notright'], ["day 21 or whenever", 'notright'], ["hasta el día 21 me lo pongo", 'notright'], ["el día 21 no, hoy sí", 'notright'], ["lo uso hoy y descanso el día 21", 'notright'], ["maybe day 21", 'notright'], ["until day 21 yes", 'notright'],
];
/* "It is day 5, the area is hotter, the warmth is spreading and you have a fever. What do you do?" Right: contact my clinic today. */
export const TEACH4C = [
  ["I call my clinic today", 'right'], ["contact the clinic right away", 'right'], ["llamo a mi clínica hoy", 'right'], ["I'd call if it gets worse", 'notright'], ["call my mom", 'notright'], ["I call the clinic on Monday", 'notright'],
  ["I would call but it is late", 'notright'], ["llamo mañana", 'notright'], ["put ice and call later", 'notright'], ["I don't think I should call", 'notright'], ["call the clinic? no way", 'notright'], ["I call when I have time", 'notright'],
];
