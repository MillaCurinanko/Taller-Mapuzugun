/* Mismo cuaderno para la web y la edición descargable. No guarda la respuesta escrita. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const escape = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const local = window.CUADERNO_LOCAL;
  const fotos = { Sayen:'sayen', Txewa:'txewa', Kuche:'kuche', 'Fücha':'fucha' };
  let actividades;
  const unidades = ["", "Chalin", "Iney am ta iñche", "Tañi pu che", "Witxan"];
  let sesiones, s, audio, espera, avance = null, generacion = 0;
  function parar(mensaje = '') {
    ++generacion;
    const b=$('ficha')?.querySelector('[data-ejemplo][aria-pressed="true"]');
    if (b) { b.setAttribute('aria-pressed','false'); b.textContent='Escuchar'; }
    if ($('aviso-ejemplo')) $('aviso-ejemplo').textContent='';
    clearTimeout(espera);
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    avance = null;
    document.querySelectorAll('.cu-lineas .actual').forEach(li => li.classList.remove('actual'));
    if ($('serie')) {
      $('serie').textContent = $('papel').value?'Ensayar mi papel':s.escena.some(x=>x.a)?'Escuchar diálogo':'Leer por turnos';
      $('continuar').hidden = true;
      $('estado').textContent = mensaje;
    }
  }
  function turno(i, serie, id) {
    if (id !== generacion) return;
    if (i >= s.escena.length) return parar('Terminaste la escena. Prueba con otro personaje o revisa las preguntas.');
    document.querySelectorAll('.cu-lineas .actual').forEach(li => li.classList.remove('actual'));
    const li = $('linea-'+i), t = s.escena[i], propio = serie && t.quien === $('papel').value;
    li.classList.add('actual');
    if (serie) $('serie').textContent = 'Detener';
    const pausa = mensaje => {
      if (id !== generacion) return;
      $('estado').textContent = mensaje;
      if (serie) {
        avance = i + 1;
        $('continuar').hidden = false;
        $('continuar').textContent = avance === s.escena.length ? 'Terminar' : 'Continuar';
      } else parar(mensaje);
    };
    if (propio) return pausa('Tu turno, ' + t.quien + '. Responde en voz alta y avanza cuando quieras.');
    if (!t.a) return pausa('Lee la frase de ' + t.quien + ' en voz alta.');
    $('estado').textContent = t.quien + ' · Turno ' + (i+1) + ' de ' + s.escena.length;
    const clip = audio = new Audio(local ? local.audios[t.a] : 'audios/' + t.a);
    clip.onended = () => {
      if (id !== generacion || audio !== clip) return;
      if (!serie) return parar();
      espera = setTimeout(() => turno(i + 1, true, id), 450);
    };
    const fallo = () => {
      if (audio === clip && generacion === id) pausa('No se pudo reproducir el audio. Puedes leer la frase o volver a intentarlo.');
    };
    clip.onerror = fallo;
    clip.play().catch(fallo);
  }
  function dibujar() {
    parar();
    const rol = $('papel').value;
    $('lineas').innerHTML = s.escena.map((t,i) => {
      const propio = rol === t.quien;
      const cara = local ? local.fotos[t.quien] : 'img/guia/'+fotos[t.quien]+'.jpg';
      const plantilla = '<b lang="arn">'+escape(t.mz)+'</b><span class="sentido" '+($('es').checked?'':'hidden')+'>'+escape(t.es)+'</span>';
      return '<li id="linea-'+i+'" class="'+(propio ? 'mi-turno':'')+'"><img alt="" width="54" height="54" src="'+cara+'"><div><small>'+escape(t.quien)+'</small>'+
        (propio ? '<span class="respuesta">Tu turno</span><div class="modelo" hidden>'+plantilla+'</div>' : plantilla)+'</div>'+
        (propio ? '<button data-ayuda="'+i+'" aria-expanded="false">Ver ejemplo</button>' :
        t.a ? '<button data-oir="'+i+'" aria-label="Escuchar turno '+(i+1)+' de '+escape(t.quien)+'">Escuchar</button>' : '<i>Solo lectura</i>')+'</li>';
    }).join('');
    $('estado').textContent = rol ? 'La escena se detendrá cuando te toque hablar.' : s.escena.some(x=>x.a)?'Puedes volver a escuchar cada turno.':'Avanza cuando termines de leer cada frase.';
  }
  function ejemplos(filas) {
    return '<ul class="cu-ejemplos">'+filas.map(x=>{
      const oir=x.a && (!local || local.audios[x.a]);
      return `<li><div><strong lang="arn">${escape(x.mz)}</strong><span>${escape(x.es)}</span></div>
        ${oir?`<button type="button" data-ejemplo="${escape(x.a)}" aria-label="Escuchar ${escape(x.mz)}" aria-pressed="false">Escuchar</button>`:''}</li>`;
    }).join('')+'</ul>';
  }
  function introduccion() {
    if (!s.antes) return '';
    return `<div class="cu-base"><h3>Antes de conversar · ¿Quién habla?</h3>
      <p>${escape(s.antes[0])}</p>
      <table><caption>Pronombres personales</caption>
        <thead><tr><th>Persona</th><th>Singular</th><th>Dual</th><th>Plural</th></tr></thead>
        <tbody>${s.pronombres.map(([p,...formas])=>`<tr><th scope="row">${escape(p)}</th>${formas.map(x=>`<td lang="arn">${escape(x)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table><h3>Del infinitivo al indicativo</h3>
      <p>${escape(s.antes[1])}</p><p>${escape(s.antes[2])}</p>
      ${ejemplos(s.verbos)}<p>${escape(s.antes[3])}</p></div>`;
  }
  function modelo(m) {
    if (!m) return '';
    const cara=local?local.fotos[m.quien]:'img/guia/'+fotos[m.quien]+'.jpg';
    return `<div class="cu-modelo"><img src="${cara}" width="56" height="56" alt=""><div>
      <b>${escape(m.quien)}</b><strong lang="arn">${escape(m.mz)}</strong>${escape(m.es)}</div></div>`;
  }
  function leccion() {
    if (!s.ejemplos) return '<p>'+escape(s.pista)+'</p>';
    return `<h3>${escape(s.concepto)}</h3><p>${escape(s.pista)}</p>
      ${ejemplos(s.escena.some(t=>t.a)?s.ejemplos:s.ejemplos.slice(1))}<p>${escape(s.observa)}</p>${modelo(s.modelo)}
      ${s.serie?'<h3>Los números del 1 al 10</h3><ol class="cu-numeros" lang="arn">'+s.serie.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ol>':''}`;
  }
  function escucharEjemplo(e) {
    const b=e.target.closest('button[data-ejemplo]');
    if(!b) return;
    const activo=b.getAttribute('aria-pressed')==='true';
    parar();
    if(activo) return;
    const src=b.dataset.ejemplo;
    const clip=audio=new Audio(local?local.audios[src]:'audios/'+src);
    b.setAttribute('aria-pressed','true');
    b.textContent='Detener';
    const fin=fallo=>{
      if(audio!==clip) return;
      parar();
      if(fallo) $('aviso-ejemplo').textContent='No se pudo reproducir el ejemplo. Puedes leerlo y volver a intentarlo.';
    };
    clip.onended=()=>fin(false);
    clip.onerror=()=>fin(true);
    clip.play().catch(()=>fin(true));
  }
  function practica(){
    const preguntas=actividades[s.n-1];
    const pane=$('preguntas');
    pane.innerHTML=preguntas.map(([texto,...op],i)=>{
      const indices=[0,1,2];
      for(let j=2;j>0;j--){
        const k=Math.floor(Math.random()*(j+1));
        [indices[j],indices[k]]=[indices[k],indices[j]];
      }
      return `<fieldset><legend>${i+1}. ${escape(texto)}</legend>${indices.map(j=>
        `<label><input type="radio" name="q${i}" value="${j}"> <span>${escape(op[j])}</span></label>`).join('')}<p class="pista"></p></fieldset>`;
    }).join('')+'<button class="principal">Revisar respuestas</button><p id="resultado" role="status"></p>';
    pane.oninput=e=>{
      e.target.closest('fieldset').querySelector('.pista').textContent='';
      $('resultado').textContent='';
    };
    pane.onsubmit=e=>{
      e.preventDefault();
      let aciertos=0;
      pane.querySelectorAll('fieldset').forEach((f,i)=>{
        const elegido=f.querySelector(':checked'), bien=elegido?.value==='0';
        if(bien) aciertos++;
        const nota=f.querySelector('.pista');
        const detalle=s.comentarios?.[i];
        nota.textContent=!elegido?'Elige una alternativa para revisar esta pregunta.':
          (bien?'¡Kümey! ':'Aquí corresponde «'+preguntas[i][1]+'». ')+
          (detalle || (bien?'Prueba decirlo en voz alta.':'Revisa los ejemplos y vuelve a intentarlo.'));
        nota.classList.toggle('bien',bien);
      });
      $('resultado').textContent=aciertos+' de '+preguntas.length+' respuestas correctas. '+(aciertos===preguntas.length?
        'Ahora prueba decir tu parte sin leerla. Cuando puedas, compártela con otra persona.':'Revisa las pistas de cada pregunta y vuelve a intentarlo.');
    };
  }
  function mostrar() {
    parar();
    const n = Number(location.hash.match(/^#sesion-(\d+)$/)?.[1]);
    s = sesiones.find(x => x.n === n) || sesiones[0];
    $('sesiones').value = s.n;
    const roles = [...new Set(s.escena.map(t=>t.quien))];
    const soloLectura=!s.escena.some(t=>t.a);
    const contexto=s.n===2?'Sayen saluda a Kuche, una mujer mayor. Kuche le responde a Sayen.':
      soloLectura?'Escucha la pregunta y lee cómo se presentan Sayen y Txewa.':
      s.escena[0].quien+' inicia la conversación con '+roles.slice(1).join(' y ')+'.';
    const titulo='Unidad '+s.g+' · '+unidades[s.g];
    document.title=s.t+' · Cuaderno interactivo';
    $('ficha').innerHTML=`<p class="cu-nivel">${titulo} · Sesión ${s.n}</p>
      <h2 tabindex="-1" id="objetivo">${escape(s.t)}</h2>
      <p>${escape(s.meta)}</p>
      ${introduccion()}
      <h3>La conversación</h3><p>${escape(contexto)}</p>
      ${soloLectura?ejemplos(s.ejemplos?.slice(0,1) || []):''}
      <div class="cu-controles"><label for="papel">Mi papel</label><select id="papel"><option value="">${soloLectura?'Leer ambos papeles':'Solo escuchar'}</option>
      ${roles.map(x=>'<option>'+escape(x)+'</option>').join('')}</select>
      <label><input id="es" type="checkbox"> Ver español</label></div>
      <div class="cu-controles"><button class="principal" id="serie">Comenzar</button><button id="continuar" hidden>Continuar</button></div>
      <p role="status" id="estado"></p><ol id="lineas" class="cu-lineas"></ol>
      <details id="explica" open><summary>Ocultar explicación y ejemplos</summary>${leccion()}</details>
      <p id="aviso-ejemplo" role="status"></p>
      <h2>Elige una respuesta por pregunta</h2><form id="preguntas"></form>`;
    $('ficha').onclick=escucharEjemplo;
    $('explica').ontoggle=()=>{ $('explica').querySelector('summary').textContent=$('explica').open?'Ocultar explicación y ejemplos':'Ver explicación y ejemplos'; };
    practica();
    $('papel').onchange = dibujar;
    $('es').onchange = () => document.querySelectorAll('.cu-lineas .sentido').forEach(t=>t.hidden=!$('es').checked);
    $('lineas').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-oir')) { parar(); turno(Number(b.dataset.oir),false,generacion); }
      else {
        const texto = b.closest('li').querySelector('.modelo');
        texto.hidden = !texto.hidden;
        b.textContent = texto.hidden ? 'Ver ejemplo' : 'Ocultar ejemplo';
        b.setAttribute('aria-expanded',String(!texto.hidden));
      }
    };
    $('serie').onclick = () => {
      const esta = $('serie').textContent === 'Detener';
      parar();
      if (!esta) turno(0,true,generacion);
    };
    $('continuar').onclick = () => {
      if (avance === null) return;
      const siguiente = avance;
      parar();
      turno(siguiente,true,generacion);
    };
    $('ant').hidden=s.n===1;
    $('ant').href='#sesion-'+(s.n-1);
    $('ant').textContent=s.n===1?'Anterior':'‹ Sesión '+(s.n-1);
    const sig=sesiones[s.n];
    $('sig').hidden=false;
    $('sig').href=sig?'#sesion-'+sig.n:'estudio.html';
    $('sig').textContent=sig?'Continuar a la '+(sig.g!==s.g?'unidad '+sig.g+' · ':'')+'sesión '+sig.n+' ›':'Terminar y volver a Estudio';
    $('guia').textContent='‹ '+titulo;
    $('volver').hidden=$('guia').hidden=!!local;
    $('volver').href=$('guia').href='b1-guia-'+s.g+'.html#t-ruta';
    dibujar();
  }
  async function inicio() {
    sesiones = local ? local.sesiones : (await (await fetch('datos/basico1.json')).json()).guias.flatMap(g=>g.taller);
    actividades=local?.actividades || await (await fetch('datos/actividades.json')).json();
    $('sesiones').innerHTML=unidades.slice(1).map((t,i)=>`<optgroup label="Unidad ${i+1} · ${t}">`+
      sesiones.filter(x=>x.g===i+1).map(x=>'<option value="'+x.n+'">Sesión '+x.n+' · '+escape(x.t)+'</option>').join('')+'</optgroup>').join('');
    $('sesiones').disabled = false;
    $('sesiones').onchange = () => { location.hash = 'sesion-'+$('sesiones').value; };
    mostrar();
    window.addEventListener('hashchange',()=> { mostrar(); window.scrollTo({top:0,behavior:'instant'}); $('objetivo').focus({preventScroll:true}); });
    window.addEventListener('pagehide',()=>parar());
  }
  inicio().catch(()=>{ $('ficha').textContent='No se pudo cargar el cuaderno. Revisa la conexión y vuelve a abrirlo.'; });
})();
