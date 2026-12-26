// Desde la raíz del proyecto, ejecutar node tests/materiales-b1.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const raiz = path.join(__dirname, '..');
const leer = p => fs.readFileSync(path.join(raiz, p), 'utf8');
const existe = p => assert(fs.existsSync(path.join(raiz,p)), 'Falta '+p);
const guias = JSON.parse(leer('datos/basico1.json')).guias;
const actividades=JSON.parse(leer('datos/actividades.json'));
assert.equal(actividades.length,15);
for (const preguntas of actividades) {
  assert(preguntas.length>=2);
  for(const [p,...ops] of preguntas) assert(p && ops.length===3 && new Set(ops).size===3);
}
for (const f of JSON.parse(leer('audios/frases.json')).frases) existe('audios/'+f.archivo);
const sesiones = guias.flatMap(g=>g.taller);
assert.deepEqual(sesiones.map(s=>s.n), Array.from({length:15},(_,i)=>i+1));
// El cuaderno sigue disponible durante la revisión de las guías.
assert.deepEqual(fs.readdirSync(path.join(raiz,'guias/basico-1')).filter(n=>n.endsWith('.pdf')),['cuaderno.pdf']);
assert(leer('estudio.html').includes('guias/basico-1/cuaderno.pdf'));
for (const f of ['iney.html','marco.js']) assert(leer(f).includes('mailto:cristian.milla89@gmail.com'));
const faltan = [];
let turnos = 0;
for (const g of guias) {
  existe('b1-guia-'+g.n+'.html');
  assert(!g.pdf);
  assert.doesNotMatch(leer('b1-guia-'+g.n+'.html'),/ap-pdf|guia-[^"]+\.pdf/i);
  for (const s of g.taller) {
    assert.equal(s.g, g.n);
    assert(s.meta && s.pista && s.clave && s.logro && s.ejercicio && s.dupla);
    for (const t of s.escena) {
      turnos++;
      assert(t.mz && t.es);
      existe('img/guia/'+t.quien.toLowerCase().replace('ü','u')+'.jpg');
      if (t.a) existe('audios/'+t.a);
      else faltan.push([s.n,t.quien,t.mz]);
    }
  }
}
assert(!leer('sesion.js').includes('Autoevaluación'));
assert(!leer('estudio.html').includes('tandas.html'));
assert(!leer('iney.html').includes('Fotos de mi camino'));
assert(!leer('herramientas.html').includes('Imagen pendiente'));
for (const f of fs.readdirSync(raiz).filter(f=>/\.(?:html|js|css)$/.test(f))) {
  const contenido = leer(f);
  assert.doesNotMatch(contenido,/clases\.html|clases\/kimeltun-|img\/(?:kimeltun|afafan|feley|fotx)\.webp|fiest[oó]foro/i, f);
  if (!f.endsWith('.html')) continue;
  for (const [,u] of contenido.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(?:https?:|#|mailto:|data:)/i.test(u)) continue;
    existe(u.split(/[?#]/)[0]);
  }
}
const base = leer('sw.js').split('const BASE = [')[1].split('];')[0];
for (const [,f] of base.matchAll(/'([^']+)'/g)) existe(f);
console.log(guias.length,'guías,',sesiones.length,'sesiones,',turnos,'turnos,',faltan.length,'turnos sin audio. Enlaces y caché verificados.');
assert.deepEqual(guias.map(g=>g.taller.length),[4,4,4,3]);
assert.equal(actividades.flat().length,38);
// La gramática se explica, pero no se pregunta en las alternativas (Cristian, 25 dic. 2026).
for (const p of [...actividades.flat().map(q=>q[0]),...guias.flatMap(g=>g.test.map(q=>q.p))]) assert.doesNotMatch(p,/indicativo|terminaci|sufijo|ra[ií]z|negaci|niegas|tercera persona|-\w+-|par de letras/i);
for (const s of sesiones) {
  assert(s.concepto && s.observa && s.ejemplos.length>=3 && s.practica.length>=2);
  for (const e of [...s.ejemplos,...s.verbos||[]]) {
    assert(e.mz && e.es);
    if(e.a) existe('audios/'+e.a);
  }
  if(s.comentarios) assert.equal(s.comentarios.length,actividades[s.n-1].length);
}
// Sesión 1: una explicación y un audio por letra, y ejercicios solo con lo que ahí se enseña (Cristian, 25 dic. 2026).
const uno=sesiones[0];
assert.deepEqual(uno.ejemplos.map(e=>e.letra),['ü','r','g','tx','z','f']);
assert(uno.ejemplos.every(e=>e.explica && e.a) && uno.escena.every(t=>t.a) && uno.modelo.a && uno.contexto);
// La f no se pregunta: está solo porque cambia según el lugar (feley, beley).
assert.deepEqual(uno.oido.map(o=>o[0]).sort(),uno.ejemplos.filter(e=>e.letra!=='f').map(e=>e.mz).sort());
existe(uno.escena[2].imagen[0]); assert(uno.escena[2].imagen[1] && uno.contexto.includes('casa'));
for(const [mz,ok,...otras] of uno.oido){ assert(mz.includes(ok)); assert(otras.slice(0,2).every(o=>!mz.includes(o)),mz); }
assert.deepEqual(guias[0].items.filter(x=>x.p==='I').map(x=>x.mz),['ülkantun','ruka','lamgen','txipantu','zugun','¿Chumgechi pigey tüfa mapuzugun mew?','¿Kelluafen?']);
assert(!leer('sesion.js').includes('Grabarme'));
assert.equal(sesiones[2].pronombres.length,3);
assert.equal(sesiones[2].verbos.length,3);
assert(sesiones[3].pista.includes('indicativo'));
assert.equal(actividades[2][1][1],'Iñche ka kümelkalen.');
assert.equal(actividades[2][2][1],'Iñche kümelkalen.');
assert.deepEqual(actividades[4].slice(0,3).map(p=>p[1]),['¿Iney pigeymi?','Iñche ta Kuche pigen.','Fey Kuche pigey.']);
assert.doesNotMatch(leer('iney.html'),/Mi camino|t-camino|Soy mapuche, trabajador/);
assert.equal(leer('iney.html').match(/class="tr-es"/g).length,5);
const archivos=new Set(JSON.parse(leer('audios/frases.json')).frases.map(f=>f.archivo));
assert.deepEqual(archivos,new Set(JSON.parse(leer('audios/lista.json'))));
for(const f of ['estudio.html','practica.html','index.html','iney.html','sesion.html',...guias.map(g=>'b1-guia-'+g.n+'.html')]){
  assert.doesNotMatch(leer(f),/href="(?:guion|tandas|basico|guia-\d)\.html|Imagen pendiente|cuaderno de conversación/i);
}
const turnosDispo=sesiones.flatMap(s=>s.escena.filter(t=>t.a));
for(const s of sesiones) assert(s.escena.some(t=>t.a) || s.n===5);
for(const g of guias) {
  const partes=g.partes.flatMap(p=>p.s.match(/\d+/g).map(Number));
  assert.deepEqual([...new Set(partes)].sort((a,b)=>a-b),g.taller.map(s=>s.n));
}
// Iney am ta iñche: solo las dos fotos elegidas por Cristian, y llowün se escribe con ll-.
assert.deepEqual(fs.readdirSync(path.join(raiz,'img/iney')).sort(),['cristian-conversatorio.webp','cristian-mesa.webp']);
assert.doesNotMatch(leer('iney.html'),/yow/i);
console.log(actividades.flat().length,'preguntas,',turnosDispo.length,'turnos con audio y',archivos.size,'grabaciones disponibles.');
