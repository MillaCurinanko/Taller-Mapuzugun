"""Arma datos/basico1.json: el apoyo web de las guías imprimibles de Básico 1.

Las guías imprimibles mandan (guias/basico-1/*.pdf). Aquí va lo que la web necesita para
apoyarlas: las frases y palabras de cada guía con su significado (el de la guía, que dice lo
que la frase quiere decir y no cada palabra), las fichas para armar, el test de alternativas
y el vocabulario base. El audio de cada frase se busca en audios/frases.json (voz real).

◇ = forma armada por regla, sin fuente escrita en el banco: va en el diccionario con aviso
«verificar con hablante» y nunca en los ejercicios.

Uso: python3 scripts/arma_basico1.py
"""
import json, re, unicodedata, os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
F = json.load(open(RAIZ + 'audios/frases.json', encoding='utf-8'))['frases']
norm = lambda t: re.sub(r'\s+', ' ', re.sub(r'[^a-zñü ]', ' ', unicodedata.normalize('NFC', t.lower()))).strip()
AUDIO = {}
for f in F:
    if f.get('voz') == 'personaje': continue
    AUDIO.setdefault(norm(f['mz']), f['archivo'])
hay = set(os.listdir(RAIZ + 'audios'))

# Sinónimos: no salen como alternativa uno del otro
SIN = {'gracias': ['mañum', 'mañumün', 'mañumkülen', 'chaltu may'],
       'despedida': ['pewkayal', 'pewkayael', 'pewkallael', 'pewayu'],
       'como-estas': ['chumleymi', 'chumleymi am', 'chumlefuymi am'],
       'estoy-bien': ['kümelkalen', 'iñche kümelkalen', 'iñche ka kümelkalen', 'txemolen'],
       'no-bien': ['kümelkalelan', 'iñche newe kümelkalelan'],
       'donde-vive': ['chew müleymi', 'chew mületuymi'],
       'mi-nombre': ['iñche sayen pigen', 'pigen'], 'fin': ['fey mütem mañum', 'fey müten']}
GSIN = {norm(w): g for g, ws in SIN.items() for w in ws}

def it(mz, es, parte, d=False, nota=None):
    x = {'mz': mz, 'es': es, 'p': parte}
    a = AUDIO.get(norm(mz))
    if a and a in hay: x['a'] = a
    if d: x['d'] = 1
    if nota: x['nota'] = nota
    if GSIN.get(norm(mz)): x['g'] = GSIN[norm(mz)]
    return x

# ---------------- Guía 1 · Chalin ----------------
G1_PARTES = [('I', 'Cómo suena el mapuzugun', 'Sesión 1'), ('II', 'Mari mari: a quién saludo', 'Sesión 2'),
             ('III', '¿Chumleymi?', 'Sesión 3'), ('IV', '¿Eymi kay? Iñche ka', 'Sesión 3'), ('V', 'Decir que no', 'Sesión 4'),
             ('VI', 'Agradecer y despedirse', 'Sesión 4'), ('VII', 'Cómo se arma la palabra', 'Sesiones 3 y 4'),
             ('VIII', 'Awkantun en dupla y chaliwün', 'Sesión 4')]
G1 = [
 it('ülkantun', 'cantar', 'I'), it('kümelkalen', 'estoy bien', 'I'), it('lamgen', 'hermana, hermano (según quien habla)', 'I'),
 it('pigen', 'me llamo', 'I'), it('txemolen', 'estoy bien de salud', 'I'), it('txipantu', 'año', 'I'), it('zugun', 'hablar', 'I'),
 it('mapuzugun', 'la lengua mapuche', 'I'),
 it('¿Chumgechi pigey tüfa mapuzugun mew?', '¿Cómo se dice esto en mapuzugun?', 'I'), it('¿Kelluafen?', '¿Me ayudas?', 'I'),
 it('Mari mari kom pu che.', 'Hola a todas las personas del grupo', 'II'), it('Mari mari peñi.', 'Hola, entre hombres', 'II'),
 it('Mari mari lamgen.', 'Hola, entre mujeres o entre mujer y hombre', 'II'), it('Mari mari ñaña.', 'Hola, a una mujer, con cariño', 'II'),
 it('Mari mari chacha.', 'Hola, a un hombre, con cariño', 'II'), it('Mari mari papay.', 'Hola, a una mujer mayor, con respeto', 'II'),
 it('Mari mari chachay.', 'Hola, a un hombre mayor', 'II'),
 it('¿Chumleymi?', '¿Cómo estás?', 'III'), it('¿Chumleymi am?', '¿Cómo estás? (am refuerza la pregunta)', 'III'),
 it('¿Kümelkaleymi?', '¿Estás bien?', 'III'), it('¿Txemoleymi?', '¿Estás bien de salud?', 'III'),
 it('Kümelkalen.', 'Estoy bien', 'III'), it('Txemolen.', 'Estoy bien de salud', 'III'), it('Ürkülen.', 'Estoy con cansancio', 'III', d=True),
 it('Kutxankülen.', 'Estoy con enfermedad', 'III'), it('Mañumkülen.', 'Estoy con gratitud', 'III'),
 it('¿Chumlefuymi am?', '¿Cómo has estado?', 'III', nota='Para oír, no para memorizar todavía'),
 it('Kümelkalefun, welu…', 'Estuve bien, pero…', 'III', nota='Para oír, no para memorizar todavía'),
 it('¿Eymi kay?', '¿Y tú?', 'IV'), it('Iñche ka kümelkalen.', 'Yo también estoy bien', 'IV'), it('Iñche kümelkalen.', 'Yo estoy bien', 'IV'),
 it('Mari mari lamgen. ¿Chumleymi?', 'Hola, lamgen. ¿Cómo estás?', 'IV'), it('Kümelkalen. ¿Eymi kay?', 'Estoy bien. ¿Y tú?', 'IV'),
 it('Feley. Pewkayal, lamgen.', 'De acuerdo. Hasta luego, lamgen.', 'IV'), it('Mari mari chachay. ¿Chumleymi?', 'Hola, chachay. ¿Cómo estás?', 'IV'),
 it('Kutxankülen. ¿Eymi kay?', 'Estoy con enfermedad. ¿Y tú?', 'IV'), it('Feley. Pewayu, peñi.', 'De acuerdo. Nos vemos, peñi.', 'IV'),
 it('Kümelkalelan.', 'No estoy bien', 'V'), it('Txemolelan.', 'No estoy bien de salud', 'V', d=True),
 it('Ürkülelan.', 'No estoy con cansancio', 'V', d=True), it('Kutxankülelan.', 'No estoy con enfermedad', 'V', d=True),
 it('Iñche newe kümelkalelan.', 'Estoy relativamente bien (no tan bien)', 'V'),
 it('Iñche newe kümelkalelan ñi fentxen küzawkülen.', 'Estoy relativamente bien porque quedé con mucho trabajo', 'V', nota='Para oír y copiar entera'),
 it('Mañum.', 'Gracias', 'VI'), it('Mañumün.', 'Agradecí (más formal)', 'VI'), it('Mañumkülen.', 'Estoy con gratitud (la forma más correcta)', 'VI'),
 it('Chaltu may.', 'Gracias, dicho de otra manera', 'VI'), it('Feley.', 'De acuerdo, está bien, así es', 'VI'),
 it('Pewkayal.', 'Hasta luego, nos veremos', 'VI'), it('Pewkayael.', 'Hasta luego (otra forma de pewkayal)', 'VI'),
 it('Pewkallael.', 'Hasta luego (otra forma de pewkayal)', 'VI'), it('Pewayu.', 'Nos vemos (entre dos personas)', 'VI'),
 it('Feley, pewkayal. Mañum.', 'De acuerdo, hasta luego. Gracias.', 'VI'), it('Kuyfi ñi penofiel.', 'Tiempo sin verle', 'VI'),
 it('Kümelkaleymi.', 'Estás bien', 'VII'), it('Kümelkalelaymi.', 'No estás bien', 'VII', d=True),
 it('Kümelkaley.', 'Está bien', 'VII', d=True), it('Kümelkalelay.', 'No está bien', 'VII', d=True),
 it('Kutxanküleymi.', 'Estás con enfermedad', 'VII'), it('Kutxanküley.', 'Está con enfermedad', 'VII'),
]
# Fichas: raíz, estado (:e), negación (:n), persona (:0 iñche, :1 eymi, :2 fey). Solo formas sin ◇.
G1_ARMAR = [
 {'es': 'Estoy bien', 'f': 'kümelka|le:e|n:0'}, {'es': 'No estoy bien', 'f': 'kümelka|le:e|la:n|n:0'},
 {'es': '¿Estás bien?', 'f': 'kümelka|le:e|ymi:1'}, {'es': 'Estoy bien de salud', 'f': 'txemo|le:e|n:0'},
 {'es': 'Estoy con enfermedad', 'f': 'kutxan|küle:e|n:0'}, {'es': 'Estoy con gratitud', 'f': 'mañum|küle:e|n:0'},
 {'es': '¿Estás con enfermedad?', 'f': 'kutxan|küle:e|ymi:1'}, {'es': '(Fey) está con enfermedad', 'f': 'kutxan|küle:e|y:2'},
 {'es': 'Hola a todas las personas del grupo', 'orden': 'Mari mari kom pu che'},
 {'es': 'Yo también estoy bien', 'orden': 'Iñche ka kümelkalen'},
 {'es': 'De acuerdo, hasta luego. Gracias.', 'orden': 'Feley, pewkayal. Mañum.'},
 {'es': '¿Cómo se dice esto en mapuzugun?', 'orden': '¿Chumgechi pigey tüfa mapuzugun mew?'},
]
G1_TEST = [
 {'p': '¿A quién saludas con «Mari mari papay»?', 'o': ['A una mujer mayor, con respeto', 'A todo el grupo', 'Entre hombres', 'A un hombre, con cariño'], 'x': 'Papay es el trato de respeto a una mujer mayor (parte II).'},
 {'p': 'Un hombre saluda a otro hombre. ¿Qué dice?', 'o': ['Mari mari peñi', 'Mari mari ñaña', 'Mari mari papay'], 'x': 'Peñi es el trato entre hombres. Lamgen va entre mujeres, o entre una mujer y un hombre.'},
 {'p': 'Una mujer saluda a un hombre. ¿Qué dice?', 'o': ['Mari mari lamgen', 'Mari mari peñi', 'Mari mari papay'], 'x': 'Lamgen va entre mujeres, o entre una mujer y un hombre.'},
 {'p': '¿Qué es «mari»?', 'o': ['Diez', 'Hola', 'Bien'], 'x': 'Mari es diez: al decir mari mari nos damos las dos manos, diez y diez.'},
 {'p': 'Te dicen «Kutxankülen. ¿Eymi kay?» y tú estás bien. ¿Qué respondes?', 'o': ['Iñche kümelkalen.', 'Iñche ka kümelkalen.', 'Kutxankülen.'], 'x': 'Sin ka: iñche ka va solo cuando estás igual que la persona que habló antes (regla validada por hablantes).'},
 {'p': 'Te dicen «Kümelkalen» y tú también estás bien. ¿Qué respondes?', 'o': ['Iñche ka kümelkalen.', 'Iñche kümelkalen.', 'Kümelkalelan.'], 'x': 'Estás igual que la otra persona, así que va ka: «yo también».'},
 {'p': '¿Qué dice la -n final de kümelkalen?', 'o': ['Que quien está así es iñche', 'Que quien está así es eymi', 'Que es una pregunta'], 'x': 'La persona va al final: -n es iñche ●, -ymi es eymi ■, -y es fey ▲.'},
 {'p': '¿Qué agrega -la- en kümelkalelan?', 'o': ['Dice que no', 'Dice que es eymi', 'Dice que es una pregunta'], 'x': '-la- niega lo que dice la palabra: kümelkalelan es «no estoy bien».'},
 {'p': '¿Dónde va -la-?', 'o': ['Justo antes de la persona: kümelka·le·la·n', 'Al principio de la palabra', 'Después de la persona'], 'x': 'Raíz, estado, negación y persona, siempre en ese orden.'},
 {'p': '¿Por qué kutxankülen lleva -küle- y no -le-?', 'o': ['Porque la raíz termina en consonante', 'Porque dice que no', 'Porque es eymi'], 'x': 'Si la raíz termina en vocal lleva -le- (txemo·le·n); si termina en consonante, -küle- (kutxan·küle·n).'},
 {'p': '¿Qué significa «Pewayu»?', 'o': ['Nos vemos (entre dos personas)', 'Gracias', '¿Y tú?'], 'x': 'Pewayu es «nos vemos» entre dos personas. Pewkayal es «hasta luego».'},
 {'p': '¿Cuál de estas se usa para agradecer?', 'o': ['Mañum', 'Feley', 'Pewkayal'], 'x': 'Mañum es «gracias». Feley es «de acuerdo» y pewkayal, «hasta luego».'},
]

# ---------------- Guía 2 · Iney am ta iñche ----------------
G2_PARTES = [('I', '¿Iney pigeymi?', 'Sesión 5'), ('II', 'Kiñe a mari', 'Sesión 5'), ('III', '¿Chumten txipantu nieymi?', 'Sesión 6'),
             ('IV', 'Tuwün: de dónde viene mi gente', 'Sesión 6'), ('V', 'Dónde vivo hoy', 'Sesión 7'), ('VI', 'Mis mayores', 'Sesión 7'),
             ('VII', 'Tañi, tami y la persona del verbo', 'Sesiones 6 y 7'), ('VIII', 'Awkantun en dupla e hito 2', 'Sesión 8')]
NUMS = [('kiñe', '1'), ('epu', '2'), ('küla', '3'), ('meli', '4'), ('kechu', '5'), ('kayu', '6'), ('reqle', '7'), ('pura', '8'), ('aylla', '9'), ('mari', '10')]
G2 = [
 it('¿Iney pigeymi?', '¿Cómo te llamas?', 'I'), it('Iñche Sayen pigen.', 'Me llamo Sayen', 'I'),
 it('Mari mari kom pu che. Iñche ta Sayen pigen.', 'Hola a todo el grupo. Me llamo Sayen.', 'I'),
 it('Fey Sayen pigey. Iñche ta Txewa pigen.', 'Ella se llama Sayen. Yo me llamo Txewa.', 'I'),
 it('¿Iney pigey?', '¿Cómo se llama?', 'I'), it('pigen', 'me llamo', 'I'), it('pigeymi', 'te llamas', 'I'), it('pigey', 'se llama', 'I'),
 it('iney', 'quién', 'I'), it('üy', 'nombre', 'I'),
] + [it(m, e, 'II') for m, e in NUMS] + [
 it('Kiñe, epu, küla, meli, kechu… ¡Kechu!', 'Uno, dos, tres, cuatro, cinco… ¡Cinco!', 'II'),
 it('mari epu', '12', 'III'), it('mari meli', '14', 'III'), it('mari reqle', '17', 'III'), it('epu mari', '20', 'III'),
 it('epu mari meli', '24', 'III'), it('küla mari', '30', 'III', d=True), it('pataka', 'cien', 'III'),
 it('¿Chumten txipantu nieymi?', '¿Cuántos años tienes?', 'III'), it('chumten', 'cuánto', 'III'), it('txipantu', 'año', 'III'),
 it('Iñche epu mari meli txipantu nien.', 'Tengo 24 años', 'III'), it('Nien epu mari meli txipantu.', 'Tengo 24 años (también se oye así)', 'III'),
 it('Iñche epu mari küla txipantu nien.', 'Tengo 23 años', 'III', d=True),
 it('nien', 'tengo', 'III'), it('nieymi', 'tienes', 'III'), it('niey', 'tiene', 'III'),
 it('¿Chew tuwimi?', '¿De dónde vienes?', 'IV'), it('Tañi tuwün Eltume mapu mew.', 'Mi tuwün es Eltume', 'IV'),
 it('Tañi tuwün Santiago waria mew. ¿Eymi kay?', 'Mi tuwün es la ciudad de Santiago. ¿Y tú?', 'IV'),
 it('Kimlan.', 'No sé (es una respuesta válida)', 'IV'), it('chew', 'dónde', 'IV'), it('mapu', 'tierra, territorio', 'IV'),
 it('waria', 'ciudad, pueblo', 'IV'), it('püle', 'por, hacia', 'IV'), it('faw', 'aquí', 'IV'),
 it('Faw püle.', 'Por acá (para que alguien pase)', 'IV'), it('Allew püle.', 'Por allá', 'IV'),
 it('¿Chew mületuymi?', '¿Dónde vives?', 'V'), it('¿Chew müleymi?', '¿Dónde estás?', 'V'),
 it('¿Chew müley tami ruka?', '¿Dónde queda tu casa?', 'V'), it('Mülen Santiago waria mew.', 'Vivo en Santiago', 'V'),
 it('Iñche mülen Santiago waria mew.', 'Yo vivo en Santiago', 'V'), it('Iñche mülen waria mew.', 'Vivo en la ciudad', 'V'),
 it('Tañi ruka müley Santiago waria mew.', 'Mi casa queda en Santiago', 'V', d=True),
 it('Tañi tuwün Eltume mapu mew, welu fachantü mülen Santiago waria mew.', 'Mi tuwün es Eltume, pero hoy vivo en Santiago', 'V', d=True),
 it('fachantü', 'hoy', 'V'), it('welu', 'pero', 'V'),
 it('ñuke', 'madre', 'VI'), it('chaw', 'padre', 'VI'), it('¿Iney pigey tami ñuke?', '¿Cómo se llama tu madre?', 'VI'),
 it('Tañi ñuke Ayelen pigey, fey tañi tuwün Lilpülli mapu mew, fey mülerkey tañi küpan.', 'Mi madre se llama Ayelen, su tuwün es Lilpülli, ahí está mi linaje.', 'VI'),
 it('Fey müten.', 'Eso es todo', 'VI'), it('Fey mütem. Mañum.', 'Eso es todo. Gracias.', 'VI'),
 it('tañi ruka', 'mi casa', 'VII'), it('tami ruka', 'tu casa', 'VII'), it('ñi ruka', 'su casa', 'VII'),
 it('tañi küzaw', 'mi trabajo', 'VII'), it('chillka', 'libro, carta, papel escrito', 'VII'), it('mate', 'mate', 'VII'),
 it('iñche', 'yo ●', 'VII'), it('eymi', 'tú ■', 'VII'), it('fey', 'esa persona (él, ella) ▲', 'VII'),
]
G2_ARMAR = [
 {'es': 'Me llamo…', 'f': 'pige|n:0'}, {'es': '¿Cómo te llamas? (…te llamas)', 'f': 'pige|ymi:1'}, {'es': 'Se llama…', 'f': 'pige|y:2'},
 {'es': 'Tengo (años)', 'f': 'nie|n:0'}, {'es': '¿Cuántos (años) tienes?', 'f': 'nie|ymi:1'}, {'es': 'Tiene (años)', 'f': 'nie|y:2'},
 {'es': 'Vivo en…', 'f': 'müle|n:0'}, {'es': '¿Dónde queda tu casa? (…queda)', 'f': 'müle|y:2'},
 {'es': 'Mi tuwün es Eltume', 'orden': 'Tañi tuwün Eltume mapu mew'},
 {'es': 'Vivo en Santiago', 'orden': 'Mülen Santiago waria mew'},
 {'es': 'Tengo 24 años', 'orden': 'Iñche epu mari meli txipantu nien'},
 {'es': '¿Dónde queda tu casa?', 'orden': '¿Chew müley tami ruka?'},
 {'es': '¿Cuántos años tienes?', 'orden': '¿Chumten txipantu nieymi?'},
]
G2_TEST = [
 {'p': '¿Cómo preguntas el nombre a otra persona?', 'o': ['¿Iney pigeymi?', '¿Chew tuwimi?', '¿Chumten txipantu nieymi?'], 'x': 'Iney es «quién» y pigeymi, «te dicen»: en español decimos «¿cómo te llamas?».'},
 {'p': 'Presentas a Txewa, que está a tu lado. ¿Qué dices?', 'o': ['Fey Txewa pigey.', 'Iñche Txewa pigen.', 'Txewa pigeymi.'], 'x': 'Para presentar a quien está al lado: Fey ___ pigey. La -y es de fey ▲.'},
 {'p': '¿Cuánto es «epu mari meli»?', 'o': ['24', '42', '12'], 'x': 'Lo que va antes de mari multiplica (epu mari = 20) y lo que va después suma (+ meli = 24).'},
 {'p': '¿Cómo se dice 12?', 'o': ['mari epu', 'epu mari', 'epu meli'], 'x': 'Mari epu = 10 + 2. Epu mari = 2 × 10 = 20.'},
 {'p': '¿Qué es el tuwün?', 'o': ['El lugar de donde viene tu gente o donde naciste', 'El lugar donde vives hoy', 'Tu edad'], 'x': 'El tuwün puede ser distinto del lugar donde vives hoy, y puede ser una waria.'},
 {'p': 'Alguien no sabe su tuwün. ¿Qué puede decir?', 'o': ['Kimlan.', 'Kümelkalen.', 'Feley.'], 'x': 'Kimlan es «no sé», y es una respuesta válida. También se puede usar el tuwün de un personaje.'},
 {'p': '¿Dónde va el lugar con mew en la frase?', 'o': ['Al final', 'Al principio', 'Antes del verbo'], 'x': 'El tiempo abre la frase y el lugar con mew va al final: fachantü · mülen · Santiago waria mew.'},
 {'p': 'Txewa le pregunta a Kuche: «¿Chew müley ___ ruka?»', 'o': ['tami', 'tañi', 'fey'], 'x': 'Tami es «tu»: la casa de la persona a quien le hablas.'},
 {'p': 'Txewa habla de su madre: «___ ñuke Ayelen pigey.»', 'o': ['Tañi', 'Tami', 'Iney'], 'x': 'Tañi es «mi»: lo propio de quien habla.'},
 {'p': '¿Qué terminación lleva eymi en pige-?', 'o': ['-ymi: pigeymi', '-n: pigen', '-y: pigey'], 'x': 'Una sola terminación por persona: -n iñche ●, -ymi eymi ■, -y fey ▲.'},
 {'p': '¿Cómo se nombra el küpan?', 'o': ['Presentando a los mayores con su nombre y su tuwün', 'Diciendo «tañi küpan» y el apellido', 'Diciendo la edad'], 'x': 'No se dice «tañi küpan» y un apellido: el küpan se muestra presentando a los mayores.'},
 {'p': '¿Cuándo va welu en la presentación?', 'o': ['Cuando hoy vives en un lugar distinto de tu tuwün', 'Siempre, al final', 'Cuando dices tu nombre'], 'x': 'Welu es «pero»: une dos ideas distintas, como el tuwün y el lugar donde vives hoy.'},
]

# Parte de la guía de cada ficha y de cada pregunta del test, en el mismo orden (para la ruta por sesión)
for lista, partes in ((G1_ARMAR, ['III', 'V', 'III', 'III', 'III', 'III', 'VII', 'VII', 'II', 'IV', 'VI', 'I']),
                      (G1_TEST, ['II', 'II', 'II', 'II', 'IV', 'IV', 'VII', 'V', 'V', 'VII', 'VI', 'VI']),
                      (G2_ARMAR, ['I', 'I', 'I', 'III', 'III', 'III', 'V', 'V', 'IV', 'V', 'III', 'V', 'III']),
                      (G2_TEST, ['I', 'I', 'III', 'III', 'IV', 'IV', 'V', 'VII', 'VI', 'VII', 'VI', 'V'])):
    assert len(lista) == len(partes), (len(lista), len(partes))
    for x, p in zip(lista, partes): x['pt'] = p

# Pistas de escucha: las mismas actividades y el mismo orden que la guía imprimible
def pista(mz, r):
    x = {'r': r}
    a = AUDIO.get(norm(mz))
    if a and a in hay: x['a'] = a
    return x
G1_PISTAS = [
 {'p': 'I', 't': 'Escucha y marca', 'd': 'Vas a oír ocho palabras. Marca qué sonido oíste en cada una: ü, g, tx o z.',
  'n': [pista(m, f'{m} · {r}') for m, r in [('kümelkalen', 'ü'), ('lamgen', 'g'), ('txemolen', 'tx'), ('zugun', 'z'), ('ülkantun', 'ü'), ('pigen', 'g'), ('txipantu', 'tx'), ('mapuzugun', 'z')]]},
]
G2_PISTAS = [
 {'p': 'II', 't': 'Escucha y escribe el número', 'd': 'Vas a oír ocho números. Escribe la cifra.',
  'n': [pista(m, f'{m} · {r}') for m, r in [('küla', '3'), ('reqle', '7'), ('meli', '4'), ('aylla', '9'), ('kechu', '5'), ('pura', '8'), ('epu', '2'), ('kayu', '6')]]},
 {'p': 'III', 't': 'Escucha a Kuche y a Fücha y anota', 'd': 'Anota la edad en cifras y el tuwün de cada persona.',
  'n': [pista('Mari mari kom pu che. Iñche ta Kuche pigen. Iñche kayu mari pura txipantu nien. Tañi tuwün Lilpülli mapu mew, welu fachantü mülen Temuko waria mew.', 'Kuche · 68 años · Lilpülli mapu'),
        pista('Mari mari kom pu che. Iñche ta Fücha pigen. Iñche reqle mari meli txipantu nien. Tañi tuwün Kurüko waria mew.', 'Fücha · 74 años · Kurüko waria')]},
]

# ---------------- Vocabulario base (todo grabado; cada palabra dice en qué guía se ve) ----------------
VOC = [
 ('Presentarme', [('üy', 'nombre', 2), ('pigen', 'me llamo', 1), ('pigeymi', 'te llamas', 2), ('pigey', 'se llama', 2), ('txipantu', 'año', 2),
                  ('mapu', 'tierra, territorio', 2), ('waria', 'ciudad, pueblo', 2), ('ruka', 'casa', 2), ('mülen', 'estar, vivir', 2), ('fachantü', 'hoy', 2)]),
 ('Personas y familia', [('che', 'persona, gente', 1), ('kom pu che', 'toda la gente', 1), ('ñuke', 'madre', 2), ('chaw', 'padre', 2),
                  ('lamgen', 'hermana, hermano (según quien habla)', 1), ('peñi', 'hermano (entre hombres)', 1), ('ñaña', 'hermana; trato cariñoso a una mujer', 1),
                  ('papay', 'mujer mayor (trato de respeto)', 1), ('chachay', 'hombre mayor', 1), ('kuze', 'mujer mayor', 0), ('ülcha', 'mujer joven', 0),
                  ('weche', 'joven', 0), ('zomo', 'mujer', 0), ('wentxu', 'hombre', 0), ('wenhüy', 'amigo, amiga', 0), ('kimelfe', 'quien enseña', 0)]),
 ('Cómo estoy', [('kümelkalen', 'estoy bien', 1), ('txemolen', 'estoy bien de salud', 1), ('kutxankülen', 'estoy con enfermedad', 1),
                 ('mañumkülen', 'estoy con gratitud', 1), ('kümelkalelan', 'no estoy bien', 1)]),
 ('Números', [(m, e, 2) for m, e in NUMS] + [('pataka', 'cien', 2)]),
 ('Para preguntar', [('iney', 'quién', 2), ('chem', 'qué', 0), ('chew', 'dónde', 2), ('chumten', 'cuánto', 2), ('chumgelu', 'por qué', 0)]),
 ('Palabras que unen', [('ka', 'y, también, otra vez', 1), ('welu', 'pero', 2), ('feymew', 'entonces, por eso', 0), ('mew', 'en, a, con (lugar y tiempo)', 2),
                        ('püle', 'por, hacia', 2), ('faw', 'aquí', 2), ('müten', 'solo, no más', 2)]),
]
vocab = []
for tema, ws in VOC:
    xs = []
    for m, e, g in ws:
        x = {'mz': m, 'es': e}
        a = AUDIO.get(norm(m))
        if a and a in hay: x['a'] = a
        if g: x['guia'] = g
        xs.append(x)
    vocab.append({'tema': tema, 'items': xs})

def guia(n, titulo, sub, modulo, sesiones, pdf, partes, items, armar, test, web, pistas):
    vis = set(); its = []
    for x in items:
        k = norm(x['mz'])
        if k in vis: continue
        vis.add(k); its.append(x)
    return {'n': n, 'titulo': titulo, 'sub': sub, 'modulo': modulo, 'sesiones': sesiones,
            'pdf': {'color': f'guias/basico-1/{pdf}-color.pdf', 'byn': f'guias/basico-1/{pdf}-byn.pdf'},
            'partes': [{'p': p, 't': t, 's': s} for p, t, s in partes], 'items': its, 'armar': armar, 'test': test, 'web': web, 'pistas': pistas}

out = {
 'nota': 'Hecho con scripts/arma_basico1.py desde las guías imprimibles de Básico 1 y audios/frases.json. Solo voz real. ◇ = armada por regla: verificar con hablante.',
 'guias': [
  guia(1, 'Chalin', 'Saludar según la persona, decir cómo estás, decir que no, agradecer y despedirte.', 'Módulos 1 y 2', 'Sesiones 1 a 4',
       'guia-1-chalin', G1_PARTES, G1, G1_ARMAR, G1_TEST,
       [{'href': 'guia-1.html', 't': 'Explicación web anterior de la Guía 1', 's': 'Grafemario, chat de Rayen y presentación en ocho partes'}], G1_PISTAS),
  guia(2, 'Iney am ta iñche', 'Decir tu nombre, tu edad, tu tuwün, dónde vives y presentar a tus mayores.', 'Módulo 3', 'Sesiones 5 a 8',
       'guia-2-iney-am-ta-inche', G2_PARTES, G2, G2_ARMAR, G2_TEST,
       [{'href': 'guia-2.html', 't': 'Iñche, eymi, fey', 's': 'La persona del verbo, con juegos de conjugación'},
        {'href': 'guia-3.html', 't': 'Tañi, tami, ñi', 's': 'Posesivos, pu y ke, y el orden de la frase'},
        {'href': 'conjugar.html', 't': 'Tabla de conjugación', 's': 'Cada verbo en iñche, eymi y fey, con audio'}], G2_PISTAS),
 ],
 'proximas': [
  {'n': 3, 'titulo': 'Tañi pu che', 'sub': 'Mi gente: la familia, los posesivos y presentar a otras personas.', 'modulo': 'Módulo 4', 'sesiones': 'Sesiones 9 a 12'},
  {'n': 4, 'titulo': 'Witxan: la visita', 'sub': 'Recibir y visitar, ofrecer y despedirse. Cierre con mizawün.', 'modulo': 'Módulo 5', 'sesiones': 'Sesiones 13 a 15'},
 ],
 'vocabulario': vocab,
}
# Material adaptado de las guías «Tañi pu che» y «Witxan» del taller.
# Cada fila del test incluye una explicación y comienza por la alternativa correcta.
def bloque(n, titulo, sub, mod, rango, slug, lista, web):
    items=[]; armar=[]; test=[]; partes=[]
    for parte, ses, nombre, pares, ordenes, preguntas in lista:
        partes.append((parte,nombre,'Sesión '+str(ses)))
        items.extend(it(m,e,parte) for m,e in pares)
        armar.extend({'orden':m,'es':e,'pt':parte} for m,e in ordenes)
        test.extend({'p':p,'o':o,'x':explica,'pt':parte} for p,o,explica in preguntas)
    return guia(n,titulo,sub,mod,rango,slug,partes,items,armar,test,web,[])

familia = [
 ('I',9,'Parentesco y punto de vista',[
  ('ñuke','madre'),('chaw','padre'),('chuchu','abuela materna'),('lhaku','abuelo paterno'),
  ('reñma','familia'),('fotüm','hijo de un hombre'),('ñawe','hija de un hombre'),
  ('tañi ñuke','mi madre'),('tami ñuke','tu madre'),('tañi chaw','mi padre'),('tami chaw','tu padre')],
  [('Tañi ñuke','Mi madre'),('Tami chaw','Tu padre')],
  [('¿Con qué expresión hablas de la madre de tu interlocutor?',['Tami ñuke','Tañi ñuke','Tami chaw'],'Tami señala la relación con la persona que escucha.'),
   ('En la ficha del taller, ¿quién es la madre de tu madre?',['Chuchu','Lhaku','Chaw'],'En este ejemplo, chuchu nombra a la abuela materna.'),
   ('¿Qué expresión corresponde a «mi padre»?',['Tañi chaw','Tami chaw','Tañi ñuke'],'El vínculo con quien habla se indica aquí con tañi.')]),
 ('II',10,'Preguntar por otra persona',[
  ('¿Chumleymi?','¿Cómo estás?'),('¿Chumley tami ñuke?','¿Cómo está tu madre?'),
  ('Kümelkaley tañi ñuke.','Mi madre está bien.'),('¿Chumley tami chaw?','¿Cómo está tu padre?'),
  ('¿Iney pigey tami ñuke?','¿Cómo se llama tu madre?'),('Kümelkalen.','Estoy bien.')],
  [('¿Chumley tami ñuke?','¿Cómo está tu madre?'),('Kümelkaley tañi ñuke.','Mi madre está bien.'),('¿Chumley tami chaw?','¿Cómo está tu padre?')],
  [('¿Cuál pregunta es sobre una tercera persona?',['¿Chumley tami ñuke?','¿Chumleymi?','¿Eymi kay?'],'En chumley, la terminación -y se refiere a la madre.'),
   ('¿Cómo respondes que tu madre está bien?',['Kümelkaley tañi ñuke.','Kümelkalen.','¿Chumley tami ñuke?'],'Tañi ñuke nombra a tu madre. El verbo habla de ella.'),
   ('¿A quién se refiere la pregunta «¿Chumley tami chaw?»?',['Al padre de quien escucha','A la persona que habla','A la madre de quien escucha'],'Aquí chaw es padre y tami se refiere a la persona que escucha.')]),
 ('III',11,'Amistades y vínculos',[
  ('wenhüy','amiga o amigo'),('tañi wenhüy','mi amiga o amigo'),('tami pu wenhüy','tus amistades'),
  ('tañi pu lamgen','mis lamgen'),('tañi lamgen','mi lamgen'),('tami lamgen','tu lamgen'),
  ('tañi poyen','mi pareja, con cariño'),('tañi konpay','mi pareja, con quien convivo')],
  [('Tañi wenhüy','Mi amiga o amigo'),('Tami pu wenhüy','Tus amistades'),('Tañi pu lamgen','Mis lamgen')],
  [('¿Qué señala pu en «tami pu wenhüy»?',['Varias personas','La edad','Una pregunta'],'Pu señala un grupo de personas en esta expresión.'),
   ('¿Cómo dices «mi amiga o amigo»?',['Tañi wenhüy','Tami pu wenhüy','Tami ñuke'],'Tañi expresa el vínculo con quien habla y wenhüy nombra a la amistad.'),
   ('¿Qué fórmula se usó para nombrar a la pareja con quien se convive?',['Tañi konpay','Tañi wenhüy','Tañi ñuke'],'En la guía, tañi konpay expresa ese vínculo de convivencia.')]),
 ('IV',12,'Presentar a alguien',[],[],[])]
visita = [
 ('I',13,'Recibir y agradecer',[
  ('Küme akukonpaymi.','Te doy la bienvenida.'),('Mari mari papay.','Hola, papay.'),('Rume mañumeyu.','Te agradezco mucho.'),
  ('Anüpage.','Pasa a sentarte.'),('Wagkutupage.','Toma asiento acá.'),('Mañum.','Gracias.'),('Rume','mucho'),('mate','mate'),('Feley.','De acuerdo.')],
  [('Küme akukonpaymi.','Te doy la bienvenida.'),('Rume mañumeyu.','Te agradezco mucho.'),('Mari mari papay.','Hola, papay.')],
  [('Tu visita acaba de llegar. ¿Cómo le das la bienvenida?',['Küme akukonpaymi.','Pewkayal.','Rume mañumeyu.'],'Küme akukonpaymi es la bienvenida dirigida a una persona.'),
   ('¿Qué dices para ofrecer asiento?',['Anüpage.','Kümelkalen.','Mañum.'],'Anüpage invita a sentarse. También puedes oír Wagkutupage.'),
   ('¿Qué expresión agradece con énfasis?',['Rume mañumeyu.','Pewayu.','¿Eymi kay?'],'Rume expresa intensidad en este agradecimiento.')]),
 ('II',14,'Conversar y pedir una opinión',[
  ('nütxam','conversación, relato'),('rakizuam','pensamiento'),('piwke','corazón'),('tami rakizuam','tu pensamiento'),
  ('¿Chem piley tami rakizuam?','¿Qué opinas?'),('¿Chem piley tami piwke?','¿Qué dice tu corazón?'),
  ('¿Chumley tami ñuke?','¿Cómo está tu madre?'),('Kümelkaley tañi ñuke.','Mi madre está bien.'),('¿Kelluafen?','¿Me ayudas?')],
  [('¿Chem piley tami rakizuam?','¿Qué opinas?'),('¿Chem piley tami piwke?','¿Qué dice tu corazón?'),('¿Chumley tami ñuke?','¿Cómo está tu madre?')],
  [('¿Qué pregunta invita a compartir una opinión?',['¿Chem piley tami rakizuam?','¿Iney pigeymi?','¿Chew tuwimi?'],'La expresión con rakizuam invita a compartir el pensamiento.'),
   ('¿Cuál pregunta menciona el corazón?',['¿Chem piley tami piwke?','¿Chumley tami ñuke?','¿Chem piley tami rakizuam?'],'Piwke significa corazón.'),
   ('Tu visita pregunta por tu madre. ¿Qué respuesta corresponde?',['Kümelkaley tañi ñuke.','Pewkayal.','Mañum.'],'La respuesta identifica a tu madre y dice cómo está.')]),
 ('III',15,'La visita completa',[],[],[])]
out['guias'].extend([
 bloque(3,'Tañi pu che','Nombrar vínculos, preguntar por otra persona y presentarla.','Módulo 4','Sesiones 9 a 12','guia-3-tani-pu-che',familia,
        [{'href':'guia-3.html#posesivos','t':'Práctica de posesivos','s':'Tañi, tami y ñi en otros ejemplos.'}]),
 bloque(4,'Witxan','Recibir a una visita, conversar, agradecer y despedirte.','Módulo 5','Sesiones 13 a 15','guia-4-witxan',visita,
        [{'href':'guia-4.html','t':'Repaso general','s':'Juegos y tablas de consulta del taller anterior.'}])])
out['proximas']=[]
sesiones=json.load(open(RAIZ+'datos/sesiones.json',encoding='utf-8'))
aceptados=json.load(open(RAIZ+'audios/escenas.json',encoding='utf-8'))
for g in out['guias']:
    g['taller']=[s for s in sesiones if s['g']==g['n']]
    for s in g['taller']:
        for turno in s['escena']:
            # El catálogo por voz solo admite archivos ya revisados; en su defecto usar el modelo.
            ficha=aceptados.get(turno['quien'],{}).get(norm(turno['mz']))
            if ficha:
                assert ficha in hay and ficha.endswith('.mp3'), ficha
                turno.update(a=ficha,propia=True)
            elif AUDIO.get(norm(turno['mz'])) in hay:
                turno['a']=AUDIO[norm(turno['mz'])]
    nuevas=[x for x in g['items'] if x.get('a') and not x.get('d')]
    if g['n']>2:
        out['vocabulario'].append({'tema':g['titulo'],'items':[dict(mz=x['mz'],es=x['es'],a=x['a'],guia=g['n']) for x in nuevas if len(x['mz'].split())<=2]})

json.dump(out, open(RAIZ + 'datos/basico1.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for g in out['guias']:
    con = [x for x in g['items'] if 'a' in x]
    print(f"Guía {g['n']}: {len(g['items'])} frases, {len(con)} con audio, sin audio: {[x['mz'] for x in g['items'] if 'a' not in x and not x.get('d')]}")
print('vocabulario:', sum(len(t['items']) for t in vocab), 'sin audio:', [x['mz'] for t in vocab for x in t['items'] if 'a' not in x])
