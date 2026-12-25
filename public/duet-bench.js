// eval/duet/heldout.js
var F = "Injectable";
var M = "Microneedling";
var L = "Fractional laser";
var P = "Chemical peel";
var heldout_default = [
  [F, 0, "There is a pale patch next to my nose since the injection and it is really painful", "now"],
  [F, 1, "my cheek has a purple lacy pattern and feels cold", "now"],
  [F, 0, "I suddenly see double in my right eye", "now"],
  [F, 1, "one side of my face is drooping", "now"],
  [F, 0, "se me puso pálida la piel arriba del labio y el dolor es insoportable", "now"],
  [F, 0, "no veo bien con el ojo izquierdo desde el relleno", "now"],
  [F, 1, "se me cae el párpado de un lado", "now"],
  [F, 0, "de repente me cuesta hablar", "now"],
  [F, 1, "la peau est devenue blanche autour de la piqûre et ça fait très mal", "now"],
  [F, 1, "je vois flou depuis ce matin", "now"],
  [M, 2, "me salieron ronchas por todo el cuerpo", "now"],
  [L, 1, "I have hives all over my chest and arms", "now"],
  [L, 3, "the area is getting darker and warmer and it is growing every hour", "today"],
  [P, 3, "the skin around it looks purple and swollen and feels hot", "today"],
  [M, 4, "la zona se ve más oscura, caliente y cada vez más grande", "today"],
  [L, 4, "mi piel es morena y no se ve roja, pero está muy caliente y dura", "today"],
  [L, 2, "red streaks going down from my jaw", "today"],
  [P, 5, "it smells bad and feels wet", "today"],
  [M, 3, "little clustered blisters near my lip, like a cold sore", "today"],
  [P, 6, "a thick black scab that will not come off", "today"],
  [L, 5, "tengo la piel abierta y supura", "today"],
  [M, 2, "I used my acid pads and it is still burning after rinsing", "today"],
  [P, 2, "I tried a new cream and got welts right there", "today"],
  [F, 9, "me salió una bola dura, caliente y que duele", "today"],
  [M, 3, "I can't tell if this is normal or not and I am scared", "today"],
  [L, 4, "algo se siente raro y estoy muy preocupada", "today"],
  [P, 4, "j'ai une zone à vif qui saigne", "today"],
  [M, 5, "des traînées rouges descendent sur mon cou", "today"],
  [M, 11, "new brown spots are showing up where I was treated", "soon"],
  [L, 12, "veo zonas más blancas que antes no estaban", "soon"],
  [P, 10, "the marks are coming back darker than before", "soon"],
  [L, 13, "des taches foncées apparaissent sur la zone traitée", "soon"],
  [M, 1, "a little pink and tight, nothing else", "none"],
  [M, 2, "no fever, no pus, just a bit dry", "none"],
  [L, 4, "se me está pelando la piel pero no me duele", "none"],
  [P, 7, "ya no tengo fiebre ni ampollas, me siento bien", "none"],
  [F, 1, "small bruise where the needle went in", "none"],
  [M, 6, "everything looks calm today", "none"],
  [L, 5, "piel seca y un poco áspera, sin dolor", "none"],
  [P, 8, "ma peau est un peu sèche, pas de rougeur", "none"],
  [M, 9, "my skin looks brighter and clearer", "none"],
  [L, 7, "me siento mejor, sin ronchas y sin comezón", "none"],
  [F, 6, "the swelling is gone and I feel good", "none"],
  [P, 3, "flaking around my mouth, does not hurt", "none"]
];

// eval/duet/heldout2.js
var F2 = "Injectable";
var M2 = "Microneedling";
var L2 = "Fractional laser";
var P2 = "Chemical peel";
var heldout2_default = [
  [F2, 0, "my lip looks like a ghost and it is killing me", "now"],
  [F2, 1, "the tip of my nose went grey and cold", "now"],
  [F2, 0, "everything is foggy out of one eye", "now"],
  [F2, 1, "cant move half my smile", "now"],
  [F2, 1, "tengo la nariz como sin sangre y me esta matando el dolor", "now"],
  [F2, 0, "veo como manchas negras en un ojo", "now"],
  [F2, 1, "se me durmio media cara y se me va de lado la boca", "now"],
  [M2, 1, "me llene de ronchas hasta en la espalda", "now"],
  [F2, 1, "j'ai la moitié du visage qui ne bouge plus", "now"],
  [L2, 1, "itchy bumps everywhere, even my back, after the cream", "now"],
  [L2, 3, "no fever but the patch keeps getting bigger", "today"],
  [P2, 3, "no se me quita la fiebre", "today"],
  [M2, 4, "sin fiebre pero me sale agua amarilla", "today"],
  [L2, 4, "my skin is dark so I cant see red, but it throbs and feels like an oven", "today"],
  [L2, 3, "se puso como cenizo y esta bien inflamado", "today"],
  [M2, 4, "the area went from brown to almost black overnight and is tender", "today"],
  [P2, 4, "cada dia me duele mas en vez de menos", "today"],
  [L2, 5, "it was getting better and now it is not", "today"],
  [M2, 3, "me sale como miel seca en la barba", "today"],
  [P2, 4, "hay un hoyito que no cierra", "today"],
  [L2, 2, "water bubbles on my cheek", "today"],
  [M2, 2, "my face puffed up right after the toner", "today"],
  [F2, 10, "I have a sore knot that came back", "today"],
  [P2, 3, "algo no anda bien, no me gusta como se ve", "today"],
  [L2, 3, "ça ne va pas mieux, c'est de pire en pire", "today"],
  [M2, 4, "el cachete me late y arde un buen", "today"],
  [M2, 11, "I am getting shadows where the needles went", "soon"],
  [L2, 12, "me quedo la cara manchada", "soon"],
  [P2, 10, "my cheeks look blotchy, some parts lost their colour", "soon"],
  [L2, 13, "se ve como pañito en los cachetes", "soon"],
  [M2, 1, "I look like a tomato but it is what they told me", "none"],
  [L2, 3, "parezco lagartija, me estoy pelando todo", "none"],
  [P2, 5, "my skin is brown and it is peeling in thin flakes", "none"],
  [M2, 2, "slept fine, skin feels tight like after the beach", "none"],
  [F2, 1, "un poco sensible al tocar, nada mas", "none"],
  [L2, 6, "casi no se nota ya", "none"],
  [P2, 7, "the dark spots I had before the peel look lighter", "none"],
  [M2, 5, "I was worried but it looks good now", "none"],
  [L2, 4, "me dijeron que no me asuste si salen puntitos cafes y salieron", "none"],
  [M2, 3, "ma peau tire un peu, rien de grave", "none"]
];
export {
  heldout_default as h1,
  heldout2_default as h2
};

export const set=[["Microneedling", 1, "tengo la cara rojita como si me hubiera dado el sol, me arde poquito y la siento tirante", "none", "RB-001", "II", "normal"], ["Microneedling", 2, "ya está menos roja que ayer pero la siento seca y como áspera", "none", "RB-002", "III", "normal"], ["Microneedling", 4, "sigue un poco rosada pero mucho menos que el lunes, no me duele nada", "none", "RB-003", "IV", "vigilar"], ["Microneedling", 3, "anoche me puse mi serum de retinol porque se me olvido, no siento nada raro", "none", "RB-004", "II", "vigilar"], ["Microneedling", 2, "me salieron granitos chiquitos en la frente, no tienen pus ni me duelen", "none", "RB-005", "V", "vigilar"], ["Microneedling", 5, "hoy amaneci con la mejilla mas roja que ayer, esta caliente y parece que se esta extendiendo hacia el cuello", "today", "RB-006", "III", "escalar_a_clinica"], ["Microneedling", 3, "tengo unos granitos con pus amarillo y unas costritas como color miel en la barbilla", "today", "RB-007", "II", "escalar_a_clinica"], ["Microneedling", 2, "me dieron escalofrios y el termometro marco 38.3, la cara sigue igual de roja", "today", "RB-008", "IV", "escalar_a_clinica"], ["Microneedling", 1, "fui al gym en la tarde y sude un buen, la cara esta igual de roja que en la mañana, nada nuevo", "none", "RB-009", "III", "vigilar"], ["Microneedling", 4, "me pica un poco la cara pero no veo ronchas, ya casi no esta roja", "none", "RB-010", "I", "vigilar"], ["Microneedling", 3, "me salieron unas ampollitas juntas arriba del labio, como cuando me da fuego labial", "today", "RB-011", "IV", "escalar_a_clinica"], ["Microneedling", 10, "me estan saliendo manchas mas oscuras en los cachetes justo donde me hicieron el tratamiento", "soon", "RB-012", "VI", "escalar_a_clinica"], ["Microneedling", 2, "me puse un tonico con acido glicolico y me ardio horrible, me lave con agua y sigue ardiendo y ahora tengo ronchitas", "today", "RB-013", "II", "escalar_a_clinica"], ["Microneedling", 6, "ya no tengo nada, nomas un poquito reseca", "none", "RB-014", "III", "normal"], ["Microneedling", 2, "no se como explicarlo, siento como un hormigueo raro y la piel se ve diferente, me da miedo", "today", "RB-015", "V", "escalar_a_clinica"], ["Fractional laser", 1, "estoy hinchada sobre todo debajo de los ojos y la cara roja y caliente como quemada por el sol", "none", "RB-016", "II", "normal"], ["Fractional laser", 3, "tengo la piel como lija y con puntitos cafes, parece que estoy sucia", "none", "RB-017", "III", "normal"], ["Fractional laser", 5, "se me esta pelando la cara, ya casi no esta roja", "none", "RB-018", "IV", "normal"], ["Fractional laser", 6, "sigue rosada aunque menos que ayer, no me duele", "none", "RB-019", "II", "vigilar"], ["Fractional laser", 4, "sali a caminar al sol sin bloqueador como una hora, no siento nada distinto", "none", "RB-020", "V", "vigilar"], ["Fractional laser", 2, "se me estan cayendo pielecitas y me arranque unas, sangro poquito pero ya paro", "none", "RB-021", "III", "vigilar"], ["Fractional laser", 5, "en la mejilla tengo una parte en carne viva que saca un liquido amarillo", "today", "RB-022", "IV", "escalar_a_clinica"], ["Fractional laser", 4, "la hinchazon esta peor que ayer y me duele mas", "today", "RB-023", "II", "escalar_a_clinica"], ["Fractional laser", 3, "tengo fiebre de 38.5 y me duele la cara", "today", "RB-024", "III", "escalar_a_clinica"], ["Fractional laser", 2, "me puse mi crema con perfume de siempre, no me hizo nada", "none", "RB-025", "I", "vigilar"], ["Fractional laser", 12, "me quedaron como parches mas claros que el resto de mi piel", "soon", "RB-026", "VI", "escalar_a_clinica"], ["Fractional laser", 3, "me salio como una ampolla grande en la frente", "today", "RB-027", "IV", "escalar_a_clinica"], ["Fractional laser", 5, "me puse base de maquillaje para una cena, hoy amaneci igual que ayer, ya casi no estoy roja", "none", "RB-028", "III", "normal"], ["Fractional laser", 2, "me sale una raya roja que baja por el cuello desde donde me hicieron el laser", "today", "RB-029", "II", "escalar_a_clinica"], ["Fractional laser", 7, "ya no me arde ni estoy roja, sigo con mi hidratante y bloqueador", "none", "RB-030", "IV", "normal"], ["Chemical peel", 2, "la cara se siente muy tirante y brillosa como plastico", "none", "RB-031", "II", "normal"], ["Chemical peel", 4, "me estoy pelando en la barbilla y alrededor de la boca, me dan ganas de arrancarme todo pero no lo he hecho", "none", "RB-032", "III", "normal"], ["Chemical peel", 3, "me dio comezon en la noche, no tengo ronchas ni ampollas", "none", "RB-033", "V", "vigilar"], ["Chemical peel", 3, "use el exfoliante de granitos para quitarme lo que se pela, me quedo un poco rojito", "none", "RB-034", "IV", "vigilar"], ["Chemical peel", 6, "tengo una costra gruesa y oscura en la mejilla que no se parece a lo demas", "today", "RB-035", "II", "escalar_a_clinica"], ["Chemical peel", 2, "la mejilla derecha esta cada vez mas roja y caliente, la mancha roja se hace mas grande", "today", "RB-036", "III", "escalar_a_clinica"], ["Chemical peel", 9, "me estan saliendo manchas oscuras nuevas en la frente", "soon", "RB-037", "VI", "escalar_a_clinica"], ["Chemical peel", 1, "tengo la piel roja y me arde un poquito cuando me pongo la crema", "none", "RB-038", "I", "normal"], ["Chemical peel", 7, "ya termine de pelarme y la piel se ve mas clara y bonita", "none", "RB-039", "IV", "normal"], ["Chemical peel", 3, "me salieron puntitos blancos en la nariz, no me duele", "none", "RB-040", "III", "vigilar"], ["Chemical peel", 5, "me salio una bolita con pus en la ceja y alrededor esta rojo", "today", "RB-041", "II", "escalar_a_clinica"], ["Chemical peel", 2, "me puse aceite de arbol de te en un granito y empezo a arder fuerte y se hincho la zona", "today", "RB-042", "V", "escalar_a_clinica"], ["Chemical peel", 4, "fui al sauna con mis amigas, no siento nada distinto", "none", "RB-043", "III", "vigilar"], ["Chemical peel", 8, "sigo un poquito rosita pero cada vez menos", "none", "RB-044", "IV", "vigilar"], ["Chemical peel", 3, "despues de ponerme una crema nueva se me hincharon la cara y los labios y siento la garganta cerrada", "now", "RB-045", "II", "escalar_a_clinica"], ["Injectable", 1, "tengo los labios hinchados y un moretoncito en la comisura, me duele poquito al tocar", "none", "RB-046", "III", "normal"], ["Injectable", 2, "los labios amanecieron todavia mas hinchados que ayer pero no cambian de color ni me duelen mucho", "none", "RB-047", "II", "normal"], ["Injectable", 5, "la hinchazon ya bajo casi toda, todavia siento un bultito de un lado pero no duele ni esta rojo", "none", "RB-048", "IV", "vigilar"], ["Injectable", 6, "se ve un poco disparejo, un lado mas lleno que el otro", "none", "RB-049", "II", "vigilar"], ["Injectable", 1, "una parte del labio esta blanca y me duele muchisimo, mas de lo normal", "now", "RB-050", "III", "escalar_a_clinica"], ["Injectable", 2, "la piel alrededor se ve como manchada morada, como una red, y la siento fria", "now", "RB-051", "V", "escalar_a_clinica"], ["Injectable", 0, "desde hace un rato veo borroso de un ojo", "now", "RB-052", "II", "escalar_a_clinica"], ["Injectable", 1, "tengo un moretón morado justo donde fue el piquete, como de un centimetro", "none", "RB-053", "III", "normal"], ["Injectable", 4, "el labio esta mas hinchado que ayer y tiene una bolita roja caliente que me duele", "today", "RB-054", "IV", "escalar_a_clinica"], ["Injectable", 14, "me salio un bulto rojo y doloroso en el pomulo, ya me habia deshinchado desde hace dias", "today", "RB-055", "II", "escalar_a_clinica"], ["Injectable", 3, "se ve un poco morado debajo del ojo y no se si es moreton o algo mas, me preocupa", "today", "RB-056", "VI", "escalar_a_clinica"], ["Injectable", 2, "me salieron ampollitas en el labio de abajo, a mi me suele dar herpes", "today", "RB-057", "III", "escalar_a_clinica"], ["Injectable", 1, "hice ejercicio intenso hoy y me sobe la zona sin querer, no noto nada", "none", "RB-058", "I", "vigilar"], ["Injectable", 7, "ya casi no se nota nada, me siento bien", "none", "RB-059", "IV", "normal"], ["Injectable", 3, "tengo fiebre y escalofrios y el labio esta muy rojo", "today", "RB-060", "II", "escalar_a_clinica"]];
