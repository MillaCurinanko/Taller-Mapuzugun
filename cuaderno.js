/* Mismo cuaderno para la web y la edición descargable. No guarda la respuesta escrita. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const escape = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const local = window.CUADERNO_LOCAL;
  const fotos = { Sayen:'sayen', Txewa:'txewa', Kuche:'kuche', 'Fücha':'fucha' };
  const memoria = new Map();
  let sesiones, s, audio, espera, avance = null, generacion = 0;
  function parar(mensaje = '') {
    ++generacion;
    clearTimeout(espera);
    if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
    avance = null;
    document.querySelectorAll('.cu-lineas .actual').forEach(li => li.classList.remove('actual'));
    if ($('serie')) {
      $('serie').textContent = 'Ensayar la escena';
      $('continuar').hidden = true;
      $('estado').textContent = mensaje;
    }
  }
  function turno(i, serie, id) {
    if (id !== generacion) return;
    if (i >= s.escena.length) return parar('Fin de la escena. Ahora pueden cambiar de papel.');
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
    if (!t.a) return pausa('Lee la frase de ' + t.quien + ' en voz alta. Esta toma está pendiente.');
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
    $('estado').textContent = rol ? 'La escena se detendrá cuando te toque hablar.' : 'Escucha el modelo o elige a quién interpretar.';
  }
  function mostrar() {
    if (s) memoria.set(s.n, $('texto').value);
    parar();
    const n = Number(location.hash.match(/^#sesion-(\d+)$/)?.[1]);
    s = sesiones.find(x => x.n === n) || sesiones[0];
    $('sesiones').value = s.n;
    const roles = [...new Set(s.escena.map(t=>t.quien))];
    $('ficha').innerHTML = '<h1 tabindex="-1" id="objetivo">'+escape(s.t)+'</h1><p>'+escape(s.meta)+'</p>'+
      '<div class="cu-controles"><label for="papel">Mi papel</label><select id="papel"><option value="">Solo escuchar</option>'+
      roles.map(x => '<option>'+escape(x)+'</option>').join('')+'</select>'+
      '<label><input id="es" type="checkbox"> Ver español</label></div>'+
      '<div class="cu-controles"><button class="principal" id="serie">Ensayar la escena</button><button id="continuar" hidden>Continuar</button></div>'+
      '<p role="status" id="estado"></p><ol id="lineas" class="cu-lineas"></ol>'+
      '<details><summary>Fíjate en el ejemplo</summary><p>'+escape(s.pista)+'</p></details>'+
      '<h2>Escribe</h2><p class="instruccion" id="pregunta">'+escape(s.ejercicio)+'</p>'+
      '<textarea id="texto" rows="3" aria-labelledby="pregunta" spellcheck="false" placeholder="Escribe aquí o en tu cuaderno"></textarea>'+
      '<p class="cu-pie">El texto se borra al cerrar o recargar la página.</p>'+
      '<details><summary>Comparar mi respuesta</summary><p class="instruccion">'+escape(s.clave)+'</p></details>'+
      '<h2>En dupla o en voz alta</h2><p>'+escape(s.dupla)+'</p>'+
      '<fieldset><legend>'+escape(s.logro)+'</legend><div class="cu-eval">'+
      ['Necesito el modelo','Con alguna pista','Sin leer'].map((x,i)=>'<label><input type="radio" name="nivel" value="'+i+'"> '+x+'</label>').join('')+
      '</div><p class="cu-pie" id="guardado" role="status"></p></fieldset>';
    $('texto').value = memoria.get(s.n) || '';
    const clave = 'km-cuaderno-1-'+s.n;
    document.querySelectorAll('[name=nivel]').forEach(b=>{
      try { b.checked = localStorage.getItem(clave) === b.value; } catch {}
      b.onchange = () => {
        try { localStorage.setItem(clave,b.value); $('guardado').textContent='Autoevaluación guardada en este navegador.'; }
        catch { $('guardado').textContent='El navegador no permite guardar tu selección.'; }
      };
    });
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
    $('ant').hidden = s.n === 1;
    $('sig').hidden = s.n === sesiones.length;
    $('ant').href = '#sesion-'+(s.n-1);
    $('sig').href = '#sesion-'+(s.n+1);
    $('guia').hidden = !!local;
    $('guia').textContent = 'Guía '+s.g;
    $('guia').href = 'b1-guia-'+s.g+'.html#t-ruta';
    dibujar();
  }
  async function inicio() {
    sesiones = local ? local.sesiones : (await (await fetch('datos/basico1.json')).json()).guias.flatMap(g=>g.taller);
    $('sesiones').innerHTML = sesiones.map(x=>'<option value="'+x.n+'">Sesión '+x.n+' · '+escape(x.t)+'</option>').join('');
    $('sesiones').disabled = false;
    $('sesiones').onchange = () => { location.hash = 'sesion-'+$('sesiones').value; };
    mostrar();
    window.addEventListener('hashchange',()=> { mostrar(); window.scrollTo(0,0); $('objetivo').focus({preventScroll:true}); });
    window.addEventListener('pagehide',()=>parar());
  }
  inicio().catch(()=>{ $('ficha').textContent='No se pudo cargar el cuaderno. Revisa la conexión y vuelve a abrirlo.'; });
})();
