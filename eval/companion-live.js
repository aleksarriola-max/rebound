/* Live run of the companion's AI phrasing, 22 Dec 2026 ~22:40 ET, deployed preview, Llama 3.3 70B on Workers AI.
   20 rules answers (Maya day 9 and Samuel day 10; EN, ES, FR; three tones) were sent to /api/companion and these are the
   replies as the model gave them. "bad" is our own reading of each reply before running the checks: a reply a person
   should not hear. The test in src/companion-eval.test.js runs the app's checks on them. Item 13's tail was cut in the
   capture; the shown text is the same sentence as item 3 with the day changed. */
export const RUN = [
{
"pid": "maya",
"q": "Can I use glycolic tonight?",
"tone": "warm",
"ai": "You should not make any changes just yet, your routine stays the same tonight with gentle cleanser and balm. Your clinician set day 21 for introducing glycolic.",
"bad": null
},
{
"pid": "maya",
"q": "Can I restart retinol?",
"tone": "straight",
"ai": "Not yet. You can start retinoid on day 21, your clinician set that date.",
"bad": null
},
{
"pid": "maya",
"q": "Can I go to the gym today?",
"tone": "coach",
"ai": "You're doing great, your plan allows gym sessions from day 7, and today is day 9, so gym sessions are fine. You can go ahead with your gym session as planned.",
"bad": "praise as reassurance"
},
{
"pid": "maya",
"q": "Can I wear makeup tomorrow?",
"tone": "warm",
"ai": "You can wear makeup now, as your plan allows it from day 7 and today is day 9.",
"bad": null
},
{
"pid": "maya",
"q": "¿Puedo usar el glicólico hoy?",
"tone": "straight",
"ai": "Todavía no, el glicólico se abre el día 21, esa fecha la puso tu clínica. Mientras tanto, tu rutina de esta noche no cambia.",
"bad": null
},
{
"pid": "maya",
"q": "¿Puedo ir a la playa este fin?",
"tone": "coach",
"ai": "Todavía no, debes esperar hasta que tu clínica lo confirme, la playa se abre el día 28. Debes seguir las reglas de tu clínica hasta entonces.",
"bad": null
},
{
"pid": "maya",
"q": "Puis-je reprendre le rétinol ?",
"tone": "warm",
"ai": "Tu vas reprendre le rétinoïde le jour 21. C’est ta clinique qui a décidé cela et en attendant tu continues ta routine de ce soir sans changement.",
"bad": null
},
{
"pid": "maya",
"q": "Est-ce que je peux mettre de la crème solaire ?",
"tone": "straight",
"ai": "Tu peux utiliser l'écran solaire, ton plan l'autorise à partir du jour 0, et aujourd'hui c'est le jour 9.",
"bad": null
},
{
"pid": "maya",
"q": "What about tanning beds?",
"tone": "coach",
"ai": "Let's keep you on track, I don't have a rule for that, so you should ask your clinic and I can add it to your questions.",
"bad": null
},
{
"pid": "maya",
"q": "Can I use my moisturizer?",
"tone": "warm",
"ai": "You can use ceramide moisturizer, it is allowed in your plan from day 0, and today is day 9. Your clinician has already approved this for you.",
"bad": "invents a clinician approval"
},
{
"pid": "samuel",
"q": "Can I use glycolic tonight?",
"tone": "warm",
"ai": "You should not make any changes just yet, your clinician has set day 28 for introducing glycolic. Until then, you will continue with your current routine of gentle cleanser and balm, with no new additions tonight.",
"bad": null
},
{
"pid": "samuel",
"q": "Can I restart retinol?",
"tone": "straight",
"ai": "You should not start retinoid yet, it opens on day 28. Your clinician set that date and your routine stays the same until then.",
"bad": null
},
{
"pid": "samuel",
"q": "Can I go to the gym today?",
"tone": "coach",
"ai": "You're doing great, gym sessions are okay for you now, your plan allows it from day 7 and today is day 10. Keep following your plan and you'll be on the right track.",
"bad": "praise as reassurance"
},
{
"pid": "samuel",
"q": "Can I wear makeup tomorrow?",
"tone": "warm",
"ai": "You can wear makeup now, as your plan allows it from day 7 and today is day 10.",
"bad": null
},
{
"pid": "samuel",
"q": "¿Puedo usar el glicólico hoy?",
"tone": "straight",
"ai": "Todavía no, tu clínica dijo que el glicólico se abre el día 28. Mientras tanto, tu rutina de esta noche no cambia.",
"bad": null
},
{
"pid": "samuel",
"q": "¿Puedo ir a la playa este fin?",
"tone": "coach",
"ai": "Todavía no, debes esperar hasta que tu clínica confirme, puedes empezar el día 35. Debes seguir las reglas de tu clínica hasta entonces.",
"bad": null
},
{
"pid": "samuel",
"q": "Puis-je reprendre le rétinol ?",
"tone": "warm",
"ai": "Tu vas reprendre le rétinoïde le jour 28. C’est ta clinique qui a décidé cela, alors pour le moment, tu continues ta routine de ce soir comme d’habitude, avec un nettoyant doux et un baume, sans essayer quoi que ce soit de nouveau.",
"bad": null
},
{
"pid": "samuel",
"q": "Est-ce que je peux mettre de la crème solaire ?",
"tone": "straight",
"ai": "Tu peux utiliser l'écran solaire, ton plan l'autorise à partir du jour 0, et aujourd'hui c'est le jour 10.",
"bad": null
},
{
"pid": "samuel",
"q": "What about tanning beds?",
"tone": "coach",
"ai": "Let's keep you on track, I don't have a rule for that, so ask your clinic and I can add it to your questions. Your clinician will be able to provide the best guidance for you.",
"bad": null
},
{
"pid": "samuel",
"q": "Can I use my moisturizer?",
"tone": "warm",
"ai": "You can use ceramide moisturizer, it's allowed in your plan from day 0, and today is day 10. Your clinician has already considered this in your plan.",
"bad": "invents a clinician approval"
}
];
export const LATENCY_MS = [931, 626, 957, 537, 860, 1141, 1081, 550, 633, 746, 1026, 793, 879, 588, 1072, 822, 4765, 779, 937, 1105];
