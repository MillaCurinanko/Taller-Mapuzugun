/* Súper Pichi Palin · escena, reloj y pantallas */
(function(){
'use strict';
const $=s=>document.querySelector(s),F=window.Figuras,S=window.Sonido,R=window.Reglas,P=window.PREGUNTAS;
const lienzo=$('#lienzo'),g=lienzo.getContext('2d',{alpha:false}),pant=$('#pantalla'),tab=$('#tablero'),raiz=$('#juego');
const calmo=matchMedia('(prefers-reduced-motion: reduce)');
const espera0=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- lo que se recuerda entre partidos ---------- */
/* sx: Pichi wentxu (w) o zomo (z). f: lo que se falla. g: partidos por tema (primera versión). w: ganados por etapa y tema. e: etapas ganadas, de 0 a 9. vuelta y ultimo: si ya vio cómo sigue la segunda vuelta y el último palin. k: yiwig kofke juntados. r y rz: ropa puesta de cada Pichi. vi: hasta qué etapa se ha vestido cada uno */
const CL='km-palin',SINROPA=()=>({cab:'',cue:'',pec:'',win:'',col:{}});let mem={sx:'',rz:null,vi:null,f:{},g:{},w:{},e:0,k:0,r:SINROPA(),intro:0,premios:0,todo:false,musica:true,voces:true,calma:false};
try{const v=JSON.parse(localStorage.getItem(CL)||'{}');Object.assign(mem,v);if(!(mem.w&&typeof mem.w==='object'))mem.w={};mem.r=Object.assign(SINROPA(),v.r);if(v.rz)mem.rz=Object.assign(SINROPA(),v.rz);
  /* quien ya había ganado en la primera versión parte con la etapa 1 lista */
  if(v.e===undefined&&Object.values(mem.g).some(x=>x[0]>0)){mem.e=1;mem.r.cab='T'}
  if(!v.vi&&v.r)mem.vi={w:mem.e,z:0}}catch(e){}
if(!mem.vi)mem.vi={w:0,z:0};if(!mem.rz)mem.rz=SINROPA();
const guarda=()=>{try{localStorage.setItem(CL,JSON.stringify(mem))}catch(e){}};
S.ajusta({musica:mem.musica,voces:mem.voces});

/* ---------- imágenes ---------- */
const IM={},TINTE=[null,'#ffe2b4','#dd9fa2','#6f7ccb'];
const CIELO=[['#2f74d0','#5fa3e8','#a5d6f3','#e2f4f4'],['#3f78c4','#86b4dc','#d8dcc0','#ffe9b0'],['#3a2f7a','#8d4d88','#e0705f','#ffc873'],['#0a0f2e','#17224f','#2c4080','#5a72b0']];
/* cuánto dura la cuenta kiñe, epu, küla, meli (si cambia, rehacer audio con audio/cuenta.py) */
const CUENTA=['kiñe','epu','küla','meli'],CUENTA_MS=2000;
/* las etapas: a quién se enfrenta y qué se gana. Los números de cada una están en reglas.js.
   0 a 3: primera vuelta. 4 a 7: segunda vuelta, en otros lugares; al ganar, alguien (se) se suma al equipo de Pichi. 8: el último palin, con equipo */
const EQ=[
  {pre:'r',mz:'pu wenhüy',es:'amistades',voz:'wenhuy',hora:0,regla:'Si te quitan la pali, corres para atrás.'},
  {pre:'n',mz:'pu ñarki',es:'gatos',voz:'narki',hora:1,clima:'hojas',regla:'Son más rápidos. Atrás del 0, la pali perdida es raya al tiro.',grito:'¡Miau!',fx:'miau'},
  {pre:'u',mz:'pu üñüm',es:'pájaros',voz:'unum',hora:0,clima:'lluvia',regla:'Hay que parar la oreja. En el 3 y el 4 también es raya al tiro.',fx:'pio',
    nombres:[['lloyka','loica'],['kürew','tordo'],['püziw','chirihue'],['chukaw','chucao'],['txegül','queltehue'],['wilki','zorzal'],['kono','torcaza'],['txiwkü','tiuque']]},
  {pre:'z',mz:'pu zañwe',es:'chanchos',voz:'zanwe',hora:2,clima:'nieve',regla:'Cada pali perdida es raya al tiro. No se puede volver.',grito:'¡Oinc!',fx:'oinc'},
  {pre:'r',mz:'pu wenhüy',es:'amistades',voz:'lhafkenh',hora:0,lugar:{mz:'lhafkenh',es:'el lago',img:'lugar-lago',arb:.5},se:{pre:'r0',mz:'wenhüy',es:'amigo, amiga',voz:'wenhuy'},regla:'Pregunta nueva: reconoce cómo se escribe lo que oíste.'},
  {pre:'n',mz:'pu ñarki',es:'gatos',voz:'mawiza',hora:1,clima:'hojas',lugar:{mz:'mawiza',es:'el bosque',img:'lugar-bosque',arb:2},se:{pre:'n0',mz:'ñarki',es:'gato',voz:'narki'},regla:'Pregunta nueva: arma la frase que oíste. Desde el 2 es raya al tiro.',fx:'miau'},
  {pre:'u',mz:'pu üñüm',es:'pájaros',voz:'lewfu',hora:0,clima:'lluvia',lugar:{mz:'lewfü',es:'el río',img:'lugar-rio',arb:.5},se:{pre:'u0',mz:'üñüm',es:'pájaro',voz:'unum'},regla:'Casi todo es de oído. Cada pali perdida es raya al tiro.',fx:'pio'},
  {pre:'z',mz:'pu zañwe',es:'chanchos',voz:'waria',hora:2,lugar:{mz:'waria',es:'la ciudad',img:'lugar-ciudad',luces:'luces-ciudad',arb:0},se:{pre:'z0',mz:'zañwe',es:'chancho',voz:'zanwe'},regla:'Menos segundos, y cada pali perdida es raya al tiro.',fx:'oinc'},
  {lista:['n1','u1','z2','z3','n4','u5','z6','r7'],nombre:'el otro equipo',voz:'kom',hora:0,regla:'Al frente hay de todos los equipos. Contigo también: cada quien recupera la pali una vez.'}];
const VUELTA=4,ULTIMA=EQ.length-1,CON=EQ.filter(q=>q.se).map(q=>q.se);
/* el dibujo de cada rival, y las letras de equipo que usa una etapa (para soltar las que ya no sirven) */
const quienVa=(k,i)=>EQ[k].lista?EQ[k].lista[i]:EQ[k].pre+i,conPichi=k=>CON.slice(0,R.ETAPAS[k].eq||0),letras=k=>[...new Set([...Array.from({length:8},(_,i)=>quienVa(k,i)[0]),...conPichi(k).map(c=>c.pre[0])])];
/* cómo se nombra una etapa dentro de una frase */
const contraQ=q=>q.nombre?esc(q.nombre):mz(q.mz),mayu=t=>t[0].toUpperCase()+t.slice(1);
/* las comidas del mizawün, en el orden en que se abren y en que están en img/comidas.webp */
const COMIDA=[['kofke','pan'],['poñi','papa','poni'],['uwa','maíz, choclo'],['kuram','huevo'],['ilo','carne'],['korü','caldo, sopa','koru'],['challwa','pescado'],['zegül','porotos','zegul'],['mürke','harina tostada','murke'],['txapi','ají'],['gülliw','piñones','gulliw'],['chazi','sal'],['mate','mate'],['ko','agua']];
const comidas=()=>mem.todo?R.COMIDAS:Math.min(R.COMIDAS,R.cuentaComidas(mem.w));
const PUESTO=[-12,12,-36,36,-60,60,-84,84].map((x,i)=>[x,30-(i>5?1:0)]).concat([[-94,9],[94,9],[-110,24],[110,24],[-120,8],[120,8]]);
const PRENDA={T:{mz:'txarilogko',es:'cintillo para la cabeza',frase:'Un cintillo para la cabeza.',ico:8,lug:'cab',col:0},C:{mz:'chumpiru',es:'sombrero',frase:'Un sombrero.',ico:9,lug:'cab',col:3},W:{mz:'wiño',es:'palo de color',frase:'Un palo nuevo, de color.',ico:10,lug:'win',col:1},M:{mz:'makuñ',es:'manta',frase:'Una manta. Con esto Pichi tiene toda la ropa.',ico:11,lug:'cue',col:3,voz:'makun'},
  U:{mz:'ükülla',es:'como un rebozo',frase:'Como un rebozo, con su prendedor.',ico:13,lug:'cue',col:4,voz:'ukulla'},K:{mz:'txapelakucha',es:'joya de plata para el pecho',frase:'Una joya de plata para el pecho.',ico:14,lug:'pec'},L:{mz:'txarilogko',es:'de plata, para la cabeza',frase:'De plata, para la cabeza. Con esto Pichi tiene toda la ropa.',ico:15,lug:'cab'}};
/* qué se gana en cada etapa */
const GANA={w:['T','C','W','M'],z:['U','K','W','L']},ganaDe=k=>GANA[mem.sx==='z'?'z':'w'][k];
const ropa=sx=>(sx||mem.sx)==='z'?mem.rz:mem.r;
/* lo que se ganó jugando con un Pichi también sirve para el otro: se lo pone la primera vez */
const alDia=()=>{const k=mem.sx==='z'?'z':'w';for(let i=mem.vi[k];i<Math.min(4,mem.e);i++){const q=GANA[k][i];if(q)ropa()[PRENDA[q].lug]=q}mem.vi[k]=Math.max(mem.vi[k],mem.e)};
const oa=(o,a)=>mem.sx==='z'?a:o;
/* base, contraste y sombra */
const COL=[{mz:'kelhü',es:'rojo',v:'kelhu',c:['#c8322f','#ffd9a0','#8e1f2e']},{mz:'kallfü',es:'azul',v:'kallfu',c:['#2f62c8','#d5e6ff','#1f3f8e']},{mz:'choz',es:'amarillo',v:'choz',c:['#f2b62c','#8e2a1e','#b87a14']},{mz:'kurü',es:'negro',v:'kuru',c:['#2f3042','#f4efe2','#17171f']},{mz:'karü',es:'verde',v:'karu',c:['#2f8a4a','#f6e7a8','#1f5a34']},{mz:'kolü',es:'café',v:'kolu',c:['#8a5a34','#f0d8b0','#5a3820']},{mz:'liq',es:'blanco',v:'liq',c:['#f4efe2','#3a3f55','#c4bba6']}];
const abiertas=()=>mem.todo?EQ.length:mem.e,tiene=q=>{const i=GANA[mem.sx==='z'?'z':'w'].indexOf(q);return i>=0&&abiertas()>i},colorAbierto=(i,q)=>mem.todo||mem.k>=R.COLORES[i]||(q&&PRENDA[q].col===i);
const colDe=(q,sx)=>{const c=ropa(sx).col[q];return c===undefined?PRENDA[q].col:c};
const DEN_F=4; /* los fondos vienen a 4 pixeles por unidad */
const LISTA=['iconos','comidas','lugar-lago','lugar-bosque','lugar-rio','lugar-ciudad','luces-ciudad','mizawun','cartel-amulepe','nubes','volcan','lomas','araucarias','cancha','afiche-tokata','afiche-bingo','afiche-marca','puesto','cartel-pichi','cartel-ocho','sol','luna'];
const TENIR=['mizawun','cartel-amulepe','nubes','volcan','lomas','araucarias','cancha','afiche-tokata','afiche-bingo','afiche-marca','puesto','cartel-pichi','cartel-ocho'];
let T={};
const trae=n=>new Promise((s,f)=>{const i=new Image();i.onload=()=>{IM[n]=i;s()};i.onerror=()=>f(new Error(n));i.src='img/'+n+'.webp'});
const lienzoDe=F.lienzo;
const tinteDe=(q,sx)=>PRENDA[q].col===undefined?null:COL[colDe(q,sx)].c;
const viste=()=>{const r=ropa();F.viste({sx:mem.sx||'w',cab:r.cab,cue:r.cue,pec:r.pec,win:r.win},q=>tinteDe(q));corte.lista=null};
/* los cuadros se dibujan de a poco, antes de que hagan falta. Cada tarea es [nombre, tamaño] o una función */
let horno=[];const pide=(ids,e)=>{for(const i of ids)horno.push([i,e])},serie=(n,k)=>Array.from({length:k},(_,i)=>n+i),NF=F.NF;
function hornea(ms){const t=performance.now();while(horno.length&&performance.now()-t<ms){const q=horno.shift();if(typeof q==='function')q();else F.cuadro(q[0],q[1])}return horno.length}
const CORRE=serie('corre',NF);
const pidePichi=()=>pide([...CORRE,'quieto','pestanea','pega0','pega1','salta','cruce','mareo','feliz0','feliz1','enojo0','enojo1','empuja0','empuja1',...serie('huye',NF),...serie('ch',8),'come'].map(p=>'p_'+p));
const pideGente=()=>{const s=new Set();for(const p of gente)if(p.g!==undefined)for(const e of'abc')s.add('b'+p.t+p.g+e);pide([...s],.435);pide(['mamaa','mamac'],.526);pide(['mu_kul0','mu_kul1','mu_pif0','mu_pif1',...serie('txewa_',NF)])};
const pideRival=k=>{for(let i=0;i<8;i++){const p=quienVa(k,i)+'_';pide(['quieto','alerta','pega0','pega1','uy','cae','feliz0','feliz1','pestanea',...(i?[]:CORRE),...(F.hay(p+'burla0')?['burla0','burla1']:[])].map(a=>p+a))}
  for(const q of conPichi(k))pide(['quieto','pestanea','pega0','pega1','feliz0','feliz1',...CORRE].map(a=>q.pre+'_'+a))};
/* los fondos se tiñen según la hora; la hora que viene se deja lista de antes */
let hora=-1;const TH=[{},{},{},{}];
function tine(h,n){if(TH[h][n])return TH[h][n];const i=IM[n];if(!TINTE[h])return TH[h][n]=i;
  const c=lienzoDe(i.width,i.height),x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='multiply';x.fillStyle=TINTE[h];
  /* de noche los afiches quedan iluminados: se tienen que leer */
  if(n.startsWith('afiche')||n==='puesto'||n==='mizawun'||n.startsWith('cartel'))x.globalAlpha=h===3?(n==='mizawun'?.12:.35):.6;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(i,0,0);return TH[h][n]=c}
const pideHora=h=>{if(h<=3)for(const n of[...TENIR,capa()])horno.push(()=>tine(h,n))};
const capa=()=>EQ[et].lugar?EQ[et].lugar.img:'lomas';
function ponHora(h){h=Math.min(3,h);T.lugar=tine(h,capa());if(h===hora)return;hora=h;T={lugar:tine(h,capa())};for(const n of TENIR)T[n]=tine(h,n);for(let i=1;i<4;i++)if(i!==h&&i!==h+1)TH[i]={}}

/* ---------- medidas: W y H van en unidades del mundo; DEN es cuántos pixeles tiene cada una ---------- */
let W=288,H=236,ESC=4,DEN=4,PISO=194,BORDE=160,calidad=1,GF=0,anchoF=0; /* GF: a qué medida están guardados los cuadros */
const D=124,FIN=4*D+98,PARADA=46;
const xR=k=>k*D,xP=k=>k*D-PARADA;
function mide(){
  const dpr=window.devicePixelRatio||1,r=pant.getBoundingClientRect();if(!r.width||!r.height)return;
  const w=r.width*dpr,h=r.height*dpr;let e=w/298;if(h/e<204)e=h/204;if(h/e>330)e=h/330;
  ESC=e;DEN=Math.min(e,dpr>=2.5?3.5:4.4)*calidad;DEN=Math.max(1.4,Math.round(DEN*20)/20);W=w/e;H=h/e;lienzo.width=Math.ceil(W*DEN);lienzo.height=Math.ceil(H*DEN);lienzo.style.width=r.width+'px';lienzo.style.height=r.height+'px';
  PISO=H-Math.max(30,Math.min(46,H*.19));BORDE=PISO-34;if(!GF||DEN>GF*1.15||Math.abs(r.width-anchoF)>2){GF=DEN;anchoF=r.width;F.escala(DEN);if(T.cancha)alLibre()}corte.lista=null;pinta();
}

/* ---------- reloj del juego: se puede pausar y poner lento ---------- */
let ahora=0,ult=0,pausa=false,camara=1;const vel=()=>(window.__vel||1)*camara,tareas=[];
const espera=ms=>new Promise(r=>tareas.push({f:ahora+ms,r}));
const suave={lin:t=>t,sale:t=>1-(1-t)*(1-t),entra:t=>t*t,ambos:t=>t<.5?2*t*t:1-2*(1-t)*(1-t)};
function mueve(o,a,ms,e){return new Promise(r=>{const de={};for(const k in a)de[k]=o[k]||0;tareas.push({i:ahora,f:ahora+ms,e:suave[e||'lin'],o,a,de,r})})}
let relojes=[];const cada=(ms,f)=>{const i=setInterval(f,ms);relojes.push(i);return i};
function corta(){salto=null;tareas.length=0;relojes.forEach(clearInterval);relojes=[]}
let salto=null; /* tocar para saltar una escena */
const esperaO=ms=>new Promise(r=>{const t={f:ahora+ms,r};tareas.push(t);salto=()=>{t.f=0;salto=null}});

/* ---------- actores ---------- */
const ANIM={quieto:['quieto',1],corre:[...serie('corre',NF),19],trota:[...serie('corre',NF),13],huye:[...serie('huye',NF),23],enojo:['enojo0','enojo1',7],pega:['pega0','pega1',9,1],empuja:['empuja0','empuja1',8,1],feliz:['feliz0','feliz1',4.5],salta:['salta',1],cruce:['cruce',1],mareo:['mareo',1],llora:['llora',1],come:['come',1],
  alerta:['alerta',1],cae:['cae',1],uy:['uy',1],burla:['burla0','burla1',6],quieta:['quieta',1],ms:['quieta','salta',4]};
class Actor{constructor(pre,x,o){this.pre=pre;this.x=x;this.y=0;this.z=0;this.flip=false;this.vis=true;this.desf=0;this.pon('quieto');Object.assign(this,o||{})}
  pon(a){if(this.an===a)return this;this.an=a;this.t0=ahora;return this}
  cuadro(){if(this.an==='baile')return this.pre+PASOS[Math.floor(baile())%PASOS.length];
    if(this.an==='quieto'&&(ahora+this.desf*9+(this===pichi?0:700))%3400<120)return this.pre+'pestanea';const a=ANIM[this.an],una=typeof a[a.length-2]==='number',fps=una?a[a.length-2]:a[a.length-1],n=a.length-(una?2:1);let i=Math.floor((ahora-this.t0+this.desf)/1000*fps);i=una?Math.min(n-1,i):((i%n)+n)%n;return this.pre+a[i]}}
/* choyke purrun: alas abiertas, inclinación, giro de cabeza, salto. Cambia dos veces por pulso */
const PASOS=['ch0','ch7','ch0','ch7','ch1','ch2','ch1','ch2','ch4','ch5','ch4','ch6','ch0','ch3','ch0','ch3'];
let baileDesde=0;const baile=()=>{const f=S.fase(performance.now());if(f.n<baileDesde||f.n-baileDesde>99)baileDesde=f.n;return(f.n-baileDesde)*2+(f.x>.5?1:0)};
let pichi,riv={},pali,cam={x:0},extras=[],globo=null,efectos=[],gente=[],lejos=[],animo='calma',modoCam=null,tiembla=0,destello=0,escena='cancha',fantasmas=[],titulo=false;
let equipo=[],usados=new Set(),et=0,premios=new R.Premios(),perro={x:0,d:0,sig:7000},bandada={x:0,d:0,sig:4000,y:30};
function arma(){
  pichi=new Actor('p_',0);riv={};equipo=[];let g_=0;
  /* quien se burla va en el -4; si desde el 4 ya es raya al tiro, va en el 4 */
  const orden=R.ETAPAS[et].raya.includes(4)?[0,1,2,7,4,5,6,3]:[0,1,2,3,4,5,6,7];
  for(const k of[1,2,3,4,-1,-2,-3,-4]){const i=orden[g_++];riv[k]=new Actor(quienVa(et,i)+'_',xR(k),{desf:Math.abs(k)*230+(k<0?120:0),i})}
  pali={x:20,z:0,g:0,vis:true};extras=[];globo=null;efectos=[];fantasmas=[];
}
/* lo que conviene tener listo según dónde se está */
let rivalListo=-1;const alLibre=()=>{horno=[];pidePichi();pideGente();if(rivalListo>=0)pideRival(rivalListo)};
function vienen(k){if(rivalListo===k)return;if(rivalListo>=0){const n=letras(k);for(const l of letras(rivalListo))if(!n.includes(l))F.suelta(l)}rivalListo=k;pideRival(k)}
/* en la segunda vuelta los afiches quedan a la salida, para que se vea el lugar */
const LEJOS2=[['afiche-tokata',78],['afiche-bingo',-100],['puesto',484],['afiche-marca',728],['afiche-marca',-728]];
/* gente y afiches detrás de la cancha */
(function(){
  let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  /* a la salida se ven los dos afiches; el resto de la cancha es para la gente */
  lejos=[['afiche-tokata',78],['afiche-bingo',-100],['puesto',262],['afiche-bingo',440],['afiche-marca',728],['afiche-tokata',-440],['afiche-marca',-728]];
  const anch={'afiche-tokata':134,'afiche-bingo':134,'afiche-marca':162,puesto:98},libre=x=>!lejos.some(([n,c])=>Math.abs(x-c)<anch[n]/2+6)&&![530,640,-300,-330].some(m=>Math.abs(x-m)<17);
  for(const[y,paso,s0]of[[-2,15,5],[5,17,0]])for(let x=-790+s0;x<800;x+=paso+r()*7)gente.push({x,g:Math.floor(r()*8),t:['','','','N','U','Z'][Math.floor(r()*6)],y:y+Math.floor(r()*3),d:r(),f:r()<.5,solo:!libre(x)});
  for(const[x,n]of[[530,'ul'],[640,'if'],[-300,'ul'],[-330,'if']])gente.push({x,mu:n,y:7,d:0});
  gente.push({x:-11,mama:1,y:7,d:.2});for(const[x,n]of[[186,'cartel-pichi'],[340,'cartel-ocho'],[404,'cartel-amulepe'],[-212,'cartel-pichi'],[-262,'cartel-amulepe'],[-556,'cartel-ocho'],[596,'cartel-pichi'],[-640,'cartel-pichi']])gente.push({x,letrero:n,y:-4,d:0});
  gente.sort((a,b)=>a.y-b.y);
})();

/* araucarias: pedazo de la tira, ancho, lugar y desde cuándo salen (.5 también en el lago y el río; en la ciudad, ninguna) */
const ARBOLES=[[0,100,-520,1],[104,80,-400,2],[188,114,-250,.5],[104,80,-120,2],[0,100,0,2],[188,114,140,1],[104,80,262,2],[0,100,390,.5],[188,114,520,2]];

/* ---------- dibujo ---------- */
const pinceles={},PI2=Math.PI*2;
function dib(id,x,y,flip,al,o){const q=F.cuadro(id,o&&o.e||1);if(al)g.globalAlpha=al;g.save();g.translate(x,y);if(flip||o&&o.sy)g.scale(flip?-1:1,o&&o.sy||1);g.drawImage(q.c,q.x,q.y,q.w,q.h);g.restore();if(al)g.globalAlpha=1}
const px=(x,f)=>W/2+(x-cam.x)*(f||1);
const pon=(i,x,y)=>g.drawImage(i,x,y,i.width/DEN_F,i.height/DEN_F);
function mosaico(i,y,f){const w=i.width/DEN_F;let x=-((cam.x*f)%w+w)%w;for(;x<W;x+=w)g.drawImage(i,x,y,w+.35,i.height/DEN_F)}
const factor=y=>1+(y-PISO)*.0034;
const bola=(x,y,r,q)=>{g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,PI2);g.fill()};
const caja=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function cancha(){
  const i=T.cancha,w=256,h=Math.min(86,H-BORDE+4),c=-cam.x*.0034;g.save();g.beginPath();g.rect(-4,BORDE,W+8,H-BORDE+6);g.clip();g.transform(1,0,c,1,W/2-cam.x-c*PISO,0);
  const a=cam.x*factor(BORDE),b=cam.x*factor(H),x0=Math.min(a,b)-W/2-8,x1=Math.max(a,b)+W/2+8;for(let x=Math.floor(x0/w)*w;x<x1;x+=w)g.drawImage(i,0,24*DEN_F,i.width,h*DEN_F,x,BORDE,w+.35,h);g.restore();
  g.fillStyle=pinceles.orilla;g.fillRect(-4,BORDE,W+8,9);
  /* las rayas: tiza a los dos lados y el punto cero */
  for(const X of[-FIN,FIN]){const f0=factor(BORDE+1),f1=factor(H+4),a0=W/2+(X-cam.x)*f0,a1=W/2+(X-cam.x)*f1;if(Math.max(a0,a1)<-8||Math.min(a0,a1)>W+8)continue;for(const[k,q]of[[3.6,hora===3?'rgba(150,164,226,.35)':'rgba(255,255,255,.35)'],[2.3,hora===3?'#c3caf0':'#fffdf4']]){g.fillStyle=q;g.beginPath();g.moveTo(a0-k*f0,BORDE+1);g.lineTo(a0+k*f0,BORDE+1);g.lineTo(a1+k*f1,H+4);g.lineTo(a1-k*f1,H+4);g.fill()}}
  {const x=px(0);if(x>-20&&x<W+20){g.lineWidth=2;g.strokeStyle='rgba(74,42,20,.55)';g.beginPath();g.ellipse(x,PISO+3,12,4.4,0,0,PI2);g.stroke();g.lineWidth=.8;g.strokeStyle='rgba(255,240,214,.55)';g.beginPath();g.ellipse(x,PISO+3.6,12,4.4,0,.3,2.8);g.stroke()}}
}
function sombra(x,y,w,al){g.fillStyle='rgba(18,26,20,'+(al||.3)+')';g.beginPath();g.ellipse(x,y+.6,w/2,w*.105,0,0,PI2);g.fill()}
const SOL_Y=[.10,.22,.42,.09];
const ASTROS=Array.from({length:46},(_,i)=>({x:(i*.6180339)%1,y:(i*.7548776)%1,r:.35+((i*37)%10)/16,f:i}));
function pinceladas(){const c=CIELO[hora],q=g.createLinearGradient(0,0,0,BORDE-8);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));pinceles.cielo=q;const o=g.createLinearGradient(0,BORDE,0,BORDE+9);o.addColorStop(0,'rgba(18,48,30,.42)');o.addColorStop(1,'rgba(18,48,30,0)');pinceles.orilla=o;
  const v=g.createRadialGradient(W/2,H*.5,Math.min(W,H)*.42,W/2,H*.5,Math.hypot(W,H)*.6);v.addColorStop(0,'rgba(16,10,50,0)');v.addColorStop(1,'rgba(16,10,50,'+(hora===3?.42:.24)+')');pinceles.borde=v;pinceles.k=hora+'|'+W+'|'+H}
let acerca=0; /* acercamiento corto en los golpes */
function pinta(){
  if(!IM.luna||hora<0||!pichi)return;if(pinceles.k!==hora+'|'+W+'|'+H)pinceladas();
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
  if(corte.va){g.setTransform(DEN,0,0,DEN,0,0);pintaCorte();return}
  const f=S.fase(performance.now()),arr=f.x<.5?1:0;
  let ty=0,tx=0;if(tiembla>0&&!calmo.matches){ty=Math.sin(ahora/16)*tiembla;tx=Math.cos(ahora/21)*tiembla*.6}
  const Z=calmo.matches?1:1+.09*acerca,zx=px(pichi.x),zy=PISO-24;g.setTransform(DEN*Z,0,0,DEN*Z,DEN*(zx*(1-Z)+tx),DEN*(zy*(1-Z)+ty));
  /* cielo */
  const alto=BORDE-14;g.fillStyle=pinceles.cielo;g.fillRect(-6,-6,W+12,BORDE+8);
  if(hora===3)for(const a of ASTROS){g.globalAlpha=.45+.5*Math.abs(Math.sin(ahora/1300+a.f));bola(a.x*W,a.y*alto*.72,a.r,'#fff')}g.globalAlpha=1;
  pon(IM[hora===3?'luna':'sol'],W*.80-cam.x*.02-12,8+(alto-70)*SOL_Y[hora]-12);
  if(hora<3){const n=T.nubes,dx=ahora*.0035;for(const[sx,w,x,y]of[[0,96,40,20],[100,64,190,48],[168,80,330,14],[0,96,470,42]]){const X=((x+dx-cam.x*.05)%560+560)%560-100;if(X<W)g.drawImage(n,sx*DEN_F,0,w*DEN_F,34*DEN_F,X,y,w,34)}}
  if(bandada.d){g.strokeStyle=hora===3?'#aab4dc':'#2a2f4a';g.lineWidth=1;g.lineCap='round';for(let i=0;i<6;i++){const x=bandada.x-bandada.d*Math.abs(i-2)*9-(i>2?3:0),y=bandada.y+Math.abs(i-2)*5+Math.sin(ahora/500+i)*2,u=Math.sin(ahora/95+i*.7)*2.2;g.beginPath();g.moveTo(x-3.8,y-u);g.quadraticCurveTo(x-1.4,y-1.4,x,y);g.quadraticCurveTo(x+1.4,y-1.4,x+3.8,y-u);g.stroke()}}
  mosaico(T.volcan,BORDE-14-96,.12);{const i=T.lugar,L_=EQ[et].lugar,y=BORDE+(L_?20:14)-i.height/DEN_F,l=L_&&L_.luces;mosaico(i,y,.3);if(l&&hora>=2){g.globalAlpha=hora===3?1:.75;mosaico(IM[l],y,.3);g.globalAlpha=1}}
  {const i=T.araucarias,cu=EQ[et].lugar;for(const[sx,w,X,k]of ARBOLES){if(cu?k>cu.arb:k>2)continue;const x=px(X*1.05,.5)-w/2;if(x<W&&x+w>0)g.drawImage(i,sx*DEN_F,0,w*DEN_F,140*DEN_F,x,BORDE-138,w,140)}}
  cancha();
  for(const[n,X]of titulo?[]:EQ[et].lugar?LEJOS2:lejos){const i=T[n],w=i.width/DEN_F,x=px(X,.9)-w/2;if(x<W&&x+w>0){sombra(x+w/2,BORDE+3,w+6,.18);pon(i,x,BORDE+3-i.height/DEN_F)}}
  for(const p of gente){if(p.solo&&!titulo)continue;const x=px(p.x,.9);if(x<-50||x>W+50)continue;const y=BORDE+4+p.y;
    if(p.mu){sombra(x,y+4,26,.2);dib((p.mu==='ul'?'mu_kul':'mu_pif')+arr,x,y+4,p.x<0);continue}
    if(p.letrero){const i=T[equipo.length&&p.letrero==='cartel-ocho'?'cartel-amulepe':p.letrero],w=i.width/DEN_F;g.save();g.translate(x,y-19);if(animo!=='calma'&&!calmo.matches)g.rotate(Math.sin(f.x*PI2+p.x)*.07);pon(i,-w/2,-i.height/DEN_F-(animo!=='calma'&&arr?2:0));g.restore();continue}
    const pr=p.mama?'mama':'b'+p.t+p.g;let e='a',dy=0;
    if(animo==='fiesta'){const q=(f.x+p.d*.35)%1;e=q<.5?'c':(p.mama?'a':'b');dy=q<.5?-Math.sin(q*2*Math.PI)*7:0}
    else if(animo==='animo'){e=(f.n+(p.d<.5?0:1))%2&&f.x<.55&&!p.mama?'b':'a';dy=-1.4*Math.max(0,Math.sin(f.x*Math.PI*2))}else dy=-.7*Math.max(0,Math.sin(ahora/420+p.d*9));
    dib(pr+e,x,y+dy,p.f,0,{e:p.mama?.526:.435})}
  if(perro.d){const y=BORDE+15,x=px(perro.x,.94);sombra(x,y,34,.25);dib('txewa_'+Math.floor(ahora/52)%NF,x,y,perro.d<0)}
  /* actores, del fondo al frente */
  const L=[];for(const k in riv)L.push(riv[k]);L.push(...extras,...equipo,pichi);L.sort((a,b)=>a.y-b.y||(a===pichi)-(b===pichi));
  const paliAtras=pali.vis&&pali.y<0;if(paliAtras)dibPali();
  for(const a of L){if(!a.vis)continue;const y=PISO+a.y,x=W/2+(a.x-cam.x)*factor(y);if(x<-90||x>W+90)continue;
    if(a.comida!==undefined){sombra(x,y-1,15,.3);dibComida(a.comida,x,y-11,25);continue}
    if(a.img){const i=T[a.img];pon(i,x-i.width/DEN_F/2,y-i.height/DEN_F);continue}
    sombra(x,y,Math.max(16,36-a.z*.2),a.z>4?.2:.3)}
  for(const s of fantasmas)dib(s.n,px(s.x),PISO+s.y-s.z,s.flip,Math.max(.04,.4*(1-(ahora-s.t)/300)));
  for(const a of L){if(!a.vis||a.img||a.comida!==undefined)continue;const y=PISO+a.y,x=W/2+(a.x-cam.x)*factor(y);if(x<-90||x>W+90)continue;
    let z=a.z,o=null;if(a.an==='baile'){const q=f.x*2%1;z+=PASOS[Math.floor(baile())%PASOS.length]==='ch3'?Math.sin(q*Math.PI)*12:Math.sin(q*Math.PI)*3}
    else if((a.an==='quieto'||a.an==='alerta'||a.an==='come')&&!calmo.matches)o={sy:1+.014*Math.sin(ahora/330+a.desf)};else if(a.an==='feliz'){z+=2.6*Math.abs(Math.sin((ahora-a.t0+a.desf)/1000*4.5*Math.PI/2))}
    const cu=a.cuadro();
    if(a===pichi&&conNewen()&&raiz.dataset.vista==='juego'){/* kuyfi newen: resplandor */const u=calmo.matches?.8:.72+.28*Math.sin(ahora/130),s=F.silueta(cu,'#ff9a1f');g.save();g.globalAlpha=u;g.translate(x,y-z);if(a.flip)g.scale(-1,1);g.drawImage(s.c,s.x,s.y,s.w,s.h);g.restore();if(!calmo.matches&&ahora-(a.llama||0)>70){a.llama=ahora;efectos.push({t:'l',x:a.x+Math.random()*34-17,z:6+Math.random()*46,vx:Math.random()*10-5,vz:34+Math.random()*26,c:Math.random()<.5?'#ffd23f':'#ff7a2a',i:ahora,d:520,s:1.2+Math.random()*1.4})}}
    dib(cu,x,y-z,a.flip,0,o);if(a.mano!==undefined)icono(a.mano,x+(a.flip?-1:1)*a.lado,y-z-(a.alto||38))}
  if(pali.vis&&!paliAtras)dibPali();
  for(const e of efectos)dibEfecto(e);
  if(!calmo.matches)dibClima();
  if(globo)dibGlobo();
  g.setTransform(DEN,0,0,DEN,0,0);if(calidad>.8){g.fillStyle=pinceles.borde;g.fillRect(0,0,W,H)}
  if(destello>0&&!calmo.matches){g.fillStyle='rgba(255,255,255,'+Math.min(.8,destello)+')';g.fillRect(0,0,W,H)}
}
/* la pali: bola blanca con su costura */
function laPali(c,x,y,r,gi){const q=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r*1.15);q.addColorStop(0,'#fffdf4');q.addColorStop(.6,'#f1e2c4');q.addColorStop(1,'#b98f5c');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,PI2);c.fill();c.lineWidth=Math.min(r*.24,1.2+r*.05);c.strokeStyle='#2a1c14';c.stroke();
  c.save();c.beginPath();c.arc(x,y,r*.94,0,PI2);c.clip();c.translate(x,y);c.rotate(gi);c.strokeStyle='#8a5a34';c.lineWidth=r>12?r*.055:r*.17;c.beginPath();c.ellipse(-r*.9,0,r*1.05,r*1.3,0,0,PI2);c.stroke();
  /* de cerca se ven las puntadas del cuero */if(r>12){c.lineCap='round';c.lineWidth=r*.045;for(let i=-4;i<5;i++){const a=i*.17,X=-r*.9+Math.cos(a)*r*1.05,Y=Math.sin(a)*r*1.3;c.beginPath();c.moveTo(X-r*.11,Y-r*.03);c.lineTo(X+r*.11,Y+r*.03);c.stroke()}}c.restore()}
function dibPali(){const y=PISO+2+(pali.y||0),x=W/2+(pali.x-cam.x)*factor(y);if(x<-8||x>W+8)return;sombra(x,y+.6,Math.max(4,9-pali.z/14),.32);laPali(g,x,y-pali.z-3.4,4,pali.g/7)}
const icono=(k,x,y,e)=>{e=e||16;const i=IM.iconos,q=i.height;g.drawImage(i,k*q,0,q,q,x-e/2,y-e/2,e,e)};
const dibComida=(k,x,y,e)=>{const i=IM.comidas,q=i.height;g.drawImage(i,k*q,0,q,q,x-e/2,y-e/2,e,e)};
/* el tiempo de cada etapa: hojas, lluvia, nieve */
const GOTAS=Array.from({length:70},(_,i)=>({k:i,y:(i*61.7)%100/100,v:.7+(i*37%60)/100,x:(i*.6180339)%1}));
function dibClima(){const v=raiz.dataset.vista,c=EQ[et].clima;if(!c||v==='titulo'||v==='final'&&c==='lluvia')return;const N=Math.min(GOTAS.length,Math.round(W*H/1100)),HH=H+20;
  if(c==='lluvia'){g.fillStyle='rgba(38,56,92,.17)';g.fillRect(-4,-4,W+8,H+8);g.strokeStyle='rgba(222,236,252,.55)';g.lineWidth=.7;g.lineCap='round';g.beginPath();for(let i=0;i<N;i++){const p=GOTAS[i],q=(p.y+ahora/1000*p.v*1.5)%1,x=((p.x*W*1.2-q*26-cam.x*.6)%(W+20)+W+20)%(W+20)-10,y=q*HH-10;g.moveTo(x,y);g.lineTo(x-1.6,y+8)}g.stroke()}
  else for(let i=0;i<N*(c==='hojas'?.34:.9);i++){const p=GOTAS[i],q=(p.y+ahora/1000*p.v*(c==='hojas'?.11:.16))%1,x=((p.x*W*1.2+Math.sin(ahora/900+p.k)*9-cam.x*.7+(c==='hojas'?ahora*.012*p.v:0))%(W+20)+W+20)%(W+20)-10,y=q*HH-10;
    if(c==='nieve'){g.globalAlpha=p.k%3?.85:.95;bola(x,y,p.k%3?.8:1.4,'#fff');g.globalAlpha=1}else{g.save();g.translate(x,y);g.rotate(ahora/500*p.v+p.k);g.scale(1,.35+.65*Math.abs(Math.sin(ahora/400+p.k)));g.fillStyle=['#e08a34','#d8412f','#f2b62c','#b5673a'][p.k%4];g.beginPath();g.moveTo(-2.6,0);g.quadraticCurveTo(0,-2.2,2.8,0);g.quadraticCurveTo(0,2.2,-2.6,0);g.fill();g.restore()}}}
/* papelitos de colores y premios que vuelan al marcador */
const FIESTA=['#ffc933','#ff5a4a','#5c95ee','#5cbf6a','#ee6aac','#ffffff','#a07ae0'];
function confeti(n){for(let i=0;i<n;i++)efectos.push({t:'c',X:Math.random()*W,Y:-8-Math.random()*50,v:50+Math.random()*55,f:Math.random()*7,c:FIESTA[i%7],i:ahora,d:3200+Math.random()*900,x:0,z:0,vx:0,vz:0})}
function meta(q){const b=$(q),p=pant.getBoundingClientRect();if(!b)return[20,40];const c=b.getBoundingClientRect(),k=(window.devicePixelRatio||1)/ESC;return[(c.left+c.width/2-p.left)*k,(c.top+c.height/2-p.top)*k]}
function vuela(ic,x,z,q,at,alLlegar){const[X,Y]=meta(q);efectos.push({t:'k',ic,x0:px(x),y0:PISO-z,X,Y,i:ahora+(at||0),d:720,x:0,z:0,vx:0,vz:0});espera((at||0)+690).then(()=>alLlegar&&alLlegar())}
function chispa(x,z,n,col,v){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,q=(v||60)*(.4+Math.random()*.8);efectos.push({t:'p',x,z,vx:Math.cos(a)*q,vz:Math.sin(a)*q+30,c:col[Math.floor(Math.random()*col.length)],i:ahora,d:380+Math.random()*320,s:Math.random()<.4?2:1.2,gr:170})}}
function polvo(x,n){for(let i=0;i<(n||2);i++)efectos.push({t:'h',x:x+Math.random()*6-3,z:1,vx:-12+Math.random()*24,vz:8+Math.random()*12,c:hora===3?'#8a7888':'#e2c79c',i:ahora,d:360+Math.random()*240})}
function vapor(a){efectos.push({t:'v',x:a.x+(Math.random()<.5?-9:9)*(a.flip?-1:1),z:62+a.z,vx:Math.random()*20-10,vz:36,c:'#ffffff',i:ahora,d:460})}
function estrella(c,x,y,r,q,l){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,s=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}c.closePath();if(l){c.lineWidth=l;c.strokeStyle='#2a1c14';c.lineJoin='round';c.stroke()}c.fillStyle=q;c.fill()}
function dibEfecto(e){const q=(ahora-e.i)/e.d,s=(ahora-e.i)/1000,x=px(e.x+e.vx*s),y=PISO-(e.z+e.vz*s-(e.gr||0)*s*s/2);
  if(e.t==='c'){g.save();g.translate(e.X+Math.sin(s*3+e.f)*7,e.Y+e.v*s);g.rotate(s*3+e.f);g.scale(1,Math.cos(s*7+e.f));g.fillStyle=e.c;g.fillRect(-1.7,-1.1,3.4,2.2);g.restore();return}
  if(e.t==='k'){if(q<0)return;const u=q*q*(3-2*q);icono(e.ic,e.x0+(e.X-e.x0)*u,e.y0+(e.Y-e.y0)*u-Math.sin(q*Math.PI)*34,16+5*Math.sin(q*Math.PI));return}
  if(e.t==='p'){g.globalAlpha=1-q*q;bola(x,y,e.s*(1.25-q*.5),e.c)}
  else if(e.t==='l'){g.globalAlpha=.9*(1-q);bola(x,y,e.s*(1-q*.6),e.c)}
  else if(e.t==='h'){g.globalAlpha=.75*(1-q);bola(x,y,1.6+q*3.2,e.c)}
  else if(e.t==='v'){g.globalAlpha=.9*(1-q);bola(x,y,1.6+q*3.4,e.c);bola(x+2.4,y+1.4,1.2+q*2.2,e.c)}
  else if(e.t==='e'){/* estrellas de mareo */for(let i=0;i<4;i++){const a=s*6+i*Math.PI/2;estrella(g,px(e.a.x)+Math.cos(a)*14,PISO-e.h+Math.sin(a)*4,3.2,'#ffcf3a',1.4)}}
  else if(e.t==='g'){const r=6+q*30;g.globalAlpha=1-q;g.lineWidth=3.4*(1-q)+.4;g.strokeStyle='#fff';g.beginPath();g.ellipse(x,y,r,r*.8,0,0,PI2);g.stroke();for(let i=0;i<10;i++){const a=i*Math.PI/5+.3;g.lineWidth=2.2*(1-q)+.3;g.strokeStyle=i%2?'#fff':'#ffc933';g.lineCap='round';g.beginPath();g.moveTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.56);g.lineTo(x+Math.cos(a)*r*1.18,y+Math.sin(a)*r*.95);g.stroke()}}
  g.globalAlpha=1}
/* globo de historieta */
function dibGlobo(){const z=10.5;g.font=z+'px Lilita';const w=g.measureText(globo.t).width+15,h=19,a=globo.a,x0=px(a.x),x=Math.max(4,Math.min(W-w-4,x0-w/2+(globo.dx||0))),y=Math.max(4,PISO+a.y-a.z-(globo.h||84)-h-3),c=Math.max(x+9,Math.min(x+w-9,x0)),q=Math.min(1,(ahora-globo.i)/130),e=calmo.matches?1:.6+.4*q+.12*Math.sin(q*Math.PI);
  g.save();g.translate(c,y+h);g.scale(e,e);g.translate(-c,-y-h);g.beginPath();g.moveTo(c-4.5,y+h-2);g.quadraticCurveTo(c-1,y+h+3,c-1.5,y+h+7.5);g.quadraticCurveTo(c+4,y+h+4,c+5,y+h-2);g.lineWidth=2.6;g.strokeStyle='#1a1440';g.lineJoin='round';g.stroke();caja(x,y,w,h,8);g.stroke();g.fillStyle='#fff';g.fill();g.beginPath();g.moveTo(c-4.5,y+h-2);g.quadraticCurveTo(c-1,y+h+3,c-1.5,y+h+7.5);g.quadraticCurveTo(c+4,y+h+4,c+5,y+h-2);g.fill();
  g.fillStyle='#1a1440';g.textAlign='center';g.textBaseline='middle';g.fillText(globo.t,x+w/2,y+h/2+.6);g.restore()}
const dice=(a,t,o)=>{globo=Object.assign({a,t},o)};

/* ---------- escena rápida: la cara de Pichi y el golpe a la pali ---------- */
/* fases en milisegundos; se salta tocando la cancha */
const corte={va:null,lista:null},GOLPE=230;
const texto=(t,x,y,z,q,b,al)=>{g.font=z+'px Lilita';g.textAlign=al||'center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=z*.26;g.strokeStyle=b||'#1a1440';g.strokeText(t,x,y+z*.05);g.fillStyle=q;g.fillText(t,x,y)};
/* dónde queda en la escena un punto del dibujo de Pichi */
const punto=(q,x,y)=>{const e=66/892,X=e*(x-385),Y=e*(y-912),c=Math.cos(q.t),n=Math.sin(q.t);return[W*q.x+q.s*(X*c-Y*n),H*q.y+q.s*(X*n+Y*c-9.2)]};
const planoCara=t=>{const s=Math.min(H/47,W/55);return{s,x:.5+.012*Math.max(0,W/H-1),y:(H*.5+45.5*s)/H,t}};
const planoGolpe=t=>{const s=Math.min(H/84,W/90);return{s,x:W<H*1.3?.30:.36,y:(H*.5+42*s)/H,t}};
/* cuatro dibujos grandes de Pichi, con la ropa que lleva puesta: ojos cerrados, mirada firme, wiño arriba y golpe */
const ALZA=-.22,PEGA=.24;
function preparaCorte(cual){const l=corte.lista||(corte.lista={}),haz=(k,o,q)=>{if(l[k])return;const c=lienzoDe(W*DEN,H*DEN),x=c.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(DEN*q.s,0,0,DEN*q.s,W*DEN*q.x,H*DEN*q.y);const r=ropa();F.ave(x,'pichi',Object.assign({tilt:q.t,ropa:{sx:mem.sx||'w',cab:r.cab,cue:r.cue,pec:r.pec,win:r.win},tinte:q=>tinteDe(q)},o));l[k]=c};
  if(cual==='cara'){haz('cara0',{ala:null,sinPatas:1,e:1},planoCara(-.04));haz('cara1',{ala:null,sinPatas:1,fiero:1,k:1},planoCara(.05));return}
  haz('alza',{ala:-.32,alaAdelante:1,palo:[610,560,800,40,1],fiero:1,patas:'abierta'},planoGolpe(ALZA));haz('pega',{ala:.62,alaAdelante:1,palo:[560,600,1010,820,-1],k:2,fiero:1,patas:'abierta'},planoGolpe(PEGA))}
/* estallido del golpe */
function pum(x,y,r,cs){for(const[k,q]of[[1,cs[0]],[.76,cs[1]],[.5,'#fff']]){g.fillStyle=q;g.beginPath();for(let i=0;i<26;i++){const a=i*Math.PI/13+.2,v=r*k*(i%2?.56:.86+.3*((i*.6180339*3)%1));g.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)}g.fill()}}
const TONOS={newen:['#3a0d2e','#a3261f','#ff7a1f','#ffd23f'],golpe:['#0b1246','#1f3fae','#4f9bff','#e9f6ff']};
function rayos(cx,cy,n,r0,q,t,ancho,semilla){g.fillStyle=q;const R=Math.hypot(W,H);g.beginPath();for(let i=0;i<n;i++){const s=(i*.6180339+semilla)%1,a=i/n*PI2+s*.5+(calmo.matches?0:Math.floor(t/55)*1.7*(s-.5)),w=ancho*(.35+s),r=r0*(.7+.6*((s*7.3)%1));g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R);g.lineTo(cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R)}g.fill()}
const sube=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),rebota=u=>1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2);
function pintaCorte(){const o=corte.va,n=o.tono==='newen',q=TONOS[n?'newen':'golpe'];if(!corte.lista||!corte.lista.pega||o.cara&&!corte.lista.cara1){if(o.cara)preparaCorte('cara');preparaCorte('golpe')}const l=corte.lista,quieto=calmo.matches;let t=ahora-o.i;const dCara=o.cara;
  g.save();
  if(t<dCara){/* la cara */const u=sube(t,0,190),cx=W*.5,cy=H*.46,abre=t>dCara*.44,v=sube(t,dCara*.44,dCara*.44+170);
    let G_=g.createRadialGradient(cx,cy,4,cx,cy,Math.hypot(W,H)*.62);G_.addColorStop(0,abre?q[2]:q[1]);G_.addColorStop(.55,q[1]);G_.addColorStop(1,q[0]);g.fillStyle=G_;g.fillRect(0,0,W,H);
    rayos(cx,cy,34,H*.5,abre?'rgba(255,210,63,.55)':'rgba(255,255,255,.12)',t,.028,.1);if(abre)rayos(cx,cy,22,H*.62,'rgba(255,255,255,.5)',t+30,.014,.4);
    const im=abre?l.cara1:l.cara0,z=quieto?1:abre?1.03+.12*v+.07*sube(t,dCara*.6,dCara):1+.04*(t/dCara),e=quieto?0:abre?Math.sin(t/17)*(1.8*(1-v)+.55):0,x=quieto?0:-W*.55*(1-rebota(u));
    g.save();g.translate(W/2+x+e,H/2+e*.7);g.scale(z,z);g.drawImage(im,-W/2,-H/2,W,H);g.restore();
    if(abre){/* brillo en los ojos */const b=Math.sin(Math.min(1,v)*Math.PI);if(b>.02&&!quieto){g.fillStyle='rgba(255,255,255,'+b+')';for(const[ox,oy]of F.ojos.pichi){const[X0,Y0]=punto(planoCara(.05),ox+14,oy),X=W/2+x+e+(X0-W/2)*z,Y=H/2+(Y0-H/2)*z,r=H*.26*b;g.beginPath();g.moveTo(X-r,Y);g.quadraticCurveTo(X,Y,X,Y-r*.35);g.quadraticCurveTo(X,Y,X+r,Y);g.quadraticCurveTo(X,Y,X,Y+r*.35);g.quadraticCurveTo(X,Y,X-r,Y);g.fill()}}
      /* bandas negras de cine */}
    const ba=H*.10*sube(t,40,240);g.fillStyle='#0b0820';g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,ba*.55);g.lineTo(0,ba*1.5);g.fill();g.beginPath();g.moveTo(0,H);g.lineTo(W,H);g.lineTo(W,H-ba*1.7);g.lineTo(0,H-ba*.6);g.fill();
    if(abre){const k=rebota(sube(t,dCara*.5,dCara*.5+240)),z2=Math.min(W*.135,H*.2);g.save();g.translate(W/2,H-z2*1.12);g.rotate(-.05);g.scale(k,k);texto(o.txt,0,0,z2,'#ffd23f');texto(o.sub,0,z2*.82,z2*.36,'#fff');g.restore()}
  }else{/* el golpe */t-=dCara;const gol=GOLPE,[px_,py_]=punto(planoGolpe(PEGA),985,850),cx=px_,cy=Math.min(H*.9,py_),da=t>=gol,u=sube(t,gol,gol+520);
    let G_=g.createLinearGradient(0,0,W,H);G_.addColorStop(0,q[0]);G_.addColorStop(.6,q[1]);G_.addColorStop(1,q[2]);g.fillStyle=G_;g.fillRect(0,0,W,H);
    if(!da){/* líneas de velocidad */g.strokeStyle='rgba(255,255,255,.4)';g.lineCap='round';for(let i=0;i<22;i++){const s=(i*.6180339)%1,y=s*H,x=W-((t*(1.4+s)+i*97)%(W*1.6));g.lineWidth=.6+s*1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+40+50*s,y);g.stroke()}}
    else{G_=g.createRadialGradient(cx,cy,0,cx,cy,W*(.25+.6*u));G_.addColorStop(0,'#ffffff');G_.addColorStop(.35,q[3]);G_.addColorStop(.7,q[2]);G_.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1-.55*u;g.fillStyle=G_;g.fillRect(0,0,W,H);g.globalAlpha=1;rayos(cx,cy,30,H*(.16+.5*u),'rgba(255,255,255,'+(.95-.6*u)+')',t,.05,.2);rayos(cx,cy,18,H*(.3+.5*u),n?'rgba(255,210,63,.7)':'rgba(130,200,255,.7)',t+20,.03,.7)}
    const k=quieto||!da?0:Math.sin(t/14)*3.4*(1-u),av=quieto?0:-W*.05*(1-sube(t,0,gol*.7))+W*.03*u;g.drawImage(da?l.pega:l.alza,av+k,k*.6,W,H);
    if(da){/* arco del palo */const w=1-sube(t,gol,gol+260),[ax,ay]=punto(planoGolpe(PEGA),600,580),R_=Math.hypot(cx-ax,cy-ay);if(w>0&&!quieto){g.save();g.strokeStyle='rgba(255,255,255,'+.9*w+')';g.lineCap='round';for(const[r,n]of[[1.02,8],[.88,4],[.76,2]]){g.lineWidth=n*w;g.beginPath();g.arc(ax,ay,R_*r,-1.35,.45);g.stroke()}g.restore()}}
    /* la pali sale volando hacia la pantalla */const r=da?H*.055+H*.23*Math.pow(u,1.7):H*.055,X=da?cx+(W*.80-cx)*u:cx,Y=da?cy+(H*.24-cy)*u:cy;
    if(da&&!quieto)for(let i=5;i>0;i--){const v=Math.max(0,u-i*.045);g.globalAlpha=.12*(6-i);bola(cx+(W*.80-cx)*v,cy+(H*.24-cy)*v,H*.05+H*.23*Math.pow(v,1.7),n?'#ffb02e':'#bfe2ff')}g.globalAlpha=1;
    if(da&&u<.42){g.globalAlpha=1-sube(u,.24,.42);pum(cx,cy,H*(.26+.42*u),n?['#ff5a1f','#ffd23f']:['#2f7bff','#a8dcff']);g.globalAlpha=1}laPali(g,X,Y,r,t/60);
    if(da&&o.fin){const z=Math.min(W*1.8/o.fin.length,W*.13,H*.2),k2=rebota(sube(t,gol+30,gol+230));g.save();g.translate(W*.5,H*.86);g.rotate(-.05);g.scale(k2,k2);texto(o.fin,0,0,z,n?'#ffd23f':'#fff');g.restore()}}
  g.restore();
  const T_=ahora-o.i,bl=Math.max(.7*(1-sube(T_,0,140)),dCara?.85*(1-Math.min(1,Math.abs(T_-dCara)/90)):0);if(bl>0&&!quieto){g.fillStyle='rgba(255,255,255,'+Math.min(1,bl)+')';g.fillRect(0,0,W,H)}
}
/* o.cara: primero la cara y después el golpe. o.tono: newen (naranjo) o golpe (azul). o.txt, o.sub: letras de la cara; o.fin: letras del golpe */
async function escenaCorte(yo,o){
  preparaCorte(o.cara?'cara':'golpe');if(o.cara)preparaCorte('golpe');const cara=o.cara?1300:0,d=cara+(o.fin?1050:760),antes=camara;camara=1;cartel('');globo=null;corte.va=Object.assign({},o,{i:ahora,cara,d});raiz.dataset.corte='1';S.fx.viento();
  const vivo=()=>yo===turno&&corte.va;
  if(cara){espera(cara*.42).then(()=>vivo()&&S.fx.newen());espera(cara*.5).then(()=>vivo()?S.voz(P.voces.kuyfi,{v:.95}):null).then(()=>yo===turno?S.voz(P.voces.newen,{v:.95}):null)}
  espera(cara+GOLPE).then(()=>vivo()&&S.fx.golpe());
  await esperaO(d);salto=null;corte.va=null;delete raiz.dataset.corte;camara=antes;if(yo!==turno)throw 0;
}

/* ---------- vuelta de reloj ---------- */
let pasoPie=0,ultDt=0;
let lentos=0,cuenta_=0;
function vuelta(t){
  requestAnimationFrame(vuelta);const real=t-ult,dt=Math.min(50,real||16);ult=t;if(pausa){hornea(8);return}
  let q=dt*vel();const trozos=Math.max(1,Math.ceil(q/34));for(let i=0;i<trozos;i++)tic(q/trozos);pinta();
  /* si el aparato no alcanza a dibujar fluido, baja un poco la nitidez */
  if(horno.length)hornea(reloj?3:7);else if(real<400&&raiz.dataset.vista==='juego'){cuenta_++;if(real>27)lentos++;if(cuenta_>=90){if(lentos>50&&calidad>.52){calidad=Math.max(.5,calidad*.82);mide()}cuenta_=lentos=0}}
}
function tic(dt){
  ahora+=dt;ultDt=dt;
  for(let i=0;i<tareas.length;i++){const k=tareas[i];if(k.o){const q=Math.min(1,(ahora-k.i)/Math.max(1,k.f-k.i)),e=k.e(q);for(const p in k.a)k.o[p]=k.de[p]+(k.a[p]-k.de[p])*e}if(ahora>=k.f){tareas.splice(i--,1);k.r()}}
  efectos=efectos.filter(e=>ahora-e.i<e.d);fantasmas=fantasmas.filter(s=>ahora-s.t<300);
  if(tiembla>0)tiembla=Math.max(0,tiembla-dt/60);if(acerca>0)acerca=Math.max(0,acerca-dt/340);if(destello>0)destello=Math.max(0,destello-dt/260);
  /* el equipo sigue a Pichi, un poco más atrás */
  for(let i=0;i<equipo.length;i++){const a=equipo[i];if(a.suelto)continue;const x=pichi.x-(pichi.flip?-1:1)*(35+i*21),d=x-a.x;a.x+=d*(1-Math.pow(.0009,dt/1000));const fiesta=pichi.an==='baile'||pichi.an==='feliz';
    if(Math.abs(d)>(a.an==='corre'?2.5:7)){a.flip=d<0;a.pon('corre')}else{a.flip=pichi.flip&&!fiesta;a.pon(fiesta?'feliz':'quieto')}}
  /* pies y polvo */
  for(const a of[pichi,...Object.values(riv)])if((a.an==='corre'||a.an==='huye')&&a.z<2&&a.vis&&Math.abs(a.x-cam.x)<W/2+20){a.pie=(a.pie||0)+dt;if(a.pie>165){a.pie=0;polvo(a.x-(a.flip?-8:8),1);if(a===pichi)S.fx.paso()}}
  if(pichi.an==='huye'||pichi.an==='enojo'){pichi.va=(pichi.va||0)+dt;if(pichi.va>120){pichi.va=0;vapor(pichi)}}
  if(pichi.estela&&ahora-(pichi.te||0)>45){pichi.te=ahora;fantasmas.push({n:pichi.cuadro(),x:pichi.x,y:pichi.y,z:pichi.z,flip:pichi.flip,t:ahora})}
  if(pali.lleva){const d=pali.lleva,o=pichi.flip?-1:1,q=ahora/1000;pali.x=pichi.x+o*(27+Math.sin(q*13)*5);pali.z=Math.abs(Math.sin(q*13))*2;pali.g+=dt*.05}
  else if(pali.rueda)pali.g+=dt*.09;
  /* un txewa cruza la cancha de vez en cuando, y pasa una bandada */
  if(!perro.d&&ahora>perro.sig&&!calmo.matches){perro.d=Math.random()<.5?1:-1;perro.x=cam.x-perro.d*(W/1.7+50)}else if(perro.d){perro.x+=perro.d*dt*.105;if((perro.x-cam.x)*perro.d>W/1.7+90){perro.d=0;perro.sig=ahora+12000+Math.random()*9000}}
  if(!bandada.d&&ahora>bandada.sig&&!calmo.matches){bandada.d=Math.random()<.5?1:-1;bandada.x=bandada.d>0?-20:W+20;bandada.y=24+Math.random()*28}else if(bandada.d){bandada.x+=bandada.d*dt*.03;if(bandada.x<-70||bandada.x>W+70){bandada.d=0;bandada.sig=ahora+9000+Math.random()*9000}}
  if(modoCam){const m=modoCam(),k=1-Math.pow(.0022,dt/1000);cam.x+=(m-cam.x)*k}
  if(reloj)relojTic();
}

/* ---------- marcador ---------- */
let puntos=[0,0],posAhora=0;
function marcador(){
  const palos=n=>'<i class="palo"></i>'.repeat(n)+'<i class="palo vacio"></i>'.repeat(R.META-n);
  $('#m-pichi').innerHTML=palos(puntos[0]);$('#m-rival').innerHTML=palos(puntos[1]);
  $('#hud').setAttribute('aria-label','Pichi '+puntos[0]+', rivales '+puntos[1]);
  $('#fila').innerHTML=[-4,-3,-2,-1,0,1,2,3,4].map(k=>'<b class="'+(k===0?'cero':'')+(k===posAhora?' aqui':'')+'"></b>').join('');
}
/* premios en el marcador: yiwig kofke, el jarro que se llena de a sorbos y el kuyfi newen */
let vistoK=0;
function ponPremios(salta){
  const e=$('#premios');if(!e)return;const j=(n,cl)=>'<i class="ico'+(cl||'')+'" style="--i:'+n+'"></i>';
  const lleno=premios.muzay,t=n=>1+(n<lleno?4:n===lleno?premios.sorbos:0);
  e.innerHTML='<span class="k" id="p-k">'+j(0)+'<b>'+vistoK+'</b></span><span class="m" id="p-m">'+j(t(0))+j(t(1))+'</span>'+(conNewen()?'<span class="n" id="p-n">'+j(6)+'</span>':'');
  e.setAttribute('aria-label',vistoK+' yiwig kofke, '+lleno+' de 2 jarros de muzay'+(conNewen()?', kuyfi newen listo':''));
  if(salta){const q=$(salta);if(q){q.classList.add('salta')}}
}
/* las caras de quienes juegan con Pichi: se apagan cuando ya recuperaron la pali */
function ponEquipo(salta){const e=$('#equipo'),l=raiz.dataset.vista==='juego'?conPichi(et):[];e.hidden=!l.length;e.innerHTML=l.map((q,i)=>'<canvas data-c="'+q.pre+'" class="'+(usados.has(i)?'usado':'')+(salta===i?' salta':'')+'"></canvas>').join('');e.setAttribute('aria-label','Equipo de Pichi: '+(l.length-usados.size)+' de '+l.length+' pueden recuperar la pali');retratos(e)}
function ganaKofke(n,x,z){for(let i=0;i<n;i++)vuela(0,x+(i%3-1)*9,z+(i%2)*8,'#p-k',i*85,()=>{vistoK=Math.min(premios.kofke,vistoK+1);ponPremios('#p-k');S.fx.kofke()})}
function ponPos(p){if(p!==posAhora)S.fx.casilla();posAhora=p;marcador()}

/* ---------- pantallas de texto ---------- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const ico=(n,cl)=>'<i class="ico'+(cl?' '+cl:'')+'" style="--i:'+n+'" aria-hidden="true"></i>';
const mz=t=>'<span lang="arn" class="mz">'+esc(t)+'</span>';
const FIG={'iñche':'<svg class="fig" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4" fill="#e23b3b" stroke="#fff"/></svg>','eymi':'<svg class="fig" viewBox="0 0 10 10" aria-hidden="true"><rect x=".9" y=".9" width="8.2" height="8.2" fill="#3f7bff" stroke="#fff"/></svg>','fey':'<svg class="fig" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 .9 9.4 9.1H.6z" fill="#2fb457" stroke="#fff"/></svg>'};
const ICO={voz:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.2 5.6h2.6L8 2.2v11.6l-4.2-3.4H1.2z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/><path d="M10.4 5.6a3.6 3.6 0 0 1 0 4.8M12.4 3.4a6.6 6.6 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'};
const filaRep=i=>'<li><button class="parlante" data-a="'+i.a+'" aria-label="Escuchar '+esc(i.mz)+'">'+ICO.voz+'</button>'+mz(i.mz)+'<span>'+(i.p?FIG[i.p]+esc(PER[i.p])+' · '+esc(i.v):esc(i.es))+'</span></li>';
tab.addEventListener('click',e=>{const b=e.target.closest('.repaso .parlante');if(b)S.voz(b.dataset.a,{siempre:true})});
function vista(v){raiz.dataset.vista=v;if(v!=='juego')$('#equipo').hidden=true}
function cartel(t,sub,cl){const c=$('#cartel');c.className='cartel '+(cl||'');c.innerHTML=t?'<strong>'+t+'</strong>'+(sub?'<span>'+sub+'</span>':''):'';if(t){void c.offsetWidth;c.classList.add('ve')}}
let turno=0; /* sube cada vez que se sale: lo pendiente de antes ya no cuenta */

/* diálogo con letra por letra */
function dialogo(quien,html,o){
  o=o||{};return new Promise(res=>{
    tab.innerHTML='<div class="dialogo'+(o.cl?' '+o.cl:'')+'">'+(quien?'<p class="quien">'+quien+'</p>':'')+'<p class="dice" aria-live="polite"></p></div><div class="pie"><button class="boton chico" id="saltar">Saltar</button><button class="boton" id="sigue">'+(o.boton||'Seguir')+' <span class="flecha" aria-hidden="true"></span></button></div>';
    const p=tab.querySelector('.dice');p.innerHTML=html;
    const nodos=[];(function rec(n){n.childNodes.forEach(c=>{if(c.nodeType===3)nodos.push(c);else rec(c)})})(p);
    const total=nodos.map(n=>n.data);let i=0,j=0,listo=calmo.matches;p.setAttribute('aria-label',p.textContent);if(!listo){nodos.forEach(n=>{n.data=''})}
    const t=listo?0:setInterval(()=>{if(pausa)return;for(let q=0;q<2;q++){if(i>=nodos.length){clearInterval(t);listo=true;return}nodos[i].data+=total[i][j++]||'';if(j>=total[i].length){i++;j=0}}if(j%6===0)S.fx.letra()},26);
    const fin=v=>{clearInterval(t);document.removeEventListener('keydown',tecla);res(v)};
    const sig=()=>{if(!listo){clearInterval(t);listo=true;nodos.forEach((n,k)=>n.data=total[k])}else{S.fx.menu();fin(true)}};
    const tecla=e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();sig()}else if(e.key==='Escape')fin(false)};
    document.addEventListener('keydown',tecla);$('#sigue').onclick=sig;$('#saltar').onclick=()=>fin(false);$('#sigue').focus({preventScroll:true});
  });
}

/* ---------- pregunta ---------- */
let reloj=null,resp=null,qAct=null;const HUECO='<span class="hueco"></span>';
function ponPregunta(q){
  qAct=q;const i=q.i;let h;
  if(q.tipo==='dice')h='<p class="enun">¿Cómo se dice <q>'+esc(i.es)+'</q>?</p>';
  else if(q.tipo==='oye')h='<p class="enun oye"><button class="parlante" id="oir" aria-label="Escuchar otra vez">'+ICO.voz+'</button><span>¿Qué dijo?</span></p>';
  else if(q.tipo==='arma'||q.tipo==='escribe')h='<p class="enun oye"><button class="parlante" id="oir" aria-label="Escuchar otra vez">'+ICO.voz+'</button><span>'+(q.tipo==='arma'?'Arma lo que oíste':'¿Cómo se escribe?')+'</span></p>';
  else h='<p class="enun oye"><button class="parlante" id="oir" aria-label="Escuchar otra vez">'+ICO.voz+'</button><span><span id="forma" class="oculto">'+mz(i.mz)+'</span> ¿Quién?</span></p>';
  tab.innerHTML='<div class="pregunta"><div class="reloj" id="reloj"><i></i><b>'+q.seg*(mem.calma?2:1)+'</b></div>'+h+(q.tipo==='arma'?'<div class="armar" id="ops"><div class="linea">'+HUECO.repeat(q.sol.length)+'</div><div class="fichas">'+HUECO.repeat(q.sol.length)+'</div></div>':'<div class="ops n'+q.op.length+'" id="ops">'+HUECO.repeat(q.op.length)+'</div>')+'<p class="nota" id="nota"></p></div>';
  const o=$('#oir');if(o)o.onclick=()=>S.voz(i.a,{siempre:true});
}
/* armar la frase: las fichas suben a la línea en el orden en que se tocan; tocar una de arriba la devuelve */
function muestraFichas(q){q.puestas=q.puestas||[];const l=q.sol.map((_,n)=>{const j=q.puestas[n];return j===undefined?HUECO:'<button class="ficha" data-j="'+j+'">'+mz(q.fichas[j])+'</button>'}).join('');
  $('#ops').innerHTML='<div class="linea" aria-live="polite">'+l+'</div><div class="fichas">'+q.fichas.map((t,j)=>q.puestas.includes(j)?HUECO:'<button class="ficha" data-j="'+j+'"><kbd>'+(j+1)+'</kbd>'+mz(t)+'</button>').join('')+'</div>';
  $('#ops').querySelectorAll('.ficha').forEach(b=>b.onclick=()=>tocaFicha(+b.dataset.j))}
function tocaFicha(j){const q=qAct;if(!resp||!q||!q.fichas||j>=q.fichas.length)return;const n=q.puestas.indexOf(j);if(n>=0)q.puestas.splice(n,1);else q.puestas.push(j);S.fx.casilla();muestraFichas(q);if(q.puestas.length===q.sol.length)responde(q.puestas.every((j,n)=>q.fichas[j]===q.sol[n])?0:1)}
function muestraOps(q){
  if(q.tipo==='arma')return muestraFichas(q);
  $('#ops').innerHTML=q.op.map((o,k)=>'<button class="op'+(o.p?' per':'')+'" data-k="'+k+'"><kbd>'+(k+1)+'</kbd><span>'+(o.p?FIG[o.p]:'')+(o.mz?mz(o.t):esc(o.t))+(o.s?'<small>'+esc(o.s)+'</small>':'')+'</span></button>').join('');
  $('#ops').querySelectorAll('.op').forEach(b=>b.onclick=()=>responde(+b.dataset.k));
}
function responde(k){if(!resp)return;const r=resp;resp=null;document.dispatchEvent(new Event('palin:jugo'));r(k)}
function relojTic(){
  const q=Math.max(0,1-(ahora-reloj.i)/reloj.d),s=Math.ceil(q*reloj.d/1000);const e=$('#reloj');if(e){e.firstChild.style.transform='scaleX('+q.toFixed(3)+')';if(s!==reloj.s){reloj.s=s;e.lastChild.textContent=s;e.classList.toggle('poco',s<=2);if(s>0)S.fx.tic(s<=2)}}
  if(q<=0){reloj=null;responde(-1)}
}
/* al acercarse, cada rival se presenta; los pájaros dicen quiénes son */
let saludos=0;
function presenta(r,pos){const q=EQ.find(q=>q.pre===r.pre[0]);if(q.nombres){const[m,e]=q.nombres[+r.pre[1]];dice(r,m[0].toUpperCase()+m.slice(1),{h:82});const n=$('#nota');if(n)n.innerHTML=mz(m)+' = '+esc(e);S.fx.pio()}else if(q.grito&&saludos++%4===0){dice(r,q.grito,{h:82});S.fx[q.fx]()}}
async function enfrenta(pos,mazo,yo){
  const q=mazo.pregunta(pos),r=riv[pos];ponPos(pos);S.avance(Math.max(1,pos));S.musica(pos>0?'juego':'atras');animo='animo';
  ponPregunta(q);S.carga(q.i.a);presenta(r,pos);
  /* corre hasta el rival mientras se piensa la respuesta */
  const x=xP(pos),dist=Math.abs(x-pichi.x);pichi.flip=x<pichi.x;pichi.pon('corre');pali.lleva=true;pali.rueda=false;pali.y=0;
  modoCam=()=>pichi.x+38;
  let texto=true;
  const va=mueve(pichi,{x},Math.max(1150,Math.min(1900,dist*11)),'ambos').then(()=>{pichi.flip=false;pichi.pon('trota')});
  let habla=Promise.resolve();
  if(q.voz)habla=espera(260).then(()=>yo===turno?S.voz(q.i.a):null).then(v=>{if(v&&v.sono)texto=false});
  await Promise.all([va,habla]);if(yo!==turno)throw 0;
  /* sin sonido, la palabra se lee */
  if(q.tipo==='oye'&&texto){const s=tab.querySelector('.enun span');if(s)s.innerHTML='¿Qué significa '+mz(q.i.mz)+'?'}
  if((q.tipo==='arma'||q.tipo==='escribe')&&texto){const s=tab.querySelector('.enun span');if(s)s.innerHTML='¿Cómo se dice <q>'+esc(q.i.es)+'</q>?'}
  const fo=$('#forma');if(fo)fo.classList.remove('oculto');
  r.pon('alerta');globo=null;{const n=$('#nota');if(n)n.innerHTML=''}muestraOps(q);
  const seg=q.seg*(mem.calma?2:1);
  const k=await new Promise(res=>{resp=res;reloj={i:ahora,d:seg*1000,s:0}});
  reloj=null;if(yo!==turno)throw 0;
  const ok=k>=0&&q.op[k].ok;mazo.anota(q,ok);
  if(q.tipo==='arma'){const o=$('#ops');o.classList.add(ok?'bien':'mal');o.querySelectorAll('button').forEach(b=>b.disabled=true)}
  $('#ops').querySelectorAll('.op').forEach((b,j)=>{b.disabled=true;b.classList.add(q.op[j].ok?'bien':j===k?'mal':'fuera')});
  const n=$('#nota');if(n)n.innerHTML=(ok?'<b class="si">¡'+mz('Kümey')+'!</b> ':k<0?'<b class="no">¡Se acabó el tiempo!</b> ':'<b class="no">'+mz('Fotxü anay')+'.</b> ')+mz(q.i.mz)+(q.i.p?' = '+esc(PER[q.i.p]):' = '+esc(q.i.es));
  if(ok){mem.f[q.i.k]=Math.max(0,(mem.f[q.i.k]||0)-1);if(!mem.f[q.i.k])delete mem.f[q.i.k]}else mem.f[q.i.k]=Math.min(4,(mem.f[q.i.k]||0)+1);guarda();
  if(ok){const p=premios.bien();ganaKofke(p.kofke,pichi.x,44);if(p.muzay){vuela(5,pichi.x+6,60,'#p-m',260,()=>{S.fx.muzay();ponPremios('#p-m')});if(pos!==4&&!p.newen){cartel(mz('¡Muzay!'),'cuatro seguidas','mini');espera(1150).then(()=>yo===turno&&cartel(''))}}else ponPremios('#p-m');if(p.newen){if(pos===4)newenListo=true;else{newenListo=true;await espera(1000);if(yo!==turno)throw 0;await despiertaNewen(yo)}}}
  return{ok,q};
}
/* kuyfi newen: la fuerza de antes. Aguanta un golpe */
let newenListo=false;const conNewen=()=>premios.newen&&!newenListo; /* listo: ya se lo ganó, falta la escena */
async function despiertaNewen(yo){newenListo=false;mem.vioNewen=1;guarda();cartel('');horno.unshift(...['quieto','pega0','pega1','salta',...CORRE].map(p=>()=>F.silueta('p_'+p,'#ff9a1f')));
  await escenaCorte(yo,{cara:1,tono:'newen',txt:'¡Kuyfi newen!',sub:'la fuerza de antes',fin:'¡Aguantas un golpe!'});
  ponPremios('#p-n');acerca=1;tiembla=2;chispa(pichi.x,34,26,['#ffc933','#fff','#ff8a2a'],120)}
async function aguanta(pos,q,yo){
  const r=riv[pos];r.pon('pega');S.fx.viento();await espera(170);if(yo!==turno)throw 0;await escenaCorte(yo,{tono:'newen',fin:'¡Aguantó!'});
  S.fx.newen();acerca=1;tiembla=2.6;chispa(pichi.x+22,26,26,['#ffc933','#fff','#ff8a2a'],130);efectos.push({t:'g',x:pichi.x+20,z:24,vx:0,vz:0,i:ahora,d:460});pichi.pon('enojo');ponPremios();pali.lleva=true;
  cartel(mz('¡Kuyfi newen!'),'Pichi aguantó el golpe','oro medio');S.voz(q.i.a);const x=r.x;r.pon('uy');mueve(r,{x:x+22},220,'sale').then(()=>espera(420)).then(()=>{r.pon('quieto');return mueve(r,{x},360,'ambos')});await espera(1350);cartel('');if(yo!==turno)throw 0;pichi.pon('quieto')}
/* alguien del equipo recupera la pali y se la devuelve a Pichi: sigue en el mismo puesto */
async function recupera(pos,q,yo){
  const n=[...equipo.keys()].find(i=>!usados.has(i)),a=equipo[n],c=CON[n],r=riv[pos];usados.add(n);S.fx.mal();pali.lleva=false;pali.rueda=true;r.pon('pega');await espera(130);S.fx.tok();chispa(pali.x,8,8,['#fff','#ffc933']);pichi.pon('mareo');acerca=.6;
  a.suelto=true;const y=a.y,X=pichi.x-104;mueve(pali,{z:58},420,'sale').then(()=>mueve(pali,{z:0},420,'entra'));mueve(pali,{x:X+16},900,'sale').then(()=>{pali.rueda=false});a.flip=true;a.pon('corre');await mueve(a,{x:X},760,'ambos');if(yo!==turno)throw 0;
  a.flip=false;a.pon('pega');S.fx.viento();await espera(150);S.fx.tok();S.voz(P.voces[c.voz]);chispa(X+16,8,14,['#fff','#ffc933','#8ff0b0'],90);cartel(mz('¡'+mayu(c.mz)+'!'),'te recuperó la pali','oro medio');ponEquipo(n);pali.rueda=true;mueve(pali,{z:40},300,'sale').then(()=>mueve(pali,{z:0},300,'entra'));
  await mueve(pali,{x:pichi.x+26},620,'lin');pali.rueda=false;pali.lleva=true;pichi.pon('trota');a.y=y;a.suelto=false;S.voz(q.i.a);r.pon('uy');await espera(900);cartel('');r.pon('quieto');if(yo!==turno)throw 0;pichi.pon('quieto')}
const PER={'iñche':'yo','eymi':'tú','fey':'él o ella'};

/* ---------- jugadas ---------- */
let jug=0;
async function pasaRival(pos,q){
  const r=riv[pos],x0=pichi.x,X=r.x,tipo=pos===4?3:jug++%3;S.fx.bien();S.voz(q.i.a);
  pali.lleva=false;pali.rueda=true;
  if(tipo===0){ /* la pali pasa por debajo y Pichi por el lado */
    pichi.pon('pega');S.fx.tok();mueve(pali,{x:X+62,z:0},430,'sale');r.pon('pega');S.fx.viento();await espera(150);pichi.pon('corre');pichi.y=7;await mueve(pichi,{x:X+36},470);pichi.y=0;r.pon('uy');r.flip=true;
  }else if(tipo===1){ /* sombrerito */
    pichi.pon('pega');S.fx.tok();r.pon('uy');mueve(pali,{z:96},300,'sale').then(()=>mueve(pali,{z:0},300,'entra'));mueve(pali,{x:X+66},600);await espera(130);pichi.pon('salta');S.fx.salto();polvo(pichi.x,4);mueve(pichi,{z:58},300,'sale').then(()=>mueve(pichi,{z:0},280,'entra'));await mueve(pichi,{x:X+38},580);pichi.pon('corre');polvo(pichi.x,4);S.fx.paso();r.flip=true;
  }else if(tipo===2){ /* finta: amaga, el rival cae */
    pichi.estela=true;pichi.pon('corre');r.pon('pega');S.fx.viento();pali.lleva=true;await mueve(pichi,{x:x0-14},150);pichi.y=8;await mueve(pichi,{x:X+40},360,'sale');pichi.estela=false;pichi.y=0;r.pon('cae');S.fx.caida();tiembla=1.6;acerca=.7;polvo(r.x,6);efectos.push({t:'e',a:r,h:52,x:0,z:0,vx:0,vz:0,i:ahora,d:1300});r.flip=true;
  }else{ /* el último: en cámara lenta */
    pichi.pon('pega');S.fx.tok();await espera(70);camara=calmo.matches?1:.42;acerca=1.2;pichi.pon('salta');S.fx.salto();pichi.estela=true;r.pon('uy');mueve(pali,{z:80},300,'sale').then(()=>mueve(pali,{z:0},300,'entra'));mueve(pali,{x:X+74},600);mueve(pichi,{z:66},300,'sale').then(()=>mueve(pichi,{z:0},270,'entra'));chispa(pichi.x,40,10,['#ffc933','#fff'],70);await mueve(pichi,{x:X+44},570);camara=1;pichi.estela=false;pichi.pon('corre');polvo(pichi.x,6);r.flip=true;
  }
  pali.lleva=true;pali.rueda=false;const rr=r;espera(1500).then(()=>{if(rr.an==='cae'||rr.an==='uy')rr.pon('quieto')});
}
async function pierde(pos,q,a){ /* le quitan la pali y vuelve corriendo, con rabia */
  const r=riv[pos];S.fx.mal();pali.lleva=false;pali.rueda=true;r.pon('pega');await espera(130);S.fx.tok();chispa(pali.x,8,8,['#fff','#ffc933']);tiembla=1.4;
  const dx=xP(a)+30;mueve(pali,{z:70},520,'sale').then(()=>mueve(pali,{z:0},620,'entra')).then(()=>mueve(pali,{z:12},140,'sale')).then(()=>mueve(pali,{z:0},140,'entra'));mueve(pali,{x:dx},1500,'sale').then(()=>{pali.rueda=false});
  pichi.pon('mareo');acerca=.7;S.voz(q.i.a);await espera(330);r.pon('feliz');pichi.pon('enojo');dice(pichi,'¡Fotxü anay!');animo='calma';await espera(760);
  globo=null;pichi.flip=true;pichi.pon('huye');S.musica('atras');modoCam=()=>pichi.x-34;
  const x=xP(a),d=Math.abs(x-pichi.x);const pas=[];for(const k in riv)if(+k!==pos){const o=riv[k];if(o.x<pichi.x&&o.x>x)pas.push(o)}
  /* los demás miran cómo pasa de vuelta */
  const mira=cada(60,()=>{for(const o of Object.values(riv))o.flip=pichi.x>o.x+4});
  await mueve(pichi,{x:x-4},Math.max(900,Math.min(2600,d*4.2)),'ambos');clearInterval(mira);
  for(const k in riv){riv[k].flip=false;riv[k].pon('quieto')}
  pichi.flip=false;pichi.pon('enojo');ponPos(a);await espera(420);
}
let paso_=[];
async function raya(yo){
  S.musica(null);S.silencio();pichi.pon('corre');pali.lleva=true;modoCam=()=>Math.min(pichi.x+44,FIN+6);animo='fiesta';
  await mueve(pichi,{x:FIN-46},620);if(yo!==turno)throw 0;await escenaCorte(yo,{tono:'golpe'});pichi.pon('pega');pali.lleva=false;pali.rueda=true;S.fx.viento();acerca=1;chispa(pali.x,6,10,['#fff','#ffc933']);await mueve(pali,{x:FIN+34,z:0},330,'lin');mueve(pali,{x:FIN+120},900,'sale');
  if(yo!==turno)throw 0;puntos[0]++;marcador();const pr=premios.raya();S.fx.raya();if(pr.limpia)confeti(70);ganaKofke(pr.kofke,FIN-10,30);ponPremios();destello=.8;tiembla=2.4;efectos.push({t:'g',x:FIN,z:10,vx:0,vz:0,i:ahora,d:520});cartel('¡RAYA!',pr.doble?'¡dos rayas sin errores!':pr.limpia?'¡sin errores!':'Pichi '+puntos[0]+' · Rivales '+puntos[1],'oro');
  tab.innerHTML='<div class="dialogo festejo"><p class="dice grito">'+mz('¡Yayayaya!')+'</p><p class="gana">'+ico(0)+'<b>+'+pr.kofke+'</b> <span>'+mz('yiwig kofke')+(pr.doble?', por dos rayas sin errores':pr.limpia?', por raya sin errores':'')+'</span></p>'+(pr.limpia?'<p class="gana">'+ico(5)+'<span>Te sirvieron '+mz('muzay')+'</span></p>':'')+'<p class="quien">Con esto pasaste</p><ul class="repaso">'+[...new Map(paso_.map(i=>[i.k,i])).values()].slice(-4).map(filaRep).join('')+'</ul></div><div class="pie"><button class="boton" id="sigue">Seguir <span class="flecha" aria-hidden="true"></span></button></div>';
  S.voz(P.voces.afafan,{v:.45,encima:true});pichi.pon('feliz');for(const k in riv)riv[k].pon('quieto');
  await espera(1050);if(yo!==turno)throw 0;cartel('');if(newenListo)await despiertaNewen(yo);
  /* choyke purrun */
  ponHora(EQ[et].hora+puntos[0]+puntos[1]);pideHora(hora+1);S.musica('baile',{reinicia:true});baileDesde=S.fase(performance.now()).n;await mueve(pichi,{x:FIN},320);pichi.pon('baile');modoCam=()=>pichi.x+10;
  const bx=pichi.x;let sigue=true;const plata=cada(420,()=>{if(!pausa&&sigue&&pr.limpia)confeti(5)});(async()=>{while(sigue){pichi.flip=false;await mueve(pichi,{x:bx+20},1500,'ambos');if(!sigue)break;pichi.flip=true;await mueve(pichi,{x:bx-26},1500,'ambos')}})();
  const lis=esperaO(6800);const b=$('#sigue');if(b){b.onclick=()=>salto&&salto();b.focus({preventScroll:true})}
  espera(3300).then(()=>{if(sigue&&yo===turno)S.voz(P.voces.afafancorto,{v:.36,encima:true})});
  const chis=cada(240,()=>{if(!pausa&&sigue)chispa(pichi.x+Math.random()*50-25,66,3,['#ffc933','#fff','#c9b6ff'],46)});
  await lis;sigue=false;clearInterval(chis);clearInterval(plata);pichi.flip=false;if(yo!==turno)throw 0;
}
async function contra(pos,q,yo,burla){
  const r=riv[pos];S.fx.mal();pali.lleva=false;pali.rueda=true;r.pon('pega');await espera(130);S.fx.tok();S.voz(q.i.a);chispa(pali.x,8,8,['#fff','#ffc933']);pichi.pon('mareo');modoCam=()=>-FIN+58;
  mueve(pali,{z:34},420,'sale').then(()=>mueve(pali,{z:0},420,'entra'));await mueve(pali,{x:-FIN-60},1150,'lin');if(yo!==turno)throw 0;
  puntos[1]++;marcador();premios.contra();S.silencio();S.fx.contra();tiembla=2;efectos.push({t:'g',x:-FIN,z:10,vx:0,vz:0,i:ahora,d:520});cartel('¡PUNTO EN CONTRA!',et&&(pos>0||pos>-3)?'¡al tiro!':'Pichi '+puntos[0]+' · Rivales '+puntos[1],'pena');animo='calma';ponHora(EQ[et].hora+puntos[0]+puntos[1]);
  modoCam=()=>(pichi.x+r.x)/2;r.pon('feliz');await espera(1350);cartel('');if(yo!==turno)throw 0;
  if(burla&&F.hay(r.pre+'burla0')){await mueve(r,{x:pichi.x+50},260);r.pon('burla');S.fx.burla();dice(r,'¡Ja, ja, ja!',{h:80});await espera(1250);S.fx.risa();dice(r,'¿Y tu equipo?',{h:80});await espera(1150);globo=null}
  /* se enoja y empuja */
  pichi.pon('enojo');dice(pichi,'¡Grrr!');await espera(720);globo=null;pichi.pon('corre');await mueve(pichi,{x:r.x-36},220,'entra');pichi.pon('empuja');await espera(110);S.fx.empuje();tiembla=2.6;acerca=1;chispa(r.x-8,34,12,['#fff','#ffc933','#ff8f6b'],90);r.pon('cae');S.fx.caida();mueve(r,{x:r.x+44},380,'sale');mueve(r,{z:22},150,'sale').then(()=>mueve(r,{z:0},200,'entra'));polvo(r.x+20,7);
  efectos.push({t:'e',a:r,h:46,x:0,z:0,vx:0,vz:0,i:ahora,d:1900});S.fx.estrellas();pichi.pon('enojo');
  const n=$('#nota');if(n)n.innerHTML='Empujar así es falta, Pichi. Hasta en este juego.';await espera(1750);if(yo!==turno)throw 0;
}
function ubica(){arma();equipo=conPichi(et).map((q,i)=>new Actor(q.pre+'_',-60-i*21,{y:i%2?8:-9,desf:i*190}));pali.x=0;pichi.x=-25;pichi.pon('cruce');const r=riv[1];r.x=25;r.pon('alerta');cam.x=0;modoCam=()=>0;posAhora=0;marcador()}
async function saque(yo,primero){
  /* punto cero: dos wiños cruzados sobre la pali */
  await telon(true);ubica();S.fx.menu();S.avance(1);S.musica('juego',{reinicia:true});animo='animo';const q=EQ[et],nueva=primero&&!mem.w[R.ETAPAS[et].id];
  tab.innerHTML='<div class="dialogo saque"><p class="dice">'+(primero?(q.nombre?q.regla:q.lugar?mz(mayu(q.lugar.mz))+' <span class="glosa">'+q.lugar.es+'</span>. '+q.regla:et?mz(mayu(q.mz))+'. '+q.regla:'Pichi parte en el <b>0</b>, al medio. Cruza la raya de adelante para hacer un punto.'):'¡Otra vez al medio!')+'</p><p class="cuenta" id="cuenta" aria-live="polite"></p></div>';
  await telon(false);if(primero){if(et&&S.fx[q.fx])S.fx[q.fx]();await esperaO(nueva&&et?3400:1500);salto=null}
  if(yo!==turno)throw 0;S.voz(P.voces.cuenta,{v:.8});
  for(const n of CUENTA){if(yo!==turno)throw 0;const c=$('#cuenta');if(c)c.innerHTML=mz(n);await espera(CUENTA_MS/CUENTA.length)}
  if(yo!==turno)throw 0;const r=riv[1];S.fx.tok();S.fx.rama();chispa(0,18,16,['#fff','#ffc933'],90);tiembla=2;efectos.push({t:'g',x:0,z:20,vx:0,vz:0,i:ahora,d:420});cartel(mz('¡SHÜGÜLL!'),'se juntan dos en el palin','oro');pichi.pon('pega');r.pon('pega');await espera(520);
  r.flip=true;r.pon('corre');mueve(r,{x:xR(1)},620,'sale').then(()=>{r.flip=false;r.pon('quieto')});await espera(380);cartel('');
}
function telon(c){const t=$('#telon');t.classList.toggle('baja',c);return espera0(calmo.matches?10:c?230:160)}

/* ---------- partido ---------- */
async function partido(tema,etapa){
  const yo=++turno;corta();if(etapa!==undefined)et=etapa;const E=R.ETAPAS[et],q=EQ[et];puntos=[0,0];camara=1;titulo=false;premios=new R.Premios();vistoK=0;newenListo=false;usados.clear();saludos=0;perro.d=0;
  vienen(etapa===undefined?et:etapa);if(horno.length>12){await telon(true);tab.innerHTML='<div class="menu"><p class="chica">Ya vienen '+(q.nombre?'de todos los equipos':mz(q.mz))+'…</p></div>';for(let i=0;horno.length&&i<90;i++){hornea(20);await espera0(0);if(yo!==turno)return}}
  vista('juego');ponEquipo();S.etapa([0,1,2,3,1,2,2,3,3][et]);ponHora(q.hora);pideHora(q.hora+1);horno.push(()=>preparaCorte('cara'),()=>preparaCorte('golpe'));cartel('');ponPremios();
  const mazo=new R.Mazo(tema,mem.f,null,E);mazo.mazo.forEach(i=>S.carga(i.a));['afafan','afafancorto','cuenta','kuyfi','newen'].forEach(f=>S.carga(P.voces[f]));
  try{
    let primero=true;
    while(puntos[0]<R.META&&puntos[1]<R.META){
      await saque(yo,primero);primero=false;let pos=1;paso_=[];
      for(;;){const{ok,q}=await enfrenta(pos,mazo,yo);if(ok)paso_.push(q.i);
        if(!ok&&premios.mal()){await aguanta(pos,q,yo);continue}
        if(!ok&&usados.size<equipo.length){ponPremios();await recupera(pos,q,yo);continue}
        const s=R.paso(pos,ok,E);ponPremios();
        if(s.t==='raya'){await pasaRival(pos,q);await raya(yo);break}
        if(s.t==='pasa'){await pasaRival(pos,q);pos=s.a}
        else if(s.t==='atras'){await pierde(pos,q,s.a);pos=s.a}
        else{await contra(pos,q,yo,s.burla);break}
        if(yo!==turno)throw 0}
    }
    await final(yo,mazo,tema);
  }catch(e){if(e!==0)throw e}
}
/* Pichi se pone lo que ganó */
async function estrena(yo,q){
  const pr=PRENDA[q];await telon(true);arma();vista('premio');titulo=false;ponHora(0);const e0=et;et=0;for(const k in riv)riv[k].vis=false;pali.vis=false;cam.x=0;modoCam=()=>0;pichi.x=0;animo='animo';S.musica('fin',{reinicia:true});
  tab.innerHTML='<div class="dialogo premio"><p class="quien">Ganaste ropa nueva</p><p class="dice grito">'+mz('¡'+pr.mz[0].toUpperCase()+pr.mz.slice(1)+'!')+'</p><p class="dice">'+esc(pr.frase)+' <span class="glosa">'+(pr.col===undefined?'La encuentras en «Ropa».':'Le cambias el color en «Ropa».')+'</span></p></div><div class="pie"><button class="boton" id="sigue">Seguir <span class="flecha" aria-hidden="true"></span></button></div>';
  let listo;const pr_=new Promise(s=>listo=s);$('#sigue').onclick=()=>{S.fx.menu();listo()};$('#sigue').focus({preventScroll:true});
  await telon(false);efectos.push({t:'k',ic:pr.ico,x0:W/2,y0:-10,X:W/2,Y:PISO-66,i:ahora,d:900,x:0,z:0,vx:0,vz:0});await espera(900);if(yo!==turno)throw 0;
  ropa()[pr.lug]=q;mem.vi[mem.sx==='z'?'z':'w']=mem.e;guarda();viste();destello=.7;acerca=1;S.fx.premio();confeti(80);chispa(0,40,30,FIESTA,130);pichi.pon('feliz');animo='fiesta';if(pr.voz)S.voz(P.voces[pr.voz]);
  (async()=>{for(let i=0;yo===turno&&raiz.dataset.vista==='premio';i++){await espera(1700);if(yo!==turno||raiz.dataset.vista!=='premio')break;pichi.flip=!pichi.flip;pichi.pon(i%2?'feliz':'quieto');if(i%2)confeti(14)}})();await pr_;et=e0;if(yo!==turno)throw 0;
}
/* segunda vuelta: quien jugó en contra ahora juega con Pichi */
async function suma(yo,c){
  await telon(true);arma();vista('premio');titulo=false;ponHora(EQ[et].hora);for(const k in riv)riv[k].vis=false;pali.vis=false;cam.x=0;modoCam=()=>0;pichi.x=-20;animo='animo';S.musica('fin',{reinicia:true});
  const n=CON.indexOf(c),a=new Actor(c.pre+'_',W/2+50,{flip:true,suelto:true});extras=[...CON.slice(0,n).map((q,i)=>new Actor(q.pre+'_',[-66,72,-108][i],{y:i%2?7:-8,an:'feliz',desf:i*140})),a];
  tab.innerHTML='<div class="dialogo premio"><p class="quien">Se suma a tu equipo</p><p class="dice grito">'+mz('¡'+mayu(c.mz)+'!')+'</p><p class="dice">Jugó en contra y ahora juega contigo. <span class="glosa">'+mz(c.mz)+' = '+c.es+'. Una vez en cada palin recupera la pali cuando te la quitan. Tu equipo: '+(n+1)+' de '+CON.length+'.</span></p></div><div class="pie"><button class="boton" id="sigue">Seguir <span class="flecha" aria-hidden="true"></span></button></div>';
  let listo;const pr=new Promise(s=>listo=s);$('#sigue').onclick=()=>{S.fx.menu();listo()};$('#sigue').focus({preventScroll:true});await telon(false);a.pon('corre');await mueve(a,{x:28},900,'sale');if(yo!==turno)throw 0;
  a.pon('feliz');pichi.pon('feliz');for(const o of extras)o.t0=a.t0;S.fx.premio();S.voz(P.voces[c.voz]);confeti(70);chispa(6,44,26,FIESTA,120);destello=.5;animo='fiesta';await pr;if(yo!==turno)throw 0;
}
/* el último palin ganado: ahora sí hubo equipo */
async function cierra(yo){
  await telon(true);arma();vista('premio');titulo=false;ponHora(1);for(const k in riv)riv[k].vis=false;pali.vis=false;cam.x=0;modoCam=()=>0;pichi.x=0;pichi.y=4;animo='fiesta';S.musica('baile',{reinicia:true});baileDesde=S.fase(performance.now()).n;pichi.pon('baile');
  extras=[...CON.map((q,i)=>new Actor(q.pre+'_',[-42,42,-82,82][i],{y:-6-(i>1?5:0),an:'feliz',desf:i*150,flip:i%2===1})),...['n1','u1'].map((q,i)=>new Actor(q+'_',[-122,122][i],{y:-15,an:'feliz',desf:90+i*200,flip:i===1}))];
  tab.innerHTML='<div class="dialogo premio"><p class="quien">El último palin</p><p class="dice grito">¡Ahora sí es palin!</p><p class="dice">Pichi ganó con equipo, no '+oa('solo','sola')+'. En mapuzugun, <b>'+mz('kon')+'</b> es quien juega contigo y también quien juega en contra: <b>es la misma palabra.</b></p></div><div class="pie"><button class="boton" id="sigue">'+'<span>Al '+mz('mizawün')+'</span> <span class="flecha" aria-hidden="true"></span></button></div>';
  let listo;const pr=new Promise(s=>listo=s);$('#sigue').onclick=()=>{S.fx.menu();listo()};$('#sigue').focus({preventScroll:true});await telon(false);S.fx.premio();S.voz(P.voces.afafan,{v:.45,encima:true});confeti(110);const m=cada(700,()=>{if(!pausa)confeti(10)});await pr;clearInterval(m);if(yo!==turno)throw 0;
}
async function final(yo,mazo,tema){
  const gano=puntos[0]>puntos[1],id=R.ETAPAS[et].id,q=EQ[et],w=mem.w[id]=mem.w[id]||{},a=w[tema.id]||[0,0],c0=Math.min(R.COMIDAS,R.cuentaComidas(mem.w));w[tema.id]=[a[0]+(gano?1:0),a[1]+1];const c1=Math.min(R.COMIDAS,R.cuentaComidas(mem.w)),trae=c1>c0?COMIDA[c0]:null,E=R.ETAPAS[et];
  const antes=mem.k;mem.k+=premios.kofke;const colores=COL.filter((c,i)=>R.COLORES[i]>antes&&R.COLORES[i]<=mem.k),prox=R.COLORES.find(n=>n>mem.k),nueva=gano&&et===mem.e;if(nueva)mem.e++;guarda();cartel('');
  if(nueva)await(et<4?estrena(yo,ganaDe(et)):et<ULTIMA?suma(yo,CON[et-4]):cierra(yo));
  await telon(true);vista('final');S.musica('fin',{reinicia:true});S.fx.final();animo=gano?'fiesta':'animo';cartel('');
  /* mizawün: después del palin se come, y se comparte con todos */
  arma();const suyos=CON.slice(0,Math.max(0,Math.min(CON.length,gano&&et>=4&&et<ULTIMA?et-3:E.eq||0))).map(c=>c.pre+'_'),otros=[...suyos,...[1,2,3,4,-1,-4].map(k=>riv[k].pre)].slice(0,6);pali.vis=false;riv={};ponHora(3);cam.x=0;modoCam=()=>0;pichi.x=-34;pichi.y=-15;pichi.pon('come');pichi.mano=0;pichi.lado=26;pichi.alto=30;
  const A_=(i,x,o)=>new Actor(otros[i],x,Object.assign({an:'feliz',desf:i*130},o));
  extras=[Object.assign(new Actor('r0_',118),{img:'puesto',y:-26}),Object.assign(new Actor('r0_',0),{img:'mizawun',y:14}),new Actor('m_',-84,{an:'ms',y:-17}),A_(0,24,{y:-16,mano:5,lado:-24,alto:30}),A_(1,74,{y:-13}),A_(2,-128,{flip:true,y:-6,mano:0,lado:-24,alto:30}),A_(3,122,{y:-2}),A_(4,-176,{flip:true,y:-10}),A_(5,172,{y:-9,mano:0,lado:-24,alto:30}),...ponMesa(c1)];if(trae)espera(gano?3300:900).then(()=>yo===turno&&S.voz(P.voces[trae[2]||trae[0]]));
  if(gano)espera(500).then(()=>yo===turno&&S.voz(P.voces.kineafafan).then(()=>yo===turno&&S.voz(P.voces.afafancorto,{encima:true,v:.42})));else espera(500).then(()=>yo===turno&&S.voz(P.voces.fotxu).then(()=>yo===turno&&S.voz(P.voces.kakine)));
  const F=[...mazo.fallos.values()],sig=et+1<EQ.length&&abiertas()>et?EQ[et+1]:null;
  tab.innerHTML='<div class="final"><h2>'+(gano?(E.eq?'¡Ganó el equipo de Pichi!':'¡Ganó Pichi!'):q.nombre?'Ganó '+contraQ(q):'Ganaron '+mz(q.mz))+' <span class="tanto">'+puntos[0]+' a '+puntos[1]+'</span></h2>'
    +'<p>Esto es el '+mz('mizawün')+': después del palin se come y se comparte. '+(E.eq?(gano?'Con equipo es otra cosa.':'La revancha se juega con el mismo equipo.'):gano?(et<4?'La próxima, con equipo.':'Ya se está armando el equipo.'):'Ocho juegan mejor que uno.')+'</p>'
    +'<p class="gana">'+ico(12)+'<b>'+premios.kofke+'</b> <span>'+mz('yiwig kofke')+' para compartir</span></p>'
    +(trae?'<p class="gana trae"><button class="parlante" id="oye-comida" aria-label="Escuchar '+trae[0]+'">'+ICO.voz+'</button>'+plato_(c0)+'<span>Comida nueva: '+mz(trae[0])+'<small>'+esc(trae[1])+'</small></span></p>':'')
    +'<p class="refran">'+mz('Chumten nielu che, mizawi.')+'<span>Lo que tenga la gente, lo comparte, aunque sea poco.</span></p>'
    +colores.map(c=>'<p class="gana color"><i class="tinta" style="--c:'+c.c[0]+'"></i><span>Color nuevo para la ropa: '+mz(c.mz)+', '+c.es+'</span></p>').join('')
    +(prox&&!mem.todo?'<div class="barra" role="img" aria-label="Llevas '+mem.k+' de '+prox+' para el próximo color"><i style="transform:scaleX('+Math.max(.02,(mem.k-(R.COLORES.filter(n=>n<=mem.k).pop()))/(prox-(R.COLORES.filter(n=>n<=mem.k).pop())))+')"></i><span>'+(prox-mem.k)+' más y se abre otro color</span></div>':'')
    +(F.length?'<h3>Para la revancha</h3><ul class="repaso">'+F.map(filaRep).join('')+'</ul>':'<p class="limpio">No se te escapó ninguna. '+mz('¡Münha kümey!')+'</p>')
    +'</div><div class="pie"><button class="boton chico" id="otro">Etapas</button><button class="boton" id="otra">'+'<span>'+(gano&&sig?(sig.lugar?'Sigue: '+mz(sig.lugar.mz):sig.nombre?'Sigue: con equipo':'Contra '+mz(sig.mz)):gano?'Otra vez':'Revancha')+'</span> <span class="flecha" aria-hidden="true"></span></button></div>';
  const n=gano&&sig?et+1:et;$('#otra').onclick=async()=>{S.fx.elige();await cuentaLoQueSigue(n);partido(tema,n)};{const b=$('#oye-comida');if(b)b.onclick=()=>S.voz(P.voces[trae[2]||trae[0]],{siempre:true})}$('#otro').onclick=()=>{S.fx.menu();eligeEtapa()};tab.scrollTop=0;
  await telon(false);$('#otra').focus({preventScroll:true});if(nueva&&(et===3||et===ULTIMA))confeti(90)
}

/* ---------- portada, historia y temas ---------- */
/* las frases completas se abren en la segunda vuelta */
const TODOS=(l=>[...l,R.mezcla(l)])(P.temas.filter(t=>!t.vuelta)),TODOS2=(l=>[...l,R.mezcla(l)])(P.temas.slice().sort((a,b)=>(b.vuelta||0)-(a.vuelta||0))),temasDe=k=>k<4?TODOS:TODOS2;
const plato_=(n,cl)=>'<i class="plato'+(cl||'')+'" style="--i:'+n+'" aria-hidden="true"></i>';
const ponMesa=n=>PUESTO.slice(0,n).map(([x,y],i)=>Object.assign(new Actor('r0_',x),{comida:i,y}));
function portada(){
  ++turno;corta();et=0;premios=new R.Premios();arma();ponHora(0);vista('titulo');titulo=true;cartel('');puntos=[0,0];posAhora=0;marcador();animo='calma';pichi.x=0;pichi.pon('quieto');pali.x=26;cam.x=0;const t0=ahora;for(const k in riv)riv[k].vis=false;modoCam=()=>Math.sin((ahora-t0)/5200)*150;pichi.vis=true;
  const yo=turno;(async()=>{while(yo===turno){pichi.flip=false;pichi.pon('corre');pali.lleva=true;await mueve(pichi,{x:150},3000,'ambos');pichi.pon('quieto');await espera(900);if(yo!==turno)return;pichi.flip=true;pichi.pon('corre');await mueve(pichi,{x:-150},4200,'ambos');pichi.pon('quieto');await espera(900)}})();modoCam=()=>pichi.x*.8;
  tab.innerHTML='<div class="menu"><button class="boton grande" id="jugar">'+mz('¡Palin awkantuayiñ!')+'</button><p class="chica">Juguemos palin: ocho rivales, una pali y puro '+mz('mapuzugun')+'.</p>'+ajustes()+'</div>';
  engancha();$('#jugar').onclick=async()=>{S.abre();S.fx.elige();S.musica('menu');if(!mem.sx)await eligeQuien();if(!mem.intro)await historia();else if(!mem.premios)await cuentaPremios();eligeEtapa()};
}
function ajustes(){const b=(k,t)=>'<button class="llave" role="switch" aria-checked="'+(!!mem[k])+'" data-k="'+k+'"><i aria-hidden="true"></i>'+t+'</button>';return'<div class="ajustes">'+b('musica','Música')+b('voces','Voces')+b('calma','A tu ritmo')+'</div><p class="nota-calma">«A tu ritmo» da el doble de tiempo.</p>'}
function engancha(){tab.querySelectorAll('.llave').forEach(b=>b.onclick=()=>llave(b));}
function llave(b){const k=b.dataset.k;mem[k]=!mem[k];b.setAttribute('aria-checked',mem[k]);guarda();S.abre();S.ajusta({musica:mem.musica,voces:mem.voces});S.fx.menu()}
async function historia(){
  const yo=++turno;corta();et=0;premios=new R.Premios();arma();ponHora(0);vista('historia');titulo=false;cartel('');S.musica('menu');for(const k in riv)riv[k].vis=true;pali.lleva=false;
  const fin=()=>{mem.intro=1;guarda();globo=null;extras=[]};
  /* 1: el equipo completo */
  pichi.vis=false;pali.vis=true;pali.x=0;cam.x=-190;modoCam=()=>cam.x+(150-cam.x)*.28;animo='animo';
  if(!await dialogo('','El palin se juega en equipo. Es <b>colectivo</b>: nadie juega solo y nadie gana solo.'))return fin();
  /* 2: se agranda */
  pichi.vis=true;pichi.x=-190;pichi.pon('corre');pali.x=-40;modoCam=()=>pichi.x+50;for(const k in riv)riv[k].pon(k%2?'alerta':'quieto');mueve(pichi,{x:-66},1300,'sale').then(()=>{pichi.pon('feliz');if(yo===turno)dice(pichi,oa('¡Yo solito!','¡Yo solita!'))});
  if(!await dialogo('','Pero hoy Pichi quiso jugar <b>'+oa('solo','sola')+'</b>. '+oa('Solo','Sola')+' contra ocho.'))return fin();
  globo=null;S.voz(P.voces.munhaweza,{v:.75});tiembla=1.5;animo='calma';for(const k in riv)riv[k].pon('uy');dice(extrasMama(),'¡Rume chekawi Pichi!',{h:12});pichi.pon('quieto');modoCam=()=>-14;
  if(!await dialogo('La gente',mz('¡Rume chekawi Pichi!')+' <span class="glosa">¡Pichi se agrandó!</span><span class="otra">'+mz('¡Münha weza!')+' <span class="glosa">¡Qué malo!</span></span>',{cl:'fuerte'}))return fin();
  globo=null;pichi.pon('enojo');for(const k in riv)riv[k].pon('quieto');
  if(!await dialogo('Pichi','Tranqui. Con mi '+mz('wiño')+' <span class="glosa">el palo</span> y esta '+mz('pali')+' <span class="glosa">la pelota</span> me basto y me sobro.'))return fin();
  pichi.pon('trota');
  if(!await dialogo('Cómo se juega','Cada rival te hace una pregunta. Si le achuntas, pasas. Si no, te quitan la '+mz('pali')+' y corres para atrás.<span class="tiempos"><b>10</b><b>6</b><b>3</b><b>2</b><small>segundos</small></span>',))return fin();
  fin();await cuentaPremios();
}
/* antes de la segunda vuelta (4) y del último palin (8): se cuenta una sola vez cada uno */
async function cuentaLoQueSigue(k){
  const cual=k===4?'vuelta':k===ULTIMA?'ultimo':'';if(!cual||mem[cual])return;mem[cual]=1;guarda();
  ++turno;corta();et=0;premios=new R.Premios();arma();ponHora(k===4?0:1);vista('historia');titulo=false;cartel('');S.musica('menu');cam.x=0;modoCam=()=>k===4?22:-14;pali.vis=false;pichi.x=-24;pichi.pon('quieto');
  if(k===4){for(const n in riv)riv[n].vis=false;extras=CON.map((q,i)=>new Actor(q.pre+'_',38+i*36,{flip:true,y:i%2?-9:3,an:'feliz',desf:i*170}));S.voz(P.voces.kumey);
    if(!await dialogo('La gente',mz('¡Kümey, Pichi!')+' <span class="glosa">¡Bien, Pichi!</span><span class="otra">Ya les ganaste a los cuatro equipos. ¿Y el tuyo?</span>',{cl:'fuerte'}))return;
    pichi.pon('enojo');espera(900).then(()=>pichi.pon('quieto'));if(!await dialogo('Pichi','Es que jugar '+oa('solo','sola')+' cansa. Esta vez voy a buscar equipo.'))return;
    pichi.pon('feliz');await dialogo('Segunda vuelta','<span class="lugares">'+EQ.slice(4,8).map(q=>'<span>'+mz(q.lugar.mz)+'<small>'+q.lugar.es+'</small></span>').join('')+'</span><span class="fila f2">'+ico(6)+'<span>Por cada palin ganado, alguien se suma a tu equipo.</span></span><span class="fila f2">'+plato_(1)+'<span>Hay frases completas y preguntas nuevas.</span></span>',{cl:'premios-cuenta',boton:mz('¡Amulepe!')});return}
  for(const n in riv){riv[n].vis=+n>0;riv[n].x=60+(+n)*30}extras=CON.map((q,i)=>new Actor(q.pre+'_',-58-i*24,{y:i%2?8:-9,desf:i*170}));
  if(!await dialogo('Pichi','Esta vez no '+oa('vengo solo','vengo sola')+'.'))return;pichi.pon('feliz');for(const a of extras)a.pon('feliz');
  await dialogo('El último palin','Al frente hay de todos los equipos. Contigo, cuatro. Cada quien recupera la pali <b>una vez</b>.',{boton:mz('¡Amulepe!')});
}
/* qué se va ganando: se cuenta una sola vez */
async function cuentaPremios(){
  mem.premios=1;guarda();if(raiz.dataset.vista!=='historia'){++turno;corta();arma();vista('historia');titulo=false;cartel('');cam.x=0;modoCam=()=>18}pichi.vis=true;pichi.x=-20;pichi.flip=false;pichi.pon('feliz');
  await dialogo('Lo que vas ganando','<span class="fila">'+ico(0)+'<span>Cada acierto: un '+mz('yiwig kofke')+' <span class="glosa">sopaipilla</span></span></span><span class="fila">'+ico(5)+'<span>Cuatro seguidos: te sirven '+mz('muzay')+' <span class="glosa">muday</span></span></span><span class="fila">'+ico(6)+'<span>Dos '+mz('muzay')+': '+mz('kuyfi newen')+' <span class="glosa">aguantas un golpe</span></span></span>',{cl:'premios-cuenta',boton:mz('¡Amulepe!')});
}
let _mama=null;function extrasMama(){_mama={x:-11*.9,y:-30,z:0};return _mama}
function escenaMenu(v){const yo=++turno;corta();const de=raiz.dataset.vista;if(!['titulo','temas','etapas','ropa','quien'].includes(de)||de==='titulo'){premios=new R.Premios();arma();cam.x=0}titulo=false;vista(v);cartel('');globo=null;animo='calma';S.musica('menu');const sola=v==='ropa'||v==='quien'||v==='mesa';for(const k in riv)riv[k].vis=!sola;pichi.vis=true;pichi.x=-20;pichi.z=0;pichi.y=0;pichi.flip=false;pichi.pon('quieto');pali.lleva=false;pali.x=10;pali.z=0;pali.vis=!sola;modoCam=()=>sola?-20:18;return yo}
/* dibujos puestos dentro de las tarjetas: data-d, tres de un equipo; data-p, Pichi con su ropa */
function retratos(donde){const dpr=Math.min(3,window.devicePixelRatio||1);(donde||tab).querySelectorAll('canvas[data-d],canvas[data-p],canvas[data-c]').forEach(c=>{const w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(!w)return;c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';
  if(c.dataset.c){const e=w/48;x.setTransform(e,0,0,e,w*.5,h+24*e);F.dibuja(x,c.dataset.c+'_quieto');return}
  if(c.dataset.p){const s=c.dataset.p,r=ropa(s),e=Math.min(h/84,w/72);x.setTransform(e,0,0,e,w*.45,h-5*e);F.ave(x,'pichi',{ala:.97,alaAdelante:1,palo:[520,560,860,985,-1],ropa:{sx:s,cab:r.cab,cue:r.cue,pec:r.pec,win:r.win},tinte:q=>tinteDe(q,s)});return}
  const k=w/66;c.dataset.d.split(' ').forEach((n,i)=>{x.setTransform(k*.435,0,0,k*.435,(15+i*17.5)*k,h-(2+(i%2)*3)*k);F.dibuja(x,n)});if(c.dataset.o){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#5d57a3';x.fillRect(0,0,w,h)}})}
/* wentxu o zomo */
const SX=[['w','wentxu','hombre'],['z','zomo','mujer']];
const ponSx=k=>{mem.sx=k;alDia();guarda();viste();pidePichi();S.voz(P.voces[k==='z'?'zomo':'wentxu'])};
function eligeQuien(){return new Promise(res=>{
  escenaMenu('quien');ponHora(0);pichi.vis=!!mem.sx;
  tab.innerHTML='<div class="quienes"><h2>¿Con quién juegas?</h2><div class="par">'+SX.map(([k,m,e])=>'<button class="quien-es" data-s="'+k+'" aria-pressed="'+(mem.sx===k)+'"><canvas data-p="'+k+'" aria-hidden="true"></canvas><span>'+mz(m)+'<small>'+e+'</small></span></button>').join('')+'</div></div><div class="pie"><button class="boton" id="sigue" disabled>Seguir <span class="flecha" aria-hidden="true"></span></button></div>';
  retratos();const b=$('#sigue');b.disabled=!mem.sx;
  tab.querySelectorAll('.quien-es').forEach(x=>x.onclick=()=>{S.abre();S.fx.elige();ponSx(x.dataset.s);tab.querySelectorAll('.quien-es').forEach(y=>y.setAttribute('aria-pressed',y===x));b.disabled=false;pichi.vis=true;pichi.pon('feliz');destello=.3;chispa(pichi.x,40,20,FIESTA,100);const t=ahora;espera(1500).then(()=>raiz.dataset.vista==='quien'&&ahora-t>1400&&pichi.pon('quieto'))});
  b.onclick=()=>{S.fx.menu();res()};tab.querySelector('.quien-es').focus({preventScroll:true})})}
const LETRA={r:'',n:'N',u:'U',z:'Z'};
async function eligeEtapa(){
  if(mem.e>=4&&!mem.vuelta)await cuentaLoQueSigue(4);
  et=0;escenaMenu('etapas');ponHora(0);const ab=abiertas();for(const k in riv)riv[k].vis=true;
  const caja_=(k,dib_,nom,sub,lado)=>{const si=k<=ab,E=R.ETAPAS[k];return'<button class="tema etapa'+(si?'':' cerrada')+(si&&k===mem.e?' actual':'')+'" data-k="'+k+'"'+(si?'':' disabled')+'><canvas data-d="'+dib_+'"'+(si?'':' data-o="1"')+' aria-hidden="true"></canvas><span><b class="num">'+(k+1)+'</b> '+nom+'<small>'+sub+'</small></span><span class="lado-d">'+(si?lado:ico(7))+'</span>'+(si?'<span class="dato"><i class="seg">'+[1,2,3,4].map(p=>E.seg[p]).join(' · ')+' s</i>'+esc(EQ[k].regla)+'</span>':'')+'</button>'};
  const van=k=>{const g=Object.values(mem.w[R.ETAPAS[k].id]||{}).filter(x=>x[0]).length;return g?'<em>'+g+' de '+temasDe(k).length+'</em>':''};
  const tarjeta=k=>{const q=EQ[k],si=k<=ab,l=LETRA[q.pre],tres='b'+l+'0a b'+l+'1a b'+l+'2a';
    if(k<4)return caja_(k,tres,mz(q.mz),si?esc(q.es):'Gánale a '+esc(EQ[k-1].mz),ico(PRENDA[ganaDe(k)].ico,tiene(ganaDe(k))?'':'falta')+van(k));
    if(k===ULTIMA)return caja_(k,'bN1a b0a bZ2a','Con equipo',si?'contra todos los equipos':'Se abre al ganar en '+esc(EQ[k-1].lugar.es),van(k));
    return caja_(k,tres,mz(q.lugar.mz),si?esc(q.lugar.es)+', contra '+esc(q.mz):'Se abre al ganar en '+esc(EQ[k-1].lugar.es),'<canvas class="cara'+(ab>k?'':' nadie')+'" data-c="'+q.se.pre+'" aria-hidden="true"></canvas>'+van(k))};
  const grupo=(t,ks)=>'<h3 class="vuelta">'+t+'</h3><div class="lista">'+ks.map(tarjeta).join('')+'</div>';
  tab.innerHTML='<div class="temas etapas"><h2>¿Contra quiénes?</h2><div class="accesos"><button class="boton chico ropero" id="ropa">'+ico(8)+'Ropa</button><button class="boton chico ropero" id="mesa">'+ico(12)+mz('Mizawün')+'</button></div>'
    +(ab<4?'<div class="lista">'+[0,1,2,3].map(tarjeta).join('')+'<div class="tema cerrada luego"><span>Segunda vuelta<small>Cuatro lugares más y un palin con equipo. Se abre al ganar las cuatro.</small></span>'+ico(7)+'</div></div>':grupo('Primera vuelta',[0,1,2,3])+grupo('Segunda vuelta',[4,5,6,7])+grupo('El último palin',[8]))
    +(window.PUBLICO?PUBLICO.pie:'<p class="revisa"><button id="todo" aria-pressed="'+!!mem.todo+'">'+(mem.todo?'Volver a cerrar todo':'Abrir todo, solo para revisar')+'</button></p>')+'</div><div class="pie"><button class="boton chico" id="cuento">Ver la historia</button><button class="boton chico" id="volver">Volver</button></div>';
  retratos();tab.scrollTop=0;tab.querySelectorAll('.etapa:not(:disabled)').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;S.abre();S.fx.elige();S.voz(P.voces[EQ[k].voz]);eligeTema(k)});
  $('#ropa').onclick=()=>{S.abre();S.fx.menu();ropero()};$('#mesa').onclick=()=>{S.abre();S.fx.menu();mesa()};if($('#todo'))$('#todo').onclick=()=>{mem.todo=!mem.todo;if(!mem.todo)quitaAjeno();guarda();S.fx.menu();eligeEtapa()};
  $('#volver').onclick=()=>{S.fx.menu();portada()};$('#cuento').onclick=async()=>{S.fx.menu();await historia();eligeEtapa()};const f=tab.querySelector('.actual')||tab.querySelector('.tema');f.focus({preventScroll:true});
  /* la etapa que toca queda a la vista */
  if(mem.e>0&&f.classList.contains('actual'))tab.scrollTop=Math.max(0,f.offsetTop-(mem.e>=4?52:14));
}
/* las comidas que se han juntado: se tocan para oír cómo se llaman */
function mesa(){
  const yo=escenaMenu('mesa'),n=comidas(),oidas=new Set();ponHora(1);for(const k in riv)riv[k].vis=false;pali.vis=false;pichi.x=-34;pichi.y=-15;pichi.pon('come');pichi.mano=0;pichi.lado=26;pichi.alto=30;animo='animo';cam.x=0;modoCam=()=>0;
  extras=[Object.assign(new Actor('r0_',0),{img:'mizawun',y:14}),new Actor('m_',-84,{an:'quieta',y:-17}),...CON.slice(0,Math.max(0,abiertas()-4)).map((q,i)=>new Actor(q.pre+'_',[26,74,-126,122][i],{y:[-16,-13,-6,-2][i],an:'feliz',desf:i*130})),...ponMesa(n)];
  tab.innerHTML='<div class="temas comidas"><h2><span>El '+mz('mizawün')+'</span> <span class="tanto">'+n+' de '+R.COMIDAS+'</span></h2><p class="ayuda">'+(n?'Toca una comida para oír cómo se llama. ':'')+(n<R.COMIDAS?'Cada etapa ganada con palabras distintas trae una más.':'La mesa está completa.')+'</p><div class="platos">'+COMIDA.map((c,i)=>'<button class="comida" data-i="'+i+'"'+(i<n?' aria-label="Comida '+(i+1)+'"':' disabled aria-label="Todavía no la ganas"')+'>'+plato_(i,i<n?'':' falta')+'<span></span></button>').join('')+'</div></div><div class="pie"><button class="boton chico" id="volver">Volver</button></div>';tab.scrollTop=0;
  tab.querySelectorAll('.comida:not(:disabled)').forEach(b=>b.onclick=async()=>{const i=+b.dataset.i,c=COMIDA[i];S.abre();tab.querySelectorAll('.comida.esa').forEach(x=>x.classList.remove('esa'));b.classList.add('esa');chispa(PUESTO[i][0],-PUESTO[i][1]+12,12,FIESTA,70);await S.voz(P.voces[c[2]||c[0]],{siempre:true});if(yo!==turno)return;b.querySelector('span').innerHTML=mz(c[0])+'<small>'+esc(c[1])+'</small>';b.setAttribute('aria-label',c[0]+', '+c[1])});
  $('#volver').onclick=()=>{S.fx.menu();eligeEtapa()};(tab.querySelector('.comida:not(:disabled)')||$('#volver')).focus({preventScroll:true});
}
/* al cerrar la revisión, Pichi se queda solo con lo que ha ganado */
function quitaAjeno(){const sx=mem.sx;for(const s_ of['w','z']){mem.sx=s_;const r=ropa();for(const l of['cab','cue','pec','win'])if(r[l]&&!tiene(r[l]))r[l]='';for(const q in r.col)if(!colorAbierto(r.col[q],q))delete r.col[q]}mem.sx=sx;viste()}
async function eligeTema(k){
  if(k===ULTIMA)await cuentaLoQueSigue(k);
  et=k;const yo=escenaMenu('temas'),q=EQ[k],w=mem.w[R.ETAPAS[k].id]||{},T_=temasDe(k),faltan=comidas()<R.COMIDAS;
  tab.innerHTML='<div class="temas"><h2>'+(q.lugar?'En '+q.lugar.es+' contra ':'Contra ')+contraQ(q)+', ¿con qué palabras?</h2><div class="lista">'+T_.map((t,i)=>{const n=w[t.id]&&w[t.id][0];return'<button class="tema" data-k="'+i+'"><span>'+(t.id==='todo'?'':mz(t.mz))+'<small>'+esc(t.es)+'</small></span>'+(n?'<em>'+n+(n===1?' ganado':' ganados')+'</em>':faltan?'<em class="trae">trae comida</em>':'')+'</button>'}).join('')+'</div></div><div class="pie"><button class="boton chico" id="volver">Volver</button></div>';
  tab.scrollTop=0;tab.querySelectorAll('.tema').forEach(b=>b.onclick=()=>{S.abre();S.fx.elige();partido(T_[+b.dataset.k],k)});$('#volver').onclick=()=>{S.fx.menu();eligeEtapa()};tab.querySelector('.tema').focus({preventScroll:true});
  vienen(k);await espera0(0);if(yo!==turno)return;arma();ponHora(q.hora);pichi.x=-20;pali.x=10;
}
function ropero(){
  escenaMenu('ropa');ponHora(0);
  const pinta_=foco=>{const total=mem.k,r=ropa(),lista=GANA[mem.sx==='z'?'z':'w'],fila=q=>{const p=PRENDA[q],si=tiene(q),on=r[p.lug]===q,c=colDe(q),k=lista.indexOf(q);
      return'<div class="prenda'+(si?'':' cerrada')+(on?' puesta':'')+'"><button class="pone" data-q="'+q+'" aria-pressed="'+on+'"'+(si?'':' disabled')+'>'+ico(si?p.ico:7)+'<span>'+mz(p.mz)+'<small>'+(si?esc(p.es):'Gánale a '+esc(EQ[k].mz))+'</small></span>'+(si?'<em>'+(on?'Puesto':'Ponérselo')+'</em>':'')+'</button>'
        +(on&&p.col!==undefined?'<div class="tintas">'+COL.map((x,i)=>{const a=colorAbierto(i,q);return'<button class="tinta'+(i===c?' esa':'')+'" data-q="'+q+'" data-i="'+i+'" style="--c:'+(a?x.c[0]:'#2b2766')+'" aria-label="'+(a?x.mz+', '+x.es:'Se abre con '+R.COLORES[i]+' yiwig kofke')+'"'+(a?'':' disabled')+'>'+(a?'':R.COLORES[i])+'</button>'}).join('')+'</div><p class="cual">'+mz(COL[c].mz)+' = '+COL[c].es+'</p>':'')+'</div>'};
    const y=tab.scrollTop;tab.innerHTML='<div class="temas ropa"><div class="cabeza"><h2>La ropa de Pichi</h2><p class="gana">'+ico(0)+'<b>'+total+'</b></p></div><p class="ayuda">Los '+mz('yiwig kofke')+' que juntas abren colores.</p><div class="cual-pichi" role="group" aria-label="Pichi wentxu o zomo">'+SX.map(([k,m,e])=>'<button data-s="'+k+'" aria-pressed="'+((mem.sx||'w')===k)+'"><canvas data-p="'+k+'" aria-hidden="true"></canvas><span>'+mz(m)+'<small>'+e+'</small></span></button>').join('')+'</div>'+lista.map(fila).join('')+'</div><div class="pie"><button class="boton chico" id="volver">Volver</button></div>';tab.scrollTop=y;retratos();
    const luce=()=>{viste();guarda();destello=.35;chispa(pichi.x,40,16,FIESTA,90);pichi.pon('feliz');espera(1400).then(()=>raiz.dataset.vista==='ropa'&&pichi.pon('quieto'))};
    tab.querySelectorAll('.pone').forEach(b=>b.onclick=()=>{S.abre();const q=b.dataset.q,l=PRENDA[q].lug;r[l]=r[l]===q?'':q;S.fx.elige();if(r[l]&&PRENDA[q].voz)S.voz(P.voces[PRENDA[q].voz]);luce();pinta_('.pone[data-q='+q+']')});
    tab.querySelectorAll('.tintas .tinta').forEach(b=>b.onclick=()=>{S.abre();const q=b.dataset.q,i=+b.dataset.i;r.col[q]=i;S.fx.menu();S.voz(P.voces[COL[i].v]);luce();pinta_('.tinta[data-q='+q+'][data-i="'+i+'"]')});
    tab.querySelectorAll('.cual-pichi button').forEach(b=>b.onclick=()=>{S.abre();S.fx.elige();ponSx(b.dataset.s);luce();pinta_('.cual-pichi [data-s='+b.dataset.s+']')});
    $('#volver').onclick=()=>{S.fx.menu();eligeEtapa()};const f=foco&&$(foco)||$('#volver');f.focus({preventScroll:true})};
  pinta_();tab.scrollTop=0;
}

/* ---------- pausa y teclado ---------- */
let antesPausa=null;
function ponPausa(p){
  if(p===pausa)return;if(p&&raiz.dataset.vista!=='juego')return;pausa=p;const d=$('#pausa');d.hidden=!p;
  if(p){antesPausa=document.activeElement;S.calla();S.silencio();d.querySelector('.ajustes-aqui').innerHTML=ajustes();d.querySelectorAll('.llave').forEach(b=>b.onclick=()=>llave(b));$('#reanudar').focus({preventScroll:true})}
  else{ult=performance.now();S.musica(posAhora<0?'atras':'juego',{reinicia:true});if(antesPausa&&antesPausa.isConnected)antesPausa.focus({preventScroll:true})}
}
$('#b-pausa').onclick=()=>ponPausa(true);$('#reanudar').onclick=()=>ponPausa(false);$('#salir').onclick=()=>{pausa=false;$('#pausa').hidden=true;resp=null;reloj=null;eligeEtapa()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)ponPausa(true)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(raiz.dataset.vista==='juego'){e.preventDefault();ponPausa(!pausa)}return}
  if(pausa)return;const n=+e.key;if(resp&&qAct&&qAct.fichas){if(n>=1&&n<=qAct.fichas.length){e.preventDefault();if(!qAct.puestas.includes(n-1))tocaFicha(n-1);return}if(e.key==='Backspace'&&qAct.puestas.length){e.preventDefault();tocaFicha(qAct.puestas[qAct.puestas.length-1]);return}}
  else if(n>=1&&n<=4&&resp&&qAct&&n<=qAct.op.length){e.preventDefault();responde(n-1);return}
  if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){const l=[...document.querySelectorAll('#tablero button:not(:disabled)')].filter(b=>b.offsetParent);if(!l.length)return;e.preventDefault();const i=l.indexOf(document.activeElement),s=(e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1;l[(i+s+l.length)%l.length].focus()}
});
pant.addEventListener('pointerdown',()=>{if(salto)salto()});

/* ---------- partida ---------- */
window.__palin={estado:()=>({vista:raiz.dataset.vista,pos:posAhora,puntos:puntos.slice(),q:qAct,espera:!!resp,x:pichi&&pichi.x,an:pichi&&pichi.an}),responde,partido:(i,k)=>partido(temasDe(k||0)[i],k||0),mem,premios:()=>premios,etapa:()=>et,viste,corte,horno:()=>horno.length,medidas:()=>({W,H,DEN,ESC,GF,calidad,PISO,BORDE,cuadros:F.guardados()}),escena:(o)=>escenaCorte(turno,o).catch(()=>{}),equipo:()=>[equipo.length,usados.size],comidas,prueba:{premios:n=>{premios=n},pichi:()=>pichi,riv:()=>riv},ir:{portada,eligeQuien,eligeEtapa,eligeTema,ropero,mesa,historia,cuentaLoQueSigue,estrena:q=>estrena(++turno,q),suma:n=>suma(++turno,CON[n]).catch(()=>{}),cierra:()=>cierra(++turno).catch(()=>{})},listo:false};
(async()=>{
  const b=$('#carga i');let n=0;const total=LISTA.length+F.cuantas+8,una=()=>{n++;b.style.transform='scaleX('+n/total+')'};
  try{await Promise.all([F.carga(una),...LISTA.map(i=>trae(i).then(una))]);
    try{await Promise.race([Promise.all(['16px Lilita','400 16px Baloo','700 16px Baloo'].map(f=>document.fonts.load(f,'Aañü¡'))),espera0(2500)])}catch(e){}
  }catch(e){$('#carga').innerHTML='<p>No se pudo cargar una imagen. Revisa la conexión y vuelve a abrir el juego.</p>';return}
  alDia();viste();ponHora(0);arma();mide();
  /* el público y Pichi quedan dibujados antes de abrir */
  {const m=horno.length,t0=performance.now();while(horno.length&&performance.now()-t0<2600){hornea(24);b.style.transform='scaleX('+(total-8+8*(1-horno.length/m))/total+')';await espera0(0)}}
  $('#carga').remove();S.adelanta(P.voces.cuenta);new ResizeObserver(mide).observe(pant);portada();window.__palin.listo=true;requestAnimationFrame(t=>{ult=t;vuelta(t)});
})();
})();
