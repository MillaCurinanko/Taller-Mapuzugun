# Audios

Aquí van los audios grabados por Cristian o por hablantes que lo autoricen. **No se usa voz sintética.**

El guion de grabación está en la página `guion.html` del sitio: muestra cada frase de la práctica,
el nombre exacto que debe tener su archivo y cuáles faltan.

1. Graba una frase por archivo y guárdala con el nombre del guion, en `.mp3` o `.m4a`
   (mono, 64 a 96 kbps es suficiente). Ejemplo: `mari-mari-kom-pu-che.mp3`.
2. Agrega el nombre del archivo a `lista.json`, por ejemplo: `["mari-mari-kom-pu-che.mp3"]`.
3. Sube el número de `VERSION` en `sw.js` para que los celulares descarguen los audios nuevos
   y funcionen sin conexión. Los audios se guardan en una caja aparte (`AUDIOS` en `sw.js`) que no se borra
   con cada versión: el celular solo baja los que le faltan. Si reemplazas una grabación que ya estaba
   (mismo nombre de archivo), cambia también `AUDIOS` para que se bajen todos otra vez.

Mientras un audio no exista, el sitio muestra «audio pendiente» y pide leer la frase en voz alta.

## Audios de las guías

`frases.json` dice qué frase dice cada archivo (con el código del guion de grabación de la guía, por ejemplo `C05`).
Las guías ponen un botón para escuchar junto a cada frase que tenga audio, y la práctica usa la misma grabación
cuando una tarea dice la misma frase. Una pregunta y una afirmación con las mismas palabras son audios distintos
(`kumelkaleymi.mp3` es la pregunta; `kumelkaleymi-afirma.mp3`, la afirmación).

Guía 1: grabada por Cristian el 18 de diciembre de 2026 y grabada de nuevo esa misma noche, con mejores tonos
(dos archivos). Los cortes por código y el informe de la grabación nueva están en `audios-guias/guia-1/cortes-v2/`;
los de la primera, en `audios-guias/guia-1/cortes/`. Tomas repetidas en la nueva: B01, B03 y C11 (vale la segunda).
En `guion.html` está la lista «Audios grabados de la Guía 1» para escuchar cada uno y revisar que calce con su frase.

Palabras de la app (P01 a P81): grabadas por Cristian el 18 de diciembre de 2026 en dos tandas y cortadas por pausas
(cortes e informe en `audios-guias/app-palabras/cortes/`). Cubren todas las tareas de la práctica. Las frases con espacio
(«Iñche ___ pigen») se grabaron con el ejemplo de Sayen, el personaje de la Guía 2; en `frases.json` el campo `practica`
dice a qué tareas sirve cada una. El buscador de Estudio también pone el botón ▶ en las entradas que tienen voz.

Vocabulario por tema (V01 a V99): grabado por Cristian el 18 de diciembre de 2026 en dos tandas
(cortes e informe en `audios-guias/vocabulario/cortes/`). Son palabras sueltas validadas del banco de datos:
suenan en el buscador de Estudio y en las guías donde aparece la misma palabra.

Frases de las guías 2 a 4 (G10 a G41): grabadas por Cristian el 18 de diciembre de 2026 (tanda 5). G01 a G09 quedan fuera
(decisión de Cristian: al principio de esa tanda hay tomas repetidas). `chumgelu-pregunta.mp3` es «¿Chumgelu?»; `chumgelu.mp3`, la palabra suelta.

Verbos conjugados (K01 a K60): grabados por Cristian el 18 de diciembre de 2026 en cuatro archivos: 60 verbos,
cada uno con iñche, eymi y fey, afirmativo y con -la- (360 formas; cortes e informe en `audios-guias/verbos/cortes/`).
Retomas: K01 (vale la primera toma, la única completa), K02 y K09 (vale la segunda). Las 27 formas que ya tenían
audio conservan el anterior. El conjugador (`conjugar.html`) pone ▶ junto a cada forma grabada.
