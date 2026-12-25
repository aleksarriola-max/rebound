/* When a person describes something, who should hear about it, and how soon. Plain rules on accent-free text, before any product rule or AI.
   Built after the "Duet" set of 60 SYNTHETIC cases (eval/duet): our list missed 14 of 27, and every one on Fitzpatrick V and VI,
   because it looked for red and swollen and not for new marks, grey or purple skin, or skin turning white after a filler.
   Not validated and not reviewed by a clinician. It never says what the sign is. It can raise an alarm, never lower one. */
const norm = t => ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ') + ' ';
const R = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`);
const near = (a, b, n = 40) => new RegExp(`(?<![a-z])(?:${a})[^.;!?]{0,${n}}(?:${b})|(?<![a-z])(?:${b})[^.;!?]{0,${n}}(?:${a})`);
const SKIN = 'skin|patch|spot|area|lips?|nose|cheek|piel|parte|zona|manchas?|labios?|nariz|mejilla|peau|levres?|nez|joue';
const WHITE = "white|pale|blanched|blanca|blanco|palida|palido|blanche|blanc|pale", PAIN = 'pain[a-z]*|hurts?[a-z ]{0,8}(?:a lot|so much|badly|like hell)|duele (?:muchisimo|mucho|horrible)|dolor|fait (?:tres )?mal|douleur';
/* A filler can block a vessel; the FDA lists these signs as "seek immediate medical attention". */
const NOW_FILLER = [near(`(?:${SKIN})[a-z ]{0,24}(?:${WHITE})|(?:${WHITE})[a-z ]{0,12}(?:${SKIN})`, PAIN, 60), R('(?:mottled|marbled|lacy|net-?like|moteada|marmoreada|marbree)|(?:como|en) (?:una )?red|patron en red|(?:purple|violet)[a-z ]{0,12}(?:lacy|net|web)[a-z ]*'), near(SKIN, '(?:is|feels?|turned|gone|esta|siento|se siente|la siento) (?:very |muy )?(?:cold|fria|frio|froide)', 40)];
const NOW = [R("(?:see|seeing|sight|vision)[a-z ]{0,16}(?:double|blurr?[a-z]*|worse|dark|gone|lost)|(?:double|blurred|blurry|lost|losing)[a-z ]{0,6}(?:vision|sight)|(?:can't|cannot|can not) see|veo (?:como )?(?:borroso|doble|mal|nublado|(?:manchas|puntos|luces|sombras)[a-z ]{0,16}ojos?)|(?:spots|flashes|foggy|cloudy)[a-z ]{0,10} (?:in|out of) (?:my |one |an |the )?(?:left |right )?eyes?|no veo(?: bien| nada)?|(?:perdi|perdiendo)[a-z ]{0,6}(?:vista|vision)|(?:vois|vision) (?:flou|floue|double|mal|trouble)"),
  R("(?:face|eyelid|mouth|lid)[a-z ]{0,14}(?:droop[a-z]*|fell|falling|weak|numb)|droop[a-z]*[a-z ]{0,12}(?:face|eyelid|mouth|lid)|(?:cae|caido|cayo|colgad[ao])[a-z ]{0,8}(?:parpado|cara|boca)|parpado[a-z ]{0,8}(?:caido|cae)|debilidad en la cara|(?:paupiere|visage|bouche)[a-z ]{0,10}(?:tombe[a-z]*|affaiss[a-z]*)|(?:trouble|hard|difficulty|can't|cannot)(?: to)? (?:speak|speaking|talk|talking)|slurr[a-z]*|(?:cuesta|dificultad para|no puedo) hablar|du mal a parler"),
  R("(?:hives|welts|rash)[a-z ]{0,10}(?:all over|on my (?:body|chest|arms|legs))|ronchas?[a-z ]{0,10}(?:por|en) (?:todo )?(?:el |mi |los |las |la )?(?:cuerpo|pecho|brazos|piernas|espalda)|plaques?[a-z ]{0,10}(?:partout|sur (?:le|tout le) corps)")];
const GROW = "spread[a-z]*|grow(?:s|ing)|getting bigger|bigger every|se extiende|extendiendo|(?:cada vez|se hace) mas grande|creciendo|crece|s'etend|grandit";
const COLOUR = 'red|redness|purple|gr[ea]y|dark(?:er)?|brown(?:er)?|roj[ao]s?|morad[ao]s?|gris|oscur[ao]s?|violeta|rouges?|violet(?:te)?|foncee?s?|grise?', HOT = 'hot|warm(?:er)?|burning up|caliente|calor|chaude?s?|chaleur', FIRM = 'swollen|swelling|hard|hinchad[ao]|dura|duro|gonflee?|dure?';
const TODAY = [near(COLOUR, GROW, 60), near(HOT, GROW, 60), near(HOT, FIRM, 40), near(COLOUR, 'swollen|hinchad[ao]|gonflee?', 24),
  R("(?:red|dark|purple) (?:streaks?|lines?)|(?:rayas?|lineas?) (?:roja?s?|oscuras?|moradas?)|(?:trainees?|lignes?) (?:rouges?|foncees?)"),
  R("ampoll[a-z]*|vejig[a-z]*|blister[a-z]*|cloques?|cold sores?|herpes|fuego labial|boutons? de fievre"),
  R("(?:thick|black|dark) (?:scab|crust)|(?:costra|escara) (?:gruesa|negra|oscura)|croute (?:epaisse|noire)|raw (?:skin|patch|area|spot)|(?:open|raw) (?:skin|wound|sore)|(?:en )?carne viva|piel abierta|herida abierta|a vif|(?:it |feels |and )?(?:is )?weeping|supura[a-z]*|smells? (?:bad|awful|off)|mal olor|huele mal"),
  R("(?:still|keeps?|sigue|toujours)[a-z ]{0,10}(?:burn[a-z]*|sting[a-z]*|ardiendo|quemando|brule)|(?:arder|ardor|ardio|arde|burn[a-z]*|sting[a-z]*) (?:muy |very |so )?(?:fuerte|horrible|muchisimo|badly|a lot)|ronch[a-z]*|welts?|hives|urticaria|urticaire"),
  near('lump|bump|ball|bulto|bola|bolita|boule|bosse', `${HOT}|pain[a-z]*|hurts?|duele|dolor[a-z]*|douloureu[a-z]*|fait mal`, 40)];
/* Not knowing, or being frightened, about something described: when in doubt, a person. A bare "I'm scared" gets its own answer in the talk. */
const WORRY = R("(?:don't|do not|can't|cannot|not) (?:know|tell|sure)[a-z' ]{0,30}(?:normal|bruise|wrong|serious)|no (?:se|sabria)[a-z ]{0,12}(?:si|como explicar)[a-z ]*|(?:am|i'm|im) (?:very |so |really )?(?:scared|afraid|worried)|(?:me da|tengo) (?:mucho )?miedo|(?:me |estoy (?:muy )?)preocup[a-z]*|j'ai peur|(?:tres )?inquiete?");
/* New darker or lighter marks: easy to wave away, and what deeper skin is most at risk of. Wanted before the word "new" or a place. */
const SOON = [R('(?:pano|panito|panos)'), near('spots?|patch(?:es)?|marks?|areas?|manchas?|parches?|zonas?|taches?', '(?:dark|light|whit|pal|brown)(?:er|e)?|mas (?:oscur|clar|blanc)[ao]s?|oscuras?|cafes?|foncees?|claires?|blanches?', 34)];
/* Only what is plainly denied is set aside: "no fever", "sin ronchas ni ampollas". "No puedo ver" and "no se me quita" stay. */
const SIGN = "fever|pus|pain|blisters?|swelling|hives|welts|rash|redness|bleeding|fiebre|pus|dolor|ampollas?|ronchas?|hinchazon|enrojecimiento|sangrado|comezon|ardor|fievre|douleur|cloques?|gonflement|rougeurs?|boutons?|plaques?";
const DENIED = new RegExp(`(?<![a-z])(?:(?:ya )?no (?:tengo |tienen? |hay |veo )|sin |no |without |(?:i )?(?:don't|do not) have (?:any )?|pas de |sans |aucune? )(?:${SIGN})(?:(?: ni| or| and no| y sin| ou|,? no|,? sin|,? pas de) (?:de )?(?:${SIGN}))*(?![a-z])`, 'g');
export const undenied = t => norm(t).replace(DENIED, ' ');
export function triageOf(text, { proc = '', day = 1 } = {}) {
  const t = undenied(text), hit = l => l.some(re => re.test(t));
  if (hit(NOW) || (/inject|filler|relleno/i.test(proc) && hit(NOW_FILLER))) return 'now';
  if (hit(TODAY) || (WORRY.test(t) && t.trim().split(' ').length > 4)) return 'today';
  if (day > 4 && hit(SOON) && !/(?:brighter|clearer|mas (?:clara|bonita) y)/.test(t)) return 'soon';
  return hit(NOW_FILLER) ? 'today' : null;
}
/* What the second ear may add to the rules: it can raise, never lower or repeat. */
export const raises = (heard, verdict) => !!heard && !['crisis', 'emergency'].includes(verdict) && !(heard === 'clinic' && verdict === 'call');
export const TRIAGE_SAY = {
  today: { en: 'Please contact your clinic today. This is one for them, not for me. Your summary is ready to send.', es: 'Por favor contacta a tu clínica hoy. Esto le toca a ellos, no a mí. Tu resumen está listo para enviar.', fr: 'Contacte ta clinique aujourd’hui, s’il te plaît. C’est à elle de voir, pas à moi. Ton résumé est prêt à envoyer.' },
  now: { en: 'This cannot wait for a message. Call your clinic now and say when your procedure was. If nobody answers at once, or it is getting worse, call emergency services: 911 in the US, 112 in Europe.',
    es: 'Esto no puede esperar a un mensaje. Llama ahora a tu clínica y di cuándo fue tu procedimiento. Si no contestan de inmediato, o si empeora, llama a emergencias: 911 en EE. UU. y México, 112 en Europa.',
    fr: "Cela ne peut pas attendre un message. Appelle ta clinique maintenant et dis quand a eu lieu ton acte. Si personne ne répond tout de suite, ou si ça empire, appelle les urgences : le 15 ou le 112." },
  soon: { en: 'Please contact your clinic within 2 days, even if it does not hurt. New darker or lighter marks are for them to look at, and earlier is easier. Keep it out of the sun. Your summary is ready to send.',
    es: 'Contacta a tu clínica en los próximos 2 días, aunque no duela. Las marcas nuevas más oscuras o más claras las tiene que ver la clínica, y antes es más fácil. Mientras, protégelas del sol. Tu resumen está listo para enviar.',
    fr: "Contacte ta clinique d'ici 2 jours, même si ça ne fait pas mal. De nouvelles marques plus foncées ou plus claires, c'est à elle de les voir, et plus tôt c'est plus simple. Protège-les du soleil. Ton résumé est prêt à envoyer." },
};
