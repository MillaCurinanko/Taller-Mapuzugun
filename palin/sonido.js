/* Sonido de Súper Pichi Palin.
   Kultxug, pifilkas, kaskawilla y trutruka se calculan aquí, nota por nota: no hay grabaciones copiadas.
   Las voces sí son reales: salen de audios/ y son de Cristian.
   El afafan suena desde audios/afafan.mp3: al cambiar ese archivo por una grabación, cambia el juego. */
window.Sonido=(function(){
'use strict';
const SR=32000,B={},cache=new Map();
let ac=null,sal,gMus,gFx,gVoz,eco,reloj=0;
const pref={musica:true,voces:true};
let modo=null,paso=0,pulso=0,sig=0,bpm=104,nivel=1,agenda=[],faseAhora={n:0,t:0,dur:.6,fuerte:true},duck=1,arranque=0,cola=null;

/* ---------- muestras ---------- */
let semilla=11;const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647};
const ruido=()=>azar()*2-1;
function haz(dur,f){const n=Math.floor(dur*SR),a=new Float32Array(n);f(a,n);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(a[i]));if(m)for(let i=0;i<n;i++)a[i]*=.92/m;const r=Math.min(n,160);for(let i=0;i<r;i++)a[n-1-i]*=i/r;return a}
const TAU=Math.PI*2;
const receta={
  /* parche grande y grave, con las piedritas de adentro */
  kulF:()=>haz(.75,(a,n)=>{let f1=0,f2=0,f3=0,lp=0;for(let i=0;i<n;i++){const t=i/SR,b=80+70*Math.exp(-t*26);f1+=TAU*b/SR;f2+=TAU*b*1.59/SR;f3+=TAU*b*2.3/SR;lp+=(ruido()-lp)*.32;
    a[i]=Math.sin(f1)*Math.exp(-t*6.2)+.55*Math.sin(f2)*Math.exp(-t*11)+.3*Math.sin(f3)*Math.exp(-t*17)+lp*.9*Math.exp(-t*95)+(t>.02?ruido()*.045*Math.exp(-(t-.02)*13)*(azar()>.86?3:.35):0)}}),
  kulS:()=>haz(.42,(a,n)=>{let f1=0,f2=0,lp=0;for(let i=0;i<n;i++){const t=i/SR,b=112+46*Math.exp(-t*34);f1+=TAU*b/SR;f2+=TAU*b*1.62/SR;lp+=(ruido()-lp)*.25;a[i]=Math.sin(f1)*Math.exp(-t*12)+.42*Math.sin(f2)*Math.exp(-t*20)+lp*.75*Math.exp(-t*110)+ruido()*.02*Math.exp(-t*16)}}),
  kask:()=>haz(.34,(a,n)=>{const P=[3120,3570,4210,4890,5460,6230,7050,8120],g=[];for(let k=0;k<11;k++)g.push([azar()*.075,P[Math.floor(azar()*P.length)]*(1+ruido()*.02),.35+azar()*.65]);for(let i=0;i<n;i++){const t=i/SR;let s=0;for(const[t0,f,v]of g)if(t>t0){const u=t-t0;s+=v*Math.sin(TAU*f*u)*Math.exp(-u*(24+f/420))}a[i]=s}}),
  /* dos pifilkas: sonido partido, con dos notas muy cercanas que se pelean, y mucho aire */
  pifA:()=>pif(968,25,.50),pifB:()=>pif(858,22,.54),
  trut:()=>haz(1.3,(a,n)=>{let f=0;for(let i=0;i<n;i++){const t=i/SR,b=220*(1+.012*Math.sin(TAU*5.1*t)*Math.min(1,t*3))*(1-.10*Math.exp(-t*30));f+=TAU*b/SR;let s=0;for(let h=1;h<=13;h++){const fr=h*220,fo=Math.exp(-Math.pow((fr-760)/520,2))+.45*Math.exp(-Math.pow((fr-1750)/600,2))+.12;s+=Math.sin(f*h)*fo/Math.sqrt(h)}const e=Math.min(1,t/.035)*Math.exp(-Math.max(0,t-.5)*3.2);a[i]=(s+ruido()*.08)*e}}),
  tok:()=>haz(.16,(a,n)=>{for(let i=0;i<n;i++){const t=i/SR;a[i]=Math.sin(TAU*(760*t+300*(1-Math.exp(-t*60))/60))*Math.exp(-t*42)+.6*Math.sin(TAU*1430*t)*Math.exp(-t*70)+ruido()*.8*Math.exp(-t*240)}}),
  rama:()=>haz(.13,(a,n)=>{for(let i=0;i<n;i++){const t=i/SR;a[i]=Math.sin(TAU*1180*t)*Math.exp(-t*60)+.7*Math.sin(TAU*2210*t)*Math.exp(-t*90)+ruido()*.7*Math.exp(-t*200)}}),
  tierra:()=>haz(.09,(a,n)=>{let lp=0;for(let i=0;i<n;i++){const t=i/SR;lp+=(ruido()-lp)*.2;a[i]=lp*Math.exp(-t*52)+.4*Math.sin(TAU*92*t)*Math.exp(-t*50)}}),
  caida:()=>haz(.5,(a,n)=>{let lp=0;for(let i=0;i<n;i++){const t=i/SR;lp+=(ruido()-lp)*.13;a[i]=lp*1.5*Math.exp(-t*10)+Math.sin(TAU*(58*t+30*(1-Math.exp(-t*20))/20))*Math.exp(-t*9)}}),
  viento:()=>haz(.3,(a,n)=>{let lp=0,bp=0;for(let i=0;i<n;i++){const t=i/n,k=.08+.35*Math.sin(Math.PI*t);lp+=(ruido()-lp)*k;bp+=(lp-bp)*.05;a[i]=(lp-bp)*Math.sin(Math.PI*t)}}),
};
function pif(f0,bat,dur){return haz(dur,(a,n)=>{let p=0,q=0,x1=0,x2=0;const w=TAU*f0/SR,r=.985,c=2*r*Math.cos(w);for(let i=0;i<n;i++){const t=i/SR,b=f0*(1-.07*Math.exp(-t*38)-(t>dur-.09?.05*(t-dur+.09)/.09:0));p+=TAU*b/SR;q+=TAU*(b+bat)/SR;const nz=ruido(),y=nz+c*x1-r*r*x2;x2=x1;x1=y;
  const e=Math.min(1,t/.028)*Math.min(1,(dur-t)/.075)*(1-.18*t/dur);a[i]=e*(.62*Math.sin(p)+.5*Math.sin(q)+.2*Math.sin(2*p+.4)+.13*Math.sin(2*q)+.08*Math.sin(3*p)+.035*y+.05*nz)}})}

function abre(){
  if(ac)return ac;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{ac=new C({latencyHint:'interactive'})}catch(e){return null}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  monta(ac,ac.destination);
  return ac;
}
function monta(c,dest){
  ac=c;
  const lim=c.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.16;
  sal=c.createGain();sal.gain.value=.8;sal.connect(lim);lim.connect(dest);
  gMus=c.createGain();gFx=c.createGain();gVoz=c.createGain();
  gMus.gain.value=pref.musica?.62:0;gFx.gain.value=.55;gVoz.gain.value=1.75;
  /* filtro y eco cortos, como el chip de una consola de 16 bits */
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9500;gMus.connect(lp);gFx.connect(lp);lp.connect(sal);gVoz.connect(sal);
  eco=c.createGain();eco.gain.value=.3;const d=c.createDelay(.6),fb=c.createGain(),l2=c.createBiquadFilter();d.delayTime.value=.176;fb.gain.value=.34;l2.type='lowpass';l2.frequency.value=2900;
  eco.connect(d);d.connect(l2);l2.connect(fb);fb.connect(d);l2.connect(lp);
  for(const k in receta){const m=receta[k]();const b=c.createBuffer(1,m.length,SR);b.getChannelData(0).set(m);B[k]=b}
}
function toca(k,t,v,o){
  if(!ac||!B[k])return null;o=o||{};const s=ac.createBufferSource();s.buffer=B[k];s.playbackRate.value=o.r||1;const g=ac.createGain();g.gain.value=v;s.connect(g);
  let n=g;if(o.p&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=o.p;g.connect(p);n=p}
  n.connect(o.a||gFx);if(o.e){const e=ac.createGain();e.gain.value=o.e;n.connect(e);e.connect(eco)}
  s.start(Math.max(t||ac.currentTime,ac.currentTime));if(o.d)s.stop(t+o.d);return s;
}
/* onda simple con envolvente: las señales del juego */
function onda(tipo,t,f,d,v,o){
  if(!ac)return;o=o||{};t=t||ac.currentTime;const s=ac.createOscillator(),g=ac.createGain();s.type=tipo;s.frequency.setValueAtTime(f,t);if(o.a)s.frequency.exponentialRampToValueAtTime(o.a,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+d*.55);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  s.connect(g);g.connect(gFx);if(o.e!==0){const e=ac.createGain();e.gain.value=o.e||.4;g.connect(e);e.connect(eco)}s.start(t);s.stop(t+d+.03);
}

/* ---------- música: compás de 6/8, dos pulsos ---------- */
/* golpe largo-corto, largo-corto: 0 y 3 fuertes, 2 y 5 sueltos */
const TEMPO={menu:84,juego:104,atras:96,baile:92,fin:96};
function compas(m,i,t,oc){
  const e=i%6,c=Math.floor(i/6),M=gMus,h=()=>(Math.random()-.5)*.008;
  if(m==='menu'){
    if(e===0)toca('kulF',t+h(),.62,{a:M,e:.22});if(e===3)toca('kulF',t+h(),.42,{a:M,r:1.05,e:.15});if(e===2||e===5)toca('kulS',t+h(),.24,{a:M});
    if(c%4===1&&e===0)toca('pifA',t,.085,{a:M,p:-.45,e:.6});if(c%4===1&&e===3)toca('pifB',t,.08,{a:M,p:.45,e:.6});
    if(c%8===6&&e===0)frase(t,oc,[[0,1.5,3],[1.5,1,2],[3,2.6,4]],.075,M);
    if(c%2&&e===0)toca('kask',t,.05,{a:M,p:.2});
  }else if(m==='juego'){
    /* mientras más avanza Pichi, más gente se suma a tocar */
    if(e===0)toca('kulF',t+h(),.78,{a:M,e:.16});if(e===3)toca('kulF',t+h(),.58,{a:M,r:1.06,e:.1});if(e===2||e===5)toca('kulS',t+h(),.34,{a:M});
    if(nivel>=4&&(e===1||e===4))toca('kulS',t+h(),.17,{a:M,r:1.14});
    if(e===0)toca('pifA',t,.052+.018*nivel,{a:M,p:-.5,e:.4});if(e===3)toca('pifB',t,.048+.018*nivel,{a:M,p:.5,e:.4});
    if(nivel>=2&&(e===0||e===3))toca('kask',t,.035+.025*nivel,{a:M,p:.15});if(nivel>=3&&e===5)toca('kask',t,.05,{a:M,p:-.2,r:1.08});
  }else if(m==='atras'){
    if(e===0)toca('kulF',t+h(),.8,{a:M,e:.2,r:.92});if(e===2)toca('kulF',t+h(),.42,{a:M,r:.94});if(e===3)toca('kulF',t+h(),.62,{a:M,r:.9});if(e===5)toca('kulS',t+h(),.4,{a:M,r:.95});
    if(c%2===0&&e===0)toca('pifB',t,.06,{a:M,p:.5,e:.5,r:.94});
  }else if(m==='baile'){
    if(e===0)toca('kulF',t,.95,{a:M,e:.2});if(e===3)toca('kulF',t,.78,{a:M,r:1.05,e:.12});if(e===2||e===5)toca('kulS',t,.46,{a:M});if(c>3&&(e===1||e===4))toca('kulS',t,.24,{a:M,r:1.12});
    if(e===0||e===3)toca('kask',t,.15,{a:M,p:e?.3:-.3});if(e===2||e===5)toca('kask',t,.07,{a:M,r:1.1});
    if(e===0)toca('pifA',t,.13,{a:M,p:-.5,e:.4});if(e===3)toca('pifB',t,.12,{a:M,p:.5,e:.4});
    if(c%4===0&&e===0)frase(t,oc,[[0,2,3],[2,1,4],[3,2,5],[5,1,4],[6,2,3],[8,1,2],[9,3,4]],.10,M);
  }else if(m==='fin'){
    if(e===0)toca('kulF',t+h(),.6,{a:M,e:.2});if(e===3)toca('kulF',t+h(),.4,{a:M,r:1.05});if(e===2||e===5)toca('kulS',t+h(),.24,{a:M});if(e===0)toca('kask',t,.05,{a:M});
    if(c%2===0&&e===0)toca('pifA',t,.06,{a:M,p:-.45,e:.5});if(c%2===0&&e===3)toca('pifB',t,.055,{a:M,p:.45,e:.5});
    if(c%8===4&&e===0)frase(t,oc,[[0,2,3],[2,1,2],[3,3,4]],.06,M);
  }
}
/* trutruka: solo notas de la serie natural (2,3,4,5,6), con caída al final */
function frase(t,oc,ns,v,a){for(const[c,d,arm]of ns){const s=toca('trut',t+c*oc,v,{a,r:arm*110/220*.92,e:.5,d:d*oc+.12});if(s){const r=s.playbackRate,x=arm*.5*.92;r.setValueAtTime(x*.94,t+c*oc);r.linearRampToValueAtTime(x,t+c*oc+.05);r.setValueAtTime(x,t+(c+d*.8)*oc);r.linearRampToValueAtTime(x*.9,t+(c+d)*oc+.1)}}}
function avanza(){
  if(!ac||!modo)return;const h=ac.currentTime+.14;
  while(sig<h){
    let b=bpm;if(modo==='baile')b=TEMPO.baile+Math.min(46,Math.max(0,paso-12)*.85);
    const oc=60/b/3;compas(modo,paso,sig,oc);if(paso%3===0)agenda.push({n:++pulso,t:sig,dur:oc*3});sig+=oc;paso++;
  }
}
function musica(m,o){
  o=o||{};if(m===modo&&!o.reinicia){return}
  const antes=modo;modo=m;if(!ac||!m)return;bpm=(TEMPO[m]||104)+(m==='juego'||m==='atras'?etapa_*5:0);
  const sigue=antes&&m!=='baile'&&antes!=='baile'&&sig>ac.currentTime&&sig<ac.currentTime+1;
  if(!sigue){sig=ac.currentTime+.07;paso=0;agenda=[]}
  if(!reloj)reloj=setInterval(avanza,28);avanza();
}
function silencio(){modo=null}
/* en qué parte del pulso vamos: para que la gente y Pichi se muevan a compás */
function fase(ahora){
  if(ac&&ac.state==='running'&&modo){const c=ac.currentTime-(ac.outputLatency||.01);while(agenda.length&&agenda[0].t<=c)faseAhora=agenda.shift();if(c-faseAhora.t<2)return{n:faseAhora.n,x:Math.min(1,(c-faseAhora.t)/faseAhora.dur)}}
  const d=60/(TEMPO[modo]||100),p=ahora/1000/d;return{n:1e6+Math.floor(p),x:p%1};
}
let etapa_=0;
function avance(n){nivel=n;if(modo==='juego')bpm=TEMPO.juego+etapa_*5+[0,0,5,11,18][n]}

/* ---------- voces ---------- */
/* Las voces vienen sueltas en audios/ o juntas en paquetes (voces.js dice dónde empieza cada una, contando desde el final). */
const PAQ=window.VOCES||null,bajadas={};
function baja_(p){return bajadas[p]||(bajadas[p]=fetch(p).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete bajadas[p];throw e}))}
function bytes(f){if(PAQ&&PAQ[f]){const[p,o,l]=PAQ[f];return baja_(p).then(b=>b.slice(b.byteLength-o,b.byteLength-o+l))}return fetch('audios/'+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})}
function carga(f){
  if(cache.has(f))return Promise.race([cache.get(f),new Promise(s=>setTimeout(()=>s(null),3000))]);
  const corte=new Promise(s=>setTimeout(()=>s(null),3000));
  const p=bytes(f).then(b=>new Promise((s,n)=>{const q=ac.decodeAudioData(b,s,n);if(q&&q.catch)q.catch(()=>{})})).catch(()=>null);
  p.then(b=>{if(!b)cache.delete(f)});cache.set(f,p);return Promise.race([p,corte]);
}
let vozActual=null;
function baja(on){if(!gMus||!ac)return;const v=pref.musica?(on?.24:.62):0;gMus.gain.cancelScheduledValues(ac.currentTime);gMus.gain.setTargetAtTime(v,ac.currentTime,on?.03:.16)}
/* promete {sono, dur} cuando la voz termina */
function voz(f,o){
  o=o||{};if(!ac||(!pref.voces&&!o.siempre))return Promise.resolve({sono:false});
  return carga(f).then(b=>new Promise(res=>{
    if(!b||o.cancela&&o.cancela())return res({sono:false});
    if(vozActual&&!o.encima){try{vozActual.stop()}catch(e){}}
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=o.v||1;s.connect(g);g.connect(gVoz);if(o.eco){const e=ac.createGain();e.gain.value=o.eco;g.connect(e);e.connect(eco)}
    let hecho=false;const fin=()=>{if(hecho)return;hecho=true;if(vozActual===s)vozActual=null;if(!vozActual)baja(false);res({sono:true,dur:b.duration})};
    s.onended=fin;setTimeout(fin,b.duration*1000+400);if(!o.encima)vozActual=s;baja(true);s.start();if(o.alSonar)o.alSonar(b.duration);
  })).catch(()=>({sono:false}));
}
function calla(){if(vozActual){try{vozActual.stop()}catch(e){}vozActual=null}}

/* ---------- señales ---------- */
const fx={
  tok(){toca('tok',0,.8,{e:.25})},rama(){toca('rama',0,.5)},paso(){toca('tierra',0,.16,{r:.9+Math.random()*.3})},viento(){toca('viento',0,.42)},caida(){toca('caida',0,.95,{e:.2})},
  salto(){onda('square',0,240,.17,.07,{a:760})},
  bien(){const t=ac?ac.currentTime:0;onda('square',t,659,.09,.075);onda('square',t+.075,988,.24,.075);onda('triangle',t+.075,1976,.2,.05)},
  mal(){const t=ac?ac.currentTime:0;onda('sawtooth',t,196,.16,.085,{a:150});onda('sawtooth',t+.15,147,.34,.085,{a:78})},
  tic(u){onda('square',0,u?1320:880,.05,u?.075:.04,{e:.1})},
  menu(){onda('square',0,520,.05,.05,{e:.1})},elige(){const t=ac?ac.currentTime:0;onda('square',t,660,.06,.06);onda('square',t+.06,880,.12,.06)},
  /* golpe grande: palo, cuero y un barrido hacia abajo */
  golpe(){const t=ac?ac.currentTime:0;toca('tok',t,.7,{r:.8,e:.4});toca('kulF',t,.75,{r:.8,e:.4});toca('caida',t+.02,.55,{r:.8,e:.2});onda('triangle',t,240,.42,.2,{a:42});onda('sawtooth',t,900,.16,.05,{a:120})},
  letra(){onda('square',0,430+Math.random()*60,.022,.022,{e:0})},
  casilla(){onda('triangle',0,392,.07,.09,{a:587})},
  empuje(){toca('caida',0,.8);onda('square',0,170,.12,.07,{a:60})},
  estrellas(){const t=ac?ac.currentTime:0;[1568,1318,1760,1396,1568].forEach((f,i)=>onda('sine',t+i*.11,f,.12,.05))},
  /* la burla: melodía de patio, corta */
  burla(){const t=ac?ac.currentTime:0;[[0,392,1],[1,392,1],[2,330,1],[3,440,1],[4,392,2],[6,330,2]].forEach(([c,f,d])=>{onda('square',t+c*.145,f,d*.135,.07);onda('square',t+c*.145,f/2,d*.135,.04)})},
  risa(){const t=ac?ac.currentTime:0;for(let i=0;i<5;i++)onda('square',t+i*.13,520-i*26,.085,.06,{a:380-i*20})},
  raya(){const t=ac?ac.currentTime:0;[523,659,784,1047].forEach((f,i)=>onda('square',t+i*.085,f,i===3?.5:.1,.075));[262,330,392,523].forEach((f,i)=>onda('triangle',t+i*.085,f,i===3?.5:.1,.1));for(let i=0;i<9;i++)toca('kulS',t+i*.055,.3+i*.05,{r:1+i*.01});toca('kulF',t+.52,1,{e:.3});toca('kask',t+.52,.4)},
  contra(){const t=ac?ac.currentTime:0;[330,311,294,277].forEach((f,i)=>onda('sawtooth',t+i*.17,f,i===3?.6:.16,.06,i===3?{a:200}:{}));toca('kulF',t+.51,.9,{r:.82,e:.3})},
  /* premios */
  kofke(){const t=ac?ac.currentTime:0;onda('square',t,1175,.05,.032,{e:.2});onda('square',t+.05,1568,.11,.032,{e:.3})},
  muzay(){const t=ac?ac.currentTime:0;[0,1,2,3].forEach(i=>onda('sine',t+i*.095,290+i*80,.075,.13,{a:500+i*95}));onda('triangle',t+.42,1319,.3,.06)},
  newen(){const t=ac?ac.currentTime:0;toca('kulF',t,1,{e:.4});toca('kulF',t+.16,.9,{r:1.1,e:.3});toca('kask',t+.16,.4);[392,523,659,784,1047,1319].forEach((f,i)=>onda('triangle',t+.1+i*.06,f,i===5?.6:.09,.085,{e:.6}))},
  premio(){const t=ac?ac.currentTime:0;[523,523,659,784,659,784,1047].forEach((f,i)=>{const a=[0,.1,.2,.32,.46,.56,.68][i];onda('square',t+a,f,i===6?.6:.09,.06);onda('triangle',t+a,f/2,i===6?.6:.09,.08)});for(let i=0;i<8;i++)toca('kulS',t+i*.08,.35+i*.05);toca('kulF',t+.68,1,{e:.4});toca('kask',t+.68,.45)},
  /* los equipos */
  miau(){const t=ac?ac.currentTime:0;onda('triangle',t,520,.13,.11,{a:860});onda('triangle',t+.12,860,.3,.11,{a:430})},
  pio(){const t=ac?ac.currentTime:0;[0,1,2].forEach(i=>onda('sine',t+i*.1,2350+i*120,.06,.05,{a:3300}))},
  oinc(){const t=ac?ac.currentTime:0;onda('sawtooth',t,128,.09,.075,{a:200});onda('sawtooth',t+.13,165,.16,.075,{a:92})},
  final(){if(ac)frase(ac.currentTime,.19,[[0,2,3],[2,1,4],[3,2,5],[5,1,4],[6,5,6]],.22,gFx)},
};
for(const k in fx){const f=fx[k];fx[k]=function(){if(!ac||ac.state==='closed'||!pref.voces&&!pref.musica)return;try{f.apply(null,arguments)}catch(e){}}}

function ajusta(o){Object.assign(pref,o);if(gMus&&ac)gMus.gain.setTargetAtTime(pref.musica?.62:0,ac.currentTime,.05)}
document.addEventListener('pointerdown',()=>{if(ac&&ac.state!=='running'&&ac.resume&&!document.hidden)ac.resume()},true);
document.addEventListener('visibilitychange',()=>{if(!ac||!ac.suspend||ac.constructor.name.includes('Offline'))return;if(document.hidden)ac.suspend();else ac.resume()});
return{abre(){const a=abre();if(a&&a.state!=='running'&&a.resume)a.resume();return !!a},
  musica,silencio,fase,avance,etapa(n){etapa_=n},voz,calla,adelanta:f=>{if(PAQ&&PAQ[f])baja_(PAQ[f][0]).catch(()=>{})},carga:f=>ac?carga(f):null,fx,ajusta,pref,
  get activo(){return !!ac&&ac.state==='running'},
  /* para revisar el sonido sin parlantes */
  _prueba(c,m,seg,niv){const v=ac;monta(c,c.destination);modo=m;nivel=niv||1;bpm=TEMPO[m];if(m==='juego')bpm+=[0,0,5,11,18][nivel];paso=0;sig=.02;while(sig<seg){let b=bpm;if(m==='baile')b=TEMPO.baile+Math.min(46,Math.max(0,paso-12)*.85);const oc=60/b/3;compas(m,paso,sig,oc);sig+=oc;paso++}modo=null;return c}};
})();
