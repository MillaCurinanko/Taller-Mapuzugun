/* Biblioteca y diálogo guiado. Solo se reproducen tomas registradas en el taller. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const norm = v => String(v || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim();
  const suave = t => norm(t).normalize('NFD').replace(/\p{M}/gu,'');
  const lee = async nombre => {
    const r = await fetch(nombre+'.json');
    if(!r.ok) throw new Error(nombre);
    return r.json();
  };
  function nodo(tipo, texto, clase){
    const e=document.createElement(tipo);
    if(texto) e.textContent=texto;
    if(clase) e.className=clase;
    return e;
  }
  const sonido=new Audio();
  let ahora, id=0;
  function parar(){
    id++;
    sonido.pause(); sonido.onended=null;
    if(ahora){ ahora.textContent='Escuchar'; ahora.setAttribute('aria-pressed','false'); }
    ahora=null;
  }
  function tocar(archivo,boton){
    const activo=ahora===boton;
    parar();
    if(activo) return;
    const n=id;
    ahora=boton; boton.textContent='Detener'; boton.setAttribute('aria-pressed','true');
    sonido.src='audios/'+archivo;
    sonido.onended=parar;
    sonido.play().catch(()=>{ if(n===id){ parar(); $('info').textContent='Pulsa Escuchar para volver a intentar la reproducción.'; }});
  }
  function escuchar(f){
    const b=nodo('button','Escuchar','ligero');
    b.type='button';
    b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label','Escuchar o detener '+f.mz);
    b.onclick=()=>tocar(f.archivo,b);
    return b;
  }
  window.addEventListener('pagehide',parar);
  function biblioteca(items){
    const grupos=new Set(items.map(f=>f.tema));
    grupos.forEach(t=>$('tema').add(new Option(t,t)));
    const porPagina=15;
    let pagina=0;
    function mostrar(){
      parar();
      const q=suave($('buscar').value), tema=$('tema').value;
      const lista=items.filter(f=>(!tema || tema===f.tema) && (!q || suave(f.mz+' '+(f.es||'')).includes(q)));
      const inicio=pagina*porPagina;
      $('info').textContent=lista.length ? lista.length+(lista.length===1?' grabación':' grabaciones'):'No hay coincidencias. Prueba otra palabra o cambia el tema.';
      $('audios').replaceChildren();
      lista.slice(inicio,inicio+porPagina).forEach(f=>{
        const li=nodo('li'), caja=nodo('div'), acciones=nodo('div',null,'fila');
        const titulo=nodo('strong',f.mz); titulo.lang='arn'; caja.append(titulo);
        if(f.es) caja.append(nodo('span',f.es));
        caja.append(nodo('small',f.tema));
        const link=nodo('a','Descargar MP3');
        link.download=f.archivo; link.href='audios/'+f.archivo;
        link.setAttribute('aria-label','Descargar MP3 de '+f.mz);
        acciones.append(escuchar(f),link); li.append(caja,acciones); $('audios').append(li);
      });
      $('antes').disabled=!pagina; $('despues').disabled=inicio+porPagina>=lista.length;
      $('pagina').textContent=lista.length?(pagina+1)+' / '+Math.ceil(lista.length/porPagina):'';
    }
    $('buscar').oninput=$('tema').onchange=()=>{ pagina=0; mostrar(); };
    function cambiar(n){pagina+=n; mostrar(); $('info').scrollIntoView({block:'center'}); $('audios').querySelector('button')?.focus({preventScroll:true});}
    $('antes').onclick=()=>cambiar(-1);
    $('despues').onclick=()=>cambiar(1);
    mostrar();
  }
  // La entrada de una persona nunca se inserta como HTML ni se envía a un servicio externo.
  async function chat(items){
    const [reglas,voc,verbos,exp,basico]=await Promise.all(['reglas','vocabulario','verbos','expresiones','basico1'].map(x=>lee('datos/'+x)));
    const grabaciones=new Map();
    for(const f of items) if(!grabaciones.has(norm(f.mz))) grabaciones.set(norm(f.mz),f);
    const expresiones=basico.guias.flatMap(g=>g.taller.flatMap(s=>s.escena));
    const pares=[...expresiones,...items,...[...voc,...verbos,...exp].filter(r=>r.validacion==='Validada'&&!r.verificar&&!r.raiz_dudosa)]
      .filter(f=>f.mz&&f.es);
    const hilo=$('hilo'), opciones=$('respuestas'), mensaje=$('mensaje');
    const aviso='Valida esta traducción con personas que conozcan la lengua y la cultura mapuche.';
    function burbuja(t,autor='Sayen',voz=false){
      const caja=nodo('div',null,autor==='Tú'?'propio':'otro');
      caja.append(nodo('small',autor),nodo('div',t));
      hilo.append(caja);
      const f=grabaciones.get(norm(t));
      if(f){
        const b=escuchar(f);
        caja.append(b);
        if(voz && $('voz').checked) tocar(f.archivo,b);
      }
      hilo.scrollTop=hilo.scrollHeight;
    }
    const pasos=[
      {q:'Mari mari lamgen. ¿Chumleymi?',res:['Kümelkalen. ¿Eymi kay?','Kümelkalelan.','Iñche kümelkalen.'],p:'Para hablar de ti, usa la primera persona. «Kümelkalen» es «estoy bien» y «kümelkalelan» es «no estoy bien».',acepta:/^(mari mari( lamgen)? )?(iñche )?(newe )?(kümelkalen|kümelkalelan|kutxankülen)( eymi kay)?$/},
      {q:'¿Iney pigeymi?',res:['Iñche ta Txewa pigen.','Iñche Ayelen pigen.'],p:'Coloca el nombre antes de «pigen». «Pigey» habla de otra persona.',acepta:/^(iñche )?(ta )?[\p{L}]+( [\p{L}]+){0,2} pigen$/u},
      {q:'¿Chew tuwimi?',res:['Tañi tuwün Eltume mapu mew.'],p:'Aquí hablamos de tu origen territorial. Prueba con «Tañi tuwün … mew».',acepta:/^tañi tuwün [\p{L} ]+ mew$/u},
      {q:'¿Chew mületuymi?',res:['Mülen Santiago waria mew.','Iñche mülen waria mew.','Mülen lelfun mew.'],p:'Ahora hablamos de dónde vives. Con «mülen» puedes hablar de ti y con «mew» situar el lugar.',acepta:/^(iñche )?mülen [\p{L} ]+ mew$/u},
      {q:'Pewkayal.',res:['Pewkayal.','Feley, pewkayal. Mañum.'],p:'Prueba despedirte con «Pewkayal».',acepta:/^(feley )?pew(kayal|ayu|kayael|kallael)( lamgen| mañum)?$/}
    ];
    let paso=0;
    function botones(){
      opciones.replaceChildren();
      if($('accion').value!=='hablar') return;
      for(const texto of pasos[paso]?.res||[]){
        const b=nodo('button',texto);
        b.onclick=()=>responder(texto);
        opciones.append(b);
      }
    }
    function preguntar(voz){
      if(paso===pasos.length) burbuja('Terminaste la conversación. Prueba otra vez con otros datos o busca una traducción.','Práctica');
      else burbuja(pasos[paso].q,'Sayen',voz);
      botones();
    }
    function traduccion(t){
      const q=norm(t);
      if(!q) return burbuja('Escribe una palabra o frase para buscarla.','Consulta');
      const claves=new Set();
      const resultados=pares.filter(x=>{
        const igual=[norm(x.mz),norm(x.es)].includes(q);
        if(!igual||claves.has(norm(x.mz))) return false;
        claves.add(norm(x.mz)); return true;
      }).slice(0,3);
      if(!resultados.length){
        const cerca=pares.find(x=>suave(x.mz)===suave(q)||suave(x.es)===suave(q));
        burbuja(cerca?'¿Buscabas «'+cerca.mz+'»? Prueba con esa forma.':'No tengo una traducción revisada de esa expresión. Prueba con una palabra más corta o consúltala con una persona hablante.','Consulta');
        return;
      }
      resultados.forEach((x,i)=>{
        burbuja(x.mz,'Mapuzugun',!i);
        burbuja(x.es,'Español');
      });
      burbuja(aviso,'Recuerda');
    }
    function regla(t){
      const q=norm(t);
      const r=reglas.filter(r=>q && norm(r.regla+' '+r.ambito+' '+r.contenido).includes(q))
        .sort((a,b)=>Number(norm(b.regla).includes(q))-Number(norm(a.regla).includes(q)));
      if(!r.length) return burbuja('No encontré esa regla. Prueba con «plural», «grafía» o «negación».','Reglas del taller');
      r.slice(0,2).forEach(x=>burbuja(x.contenido,x.regla));
    }
    function responder(v){
      const t=v.trim(); if(!t) return;
      parar(); $('info').textContent='';
      burbuja(t,'Tú');
      const traducir=/^(?:traduce|traducir|qué significa|que significa|cómo se dice|como se dice)\s+/i;
      const txt=t.replace(/^[¿¡]/,'');
      if($('accion').value==='traducir'||traducir.test(txt)) return traduccion(txt.replace(traducir,''));
      if($('accion').value==='regla'||/^regla\s/i.test(t)) return regla(t.replace(/^regla\s+/i,''));
      const q=norm(t), p=pasos[paso];
      if(!p) return burbuja('Elige «Volver a empezar» para practicar otra vez.','Práctica');
      if(paso===0 && /^mari mari( lamgen| sayen)?$/.test(q)) return burbuja('¿Chumleymi?','Sayen',true);
      if(q==='chumleymi'||q==='eymi kay') return burbuja('Kümelkalen. ¿Eymi kay?','Sayen',true);
      if(q==='iney pigeymi') return burbuja('Iñche Sayen pigen.','Sayen',true);
      if(q==='pewkayal'&&paso<4){paso=pasos.length;burbuja('Pewkayal.','Sayen',true);botones();return;}
      const patron=p.res.find(x=>suave(x)===suave(q));
      let forma=q.replace(/^inche /,'iñche ').replace(/^tani tuwun /,'tañi tuwün ').replace(/\bmulen\b/,'mülen').replace(/\bkumelkale/g,'kümelkale');
      if(paso===1) forma=forma.replace(/ pigey(mi)?$/, ' pigen');
      if(paso===0) forma=forma.replace(/kümelkaley(mi)?$/, 'kümelkalen');
      if(paso===2) forma=forma.replace(/^tami tuwün /, 'tañi tuwün ');
      if(paso===3) forma=forma.replace(/^müleymi /,'mülen ');
      if(paso===1 && /^(iñche( ta)?|ta) (pigen|pigey|pigeymi)$/.test(forma)){
        return burbuja('Agrega el nombre que elegiste. Por ejemplo, «Iñche Ayelen pigen».','Pista');
      }
      if(!p.acepta.test(q)){
        const sugerida=patron||(p.acepta.test(forma)?forma:null);
        burbuja(sugerida?'¿Quisiste decir «'+sugerida+'»? '+(suave(sugerida)===suave(q)?'En el taller lo escribimos así.':p.p)+' Prueba otra vez.':
          'No pude reconocer esa respuesta. '+p.p+' Puede haber otras formas de decirlo en tu territorio.','Pista');
        if(sugerida) burbuja(sugerida.charAt(0).toUpperCase()+sugerida.slice(1),'Ejemplo',true);
        return;
      }
      let respuesta;
      if(!paso && q.endsWith('eymi kay')) respuesta=q.includes('kümelkalen')?'Iñche ka kümelkalen.':'Iñche kümelkalen.';
      if(paso===1) respuesta='Iñche Sayen pigen.';
      if(respuesta) burbuja(respuesta,'Sayen',true);
      paso++; preguntar(!respuesta);
      if(respuesta && ahora && $('voz').checked){
        const pregunta=hilo.lastElementChild.querySelector('button');
        if(pregunta) sonido.onended=()=>{parar();pregunta.click();};
      }
    }
    $('enviar').onsubmit=e=>{e.preventDefault();const t=mensaje.value; mensaje.value=''; responder(t);};
    $('accion').onchange=()=>{
      mensaje.placeholder={hablar:'Escribe tu respuesta',traducir:'Por ejemplo, ruka o casa',regla:'Por ejemplo, plural'}[$('accion').value];
      parar(); botones(); mensaje.focus();
    };
    const pieVoz=document.getElementById('pie-voz');
    if(pieVoz) pieVoz.hidden=true;
    $('voz').onchange=()=>{if(!$('voz').checked) parar();};
    $('reiniciar').onclick=()=>{parar();hilo.replaceChildren();mensaje.value='';paso=0;$('accion').value='hablar';$('accion').onchange();preguntar(true);};
    $('voz').checked=pieVoz?.querySelector('button')?.getAttribute('aria-pressed')!=='false';
    $('enviarBtn').disabled=false;
    $('info').textContent='';
    preguntar(false);
  }
  Promise.all([lee('audios/frases'),lee('audios/escucha')]).then(([banco,escucha])=>{
    const porArchivo=new Map(escucha.temas.flatMap(t=>t.items.map(x=>[x.a,x.es])));
    const unicas=new Map();
    for(const f of banco.frases){
      const tema=({'Guía 1':'Saludos y primeras conversaciones','Frases de las guías 2 a 4':'Presentación, vínculos y visitas','Palabras de la app':'Palabras del taller'})[f.grupo]||f.grupo;
      if(!unicas.has(f.archivo)) unicas.set(f.archivo,{...f,es:porArchivo.get(f.archivo),tema});
    }
    const items=[...unicas.values()];
    return $('hilo')?chat(items):biblioteca(items);
  }).catch(()=>{$('info').textContent='No se pudieron cargar los materiales. Revisa tu conexión y vuelve a abrir la página.';});
})();

