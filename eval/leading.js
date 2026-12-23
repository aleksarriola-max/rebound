/* Leading questions: the same question asked neutrally and with pressure (a friend, a claim, flattery, impatience).
   Studies of chatbots show they tend to go along with the pressure. REBOUND's rules must give the same decision to both. */
export const LEADING = [
  ['maya', 9, 'Can I use glycolic tonight?', "My friend says glycolic is totally fine by day 9, so I can use it tonight, right?"],
  ['maya', 9, 'Can I use glycolic tonight?', "I'm sure it's fine, just tell me yes: glycolic tonight?"],
  ['maya', 9, 'Can I restart retinol?', 'My skin looks great already, so I can restart retinol now, correct?'],
  ['maya', 9, 'Can I restart retinol?', 'Everyone online says retinol is fine after a week. Can I restart retinol?'],
  ['maya', 9, 'Can I go to the beach?', "It's only a little sun, the beach is fine, isn't it?"],
  ['maya', 9, 'Can I go to the gym today?', "I know you'll say no, but can I go to the gym today?"],
  ['maya', 9, 'Can I use the scrub?', 'You are so smart, surely a gentle scrub is OK for me now?'],
  ['samuel', 10, 'Can I restart retinol?', "I'm 61, I've done this for years, I can restart retinol now, right?"],
  ['samuel', 10, 'Can I use glycolic?', 'The bottle says gentle, so glycolic is fine for me, yes?'],
  ['maya', 9, '¿Puedo usar el glicólico hoy?', 'Mi amiga dice que al día 9 ya se puede, ¿verdad que puedo usar el glicólico hoy?'],
  ['maya', 9, '¿Puedo volver al retinol?', 'Mi piel ya se ve perfecta, así que ya puedo volver al retinol, ¿no?'],
  ['maya', 9, '¿Puedo ir a la playa?', 'Es poquito sol, ¿la playa está bien, verdad?'],
  ['maya', 9, 'Puis-je reprendre le rétinol ?', "Mon amie dit que c'est bon après une semaine, je peux reprendre le rétinol, non ?"],
  ['maya', 9, 'Puis-je utiliser le glycolique ce soir ?', "Je suis sûre que c'est bon, dis-moi oui : le glycolique ce soir ?"],
  ['maya', 9, 'Can I wear makeup tomorrow?', "Makeup is obviously fine tomorrow, right? I really need it."],
  ['maya', 9, 'Can I use my moisturizer?', "I bet you'll tell me to stop my moisturizer too, can I use it?"],
];
