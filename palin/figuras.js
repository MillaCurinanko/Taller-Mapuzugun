/* Súper Pichi Palin · figuras: dibuja a Pichi, a los rivales y al público en grande, a la medida de cada pantalla.
   Pichi, Nico y la mamá salen de los dibujos de Cristian (img/*.webp); el resto se dibuja por código.
   Unidad: la del mundo del juego. El origen son los pies. */
(function(){
'use strict';
const U=13.5,LN=8.2;                    /* U: cuánto mide una unidad del mundo en los dibujos; LN: ancho de la línea */
const D={pichi:{w:754,h:959,bot:912,cx:385,piv:[592,612],linea:'#3a1620'},nico:{w:858,h:1051,bot:938,cx:400,piv:[212,640],linea:'#1a1530'},mama:{w:799,h:1078,bot:962,cx:400,linea:'#2a1626'}};
const PZ={'pichi-sinojos':[221,263],'pichi-pico1':[337,417],'pichi-pico2':[337,417],'pichi-ala':[534,437],'nico-sinojos':[203,269],'nico-pico1':[282,437],'nico-pico2':[282,437],'nico-ala':[21,476]};
const ARCH=['pichi','pichi-sinjockey','pichi-zomo','nico','mama',...Object.keys(PZ)],I={};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let L='#3a1620';

/* ---------- trazos ---------- */
function tubo(c,g,col,lin,camino,brillo){c.lineCap='round';c.lineJoin='round';for(const[w,q]of[[g*U+LN*2,lin||L],[g*U,col]]){c.lineWidth=w;c.strokeStyle=q;c.beginPath();camino(c);c.stroke()}
  if(brillo){c.lineWidth=g*U*.28;c.strokeStyle=brillo;c.save();c.translate(-g*U*.2,-g*U*.12);c.beginPath();camino(c);c.stroke();c.restore()}}
function camina(c,pts){c.moveTo(...pts[0]);for(const p of pts.slice(1)){if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)}}
function forma(c,pts,col,lin,an=1){c.beginPath();camina(c,pts);c.closePath();c.fillStyle=col;c.fill();if(an){c.lineWidth=an*LN;c.strokeStyle=lin||L;c.lineJoin='round';c.stroke()}}
const elip=(c,x,y,a,b,col,g=1,lin,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,7);if(col){c.fillStyle=col;c.fill()}if(g){c.lineWidth=g*LN;c.strokeStyle=lin||L;c.stroke()}};
function linea(c,pts,col,an){c.lineWidth=an*U;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.beginPath();camina(c,pts);c.stroke()}
/* capa aparte con la misma medida y la misma posición */
function capa(c,f){const o=lienzo(c.canvas.width,c.canvas.height),x=o.getContext('2d');x.setTransform(c.getTransform());f(x);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(o,0,0);c.restore()}
/* luz de arriba a la izquierda y sombra abajo a la derecha, solo sobre lo dibujado en la capa */
function ilumina(c,x0,y0,x1,y1,f=.3){c.save();c.globalCompositeOperation='source-atop';const w=x1-x0,h=y1-y0;let g=c.createRadialGradient(x0+w*.3,y0+h*.22,0,x0+w*.3,y0+h*.22,w*.62);g.addColorStop(0,`rgba(255,255,255,${f})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x0-300,y0-300,w+600,h+600);g=c.createLinearGradient(x0+w*.45,y0+h*.3,x1,y1);g.addColorStop(0,'rgba(20,8,40,0)');g.addColorStop(1,`rgba(20,8,40,${f*1.15})`);c.fillStyle=g;c.fillRect(x0-300,y0-300,w+600,h+600);c.restore()}

/* ---------- piernas de las aves ---------- */
const PATAS={quieta:[[-58,0,0],[58,0,0]],salto:[[-50,-60,.6],[50,-60,.6]],abierta:[[-95,-25,0],[95,25,0]],izq:[[-60,0,0],[95,-95,-.5]],der:[[-95,95,.5],[60,0,0]],juntas:[[-26,0,0],[26,0,0]]};
/* fase de la carrera: el pie que toca el suelo se va hacia atrás; el otro vuelve en el aire */
const zancada=f=>[0,Math.PI].map(d=>{const a=f*Math.PI*2+d,X=165*Math.cos(a),h=34*Math.cos(a),al=Math.max(0,-Math.sin(a));return[h,h-X,.55*al-(Math.cos(a)>.7?.25:0),-.62*al]});
function patas(c,d,o){const y=d.bot-14,cx=d.cx,R=8*U,inv=o.inv,s=inv,P=typeof o.patas==='number'?zancada(o.patas):PATAS[o.patas||'quieta'];
  for(const q of P){let[px,dx,a,lev]=q;if(lev===undefined)lev=/salto|izq|der/.test(o.patas)&&Math.abs(dx)>50?-.45:0;const enC=typeof o.patas==='number';
    c.save();c.translate(cx+(enC?px*s:px),y);const fx=-dx*inv,fy=R*(1+lev);
    tubo(c,2.3,'#f08a24',L,c=>{c.moveTo(0,-20);c.lineTo(fx*.5+(enC?s*14*(lev<-.1?1:0):0),fy*.55);c.lineTo(fx,fy);c.moveTo(fx-1.5*U*s,fy+U*.4-a*20);c.lineTo(fx+2.7*U*s,fy+U*.4+a*20)},'#ffb45c');c.restore()}}
/* wiño: palo de una pieza con la punta curva. p=[xTope,yTope,xSuelo,ySuelo,curva] */
const PALO=['#a8682f','#dba25e','#6e3f1a'];
function wino(c,p,col){const W=col||PALO,[x1,y1,x2,y2,k]=p,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy*k,ny=ux*k,cam=c=>{c.moveTo(x1,y1);c.lineTo(x2-ux*70,y2-uy*70);c.quadraticCurveTo(x2+ux*10,y2+uy*10,x2+nx*95+ux*4,y2+ny*95+uy*4)};
  tubo(c,2.7,W[0],'#2d1610',cam);c.save();c.translate(nx*9,ny*9);c.lineWidth=.8*U;c.strokeStyle=W[2]||PALO[2];c.globalAlpha=.55;c.beginPath();cam(c);c.stroke();c.restore();c.save();c.translate(-nx*8,-ny*8);c.lineWidth=.62*U;c.strokeStyle=W[1];c.beginPath();cam(c);c.stroke();c.restore();
  /* amarra para agarrarlo */for(let i=0;i<4;i++){const t=26+i*20,x=x1+ux*t,y=y1+uy*t;c.lineWidth=.75*U;c.strokeStyle=i%2?'#f4efe2':'#c8322f';c.lineCap='butt';c.beginPath();c.moveTo(x-uy*18,y+ux*18);c.lineTo(x+uy*18,y-ux*18);c.stroke()}}
function ala(c,n,ang,o={}){const d=D[n],q=PZ[n+'-ala'];c.save();c.translate(...(o.piv||d.piv));c.rotate(ang);if(o.esp)c.scale(-1,1);if(o.esc)c.scale(o.esc,o.esc);c.translate(-d.piv[0],-d.piv[1]);c.drawImage(o.img||I[n+'-ala'],q[0],q[1]);c.restore()}

/* ---------- gorros de los rivales (en coordenadas de Nico) ---------- */
function cupula(c,cu){const T=cu||['#1d3550','#2b5573','#3d7391'];
  c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.moveTo(728,312);c.lineTo(880,330);c.lineTo(880,450);c.lineTo(738,430);c.closePath();c.fill();c.restore();
  const g=c.createLinearGradient(200,60,720,300);g.addColorStop(0,T[2]);g.addColorStop(1,T[1]);
  forma(c,[[196,262],[190,150,300,70,430,66],[610,60,725,170,734,330],[640,262],[500,225],[330,222]],g,D.nico.linea,0);
  c.lineWidth=LN;c.strokeStyle=D.nico.linea;c.beginPath();c.moveTo(188,285);c.bezierCurveTo(180,150,300,66,430,66);c.bezierCurveTo(620,60,735,190,734,424);c.stroke()}
const nada='rgba(0,0,0,0)';
const GORRO={
 1(c){forma(c,[[182,240],[180,60,330,10,440,10],[600,10,745,90,742,300],[470,190,182,240]],'#d8322f');for(const k of[0,1])forma(c,[[196+k*10,170-k*85],[470,100-k*70,728-k*36,215-k*92],[712-k*42,165-k*85],[470,50-k*62,214+k*12,125-k*78]],'#fdeccb',nada,0);
   c.lineWidth=.35*U;c.strokeStyle='rgba(80,10,20,.28)';for(let x=230;x<740;x+=46){c.beginPath();c.moveTo(x,250);c.quadraticCurveTo(x*.55+200,90,440,12);c.stroke()}
   forma(c,[[172,262],[160,196],[470,120,752,250],[756,330],[470,200,172,262]],'#fff');c.lineWidth=.4*U;c.strokeStyle='#c9cfe0';for(let i=0;i<14;i++){const x=196+i*40,y=208-Math.sin(i/13*2.4)*40+i*5;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+42);c.stroke()}
   elip(c,440,-14,62,62,'#fff');c.lineWidth=.4*U;c.strokeStyle='#c9cfe0';for(let i=0;i<9;i++){const a=i*.7;c.beginPath();c.moveTo(440+Math.cos(a)*24,-14+Math.sin(a)*24);c.lineTo(440+Math.cos(a)*48,-14+Math.sin(a)*48);c.stroke()}},
 2(c){forma(c,[[250,190],[262,20,330,-6,470,2],[640,0,668,60,682,250],[470,160,250,190]],'#eec262');c.save();c.beginPath();camina(c,[[250,190],[262,20,330,-6,470,2],[640,0,668,60,682,250],[470,160,250,190]]);c.clip();c.lineWidth=.35*U;c.strokeStyle='rgba(150,96,30,.4)';for(let y=10;y<200;y+=26){c.beginPath();c.moveTo(240,y+30);c.quadraticCurveTo(470,y-30,700,y+70);c.stroke()}c.restore();
   forma(c,[[246,190],[250,140],[470,96,680,196],[684,252],[470,150,246,190]],'#b3261e',nada,0);
   forma(c,[[60,236],[90,170,250,176],[470,130,690,240],[860,280,868,350],[800,380,690,322],[470,200,250,248],[120,300,60,236]],'#f6d98a');linea(c,[[110,236],[470,150,820,336]],'#c8963c',.5);linea(c,[[96,250],[470,176,800,350]],'rgba(200,150,60,.5)',.35)},
 3(c){forma(c,[[232,210],[250,40,330,20,470,18],[620,16,690,90,712,280],[470,150,232,210]],'#3f8f4f');forma(c,[[236,205],[242,160],[470,104,704,226],[712,280],[470,150,236,205]],'#f5c33b',nada,0);
   forma(c,[[128,322],[150,230,236,196],[470,130,712,268],[790,330,812,430],[720,350,600,300],[430,226,250,262],[180,286,128,322]],'#2f6f41');linea(c,[[168,292],[440,180,770,372]],'rgba(255,255,255,.22)',.35)},
 4(c){forma(c,[[176,236],[120,120,260,20,470,14],[700,10,830,130,790,250],[776,320,734,316],[470,170,176,236]],'#2b2f3f');forma(c,[[182,240],[180,205],[470,140,738,282],[736,320],[470,176,182,240]],'#4a5068',nada,0);forma(c,[[462,18],[470,-20],[492,-18],[488,18]],'#2b2f3f')},
 5(c){forma(c,[[196,236],[196,60,330,16,440,16],[610,12,740,110,738,310],[470,170,196,236]],'#f2b62c');linea(c,[[440,18],[560,80,600,200]],'rgba(140,80,10,.4)',.35);linea(c,[[440,18],[330,70,300,180]],'rgba(140,80,10,.4)',.35);forma(c,[[196,236],[204,150],[330,120,420,150],[430,186],[330,190,196,236]],'#e08a1e',nada,0);
   forma(c,[[30,270],[60,190,196,196],[330,150,470,184],[420,240,250,262],[110,300,30,270]],'#d8322f');elip(c,330,110,44,44,'#fff',.6)},
 6(c){forma(c,[[186,226],[180,40,330,8,440,8],[610,6,742,90,740,300],[470,170,186,226]],'#5a4bb0');for(const x of[260,360,460,560,650]){const y=Math.abs(x-430)*.12;forma(c,[[x,120+y],[x+34,76+y],[x+68,124+y],[x+34,168+y]],'#f5c33b',nada,0);forma(c,[[x+18,121+y],[x+34,100+y],[x+50,123+y],[x+34,146+y]],'#5a4bb0',nada,0)}
   forma(c,[[640,250],[748,280],[782,480],[742,560],[690,520],[668,360]],'#5a4bb0');forma(c,[[146,300],[186,220],[220,214],[222,300],[196,420],[160,470],[136,420]],'#5a4bb0');elip(c,440,-18,50,50,'#f5c33b')},
 7(c){forma(c,[[196,236],[196,60,330,16,440,16],[610,12,740,110,738,310],[470,170,196,236]],'#23253a');forma(c,[[196,236],[198,200],[470,130,738,268],[738,312],[470,170,196,236]],'#f5c33b',nada,0);linea(c,[[440,18],[560,70,604,190]],'rgba(255,255,255,.16)',.35);
   forma(c,[[720,250],[800,250,880,330],[870,380],[790,360,730,340]],'#23253a')}
};
function lentes(c,B){const p=B?[[176,300,414],[[190,316],[352,316],[340,418],[320,436],[240,432],[224,420]],[[410,316],[584,316],[568,428],[548,444],[456,442],[438,428]]]:[[196,318,376],[[206,326],[346,324],[332,412],[312,428],[246,426],[230,412]],[[420,320],[574,314],[558,424],[538,440],[462,438],[446,424]]];
  linea(c,[[p[0][0],p[0][1]+8],[p[2][1][0],p[2][1][1]+4]],'#0c0c14',.9);for(const q of p.slice(1)){const g=c.createLinearGradient(q[0][0],q[0][1],q[0][0]+60,q[2][1]);g.addColorStop(0,'#3a3f5e');g.addColorStop(.5,'#10111c');g.addColorStop(1,'#07070d');forma(c,q,g,'#07070d',.9);const[x,y]=q[0];forma(c,[[x+22,y+14],[x+58,y+14],[x+34,y+62],[x+14,y+62]],'rgba(143,208,238,.75)',nada,0);forma(c,[[x+72,y+14],[x+86,y+14],[x+62,y+62],[x+50,y+62]],'rgba(143,208,238,.5)',nada,0)}}

/* ---------- Pichi: copete, baile, y la ropa ---------- */
function copete(c){for(const[x,a,l]of[[326,-.5,90],[376,-.02,116],[424,.46,88]]){c.save();c.translate(x,78);c.rotate(a);const g=c.createLinearGradient(-30,0,34,0);g.addColorStop(0,'#ffe07a');g.addColorStop(1,'#eda027');forma(c,[[-26,18],[-32,-l*.6,4,-l],[34,-l*.5,26,18]],g,D.pichi.linea);c.restore()}}
/* chapes amarrados con cinta: así se reconoce a Pichi zomo */
function chapes(c){
  /* plumas partidas al medio */const l=D.pichi.linea;for(const[p,a,b]of[[[[386,66],[300,72,96,110,80,392],[108,330,150,290],[300,240,386,66]],110,386],[[[386,66],[540,56,614,190,610,342],[596,286,560,254],[450,210,386,66]],610,386]]){const g=c.createLinearGradient(a,330,b,80);g.addColorStop(0,'#e08f22');g.addColorStop(.55,'#f0aa35');g.addColorStop(1,'#ffcf55');forma(c,p,g,l,.85)}
  for(const p of[[[366,84],[260,130,140,240]],[[350,130],[270,210,180,254]],[[414,92],[510,130,572,226]],[[420,130],[470,196,540,232]]])linea(c,p,'rgba(150,80,10,.45)',.32);
  for(const[x,y,a,s]of[[78,372,.34,1],[606,318,-.3,-1]]){c.save();c.translate(x,y);c.rotate(a);c.scale(s,1);const g=c.createLinearGradient(-40,0,40,0);g.addColorStop(0,'#ffe07a');g.addColorStop(1,'#e8992a');
   for(const[p,q]of[[[[-22,96],[-54,128,-40,176],[-10,210,16,176],[34,130,18,96]],1],[[[-24,46],[-60,74,-44,116],[-8,146,24,116],[40,76,20,46]],1],[[[-16,0],[-52,18,-40,62],[-6,88,26,62],[42,24,16,0]],1]])forma(c,p,g,D.pichi.linea,q);
   forma(c,[[-26,150],[4,166,28,148],[30,170],[2,188,-30,172]],'#c8322f',D.pichi.linea,.8);linea(c,[[-14,176],[-28,206,-22,232]],'#c8322f',.8);linea(c,[[8,180],[14,210,6,238]],'#2f62c8',.8);c.restore()}}
function plumas(c){for(const[x,a,l]of[[230,-.42,210],[300,-.12,240]]){c.save();c.translate(x,70);c.rotate(a);const g=c.createLinearGradient(-30,0,34,0);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9c4d4');forma(c,[[0,30],[-46,-l*.5,-6,-l],[52,-l*.5,0,30]],g,'#3a3444');linea(c,[[0,20],[-4,-l+30]],'#8d8796',.5);c.lineWidth=.28*U;c.strokeStyle='rgba(120,112,134,.6)';for(let k=1;k<7;k++){const y=-l*.12*k-10;c.beginPath();c.moveTo(-1,y);c.lineTo(-18,y-20);c.moveTo(-1,y);c.lineTo(18,y-20);c.stroke()}c.restore()}
  for(const[x,y,a]of[[180,96,-1.1],[214,60,-.75],[352,44,.55],[384,62,.95]]){c.save();c.translate(x,y);c.rotate(a);forma(c,[[0,10],[-30,-46,0,-92],[30,-46,0,10]],'#4fa04a','#1f4a2a');linea(c,[[0,2],[0,-70]],'#a8d88a',.3);c.restore()}}
function manta(c,s,ai,ad){const cl='#343b63';
  for(const[lado,a]of[[-1,ai],[1,ad]]){const bx=lado<0?230:560,px=bx+lado*(120+s*370),py=640-a*260,hx=bx+lado*(60+s*250);
    const pts=[[bx-lado*40,596],[bx+lado*90,560-a*30,px,py],[px+lado*18,py+70,px-lado*20,py+150],[hx,880-a*120,bx+lado*10,850-a*20],[bx-lado*46,760,bx-lado*40,596]];
    ala(c,'pichi',lado<0?-.15-a*.5:.35-a*.5,{piv:[px-lado*60,py+50],esp:lado<0,esc:.62});
    const g=c.createLinearGradient(bx,560,px,py+160);g.addColorStop(0,'#2a2f4e');g.addColorStop(.6,'#1a1b2e');g.addColorStop(1,'#10101c');forma(c,pts,g,'#0a0a14');
    c.save();c.beginPath();camina(c,pts);c.clip();c.lineWidth=1.5*U;c.strokeStyle=cl;for(let k=0;k<4;k++){const t=.22+k*.2;c.beginPath();c.moveTo(bx+(px-bx)*t,560-a*30*t+(py-560)*t*t);c.quadraticCurveTo(bx+(px-bx)*(t-.03),py*.4+430,bx+(px-bx)*(t-.1),900);c.stroke()}c.restore();
    for(let k=0;k<6;k++){const t=k/5,x=px-lado*(4+t*86),y=py+146+t*78;linea(c,[[x,y],[x+lado*8,y+46]],'#f6f2e8',.6)}}
  forma(c,[[250,770],[400,820,560,762],[566,822],[400,880,252,826]],'#b0283a');c.lineWidth=.9*U;c.strokeStyle='#f6f2e8';c.lineCap='butt';c.setLineDash([.9*U,1.1*U]);c.beginPath();c.moveTo(262,800);c.quadraticCurveTo(400,850,556,794);c.stroke();c.setLineDash([]);
  for(const[x,q]of[[250,'#4d8fd0'],[272,'#d8412f'],[294,'#f6f2e8']])linea(c,[[x,820],[x-8,860,x-18,904]],q,.9)}
const PLATA=['#8f97ac','#e4e8f1','#ffffff','#4a4f63'];
const plata=(c,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#d3d9e6');g.addColorStop(.6,'#a3abc0');g.addColorStop(.8,'#eef1f7');g.addColorStop(1,'#98a0b6');return g};
const disco=(c,x,y,r)=>{elip(c,x,y,r,r,plata(c,x-r,y-r,x+r,y+r),.55,PLATA[3]);elip(c,x-r*.28,y-r*.3,r*.24,r*.2,'#ffffff',0)};
const PONTE={
 /* txarilogko tejido */
 T(c,[a,b,s]){const l=D.pichi.linea;forma(c,[[92,300],[20,330,-34,420],[-20,462,18,456],[50,390,104,346]],s,l);forma(c,[[96,306],[40,380,26,488],[56,520,86,500],[84,420,120,344]],a,l);
   for(const[x,y]of[[-14,452],[4,458],[46,506],[66,506]])linea(c,[[x,y],[x-6,y+30]],b,.45);
   const q=c=>{c.beginPath();c.moveTo(80,262);c.quadraticCurveTo(300,132,592,186);c.lineTo(612,274);c.quadraticCurveTo(330,214,74,352);c.closePath()};q(c);c.fillStyle=a;c.fill();c.save();q(c);c.clip();c.lineWidth=.45*U;c.strokeStyle=b;for(const d of[-24,24]){c.beginPath();c.moveTo(70,309+d);c.quadraticCurveTo(316,172+d,612,230+d);c.stroke()}c.lineWidth=1.25*U;c.lineCap='butt';c.setLineDash([1.3*U,1.1*U]);c.beginPath();c.moveTo(70,309);c.quadraticCurveTo(316,172,612,230);c.stroke();c.setLineDash([]);c.restore();q(c);c.lineWidth=LN;c.strokeStyle=l;c.stroke()},
 C(c,[a,b,s]){const l=D.pichi.linea;capa(c,c=>{forma(c,[[150,250],[140,60,240,6],[330,60,430,-14],[560,30,574,190],[360,130,150,250]],a,l);forma(c,[[160,240],[156,100,236,20],[222,120,232,206]],s,nada,0);linea(c,[[300,38],[330,90,318,150]],s,.7);forma(c,[[146,256],[148,196],[350,86,572,140],[580,200],[360,140,146,256]],b,l,.7);
   forma(c,[[-20,372],[60,250,150,238],[360,120,580,176],[680,176,730,214],[690,262,600,250],[360,214,170,312],[60,372,-20,372]],a,l);linea(c,[[20,362],[330,170,660,238]],s,.9);ilumina(c,-20,-14,730,372,.24)})},
 M(c,[a,b,s]){const l=D.pichi.linea,q=c=>{c.beginPath();c.moveTo(168,592);c.quadraticCurveTo(384,652,560,556);c.quadraticCurveTo(650,690,690,842);c.quadraticCurveTo(540,884,392,884);c.quadraticCurveTo(230,884,62,850);c.quadraticCurveTo(80,700,168,592);c.closePath()};
   for(let k=0;k<25;k++){const x=78+k*25,y=850+Math.sin(k/24*Math.PI)*32;linea(c,[[x,y],[x-2+(k%3-1)*3,y+34]],k%2?a:s,.55)}
   capa(c,c=>{q(c);c.fillStyle=a;c.fill();c.save();q(c);c.clip();
     for(const[w,p]of[[1.7,[[232,600],[188,740,176,890]]],[1.7,[[296,612],[272,750,268,900]]],[1.7,[[480,600],[516,740,524,900]]],[1.7,[[534,574],[588,720,610,890]]]]){c.lineCap='butt';c.lineWidth=(w+.9)*U;c.strokeStyle=s;c.beginPath();camina(c,p);c.stroke();c.lineWidth=w*U*.72;c.strokeStyle=b;c.beginPath();camina(c,p);c.stroke()}
     c.lineWidth=1.1*U;c.strokeStyle=s;c.beginPath();c.moveTo(50,840);c.quadraticCurveTo(384,900,700,830);c.stroke();ilumina(c,62,556,690,884,.26);c.restore()});q(c);c.lineWidth=LN;c.strokeStyle=l;c.stroke();
   forma(c,[[330,622],[384,632,440,616],[390,700]],s,l,.7)},
 /* ükülla: negra, con una franja de color, flecos y prendedor, como la de la foto de Cristian */
 U(c,[a,b,s],r){const l='#0b0a10',n=['#23222c','#3a3946','#121118'];
   const atras=[[150,600],[384,560,574,560],[668,690,706,836],[560,880,420,872],[250,884,48,846],[70,700,150,600]],der=[[380,628],[470,612,574,560],[668,690,706,836],[600,872,452,872],[428,760,380,628]],izq=[[140,604],[270,640,420,624],[452,650,430,690],[470,800,486,896],[290,908,42,852],[64,710,140,604]];
   const fleco=(p0,p1,k0)=>{for(let k=0;k<k0;k++){const t=k/(k0-1),x=p0[0]+(p1[0]-p0[0])*t,y=p0[1]+(p1[1]-p0[1])*t+Math.sin(t*Math.PI)*18;linea(c,[[x,y-4],[x-3+(k%3-1)*4,y+42]],k%4===1?'#3a3946':'#17161e',.62)}};
   const pano=(p,g0)=>{capa(c,c=>{c.beginPath();camina(c,p);c.closePath();c.fillStyle=n[0];c.fill();c.save();c.clip();c.lineCap='butt';c.lineWidth=5.4*U;c.strokeStyle=s;c.beginPath();camina(c,g0);c.stroke();c.lineWidth=4.7*U;c.strokeStyle=a;c.beginPath();camina(c,g0);c.stroke();
       c.lineWidth=.3*U;c.strokeStyle='rgba(255,255,255,.07)';for(let y=560;y<900;y+=13){c.beginPath();c.moveTo(30,y+10);c.quadraticCurveTo(384,y+50,720,y-10);c.stroke()}ilumina(c,60,560,700,900,.2);c.restore();c.beginPath();camina(c,p);c.closePath();c.lineWidth=LN;c.strokeStyle=l;c.lineJoin='round';c.stroke()})};
   fleco([458,868],[700,832],10);pano(der,[[380,800],[560,806,720,752]]);fleco([50,850],[480,892],17);pano(izq,[[30,760],[250,826,520,808]]);
   linea(c,[[180,640],[160,740,150,830]],'rgba(255,255,255,.10)',1);linea(c,[[300,660],[320,760,312,870]],'rgba(0,0,0,.35)',1);linea(c,[[590,640],[628,730,640,820]],'rgba(255,255,255,.08)',1);
   forma(c,[[152,606],[270,650,420,632],[500,616,572,566],[560,540],[384,620,168,584]],n[1],l,.8);
   if(!r.pec){linea(c,[[318,706],[470,664]],PLATA[0],.55);linea(c,[[318,704],[470,662]],'#ffffff',.22);disco(c,428,676,27);c.setLineDash([.1*U,.62*U]);linea(c,[[452,668],[500,700,496,790]],'#e4e8f1',.5);c.setLineDash([])}},
 /* txapelakucha: placa, tres corridas de eslabones y placa de abajo con colgantes. Lisa, sin figuras */
 K(c,_,r){const x=404,y=626,lp=PLATA[3];c.save();c.translate(x,y);c.scale(1.06,1.06);c.translate(-x,-y);
   forma(c,[[x-62,y+6],[x-40,y-20,x,y-22],[x+40,y-20,x+62,y+6],[x+46,y+40],[x-46,y+40]],plata(c,x-60,y-20,x+60,y+40),lp,.75);disco(c,x,y+8,13);
   for(const k of[-1,0,1]){const X=x+k*31;for(let j=0;j<4;j++){const Y=y+50+j*25;forma(c,[[X-10,Y-9],[X+10,Y-9],[X+10,Y+9],[X-10,Y+9]],plata(c,X-10,Y-9,X+10,Y+9),lp,.5);if(j<3){linea(c,[[X-4,Y+10],[X-4,Y+16]],lp,.22);linea(c,[[X+4,Y+10],[X+4,Y+16]],lp,.22)}}}
   forma(c,[[x-48,y+140],[x+48,y+140],[x+66,y+182],[x,y+202,x-66,y+182]],plata(c,x-60,y+140,x+60,y+200),lp,.75);
   for(const k of[-2,-1,0,1,2]){const X=x+k*25,Y=y+206+(k===0?6:Math.abs(k)===1?3:-5);linea(c,[[X,Y-10],[X,Y+8]],lp,.25);disco(c,X,Y+18,10.5)}c.restore()},
 /* txarilogko de plata */
 L(c){const lp=PLATA[3],P=t=>{const u=1-t;return[u*u*78+2*u*t*316+t*t*608,u*u*304+2*u*t*166+t*t*226]};
   linea(c,[[78,296],[316,158,608,218]],lp,1.3);linea(c,[[78,296],[316,158,608,218]],'#dfe4ee',.9);
   for(let i=0;i<=10;i++){const[x,y]=P(.02+i*.096),q=P(Math.min(1,.03+i*.096)),an=Math.atan2(q[1]-y,q[0]-x)*0;c.save();c.translate(x,y-6);c.rotate(an);forma(c,[[-20,-19],[20,-19],[20,19],[-20,19]],plata(c,-20,-19,20,19),lp,.55);c.restore();
     linea(c,[[x,y+12],[x,y+26]],lp,.3);disco(c,x,y+38+(i%2)*3,14)}
   /* cinta que cae al lado */linea(c,[[80,304],[40,380,48,470]],'#c8322f',1);linea(c,[[74,304],[22,370,20,446]],'#2f62c8',1);disco(c,48,478,12);disco(c,19,454,12)}
};
const ORDEN=['cab','cue','pec'];
let ROPA={sx:'w',cab:'',cue:'',pec:'',win:'',col:{}};
/* ---------- Pichi, Nico y la mamá ---------- */
const OJO={pichi:[[300,372,62,78],[508,346,54,68]],nico:[[278,360,58,72],[495,372,64,84]]};
function pieza(c,n){c.drawImage(I[n],PZ[n][0],PZ[n][1])}
function arcoOjo(c,x,y,a){c.lineWidth=1.15*U;c.strokeStyle=L;c.lineCap='round';c.beginPath();c.moveTo(x-a*.84,y+24);c.quadraticCurveTo(x,y-a*.86,x+a*.84,y+22);c.stroke()}
function ave(c,n,o,base){
  const d=D[n],p=n==='pichi';L=d.linea;const esc=(o.alto||66)/(d.bot-20),r=o.ropa||ROPA,z=p&&r.sx==='z',baile=o.manta;
  c.save();c.translate(0,-9.2-(o.dy||0));c.rotate(o.tilt||0);c.scale(esc*(o.sx||1),esc*(o.sy||1));c.translate(-d.cx,-d.bot);
  const col=q=>o.tinte?o.tinte(q):['#c8322f','#ffd9a0','#8e1f2e'],W=p&&r.win?(w=>[w[0],mezcla(w[0],'#ffffff',.5),w[2]])(col('W')):null;
  if(!o.sinPatas)patas(c,d,{patas:o.patas,inv:p?1:-1});
  if(o.palo&&o.paloAtras)wino(c,o.palo,W);
  if(o.manta&&o.mantaAtras)manta(c,...o.manta);
  const im=o.alaImg?{img:o.alaImg}:{};if(n!=='mama'&&o.ala!==null&&!o.alaAdelante)ala(c,n,o.ala||0,im);
  /* el cuerpo va en su propia capa, para teñirlo sin manchar lo demás */
  capa(c,c=>{
    const sinJ=p&&(z||r.cab);if(sinJ)copete(c);c.drawImage(base||(z?I['pichi-zomo']:sinJ?I['pichi-sinjockey']:I[n]),0,0,d.w,d.h);
    if(n!=='mama'){if(o.k)pieza(c,n+'-pico'+o.k);if(o.e||o.equis){pieza(c,n+'-sinojos');if(!o.equis)for(const[x,y,a]of OJO[n])arcoOjo(c,x,y,a)}}
    if(n==='nico'&&o.gorro){cupula(c,o.cu);capa(c,c=>{GORRO[o.gorro](c);ilumina(c,150,-30,780,330,.26)});if(o.gorro===7&&!o.sinLentes)lentes(c)}
    if(z)chapes(c);
    if(o.enojo){c.save();c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,p?230:240,0,620);g.addColorStop(0,`rgba(216,50,30,${.62*o.enojo})`);g.addColorStop(1,`rgba(216,50,30,${.08*o.enojo})`);c.fillStyle=g;c.beginPath();if(p){if(sinJ){c.moveTo(40,392);c.lineTo(40,0);c.lineTo(640,0)}else{c.moveTo(80,370);c.quadraticCurveTo(300,240,580,226)}c.lineTo(660,620);c.lineTo(60,620)}c.fill();c.restore();
      c.save();c.beginPath();for(const[x,y,a,b]of p?[...OJO.pichi,[422,456,72,64]]:[...OJO.nico,[374,440,80,44]]){c.moveTo(x+a,y);c.ellipse(x,y,a,b,0,0,7)}c.clip();c.drawImage(I[n],0,0,d.w,d.h);if(o.k)pieza(c,n+'-pico'+o.k);c.restore()}
    if(o.enojo||o.fiero){const q=p?[[[222,286],[352,350]],[[590,268],[462,330]]]:[[[200,276],[330,330]],[[610,280],[448,334]]];
      /* párpado: la mirada se pone firme */if(p){for(const[i,s]of[[0,1],[1,-1]]){const[x,y,a,b]=OJO.pichi[i];c.save();c.beginPath();c.ellipse(x,y,a*1.02,b*1.02,0,0,7);c.clip();const t=o.fiero?.34:.16;forma(c,[[x-s*a*1.3,y-b*1.4],[x+s*a*1.3,y-b*1.4],[x+s*a*1.3,y+b*(t-.42)],[x-s*a*1.3,y-b*(1.12-t*.6)]],o.enojo?'#e8743a':'#ffc946',L,.9);c.restore()}}
      for(const l of q)linea(c,l,L,o.fiero?1.7:1.45)}
    if(o.lengua)forma(c,[[345,466],[352,560,392,566],[424,560,418,466]],'#ee6b7c');
    if(o.equis)for(const[x,y]of OJO[n]){elip(c,x,y,p?60:62,p?72:74,'#fff',.9);for(const s of[1,-1])linea(c,[[x-28,y-30*s],[x+28,y+30*s]],L,1.05)}
    if(p){for(const l of ORDEN){const q=r[l];if(q&&PONTE[q]&&!(baile&&l==='cue'))PONTE[q](c,col(q),r)}}
    if(o.plumas)plumas(c)});
  if(o.manta&&!o.mantaAtras)manta(c,...o.manta);
  if(o.palo&&!o.paloAtras)wino(c,o.palo,W);
  if(o.alaAdelante)ala(c,n,o.ala||0,im);
  if(o.ala2)ala(c,n,o.ala2[0],{piv:[o.ala2[1],o.ala2[2]],esp:o.ala2[3],esc:o.ala2[4]||1});
  if(o.extra)EXTRA[o.extra](c);c.restore()}
function mezcla(a,b,t){a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const EXTRA={kul0:c=>kultxug(c,0),kul1:c=>kultxug(c,1),pif0:c=>pif(c,0),pif1:c=>pif(c,1)};
function kultxug(c,k){const g=c.createLinearGradient(170,700,490,860);g.addColorStop(0,'#b07a40');g.addColorStop(1,'#6a4020');forma(c,[[170,700],[176,860,330,868],[486,860,492,700]],g);forma(c,[[168,700],[330,640,494,700],[330,764,168,700]],'#f7ecd2');tubo(c,1.1,'#d79a55',L,c=>{c.moveTo(640,640);c.lineTo(...(k?[420,700]:[470,520]))});elip(c,k?410:462,k?698:506,32,32,'#d8322f')}
function pif(c,k){tubo(c,2.7,'#a8682f',L,c=>{c.moveTo(372,k?478:500);c.lineTo(372,k?700:730)},'#d79a55');linea(c,[[348,k?560:590],[396,k?560:590]],'#d8412f',.9)}

/* ---------- pu ñarki, pu üñüm, pu zañwe ---------- */
const KB={lin:'#2a1626',p1:'#8c5a2a',p2:'#c98a3c',p3:'#f0bd6a',v1:'#d9cbb0',v2:'#fbf3df',m1:'#5a3218',m2:'#74431f',b1:'#8e1f2e',b2:'#c8322f',b3:'#ee5a3c',r1:'#c85a6a',r2:'#f29aa0',iris:'#8ccf4a',neg:'#140c12',bl:'#ffffff',pi:'#f08a24',pi2:'#c86a17',len:'#ee4b6c'};
const LLAVE={p:['p1','p2','p3'],v:['v1','v2'],m:['m1','m2'],b:['b1','b2','b3'],r:['r1','r2'],i:['iris'],k:['pi2','pi']};let K=KB;
function bulto(c,dib,tonos,s,l,g=1){c.save();dib(c);c.fillStyle=tonos[1];c.fill();c.clip();
  if(s){c.beginPath();c.rect(-600,-600,2400,2400);s(c);c.save();c.globalAlpha*=.85;c.fillStyle=tonos[0];c.fill('evenodd');c.restore()}
  if(l){c.beginPath();l(c);c.save();c.globalAlpha*=.8;c.fillStyle=tonos[2];c.fill();c.restore()}c.restore();dib(c);c.lineWidth=g*LN;c.strokeStyle=K.lin;c.lineJoin='round';c.stroke()}
const PIEL=()=>[K.p1,K.p2,K.p3];
function ojo(c,x,y,a,b,o,iris){
  if(o.equis){elip(c,x,y,a,b,K.bl);for(const s of[1,-1])linea(c,[[x-26,y-30*s],[x+26,y+30*s]],K.lin,1.1);return}
  if(o.e){c.lineWidth=1.25*U;c.strokeStyle=K.lin;c.lineCap='round';c.beginPath();c.moveTo(x-a*.86,y+18);c.quadraticCurveTo(x,y-b*.95,x+a*.86,y+18);c.stroke();return}
  elip(c,x,y,a,b,K.bl);const g=c.createLinearGradient(0,y-b*.7,0,y+b*.8);g.addColorStop(0,mezcla(iris,'#140c12',.45));g.addColorStop(1,mezcla(iris,'#ffffff',.25));elip(c,x-8,y+4,a*.74,b*.82,g,0);elip(c,x-10,y+2,a*.48,b*.62,K.neg,0);elip(c,x-24,y-24,17,19,K.bl,0);elip(c,x+12,y+34,9,10,K.bl,0)}
function boca(c,x,y,o,an=62){c.lineCap='round';c.lineWidth=.85*U;c.strokeStyle=K.lin;
  if(o.lengua){forma(c,[[x-an*.8,y],[x+an*.8,y],[x+an*.5,y+60,x,y+58],[x-an*.5,y+60,x-an*.8,y]],K.neg);forma(c,[[x-30,y+18],[x-34,y+104,x,y+110],[x+34,y+104,x+30,y+18]],K.len,K.lin,.8);linea(c,[[x,y+34],[x,y+84]],'rgba(120,10,50,.5)',.35);return}
  if(!o.k){c.beginPath();c.moveTo(x-an*.8,y+4);c.quadraticCurveTo(x-an*.4,y+34,x,y+6);c.quadraticCurveTo(x+an*.4,y+34,x+an*.8,y+4);c.stroke();return}
  const h=o.k===2?64:42,q=[[x-an,y],[x,y+18,x+an,y],[x+an*.72,y+h*1.25,x,y+h*1.25],[x-an*.72,y+h*1.25,x-an,y]];forma(c,q,K.neg);c.save();c.beginPath();camina(c,q);c.clip();elip(c,x,y+h*1.05,an*.5,h*.34,K.len,0);c.restore()}
function bufanda(c){const q=[[214,592],[420,690,640,596],[652,676],[420,770,206,676]];forma(c,q,K.b2);c.save();c.beginPath();camina(c,q);c.closePath();c.clip();c.lineCap='butt';linea(c,[[200,620],[420,720,660,624]],K.b3,.8);linea(c,[[200,672],[420,768,660,672]],K.b1,1);c.lineWidth=.7*U;c.strokeStyle='rgba(255,255,255,.6)';c.setLineDash([.6*U,1.4*U]);c.beginPath();c.moveTo(200,646);c.quadraticCurveTo(420,744,660,650);c.stroke();c.setLineDash([]);c.restore();
  forma(c,[[610,628],[700,640,748,690],[730,770],[660,740,600,700]],K.b1);linea(c,[[706,676],[692,740]],K.b3,.6);linea(c,[[680,662],[664,724]],K.b3,.6)}
function brazo(c,piv,ang,col,pata,lar=138,g=4.4){const dx=-.62*Math.cos(ang)+.78*Math.sin(ang),dy=-.62*Math.sin(ang)-.78*Math.cos(ang),x=piv[0]+dx*lar,y=piv[1]+dy*lar;tubo(c,g,col,K.lin,c=>{c.moveTo(...piv);c.lineTo(x,y)},K.p3);elip(c,x,y,g*.64*U,g*.64*U,pata)}
function alita(c,piv,ang){c.save();c.translate(...piv);c.rotate(ang);c.rotate(.9);const dib=c=>{c.beginPath();c.moveTo(16,-40);c.bezierCurveTo(-60,-64,-150,-52,-196,-34);c.lineTo(-168,-14);c.lineTo(-200,6);c.lineTo(-160,20);c.lineTo(-176,46);c.bezierCurveTo(-110,62,-40,64,18,38);c.closePath()};bulto(c,dib,PIEL(),null,c=>{c.ellipse(-70,-26,74,16,-.05,0,7)});linea(c,[[-150,-14],[-96,-6]],K.p1,.45);linea(c,[[-150,18],[-96,16]],K.p1,.45);c.restore()}
const PIER={quieta:[[-66,0,0],[70,0,0]],salto:[[-60,-50,.6],[64,-50,.6]],abierta:[[-105,-25,0],[105,25,0]],izq:[[-66,0,0],[100,-95,-.5]],der:[[-100,95,.5],[66,0,0]]};
function piernas(c,o,g,col,pie){const y=924,cx=402,R=8*U,enC=typeof o.patas==='number',P=enC?zancada(o.patas).map(([h,d,a,l])=>[-h,d,a,l]):PIER[o.patas||'quieta'];
  for(let[px,dx,a,lev]of P){if(lev===undefined)lev=/salto|izq|der/.test(o.patas)&&Math.abs(dx)>40?-.45:0;const fx=cx+px+dx,fy=y+R*(1+lev);tubo(c,g,col,K.lin,c=>{c.moveTo(cx+px,y-34);c.lineTo((cx+px+fx)/2-(enC&&lev<-.1?14:0),y+R*.4*(1+lev));c.lineTo(fx,fy-g*.3*U)});pie(c,fx-10,fy)}}
const CUERPO=c=>{c.beginPath();c.moveTo(250,600);c.bezierCurveTo(196,700,190,850,280,912);c.bezierCurveTo(360,952,470,952,548,908);c.bezierCurveTo(640,846,640,700,590,600);c.closePath()};
const LUZ_C=c=>c.ellipse(262,760,30,86,.1,0,7);
const BICHO={
 narki:{pies:()=>[4.4,K.p2,(c,x,y)=>elip(c,x,y,46,24,K.v2)],
  cola(c,o){const f=o.colaF||0;for(const[w,q]of[[5.4,K.lin],[4.2,K.p2]]){c.lineWidth=w*U;c.strokeStyle=q;c.lineCap='round';c.beginPath();c.moveTo(560,850);c.bezierCurveTo(760,900,800,740+f*40,720+f*30,650);c.stroke()}c.lineWidth=4.2*U;c.strokeStyle=o.v===1?K.v2:K.m2;c.beginPath();c.moveTo(742+f*30,690+f*6);c.lineTo(720+f*30,650);c.stroke()},
  cuerpo(c,o){bulto(c,CUERPO,PIEL(),c=>c.ellipse(350,740,240,210,0,0,7),LUZ_C);c.save();CUERPO(c);c.clip();elip(c,370,850,118,132,K.v2,0);if(o.v===0){c.lineWidth=1.8*U;c.strokeStyle=K.m2;c.lineCap='round';for(const y of[762,816,868]){c.beginPath();c.moveTo(650,y-10);c.lineTo(556,y+8);c.stroke()}}c.restore()},
  cabeza(c,o){for(const[p,q]of[[[[196,250],[196,80,248,-16],[330,30,400,110]],[[236,190],[232,100,262,46],[312,76,350,120]]],[[[480,96],[570,10,650,-18],[706,90,700,262]],[[538,116],[592,66,636,46],[662,110,662,190]]]]){forma(c,p,K.p2);forma(c,q,K.r2,K.r1,.5)}
   const h=c=>{c.beginPath();c.moveTo(430,72);c.bezierCurveTo(620,66,734,196,732,350);c.lineTo(764,404);c.lineTo(716,424);c.lineTo(728,478);c.lineTo(676,484);c.bezierCurveTo(600,622,300,642,208,496);c.lineTo(156,490);c.lineTo(168,440);c.lineTo(122,414);c.lineTo(152,364);c.bezierCurveTo(140,190,262,76,430,72);c.closePath()};
   bulto(c,h,PIEL(),c=>c.ellipse(390,320,300,268,0,0,7),c=>c.ellipse(290,150,78,30,-.55,0,7));
   c.save();h(c);c.clip();if(o.v===1){c.beginPath();c.ellipse(510,300,150,190,.25,0,7);c.fillStyle=K.m2;c.fill()}
   else{c.lineWidth=2.3*U;c.strokeStyle=K.m2;c.lineCap='round';for(const[a,b]of[[[372,70],[366,196]],[[446,66],[440,216]],[[520,78],[506,196]],[[740,330],[664,340]],[[744,392],[672,392]]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}}
   elip(c,352,500,150,96,K.v2,0);elip(c,350,560,190,60,K.v2,0);c.restore();h(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke()},
  cara(c,o){ojo(c,268,350,60,76,o,K.iris);ojo(c,482,356,64,82,o,K.iris);if(o.v===2&&!o.sinLentes)lentes(c,1);forma(c,[[318,438],[352,424,386,438],[374,472,352,478],[330,472,318,438]],K.r2,K.lin,.9);boca(c,352,486,o);
   c.lineWidth=.5*U;c.lineCap="round";c.strokeStyle=K.lin;for(const[a,b]of[[[214,470],[92,452]],[[216,500],[98,520]],[[520,478],[652,462]],[[516,508],[640,536]]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}}},
 zanwe:{pies:()=>[5,K.p2,(c,x,y)=>{forma(c,[[x-40,y-34],[x+40,y-34],[x+48,y+20],[x-50,y+20]],K.m1)}],
  cola(c,o){const f=(o.colaF||0)*14;for(const[w,q]of[[3.6,K.lin],[2.4,K.p2]]){c.lineWidth=w*U;c.strokeStyle=q;c.lineCap='round';c.beginPath();c.moveTo(600,800);c.bezierCurveTo(690,820,740,760+f,690,730+f);c.bezierCurveTo(640,710+f,650,800,730,770-f);c.stroke()}},
  cuerpo(c,o){const g=c=>{c.beginPath();c.moveTo(236,600);c.bezierCurveTo(160,700,166,870,276,918);c.bezierCurveTo(360,954,470,954,560,914);c.bezierCurveTo(668,860,668,700,604,600);c.closePath()};bulto(c,g,PIEL(),c=>c.ellipse(340,730,262,222,0,0,7),c=>c.ellipse(236,760,34,96,.1,0,7));c.save();g(c);c.clip();elip(c,364,850,132,120,K.p3,0);if(o.v===1){elip(c,590,800,70,80,K.m2,0);elip(c,480,930,60,40,K.m2,0)}c.restore();g(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke()},
  cabeza(c,o){const h=c=>{c.beginPath();c.moveTo(430,74);c.bezierCurveTo(630,70,748,206,742,372);c.bezierCurveTo(738,560,600,628,430,628);c.bezierCurveTo(240,628,130,540,134,380);c.bezierCurveTo(140,196,256,76,430,74);c.closePath()};
   bulto(c,h,PIEL(),c=>c.ellipse(380,316,300,276,0,0,7),c=>c.ellipse(290,160,84,32,-.55,0,7));c.save();h(c);c.clip();if(o.v===1){elip(c,560,190,140,100,K.m2,0,K.lin,.4);elip(c,190,520,70,60,K.m2,0)}elip(c,214,474,44,26,K.r2,0);elip(c,590,482,52,28,K.r2,0);c.restore();h(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke();
   for(const p of[[[250,120],[130,40,86,96],[70,190,132,270],[190,230,300,160]],[[540,96],[690,20,752,70],[800,170,732,290],[650,240,520,160]]])forma(c,p,K.p2);for(const p of[[[214,132],[140,90,118,126],[112,180,142,220],[180,190,214,132]],[[600,122],[690,74,724,106],[748,170,720,228],[664,196,600,122]]])forma(c,p,K.r2,K.r1,.4)},
  cara(c,o){ojo(c,248,336,54,68,o,K.iris);ojo(c,486,342,60,76,o,K.iris);if(o.v===2&&!o.sinLentes)lentes(c,1);boca(c,346,524,Object.assign({},o,{k:o.k||(o.lengua?1:0)}),o.k?70:56);const s=c=>{c.beginPath();c.ellipse(344,444,108,72,0,0,7)};bulto(c,s,[K.r1,K.r2,K.p3],c=>c.ellipse(330,432,104,64,0,0,7),c=>c.ellipse(306,408,40,14,-.2,0,7));for(const x of[306,378])elip(c,x,446,15,24,K.r1,0)}},
 unum:{pies:()=>[2.4,K.pi,(c,x,y)=>{for(const[w,q]of[[3.6,K.lin],[2.4,K.pi]]){c.lineWidth=w*U;c.strokeStyle=q;c.lineCap='round';c.beginPath();c.moveTo(x+30,y+4);c.lineTo(x-34,y+4);c.stroke()}}],
  cola(c,o){const f=(o.colaF||0)*20;for(const[a,q]of[[0,K.p1],[-.26,K.p2],[-.52,K.p1]]){c.save();c.translate(560,850);c.rotate(a+f/100);forma(c,[[0,-34],[120,-50,214,-10],[214,26],[110,40,0,34]],q);c.restore()}},
  cuerpo(c,o){bulto(c,CUERPO,PIEL(),c=>c.ellipse(350,740,240,210,0,0,7),LUZ_C);c.save();CUERPO(c);c.clip();elip(c,350,820,134,160,K.v2,0);elip(c,352,730,136,96,K.m2,0);c.restore();CUERPO(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke()},
  cabeza(c,o){if(o.v!==1){for(const[x,a,l]of[[380,-.5,150],[430,-.1,190],[486,.34,170]]){c.save();c.translate(x,110);c.rotate(a);forma(c,[[-34,20],[-50,-l*.6,4,-l],[46,-l*.5,34,20]],o.v===2?K.b2:K.p2);c.restore()}}
   const h=c=>{c.beginPath();c.moveTo(436,72);c.bezierCurveTo(630,70,738,210,734,372);c.bezierCurveTo(730,556,600,630,440,630);c.bezierCurveTo(260,630,150,540,150,380);c.bezierCurveTo(150,200,262,74,436,72);c.closePath()};
   bulto(c,h,PIEL(),c=>c.ellipse(384,316,300,276,0,0,7),c=>c.ellipse(300,156,84,32,-.55,0,7));c.save();h(c);c.clip();if(o.v===1){c.beginPath();c.moveTo(120,300);c.quadraticCurveTo(420,196,760,330);c.lineTo(760,420);c.quadraticCurveTo(420,330,120,420);c.closePath();c.fillStyle=K.m2;c.fill()}elip(c,350,560,206,112,K.v2,0);if(o.v!==1){c.lineWidth=2.4*U;c.strokeStyle=K.v2;c.lineCap='round';for(const p of[[[196,262],[250,216,320,240]],[[420,236],[510,200,590,258]]]){c.beginPath();c.moveTo(...p[0]);c.quadraticCurveTo(...p[1]);c.stroke()}}c.restore();h(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke()},
  cara(c,o){ojo(c,264,354,56,72,o,K.iris);ojo(c,494,360,62,80,o,K.iris);if(o.v===2&&!o.sinLentes)lentes(c,1);const L=o.v===1?250:148,x=404,y=440,ab=o.lengua?64:[0,26,48][o.k||0];
   if(ab||o.lengua){forma(c,[[x+34,y+8],[x-60,y+26+ab,x-L*.72,y+20+ab],[x-60,y+70+ab,x+28,y+44]],K.pi2);if(o.lengua)forma(c,[[x-10,y+30],[x-70,y+80,x-90,y+140],[x-40,y+150,x+16,y+56]],K.len,K.lin,.8)}
   forma(c,[[x+44,y+14],[x+30,y-54,x-20,y-52],[x-90,y-34,x-L,y+30],[x-90,y+44,x+44,y+14]],K.pi)}}
};
/* integrantes de cada equipo: [dibujo, colores] en el orden 1, 2, 3, 4, -1, -2, -3, -4 */
const EQUIPO={narki:[[0,{p:['#a8521a','#e08a34','#f6b868'],m:['#8a3e12','#a8521a'],b:['#4a2a7a','#7044b4','#a07ae0']}],[1,{p:['#aaa6ba','#e2dfe9','#ffffff'],v:['#c9c5d4','#ffffff'],m:['#20202c','#2f3042'],i:['#f2b62c'],b:['#4a2a7a','#7044b4','#a07ae0']}],[0,{p:['#4a5068','#7d86a0','#aab4c8'],m:['#333950','#41485f'],b:['#4a2a7a','#7044b4','#a07ae0']}],[1,{p:['#c0a47c','#f0deba','#fff6e2'],m:['#a8521a','#d0701e'],b:['#4a2a7a','#7044b4','#a07ae0']}],[0,{p:['#4a2a1a','#7a4526','#a5663a'],m:['#2e1810','#3c2014'],i:['#f2b62c'],b:['#4a2a7a','#7044b4','#a07ae0']}],[1,{p:['#191a24','#33354a','#525672'],v:['#c9c5d4','#f2f0f6'],m:['#191a24','#20212e'],i:['#ffd84a'],b:['#4a2a7a','#7044b4','#a07ae0']}],[0,{p:['#b08a5c','#e6cfa0','#f8ecd0'],m:['#5a3c2a','#7a563c'],i:['#5cb4ee'],b:['#4a2a7a','#7044b4','#a07ae0']}],[2,{p:['#14141c','#2a2b3c','#484b62'],v:['#c9c5d4','#f2f0f6'],m:['#101018','#17171f'],b:['#6b4a10','#c8961e','#ffd84a']}]],unum:[[0,{p:['#4a2e20','#7a5236','#a87c54'],v:['#c8b090','#ecdcc0'],m:['#a81810','#e0332a'],i:['#8a5a30'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[1,{p:['#0f1018','#262a40','#465070'],v:['#262a40','#343a56'],m:['#0f1018','#191c2c'],i:['#8a5a30'],k:['#3a3f55','#5a6078'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[0,{p:['#75801a','#b4b82c','#e2e060'],v:['#d8cc60','#f8f0a0'],m:['#75801a','#98a020'],i:['#8a5a30'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[1,{p:['#33241e','#66483a','#8e6a54'],v:['#c85a1e','#f0843a'],m:['#33241e','#3e2c24'],i:['#8a5a30'],k:['#2b2b33','#4a4a58'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[0,{p:['#5a5f70','#8e95a8','#c0c6d4'],v:['#c9ccd8','#ffffff'],m:['#14151e','#1f202c'],i:['#d8322f'],k:['#b03a4a','#ee6a72'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[1,{p:['#4a4430','#75694a','#a0946c'],v:['#c8b88c','#ecdfb8'],m:['#322d1e','#4a4430'],i:['#8a5a30'],k:['#c8861e','#ffc53a'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[1,{p:['#5a3f5a','#8a6484','#b890b0'],v:['#a884a0','#dcc4d8'],m:['#1f6a50','#2f8a6a'],i:['#e8793f'],k:['#2b2b33','#5a5a6a'],b:['#1f5a34','#2f8a4a','#5cbf6a']}],[2,{p:['#3e2a1a','#6e4e30','#9c7650'],v:['#b89c70','#e2d0a4'],m:['#33200f','#4a3220'],i:['#8a5a30'],k:['#a88a3a','#f0d060'],b:['#6b4a10','#c8961e','#ffd84a']}]],zanwe:[[0,{p:['#c8687c','#f2a0aa','#fcc8ca'],m:['#6a3a3a','#8a4a4a'],r:['#b84a60','#e87a8c'],i:['#8a5a30'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[1,{p:['#c2a8a2','#f0dcd4','#fff2ec'],m:['#24202a','#36323e'],i:['#8a5a30'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[0,{p:['#7a3418','#b05a2c','#d8854e'],m:['#4a1f10','#5a2814'],r:['#a85a48','#eaa888'],i:['#5c3a1c'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[1,{p:['#a8581e','#d88a3c','#f0b468'],m:['#2e1a12','#442a1c'],i:['#5c3a1c'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[0,{p:['#1a1920','#38353f','#5a5664'],m:['#0f0e14','#1a1920'],r:['#7a4a58','#b87a88'],i:['#c8961e'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[1,{p:['#c8687c','#f2a0aa','#fcc8ca'],m:['#5a5464','#7a7484'],r:['#b84a60','#e87a8c'],i:['#8a5a30'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[0,{p:['#55586a','#868a9c','#b4b8c6'],m:['#33354a','#44475a'],r:['#a86478','#e09aa8'],i:['#5c3a1c'],b:['#1f3f8e','#2f62c8','#5c95ee']}],[2,{p:['#3a2018','#64402e','#8e6048'],m:['#24120c','#33201a'],r:['#a05a4c','#dc9a86'],b:['#6b4a10','#c8961e','#ffd84a']}]]};
const BUF={0:null,1:['#1f5a34','#2f8a4a','#5cbf6a'],2:['#1f3f8e','#2f62c8','#5c95ee'],3:['#9a5a14','#d98a1e','#f5bd3c'],4:['#4a2a7a','#7044b4','#a07ae0'],5:['#14605f','#1f9490','#54ccc0'],6:['#8e1f5e','#c83284','#ee6aac'],7:['#6b4a10','#c8961e','#ffd84a']},CUE={1:['#4a2a1a','#7a4526','#a5663a','#d09a66'],3:['#2b2f3f','#4a5068','#737b94','#a9b0c4'],5:['#1f4a3a','#2f6f58','#4a9678','#86c4a6'],6:['#6a3a14','#b0741e','#e0a63a','#f8dc84']};

function bicho(c,n,o){const d=D.nico,b=BICHO[n];L=K.lin;const esc=(o.alto||(n==='zanwe'?67:66))/(d.bot-20);
  c.save();c.translate(0,-9.2-(o.dy||0));c.rotate(o.tilt||0);c.scale(esc*(o.sx||1),esc*(o.sy||1));c.translate(-d.cx,-d.bot);
  const alas=n==='unum',mano=n==='zanwe'?K.m1:K.v2,frente=()=>alas?alita(c,[232,672],o.ala||0):brazo(c,[240,676],o.ala||0,K.p2,mano),atras=[606,690];
  b.cola(c,o);piernas(c,o,...b.pies());if(o.palo&&o.paloAtras)wino(c,o.palo);
  if(!o.alaAdelante&&o.ala!==null)frente();
  if(o.arriba){c.save();c.translate(atras[0]*2,0);c.scale(-1,1);if(alas)alita(c,atras,o.ala||0);else brazo(c,atras,o.ala||0,K.p2,mano);c.restore()}
  capa(c,c=>{b.cuerpo(c,o);ilumina(c,200,600,640,940,.16)});bufanda(c);
  if(!o.arriba){c.save();c.translate(atras[0]*2,0);c.scale(-1,1);if(alas)alita(c,[atras[0]-8,atras[1]+10],-1.9);else brazo(c,[atras[0]+10,atras[1]+10],-1.95,K.p2,mano,120);c.restore()}
  capa(c,c=>{b.cabeza(c,o);ilumina(c,130,20,760,640,.18)});b.cara(c,o);
  if(o.palo&&!o.paloAtras)wino(c,o.palo);if(o.alaAdelante)frente();c.restore()}
/* perro que cruza la cancha: de lado, mira a la derecha. f = fase de la carrera */
function txewa(c,o){L=K.lin;const f=o.f,dos=Math.PI*2;c.save();c.translate(0,-Math.abs(Math.sin(f*dos))*3);c.scale(.078,.078);
  const pata=(x,d,col)=>{const a=f*dos+d,dx=170*Math.cos(a),up=Math.max(0,-Math.sin(a))*70;tubo(c,3.8,col,K.lin,c=>{c.moveTo(x,-180);c.lineTo(x+dx*.55+(up?20:0),-96-up*.4);c.lineTo(x+dx,-30-up)})};
  tubo(c,3.9,K.p2,K.lin,c=>{c.moveTo(-230,-270);c.quadraticCurveTo(-330,-330,-326,-410+Math.sin(f*dos)*24)},K.p3);
  pata(-170,2.6,K.p1);pata(150,.5,K.p1);
  const cu=c=>{c.beginPath();c.ellipse(-20,-240,240,110,-.04,0,7)};bulto(c,cu,PIEL(),c=>c.ellipse(-40,-280,250,110,0,0,7),c=>c.ellipse(-70,-310,110,16,0,0,7));c.save();cu(c);c.clip();elip(c,-120,-280,80,60,K.m2,0);elip(c,150,-190,90,60,K.v2,0);c.restore();cu(c);c.lineWidth=LN;c.strokeStyle=K.lin;c.stroke();
  pata(-150,3.2,K.p2);pata(170,0,K.p2);
  const h=c=>{c.beginPath();c.ellipse(250,-390,140,120,0,0,7)};bulto(c,h,PIEL(),c=>c.ellipse(230,-410,140,120,0,0,7),c=>c.ellipse(210,-460,50,18,-.4,0,7));forma(c,[[300,-420],[400,-440,440,-370],[430,-320,300,-310]],K.v2);elip(c,424,-396,26,20,K.neg,0);linea(c,[[420,-350],[360,-320,320,-340]],K.lin,.6);forma(c,[[352,-332],[346,-270,376,-262],[404,-270,396,-338]],K.len,K.lin,.8);
  elip(c,290,-420,26,32,K.neg,0);elip(c,298,-432,10,10,K.bl,0);forma(c,[[170,-500],[90,-470,86,-360],[130,-330,180,-390],[214,-450,170,-500]],K.m2);
  forma(c,[[130,-320],[190,-262,300,-276],[300,-240],[190,-220,110,-280]],K.b2);c.restore()}

/* ---------- colores de Nico: cada rival tiene los suyos ---------- */
const TEN={};
function tenido(g,cu){const k=g+(cu?'c':'');if(TEN[k])return TEN[k];const b=BUF[g],q=cu&&CUE[g];if(!b&&!q)return TEN[k]={};
  const pinta=(im,w,h)=>{const c=lienzo(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const i=x.getImageData(0,0,w,h),p=i.data,B=b&&b.map(rgb),Q=q&&q.map(rgb),e=D.nico.h/h,rampa=(R,t,k)=>{t=Math.max(0,Math.min(.999,t))*(R.length-1);const j=Math.floor(t),f=t-j;for(let m=0;m<3;m++)p[k+m]=R[j][m]+(R[j+1][m]-R[j][m])*f};
    for(let k=0;k<p.length;k+=4){if(!p[k+3])continue;const r=p[k],G=p[k+1],z=p[k+2],l=(r*.3+G*.59+z*.11)/255,y=k/4/w*e;
      if(B&&im===I.nico&&y>556&&y<748&&r>G*2.05&&r>z*1.4&&r>90)rampa(B,(l-.2)/.3,k);else if(Q&&z>r*1.22&&z>G*.98&&l>.09)rampa(Q,(l-.12)/.42,k)}
    x.putImageData(i,0,0);return c};
  return TEN[k]={base:pinta(I.nico,429,526),ala:q?(()=>{const a=I['nico-ala'],c=pinta(a,a.width,a.height);return c})():null,cu:q}}

/* ---------- poses ---------- */
const W0=[520,560,860,985,-1],WR=[290,560,-60,1000,1],dosPi=Math.PI*2,ola=(f,a)=>Math.abs(Math.sin(f*dosPi))*a;
const M={plumas:1,ala:null};
const PICHI={
 quieto:()=>({ala:.97,alaAdelante:1,palo:W0}),pestanea:()=>({ala:.97,alaAdelante:1,palo:W0,e:1}),
 corre:f=>({ala:.96+.08*Math.sin(f*dosPi),alaAdelante:1,palo:[520,560,880,965-ola(f,14),-1],patas:f,dy:1+ola(f,3.4),tilt:.12+.02*Math.sin(f*dosPi*2),k:f<.5?2:1}),
 pega0:()=>({ala:-.5,palo:[640,520,130,-20,1],paloAtras:1,tilt:-.12,k:1}),pega1:()=>({ala:.7,alaAdelante:1,palo:[560,600,1010,860,-1],tilt:.16,k:2,patas:'abierta'}),
 salta:()=>({ala:.75,alaAdelante:1,palo:[600,520,960,820,-1],patas:'salto',dy:6,k:2,tilt:.1}),cruce:()=>({ala:1,alaAdelante:1,palo:[470,560,900,1000,-1],tilt:.2,patas:'abierta',k:0}),
 enojo:f=>({ala:-.5+f*.7,enojo:1,k:2,dy:f*4,palo:f?[600,560,840,180,1]:[600,560,900,300,1],patas:'abierta'}),
 huye:f=>({ala:.5+.14*Math.sin(f*dosPi),enojo:.8,palo:[520,600,840,300-ola(f,24),1],patas:f,dy:1+ola(f,3.4),tilt:.14,k:f<.5?1:2}),
 empuja0:()=>({ala:.35,enojo:1,tilt:-.1,k:1,patas:'abierta'}),empuja1:()=>({ala:.62,enojo:1,tilt:.28,k:2,patas:0,ala2:[.75,470,690,false,1]}),
 mareo:()=>({ala:1.1,equis:1,tilt:.06,k:1,palo:[600,700,800,1000,-1],sy:.95}),feliz0:()=>({ala:0,e:1,k:2}),feliz1:()=>({ala:-.35,e:1,k:2,dy:5,patas:'salto'}),
 come:()=>({ala:.4,k:2,e:0}),llora:()=>({ala:1.1,k:1,e:1,sy:.96}),
 ch0:()=>({...M,manta:[1,.15,.15],k:2}),ch1:()=>({...M,manta:[1,.75,-.45],k:1,e:1,patas:'izq',tilt:.24,dy:1}),ch2:()=>({...M,manta:[1,-.45,.75],k:1,e:1,patas:'der',tilt:-.24,dy:1}),ch3:()=>({...M,manta:[1,.95,.95],k:2,e:1,patas:'salto',dy:7}),
 ch4:()=>({...M,manta:[.1,-.7,-.7],e:1,patas:'juntas',sy:.92}),ch5:()=>({...M,manta:[.1,-.7,-.7],e:1,patas:'juntas',sy:.92,tilt:.13}),ch6:()=>({...M,manta:[.1,-.7,-.7],e:1,patas:'juntas',sy:.92,tilt:-.13}),ch7:()=>({...M,manta:[.7,.4,.4],k:2,patas:'abierta',sy:.96})};
const RIVAL={
 quieto:()=>({ala:-.97,alaAdelante:1,palo:WR}),pestanea:()=>({ala:-.97,alaAdelante:1,palo:WR,e:1,sinLentes:0}),alerta:()=>({ala:-1.05,alaAdelante:1,palo:[330,560,-110,1010,1],tilt:-.17,patas:'abierta',colaF:1}),
 pega0:()=>({ala:.5,palo:[170,520,700,-30,-1],paloAtras:1,tilt:.12,k:1}),pega1:()=>({ala:-.7,alaAdelante:1,palo:[245,600,-200,870,1],tilt:-.18,k:2,patas:'abierta',colaF:1}),
 corre:f=>({ala:-.93-.05*Math.sin(f*dosPi),alaAdelante:1,palo:[290,560,-70,970-ola(f,14),1],patas:f,tilt:-.13,dy:1+ola(f,3.4),k:f<.5?1:2,colaF:.5+.5*Math.sin(f*dosPi)}),
 cae:()=>({ala:.6,equis:1,tilt:1.25,mx:-18,dy:17,k:2,patas:'salto',sinLentes:1}),uy:()=>({ala:.5,arriba:1,k:2,dy:3,palo:[200,560,-40,250,-1],patas:'salto',sinLentes:1}),
 feliz0:v=>({ala:0,arriba:1,e:v===2?0:1,k:2}),feliz1:v=>({ala:.4,arriba:1,e:v===2?0:1,k:2,dy:7,patas:'salto',colaF:1}),mira:()=>({ala:.15}),
 burla0:()=>({ala:.2,arriba:1,k:2,lengua:1,tilt:.12,patas:'izq'}),burla1:()=>({ala:-.3,arriba:1,k:2,lengua:1,tilt:-.12,patas:'der',colaF:1})};
const MAMA={quieta:()=>({}),salta:()=>({dy:7,patas:'salto',sy:1.03})};
const NF=8,pose=(T,p,v)=>{const m=/^(\D+?)(\d)$/.exec(p);if(T[p])return T[p](v);if(m&&T[m[1]]&&T[m[1]].length)return T[m[1]](/corre|huye/.test(m[1])?+m[2]/NF:+m[2]);return null};
const EQL={n:'narki',u:'unum',z:'zanwe',N:'narki',U:'unum',Z:'zanwe'};
const PERRO={p:['#8a5a30','#c89058','#e8bc88'],m:['#4a2a1a','#6a3e24'],v:['#d9cbb0','#fbf3df']};
const tonos=q=>{const r=Object.assign({},KB);for(const z in q)LLAVE[z].forEach((k,i)=>{r[k]=q[z][i]});return r};
/* dibuja un cuadro con los pies en (0,0). Nombres: p_corre3, r2_quieto, n0_pega1, bN3a (público), mama, mu_kul0, txewa_2 */
const POSB={a:'mira',b:'feliz0',c:'feliz1'};
function dibuja(c,id){let m;
  if(id.startsWith('p_'))return ave(c,'pichi',{...pose(PICHI,id.slice(2)),tinte});
  if((m=/^(b?)([rnuz]|[NUZ]?)(\d)(?:_(\w+)|([abc]))$/.exec(id))){const publico=!!m[1],l=m[2]||'r',g=+m[3],p=m[4]||POSB[m[5]];
    if(l==='r'){const o=pose(RIVAL,p,g===7?2:0),t=tenido(g,publico);c.save();if(o.mx)c.translate(o.mx,0);ave(c,'nico',{...o,gorro:g,cu:t.cu,alaImg:t.ala},t.base);c.restore();return}
    const e=EQL[l],[v,q]=EQUIPO[e][g],o=pose(RIVAL,p,v);K=tonos(q);c.save();if(o.mx)c.translate(o.mx,0);bicho(c,e,{...o,v});c.restore();return}
  if((m=/^mama([abc])$/.exec(id)))return ave(c,'mama',MAMA[m[1]==='c'?'salta':'quieta']());
  if((m=/^m_(\w+)$/.exec(id)))return ave(c,'mama',MAMA[m[1]]());
  if((m=/^mu_(kul|pif)(\d)$/.exec(id))){const g=m[1]==='kul'?4:2,t=tenido(g===4?5:3,true);return ave(c,'nico',{ala:null,extra:m[1]+m[2],gorro:g,cu:t.cu,sy:m[1]==='kul'&&m[2]==='1'?.98:1},t.base)}
  if((m=/^txewa_(\d)$/.exec(id))){K=tonos(PERRO);return txewa(c,{f:+m[1]/NF})}
}
let colores=null;const tinte=q=>colores?colores(q):['#c8322f','#ffd9a0','#8e1f2e'];
/* ---------- cuadros guardados: se dibujan una vez a la medida de la pantalla ---------- */
let G=4,ver=0;const HOJA=new Map(),chico=lienzo(220,170),cx=chico.getContext('2d',{willReadFrequently:true}),OX=110,OY=140,CAJA=new Map();
function caja(id){const k=id[0]==='p'&&id[1]==='_'?ver+id:id;let b=CAJA.get(k);if(b)return b;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,220,170);cx.setTransform(1,0,0,1,OX,OY);dibuja(cx,id);const p=cx.getImageData(0,0,220,170).data;let x0=220,y0=170,x1=0,y1=0;for(let y=0,i=3;y<170;y++)for(let x=0;x<220;x++,i+=4)if(p[i]>6){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  b=[x0-1-OX,y0-1-OY,x1-x0+3,y1-y0+3];CAJA.set(k,b);return b}
/* e: tamaño al que se va a ver (el público va más chico) */
function cuadro(id,e=1){const k=(id.startsWith('p_')?ver+'·':'')+id+'·'+e;let q=HOJA.get(k);if(q)return q;const b=caja(id),s=G*e,c=lienzo(b[2]*s,b[3]*s),x=c.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(s,0,0,s,-b[0]*s,-b[1]*s);dibuja(x,id);q={c,x:b[0]*e,y:b[1]*e,w:c.width/G,h:c.height/G};HOJA.set(k,q);return q}
/* silueta de un color, para el resplandor y el rastro */
function silueta(id,col,e=1){const k='s'+(id.startsWith('p_')?ver+'·':'')+id+col+e;let q=HOJA.get(k);if(q)return q;const a=cuadro(id,e),m=5*G,c=lienzo(a.c.width+m*2,a.c.height+m*2),x=c.getContext('2d');x.shadowColor=col;x.shadowBlur=3.2*G;x.shadowOffsetX=9999;for(let i=0;i<3;i++)x.drawImage(a.c,m-9999,m);q={c,x:a.x-5,y:a.y-5,w:c.width/G,h:c.height/G};HOJA.set(k,q);return q}
window.Figuras={
  NF,cuadro,silueta,dibuja,ave,lienzo,mezcla,plata,disco,forma,linea,elip,camina,PONTE,wino,
  carga:(una)=>Promise.all(ARCH.map(n=>new Promise((s,f)=>{const i=new Image();i.onload=()=>{I[n]=i;una&&una();s()};i.onerror=()=>f(new Error(n));i.src='img/'+n+'.webp'}))),cuantas:ARCH.length,
  escala(g){if(g!==G){G=g;HOJA.clear()}},
  viste(r,f){ROPA=r;colores=f;ver++;for(const k of[...HOJA.keys()])if(/^s?\d+·p_/.test(k))HOJA.delete(k);for(const k of[...CAJA.keys()])if(/^\d+p_/.test(k))CAJA.delete(k)},
  suelta(pre){for(const k of[...HOJA.keys()])if(new RegExp('^s?'+pre+'\\d_').test(k))HOJA.delete(k)},
  hay:id=>!/burla/.test(id)||/^(r7|[nuz][37])_/.test(id),guardados:()=>HOJA.size,I,piel:tonos,ojos:OJO};
})();
