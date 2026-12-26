"""Arma audios/escucha.json: los audios grabados con su significado, por tema, para la práctica «Solo escuchar»."""
import json, re, subprocess, os
REPO = '/home/user/taller-mapuzugun/'
G = '/mnt/project-files/audios-guias/'
F = json.load(open(REPO + 'audios/frases.json', encoding='utf-8'))['frases']
porid = {f['id']: f for f in F}
hay = set(os.listdir(REPO + 'audios'))
norm = lambda t: re.sub(r'\s+', ' ', re.sub(r'[^a-zñü ]', ' ', t.lower())).strip()

def lineas(d):
    g = json.load(open(G + d + '/guion.json', encoding='utf-8'))
    return [l for b in g for l in b['lineas']], g

# significados desde la práctica (guías 1 a 4) y desde el banco
banco = json.loads(subprocess.run(['node', '-e', "global.window={};require('" + REPO + "practica-datos.js');"
    "const o=[];for(const u of window.PRACTICA_BANCO){for(const i of u.items)o.push([i[1],i[2]]);if(u.dialogo)for(const l of u.dialogo.lineas)o.push([l[1]||l.mz,l[2]||l.es])}"
    "console.log(JSON.stringify(o))"], capture_output=True, text=True).stdout)
es_de = {}
for mz, es in banco:
    if mz and es and '___' not in mz: es_de.setdefault(norm(mz) + ('?' if '?' in mz else ''), es)
for f in ['expresiones', 'vocabulario']:
    for e in json.load(open(REPO + f'datos/{f}.json', encoding='utf-8')):
        if e.get('mz') and e.get('es') and '/' not in e['mz']:
            es_de.setdefault(norm(e['mz']) + ('?' if '?' in e['mz'] else ''), re.split(r';', e['es'])[0].strip())


MANO = {'pigen': 'me llamo (me dicen)', 'mapuzugun': 'la lengua mapuche', '¿Chumleymi am?': '¿Cómo estás? (am refuerza la pregunta)',
 'Kümelkalefun, welu…': 'Estaba bien, pero…', 'Iñche kümelkalen.': 'Yo estoy bien.', 'Kutxankülelan.': 'No estoy con enfermedad.',
 'Iñche newe kümelkalelan.': 'Yo no estoy muy bien.', 'Mañumün.': 'Gracias (agradecido)', 'Chaltu may.': 'Gracias (otra forma)',
 'Pewkayael.': 'Hasta luego (otra forma de pewkayal)', 'Pewayu.': 'Nos vemos (entre dos personas)', 'Feley, pewkayal. Mañum.': 'Está bien, hasta luego. Gracias.',
 'Mari mari peñi. ¿Chumleymi?': 'Hola peñi. ¿Cómo estás?', 'Kutxankülen. ¿Eymi kay?': 'Estoy con enfermedad. ¿Y tú?',
 'Feley. Pewayu, peñi.': 'Está bien. Nos vemos, peñi.', '¿Chumgechi pigey tüfa mapuzugun mew?': '¿Cómo se dice esto en mapuzugun?',
 'Kümelkaleymi.': 'Estás bien.', 'Kutxanküleymi.': 'Estás con enfermedad.', 'Kutxanküley.': 'Está con enfermedad.'}
for k, v in MANO.items(): es_de[norm(k) + ('?' if '?' in k else '')] = v

# Glosas del saludo: que digan el significado (hola) y a quién va, sin paréntesis
MANO.update({'Mari mari kom pu che.': 'Hola a todas las personas del grupo', 'Mari mari peñi.': 'Hola, entre hombres',
 'Mari mari lamgen.': 'Hola, entre mujeres o entre mujer y hombre', 'Mari mari ñaña.': 'Hola, a una mujer cercana',
 'Mari mari chacha.': 'Hola, a un hombre cercano', 'Mari mari papay.': 'Hola, a una mujer mayor', 'Mari mari chachay.': 'Hola, a un hombre mayor'})
for k, v in MANO.items(): es_de[norm(k) + ('?' if '?' in k else '')] = v

# Sinónimos: nunca salen como alternativa uno del otro (dos respuestas serían correctas)
SIN = {'gracias': ['mañum', 'mañumün', 'mañumkülen', 'chaltu may', 'rume mañumeyu'],
       'despedida': ['pewkayal', 'pewkayael', 'pewkallael', 'pewayu'],
       'como-estas': ['chumleymi', 'chumleymi am', 'chumlefuymi am'],
       'estoy-bien': ['kümelkalen', 'iñche kümelkalen', 'iñche ka kümelkalen', 'txemolen'],
       'no-bien': ['kümelkalelan', 'txemolelan', 'iñche newe kümelkalelan'],
       'donde': ['chew müleymi', 'chew mületuymi'],
       'ese': ['feychi', 'tati', 'tüfey', 'tüye'], 'todo': ['kom', 'fill'],
       'mayor-mujer': ['kuze', 'papay'], 'mayor-hombre': ['chachay', 'füta che']}
grupo_sin = {norm(w): g for g, ws in SIN.items() for w in ws}

GRUPO = {}  # tema -> grupo de frases.json del que salen sus audios (los ID se repiten entre grabaciones)
def item(fid, es, grupo=None, **x):
    f = porid.get(fid)
    if not f or f['archivo'] not in hay or not es: return None
    if grupo and f['grupo'] != grupo: return None
    d = {'id': fid, 'mz': f['mz'], 'a': f['archivo'], 'es': es}
    if grupo_sin.get(norm(f['mz'])): d['g'] = grupo_sin[norm(f['mz'])]
    d.update(x); return d

temas = []
# 1. Guía 1: chalin y estar
g1 = [f for f in F if f['grupo'] == 'Guía 1']
it = [item(f['id'], es_de.get(norm(f['mz']) + ('?' if '?' in f['mz'] else '')), 'Guía 1') for f in g1]
temas.append({'id': 'chalin', 'titulo': 'Guía 1: Chalin', 'guia': 'Guía 1', 'pide': '¿Qué significa?', 'items': [i for i in it if i]})
# 1b. Guía 2 de Básico 1 (Iney am ta iñche), desde datos/basico1.json: solo con audio y sin ◇
b1 = json.load(open(REPO + 'datos/basico1.json', encoding='utf-8'))
g2 = [x for x in b1['guias'][1]['items'] if x.get('a') and not x.get('d')]
temas.append({'id': 'b1-guia2', 'titulo': 'Guía 2: Iney am ta iñche', 'guia': 'Guía 2', 'pide': '¿Qué significa?',
              'items': [dict({'id': 'b1g2-%02d' % k, 'mz': x['mz'], 'a': x['a'], 'es': x['es']}, **({'g': x['g']} if x.get('g') else {})) for k, x in enumerate(g2)]})
# 2. Frases de las guías 2 a 4
L, _ = lineas('guias-2a4')
temas.append({'id': 'guias', 'titulo': 'Frases de las guías web 2 a 4', 'guia': 'Explicaciones web', 'pide': '¿Qué significa?',
              'items': [i for i in (item(l['id'], l['es'], 'Frases de las guías 2 a 4') for l in L if not l.get('regla')) if i]})
# 3. Posesivos y personas (N01 a N55)
L, _ = lineas('posesivos')
pos = [l for l in L if int(l['id'][1:]) <= 55]; dia = [l for l in L if int(l['id'][1:]) > 55]
temas.append({'id': 'posesivos', 'titulo': 'Posesivos y personas', 'guia': 'Guías 2 y 3', 'pide': '¿Qué escuchaste?',
              'items': [i for i in (item(l['id'], l['es'], 'Posesivos y palabras de todos los días') for l in pos) if i]})
# 4. Verbos: quién lo hace y si es sí o no
L, _ = lineas('verbos')
vb = []
for l in L:
    for k, fo in enumerate(l['formas']):
        p = fo['persona'].split()[0]; neg = '(no)' in fo['persona']
        i = item(f"{l['id']}-{k + 1}", l['es'], 'Verbos conjugados', p=p, no=neg, v=l['verbo'])
        if i: vb.append(i)
temas.append({'id': 'verbos', 'titulo': '¿Quién lo hace? Verbos', 'guia': 'Guía 4 y Conjugar', 'pide': '¿Quién lo hace? ¿Sí o no?', 'tipo': 'persona', 'items': vb})
# 5. Palabras de todos los días: app, vocabulario por tema y N56 a N114
pal = []
for d, gr in [('app-palabras', 'Palabras de la app'), ('vocabulario', 'Vocabulario por tema')]:
    L, g = lineas(d)
    pal += [i for i in (item(l['id'], l['es'], gr) for l in L) if i]
pal += [i for i in (item(l['id'], l['es'], 'Posesivos y palabras de todos los días') for l in dia) if i]
vistos = set(); pal2 = []
for i in pal:
    if norm(i['mz']) in vistos: continue
    vistos.add(norm(i['mz'])); pal2.append(i)
temas.append({'id': 'palabras', 'titulo': 'Palabras de todos los días', 'guia': 'Vocabulario', 'pide': '¿Qué significa?', 'items': pal2})
# 6. Sonidos: qué palabra escuchaste (opciones escritas del mismo grupo de sonidos)
L, g = lineas('sonidos')
son = []
for b in g:
    for l in b['lineas']:
        i = item(l['id'], l['es'], 'Sonidos del mapuzugun', s=b['titulo'])
        if i: son.append(i)
temas.append({'id': 'sonidos', 'titulo': 'Sonidos del mapuzugun', 'guia': 'Guía 1 · Grafemario', 'pide': '¿Qué palabra escuchaste?', 'tipo': 'escrita', 'items': son})

for t in temas:
    vis = set(); t['items'] = [i for i in t['items'] if not (i['a'] in vis or vis.add(i['a']))]
json.dump({'nota': 'Hecho con scripts desde audios/frases.json y los guiones de grabación. Solo voz real.', 'temas': temas},
          open(REPO + 'audios/escucha.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for t in temas: print(t['id'], len(t['items']))
sin = [f['mz'] for f in g1 if not es_de.get(norm(f['mz']) + ('?' if '?' in f['mz'] else ''))]
print('Guía 1 sin significado:', sin)
