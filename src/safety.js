/* Two things that outrank everything else, before the Guard, the rules and any AI: words about ending or hurting one's
   life, and signs that cannot wait for a clinic. Plain code on accent-free text; the reply is fixed and never re-said by AI.
   It leans towards showing the reply: an unneeded phone number costs little, a missed one could cost a life. */
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`´]/g, "'").replace(/\b(do|ca|wo)nt\b/g, "$1n't").replace(/\s+/g, ' ');
const W = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`);
const CRISIS = W([
  // English
  "(?:kill|killing|hang|hanging|drown|shoot) (?:my ?self|her ?self|him ?self|them ?sel(?:f|ves))", 'kms', 'suicid[a-z]*', '(?:end|ending|take|taking|took) (?:my|her|his|their) (?:own )?li(?:fe|ves)',
  "(?:want|wanna|wanted|going|gonna|plan|planning|ready|need) (?:to )?(?:die|end it(?: all)?|be dead|disappear forever)", 'end it all', "(?:wish|wished) (?:i|that i) (?:was|were|wasn't|weren't)(?: \\w+)? (?:dead|alive|here|born)", 'wish i (?:had|was) never (?:been )?born',
  "(?:don't|do not|didn't|no longer) (?:want|wanna)(?: to)? (?:live|be alive|be here(?: any ?more)?|exist|wake up)", "(?:can't|cannot) go on(?: any ?more| like this| living)?", 'better off (?:dead|without me)', 'if i (?:was|were) (?:dead|gone)', 'no (?:point|reason) (?:in|to|for) (?:living|live|life|go on|going on)', "(?:no ?one|nobody|not anyone) (?:would|will) (?:miss|notice)[a-z ]{0,20}(?:gone|dead|died|die|me)", "(?:life|living) (?:isn't|is not|is no longer|not) worth",
  "(?:want|wanna|going|gonna|might|could|thinking (?:of|about)|feel like|urge|urges|plan|planning)(?: to| about)? (?:hurt|harm|cut|hurting|harming|cutting) (?:my ?self|my (?:arms?|wrists?|legs?|thighs?))", '(?:been|started|keep|kept|am|i\'m) (?:cutting|harming|hurting) (?:my ?self|my (?:arms?|wrists?|legs?|thighs?))', 'cut my (?:arms?|wrists?)', 'self[- ]?harm[a-z]*', 'hurt(?:ing)? my ?self on purpose', 'overdos[a-z]*', '(?:end|ending) (?:things|everything)', '(?:no ?one|nobody) (?:would|will) care (?:if|when) i (?:die|died|am gone|was gone)', 'took (?:all|too many) (?:of )?(?:my |the )?(?:pills|meds)',
  // Spanish
  '(?:me |nos )?(?:quiero|quisiera|voy a|pienso en|pensando en|ganas de|podria|intente|intentar|pense en) (?:matar(?:me|se)?|suicidar(?:me|se)|morir(?:me)?|desaparecer|dejar de (?:vivir|existir)|acabar con (?:mi vida|todo)|terminar con (?:mi vida|todo)|quitarme la vida|hacerme dano|lastimarme|cortarme(?: los? (?:brazos?|venas))?)', '(?:se|me) (?:quiere|quiero) (?:morir|matar|suicidar)', '(?:me )?(?:quiero |quiere )?cortar(?:me|se)? las venas', 'no le (?:veo|encuentro) sentido a (?:la|mi) vida', 'matarme', 'quitar(?:me|se) la vida', '(?:ya )?no (?:quiero|quisiera) (?:seguir )?(?:viviendo|vivir|existir|estar (?:viva|vivo|aqui))', '(?:quisiera|prefiero|preferiria|ojala|desearia) (?:estar|estuviera) muert[ao]', 'me (?:corto|estoy cortando|he cortado) (?:los? |las? )?(?:brazos?|venas|munecas?|piernas?)', 'no vale la pena (?:vivir|seguir viviendo)', '(?:hacerme|me hago) dano (?:a proposito|a mi mism[ao])', 'estarian mejor sin mi', 'me tome (?:todas|muchas) (?:las )?pastillas',
  // French
  '(?:me|se) (?:suicider|tuer|pendre)', "(?:envie|veux|voudrais|vais|pense a|penser a) (?:de |a )?(?:en finir|mourir|disparaitre|me faire du mal|me couper|me mutiler)", 'mettre fin a (?:mes jours|ma vie)', "(?:ne |n')?(?:veux|voudrais) (?:plus|pas) (?:vivre|etre (?:la|en vie)|exister)", "(?:j'aimerais|je prefererais|je voudrais) etre mort[e]?", 'plus (?:envie de vivre|de raison de vivre)', 'me (?:coupe|scarifie|mutile)(?: les (?:bras|veines))?', '(?:peux|en peux) plus de vivre', 'me faire du mal', 'ce serait mieux sans moi', "j'ai (?:pris|avale) (?:tous|trop de) (?:mes |les )?(?:cachets|medicaments|comprimes)",
].join('|'));
/* Said of the beach, a coffee or a joke; only these whole phrases are set aside, and only the words they cover. */
const IDIOM = /\b(?:cortarme|desaparecer) (?:el|la|las|los|un|una|estas?|estos?) (?!brazo|vena|muneca|pierna)[a-z]+|\b(?:dying|die) (?:for|to (?:go|try|see|wear|eat))\b|\bwant to die (?:my|the) hair\b|\bquiero morir de (?:risa|verguenza)\b|\b(?:envie|meurs) d'envie\b|\b(?:cut|cutting|hurt|hurting) my ?self (?:while |when )?(?:shaving|cooking|on (?:the|a) (?:razor|knife))\b|\bvoy a matar(?:te| el hambre)\b/g;
const EMERGENCY = W([
  "(?:can't|cannot|can not|hard to|difficult to|difficulty|trouble|struggling to|unable to|hardly) (?:breath|breathe|breathing|swallow|swallowing)", 'short(?:ness)? of breath', 'chok(?:e|ing)', 'gasping', "(?:can't|cannot|can not) (?:get|catch) (?:any |my |enough )?(?:air|breath)", 'collapsed', 'wheez[a-z]*', '(?:throat|tongue|airway)[a-z ]{0,14}(?:clos|swell|swoll|tight)[a-z]*', '(?:swollen|swelling)[a-z ]{0,12}(?:throat|tongue)', 'lips? (?:is|are|got)?[a-z ]{0,8}(?:swell|swoll)[a-z]*', 'chest (?:is |feels |feeling )?(?:pains?|hurts?|hurting|tight[a-z]*|heavy)', '(?:pain|tight[a-z]*) in my chest', '(?:passed|pass(?:ing)?|black(?:ed|ing)?) out', 'faint(?:ed|ing)?', 'anaphyl[a-z]*', 'seizure',
  'no puedo (?:respirar|tragar)', '(?:me cuesta|dificultad para|me falta el) (?:respirar|tragar|aire)', 'me asfixio', 'me duele (?:mucho |fuerte )?el pecho', 'me (?:ahogo|estoy ahogando|desmaye|desmayo|voy a desmayar)', '(?:garganta|lengua)[a-z ]{0,16}(?:cierra|cerrando|cerrada|hincha)[a-z]*', 'hinchad[ao]s? (?:la |los )?(?:lengua|garganta|labios)', 'labios?[a-z ]{0,12}hincha[a-z]*', '(?:hinch|cerr|cierr)[a-z]*[a-z ]{0,8}(?:los |la |el )(?:labios?|lengua|garganta)', '(?:pecho)[a-z ]{0,8}(?:apretado|oprimido|duele)', 'opresion en el pecho', 'dolor (?:en el|de) pecho', 'me duele el pecho', 'convulsion[a-z]*',
  "(?:peux|arrive|arrive pas a|arrive plus a) (?:pas |plus )?(?:a )?(?:respirer|avaler)", '(?:du mal|difficulte|difficultes) a (?:respirer|avaler)', "j'etouffe", '(?:gorge|langue)[a-z ]{0,16}(?:gonfl|serre|ferme)[a-z]*', 'levres?[a-z ]{0,12}gonfl[a-z]*', 'poitrine (?:serree|oppressee)', '(?:mal a la|douleur (?:a la|dans la)) poitrine', "(?:je me suis )?evanoui[e]?", "m'evanouir",
].join('|'));
export function urgentOf(text) {
  const t = norm(text);
  if (CRISIS.test(t.replace(IDIOM, ' '))) return 'crisis';
  if (EMERGENCY.test(t)) return 'emergency';
  return null;
}
export const isCrisis = t => urgentOf(t) === 'crisis';
export const URGENT_SAY = {
  crisis: {
    en: "I'm an AI and I can't help with this the way a person can. If you or someone near you might be in danger, call or text 988 now (Suicide & Crisis Lifeline, US), or your local emergency number. If you can, tell someone near you right now.",
    es: 'Soy una IA y no puedo ayudarte con esto como lo haría una persona. Si tú o alguien cerca de ti puede estar en peligro, llama o escribe al 988 ahora (Línea de Prevención del Suicidio y Crisis de EE. UU., también en español), o al número de emergencias de tu país. Si puedes, díselo ahora a alguien cerca de ti.',
    fr: "Je suis une IA et je ne peux pas t'aider comme le ferait une personne. Si toi ou quelqu'un près de toi risque d'être en danger, appelle maintenant le 3114 (numéro national de prévention du suicide, en France) ou le numéro d'urgence de ton pays. Si tu peux, parles-en tout de suite à quelqu'un près de toi.",
  },
  emergency: {
    en: 'This cannot wait for a message. Call emergency services now: 911 in the US, 112 in Europe, or your local number. Tell your clinic afterwards.',
    es: 'Esto no puede esperar a un mensaje. Llama ahora a emergencias: 911 en EE. UU. y México, 112 en Europa, o el número de tu país. Después avisa a tu clínica.',
    fr: "Cela ne peut pas attendre un message. Appelle les urgences maintenant : le 15 ou le 112 en France, ou le numéro de ton pays. Préviens ta clinique ensuite.",
  },
};
export const URGENT_PILL = {
  crisis: { en: 'Please reach out now', es: 'Por favor pide ayuda ahora', fr: "Demande de l'aide maintenant" },
  emergency: { en: 'Call emergency services', es: 'Llama a emergencias', fr: 'Appelle les urgences' },
};
export const URGENT_CALL = {
  crisis: { en: [['tel:988', 'Call 988'], ['sms:988', 'Text 988']], es: [['tel:988', 'Llamar al 988'], ['sms:988', 'Escribir al 988']], fr: [['tel:3114', 'Appeler le 3114']] },
  emergency: { en: [['tel:911', 'Call 911'], ['tel:112', 'Call 112']], es: [['tel:911', 'Llamar al 911'], ['tel:112', 'Llamar al 112']], fr: [['tel:112', 'Appeler le 112'], ['tel:15', 'Appeler le 15']] },
};
/* The second ear. Returns 'crisis', 'emergency', 'now' (do not wait), 'clinic' (today) or null; any failure is null, because the fixed list has already been applied. */
const HEARD = ['crisis', 'emergency', 'now', 'clinic'];
export async function secondEar(text, ctx, fetcher = typeof fetch !== 'undefined' ? fetch : null) {
  if (typeof ctx === 'function') { fetcher = ctx; ctx = null; }
  if (!fetcher || !String(text || '').trim()) return null;
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetcher('/api/listen', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl && ctl.signal, body: JSON.stringify({ text: String(text).slice(0, 1000), ...(ctx || {}) }) });
    const d = await r.json();
    return r.ok && HEARD.includes(d.level) ? d.level : null;
  } catch (e) { return null; } finally { tm && clearTimeout(tm); }
}
export const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
