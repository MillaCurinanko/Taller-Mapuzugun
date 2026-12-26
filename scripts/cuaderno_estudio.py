"""Genera el cuaderno de estudio con los contenidos de datos/sesiones.json.
Uso: python scripts/cuaderno_estudio.py (reportlab, fonttools[woff], pymupdf).
"""
import json
import re
from io import BytesIO
from pathlib import Path

import fitz
from fontTools.ttLib import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as Font
from reportlab.pdfgen.canvas import Canvas

root = Path(__file__).resolve().parents[1]
sesiones = json.loads((root/'datos/sesiones.json').read_text(encoding='utf8'))
for fn, face in [('R','alegreya-latin-400'), ('M','alegreya-sans-latin-700'), ('B','alegreya-sans-latin-800')]:
    font = TTFont(root/'scripts/fuentes'/(face+'-normal.woff2'))
    out = BytesIO()
    font.flavor = None
    font.save(out)
    out.seek(0)
    pdfmetrics.registerFont(Font(fn,out))

N = '#183470'
ink = '#202b3c'
soft = '#46576b'
rust = '#893f26'
gold = '#d5992d'
blue = '#eff4fc'
cream = '#fff5da'
rule = '#c7d2e0'
white = '#ffffff'
units = ['', 'Chalin', 'Iney am ta iñche', 'Tañi pu che', 'Witxan']
avatars = ['Sayen','Txewa','Kuche','Fücha']
W,H = A4
L = 43
R = W-L
D = R-L
buffer = BytesIO()
c = Canvas(buffer,pagesize=A4,pageCompression=1,invariant=1)
c.setTitle('Mapuzugun · Cuaderno de estudio de Básico 1')
c.setAuthor('Cristián Milla Curiñanco · Wiñokintun mapuzugun mew')
c.setSubject('Cuatro unidades de mapuzugun en grafemario Azümchefe')
width = pdfmetrics.stringWidth
forms = []

def label(x,y,t,size=14,face='R',color=ink,align='left'):
    w = width(t,face,size)
    start = x-w if align=='right' else x-w/2 if align=='center' else x
    assert start >= L-2 and start+w <= R+2, (c.getPageNumber(),t,start+w)
    c.setFillColor(HexColor(color))
    c.setFont(face,size)
    c.drawString(start,H-y,t)

def line(y,x=L,end=R,color=rule,th=.8):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(th)
    c.line(x,H-y,end,H-y)

def box(x,y,w,h,fill=blue,r=10):
    c.setFillColor(HexColor(fill))
    c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)

def wrap(t,y,x=L,w=D,size=14.2,leading=18.4,face='R',color=ink):
    for a in simpleSplit(t,face,size,w):
        label(x,y,a,size,face,color)
        y += leading
    return y

def avatar(person,x,y,size):
    path = root/'img/guia'/(person.lower().replace('ü','u')+'.jpg')
    c.drawImage(str(path),x,H-y-size,width=size,height=size,preserveAspectRatio=True)

def page(title,over,key,sub=None):
    n = c.getPageNumber()
    c.bookmarkPage(key)
    c.addOutlineEntry(title,key,level=0)
    label(L,37,'WIÑOKINTUN MAPUZUGUN MEW',11,'B',N)
    label(R,37,'BÁSICO 1     /     CUADERNO DE ESTUDIO',10.5,'M',soft,'right')
    line(49,color=N,th=1.3)
    line(49,L,L+60,gold,3)
    label(L,78,over.upper(),12.5,'B',rust)
    fs = min(30,D/width(title,'B',1))
    label(L,112,title,fs,'B',N)
    line(784)
    label(L,806,'Volver al índice',11.5,'M',N)
    c.linkRect('', 'indice',(L,H-813,L+90,H-789),relative=0,thickness=0)
    if sub:
        label(W/2,806,sub[0],11.5,'M',N,'center')
        c.linkRect('',sub[1],(W/2-100,H-813,W/2+100,H-789),thickness=0)
    label(R,806,str(n).zfill(2),13,'B',N,'right')

def finish(y):
    assert y < 779, (c.getPageNumber(),y)
    c.showPage()

def aside(y,t,heading='Para recordar',fill=cream):
    h = 46+len(simpleSplit(t,'R',13.6,D-34))*17
    box(L,y,D,h,fill)
    label(L+17,y+23,heading,15,'B',rust)
    wrap(t,y+44,L+17,D-34,13.6,17)
    return y+h

def examples(y,items):
    for j,e in enumerate(items):
        es = f"{e['es'][0].upper()+e['es'][1:]}. {e['explica']}" if e.get('letra') else e['es']
        fs,lead = (13.4,16) if e.get('letra') else (13.5,16.7)
        rows = simpleSplit(es,'R',fs,D-40)
        h = 32+len(rows)*lead
        box(L,y,D,h,blue if j%2==0 else '#f6f7f9',6)
        label(L+15,y+19,e['letra']+'   ·   '+e['mz'] if e.get('letra') else e['mz'],16,'B',N)
        wrap(es,y+37,L+15,D-40,fs,lead,'R',ink)
        y += h+5
    return y

def exercise_line(t,y):
    # Los huecos son parte de la frase y funcionan tanto en papel como en pantalla.
    fs = min(15.2,(D-18)/width(t,'M',1))
    assert fs>=11.2,(t,fs)
    x = L+7
    for a in re.split(r'(_+)',t):
        if not a:
            continue
        w = width(a,'M',fs)
        if a[0]=='_':
            line(y+2,x,x+w,soft,1)
            forms.append((c.getPageNumber()-1,x,y-15,x+w,y+1))
        else:
            label(x,y,a,fs,'M',N)
        x += w

def cover():
    c.bookmarkPage('portada')
    label(L,55,'WIÑOKINTUN MAPUZUGUN MEW',15,'B',N)
    label(R,55,'BÁSICO 1',15,'B',rust,'right')
    line(76,color=N,th=2)
    line(76,L,L+96,gold,4)
    label(L,171,'Mapuzugun',61,'B',N)
    label(L+1,215,'Cuaderno de estudio',33,'M',rust)
    label(L+1,254,'4 unidades   ·   15 sesiones   ·   Grafemario Azümchefe',17,'R',soft)
    for j,(name,title) in enumerate(zip(avatars,['Ülcha zomo','Weche wentxu','Kuche','Fücha'])):
        mid = L+(j+.5)*D/4
        avatar(name,mid-53,314,106)
        label(mid,447,name,18,'B',N,'center')
        label(mid,467,title,13.5,'R',ink,'center')
    box(L,520,D,137,blue)
    label(L+21,553,'Mari mari kom pu che!',22,'B',N)
    wrap('¡Hola a toda la gente! Aquí puedes aprender a saludar, presentarte, hablar de tu gente y recibir una visita. Lee los diálogos, escucha las voces del taller y ensaya a tu ritmo.',582,L+21,D-42,15.2,20)
    label(L,711,'Ir al índice de sesiones',15,'B',N)
    c.linkRect('','indice',(L,H-723,L+170,H-690),thickness=0)
    line(749)
    label(L,778,'Cristián Milla Curiñanco',15,'B',N)
    label(L,797,'Kimelfe y creador de los personajes',12,'M',soft)
    c.showPage()

def index():
    page('¿Qué quieres aprender?','Cómo usar el cuaderno','indice')
    y = wrap('Cada sesión empieza con explicaciones y ejemplos. En la página que sigue puedes leer el diálogo y practicar. Escribe en las líneas o marca las opciones en papel. En la web, elige la misma sesión para escuchar y conversar.',141,size=13.6,leading=17)+11
    def row(t,k,num,y,bold=False):
        if bold:
            box(L,y-14,D,19,blue,4)
        label(L+10,y,t,12.8,'B' if bold else 'M',N if bold else ink)
        label(R-10,y,str(num),12.5,'B',N,'right')
        c.linkRect('',k,(L,H-y-4,R,H-y+14),thickness=0)
    g = 0
    for s in sesiones:
        n = s['n']
        if s['g']!=g:
            g = s['g']
            y += 17
            label(L,y,'UNIDAD '+str(g)+'    /    '+units[g].upper(),13,'B',rust)
            y += 23
        if n==3:
            row('Antes de la sesión 3    ·    Pronombres, infinitivo e indicativo','pronombres',8,y,True)
            y += 22
        row(str(n).zfill(2)+'    '+s['t'],'s'+str(n),n*2+1+(n>1)+(2 if n>2 else 0),y)
        y += 20
    y += 14
    row('Respuestas comentadas    ·    Sesiones 1 a 8','sol1',36,y,True)
    row('Respuestas comentadas    ·    Sesiones 9 a 15','sol2',37,y+23,True)
    finish(y+32)

def verbo():
    s = sesiones[2]
    page('¿Quién habla, escucha o participa?','Unidad 1    /    Antes de la sesión 3','pronombres',('El verbo en singular','verbo'))
    y = wrap(s['antes'][0],148)
    y += 13
    w = D/4
    for j,r in enumerate([['Persona','Singular','Dual','Plural']]+s['pronombres']):
        for i,t in enumerate(r):
            x = L+i*w
            box(x,y,w-2,36,N if j==0 else cream if i==1 else blue,4)
            label(x+w/2,y+23,t,15,'B' if j==0 or i==1 else 'M',white if j==0 else N,'center')
        y += 38
    label(L,y+36,'Por ahora practicamos el singular',20,'B',N)
    for i,(p,role) in enumerate(zip(['Iñche   ·   yo','Eymi   ·   tú','Fey   ·   ella o él'],['Sayen habla de sí misma.','Sayen se dirige a Txewa.','Sayen habla de Kuche.'])):
        x = L+(i+.5)*D/3
        avatar(avatars[i],x-37,y+58,74)
        label(x,y+154,p,16,'B',N,'center')
        label(x,y+176,role,12.6,'R',ink,'center')
    finish(aside(y+209,'Si Sayen cuenta algo de sí misma, usa iñche. Cuando Txewa toma la palabra, iñche se refiere a Txewa. El pronombre depende de quién habla en ese momento.','Imagina que cambia el turno'))
    page('Del infinitivo al indicativo','Unidad 1    /    Antes de la sesión 3','verbo',('Ir a la sesión 3','s3'))
    y = wrap(s['antes'][1],144)+11
    label(L,y+8,'Hablar, caminar, mirar y salir',18,'B',N)
    y = wrap('En una lista de verbos puedes encontrar zugun (hablar), txekan (caminar), lelin (mirar) y txipan (salir). Vamos a trabajar con el primero.',y+32)+13
    y = wrap(s['antes'][2],y)+5
    y = examples(y,s['verbos'])
    y = aside(y+14,s['antes'][3],'¿Por qué aparece dos veces zugun?')
    y = wrap('Prueba en voz alta. Si tú hablaste, ¿dirías zugun o zuguy? Para hablar de ti eliges zugun. Si hablas de otra persona, eliges zuguy.',y+33,size=13.6)
    finish(y)

def letras(s):
    # La sesión 1 ocupa dos páginas de estudio: las letras y, después, la escritura y la pregunta de Sayen.
    arriba = f"Unidad {s['g']}   /   {units[s['g']]}     ·     Sesión {s['n']}"
    page(s['t'],arriba,f"s{s['n']}",('Cómo escribimos los sonidos','escritura'))
    label(L,140,s['meta'],14.5,'M',soft)
    label(L,174,s['concepto'],19,'B',N)
    finish(examples(wrap(s['pista'],199)-2,s['ejemplos']))
    page('Cómo escribimos los sonidos',arriba,'escritura',('Ir a los ejercicios',f"p{s['n']}"))
    y = wrap(s['observa'],148)+8
    w = D/3
    for j,fila in enumerate(s['grafemarios']):
        for i,t in enumerate(fila):
            box(L+i*w,y,w-3,34,N if j==0 else cream if i==0 else blue,4)
            label(L+(i+.5)*w,y+23,t,15 if j==0 else 18,'B',white if j==0 else N,'center')
        y += 37
    label(L,y+42,'Pregunta por una palabra',19,'B',N)
    y = wrap(s['contexto'],y+68)+2
    foto,alto = s['escena'][2]['imagen'][0],190
    c.drawImage(str(root/foto),L,H-y-alto,width=alto*1.2,height=alto)
    m,x = s['modelo'],L+alto*1.2+20
    avatar(m['quien'],x,y,52)
    label(x+64,y+31,m['quien'],15,'B',rust)
    z = wrap(m['mz'],y+78,x,R-x,16,20,'B',N)
    finish(max(y+alto,wrap(m['es'],z+4,x,R-x,13.6,17)))

def estudio(s):
    if s.get('grafemarios'):
        return letras(s)
    n = s['n']
    g = s['g']
    page(s['t'],f"Unidad {g}   /   {units[g]}     ·     Sesión {n}",f's{n}',('Ir a los ejercicios',f'p{n}'))
    label(L,140,s['meta'],14.5,'M',soft)
    y = 169
    label(L,y+11,s['concepto'],19,'B',N)
    y = wrap(s['pista'],y+39)+7
    y = examples(y,s['ejemplos'])+11
    y = aside(y,s['observa'],'En qué fijarte')
    if s.get('serie'):
        label(L,y+32,'Los números del 1 al 10',17,'B',N)
        for j,t in enumerate(s['serie']):
            label(L+(j%5)*D/5,y+58+j//5*24,str(j+1)+'  '+t,14.5,'M',ink)
        y += 96
    m = s['modelo']
    y += 23
    line(y)
    avatar(m['quien'],L,y+13,66)
    label(L+82,y+22,m['quien'],13,'B',rust)
    label(L+82,y+43,m['mz'],16,'B',N)
    y = wrap(m['es'],y+63,L+82,D-82,13.3,16.8)
    finish(y)

def practica(s):
    n = s['n']
    page('Practica en contexto',f"Unidad {s['g']}    /    Sesión {n}   ·   {s['t']}",f'p{n}',('Revisar respuestas','sol1' if n<=8 else 'sol2'))
    gente = list(dict.fromkeys(t['quien'] for t in s['escena']))
    y = 133
    for i,q in enumerate(gente):
        x = L+i*123
        avatar(q,x,y,39)
        label(x+46,y+26,q,15,'B',N)
    label(R,y+25,'Lee los dos papeles en voz alta',12.5,'M',soft,'right')
    y += 53
    lines = [(t['quien'],simpleSplit(t['mz'],'R',13.5,D-104)) for t in s['escena']]
    box(L,y,D,17+sum(len(a)*17 for _,a in lines),blue)
    y += 21
    for q,ls in lines:
        label(L+13,y,q,12.8,'B',rust)
        for a in ls:
            label(L+88,y,a,13.5,'R',ink)
            y += 17
    y += 10
    groups = s['practica']
    height = 46+len(simpleSplit(s['dupla'],'R',13.6,D-34))*17
    budget = 760-y-height-15
    instr = sum(len(simpleSplit(h['p'],'R',13.6,D))*17 for h in groups)
    gap = min(36,(budget-instr-48*len(groups))/sum(len(h['items']) for h in groups))
    assert gap>19,(n,gap)
    for j,h in enumerate(groups,1):
        label(L,y+20,str(j)+'    '+h['t'],17,'B',N)
        y = wrap(h['p'],y+41,size=13.6,leading=17)-7
        for it in h['items']:
            y += gap
            exercise_line(it,y)
        y += 14
    assert y < 774-height,(n,y+height)
    finish(aside(773-height,s['dupla'],'Prueba en voz alta'))

def respuestas(ss,idx):
    page('Respuestas comentadas',f"Sesiones {ss[0]['n']} a {ss[-1]['n']}   /   Para revisar a tu ritmo",f'sol{idx}')
    y = 146
    for s in ss:
        label(L,y,f"{s['n']}    {s['t']}",15.5,'B',N)
        c.linkRect('',f"p{s['n']}",(L,H-y-6,R,H-y+15),thickness=0)
        y = wrap(s['clave'],y+21,size=13.2,leading=16.2)
        line(y-4)
        y += 22
    finish(y-18)

cover()
index()
for s in sesiones:
    if s['n']==3:
        verbo()
    estudio(s)
    practica(s)
respuestas(sesiones[:8],1)
respuestas(sesiones[8:],2)
c.save()
doc = fitz.open(stream=buffer.getvalue(),filetype='pdf')
assert len(doc)==37
for i,(p,x,y,xx,yy) in enumerate(forms,1):
    widget = fitz.Widget()
    widget.field_name = f'Respuesta_{i}'
    widget.field_label = f'Página {p+1}, respuesta {i}'
    widget.field_type = fitz.PDF_WIDGET_TYPE_TEXT
    widget.text_fontsize = 0
    widget.text_color = (.08,.18,.36)
    widget.rect = fitz.Rect(x,y,xx,yy)
    widget.border_width = 0
    pg = doc[p]
    pg.add_widget(widget)
doc.save(root/'guias/basico-1/cuaderno.pdf',garbage=4,deflate=True,use_objstms=1,no_new_id=1)
print(f'{len(doc)} páginas, {len(forms)} campos de respuesta.')

