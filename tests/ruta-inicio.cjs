const vm=require('vm'),fs=require('fs'),assert=require('assert');
function run(mem){
 let elements={}; const el=()=>({style:{},setAttribute(k,v){this[k]=v},querySelector(s){return this.i||(this.i=el())}});
 const ctx={window:{KM:{lee:(k,d)=>mem}}, document:{querySelector:s=>elements[s]||(elements[s]=el()),addEventListener(){}}, localStorage:{}, navigator:{}};
 ctx.KM=ctx.window.KM;
 vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../inicio.js'),'utf8'),ctx);
 return elements;
}
let r=run({}); assert(r['#sigue'].href.includes('b1-guia-1'));assert(r['#sigue-seccion'].textContent.includes('Sesión 1'));
r=run({g1:{ses:{1:[1,1],2:[1,1],3:[1,1],4:[1,1]}}});assert(r['#sigue'].href.includes('b1-guia-2'));assert(r['#sigue-barra'].i.style.width==='50%');
r=run({g1:{ses:{1:[1,1],2:[1,1],3:[1,1],4:[1,1]}},g2:{ses:{5:[1,1],6:[1,1],7:[1,1],8:[1,1]}}});assert(r['#sigue'].href==='basico.html');assert(r['#sigue-barra'].i.style.width==='100%');
console.log('PASS home: new student, first guide completed, all available sessions completed');
