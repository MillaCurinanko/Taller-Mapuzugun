// Desde la raíz del proyecto: node tests/ruta-inicio.cjs. Prueba la ruta y el avance (avance.js).
const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const read = p => fs.readFileSync(require('node:path').join(__dirname, '..', p), 'utf8');
const html = read('index.html');
assert(html.indexOf('id="primera"') < html.indexOf('reclamación lingüística<'));
// La portada presenta el espacio (Wiñokintun) y Básico 1 es uno de sus materiales
assert.match(html, /<h1[^>]*>Wiñokintun/);
assert(html.indexOf('id="t-guias"') < html.indexOf('Básico 1</h3>'));
assert(!html.includes('grafemario'));
const nueva = (mem = {}) => {
  const datos = { 'km-b1': JSON.stringify(mem) }, window = {};
  vm.runInNewContext(read('avance.js'), { window, localStorage: { getItem: k => datos[k] ?? null, setItem: (k, v) => { datos[k] = v; } } });
  return { Ruta: window.Ruta, mem: () => JSON.parse(datos['km-b1']) };
};
const igual = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);

// Los títulos y metas de avance.js son los mismos de datos/basico1.json
const taller = JSON.parse(read('datos/basico1.json')).guias.flatMap(g => g.taller);
igual(nueva().Ruta.SESIONES.map(s => [s.n, s.g, s.t, s.meta]), taller.map(s => [s.n, s.g, s.t, s.meta]));

// Lo completado antes de los cuatro pasos sigue completo, y toca la siguiente
for (let hechas = 0; hechas <= 15; hechas++) {
  const m = {};
  for (const s of taller.slice(0, hechas)) (m['g' + s.g] ??= { ses: {} }).ses[s.n] = [1, 2];
  const f = nueva(m).Ruta.foto();
  assert.equal(f.hechas, hechas);
  assert.equal(f.ahora?.n, taller[hechas]?.n);
  assert.equal(f.empezo, hechas > 0);
}

// Una sesión nueva se completa solo con los cuatro pasos, aunque los ejercicios escriban su puntaje
const { Ruta, mem } = nueva();
igual(Ruta.abre(3), [0, 0, 0, 0]);
Ruta.marca(3, 2);
const conPuntaje = mem(); conPuntaje.g1.ses = { 3: [7, 8] };
const otra = nueva(conPuntaje).Ruta;
igual(otra.pasos(3), [0, 0, 1, 0]);
assert.equal(otra.foto().hechas, 0);
assert.equal(otra.foto().ahora.n, 3);
for (const k of [0, 1, 3]) otra.marca(3, k);
assert.equal(otra.foto().hechas, 1);
assert.equal(otra.foto().ahora.n, 4);
console.log('Ruta, continuación y cuatro pasos correctos en los 16 estados de Básico 1.');
