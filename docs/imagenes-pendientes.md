# Imágenes pendientes

Estas imágenes son ilustraciones, no esquemas. No se pueden hacer bien en SVG, así que en el sitio queda un marco de witxal en su lugar. Cuando estén listas, cambia el `<div class="marco-witxal" …>` por un `<img>` y agrega el archivo a la lista `BASE` de `sw.js` (y sube `VERSION`).

## Formato

- **Archivo:** WebP, calidad 80. Nombre en minúsculas y sin tildes, en `img/ilustraciones/`.
- **Tamaño:** 800 × 600 px (4:3). En el celular se ve a unos 340 px de ancho.
- **Estilo**, el mismo de `img/fondos/` (araucarias, estrella, portada):
  - acuarela suave sobre papel de lino claro (#F3EFE4);
  - trazo azul tinta (#0A2D8F) y toques ocre (#B08A3E) y amarillo (#F2B705);
  - sin texto dentro de la imagen.
- **Colores reservados:** no uses rojo, azul eléctrico ni verde como color principal. El sitio los reserva para iñche, eymi y fey.
- **Personas:** sin rostros detallados. Nada que imite a una persona real ni a un pueblo de forma estereotipada.

Prompt base para Gemini (agrega la escena de cada fila):

> Ilustración en acuarela suave sobre papel de lino claro, trazo azul tinta y toques ocre y amarillo, estilo sencillo y cálido, mucho espacio en blanco, sin texto, formato 4:3. Escena: …

## Guía 1 · Chalin, sección I (cuatro sonidos)

| Archivo esperado | Lugar | Escena para el prompt |
|---|---|---|
| `img/ilustraciones/ulkantun.webp` | `guia-chalin.html`, tarjeta «ü · ülkantun» | Manos tocando un kultxug con su baqueta, vistas de cerca, sin rostro. |
| `img/ilustraciones/lamgen.webp` | `guia-chalin.html`, tarjeta «g · lamgen» | Dos manos que se saludan con las palmas juntas, como en el mari mari. |
| `img/ilustraciones/txayenko.webp` | `guia-chalin.html`, tarjeta «tx · txayenko» | Una cascada en un bosque de coigües y helechos. |
| `img/ilustraciones/rali.webp` | `guia-chalin.html`, tarjeta «r · rali» | Un plato de madera (rali) sobre una mesa, con pan. |

## Clases (`clases.html`, sonidos del Kimeltun)

| Archivo esperado | Escena para el prompt |
|---|---|
| `img/ilustraciones/txegul.webp` | Un queltehue (txegül) parado en el pasto. |
| `img/ilustraciones/txawun.webp` | Un círculo de sillas al aire libre bajo un árbol, listo para un encuentro, sin personas. |
| `img/ilustraciones/kultxug.webp` | Un kultxug apoyado sobre una manta tejida. |

`img/ilustraciones/txayenko.webp` (la cascada) sirve también para la tarjeta de clases.

## Lo que ya está hecho en SVG (etapa 5)

En `img/esquemas/`:

- `sonidos.svg`: tabla grande de ü, g y tx (Guía 1).
- `chalin-roles.svg`: tarjetas de rol del chalin (Guía 1).
- `tuwun-mulen.svg`: mapa simple del tuwün y el mülen (Guía 2).
- `visita.svg`: escena de la visita con mate y pan, sin personas (Guía 4).

El árbol familiar de la Guía 3 se dibuja en el navegador, con ● ■ ▲.

## Imágenes que no se usaron

`img/gato-*.jpg` y `img/gatos-chalin.jpg` son memes de internet. Tienen marcas de agua de terceros y escriben con la grafía antigua («inche ta pangi pigen»). No son las imágenes de Gemini y no tienen licencia, así que no se usan en el sitio. Cristian decide si se borran del repositorio.

Las imágenes hechas en Gemini para el proyecto no aparecieron en el repositorio, en su historial ni en `/mnt/attach`.
