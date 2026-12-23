const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const read = p => fs.readFileSync(require('node:path').join(__dirname, '..', p), 'utf8');
const html = read('index.html');
const guias = JSON.parse(read('datos/basico1.json')).guias;
assert.match(html, /id="sigue-barra"[^>]*>\s*<i /);
assert(html.indexOf('reclamación lingüística') < html.indexOf('id="t-guias"'));
assert(!html.includes('grafemario'));
const ss = guias.flatMap(g=>g.taller);
assert.deepEqual(ss.map(s=>s.n),Array.from({length:15},(_,i)=>i+1));
for(let hechas=0;hechas<=15;hechas++){
 const mem = {}, dom={};
 for(const s of ss.slice(0,hechas)) (mem['g'+s.g]??={ses:{}}).ses[s.n]=[1,2];
 const KM={lee:()=>mem};
 vm.runInNewContext(read('inicio.js'),{KM,window:{KM},document:{querySelector(sel){
    assert(html.includes('id="'+sel.slice(1)+'"'),sel);
    return dom[sel]??={setAttribute(k,v){this[k]=v},querySelector(s){assert.equal(sel,'#sigue-barra');assert.equal(s,'i');return this.i={style:{}}}};
 },addEventListener(){}}});
 const current=ss[hechas];
 assert.equal(dom['#avance'].hidden,!hechas);
 assert.equal(dom['#sigue'].href,current?'b1-guia-'+current.g+'.html#t-ruta':'estudio.html');
 if(current) assert(dom['#sigue-seccion'].textContent.includes(current.t));
 assert.equal(dom['#sigue-barra'].i.style.width,hechas/15*100+'%');
 assert.equal(dom['#sigue-barra']['aria-valuemax'],'15');
}
console.log('Inicio, continuación y cierre correctos en los 16 estados de Básico 1.');
