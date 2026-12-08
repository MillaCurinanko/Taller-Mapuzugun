# Audios

Aquí van los audios grabados por Cristian o por hablantes que lo autoricen. **No se usa voz sintética.**

El guion de grabación está en la página `guion.html` del sitio: muestra cada frase de la práctica,
el nombre exacto que debe tener su archivo y cuáles faltan.

1. Graba una frase por archivo y guárdala con el nombre del guion, en `.mp3` o `.m4a`
   (mono, 64 a 96 kbps es suficiente). Ejemplo: `mari-mari-kom-pu-che.mp3`.
2. Agrega el nombre del archivo a `lista.json`, por ejemplo: `["mari-mari-kom-pu-che.mp3"]`.
3. Sube el número de `VERSION` en `sw.js` para que los celulares descarguen los audios nuevos
   y funcionen sin conexión.

Mientras un audio no exista, el sitio muestra «audio pendiente» y pide leer la frase en voz alta.
