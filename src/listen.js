/* Listening repair, adapted from Vuelta. Spoken answers come out glued, misheard, in Spanish, English or both.
   Plain code repairs the words and reads an intent. It never guesses a negation: when an answer says both
   "use" and "don't use", it is ambiguous and the person is asked again. */

const DICT = new Set(('no si sí yes not use uso usar la lo el los las it i my me wait espero esperar espera hasta until day dia día ' +
  'call llamo llamar llama aviso avisar clinic clinica clínica hoy today ahora now tomorrow mañana puedo can won\'t will ' +
  'pause pausa retinol differin gel sol sun beach playa gym gimnasio fiebre fever').split(' '));

const MISHEARD = [
  [/\bwont\b/g, "won't"], [/\bdont\b/g, "don't"], [/\bcant\b/g, "can't"],
  [/\b(?:diferin|different gel|differing)\b/g, 'differin'], [/\bretinal\b/g, 'retinol'],
];

/* Split one glued token into dictionary words when the whole token can be covered; otherwise leave it. */
function unglue(tok) {
  if (tok.length < 8 || DICT.has(tok)) return tok;
  const best = new Array(tok.length + 1).fill(null); best[0] = [];
  for (let i = 0; i < tok.length; i++) {
    if (!best[i]) continue;
    for (let j = i + 1; j <= tok.length; j++) {
      const w = tok.slice(i, j);
      if (DICT.has(w) && (!best[j] || best[j].length > best[i].length + 1)) best[j] = [...best[i], w];
    }
  }
  return best[tok.length] ? best[tok.length].join(' ') : tok;
}

export function repair(text) {
  let t = String(text || '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
  t = t.split(' ').map(unglue).join(' ');
  for (const [re, to] of MISHEARD) t = t.replace(re, to);
  return t;
}

const UNITS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciséis: 16, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, veinte: 20, treinta: 30, cuarenta: 40 };
const VEINTI = { veintiuno: 21, veintidós: 22, veintidos: 22, veintitrés: 23, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiséis: 26, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };

function digits(t) {
  return t
    .replace(/\b(twenty|thirty|forty|veinte|treinta|cuarenta)(?:[\s-]+(?:y\s+)?)(one|two|three|four|five|six|seven|eight|nine|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g, (_, a, b) => String(TENS[a] + UNITS[b]))
    .replace(/\b(veinti\p{L}+)\b/gu, m => (VEINTI[m] ? String(VEINTI[m]) : m))
    .replace(/\b(twenty|thirty|forty|veinte|treinta|cuarenta)\b/g, m => String(TENS[m]))
    .replace(/\b(\p{L}+)\b/gu, m => (UNITS[m] && !['una', 'once', 'uno'].includes(m) ? String(UNITS[m]) : m));
}

const W = s => new RegExp(`(?<![\\p{L}\\p{N}'])(?:${s})(?![\\p{L}\\p{N}])`, 'iu');
const CALL = W("call|calling|phone|contact|llam\\p{L}*|avis\\p{L}*|contact\\p{L}*|ask (?:my|the) (?:clinic|doctor|nurse)|pregunt\\p{L}* a (?:mi|la) (?:cl[ií]nica|doctora?)");
const WAIT = W("wait|until|hold off|pause|later|esper\\p{L}*|hasta|todavía no|aún no|después");
const USE = W("use|using|yes|go ahead|sure|uso|usar\\p{L}*|úsalo|sí|si|claro|puedo");
const NEG_USE = W("(?:can't|cannot|won't|will not|don't|do not|no puedo|not)(?:\\s+(?:use|using|usar\\p{L}*|it|lo|la))*|no (?:la |lo )?(?:uso|usar\\p{L}*)|no la|no lo|nope|never");
/* A call or a wait that is itself negated ("I won't call", "no need to wait", "no llamo") must never count as that answer. */
const NEG_ACT = W("(?:won't|will not|don't|do not|not going to|no need to|no hace falta|no voy a|no)\\s+(?:call|phone|contact|ask|pregunt\\p{L}*|wait|llam\\p{L}*|esper\\p{L}*|avis\\p{L}*)");

export function intentOf(text) {
  const t = digits(repair(text));
  if (!t) return { kind: null, day: null, negated: false, ambiguous: false, heard: '' };
  const dm = t.match(/(?:day|d[ií]a|d)\s*(\d{1,3})\b/) || t.match(/(?:until|hasta|after|después del?)\s*(?:el\s*)?(\d{1,3})\b/);
  const day = dm ? +dm[1] : null;
  const call = CALL.test(t), wait = WAIT.test(t) || day !== null, negUse = NEG_USE.test(t);
  const posUse = USE.test(t.replace(new RegExp(NEG_USE.source, 'giu'), ' '));
  const ambiguous = posUse && negUse && !wait && !call ? true : posUse && negUse && /\b(no wait|i mean|digo|perdón|sorry|actually)\b/.test(t);
  if (NEG_ACT.test(t)) return { kind: null, day, negated: true, ambiguous: true, heard: t };
  const kind = call ? 'call' : wait || negUse ? 'wait' : posUse ? 'use' : null;
  return { kind, day, negated: negUse, ambiguous, heard: t };
}
