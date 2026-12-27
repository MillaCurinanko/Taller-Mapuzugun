/* Reglas y preguntas de Súper Pichi Palin. Sin dibujo ni sonido: se puede probar aparte. */
(function(G){
'use strict';
/* Pichi parte en el 0. Adelante están 1, 2, 3 y 4; atrás, -1, -2, -3 y -4. */
const META=3;
/* Las etapas. Cada una se pone más difícil en tres cosas a la vez: segundos, alternativas y qué pasa al perder la pali.
   seg y op: por puesto (at = los de atrás). raya: puestos en que perder la pali es raya en contra al tiro.
   oye: qué parte de las preguntas se responde escuchando.
   Segunda vuelta. esc: cuántas veces hay que reconocer cómo se escribe lo que se oyó. arma: cuántas veces hay que ordenar
   la frase que se oyó. eq: cuántas personas o animales juegan con Pichi; cada quien recupera la pali una vez. */
const ETAPAS=[
  {id:'wenhuy',seg:{1:10,2:6,3:3,4:2,at:8},op:{1:4,2:3,3:3,4:2,at:3},raya:[-3,-4],oye:.42},
  {id:'narki',seg:{1:9,2:5,3:3,4:2,at:7},op:{1:4,2:4,3:3,4:2,at:3},raya:[-1,-2,-3,-4],oye:.42},
  {id:'unum',seg:{1:8,2:5,3:3,4:2,at:6},op:{1:4,2:4,3:3,4:2,at:4},raya:[3,4,-1,-2,-3,-4],oye:.8},
  {id:'zanwe',seg:{1:7,2:4,3:3,4:2,at:6},op:{1:4,2:4,3:4,4:2,at:4},raya:[1,2,3,4,-1,-2,-3,-4],oye:.5},
  {id:'lhafkenh',seg:{1:9,2:5,3:3,4:2,at:7},op:{1:4,2:4,3:3,4:2,at:4},raya:[3,4,-1,-2,-3,-4],oye:.6,esc:.5,arma:0,eq:0},
  {id:'mawiza',seg:{1:8,2:5,3:3,4:2,at:6},op:{1:4,2:4,3:4,4:2,at:4},raya:[2,3,4,-1,-2,-3,-4],oye:.6,esc:.25,arma:.7,eq:1},
  {id:'lewfu',seg:{1:7,2:5,3:3,4:2,at:6},op:{1:4,2:4,3:4,4:3,at:4},raya:[1,2,3,4,-1,-2,-3,-4],oye:.6,esc:.45,arma:.5,eq:2},
  {id:'waria',seg:{1:6,2:4,3:3,4:2,at:5},op:{1:4,2:4,3:4,4:3,at:4},raya:[1,2,3,4,-1,-2,-3,-4],oye:.6,esc:.45,arma:.7,eq:3},
  {id:'kom',seg:{1:6,2:4,3:3,4:2,at:5},op:{1:4,2:4,3:4,4:3,at:4},raya:[1,2,3,4,-1,-2,-3,-4],oye:.6,esc:.45,arma:.7,eq:4}
];
/* las comidas del mizawün: se abre una por cada etapa ganada con palabras distintas */
const COMIDAS=14;
const cuentaComidas=w=>{let n=0;for(const e in w)for(const t in w[e])if(w[e][t][0])n++;return n};
/* una frase en fichas: sin signos y en minúscula, salvo los nombres propios */
const NOMBRES=['Santiago'];
const fichas=mz=>mz.replace(/[¡!¿?.,;:«»…]/g,' ').trim().split(/\s+/).map(x=>NOMBRES.includes(x)?x:x.toLowerCase());
const llano=i=>fichas(i.mz).join(' ');
/* qué tan distintas se ven dos palabras escritas: 0 = iguales */
function lejos(a,b){a=a.toLowerCase();b=b.toLowerCase();let f=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(f[j]+1,n[j-1]+1,f[j-1]+(a[i-1]===b[j-1]?0:1));f=n}return f[b.length]/Math.max(a.length,b.length)}
const de=(t,pos)=>pos<0?t.at:t[pos];
const SEG=ETAPAS[0].seg,OPC=ETAPAS[0].op;
/* qué pasa al responder frente al rival «pos» */
function paso(pos,ok,et){
  et=et||ETAPAS[0];
  if(ok){if(pos===4)return{t:'raya'};return{t:'pasa',a:pos===-1?1:pos+1}}
  if(et.raya.includes(pos))return{t:'contra',burla:Math.abs(pos)===4};
  /* 1→-1 (uno), 2→-2 (tres), 3→-3 (cinco), 4→-4 (siete); -1→-3 y -2→-4 */
  return{t:'atras',a:pos>0?-pos:pos-2};
}
/* Los premios de un partido. Cada acierto da un yiwig kofke. Cuatro seguidos (una raya limpia) llenan un jarro de muzay.
   Con dos jarros Pichi junta kuyfi newen: si le van a quitar la pali, aguanta una vez. */
class Premios{
  constructor(newen){this.kofke=0;this.sorbos=0;this.muzay=0;this.newen=!!newen;this.limpia=true;this.limpias=0;this.seguidas=0}
  bien(){const r={kofke:1,muzay:false,newen:false};this.seguidas++;this.sorbos++;
    if(this.sorbos===4){this.sorbos=0;r.muzay=true;r.kofke+=2;this.muzay++;if(this.muzay===2){this.muzay=0;if(!this.newen){this.newen=true;r.newen=true}else r.kofke+=3}}
    this.kofke+=r.kofke;return r}
  /* devuelve true si el kuyfi newen aguantó el golpe */
  mal(){this.seguidas=0;this.sorbos=0;this.limpia=false;if(this.newen){this.newen=false;return true}return false}
  raya(){const l=this.limpia,k=3+(l?2:0);this.kofke+=k;if(l)this.limpias++;else this.limpias=0;const doble=this.limpias===2;if(doble){this.kofke+=5;this.limpias=0}this.limpia=true;return{limpia:l,doble,kofke:k+(doble?5:0)}}
  contra(){this.limpia=true;this.limpias=0}
}
/* cada cuántos yiwig kofke se abre un color para la ropa */
const COLORES=[0,25,60,100,150,210,280];
const baraja=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const PERSONAS=[{mz:'iñche',es:'yo',p:'iñche'},{mz:'eymi',es:'tú',p:'eymi'},{mz:'fey',es:'él o ella',p:'fey'}];

/* Un mazo por partido: diez elementos, los que más cuestan primero. */
class Mazo{
  constructor(tema,fallas,rnd,et){
    this.et=et||ETAPAS[0];this.r=rnd||Math.random;this.tema=tema;this.n=0;this.vistos=new Map();this.pend=[];this.ult=[];this.fallos=new Map();
    const f=fallas||{},peso=i=>(f[i.k]||0)*1.2+this.r();
    const orden=tema.i.slice().map(i=>[peso(i),i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
    const corto=i=>i.mz.length<=17&&i.es.length<=22;let m=[];const falladas=orden.filter(i=>f[i.k]).slice(0,4);m=falladas.slice();
    const resto=baraja(orden.filter(i=>!falladas.includes(i)),this.r);
    /* siempre van algunas cortas: en el 3 y el 4 hay muy poco tiempo para leer */
    for(const i of [...resto.filter(corto).slice(0,4),...resto]){if(m.length>=(tema.q&&tema.q.length?7:10))break;if(m.some(x=>x.mz===i.mz||x.es===i.es))continue;m.push(i)}
    if(tema.q&&tema.q.length){const vs=[...new Set(tema.q.map(x=>x.v))],v=vs[Math.floor(this.r()*vs.length)];m=m.concat(tema.q.filter(x=>x.v===v))}
    this.mazo=baraja(m,this.r);this.nuevos=this.mazo.slice();
  }
  elige(pos){
    const no=i=>this.ult.includes(i.k),corto=i=>i.p||(i.mz.length<=17&&i.es.length<=22);
    if(pos>=3){
      /* 3 y 2 segundos: solo algo que ya salió en este partido */
      let c=[...this.vistos.values()].map(v=>v.i).filter(i=>corto(i)&&!no(i));
      if(!c.length)c=[...this.vistos.values()].map(v=>v.i).filter(i=>corto(i)&&i.k!==this.ult[this.ult.length-1]);
      if(!c.length)c=[...this.vistos.values()].map(v=>v.i).filter(i=>i.k!==this.ult[this.ult.length-1]);
      if(c.length){c.sort((a,b)=>this.vistos.get(a.k).veces-this.vistos.get(b.k).veces||this.r()-.5);return c[Math.floor(this.r()*Math.min(3,c.length))]}
    }
    const p=this.pend.findIndex(x=>this.n-x.n>=2&&!no(x.i));if(p>=0)return this.pend.splice(p,1)[0].i;
    if(this.nuevos.length){const i=this.nuevos.shift();return i}
    const c=this.mazo.filter(i=>!no(i));return c[Math.floor(this.r()*c.length)];
  }
  pregunta(pos,sinVoz){
    const i=this.elige(pos),largo=i.mz.length>17,nop=de(this.et.op,pos)-(this.et.esc&&pos>=3&&largo&&!i.p?1:0),v=this.vistos.get(i.k)||{i,veces:0,tipo:null};this.n++;
    let tipo;
    const E=this.et,fs=!i.p&&E.arma&&pos<3?fichas(i.mz):[];
    if(i.p)tipo='quien';
    else if(fs.length>=3&&fs.length<=6&&v.tipo!=='arma'&&this.r()<E.arma)tipo='arma';
    else if(E.esc&&v.tipo!=='escribe'&&this.r()<E.esc)tipo='escribe';
    else if(v.tipo)tipo=v.tipo==='dice'?'oye':this.r()<Math.max(0,this.et.oye-.42)*1.7?'oye':'dice';else tipo=this.r()<1-this.et.oye?'dice':'oye';
    v.veces++;v.tipo=tipo;this.vistos.set(i.k,v);this.ult.push(i.k);if(this.ult.length>2)this.ult.shift();
    const q={i,tipo,pos,seg:de(this.et.seg,pos),voz:tipo!=='dice'};
    if(tipo==='arma'){
      /* ordenar lo que se oyó: hay más segundos, según cuántas fichas son */
      let f=fs,k=0;do{f=baraja(fs,this.r)}while(f.join()===fs.join()&&k++<20);
      q.sol=fs;q.fichas=f;q.seg=6+fs.length;q.op=[{t:i.mz,mz:true,ok:true},{t:'',mz:true,ok:false}];
    }else if(tipo==='escribe'){
      /* las otras son palabras del banco que se escriben parecido, no palabras mal escritas */
      const D=[],cortas=x=>pos<3||x.mz.length<=17,L=this.tema.i.filter(x=>!x.p&&x.k!==i.k&&x.mz!==i.mz&&x.es!==i.es&&!(i.g&&x.g===i.g)&&cortas(x)).map(x=>[lejos(x.mz,i.mz)+this.r()*.12,x]).sort((a,b)=>a[0]-b[0]);
      for(const[,x]of L){if(D.length>=Math.max(2,nop)-1)break;if(![i,...D].some(d=>llano(d)===llano(x)))D.push(x)}
      q.op=baraja([i,...D],this.r).map(x=>({t:llano(x),mz:true,ok:x===i}));
    }else if(tipo==='quien'){
      let ps=PERSONAS;if(nop===2){const otra=baraja(PERSONAS.filter(p=>p.p!==i.p),this.r)[0];ps=PERSONAS.filter(p=>p.p===i.p||p===otra)}
      q.op=ps.map(p=>({t:p.mz,s:p.es,p:p.p,mz:true,ok:p.p===i.p}));
    }else{
      const mz=tipo==='dice',ocup=new Set([i.es,i.mz]),D=[];
      const sirve=x=>!x.p&&x.k!==i.k&&!(i.g&&x.g===i.g)&&!ocup.has(x.es)&&!ocup.has(x.mz)&&!D.some(d=>d.es===x.es||d.mz===x.mz);
      const corto=x=>pos<3||(x.mz.length<=17&&x.es.length<=22);
      const pone=l=>{for(const x of baraja(l,this.r)){if(D.length>=Math.max(2,nop)-1)return;if(sirve(x))D.push(x)}};
      /* primero las del mismo tipo que ya se vieron: así hay que reconocerlas, no descartarlas */
      pone(this.mazo.filter(x=>x.c===i.c&&corto(x)&&this.vistos.has(x.k)).slice(0,2));pone(this.tema.i.filter(x=>x.c===i.c&&corto(x)));pone(this.tema.i.filter(corto));
      q.op=baraja([i,...D],this.r).map(x=>({t:mz?x.mz:x.es,mz,ok:x===i}));
    }
    return q;
  }
  anota(q,ok){if(!ok){this.pend.push({i:q.i,n:this.n});this.fallos.set(q.i.k,q.i)}}
}
/* «Todo mezclado» */
function mezcla(temas){const v=new Set(),i=[];for(const t of temas)for(const x of t.i){if(v.has(x.mz))continue;v.add(x.mz);i.push(x)}return{id:'todo',mz:'Kom',es:'Todo mezclado',i,q:temas.flatMap(t=>t.q||[])}}
const API={SEG,OPC,META,ETAPAS,COMIDAS,cuentaComidas,fichas,lejos,COLORES,Premios,paso,Mazo,mezcla,PERSONAS};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.Reglas=API;
})(typeof window!=='undefined'?window:globalThis);
