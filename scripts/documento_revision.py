"""Escribe un Word por unidad con todos los textos de Básico 1, para revisarlos fuera del sitio.

Cada texto lleva un código (sesión-número). Las correcciones vuelven como «código: texto nuevo» y se
aplican en la fuente que indica codigos.json: datos/sesiones.json (web y cuaderno PDF),
datos/actividades.json (preguntas de «Fíjate») o scripts/arma_basico1.py (palabras y preguntas de «Ejercita»).

Uso: python scripts/documento_revision.py CARPETA   (requiere python-docx)
"""
import json, re, sys
from pathlib import Path
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

RAIZ = Path(__file__).resolve().parents[1]
lee = lambda f: json.loads((RAIZ/'datos'/f).read_text(encoding='utf8'))
basico, sesiones, actividades = lee('basico1.json'), lee('sesiones.json'), lee('actividades.json')
UNIDADES = {1: ('Chalin', 'Saludar'), 2: ('Iney am ta iñche', 'Quién soy'), 3: ('Tañi pu che', 'Mi gente'), 4: ('Witxan', 'La visita')}
AZUL, GRIS = RGBColor(0x21, 0x32, 0x72), RGBColor(0x4A, 0x53, 0x71)
ANCHOS = (Cm(2.7), Cm(9.8), Cm(5.0))
salida = Path(sys.argv[1]); salida.mkdir(parents=True, exist_ok=True)
codigos = {}


def sombrea(celda, color):
    s = OxmlElement('w:shd')
    for k, v in (('val', 'clear'), ('color', 'auto'), ('fill', color)): s.set(qn('w:'+k), v)
    celda._tc.get_or_add_tcPr().append(s)


def pon(celda, texto, primero=False, negrita=False, color=None, talla=None):
    p = celda.paragraphs[0] if primero else celda.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(texto); r.bold = negrita
    if color is not None: r.font.color.rgb = color
    if talla: r.font.size = Pt(talla)


class Sesion:
    """Tablas de una sesión; numera cada texto y anota de dónde sale."""
    def __init__(self, doc, n): self.doc, self.n, self.k = doc, n, 0

    def tabla(self, titulo, ayuda, filas):
        """filas: (tipo, mapuzugun o None, español o None, origen, notas)"""
        if not filas: return
        self.doc.add_heading(titulo, 3)
        a = self.doc.add_paragraph(ayuda); a.runs[0].font.color.rgb = GRIS; a.paragraph_format.keep_with_next = True
        t = self.doc.add_table(rows=1, cols=3); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER; t.autofit = False
        for c, x in zip(t.rows[0].cells, ('Código', 'Texto actual', 'Tu corrección')):
            pon(c, x, True, True, AZUL); sombrea(c, 'E6ECFA')
        cab = OxmlElement('w:tblHeader'); cab.set(qn('w:val'), 'true'); t.rows[0]._tr.get_or_add_trPr().append(cab)
        for tipo, mz, es, origen, notas in filas:
            self.k += 1; cod = f'{self.n}-{self.k:02d}'
            codigos[cod] = {'origen': origen, 'mz': mz, 'es': es}
            f = t.add_row(); no = OxmlElement('w:cantSplit'); f._tr.get_or_add_trPr().append(no)
            pon(f.cells[0], cod, True, True); pon(f.cells[0], tipo, color=GRIS, talla=9)
            if mz: pon(f.cells[1], mz, True, True, AZUL, 12)
            if es: pon(f.cells[1], es, not mz)
            for x in notas: pon(f.cells[1], x, color=GRIS, talla=9)
        for col, w in zip(t.columns, ANCHOS): col.width = w
        for fila in t.rows:
            for c, w in zip(fila.cells, ANCHOS): c.width = w


def sonidos(S, s, T):
    S.tabla('Paso 1. Sonidos', 'Los sonidos se presentan antes de la conversación, uno por pantalla.',
            [('Título', None, s['concepto'], f'{T}.concepto', []), ('Explicación', None, s['pista'], f'{T}.pista', []), ('Grafemarios', None, s['observa'], f'{T}.observa', [' · '.join(x) for x in s['grafemarios']])] +
            [(f"Letra {x['letra']}", x['mz'], x['es'], f'{T}.ejemplos[{k}]', [x['explica']]) for k, x in enumerate(s['ejemplos'])] +
            [('Pregunta', None, 'Escucha la palabra. ¿Cuál de estos sonidos tiene?', f'{T}.oido[{k}]', ['Suena: ' + mz] + pregunta(o, c)) for k, (mz, *o, c) in enumerate(s['oido'])])


def pregunta(ops, explica):
    return [('✓ ' if i == 0 else '✗ ') + o for i, o in enumerate(ops)] + ([f'Al acertar: {explica}'] if explica else [])


for g in basico['guias']:
    doc = Document()
    for s in doc.sections: s.page_width, s.page_height, s.left_margin, s.right_margin, s.top_margin, s.bottom_margin = Cm(21), Cm(29.7), Cm(1.75), Cm(1.75), Cm(1.8), Cm(1.8)
    doc.styles['Normal'].font.name = 'Calibri'; doc.styles['Normal'].font.size = Pt(11)
    for i, talla in ((0, 24), (1, 20), (2, 16), (3, 13)):
        e = doc.styles['Title' if i == 0 else f'Heading {i}']; e.font.name = 'Calibri'; e.font.size = Pt(talla); e.font.color.rgb = AZUL
    nombre, sub = UNIDADES[g['n']]
    doc.add_heading(f"Unidad {g['n']} · {nombre} ({sub})", 0)
    doc.add_paragraph('Mapuzugun Básico 1. Aquí están todos los textos de la unidad, en el orden en que aparecen en la web. Si un texto está bien, deja vacía la última columna.')
    vistos = set()
    for s in (x for x in sesiones if x['g'] == g['n']):
        n, i, T = s['n'], s['n']-1, 'sesiones.json'
        audio = {re.sub(r'\W', '', x['mz'].lower()) for y in g['taller'] if y['n'] == n for x in y['escena'] if x.get('a')}
        S = Sesion(doc, n)
        h = doc.add_heading(f"Sesión {n}. {s['t']}", 1); h.paragraph_format.page_break_before = n != g['taller'][0]['n']
        S.tabla('Presentación', 'El título y lo que la persona va a aprender.', [('Título', None, s['t'], f'{T}[{i}].t', []), ('Meta', None, s['meta'], f'{T}[{i}].meta', [])])
        escena = lambda t: S.tabla(t, 'La conversación. Primero se oye y después se lee.',
            ([('Contexto', None, s['contexto'], f'{T}[{i}].contexto', [])] if s.get('contexto') else []) +
                [(x['quien'], x['mz'], x['es'], f'{T}[{i}].escena[{k}]', [] if re.sub(r'\W', '', x['mz'].lower()) in audio else ['Falta el audio.']) for k, x in enumerate(s['escena'])])
        if s.get('oido'):
            sonidos(S, s, f'{T}[{i}]'); escena('Paso 2. Escucha')
        else: escena('Paso 1. Escucha')
        f = []
        if s.get('oido'): s = {**s, 'ejemplos': []}
        f += [('Explicación', None, x, f'{T}[{i}].antes[{k}]', []) for k, x in enumerate(s.get('antes', []))]
        f += [('Ejemplo', x['mz'], x['es'], f'{T}[{i}].verbos[{k}]', []) for k, x in enumerate(s.get('verbos', []))]
        if not s.get('oido'): f += [('Título', None, s['concepto'], f'{T}[{i}].concepto', []), ('Explicación', None, s['pista'], f'{T}[{i}].pista', [])]
        f += [('Ejemplo', x['mz'], x['es'], f'{T}[{i}].ejemplos[{k}]', []) for k, x in enumerate(s['ejemplos'])]
        if not s.get('oido'): f.append(('Observa', None, s['observa'], f'{T}[{i}].observa', []))
        f += [('Dice '+s['modelo']['quien'], s['modelo']['mz'], s['modelo']['es'], f'{T}[{i}].modelo', [])]
        paso2 = 'Paso 2. Escucha' if s.get('oido') else 'Paso 2. Fíjate'
        S.tabla(f'{paso2}: explicaciones', 'Las explicaciones y los ejemplos, una idea por pantalla.', f)
        co = s.get('comentarios', [])
        S.tabla(f'{paso2}: preguntas', '✓ es la respuesta correcta.',
                [('Pregunta', None, p, f'actividades.json[{i}][{k}]', pregunta(o, co[k] if co else '')) for k, (p, *o) in enumerate(actividades[i])])
        partes = [p for p in g['partes'] if str(n) in re.findall(r'\d+', p['s']) and p['p'] not in vistos]
        vistos |= {p['p'] for p in partes}; pp = {p['p'] for p in partes}
        S.tabla('Paso 3. Ejercita: palabras y frases', 'Con esto se arman los ejercicios de escuchar, elegir y ordenar.',
                [('Frase' if ' ' in x['mz'] else 'Palabra', x['mz'], x['es'], f"arma_basico1.py unidad {g['n']} items[{k}]",
                  ([x['nota']] if x.get('nota') else []) + (['Por confirmar con hablantes.'] if x.get('d') else [])) for k, x in enumerate(g['items']) if x['p'] in pp])
        S.tabla('Paso 3. Ejercita: preguntas', '✓ es la respuesta correcta.',
                [('Pregunta', None, x['p'], f"arma_basico1.py unidad {g['n']} test[{k}]", pregunta(x['o'], x['x'])) for k, x in enumerate(g['test']) if x['pt'] in pp])
        S.tabla('Paso 4. Dilo', 'La persona toma un papel de la conversación del paso 1. Al terminar lee esto.',
                [('Logro', None, s['logro'], f'{T}[{i}].logro', []), ('Para seguir', None, s['dupla'], f'{T}[{i}].dupla', [])])
        S.tabla('Solo en el cuaderno PDF: ejercicios para escribir', 'Estos ejercicios no aparecen en la web.',
                [('Ejercicio', None, f"{x['t']}. {x['p']}", f'{T}[{i}].practica[{k}]', x['items']) for k, x in enumerate(s['practica'])] + [('Respuestas', None, s['clave'], f'{T}[{i}].clave', [])])
    doc.save(salida/f"unidad-{g['n']}-{re.sub('[^a-z]+', '-', nombre.lower().replace('ñ', 'n'))}.docx")
(salida/'codigos.json').write_text(json.dumps(codigos, ensure_ascii=False, indent=1), encoding='utf8')
print(len(codigos), 'textos;', {u: sum(1 for c in codigos if next(s['g'] for s in sesiones if s['n'] == int(c.split('-')[0])) == u) for u in UNIDADES})
