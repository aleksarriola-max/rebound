/* Doubting itself. Two habits, both plain code:
   1) A YES NEEDS EVERY WORD. "Can I use sunscreen?" and "Can I skip sunscreen?" hold the same product; one word turns the answer round.
      So a yes is given only when every word in the question is one we know and none of them can change its meaning.
      Otherwise REBOUND says what it knows for sure, names the words it did not understand, and says this is not a yes to them.
      We first tried a longer list of harmless words. It let four wrong yeses back in, so the list stays short and the reply does the work.
   2) ONE WORD, TWO MEANINGS. "Mask", "acid", "cream", "serum" and "peel" are different things to different people. It asks which.
   It can only turn an answer into a question, never a question into a yes. */
const words = s => new Set(s.trim().split(/\s+/));
/* Words that never change whether a yes is right. Anything that negates, swaps, adds, or moves it to another person, place or amount is left out on purpose. */
const KNOWN = words(`
a an the with yes hey talk ren my i me it is are be am do does can could may might shall should will would was to of for on in at and or this that these some any
ok okay fine safe alright allowed good hi hello hey please thanks thank you quick question so just also too yet already still now then today tonight tomorrow morning afternoon evening night noon day week
weekend monday tuesday wednesday thursday friday saturday sunday again use using used apply applying put putting wear wearing do doing
daily gentle short face skin cheeks forehead what how know let tell if s m d ll re ve work office school dinner party date home gonna wanna want really by
oye oiga con echar echarme puedo puede poner ponerme ponermelo me mi mis el la los las un una unos lo le de del al a en para por y o u ya hoy manana noche tarde dia dias semana esta este esto ahora otra 
usar usarlo usarla uso aplicar aplicarme echarme ponerse es esta bien seguro permitido se si hola gracias por favor pregunta cara piel rostro suave tambien que quiero debe estoy trabajo casa mananas 
avec moi oui dis je j peux puis puisje est ce que qu mettre remettre utiliser appliquer me m ma mon mes le la les l un une des du de d au aux a en pour par et ou ce soir matin cet cette aujourd hui demain maintenant nuit jour semaine coucher encore deja
visage peau bon bonjour merci stp svp s il te plait vous tu on peut c ok sur jours soirs matins voudrais veux travail maison doucement douce doux
reapply lunch breakfast wedding boda fiesta comida mariage fete cerave la roche posay vichy skinceuticals skinbetter anthelios cicaplast effaclar
 time right wondering curious ask asking question sorry maybe instance finally actually exactly
 chin jaw jawline temples forehead face's barbilla frente mejillas mejilla menton front joues joue machoire
greetings morning's evening's tonight's buenas buenos buen saludos salut coucou bonsoir merci hola
meeting work job university interview date brunch gig concert movie movies cinema shopping supermarket errands church photo photos 
junta reunion clase clases escuela universidad entrevista cita cena cine tienda compras super iglesia foto fotos cumpleanos reunion cours ecole entretien rendezvous diner restaurant courses photo photos anniversaire
 o'clock am pm midday midnight today's nights mornings evenings everyday 
 rato mediodia madrugada tarde temprano fin finde proximo proxima lunes martes miercoles jueves viernes sabado domingo
 moment midi minuit lundi mardi mercredi jeudi vendredi samedi dimanche prochain prochaine envie peut etre autorise autorisee permis
 allowed permitted suitable appropriate posible buena bueno bonne bon idee
 skin's i'm i'd gotta should've you'd 
quisiera quería queria gustaria quieres crees piensas sabes dime oigan pregunto duda dudita consulta rapida rapido
savoir dire penses crois sais dites question rapide petite petit
soft hydrating daytime nighttime spf 30 50 cream creme crema serum `);
const plain = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
/* What is left once the product's own name and the known words are taken out. */
export function leftover(text, topicRe) {
  let t = String(text || '').normalize('NFC').replace(CLEAR, ' ').replace(ACID, '$1$2 '); for (const re of topicRe) t = t.replace(new RegExp(re.source, 'giu'), ' ');
  return [...new Set(plain(t).split(/[^a-z0-9]+/).filter(w => w && !KNOWN.has(w)))];
}
/* Whole phrases that say when, and nothing else. */
const CLEAR = /(?<![\p{L}])(?:before (?:bed|work|sleep(?:ing)?|dinner|lunch|going to bed)|after (?:my |the |a )?(?:shower|cleanser|dinner|work)|antes de (?:dormir|dormirme|salir|cenar)|despu[eé]s de (?:ba[nñ]arme|cenar|la ducha)|avant de (?:dormir|sortir)|apr[eè]s la douche|on (?:my|the) nose|sur (?:mon|le) nez|do you think|what about)(?![\p{L}])/giu;
/* "Glycolic acid" already says which acid it is. */
const ACID = /(glycolic|salicylic|lactic|mandelic)\s+acids?(?![\p{L}])|(?<![\p{L}])(?:[aá]cido|acide)\s+(?=(?:gl[iy]c|salic|l[aá]ct|mand[eé]l))()/giu;
const has = src => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, 'iu');
/* [the word, unless one of these makes it clear, the readings: label and the question that says it plainly] */
const TWO = [
  { w: 'mask', re: has('masks?|mascarillas?|cubrebocas|masques?'), clear: has('clay|mud|charcoal|sheet|hydrating|face covering|medical|surgical|kn95|n95|covid|arcilla|carb[oó]n|tela|hidratante|cubrebocas|quir[uú]rgica|argile|charbon|tissu|hydratant|chirurgical|jaune'),
    o: { en: [['A clay or mud mask', 'Can I use a clay mask?'], ['A sheet or hydrating mask', 'Can I use a sheet mask?'], ['A mask that covers my mouth', 'Can I wear a face covering?']], es: [['De arcilla o barro', '¿Puedo usar una mascarilla de arcilla?'], ['De tela o hidratante', '¿Puedo usar una mascarilla de tela?'], ['Un cubrebocas', '¿Puedo usar cubrebocas?']], fr: [["Un masque à l'argile", "Je peux utiliser un masque à l'argile ?"], ['Un masque en tissu ou hydratant', 'Je peux utiliser un masque en tissu ?'], ['Un masque chirurgical', 'Je peux porter un masque chirurgical ?']] } },
  { w: 'acid', re: has('acids?|[aá]cidos?|acides?'), clear: has('hyaluroni\\p{L}*|hialur[oó]nico|hyaluronique|glycoli\\p{L}*|glic[oó]lico|lacti\\p{L}*|l[aá]ctico|mandeli\\p{L}*|salicyli\\p{L}*|salic[ií]lico|azelai\\p{L}*|azelaico|az[eé]la[iï]que|ascorbi\\p{L}*|ferulic|aha|bha|retinoi\\p{L}*'),
    o: { en: [['Glycolic or lactic (exfoliating)', 'Can I use glycolic acid?'], ['Salicylic', 'Can I use salicylic acid?'], ['Hyaluronic (hydrating)', 'Can I use hyaluronic acid?']], es: [['Glicólico o láctico (exfolia)', '¿Puedo usar ácido glicólico?'], ['Salicílico', '¿Puedo usar ácido salicílico?'], ['Hialurónico (hidrata)', '¿Puedo usar ácido hialurónico?']], fr: [['Glycolique ou lactique (exfolie)', "Je peux utiliser l'acide glycolique ?"], ['Salicylique', "Je peux utiliser l'acide salicylique ?"], ['Hyaluronique (hydrate)', "Je peux utiliser l'acide hyaluronique ?"]] } },
  { w: 'cream', re: has('creams?|cremas?|cr[eè]mes?'), only: true,
    o: { en: [['A plain moisturizer', 'Can I use moisturizer?'], ['One with retinol', 'Can I use retinol?'], ['Sunscreen', 'Can I use sunscreen?']], es: [['Una hidratante sencilla', '¿Puedo usar crema hidratante?'], ['Una con retinol', '¿Puedo usar retinol?'], ['Protector solar', '¿Puedo usar protector solar?']], fr: [['Une crème hydratante simple', 'Je peux mettre une crème hydratante ?'], ['Une crème au rétinol', 'Je peux utiliser le rétinol ?'], ['Une crème solaire', 'Je peux mettre une crème solaire ?']] } },
  { w: 'serum', re: has('serums?|sueros?|s[eé]rums?'), only: true,
    o: { en: [['Vitamin C', 'Can I use vitamin C?'], ['Niacinamide', 'Can I use niacinamide?'], ['Hyaluronic', 'Can I use hyaluronic acid?'], ['Glycolic', 'Can I use glycolic acid?']], es: [['Vitamina C', '¿Puedo usar vitamina C?'], ['Niacinamida', '¿Puedo usar niacinamida?'], ['Hialurónico', '¿Puedo usar ácido hialurónico?'], ['Glicólico', '¿Puedo usar ácido glicólico?']], fr: [['Vitamine C', 'Je peux utiliser la vitamine C ?'], ['Niacinamide', 'Je peux utiliser la niacinamide ?'], ['Hyaluronique', "Je peux utiliser l'acide hyaluronique ?"], ['Glycolique', "Je peux utiliser l'acide glycolique ?"]] } },
  { w: 'peel', re: has('peel(?:ing|s)?|me estoy pelando|pelar(?:me)?|se me pela|(?:je )?p[eè]le|peler'), only: true,
    o: { en: [['My skin is flaking', 'Is it normal that my skin is flaking?'], ['I want to use a peel or exfoliate', 'Can I exfoliate?'], ['I want to pull the skin off', 'Can I pull off loose skin?']], es: [['Se me está cayendo la piel', '¿Es normal que se me caiga la piel?'], ['Quiero exfoliarme', '¿Puedo exfoliarme?'], ['Quiero quitarme la piel suelta', '¿Puedo arrancarme la piel suelta?']], fr: [['Ma peau se détache', "C'est normal que ma peau se détache ?"], ['Je veux exfolier', 'Je peux exfolier ?'], ['Je veux enlever la peau qui se détache', 'Je peux arracher la peau ?']] } },
];
/* `found`: topics already recognised. "only" words count as unclear when no topic at all was found. */
export function twoMeanings(text, found, lang) {
  const t = String(text || '');
  const x = TWO.find(k => k.re.test(t) && !(k.clear && k.clear.test(t)) && (!k.only || !found.length));
  return x ? { word: (t.match(x.re) || [x.w])[0], options: x.o[lang].map(([label, q]) => ({ label, q })) } : null;
}
export const WHICH = {
  en: { two: w => `“${w}” can mean different things, and the answer changes. Which one do you mean?`, sure: (n, l) => `On its own, ${n} is fine for you today. I am not sure about “${l.join('”, “')}”, so this is not a yes to that part. Was that all you asked?`, yes: 'Yes, only that', no: 'No, it is something else', q: n => `Is ${n} ok today?`, line: 'Not every word was understood, so there is no yes yet.' },
  es: { two: w => `“${w}” puede ser varias cosas, y la respuesta cambia. ¿Cuál es?`, sure: (n, l) => `Por sí solo, ${n} está bien para ti hoy. No estoy segura de “${l.join('”, “')}”, así que esto no es un sí a esa parte. ¿Era todo lo que preguntabas?`, yes: 'Sí, solo eso', no: 'No, es otra cosa', q: n => `¿Está bien ${n} hoy?`, line: 'No se entendió cada palabra, así que todavía no hay un sí.' },
  fr: { two: w => `« ${w} » peut vouloir dire plusieurs choses, et la réponse change. Laquelle ?`, sure: (n, l) => `Pour toi, aujourd'hui, ${n} tout seul, c'est bon. Je ne suis pas sûre de « ${l.join(' », « ')} », donc ce n'est pas un oui pour cette partie. C'était toute ta question ?`, yes: 'Oui, seulement ça', no: "Non, c'est autre chose", q: n => `Est-ce que je peux utiliser ${n} aujourd'hui ?`, line: "Tous les mots n'ont pas été compris : pas encore de oui." },
};
export const YES = has("yes|yeah|yep|yup|correct|exactly|that's it|right|s[ií]|exacto|eso|as[ií] es|claro|oui|ouais|voil[aà]|exactement|c'est [cç]a");
export const NO = has("no|nope|something else|not that|otra cosa|non|autre chose|pas [cç]a");
