// Desde la raíz del proyecto, ejecutar node tests/materiales-b1.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const raiz = path.join(__dirname, '..');
const leer = p => fs.readFileSync(path.join(raiz, p), 'utf8');
const existe = p => assert(fs.existsSync(path.join(raiz,p)), 'Falta '+p);
const guias = JSON.parse(leer('datos/basico1.json')).guias;
const lineas = JSON.parse(leer('docs/guion-grabacion-b1.json')).lineas;
const sesiones = guias.flatMap(g=>g.taller);
assert.deepEqual(sesiones.map(s=>s.n), Array.from({length:15},(_,i)=>i+1));
assert.equal(new Set(lineas.map(l=>l.id)).size, lineas.length);
assert.equal(new Set(lineas.map(l=>l.archivo)).size, lineas.length);
const faltan = [];
let turnos = 0;
for (const g of guias) {
  existe('b1-guia-'+g.n+'.html');
  for (const pdf of Object.values(g.pdf)) existe(pdf);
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
const previstas = lineas.filter(l=>l.pendiente).flatMap(l=>l.sesiones.map(n=>[n,l.voz,l.mz]));
assert.deepEqual(faltan.sort(),previstas.sort());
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
console.log(guias.length,'guías,',sesiones.length,'sesiones,',turnos,'turnos,',faltan.length,'tomas pendientes en el cuaderno. Enlaces y caché verificados.');
