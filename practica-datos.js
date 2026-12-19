/* Kimeltun mapuzugun · Banco de PRÁCTICA
   La práctica diaria sigue el orden de las guías imprimibles de Básico 1: primero la Guía 1 (Chalin),
   parte por parte, y después la Guía 2 (Iney am ta iñche). Al final quedan los temas de las
   explicaciones web anteriores (verbos, posesivos, preguntas, negación), que son de las guías que vienen.
   Todo está en una guía: no hay ninguna forma nueva. Las formas armadas por regla (◇) no entran.
   Antes de usar un elemento, practica.js lo compara con datos/*.json (Diccionario maestro):
   solo entra si cada palabra está en el banco de datos, o si es la forma regular de un verbo
   validado y sin dudas abiertas. Lo que no pasa queda fuera de la práctica y aparece en guion.html.

   Cada elemento: [id, mapuzugun, español, grupo?]. El id es también el nombre del audio: audios/<id>.mp3
   El grupo junta frases que significan lo mismo (gracias, despedidas…): no salen juntas como alternativas.
   ___ marca un espacio que cada persona completa con su nombre, su edad o su lugar.
   Fichas: partes separadas por «|». Sin marca = raíz; :e estado; :n negación; :0 iñche, :1 eymi, :2 fey. */
window.PRACTICA_BANCO = [
  /* ---------- Guía 1 · Chalin (Módulos 1 y 2, sesiones 1 a 4) ---------- */
  {
    id: 'b1g1-suena', guia: 1, donde: 'Guía 1 · I. Cómo suena el mapuzugun', href: 'b1-guia-1.html',
    titulo: 'Cómo suena el mapuzugun',
    items: [
      ['mapuzugun', 'mapuzugun', 'la lengua mapuche'],
      ['zugun', 'zugun', 'hablar'],
      ['ulkantun', 'ülkantun', 'cantar'],
      ['lamgen', 'lamgen', 'hermana, hermano (según quien habla)'],
      ['pigen', 'pigen', 'me llamo'],
      ['txipantu', 'txipantu', 'año'],
      ['kumelkalen', 'kümelkalen', 'estoy bien', 'estoy-bien'],
      ['txemolen', 'txemolen', 'estoy bien de salud', 'estoy-bien'],
      ['kelluafen', '¿Kelluafen?', '¿Me ayudas?'],
      ['chumgechi-pigey-tufa-mapuzugun-mew', '¿Chumgechi pigey tüfa mapuzugun mew?', '¿Cómo se dice esto en mapuzugun?']
    ],
    armar: [
      { t: 'palabras', mz: '¿Chumgechi pigey tüfa mapuzugun mew?', es: '¿Cómo se dice esto en mapuzugun?' }
    ]
  },
  {
    id: 'b1g1-chalin', guia: 1, donde: 'Guía 1 · II. Mari mari: a quién saludo', href: 'b1-guia-1.html',
    titulo: 'Mari mari: el saludo cambia según la persona',
    pide: '¿A quién se saluda así?',
    items: [
      ['mari-mari-kom-pu-che', 'Mari mari kom pu che', 'Hola a todas las personas del grupo'],
      ['mari-mari-peni', 'Mari mari peñi', 'Hola, entre hombres'],
      ['mari-mari-lamgen', 'Mari mari lamgen', 'Hola, entre mujeres o entre mujer y hombre'],
      ['mari-mari-nana', 'Mari mari ñaña', 'Hola, a una mujer, con cariño'],
      ['mari-mari-chacha', 'Mari mari chacha', 'Hola, a un hombre, con cariño'],
      ['mari-mari-papay', 'Mari mari papay', 'Hola, a una mujer mayor, con respeto'],
      ['mari-mari-chachay', 'Mari mari chachay', 'Hola, a un hombre mayor']
    ],
    armar: [
      { t: 'palabras', mz: 'Mari mari kom pu che', es: 'Hola a todas las personas del grupo' }
    ]
  },
  {
    id: 'b1g1-chumleymi', guia: 1, donde: 'Guía 1 · III. ¿Chumleymi?', href: 'b1-guia-1.html',
    titulo: '¿Chumleymi? Preguntar y decir cómo estás',
    items: [
      ['chumleymi', '¿Chumleymi?', '¿Cómo estás?', 'como-estas'],
      ['chumleymi-am', '¿Chumleymi am?', '¿Cómo estás? (am refuerza la pregunta)', 'como-estas'],
      ['kumelkaleymi', '¿Kümelkaleymi?', '¿Estás bien?'],
      ['txemoleymi', '¿Txemoleymi?', '¿Estás bien de salud?'],
      ['kutxankulen', 'Kutxankülen', 'Estoy con enfermedad'],
      ['manumkulen', 'Mañumkülen', 'Estoy con gratitud'],
      ['chumlefuymi-am', '¿Chumlefuymi am?', '¿Cómo has estado?', 'como-estas'],
      ['kumelkalefun-welu', 'Kümelkalefun, welu…', 'Estuve bien, pero…']
    ],
    armar: [
      { t: 'fichas', p: 'kümelka|le:e|n:0', es: 'estoy bien' },
      { t: 'fichas', p: 'kümelka|le:e|ymi:1', es: '¿estás bien?' },
      { t: 'fichas', p: 'txemo|le:e|n:0', es: 'estoy bien de salud' },
      { t: 'fichas', p: 'kutxan|küle:e|n:0', es: 'estoy con enfermedad' },
      { t: 'fichas', p: 'mañum|küle:e|n:0', es: 'estoy con gratitud' }
    ]
  },
  {
    id: 'b1g1-eymi-kay', guia: 1, donde: 'Guía 1 · IV. ¿Eymi kay? Iñche ka', href: 'b1-guia-1.html',
    titulo: '¿Eymi kay? Devolver la pregunta',
    items: [
      ['eymi-kay', '¿Eymi kay?', '¿Y tú?'],
      ['inche-ka-kumelkalen', 'Iñche ka kümelkalen', 'Yo también estoy bien', 'estoy-bien'],
      ['inche-kumelkalen', 'Iñche kümelkalen', 'Yo estoy bien', 'estoy-bien'],
      ['mari-mari-lamgen-chumleymi', 'Mari mari lamgen. ¿Chumleymi?', 'Hola, lamgen. ¿Cómo estás?'],
      ['kumelkalen-eymi-kay', 'Kümelkalen. ¿Eymi kay?', 'Estoy bien. ¿Y tú?']
    ],
    armar: [
      { t: 'palabras', mz: 'Iñche ka kümelkalen', es: 'Yo también estoy bien' }
    ],
    dialogo: {
      titulo: 'Un chalin entre dos lamgen',
      lineas: [
        ['A', 'Mari mari lamgen.', 'Hola lamgen.'],
        ['B', 'Mari mari lamgen. ¿Chumleymi?', 'Hola lamgen. ¿Cómo estás?'],
        ['A', 'Kümelkalen. ¿Eymi kay?', 'Estoy bien. ¿Y tú?'],
        ['B', 'Iñche ka kümelkalen.', 'Yo también estoy bien.']
      ]
    }
  },
  {
    id: 'b1g1-no', guia: 1, donde: 'Guía 1 · V. Decir que no', href: 'b1-guia-1.html',
    titulo: 'Decir que no: -la- antes de la persona',
    items: [
      ['kumelkalelan', 'Kümelkalelan', 'No estoy bien', 'no-bien'],
      ['inche-newe-kumelkalelan', 'Iñche newe kümelkalelan', 'Estoy relativamente bien (no tan bien)', 'no-bien'],
      ['inche-newe-kumelkalelan-ni-fentxen-kuzawkulen', 'Iñche newe kümelkalelan ñi fentxen küzawkülen', 'Estoy relativamente bien porque quedé con mucho trabajo']
    ],
    armar: [
      { t: 'fichas', p: 'kümelka|le:e|la:n|n:0', es: 'no estoy bien' }
    ]
  },
  {
    id: 'b1g1-despedida', guia: 1, donde: 'Guía 1 · VI. Agradecer y despedirse', href: 'b1-guia-1.html',
    titulo: 'Agradecer y despedirse',
    items: [
      ['manum', 'Mañum', 'Gracias', 'gracias'],
      ['manumun', 'Mañumün', 'Agradecí (más formal)', 'gracias'],
      ['chaltu-may', 'Chaltu may', 'Gracias, dicho de otra manera', 'gracias'],
      ['feley', 'Feley', 'De acuerdo, está bien, así es'],
      ['pewkayal', 'Pewkayal', 'Hasta luego, nos veremos', 'despedida'],
      ['pewayu', 'Pewayu', 'Nos vemos (entre dos personas)', 'despedida'],
      ['feley-pewkayal-manum', 'Feley, pewkayal. Mañum.', 'De acuerdo, hasta luego. Gracias.'],
      ['kuyfi-ni-penofiel', 'Kuyfi ñi penofiel', 'Tiempo sin verle'],
      ['mari-mari-peni-chumleymi', 'Mari mari peñi. ¿Chumleymi?', 'Hola, peñi. ¿Cómo estás?'],
      ['kutxankulen-eymi-kay', 'Kutxankülen. ¿Eymi kay?', 'Estoy con enfermedad. ¿Y tú?'],
      ['feley-pewayu-peni', 'Feley. Pewayu, peñi.', 'De acuerdo. Nos vemos, peñi.']
    ],
    armar: [
      { t: 'palabras', mz: 'Feley, pewkayal. Mañum.', es: 'De acuerdo, hasta luego. Gracias.' }
    ]
  },
  {
    id: 'b1g1-palabra', guia: 1, donde: 'Guía 1 · VII. Cómo se arma la palabra', href: 'b1-guia-1.html',
    titulo: 'La palabra se arma: raíz + estado + persona',
    items: [
      ['kutxankuleymi', 'Kutxanküleymi', 'Estás con enfermedad'],
      ['kutxankuley', 'Kutxanküley', 'Está con enfermedad']
    ],
    armar: [
      { t: 'fichas', p: 'kutxan|küle:e|ymi:1', es: 'estás con enfermedad' },
      { t: 'fichas', p: 'kutxan|küle:e|y:2', es: '(fey) está con enfermedad' }
    ]
  },
  /* ---------- Guía 2 · Iney am ta iñche (Módulo 3, sesiones 5 a 8) ---------- */
  {
    id: 'b1g2-nombre', guia: 2, donde: 'Guía 2 · I. ¿Iney pigeymi?', href: 'b1-guia-2.html',
    titulo: '¿Iney pigeymi? Decir tu nombre',
    items: [
      ['iney-pigeymi', '¿Iney pigeymi?', '¿Cómo te llamas?'],
      ['inche-pigen', 'Iñche ___ pigen', 'Me llamo ___'],
      ['iney-pigey', '¿Iney pigey?', '¿Cómo se llama?'],
      ['pigeymi', 'pigeymi', 'te llamas'],
      ['pigey', 'pigey', 'se llama'],
      ['iney', 'iney', 'quién'],
      ['uy-b', 'üy', 'nombre']
    ],
    armar: [
      { t: 'fichas', p: 'pige|n:0', es: 'me llamo' },
      { t: 'fichas', p: 'pige|ymi:1', es: 'te llamas' },
      { t: 'fichas', p: 'pige|y:2', es: 'se llama' }
    ]
  },
  {
    id: 'b1g2-rakin', guia: 2, donde: 'Guía 2 · II. Kiñe a mari', href: 'b1-guia-2.html',
    titulo: 'Kiñe a mari: contar',
    pide: '¿Qué número es?',
    items: [
      ['kine', 'kiñe', '1'], ['epu', 'epu', '2'], ['kula', 'küla', '3'], ['meli', 'meli', '4'], ['kechu', 'kechu', '5'],
      ['kayu', 'kayu', '6'], ['reqle', 'reqle', '7'], ['pura', 'pura', '8'], ['aylla', 'aylla', '9'], ['mari', 'mari', '10'],
      ['pataka-b', 'pataka', 'cien']
    ],
    armar: [
      { t: 'palabras', mz: 'mari epu', es: '12 (10 + 2)' },
      { t: 'palabras', mz: 'mari reqle', es: '17 (10 + 7)' },
      { t: 'palabras', mz: 'epu mari', es: '20 (2 × 10)' },
      { t: 'palabras', mz: 'epu mari meli', es: '24 (2 × 10 + 4)' }
    ]
  },
  {
    id: 'b1g2-edad', guia: 2, donde: 'Guía 2 · III. ¿Chumten txipantu nieymi?', href: 'b1-guia-2.html',
    titulo: '¿Chumten txipantu nieymi? Decir tu edad',
    items: [
      ['chumten-txipantu-nieymi', '¿Chumten txipantu nieymi?', '¿Cuántos años tienes?'],
      ['txipantu-nien', 'Iñche ___ txipantu nien', 'Tengo ___ años'],
      ['chumten', 'chumten', 'cuánto'],
      ['nien', 'nien', 'tengo'],
      ['nieymi', 'nieymi', 'tienes'],
      ['niey', 'niey', 'tiene']
    ],
    armar: [
      { t: 'fichas', p: 'nie|n:0', es: 'tengo' },
      { t: 'fichas', p: 'nie|ymi:1', es: 'tienes' },
      { t: 'fichas', p: 'nie|y:2', es: 'tiene' },
      { t: 'palabras', mz: '¿Chumten txipantu nieymi?', es: '¿Cuántos años tienes?' }
    ]
  },
  {
    id: 'b1g2-tuwun', guia: 2, donde: 'Guía 2 · IV. Tuwün: de dónde viene mi gente', href: 'b1-guia-2.html',
    titulo: 'Tuwün: de dónde viene mi gente (si lo sabes y quieres decirlo)',
    items: [
      ['chew-tuwimi', '¿Chew tuwimi?', '¿De dónde vienes?'],
      ['tani-tuwun-mew', 'Tañi tuwün ___ mew', 'Mi tuwün es ___'],
      ['kimlan', 'Kimlan', 'No sé (es una respuesta válida)'],
      ['chew', 'chew', 'dónde'],
      ['mapu', 'mapu', 'tierra, territorio'],
      ['waria', 'waria', 'ciudad, pueblo'],
      ['pule', 'püle', 'por, hacia'],
      ['faw', 'faw', 'aquí']
    ],
    armar: []
  },
  {
    id: 'b1g2-vivo', guia: 2, donde: 'Guía 2 · V. Dónde vivo hoy', href: 'b1-guia-2.html',
    titulo: 'Dónde vivo hoy',
    items: [
      ['chew-muletuymi', '¿Chew mületuymi?', '¿Dónde vives?', 'donde-vive'],
      ['chew-muleymi', '¿Chew müleymi?', '¿Dónde estás?', 'donde-vive'],
      ['chew-muley-tami-ruka', '¿Chew müley tami ruka?', '¿Dónde queda tu casa?'],
      ['mulen-mew', 'Mülen ___ mew', 'Vivo en ___'],
      ['inche-mulen-waria-mew', 'Iñche mülen waria mew', 'Vivo en la ciudad'],
      ['fachantu', 'fachantü', 'hoy'],
      ['welu', 'welu', 'pero']
    ],
    armar: [
      { t: 'fichas', p: 'müle|n:0', es: 'vivo, estoy (en un lugar)' },
      { t: 'fichas', p: 'müle|y:2', es: 'queda, está (en un lugar)' },
      { t: 'palabras', mz: '¿Chew müley tami ruka?', es: '¿Dónde queda tu casa?' }
    ],
    dialogo: {
      titulo: 'Preguntas para presentarse',
      lineas: [
        ['A', '¿Iney pigeymi?', '¿Cómo te llamas?'],
        ['B', 'Iñche ___ pigen.', 'Me llamo ___.'],
        ['A', '¿Chumten txipantu nieymi?', '¿Cuántos años tienes?'],
        ['B', 'Iñche ___ txipantu nien.', 'Tengo ___ años.'],
        ['A', '¿Chew mületuymi?', '¿Dónde vives?'],
        ['B', 'Mülen ___ mew.', 'Vivo en ___.']
      ]
    }
  },
  {
    id: 'b1g2-mayores', guia: 2, donde: 'Guía 2 · VI. Mis mayores', href: 'b1-guia-2.html',
    titulo: 'Mis mayores',
    items: [
      ['nuke', 'ñuke', 'madre'],
      ['chaw', 'chaw', 'padre'],
      ['iney-pigey-tami-nuke', '¿Iney pigey tami ñuke?', '¿Cómo se llama tu madre?'],
      ['fey-mutem-manum', 'Fey mütem. Mañum.', 'Eso es todo. Gracias.']
    ],
    armar: [
      { t: 'palabras', mz: '¿Iney pigey tami ñuke?', es: '¿Cómo se llama tu madre?' }
    ]
  },
  {
    id: 'b1g2-tani', guia: 2, donde: 'Guía 2 · VII. Tañi, tami y la persona del verbo', href: 'b1-guia-2.html',
    titulo: 'Tañi, tami, ñi: de quién es algo',
    items: [
      ['inche', 'iñche', 'yo ●'],
      ['eymi', 'eymi', 'tú ■'],
      ['fey', 'fey', 'esa persona (él, ella) ▲'],
      ['tani-ruka', 'tañi ruka', 'mi casa'],
      ['tami-ruka', 'tami ruka', 'tu casa'],
      ['ni-ruka', 'ñi ruka', 'su casa'],
      ['tani-kuzaw-b', 'tañi küzaw', 'mi trabajo'],
      ['chillka', 'chillka', 'libro, carta, papel escrito'],
      ['mate', 'mate', 'mate']
    ],
    armar: []
  },
  /* ---------- Para seguir: temas de las explicaciones web anteriores (guías que vienen) ---------- */
  {
    id: 'g2-personas', donde: 'Explicación web · Guía 2 · I a III. Iñche, eymi, fey', href: 'guia-2.html#personas',
    titulo: 'Quién hace la acción: -n, -ymi, -y',
    items: [
      ['inche-zugun', 'Iñche zugun', 'Yo hablé'],
      ['eymi-zuguymi', 'Eymi zuguymi', 'Tú hablaste'],
      ['fey-zuguy', 'Fey zuguy', 'Habló (él, ella)'],
      ['chumley', '¿Chumley?', '¿Cómo está? (otra persona)'],
      ['kumelkaley', 'Kümelkaley', 'Está bien'],
      ['iney-pigey', '¿Iney pigey?', '¿Cómo se llama?'],
      ['pigeymi', 'pigeymi', 'te llamas'],
      ['pigey', 'pigey', 'se llama'],
      ['iney-pigey-tami-nuke', '¿Iney pigey tami ñuke?', '¿Cómo se llama tu madre?']
    ],
    armar: [
      { t: 'fichas', p: 'zugu|n:0', es: 'hablé' },
      { t: 'fichas', p: 'zugu|ymi:1', es: 'hablaste' },
      { t: 'fichas', p: 'zugu|y:2', es: 'habló' },
      { t: 'fichas', p: 'chum|le:e|y:2', es: '¿cómo está?' },
      { t: 'fichas', p: 'kümelka|le:e|y:2', es: 'está bien' },
      { t: 'fichas', p: 'pige|y:2', es: 'se llama' }
    ]
  },
  {
    id: 'g2-verbos', donde: 'Explicación web · Guía 2 · IV. Los verbos del Kimeltun 3', href: 'guia-2.html#verbos',
    titulo: 'Diez verbos para conjugar',
    items: [
      ['zugun', 'zugun', 'hablar · hablé'],
      ['allkutun', 'allkütun', 'escuchar · escuché'],
      ['azumun', 'azümün', 'entender · entendí'],
      ['kupan', 'küpan', 'venir · vine'],
      ['amun', 'amun', 'ir · fui'],
      ['txipan', 'txipan', 'salir · salí'],
      ['mulen', 'mülen', 'estar · estoy'],
      ['kuzawun', 'küzawün', 'trabajar · trabajé'],
      ['ulkantun', 'ülkantun', 'cantar · canté'],
      ['putun', 'putun', 'tomar, beber · tomé']
    ],
    armar: [
      { t: 'fichas', p: 'küpa|ymi:1', es: 'viniste' },
      { t: 'fichas', p: 'amu|y:2', es: 'fue' },
      { t: 'fichas', p: 'küzaw|imi:1', es: 'trabajaste' },
      { t: 'fichas', p: 'küzaw|i:2', es: 'trabajó' },
      { t: 'fichas', p: 'ülkantu|y:2', es: 'cantó' },
      { t: 'fichas', p: 'allkütu|ymi:1', es: 'escuchaste' },
      { t: 'fichas', p: 'txipa|n:0', es: 'salí' }
    ]
  },
  {
    id: 'g3-posesivos', donde: 'Explicación web · Guía 3 · Tañi, tami, ñi', href: 'guia-3.html#posesivos',
    titulo: 'Tañi, tami, ñi: decir de quién es algo',
    items: [
      ['tani-ruka', 'tañi ruka', 'mi casa'],
      ['tami-ruka', 'tami ruka', 'tu casa'],
      ['ni-ruka', 'ñi ruka', 'su casa'],
      ['tani-pu-txewa', 'tañi pu txewa', 'mis perros'],
      ['tami-pu-narki', 'tami pu ñarki', 'tus gatos'],
      ['tani-kume-ke-txewa', 'tañi küme ke txewa', 'mis perros buenos'],
      ['tani-nuke-kuzawi', 'Tañi ñuke küzawi', 'Mi madre trabajó'],
      ['tami-chaw-ulkantuy', 'Tami chaw ülkantuy', 'Tu padre cantó'],
      ['inche-mulen-tami-ruka-mew', 'Iñche mülen tami ruka mew', 'Estoy en tu casa'],
      ['inche-mulen-waria-mew', 'Iñche mülen waria mew', 'Estoy en la ciudad']
    ],
    armar: [
      { t: 'palabras', mz: 'Iñche mülen waria mew', es: 'Estoy en la ciudad' },
      { t: 'palabras', mz: 'Iñche mülen tami ruka mew', es: 'Estoy en tu casa' },
      { t: 'palabras', mz: 'Tañi ñuke küzawi', es: 'Mi madre trabajó' },
      { t: 'palabras', mz: 'tañi küme ke txewa', es: 'mis perros buenos' }
    ]
  },
  {
    id: 'g4-preguntas', donde: 'Explicación web · Guía 4 · III y IV. Preguntas', href: 'guia-4.html#preguntas',
    titulo: 'Ramtun: iney, chem, chew, chum, chumten, chumgelu',
    items: [
      ['iney', 'iney', 'quién'], ['chem', 'chem', 'qué'], ['chew', 'chew', 'dónde'], ['chum', 'chum', 'cómo'],
      ['chumten', 'chumten', 'cuánto'], ['chumgelu', 'chumgelu', 'por qué'],
      ['chem-nieymi', '¿Chem nieymi?', '¿Qué tienes?'],
      ['chew-muley-tami-ruka', '¿Chew müley tami ruka?', '¿Dónde está tu casa?'],
      ['chumley-tami-nuke', '¿Chumley tami ñuke?', '¿Cómo está tu madre?'],
      ['kumelkaley-tani-nuke', 'Kümelkaley tañi ñuke', 'Mi madre está bien']
    ],
    armar: [
      { t: 'palabras', mz: '¿Chew müley tami ruka?', es: '¿Dónde está tu casa?' },
      { t: 'palabras', mz: '¿Chumley tami ñuke?', es: '¿Cómo está tu madre?' },
      { t: 'palabras', mz: 'Kümelkaley tañi ñuke', es: 'Mi madre está bien' }
    ],
    dialogo: {
      titulo: 'Preguntar por alguien que no está',
      lineas: [
        ['A', '¿Chumleymi?', '¿Cómo estás?'],
        ['B', 'Kümelkalen. ¿Eymi kay?', 'Estoy bien. ¿Y tú?'],
        ['A', 'Iñche ka kümelkalen. ¿Chumley tami ñuke?', 'Yo también estoy bien. ¿Cómo está tu madre?'],
        ['B', 'Kümelkaley tañi ñuke.', 'Mi madre está bien.']
      ]
    }
  },
  {
    id: 'g4-negacion', donde: 'Explicación web · Guía 4 · V. Negación -la-', href: 'guia-4.html#negacion',
    titulo: 'Negar: -la- entre la raíz y la persona',
    items: [
      ['nielan', 'nielan', 'no tengo'],
      ['nielaymi', 'nielaymi', 'no tienes'],
      ['nielay', 'nielay', 'no tiene'],
      ['pigelan', 'pigelan', 'no me llamo'],
      ['kuzawlan', 'küzawlan', 'no trabajé'],
      ['kumelkalelaymi', 'kümelkalelaymi', 'no estás bien'],
      ['kumelkalelay', 'kümelkalelay', 'no está bien']
    ],
    armar: [
      { t: 'fichas', p: 'nie|la:n|n:0', es: 'no tengo' },
      { t: 'fichas', p: 'nie|la:n|ymi:1', es: 'no tienes' },
      { t: 'fichas', p: 'nie|la:n|y:2', es: 'no tiene' },
      { t: 'fichas', p: 'pige|la:n|n:0', es: 'no me llamo' },
      { t: 'fichas', p: 'küzaw|la:n|n:0', es: 'no trabajé' },
      { t: 'fichas', p: 'kümelka|le:e|la:n|y:2', es: 'no está bien' }
    ]
  }
];
