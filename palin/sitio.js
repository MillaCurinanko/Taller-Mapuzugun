/* Súper Pichi Palin en el sitio: guarda el juego en el celular, lo actualiza y cuenta cuántos aparatos lo han jugado. */
(function(){'use strict';
/* La misma planilla que registra el awkantun. Se manda una sola fila por aparato, sin nombre ni código. */
const REGISTRO='https://script.google.com/macros/s/AKfycbwMn1T-cUhAUuOq4Frrwii6oOdjGgsx3jB5PzhpIeFuHJUPtS8YY9oS4YTmz0Hy3RCi3w/exec',CL='km-palin-cuenta';
const real=/(^|\.)github\.io$/.test(location.hostname);
const lee=()=>{try{return localStorage.getItem(CL)||''}catch(e){return'x'}},pon=v=>{try{localStorage.setItem(CL,v)}catch(e){}};
let va=false;
function manda(){
  if(va||lee()!=='falta'||!(real||window.__cuentaPrueba))return;va=true;
  fetch(REGISTRO,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({sesion:'juego-palin',actividad:'juego-palin',dupla:'(anónimo)',puntaje:0,respuestas:[]})})
    .then(()=>pon('si')).catch(()=>{}).then(()=>{va=false});
}
/* cuenta al responder la primera pregunta; sin conexión, queda anotado y se manda después */
document.addEventListener('palin:jugo',()=>{if(!lee())pon('falta');manda()});
addEventListener('online',manda);manda();
/* texto al final de la lista de etapas. Con ?revisar en la dirección vuelve el botón «Abrir todo» */
window.PUBLICO=/[?&]revisar\b/.test(location.search)?null:{pie:'<p class="revisa">El juego cuenta en cuántos aparatos se ha jugado, sin nombre ni datos de nadie.<br><a href="../">Más mapuzugun en Wiñokintun</a></p>'};
/* copia para jugar sin conexión */
if('serviceWorker'in navigator&&window.isSecureContext)addEventListener('load',()=>{
  const habia=!!navigator.serviceWorker.controller;let pedi=false;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
    /* si quedó una versión nueva esperando, se cambia ahora, antes de empezar a jugar */
    if(r.waiting&&habia){pedi=true;r.waiting.postMessage('cambia')}
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(pedi){pedi=false;location.reload()}});
});
})();
