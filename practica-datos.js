/* Kimeltun mapuzugun · Banco de PRÁCTICA
   Todo lo que está aquí está escrito y explicado en las guías 1 a 4: no hay ninguna forma nueva.
   Antes de usar un elemento, practica.js lo compara con datos/*.json (Diccionario maestro):
   solo entra si cada palabra está en el banco de datos, o si es la forma regular de un verbo
   validado y sin dudas abiertas. Lo que no pasa queda fuera de la práctica y aparece en guion.html.

   Cada elemento: [id, mapuzugun, español]. El id es también el nombre del audio: audios/<id>.mp3
   ___ marca un espacio que cada persona completa con su nombre, su edad o su lugar.
   Fichas: partes separadas por «|». Sin marca = raíz; :e estado; :n negación; :0 iñche, :1 eymi, :2 fey. */
window.PRACTICA_BANCO = [
  {
    id: 'g1-chalin', donde: 'Guía 1 · II. Chalin', href: 'guia-1.html#chalin',
    titulo: 'Chalin: el saludo cambia según la persona',
    pide: '¿A quién se saluda así?',
    items: [
      ['mari-mari-kom-pu-che', 'Mari mari kom pu che', 'A todo el grupo: hola a todas las personas'],
      ['mari-mari-lamgen', 'Mari mari lamgen', 'Entre mujeres, o entre mujer y hombre'],
      ['mari-mari-peni', 'Mari mari peñi', 'Entre hombres'],
      ['mari-mari-nana', 'Mari mari ñaña', 'Hacia una mujer cercana'],
      ['mari-mari-chacha', 'Mari mari chacha', 'Hacia un hombre cercano'],
      ['mari-mari-papay', 'Mari mari papay', 'Hacia una mujer mayor'],
      ['mari-mari-chachay', 'Mari mari chachay', 'Hacia un hombre mayor']
    ],
    armar: [
      { t: 'palabras', mz: 'Mari mari kom pu che', es: 'Hola a todas las personas' }
    ],
    dupla: 'Una persona dice a quién saluda (al grupo, a una mujer mayor, a un hombre cercano) y la otra responde con el saludo. Después cambien.',
    mision: 'Saluda con mari mari a una persona esta semana: tu dupla del taller, alguien de tu casa o una amistad. Si no sabe mapuzugun, enséñale a responder. Elige el saludo según quién es (peñi, lamgen, ñaña…).'
  },
  {
    id: 'g1-mensajes', donde: 'Guía 1 · III. Un chalin por mensajes', href: 'guia-1.html#mensajes',
    titulo: '¿Chumleymi? Preguntar y responder cómo estás',
    items: [
      ['chumleymi', '¿Chumleymi?', '¿Cómo estás?'],
      ['kumelkalen', 'Kümelkalen', 'Estoy bien'],
      ['eymi-kay', '¿Eymi kay?', '¿Y tú?'],
      ['inche-ka-kumelkalen', 'Iñche ka kümelkalen', 'Yo también estoy bien'],
      ['feley', 'Feley', 'De acuerdo, así es'],
      ['pewkayal', 'Pewkayal', 'Hasta luego']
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
    mision: 'Saluda con mari mari y pregunta ¿chumleymi? a tu dupla, a tu kimelfe o a alguien a quien le enseñes la respuesta. Si hoy no tienes con quién, grábate diciendo la pregunta y la respuesta, y escúchate mañana.'
  },
  {
    id: 'g1-estar', donde: 'Guía 1 · IV. Algunas formas de estar', href: 'guia-1.html#estar',
    titulo: 'Formas de estar: -le, -küle y la negación -la',
    items: [
      ['txemolen', 'txemolen', 'estoy bien de salud'],
      ['urkulen', 'ürkülen', 'tengo cansancio'],
      ['kutxankulen', 'kutxankülen', 'estoy con enfermedad'],
      ['manumkulen', 'mañumkülen', 'estoy con gratitud'],
      ['kumelkalelan', 'kümelkalelan', 'no estoy bien'],
      ['txemolelan', 'txemolelan', 'no estoy bien de salud'],
      ['urkulelan', 'ürkülelan', 'no tengo cansancio'],
      ['fachantu-kumelkalen', 'Fachantü kümelkalen', 'Hoy estoy bien']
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
    mision: 'Pregúntale ¿chumleymi? a tu dupla o a tu kimelfe y anota la forma de estar que te responde. Si conoces a alguien que habla mapuzugun y quieres, pregúntale también: puede usar formas que no están en la guía.'
  },
  {
    id: 'g1-ramtun', donde: 'Guía 1 · V. Preguntas para usar en clase', href: 'guia-1.html#ramtun',
    titulo: 'Preguntar también es hablar mapuzugun',
    items: [
      ['inche-nien-kine-ramtun', 'Iñche nien kiñe ramtun', 'Tengo una pregunta'],
      ['chumgechi-am', '¿Chumgechi am?', '¿Cómo?'],
      ['kelluafen', '¿Kelluafen?', '¿Me puedes ayudar?'],
      ['manum', 'Mañum', 'Gracias'],
      ['fachantu', 'fachantü', 'hoy'],
      ['kom-pu-che', 'kom pu che', 'toda la gente'],
      ['rume-manumeyu', 'rume mañumeyu', 'te agradezco mucho'],
      ['azumfin', 'azümfin', 'lo entendí'],
      ['azumlafin', 'azümlafin', 'no lo entendí'],
      ['kume-akukonpaymi', 'küme akukonpaymi', 'bienvenido']
    ],
    armar: [
      { t: 'palabras', mz: 'Iñche nien kiñe ramtun', es: 'Tengo una pregunta' }
    ],
    dupla: 'Una persona hace de kimelfe. La otra pide ayuda con ¿kelluafen? y avisa que tiene una pregunta. Cierren con mañum.',
    mision: 'En tu próximo kimeltun, usa una de estas frases en voz alta: Iñche nien kiñe ramtun, ¿Kelluafen? o Mañum.'
  },
  {
    id: 'g1-presentacion', donde: 'Guía 1 · VI. Presentación personal', href: 'guia-1.html#presentacion',
    titulo: 'Presentarse: nombre, edad, tuwün y dónde vives',
    items: [
      ['iney-pigeymi', '¿Iney pigeymi?', '¿Cómo te llamas?'],
      ['inche-pigen', 'Iñche ___ pigen', 'Me llamo ___'],
      ['chumten-txipantu-nieymi', '¿Chumten txipantu nieymi?', '¿Cuántos años tienes?'],
      ['txipantu-nien', '___ txipantu nien', 'Tengo ___ años'],
      ['chew-tuwimi', '¿Chew tuwimi?', '¿De dónde eres?'],
      ['tani-tuwun-mew', 'Tañi tuwün ___ mew', 'Mi origen es ___'],
      ['chew-muleymi', '¿Chew müleymi?', '¿Dónde estás?'],
      ['mulen-mew', 'Mülen ___ mew', 'Estoy en ___'],
      ['fey-mutem-manum', 'Fey mütem. Mañum.', 'Eso no más. Gracias.']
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
        ['B', 'Tañi tuwün ___ mew.', 'Mi origen es ___.'],
        ['A', '¿Chew müleymi?', '¿Dónde estás?'],
        ['B', 'Mülen ___ mew.', 'Estoy en ___.']
      ]
    },
    dupla: 'Una persona hace las cuatro preguntas y la otra responde con sus propios datos. Después cambien.',
    mision: 'Preséntate en voz alta: nombre, edad y dónde vives hoy. Hazlo ante tu dupla, alguien de tu casa o grabándote. El tuwün es opcional: dilo si lo conoces y quieres compartirlo.'
  },
  {
    id: 'g1-rakin', donde: 'Guía 1 · VII. Rakin', href: 'guia-1.html#rakin',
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
    mision: 'Cuenta en voz alta del 1 al 10 delante de alguien, o grábate y escúchate. Si quieres, enséñale los números a esa persona y pregúntale ¿chumten txipantu nieymi?'
  },
  {
    id: 'g2-personas', donde: 'Guía 2 · I a III. Iñche, eymi, fey', href: 'guia-2.html#personas',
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
    ],
    dupla: 'Una persona dice un verbo terminado en -n, -ymi o -y, y la otra responde quién hizo la acción: iñche, eymi o fey.',
    mision: 'Pregúntale a tu dupla ¿iney pigey tami ñuke? y ¿chumley tami ñuke?, y responde tú también. Puedes hablar de tu ñuke, de tu chaw o de otra persona de la guía (chuchu, lamgen…).'
  },
  {
    id: 'g2-verbos', donde: 'Guía 2 · IV. Los verbos del Kimeltun 3', href: 'guia-2.html#verbos',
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
    ],
    dupla: 'Una persona dice un verbo con iñche (küpan) y la otra lo pasa a eymi (küpaymi) y a fey (küpay). Cinco verbos y cambian.',
    mision: 'Cuéntale a alguien tres cosas de tu semana con estos verbos, una con iñche, una con eymi y una con fey. También vale grabarlas y escucharlas.'
  },
  {
    id: 'g3-posesivos', donde: 'Guía 3 · Tañi, tami, ñi', href: 'guia-3.html#posesivos',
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
    ],
    dupla: 'Una persona muestra algo suyo y dice tañi ___. La otra lo señala y responde tami ___. Después hablen de alguien que no está: ñi ___.',
    mision: 'Pregúntale a tu dupla ¿iney pigey tami ñuke? y fíjate si responde con tañi o ñi, y tami o mi. Si no tienes dupla, escribe las dos respuestas tú y léelas en voz alta.'
  },
  {
    id: 'g4-preguntas', donde: 'Guía 4 · III y IV. Preguntas', href: 'guia-4.html#preguntas',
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
    },
    dupla: 'Una persona pregunta con iney, chew o chumten, y la otra responde con sus propios datos. Tres preguntas y cambian.',
    mision: 'Pregúntale ¿chumley tami ñuke? y ¿chumten txipantu nieymi? a tu dupla, a tu kimelfe o a alguien a quien le enseñes a responder. Anota lo que te dice para el próximo kimeltun.'
  },
  {
    id: 'g4-negacion', donde: 'Guía 4 · V. Negación -la-', href: 'guia-4.html#negacion',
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
    mision: 'Preséntate con tu tarjeta ante una persona (tu dupla, alguien de tu casa, una amistad) o grábate y escúchate. Si esa persona sabe mapuzugun, fíjate si usa otras formas de estar.'
  }
];
