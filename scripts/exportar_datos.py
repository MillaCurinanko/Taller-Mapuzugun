#!/usr/bin/env python3
"""
exportar_datos.py · Kimeltun mapuzugun

Lee el Excel maestro (privado) y escribe datos/*.json para el sitio.
El Excel nunca se sube al repositorio.

Está hecho para el Diccionario maestro versión 6 (diciembre de 2026), con las pestañas
«Diccionario por tema», «Verbos», «Sufijos», «Reglas validadas» y «Expresiones y formas».
La grafía ya viene en Azümchefe desde el Excel: este programa no la cambia, salvo
inche → iñche (decisión de Cristian del 8 de diciembre de 2026), y lo cuenta en el informe.

Uso:
    python scripts/exportar_datos.py RUTA/Mapuzugun_Diccionario_Maestro_v6_Azumchefe.xlsx
    python scripts/exportar_datos.py RUTA/maestro.xlsx --minimo validada
    python scripts/exportar_datos.py RUTA/maestro.xlsx --informe informe.txt

Opciones:
    --minimo   validada | respaldada (por defecto)
               validada   = solo «Validada (hablantes)» y «Validada (3+ fuentes)»
               respaldada = además «Respaldada (2 fuentes)»
               «Una fuente» y «Por confirmar» nunca se exportan.
    --salida   carpeta de destino (por defecto: datos/ junto a este repositorio)
    --informe  archivo de texto con lo que quedó fuera. Guárdalo fuera del repositorio.
    --no-publicar  lista privada de entradas que no van al sitio. Si no se indica, se usa
               «no-publicar.txt» junto al Excel, si existe. Una entrada por línea: un ID
               (EXP-0000, VOC-0000, VRB-0000) o «regla: nombre exacto de la regla».
               Las líneas que empiezan con # son comentarios. Guárdala fuera del repositorio.

Qué no se exporta:
    - La columna «Observaciones (Cristian)»: son notas de trabajo.
    - Las pestañas «Compuestos» y «Patrones» (el desglose no está revisado).
    - Expresiones con situación «POR CONFIRMAR CON HABLANTE».

Qué queda marcado:
    - «· raíz por verificar» y las raíces deducidas por regla llevan una nota en «verificar».
      El sitio las muestra en ESTUDIO con aviso y nunca las usa en PRÁCTICA.
    - «fuente_fuera»: la entrada solo cita libros que no están en el proyecto.

Requiere: pip install openpyxl
"""
import argparse
import datetime
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

try:
    import openpyxl
except ImportError:
    sys.exit("Falta openpyxl. Instálalo con: pip install openpyxl")

RAIZ_REPO = Path(__file__).resolve().parent.parent
NIVELES = {
    "validada": {"Validada"},
    "respaldada": {"Validada", "Respaldada"},
}
HOJAS = ["Diccionario por tema", "Verbos", "Sufijos", "Reglas validadas", "Expresiones y formas"]
cambios_inche = Counter()

NOTA_RAIZ = "Raíz por verificar: falta confirmar con hablante si termina en consonante o en ü."
NOTA_CAUSATIVO = "La raíz se dedujo por regla (causativo -l- / -m-), no de una forma atestiguada."
NOTA_UNICA = "Solo se ha oído esta forma; falta la 1ª persona."


# ---------------------------------------------------------------- texto
def limpio(v):
    if v is None:
        return ""
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(v))).strip()


def mz(v):
    """Texto en mapuzugun: tal como viene del Excel, con inche → iñche."""
    t = limpio(v)

    def cambia(m):
        cambios_inche[m.group(0)] += 1
        return m.group(1) + "ñch"
    return re.sub(r"\b([Ii])nch(?=e|iñ|iw)", cambia, t)


def sin_comillas(t):
    t = limpio(t)
    if len(t) > 2 and t[0] == '"' and t[-1] == '"' and '"' not in t[1:-1]:
        return t[1:-1]
    return t


def sin_duplicados(significado):
    """«cara / rostro; Cara, rostro» → «cara / rostro»."""
    partes = [p.strip() for p in limpio(significado).split(";") if p.strip()]
    if not partes:
        return ""
    clave = lambda s: set(re.findall(r"\w+", s.lower()))
    primero = clave(partes[0])
    resto = [p for p in partes[1:] if not clave(p) <= primero]
    return sin_comillas("; ".join([partes[0]] + resto))


def leer(ws):
    filas = list(ws.iter_rows(values_only=True))
    cab = [limpio(c) for c in filas[0]]
    return [dict(zip(cab, f)) for f in filas[1:] if f and f[0]]


def validacion(texto):
    """«Validada (hablantes) · raíz por verificar» → («Validada», «hablantes», True)."""
    t = limpio(texto)
    raiz = "raíz por verificar" in t
    t = t.split("·")[0].strip()
    m = re.match(r"^(.*?)\s*\((.*)\)$", t)
    nivel, origen = (m.group(1), m.group(2)) if m else (t, None)
    return nivel, origen, raiz


class Filtro:
    def __init__(self, minimo, privadas=()):
        self.aceptadas = NIVELES[minimo]
        self.fuera = Counter()
        self.privadas = {clave(x) for x in privadas}
        self.usadas = set()

    def privada(self, hoja, *claves):
        """True si la entrada está en la lista privada «no publicar»."""
        for c in claves:
            if c and clave(c) in self.privadas:
                self.usadas.add(clave(c))
                self.fuera[f"{hoja}: lista privada «no publicar»"] += 1
                return True
        return False

    def pasa(self, hoja, nivel):
        if nivel not in self.aceptadas:
            self.fuera[f"{hoja}: {nivel or 'sin validación'}"] += 1
            return False
        return True


def clave(t):
    return limpio(t).casefold()


def leer_privadas(ruta):
    lineas = Path(ruta).read_text(encoding="utf-8").splitlines()
    return [l.strip() for l in lineas if l.strip() and not l.strip().startswith("#")]


def ids_de(v):
    return [x.strip() for x in limpio(v).split("/") if x.strip()]


def fuente_fuera(fila):
    return limpio(fila.get("¿Fuente verificable en el proyecto?")).lower().startswith("no")


def primer_id(v):
    return limpio(v).split("/")[0].strip() or None


# ---------------------------------------------------------------- hojas
def exportar_vocabulario(wb, f):
    out = []
    for r in leer(wb["Diccionario por tema"]):
        if limpio(r.get("Tema")) == "Verbos":      # los verbos salen de su propia pestaña
            continue
        nivel, origen, raiz = validacion(r.get("Validación"))
        if not f.pasa("Diccionario", nivel):
            continue
        if f.privada("Diccionario", *ids_de(r.get("ID original"))):
            continue
        es = sin_duplicados(r.get("Significado"))
        if not es:
            f.fuera["Diccionario: sin significado"] += 1
            continue
        out.append({
            "id": primer_id(r.get("ID original")),
            "mz": mz(r.get("Mapuzugun (Azümchefe)")),
            "es": es,
            "tipo": limpio(r.get("Tipo")) or None,
            "contexto": limpio(r.get("Tema")) or None,
            "otras": limpio(r.get("Otras grafías")) or None,
            "ejemplo": mz(r.get("Ejemplo")) or None,
            "ejemplo_es": limpio(r.get("Traducción del ejemplo")) or None,
            "validacion": nivel,
            "origen": origen,
            "verificar": NOTA_RAIZ if raiz else None,
            "fuente_fuera": fuente_fuera(r),
        })
    return sorted(out, key=lambda x: x["mz"].lower())


def exportar_verbos(wb, f):
    out = []
    for r in leer(wb["Verbos"]):
        nivel, origen, raiz_duda = validacion(r.get("Validación"))
        if not f.pasa("Verbos", nivel):
            continue
        if f.privada("Verbos", *ids_de(r.get("ID original"))):
            continue
        lema = mz(r.get("Lema"))
        aclaracion = None
        m = re.match(r"^(\S+)\s*\((.*)\)$", lema)      # «afün (cocerse)»
        if m:
            lema, aclaracion = m.group(1), m.group(2)
        raiz = limpio(r.get("Raíz")).rstrip("-").strip()
        final_xl = limpio(r.get("Final de raíz")).lower()
        nota = NOTA_RAIZ if raiz_duda else None
        if final_xl == "vocal":
            final = "i" if raiz.endswith("i") else "vocal"
        elif final_xl == "vocal ü":
            final = "ü"
        elif final_xl == "consonante":
            final = "consonante"
        elif final_xl.startswith("consonante"):
            final, nota = "consonante", nota or NOTA_CAUSATIVO
        elif final_xl == "forma única":
            final, raiz, nota = "forma única", None, NOTA_UNICA
        else:
            final, nota = "por verificar", NOTA_RAIZ
        if not raiz or raiz == "—" or "/" in raiz:
            raiz_ok = None
        else:
            raiz_ok = raiz
        tipo = limpio(r.get("Tipo"))
        out.append({
            "id": primer_id(r.get("ID original")),
            "mz": lema.lower(),
            "aclaracion": aclaracion,
            "otras": limpio(r.get("Otras grafías")) or None,
            "raiz": raiz_ok,
            "raiz_dudosa": raiz if raiz and not raiz_ok and raiz != "—" else None,
            "final": final,
            "estado": limpio(r.get("Estado")) or None,
            "es": sin_duplicados(r.get("Significado")),
            "transitividad": None if tipo == "por verificar" else (tipo or None),
            "campo": limpio(r.get("Campo")) or None,
            "atestiguadas": mz(r.get("Formas atestiguadas")) or None,
            "ejemplo": mz(r.get("Ejemplo")) or None,
            "ejemplo_es": limpio(r.get("Traducción")) or None,
            "validacion": nivel,
            "origen": origen,
            "verificar": nota,
            "fuente_fuera": fuente_fuera(r),
        })
    return sorted(out, key=lambda x: x["mz"])


def exportar_sufijos(wb, f):
    out = []
    filas = leer(wb["Sufijos"])
    col_val = next(c for c in filas[0] if c.startswith("Validación"))
    for n, r in enumerate(filas, 1):
        nivel, origen, _ = validacion(r.get(col_val))
        if not f.pasa("Sufijos", nivel):
            continue
        out.append({
            "id": f"S{n:03d}",
            "morfema": limpio(r.get("Morfema")),
            "variantes": limpio(r.get("Alomorfos / otras grafías")) or None,
            "tipo": limpio(r.get("Categoría")) or None,
            "funcion": limpio(r.get("Función")),
            "base": limpio(r.get("Base")) or None,
            "formula": limpio(r.get("Fórmula")) or None,
            "segmentado": mz(r.get("Ejemplo segmentado")) or None,
            "ejemplo": mz(r.get("Ejemplo")) or None,
            "es": limpio(r.get("Traducción")) or None,
            "nota": mz(r.get("Notas")) or None,
            "validacion": nivel,
            "origen": origen,
            "verificar": None,
        })
    return out


def exportar_expresiones(wb, f):
    out = []
    for r in leer(wb["Expresiones y formas"]):
        nivel, origen, _ = validacion(r.get("Validación"))
        if not f.pasa("Expresiones", nivel):
            continue
        if f.privada("Expresiones", *ids_de(r.get("ID original"))):
            continue
        situacion = limpio(r.get("Situación"))
        if "POR CONFIRMAR" in situacion.upper():
            f.fuera["Expresiones: situación por confirmar"] += 1
            continue
        out.append({
            "id": primer_id(r.get("ID original")),
            "mz": mz(r.get("Expresión")),
            "es": sin_duplicados(r.get("Significado")),
            "situacion": situacion or None,
            "registro": limpio(r.get("Registro")) or None,
            "ejemplo": mz(r.get("Ejemplo / diálogo")) or None,
            "ejemplo_es": limpio(r.get("Traducción")) or None,
            "validacion": nivel,
            "origen": origen,
            "verificar": None,
        })
    return out


def exportar_reglas(wb, f):
    return [{
        "id": f"R{n:02d}",
        "ambito": limpio(r.get("Ámbito")),
        "regla": mz(r.get("Regla")),
        "contenido": mz(r.get("Contenido")),
        "fuente": limpio(r.get("Fuente")) or None,
    } for n, r in enumerate(leer(wb["Reglas validadas"]), 1)
        if not f.privada("Reglas", "regla: " + limpio(r.get("Regla")))]


def indice_practica(datos):
    """Índice liviano para PRÁCTICA (datos/practica.json).

    «palabras»: toda palabra en mapuzugun que aparece en una entrada sin dudas abiertas
    (la forma, su ejemplo y las formas atestiguadas de los verbos).
    «verbos»: [raíz, v | c, estado] de los verbos sin dudas, para reconocer sus formas
    regulares (-n, -ymi, -y; -ün, -imi, -i; con -le- / -küle- y con -la-).
    practica.js solo deja entrar a una sesión lo que este índice respalda."""
    def plano(t):
        t = re.sub(r"\([^)]*\)|«[^»]*»", " ", limpio(t).lower())
        return re.sub(r"[^a-zñü ]+", " ", t).split()
    palabras, verbos = set(), []
    for e in datos["vocabulario"] + datos["expresiones"]:
        if e.get("verificar"):
            continue
        for campo in ("mz", "ejemplo"):
            palabras.update(plano(e.get(campo)))
    for e in datos["verbos"]:
        if e.get("verificar"):
            continue
        for campo in ("mz", "ejemplo", "atestiguadas"):
            palabras.update(plano(e.get(campo)))
        if e.get("raiz") and e.get("final") in ("vocal", "consonante", "ü"):
            verbos.append([e["raiz"], "c" if e["final"] == "consonante" else "v", (e.get("estado") or "").replace("-", "")])
    return {"palabras": sorted(palabras), "verbos": verbos}


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="Exporta el Excel maestro (v6) a datos/*.json")
    ap.add_argument("maestro", help="Ruta al Excel maestro (.xlsx)")
    ap.add_argument("--minimo", choices=NIVELES, default="respaldada")
    ap.add_argument("--salida", default=str(RAIZ_REPO / "datos"))
    ap.add_argument("--informe", help="Archivo de texto con el detalle de lo que quedó fuera")
    ap.add_argument("--no-publicar", dest="no_publicar",
                    help="Lista privada de entradas que no van al sitio (por defecto: no-publicar.txt junto al Excel)")
    a = ap.parse_args()

    maestro = Path(a.maestro).expanduser()
    if not maestro.exists():
        sys.exit(f"No encuentro el archivo: {maestro}")
    wb = openpyxl.load_workbook(maestro, read_only=True, data_only=True)
    faltan = [h for h in HOJAS if h not in wb.sheetnames]
    if faltan:
        sys.exit("Este programa espera el Excel maestro v6. Faltan las pestañas: " + ", ".join(faltan))
    ruta_lista = Path(a.no_publicar).expanduser() if a.no_publicar else maestro.with_name("no-publicar.txt")
    if a.no_publicar and not ruta_lista.exists():
        sys.exit(f"No encuentro la lista «no publicar»: {ruta_lista}")
    privadas = leer_privadas(ruta_lista) if ruta_lista.exists() else []
    f = Filtro(a.minimo, privadas)

    datos = {
        "vocabulario": exportar_vocabulario(wb, f),
        "verbos": exportar_verbos(wb, f),
        "sufijos": exportar_sufijos(wb, f),
        "expresiones": exportar_expresiones(wb, f),
        "reglas": exportar_reglas(wb, f),
    }
    salida = Path(a.salida)
    salida.mkdir(parents=True, exist_ok=True)
    for nombre, lista in datos.items():
        (salida / f"{nombre}.json").write_text(
            json.dumps(lista, ensure_ascii=False, indent=1), encoding="utf-8")
    (salida / "practica.json").write_text(
        json.dumps(indice_practica(datos), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    leeme = limpio(next(wb["Leeme"].iter_rows(values_only=True))[0])
    meta = {
        "exportado": datetime.date.today().isoformat(),
        "maestro": leeme.split(".")[0],
        "grafemario": "Azümchefe",
        "criterio": sorted(NIVELES[a.minimo]),
        "conteos": {k: len(v) for k, v in datos.items()},
    }
    (salida / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"Exportado a {salida} (criterio: {', '.join(meta['criterio'])})")
    for k, v in meta["conteos"].items():
        print(f"  {k:12} {v:4} entradas")
    print(f"  inche → iñche: {sum(cambios_inche.values())} cambios (conviene corregirlos en el Excel)")
    if privadas:
        print(f"  Lista «no publicar»: {len(privadas)} líneas ({ruta_lista.name})")
        sin_uso = [x for x in privadas if clave(x) not in f.usadas]
        if sin_uso:
            print("  OJO: líneas de la lista que no calzaron con ninguna fila: " + "; ".join(sin_uso))
    else:
        print("  Lista «no publicar»: no hay (no se encontró no-publicar.txt junto al Excel)")
    print(f"  Filas fuera: {sum(f.fuera.values())}")
    for k, n in f.fuera.most_common():
        print(f"    {k}: {n}")

    if a.informe:
        lineas = ["# Filas que quedaron fuera"]
        lineas += [f"{k}: {n}" for k, n in f.fuera.most_common()]
        lineas += ["", "# inche → iñche"]
        lineas += [f"{k}  ×{n}" for k, n in sorted(cambios_inche.items())]
        Path(a.informe).write_text("\n".join(lineas), encoding="utf-8")
        print(f"  Informe: {a.informe}")


if __name__ == "__main__":
    main()
