/* Kimeltun mapuzugun · Banco de PRÁCTICA
   Todo lo que está aquí está escrito y explicado en las guías de Básico 1: no hay ninguna forma nueva.
   El orden de las unidades sigue el de los módulos: la práctica ofrece primero lo de la Guía 1.
   Antes de usar un elemento, practica.js lo compara con datos/*.json (Diccionario maestro):
   solo entra si cada palabra está en el banco de datos, o si es la forma regular de un verbo
   validado y sin dudas abiertas. Lo que no pasa queda fuera de la práctica y aparece en guion.html.

   Cada elemento: [id, mapuzugun, español]. El id es también el nombre del audio: audios/<id>.mp3
   ___ marca un espacio que cada persona completa con su nombre, su edad o su lugar.
   Fichas: partes separadas por «|». Sin marca = raíz; :e estado; :n negación; :0 iñche, :1 eymi, :2 fey. */
window.PRACTICA_BANCO = [
  {
    id: 'g1-ramtun', donde: 'Guía 1 · Chalin · II. Frases para la clase', href: 'guia-chalin.html#ramtun',
    titulo: 'En clase: pedir ayuda también es hablar mapuzugun',
    items: [
      ['mari-mari', 'Mari mari', 'Hola (saludo para todo el día)'],
      ['feley', 'Feley', 'De acuerdo, así es'],
      ['manum', 'Mañum', 'Gracias'],
      ['tufa', 'tüfa', 'esto'],
      ['chumgechi-pigey-tufa', '¿Chumgechi pigey tüfa mapuzugun mew?', '¿Cómo se dice esto en mapuzugun?'],
      ['chem-am-ta-wigkazugun-mew', '¿Chem am ta ___ wigkazugun mew?', '¿Qué significa ___ en castellano?'],
      ['kelluafen', '¿Kelluafen?', '¿Me puedes ayudar?'],
      ['azumfin', 'azümfin', 'lo entendí'],
      ['azumlafin', 'azümlafin', 'no lo entendí']
    ],
    armar: [
      { t: 'palabras', mz: '¿Chumgechi pigey tüfa mapuzugun mew?', es: '¿Cómo se dice esto en mapuzugun?' }
    ],
    dupla: 'Una persona señala algo y pregunta ¿Chumgechi pigey tüfa mapuzugun mew? La otra responde o pide ayuda con ¿Kelluafen? Cierren con mañum.',
    mision: 'En tu próxima sesión, usa en voz alta una de estas frases: ¿Kelluafen?, ¿Chumgechi pigey tüfa mapuzugun mew? o Mañum.'
  },
  {
    id: 'g1-chalin', donde: 'Guía 1 · Chalin · III. Chalin', href: 'guia-chalin.html#chalin',
    titulo: 'Chalin: el saludo cambia según la persona',
    pide: '¿A quién se saluda así?',
    items: [
      ['mari-mari-kom-pu-che', 'Mari mari kom pu che', 'A todo el grupo: hola a todas las personas'],
      ['mari-mari-lamgen', 'Mari mari lamgen', 'Entre mujeres, o entre mujer y hombre'],
      ['mari-mari-peni', 'Mari mari peñi', 'Entre hombres'],
      ['mari-mari-nana', 'Mari mari ñaña', 'Hacia una mujer cercana'],
      ['mari-mari-chacha', 'Mari mari chacha', 'Con cariño, hacia un hombre'],
      ['mari-mari-papay', 'Mari mari papay', 'Hacia una mujer mayor'],
      ['mari-mari-chachay', 'Mari mari chachay', 'Hacia un hombre mayor']
    ],
    armar: [
      { t: 'palabras', mz: 'Mari mari kom pu che', es: 'Hola a todas las personas' }
    ],
    dupla: 'Una persona dice a quién saluda (al grupo, a una mujer mayor, a un hombre cercano) y la otra responde con el saludo. Después cambien.',
    mision: 'Saluda con mari mari a alguien de tu familia o comunidad que hable mapuzugun. Fíjate qué palabra usa para saludarte a ti.'
  },
  {
    id: 'g1-mensajes', donde: 'Guía 1 · Chalin · IV a VI. ¿Chumleymi? y despedida', href: 'guia-chalin.html#estar',
    titulo: '¿Chumleymi? Preguntar y responder cómo estás',
    items: [
      ['chumleymi', '¿Chumleymi?', '¿Cómo estás?'],
      ['kumelkalen', 'Kümelkalen', 'Estoy bien'],
      ['eymi-kay', '¿Eymi kay?', '¿Y tú?'],
      ['inche-ka-kumelkalen', 'Iñche ka kümelkalen', 'Yo también estoy bien'],
      ['pewkayal', 'Pewkayal', 'Hasta luego'],
      ['pewayu', 'Pewayu', 'Nos vemos (entre dos personas)'],
      ['chaltu-may', 'Chaltu may', 'Gracias (otra forma)']
    ],
    armar: [
      { t: 'fichas', p: 'chum|le:e|ymi:1', es: '¿cómo estás?' },
      { t: 'fichas', p: 'kümelka|le:e|n:0', es: 'estoy bien' },
      { t: 'palabras', mz: 'Iñche ka kümelkalen', es: 'Yo también estoy bien' }
    ],
    dialogo: {
      titulo: 'Un chalin entre dos lamgen',
      lineas: [
        ['A', 'Mari mari lamgen.', 'Hola lamgen.'],
        ['B', 'Mari mari lamgen. ¿Chumleymi?', 'Hola lamgen. ¿Cómo estás?'],
        ['A', 'Kümelkalen. ¿Eymi kay?', 'Estoy bien. ¿Y tú?'],
        ['B', 'Iñche ka kümelkalen.', 'Yo también estoy bien.'],
        ['A', 'Feley. Pewkayal lamgen.', 'De acuerdo. Hasta luego lamgen.', ['Feley.', 'De acuerdo.']]
      ]
    },
    dupla: 'Hagan el chalin completo: saludo, ¿chumleymi?, respuesta y ¿eymi kay? Después cambien de rol.',
    mision: 'Saluda con mari mari a alguien de tu familia o comunidad que hable mapuzugun y pregúntale ¿chumleymi? Anota cómo responde y si usa otras formas de estar.'
  },
  {
    id: 'g1-estar', donde: 'Guía 1 · Chalin · IV y VII. Formas de estar y -la-', href: 'guia-chalin.html#como-se-arma',
    titulo: 'Formas de estar: -le, -küle y la negación -la',
    items: [
      ['txemolen', 'txemolen', 'estoy bien de salud'],
      ['urkulen', 'ürkülen', 'tengo cansancio'],
      ['kutxankulen', 'kutxankülen', 'estoy con enfermedad'],
      ['manumkulen', 'mañumkülen', 'estoy con gratitud'],
      ['kumelkalelan', 'kümelkalelan', 'no estoy bien'],
      ['txemolelan', 'txemolelan', 'no estoy bien de salud'],
      ['urkulelan', 'ürkülelan', 'no tengo cansancio']
    ],
    armar: [
      { t: 'fichas', p: 'txemo|le:e|n:0', es: 'estoy bien de salud' },
      { t: 'fichas', p: 'ürkü|le:e|n:0', es: 'tengo cansancio' },
      { t: 'fichas', p: 'kutxan|küle:e|n:0', es: 'estoy con enfermedad' },
      { t: 'fichas', p: 'mañum|küle:e|n:0', es: 'estoy con gratitud' },
      { t: 'fichas', p: 'kümelka|le:e|la:n|n:0', es: 'no estoy bien' },
      { t: 'fichas', p: 'txemo|le:e|la:n|n:0', es: 'no estoy bien de salud' }
    ],
    dupla: 'Una persona pregunta ¿chumleymi? y la otra responde con una forma de estar distinta cada vez. Tres vueltas y cambian.',
    mision: 'Pregúntale ¿chumleymi? a alguien que hable mapuzugun. Escucha qué forma de estar usa y anótala, aunque no esté en la guía.'
  },
  {
    id: 'g1-presentacion', donde: 'Guía 2 · Iney am ta iñche · I a V. Presentación', href: 'guia-iney.html#presentacion',
    titulo: 'Presentarse: nombre, edad, tuwün y dónde vives',
    items: [
      ['iney-pigeymi', '¿Iney pigeymi?', '¿Cómo te llamas?'],
      ['inche-pigen', 'Iñche ___ pigen', 'Me llamo ___'],
      ['chumten-txipantu-nieymi', '¿Chumten txipantu nieymi?', '¿Cuántos años tienes?'],
      ['txipantu-nien', '___ txipantu nien', 'Tengo ___ años'],
      ['chew-tuwimi', '¿Chew tuwimi?', '¿De dónde eres?'],
      ['tani-tuwun-mew', 'Tañi tuwün ___ mew', 'Mi origen es ___'],
      ['tani-tuwun-mapu-mew', 'Tañi tuwün ___ mapu mew', 'Mi origen es ___ (un territorio, un campo)'],
      ['tani-tuwun-waria-mew', 'Tañi tuwün ___ waria mew', 'Mi origen es ___ (una ciudad)'],
      ['chew-muleymi', '¿Chew müleymi?', '¿Dónde estás (vives)?'],
      ['mulen-mew', 'Mülen ___ mew', 'Estoy en ___'],
      ['welu', 'welu', 'pero'],
      ['tani-nuke-pigey-tuwi', 'Tañi ñuke ___ pigey, fey tuwi ___ mapu mew (o waria mew)', 'Mi madre se llama ___, ella viene de ___'],
      ['fachantu', 'fachantü', 'hoy'],
      ['fachantu-kumelkalen', 'Fachantü kümelkalen', 'Hoy estoy bien'],
      ['fey-muten-manum', 'Fey müten. Mañum.', 'Eso no más. Gracias.']
    ],
    armar: [
      { t: 'fichas', p: 'pige|ymi:1', es: 'te llamas' },
      { t: 'fichas', p: 'nie|ymi:1', es: 'tienes' },
      { t: 'fichas', p: 'müle|ymi:1', es: 'estás' }
    ],
    dialogo: {
      titulo: 'Preguntas para presentarse',
      lineas: [
        ['A', '¿Iney pigeymi?', '¿Cómo te llamas?'],
        ['B', 'Iñche ___ pigen.', 'Me llamo ___.'],
        ['A', '¿Chumten txipantu nieymi?', '¿Cuántos años tienes?'],
        ['B', '___ txipantu nien.', 'Tengo ___ años.'],
        ['A', '¿Chew tuwimi?', '¿De dónde eres?'],
        ['B', 'Tañi tuwün ___ waria mew.', 'Mi origen es ___ (una ciudad).'],
        ['A', '¿Chew müleymi?', '¿Dónde estás (vives)?'],
        ['B', 'Mülen ___ mew.', 'Estoy en ___.']
      ]
    },
    dupla: 'Una persona hace las cuatro preguntas y la otra responde con sus propios datos. Después cambien.',
    mision: 'Preséntate ante alguien de tu familia o comunidad: nombre, edad, tuwün, tus mayores y dónde vives hoy. Pregúntale también cómo se dice tu tuwün.'
  },
  {
    id: 'g1-rakin', donde: 'Guía 2 · Iney am ta iñche · I y II. Rakin', href: 'guia-iney.html#rakin',
    titulo: 'Rakin: contar del 1 al 10',
    items: [
      ['kine', 'kiñe', '1, uno'], ['epu', 'epu', '2, dos'], ['kula', 'küla', '3, tres'], ['meli', 'meli', '4, cuatro'], ['kechu', 'kechu', '5, cinco'],
      ['kayu', 'kayu', '6, seis'], ['reqle', 'reqle', '7, siete'], ['pura', 'pura', '8, ocho'], ['aylla', 'aylla', '9, nueve'], ['mari', 'mari', '10, diez']
    ],
    armar: [
      { t: 'palabras', mz: 'epu mari', es: '20 (2 × 10)' },
      { t: 'palabras', mz: 'mari kiñe', es: '11 (10 + 1)' },
      { t: 'palabras', mz: 'epu mari kechu', es: '25 (2 × 10 + 5)' },
      { t: 'palabras', mz: 'küla mari reqle', es: '37 (3 × 10 + 7)' }
    ],
    dupla: 'Una persona muestra un número con los dedos y la otra lo dice en mapuzugun. Diez números y cambian.',
    mision: 'Cuenta en voz alta del 1 al 10 delante de alguien. Si esa persona habla mapuzugun, pídele que te diga su edad.'
  },

  {
    id: 'g2-verbos', donde: 'Guía 2 · Iney am ta iñche · VII. Final de raíz', href: 'guia-iney.html#final-raiz',
    titulo: 'Raíz en vocal o en consonante: -n/-ün, -ymi/-imi',
    items: [
      ['pigeymi', 'pigeymi', 'te llamas'],
      ['nien', 'nien', 'tengo'],
      ['nieymi', 'nieymi', 'tienes'],
      ['mulen', 'mülen', 'estoy, vivo'],
      ['muleymi', 'müleymi', 'estás, vives'],
      ['tuwun', 'tuwün', 'vengo de'],
      ['tuwimi', 'tuwimi', 'vienes de']
    ],
    armar: [
      { t: 'fichas', p: 'pige|ymi:1', es: 'te llamas' },
      { t: 'fichas', p: 'tuw|imi:1', es: 'vienes de' },
      { t: 'fichas', p: 'tuw|ün:0', es: 'vengo de' },
      { t: 'fichas', p: 'müle|ymi:1', es: 'estás, vives' },
      { t: 'fichas', p: 'nie|n:0', es: 'tengo' }
    ],
    dupla: 'Una persona dice una forma con iñche (pigen, tuwün) y la otra la pasa a eymi (pigeymi, tuwimi). Cuatro verbos y cambian.',
    mision: 'Hazle a alguien que hable mapuzugun las preguntas de la presentación: ¿Iney pigeymi?, ¿Chew tuwimi?, ¿Chew müleymi?'
  },

  {
    id: 'g3-posesivos', donde: 'Guía 3 · Tañi pu che · I. Mi familia', href: 'guia-pu-che.html#familia',
    titulo: 'Tañi pu che: nombrar a mi familia',
    items: [
      ['tani-nuke', 'tañi ñuke', 'mi madre'],
      ['tami-chaw', 'tami chaw', 'tu padre'],
      ['ni-nuke', 'ñi ñuke', 'su madre'],
      ['peni', 'peñi', 'hermano de un hombre'],
      ['lamgen', 'lamgen', 'hermana; hermano de una mujer'],
      ['punen', 'püñeñ', 'hija o hijo de una mujer'],
      ['fotum', 'fotüm', 'hijo de un hombre'],
      ['nawe', 'ñawe', 'hija de un hombre']
    ],
    armar: [
      { t: 'palabras', mz: 'Tañi ñuke Rosa pigey', es: 'Mi madre se llama Rosa' }
    ],
    dupla: 'Una persona dice quién habla y de quién (una mujer, su hijo) y la otra dice la palabra (püñeñ). Cinco vueltas y cambian.',
    mision: 'Pregúntale a alguien de tu familia o comunidad cómo nombra a sus hijos y a sus hermanos en mapuzugun.'
  },
  {
    id: 'g3-abuelos', donde: 'Guía 3 · Tañi pu che · I y II. Abuelos y ¿chumley tami ñuke?', href: 'guia-pu-che.html#chumley',
    titulo: 'Abuelos, y preguntar por la familia',
    items: [
      ['chuchu', 'chuchu', 'abuela por parte de madre'],
      ['kuku', 'kuku', 'abuela por parte de padre'],
      ['lhaku', 'lhaku', 'abuelo por parte de padre'],
      ['chezki', 'chezki', 'abuelo por parte de madre'],
      ['chumley-tami-nuke', '¿Chumley tami ñuke?', '¿Cómo está tu madre?'],
      ['kumelkaley-tani-nuke', 'Kümelkaley tañi ñuke', 'Mi madre está bien'],
      ['iney-pigey-tami-nuke', '¿Iney pigey tami ñuke?', '¿Cómo se llama tu madre?']
    ],
    armar: [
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
    },
    dupla: 'Una persona pregunta ¿Chumley tami ___? con una persona de la familia y la otra responde. Tres preguntas y cambian.',
    mision: 'Pregúntale a alguien ¿Chumley tami ñuke? Fíjate si dice tañi o ñi, y tami o mi.'
  },
  {
    id: 'g2-personas', donde: 'Guía 3 · Tañi pu che · V. Tercera persona', href: 'guia-pu-che.html#tercera',
    titulo: 'La tercera persona: -y / -i',
    items: [
      ['chumley', '¿Chumley?', '¿Cómo está? (otra persona)'],
      ['kumelkaley', 'Kümelkaley', 'Está bien'],
      ['iney-pigey', '¿Iney pigey?', '¿Cómo se llama?'],
      ['pigey', 'pigey', 'se llama'],
      ['tuwi', 'tuwi', 'viene de']
    ],
    armar: [
      { t: 'fichas', p: 'pige|y:2', es: 'se llama' },
      { t: 'fichas', p: 'chum|le:e|y:2', es: '¿cómo está?' },
      { t: 'fichas', p: 'kümelka|le:e|y:2', es: 'está bien' },
      { t: 'fichas', p: 'tuw|i:2', es: 'viene de' }
    ],
    dupla: 'Una persona dice una forma con iñche (pigen, tuwün) y la otra la pasa a fey (pigey, tuwi).',
    mision: 'Cuéntale a alguien cómo se llama una persona de tu familia y de dónde viene: Tañi ___ ___ pigey, fey tuwi ___ mew.'
  },
  {
    id: 'g3-pareja', donde: 'Guía 3 · Tañi pu che · III y IV. Pareja y cómo es', href: 'guia-pu-che.html#pareja',
    titulo: 'Pareja, amistades y cómo es alguien',
    items: [
      ['konpay', 'tañi konpay', 'mi pareja (vivimos juntos)'],
      ['azkazi', 'tañi azkazi', 'mi pareja (no vivimos juntos)'],
      ['poyen', 'tañi poyen', 'mi amor, mi pareja'],
      ['wenhuy', 'wenhüy', 'amiga, amigo'],
      ['kume', 'küme', 'bueno'],
      ['weza', 'weza', 'malo'],
      ['fucha', 'fücha', 'viejo, mayor'],
      ['pichi', 'pichi', 'pequeño'],
      ['tani-pu-lamgen', 'tañi pu lamgen', 'mis hermanas'],
      ['kume-ke-che', 'küme ke che', 'gente buena']
    ],
    armar: [
      { t: 'palabras', mz: 'tañi pu lamgen', es: 'mis hermanas' },
      { t: 'palabras', mz: 'küme ke che', es: 'gente buena' }
    ],
    dupla: 'Muestren una foto de alguien. Una persona dice quién es y cómo es (Tañi chezki. Küme che gey) y la otra pregunta ¿Iney pigey?',
    mision: 'Muestra una foto de tu familia a alguien que hable mapuzugun y presenta a una persona: su nombre, de dónde viene y cómo está.'
  },
  {
    id: 'g4-recibir', donde: 'Guía 4 · Witxan · I y II. Recibir y el mate', href: 'guia-witxan.html#recibir',
    titulo: 'Witxan: recibir a alguien',
    items: [
      ['kumey-tami-akun', 'Kümey tami akun', 'Qué bueno que llegaste'],
      ['kume-akukonpaymi', 'küme akukonpaymi', 'bienvenida, bienvenido'],
      ['konpage', 'Konpage', 'Entra (hacia acá)'],
      ['anupage', 'Anüpage', 'Pasa a sentarte'],
      ['wagkutupage', 'Wagkutupage', 'Toma asiento acá'],
      ['matetuayu', 'Matetuayu', 'Tomemos mate, tú y yo'],
      ['manumeyu', 'Mañumeyu', 'Te agradezco'],
      ['rume-manumeyu', 'rume mañumeyu', 'te agradezco mucho']
    ],
    armar: [
      { t: 'palabras', mz: 'Kümey tami akun', es: 'Qué bueno que llegaste' }
    ],
    dialogo: {
      titulo: 'Llega una visita',
      lineas: [
        ['A', 'Mari mari lamgen. Kümey tami akun.', 'Hola lamgen. Qué bueno que llegaste.'],
        ['B', 'Mari mari papay.', 'Hola, papay.'],
        ['A', 'Konpage. Anüpage.', 'Entra. Pasa a sentarte.'],
        ['B', 'Mañumeyu.', 'Te agradezco.'],
        ['A', 'Matetuayu.', 'Tomemos mate.']
      ]
    },
    dupla: 'Una persona toca la puerta y la otra la recibe: Kümey tami akun, Konpage, Anüpage. La visita agradece con Mañumeyu. Después cambien.',
    mision: 'Recibe a alguien en tu casa con Kümey tami akun y Anüpage.'
  },
  {
    id: 'g4-nutxam', donde: 'Guía 4 · Witxan · III y IV. La familia y el nütxam', href: 'guia-witxan.html#pu-che',
    titulo: 'Preguntar por la familia y pedir una opinión',
    items: [
      ['chumley-tami-pu-che', '¿Chumley tami pu che?', '¿Cómo está tu gente?'],
      ['chem-piley-tami-rakizuam', '¿Chem piley tami rakizuam?', '¿Qué dice tu pensamiento? ¿Qué opinas?'],
      ['chem-piley-tami-piwke', '¿Chem piley tami piwke?', '¿Qué dice tu corazón?'],
      ['nutxam', 'nütxam', 'conversación, relato'],
      ['mizawun', 'mizawün', 'compartir, muchas veces alimentos']
    ],
    armar: [
      { t: 'palabras', mz: '¿Chem piley tami rakizuam?', es: '¿Qué opinas?' },
      { t: 'palabras', mz: '¿Chumley tami pu che?', es: '¿Cómo está tu gente?' }
    ],
    dupla: 'Tomen un mate o un vaso de agua. Una persona pregunta ¿Chumley tami pu che? y ¿Chem piley tami rakizuam? La otra responde. Cambien.',
    mision: 'En una visita, pregunta ¿Chumley tami pu che? y ¿Chem piley tami rakizuam? Anota cómo te responden.'
  },
  {
    id: 'g4-preguntas', donde: 'Repaso de Básico 1 · III. Preguntas', href: 'repaso.html#preguntas',
    titulo: 'Ramtun: iney, chem, chew, chum, chumten y chumgelu',
    items: [
      ['iney', 'iney', 'quién'], ['chem', 'chem', 'qué'], ['chew', 'chew', 'dónde'], ['chum', 'chum', 'cómo'],
      ['chumten', 'chumten', 'cuánto'], ['chumgelu', 'chumgelu', 'por qué'],
      ['chem-nieymi', '¿Chem nieymi?', '¿Qué tienes?'],
      ['chew-muley-tami-ruka', '¿Chew müley tami ruka?', '¿Dónde está tu casa?']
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
    },
    dupla: 'Una persona pregunta con iney, chew o chumten, y la otra responde con sus propios datos. Tres preguntas y cambian.',
    mision: 'Pregúntale a alguien ¿chumley tami ñuke? y ¿chumten txipantu nieymi? Fíjate cómo responde y anótalo para el próximo kimeltun.'
  },
  {
    id: 'g4-negacion', donde: 'Repaso de Básico 1 · V. Negación -la-', href: 'repaso.html#negacion',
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
    ],
    dupla: 'Una persona dice una forma (nien, pigen, kümelkalen) y la otra la niega con -la-. Cinco formas y cambian.',
    mision: 'Preséntate con tu tarjeta ante alguien de tu familia o comunidad. Fíjate si usa otra forma de estar que no esté en la guía.'
  }
];
