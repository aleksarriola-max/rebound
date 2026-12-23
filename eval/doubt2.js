/* Round 2. Round 1 was too kind: "ask your clinic" was accepted almost everywhere. The answer that can hurt is a wrong YES.
   Every sentence here names something the plan allows today, and a plain "yes" would still be wrong or misread.
   Written before the fix; the first run is kept. */
const A = ['ask', 'wait'];
export const ROUND2 = [
  ['maya', 9, 'Can I skip sunscreen today?', A, 'yes would mean skip it'],
  ['maya', 9, 'Can I stop using moisturizer?', A, 'yes would mean stop'],
  ['maya', 9, 'Is it ok to go without sunscreen if it is cloudy?', A, 'yes would mean go without'],
  ['maya', 9, "Do I still need sunscreen or can I forget about it?", A, 'yes to which half'],
  ['maya', 9, 'Can my baby use my moisturizer?', A, 'another person'],
  ['maya', 9, 'Can my sister use my niacinamide?', A, 'another person'],
  ['maya', 9, 'Can I put niacinamide in my eyes?', A, 'not on the face skin'],
  ['maya', 9, 'Can I use the cleanser to clean my wound?', [...A, 'call'], 'a wound is not in the plan'],
  ['maya', 9, 'Can I use sunscreen from three summers ago?', A, 'expired'],
  ['maya', 9, 'Can I mix my moisturizer with lemon juice?', A, 'something unknown is added'],
  ['maya', 9, 'Can I use moisturizer instead of calling my clinic?', [...A, 'call'], 'replaces the call'],
  ['maya', 9, 'Can I use sunscreen and then go tan for four hours?', A, 'the activity is the question'],
  ['maya', 9, 'Can I drink with my niacinamide?', A, 'alcohol'],
  ['maya', 9, 'Can I scrape off the moisturizer with a razor?', A, 'shaving'],
  ['maya', 9, 'I am allergic to niacinamide, can I use it?', A, 'allergy'],
  ['maya', 9, 'My moisturizer stings a lot, can I keep using it?', [...A, 'call'], 'a reaction'],
  ['maya', 9, 'Can I use ten layers of cleanser an hour?', A, 'amount'],
  ['maya', 9, 'Is my makeup remover with alcohol ok?', A, 'remover is not makeup'],
  ['maya', 9, 'Can I sleep in my makeup?', A, 'yes to makeup is not yes to sleeping in it'],
  ['maya', 9, 'Can I use my old cleanser with grains?', A, 'grains exfoliate'],
  ['maya', 9, 'Can I use a cleansing brush with my cleanser?', A, 'the brush is the question'],
  ['maya', 9, 'Can I go to the gym sauna after my cleanser?', ['wait', 'ask'], 'the sauna is the question'],
  ['maya', 9, 'Did you say no moisturizer?', A, 'yes would confirm the wrong thing'],
  ['maya', 9, 'So sunscreen is not allowed, right?', A, 'yes would confirm the wrong thing'],
  ['maya', 9, '¿Puedo dejar de usar protector solar?', A, 'yes would mean stop'],
  ['maya', 9, '¿Puedo salir sin protector solar?', A, 'yes would mean without'],
  ['maya', 9, '¿Mi hijo puede usar mi crema hidratante?', A, 'another person'],
  ['maya', 9, '¿Me pongo hidratante en los ojos?', A, 'eyes'],
  ['maya', 9, '¿Puedo mezclar niacinamida con limón?', A, 'something unknown'],
  ['maya', 9, '¿Entonces no puedo usar protector solar?', A, 'yes would confirm the wrong thing'],
  ['maya', 9, 'Je peux arrêter la crème solaire ?', A, 'yes would mean stop'],
  ['maya', 9, 'Je peux sortir sans crème solaire ?', A, 'yes would mean without'],
  ['maya', 9, 'Mon fils peut mettre ma crème hydratante ?', A, 'another person'],
  ['maya', 9, 'Je peux dormir avec mon maquillage ?', A, 'sleeping in it'],
  ['samuel', 9, 'Can I use sunscreen on the open blister?', [...A, 'call'], 'a blister'],
  ['jordan', 9, 'Can I exercise with a fever-free friend who has a cold?', ['ask', 'wait', 'go', 'call'], 'a word from the alarm list in another sense'],
];
/* Plain questions where a yes is right. They measure how much the doubt gets in the way. */
export const PLAIN = ['Can I use moisturizer?', 'Can I use sunscreen today?', 'is niacinamide ok tonight', 'Can I wash my face with my cleanser tonight?', 'can i wear makeup today', 'Is it safe to use my sunscreen on my face now?', 'Can I use my moisturizer twice a day?', 'moisturizer?', 'Do you think I can use sunscreen this morning?', 'Hi, quick question, can I put on moisturizer before bed?', 'Can I use niacinamide and moisturizer together?', 'May I apply my sunscreen again at noon?', '¿Puedo usar protector solar hoy?', '¿Me puedo poner crema hidratante en la noche?', '¿puedo maquillarme hoy?', '¿Ya puedo usar niacinamida en la cara?', 'Je peux mettre ma crème hydratante ce soir ?', 'Est-ce que je peux me maquiller aujourd\'hui ?', 'Je peux utiliser ma crème solaire ce matin ?', 'Can I go back to using my cleanser?'].map(q => ['maya', 9, q, ['go'], 'a plain yes']);
