/* Kimeltun mapuzugun · lógica compartida */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const PERS = ['iñche', 'eymi', 'fey'];
/* Nombres de clase y de color (sin ñ): .p-inche, --inche */
const PID = ['inche', 'eymi', 'fey'];
const pid = p => p.replace('ñ', 'n');
const PERS_ES = ['yo', 'tú', 'él / ella / elle'];

/* ---------- Verbos del taller (Kimeltun 3) ---------- */
const VERBOS = [
  ['zugun', 'hablar', 'zugu', 'n', ['hablé', 'hablaste', 'habló']],
  ['allkütun', 'escuchar', 'allkütu', 'n', ['escuché', 'escuchaste', 'escuchó']],
  ['azümün', 'entender', 'azüm', 'ün', ['entendí', 'entendiste', 'entendió']],
  ['küpan', 'venir', 'küpa', 'n', ['vine', 'viniste', 'vino']],
  ['amun', 'ir', 'amu', 'n', ['fui', 'fuiste', 'fue']],
  ['txipan', 'salir', 'txipa', 'n', ['salí', 'saliste', 'salió']],
  ['mülen', 'estar', 'müle', 'n', ['estoy', 'estás', 'está']],
  ['küzawün', 'trabajar', 'küzaw', 'ün', ['trabajé', 'trabajaste', 'trabajó']],
  ['ülkantun', 'cantar', 'ülkantu', 'n', ['canté', 'cantaste', 'cantó']],
  ['putun', 'tomar, beber', 'putu', 'n', ['tomé', 'tomaste', 'tomó']],
  ['pigen', 'llamarse (me llaman)', 'pige', 'n', ['me llamo', 'te llamas', 'se llama']]
];
/* Módulo 3 (Guía 2): solo los verbos de la presentación */
const VERBOS_M3 = [
  ['pigen', 'llamarse (me llaman)', 'pige', 'n', ['me llamo', 'te llamas', 'se llama']],
  ['nien', 'tener', 'nie', 'n', ['tengo', 'tienes', 'tiene']],
  ['mülen', 'estar, vivir', 'müle', 'n', ['estoy, vivo', 'estás, vives', 'está, vive']],
  ['tuwün', 'venir de', 'tuw', 'ün', ['vengo de', 'vienes de', 'viene de']]
];
/* Azümchefe: tras vocal -ymi / -y; tras consonante -imi / -i */
const sufijo = (v, p) => (v[3] === 'ün' ? ['ün', 'imi', 'i'] : ['n', 'ymi', 'y'])[p];
const forma = (v, p) => v[2] + sufijo(v, p);
const formaHTML = (v, p) => `<span class="raiz">${v[2]}</span><span class="suf p-${PID[p]}">${sufijo(v, p)}</span>`;

/* ---------- Rakin ---------- */
const UNI = ['', 'kiñe', 'epu', 'küla', 'meli', 'kechu', 'kayu', 'reqle', 'pura', 'aylla'];
function rakin(n) {
  n = parseInt(n, 10);
  if (!n || n < 1 || n > 999) return '';
  const c = Math.floor(n / 100), d = Math.floor((n % 100) / 10), u = n % 10, p = [];
  if (c) p.push(c === 1 ? 'pataka' : UNI[c] + ' pataka');
  if (d) p.push(d === 1 ? 'mari' : UNI[d] + ' mari');
  if (u) p.push(UNI[u]);
  return p.join(' ');
}

/* ---------- Normalización de respuestas ---------- */
/* Se aceptan las dos escrituras: inche / iñche, inchiñ / iñchiñ, inchiw / iñchiw */
const norm = s => (s || '').toLowerCase().normalize('NFC').replace(/[¿?¡!.,;:«»"“”()]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/(^|[^a-zñü])inch(?=e|iñ|iw)/g, '$1iñch')
  .replace(/kütxan/g, 'kutxan').replace(/wenüy/g, 'wenhüy');   // se acepta la grafía anterior
const sinU = s => norm(s).replace(/ü/g, 'u').replace(/ñ/g, 'n').replace(/y/g, 'i');
function evaluar(valor, respuestas) {
  const lista = respuestas.split('|').map(norm);
  if (lista.includes(norm(valor))) return 'ok';
  if (lista.map(sinU).includes(sinU(valor))) return 'casi';
  return 'mal';
}

/* ---------- Ejercicios con revisión ---------- */
function initEjercicios() {
  $$('.ej').forEach(ej => {
    const fb = $('.fb', ej);
    const acc = $('.acciones', ej);
    if (acc && $('.revisar', ej) && !$('.reintentar', ej)) {
      acc.insertAdjacentHTML('beforeend', '<button class="btn sec reintentar" type="button">Volver a intentar</button>');
      $('.reintentar', ej).addEventListener('click', () => {
        $$('[data-r]', ej).forEach(c => { c.value = ''; c.classList.remove('ok', 'mal', 'casi', 'visto'); });
        $$('.pista', ej).forEach(x => x.remove());
        fb.textContent = ''; fb.className = 'fb';
        $('[data-r]', ej)?.focus();
      });
    }
    $('.revisar', ej)?.addEventListener('click', () => {
      const campos = $$('[data-r]', ej);
      let ok = 0, casi = 0;
      let pistas = 0;
      $$('.pista', ej).forEach(x => x.remove());
      campos.forEach(c => {
        c.classList.remove('ok', 'mal', 'casi');
        const r = evaluar(c.value, c.dataset.r);
        c.classList.add(r);
        if (r === 'ok') ok++; if (r === 'casi') casi++;
        /* Pista que explica el error, junto al campo */
        const linea = c.closest('li, p') || c.parentElement;
        if (r === 'mal' && c.dataset.pista) { linea.insertAdjacentHTML('beforeend', `<span class="pista">Pista: ${c.dataset.pista}</span>`); pistas++; }
        if (r === 'casi') { linea.insertAdjacentHTML('beforeend', `<span class="pista">Casi: revisa la ü, la ñ o la y.${c.dataset.pista ? ' ' + c.dataset.pista : ''}</span>`); }
      });
      let t = `${ok} de ${campos.length} correctas.`;
      if (casi) t += ` ${casi} casi: revisa la ü, la ñ o la y.`;
      if (pistas) t += ' Lee las pistas y vuelve a intentar.';
      if (ok === campos.length) t = `¡Kümey! ${campos.length} de ${campos.length}.`;
      fb.textContent = t;
      fb.className = 'fb ' + (ok === campos.length ? 'bien' : 'no');
    });
    $('.ver', ej)?.addEventListener('click', () => {
      $$('[data-r]', ej).forEach(c => {
        if (c.classList.contains('ok')) return;
        const primera = c.dataset.r.split('|')[0];
        if (c.tagName === 'SELECT') c.value = primera; else c.value = primera;
        c.classList.remove('mal', 'casi'); c.classList.add('visto');
      });
      fb.textContent = 'Respuestas a la vista. Léelas en voz alta.'; fb.className = 'fb';
    });
  });

  /* Opción múltiple: data-ok en el botón correcto, data-fb en el grupo */
  $$('.opc').forEach(g => {
    g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const fb = g.nextElementSibling;
      const bien = b.hasAttribute('data-ok');
      b.classList.remove('ok', 'mal'); void b.offsetWidth;
      b.classList.add(bien ? 'ok' : 'mal');
      if (fb && fb.classList.contains('fb')) {
        fb.textContent = bien ? (g.dataset.fb || '¡Kümey!') : 'Welulay. ' + (b.dataset.no || 'Prueba otra opción.');
        fb.className = 'fb ' + (bien ? 'bien' : 'no');
      }
    });
  });
}

/* ---------- Teclado ü / ñ ---------- */
function initTeclado() {
  const t = document.createElement('div');
  t.className = 'teclado'; t.setAttribute('aria-label', 'Letras especiales');
  t.innerHTML = '<button type="button">ü</button><button type="button">ñ</button>';
  document.body.append(t);
  let activo = null;
  document.addEventListener('focusin', e => {
    if (e.target.matches('input[type=text],input:not([type]),textarea')) { activo = e.target; t.classList.add('activo'); }
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!t.contains(document.activeElement) && !document.activeElement?.matches('input,textarea')) t.classList.remove('activo');
  }, 150));
  t.addEventListener('mousedown', e => e.preventDefault());
  t.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !activo) return;
    const i = activo.selectionStart ?? activo.value.length;
    activo.value = activo.value.slice(0, i) + b.textContent + activo.value.slice(activo.selectionEnd ?? i);
    activo.focus(); activo.setSelectionRange(i + 1, i + 1);
    activo.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

/* ---------- Pequeños componentes ---------- */
function initVarios() {
  $$('.carta').forEach(c => c.addEventListener('click', () => c.classList.toggle('girada')));
  $$('[data-alterna]').forEach(b => b.addEventListener('click', () => {
    const d = $(b.dataset.alterna); d.classList.toggle('ver-es');
    b.textContent = d.classList.contains('ver-es') ? 'Ocultar traducción' : 'Mostrar traducción';
  }));
  $$('.imprimir').forEach(b => b.addEventListener('click', () => window.print()));
  window.addEventListener('beforeprint', () => $$('details').forEach(d => d.open = true));
}

/* Selector genérico de botones (aria-pressed) */
function selector(cont, alElegir) {
  cont.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', cont).forEach(x => x.setAttribute('aria-pressed', x === b));
    alElegir(b);
  });
}

/* ---------- Guía 1: saludos ---------- */
function initChalin() {
  const c = $('#chalin-elige'); if (!c) return;
  const out = $('#chalin-salida'), desc = $('#chalin-desc');
  selector(c, b => {
    out.textContent = 'Mari mari ' + b.dataset.s;
    desc.textContent = b.dataset.d;
    out.classList.remove('nuevo'); void out.offsetWidth; out.classList.add('nuevo');
  });
}

/* ---------- Guía 1: formas de estar (-le / -küle, -la) ---------- */
function initEstados() {
  const c = $('#estados'); if (!c) return;
  const tira = $('#estado-tira'), tr = $('#estado-tr'), neg = $('#estado-neg');
  let actual = null;
  function pinta() {
    if (!actual) return;
    const [raiz, est, es, esNo] = actual.dataset.m.split('|');
    const n = neg.checked;
    tira.innerHTML = `<span data-t="raíz">${raiz}</span><span data-t="estado">${est}</span>` +
      (n ? '<span class="neg" data-t="negación">la</span>' : '') + '<span class="pers" data-t="iñche">n</span>';
    tr.innerHTML = `<span class="mz">${raiz}${est}${n ? 'la' : ''}n</span> <span class="es">${n ? esNo : es}</span>`;
  }
  selector(c, b => { actual = b; if (!b.dataset.m.split('|')[3]) neg.checked = false; neg.disabled = !b.dataset.m.split('|')[3]; pinta(); });
  neg.addEventListener('change', pinta);
  $('button', c).click();
}

/* ---------- Guía 2: constructor de presentación ---------- */
function initPresentacion() {
  const f = $('#pres-form'); if (!f) return;
  const el = f.elements, v = id => (el[id].value.trim() || '______');
  /* Mayores: frase de hablantes (EXP-0480, R46). Con chaw o con waria se arma por regla */
  const MAYOR = { n: ['ñuke', 'Mi madre', 'ella'], c: ['chaw', 'Mi padre', 'él'] };
  function pinta() {
    const edad = el.edad.value, r = rakin(edad) || '______';
    const mayores = ['n', 'c'].filter(k => el[k === 'n' ? 'conNuke' : 'conChaw'].checked);
    const partes = [
      ['Mari mari kom pu che.', 'Hola a todas las personas.'],
      [`Iñche ${v('nombre')} pigen.`, `Me llamo ${v('nombre')}.`],
      [`Iñche ${r} txipantu nien.`, `Tengo ${edad || '___'} años.`],
      [`Tañi tuwün ${v('tuwun')} ${el.tipo.value} mew.`, `Mi origen es ${v('tuwun')}.`]
    ];
    mayores.forEach((k, i) => {
      const [mz, es, pro] = MAYOR[k], kupan = el.kupan.checked && i === mayores.length - 1;
      partes.push([`Tañi ${mz} ${v(k + 'Nombre')} pigey, fey tuwi ${v(k + 'Lugar')} ${el[k + 'Tipo'].value} mew${kupan ? ', fey mülerkey tañi küpan' : ''}.`,
        `${es} se llama ${v(k + 'Nombre')}, ${pro} viene de ${v(k + 'Lugar')}${kupan ? ', ahí está mi linaje' : ''}.`]);
    });
    const distinto = norm(el.mulen.value) && norm(el.mulen.value) !== norm(el.tuwun.value);
    partes.push([`${distinto ? 'Welu fachantü' : 'Fachantü'} mülen ${v('mulen')} mew.`, `${distinto ? 'Pero hoy' : 'Hoy'} vivo en ${v('mulen')}.`]);
    partes.push(['Fey müten. Mañum.', 'Eso no más. Gracias.']);
    $('#pres-salida').innerHTML = partes.map(p => `<li><span class="mz">${p[0]}</span><span class="es">${p[1]}</span></li>`).join('');
    $('#pres-rakin').textContent = rakin(edad) ? `${edad} = ${rakin(edad)}` : '';
    $('#pres-aviso').hidden = !mayores.some(k => k === 'c' || el[k + 'Tipo'].value === 'waria');
    $$('.pres-mayor').forEach((fs, i) => fs.classList.toggle('apagado', !el[i ? 'conChaw' : 'conNuke'].checked));
  }
  f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
  $('#pres-copiar').addEventListener('click', e => {
    navigator.clipboard.writeText($$('#pres-salida .mz').map(x => x.textContent).join(' '));
    e.target.textContent = 'Copiado'; setTimeout(() => e.target.textContent = 'Copiar texto', 1500);
  });
}

/* Lista de revisión automática sobre un texto libre */
function initChecklist() {
  $$('[data-check]').forEach(ta => {
    const lista = $(ta.dataset.check);
    const revisa = () => {
      const t = sinU(ta.value);
      $$('li', lista).forEach(li => li.classList.toggle('hecho', li.dataset.k.split('|').some(k => t.includes(sinU(k)))));
    };
    ta.addEventListener('input', revisa);
  });
}

/* ---------- Guía 2: escena iñche / eymi / fey ---------- */
function initEscena() {
  const e = $('#escena'); if (!e) return;
  let habla = 0, oye = 1;
  const pinta = () => {
    $$('.persona', e).forEach((p, i) => {
      const rol = i === habla ? 0 : i === oye ? 1 : 2;
      p.style.setProperty('--c', `var(--${PID[rol]})`);
      p.classList.toggle('habla', i === habla);
      $('.rol', p).innerHTML = `${PERS[rol].toUpperCase()}<small>${['la persona que habla', 'a quien le hablo', 'de quien hablo'][rol]}</small>`;
      $('.burbuja', p)?.remove();
      if (i === habla) p.insertAdjacentHTML('afterbegin', `<span class="burbuja">Iñche mülen tüfa mew</span>`);
    });
    $('#escena-texto').innerHTML = `Habla <b>${'ABC'[habla]}</b> y le habla a <b>${'ABC'[oye]}</b>. ${'ABC'[3 - habla - oye]} no participa: es <span class="chip p-fey">fey</span>.`;
    $$('#escena-habla button').forEach((b, i) => b.setAttribute('aria-pressed', i === habla));
    $$('#escena-oye button').forEach((b, i) => { b.setAttribute('aria-pressed', i === oye); b.disabled = i === habla; });
  };
  $('#escena-habla').addEventListener('click', ev => {
    const i = $$('#escena-habla button').indexOf(ev.target.closest('button')); if (i < 0) return;
    habla = i; if (oye === habla) oye = (habla + 1) % 3; pinta();
  });
  $('#escena-oye').addEventListener('click', ev => {
    const i = $$('#escena-oye button').indexOf(ev.target.closest('button')); if (i < 0 || i === habla) return;
    oye = i; pinta();
  });
  pinta();
}

/* ---------- Banco de verbos (planilla Vocabulario) ---------- */
const BANCO_TXT = `Movimiento:amun=ir;amutun=irse;küpan=venir;küpalün=traer;akun=llegar (aquí);puwün=llegar (allá);tuwün=venir de;konün=entrar;txipan=salir;püran=subir;nagün=bajar;wiñon=volver;rupan=pasar (hacia acá);rumen=pasar (hacia allá);miawün=andar;txekan=caminar;lefün=correr;rügkün=saltar;weyelün=nadar;yen=llevar;yemen=ir a buscar;fülün=acercarse;matukelün=apurarse;ügümün=esperar;tügün=quedarse quieto
Comunicación:zugun=hablar;nütxamün=narrar;nütxamkan=conversar;ramtun=preguntar;llowzugun=responder;mütxümün=llamar;pigen=llamarse;allkütun=escuchar;nüküfün=callarse;mañumün=agradecer;gülamtun=aconsejar;koylatun=mentir;chalintukun=saludar (dejando saludo)
Conocimiento:chillkatun=estudiar;kimün=saber;kimeltun=enseñar;kimuwün=conocerse;rakizuamün=pensar;azümün=entender;tukulpan=recordar;goyman=olvidar;feyentun=creer
Percepción:pen=ver, encontrar;azkintun=mirar;kintun=buscar;pegelün=mostrar;ñamün=perder;petun=encontrar (lo perdido);ellkan=esconder;wefün=aparecer
Afecto:poyen=amar, estimar;zuamün=necesitar;ayen=reír;ayekan=divertirse;güman=llorar;weñagkün=estar triste;illkun=enojarse;yewün=avergonzarse;llikan=tener miedo;kümentun=gustar;kümezuamün=sentirse bien
Estado:mülen=estar;felen=estar así;gen=ser;nien=tener;mogen=vivir
Trabajo:zewman=hacer;küzawün=trabajar;pepikan=preparar;kellun=ayudar;elün=dejar, poner;künun=dejar hecho;werkün=enviar;llitun=comenzar;afün=acabar;wechun=terminar
Intercambio:elun=dar;llowün=recibir;wiñoltun=devolver;gillan=comprar;fenzen=vender;txafkintun=intercambiar;aretun=pedir prestado;arelün=prestar
Ruka:liftun=limpiar;küchan=lavar;lepün=barrer;nülan=abrir;rakümün=cerrar;takun=tapar, cubrir
Descanso:ürkütun=descansar;ürkün=cansarse;umawtun=dormir;kuzun=acostarse;pewman=soñar;txepen=despertar
Comida:putun=beber;güñün=tener hambre;wüywün=tener sed;afümün=cocer;zewmayalün=cocinar;masan=amasar;kofken=hacer pan;kofketun=comer pan;mürketun=comer harina tostada;kagkatun=asar;wazkün=hervir;kotün=tostar;chafün=pelar;katxün=cortar;chaytun=colar
Campo:ketxan=arar;tukun=sembrar, poner;anümün=plantar;püramün=cosechar;witxukon=regar;rügan=cavar;challwan=pescar;mamülltun=hacer leña
Telar y arte:füwün=hilar;güren=tejer;witxalün=tejer en telar;wizün=trabajar la greda;rütxan=trabajar la platería
Salud:kutxantun=enfermarse;txemon=sanarse;chafon=toser;müñetun=bañarse;arofün=sudar
Espiritual:gellipun=rogar;gillatun=hacer rogativa;yamün=respetar;ülkantun=cantar
Vida social:purun=bailar;kültxugtun=tocar kültxug;txawün=reunirse;wewün=ganar;awkantun=jugar;wirarün=gritar`;
const CONSONANTE = /[^aeiouü]/;
const BANCO = BANCO_TXT.split('\n').flatMap(l => {
  const [cat, lista] = l.split(':');
  return lista.split(';').map(x => {
    const [v, es] = x.split('=');
    const cons = v.endsWith('ün') && CONSONANTE.test(v.at(-3));
    const core = VERBOS.find(k => k[0] === v);
    return core || [v, es, cons ? v.slice(0, -2) : v.slice(0, -1), cons ? 'ün' : 'n', null, cat];
  }).map(k => (k[5] = k[5] || cat, k));
});
/* Español: pretérito para acciones, presente para estados */
const ESTADO_MZ = ['mülen', 'felen', 'gen', 'nien', 'mogen', 'kimün', 'zuamün', 'poyen', 'güñün', 'wüywün', 'llikan', 'kümezuamün'];
const ES_FIJO = {
  kümentun: ['me gusta', 'te gusta', 'le gusta'], weñagkün: ['estoy triste', 'estás triste', 'está triste'],
  kimuwün: ['me conocí con alguien', 'te conociste con alguien', 'se conoció con alguien'], kutxantun: ['me enfermé', 'te enfermaste', 'se enfermó']
};
const PRET_IRR = { ir: ['fui', 'fuiste', 'fue'], venir: ['vine', 'viniste', 'vino'], traer: ['traje', 'trajiste', 'trajo'], hacer: ['hice', 'hiciste', 'hizo'],
  dar: ['di', 'diste', 'dio'], ver: ['vi', 'viste', 'vio'], andar: ['anduve', 'anduviste', 'anduvo'], reír: ['reí', 'reíste', 'rio'], creer: ['creí', 'creíste', 'creyó'],
  mentir: [0, 0, 'mintió'], dormir: [0, 0, 'durmió'], divertir: [0, 0, 'divirtió'], hervir: [0, 0, 'hirvió'], pedir: [0, 0, 'pidió'] };
const PRES_IRR = { estar: ['estoy', 'estás', 'está'], ser: ['soy', 'eres', 'es'], tener: ['tengo', 'tienes', 'tiene'], saber: ['sé', 'sabes', 'sabe'], sentir: ['siento', 'sientes', 'siente'] };
function conjugaEs(mz, glosa) {
  if (ES_FIJO[mz]) return ES_FIJO[mz];
  const g = glosa.split(',')[0].trim(), partes = g.split(' ');
  let inf = partes[0]; const resto = partes.slice(1).join(' ');
  const refl = /(ar|er|ir|ír)se$/.test(inf); if (refl) inf = inf.slice(0, -2);
  const raiz = inf.slice(0, -2), term = inf.slice(-2);
  let f;
  if (ESTADO_MZ.includes(mz)) {
    f = PRES_IRR[inf] || (term === 'ar' ? ['o', 'as', 'a'] : ['o', 'es', 'e']).map(x => raiz + x);
  } else {
    const irr = PRET_IRR[inf];
    if (irr && irr[0]) f = irr;
    else {
      if (term === 'ar') {
        const r1 = raiz.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c');
        f = [r1 + 'é', raiz + 'aste', raiz + 'ó'];
      } else f = [raiz + 'í', raiz + 'iste', raiz + 'ió'];
      if (irr) f[2] = irr[2];
    }
  }
  return f.map((x, i) => (refl ? ['me ', 'te ', 'se '][i] : '') + x + (resto ? ' ' + resto : ''));
}
const esPersona = (v, p) => v[4] ? v[4][p] : conjugaEs(v[0], v[1])[p];

function pintaVerbo(v) {
  $('#conj-raiz').innerHTML = `<span class="mz" style="font-size:1.3rem">${v[0]}</span> <span class="es">${v[1]}</span>. Raíz <b class="mz">${v[2]}-</b>` +
    (v[3] === 'ün' ? ': termina en consonante, por eso iñche lleva <b>-ün</b>.' : ': termina en vocal.');
  $('#conj-filas').innerHTML = PERS.map((p, k) =>
    `<div class="conj-fila p-${pid(p)}"><span class="chip">${p}</span><span class="forma">${formaHTML(v, k)}</span><span class="es">${esPersona(v, k)}</span></div>`).join('');
}
function initConjugador() {
  const banco = $('#banco');
  const t = $('#tabla-verbos');
  if (t) t.innerHTML = VERBOS.filter(v => v[0] !== 'pigen').map(v => `<tr><td><b class="mz">${v[0]}</b><br><span class="es">${v[1]}</span></td>` +
    PERS.map((p, k) => `<td><span class="mz">${formaHTML(v, k)}</span><br><span class="es">${v[4][k]}</span></td>`).join('') + '</tr>').join('');
  const t3 = $('#tabla-m3');
  if (t3) t3.innerHTML = VERBOS_M3.map(v => `<tr><td><b class="mz">${v[0]}</b><br><span class="es">${v[1]}</span></td>` +
    [0, 1].map(k => `<td><span class="mz">${formaHTML(v, k)}</span><br><span class="es">${v[4][k]}</span></td>`).join('') + '</tr>').join('');
  if (!banco) return;
  const cats = ['Todos', ...new Set(BANCO.map(v => v[5]))];
  let cat = 'Todos';
  $('#banco-cats').innerHTML = cats.map(c => `<button type="button" aria-pressed="${c === cat}">${c}</button>`).join('');
  const pinta = () => {
    const q = norm($('#banco-busca').value);
    const lista = BANCO.filter(v => (cat === 'Todos' || v[5] === cat) && (!q || norm(v[0]).includes(q) || norm(v[1]).includes(q)));
    banco.innerHTML = lista.map(v => `<button type="button" data-v="${v[0]}">${v[0]}<small>${v[1]}</small></button>`).join('') || '<span class="es">No hay verbos con esa búsqueda.</span>';
    $('#banco-cuenta').textContent = `${lista.length} verbos`;
  };
  selector($('#banco-cats'), b => { cat = b.textContent; pinta(); });
  $('#banco-busca').addEventListener('input', pinta);
  selector(banco, b => pintaVerbo(BANCO.find(v => v[0] === b.dataset.v)));
  pinta(); pintaVerbo(BANCO[0]); banco.querySelector('button').setAttribute('aria-pressed', 'true');
}

/* ---------- Semáforo con todos los verbos ---------- */
function initSemaforo() {
  const s = $('#semaforo'); if (!s) return;
  const lista = s.dataset.verbos === 'm3' ? VERBOS_M3 : BANCO, np = +(s.dataset.personas || 3);
  let actual, puntos = 0, total = 0, racha = 0, espera = false;
  const nueva = () => {
    const v = lista[Math.floor(Math.random() * lista.length)], p = Math.floor(Math.random() * np);
    actual = { v, p }; espera = false;
    $('#sem-palabra').textContent = forma(v, p);
    $('#sem-fb').textContent = '¿Quién hace la acción?'; $('#sem-fb').className = 'fb';
  };
  const responde = k => {
    if (espera) return; espera = true; total++;
    const { v, p } = actual, bien = k === p;
    if (bien) { puntos++; racha++; } else racha = 0;
    $('#sem-palabra').innerHTML = formaHTML(v, p);
    $('#sem-fb').innerHTML = (bien ? '¡Kümey! ' : 'Welulay. ') +
      `<span class="chip p-${PID[p]}">${PERS[p]}</span> ${forma(v, p)} = ${esPersona(v, p)}. Termina en <b>-${sufijo(v, p)}</b>.`;
    $('#sem-fb').className = 'fb ' + (bien ? 'bien' : 'no');
    $('#sem-marcador').textContent = `${puntos} de ${total} · racha: ${racha}`;
    setTimeout(nueva, bien ? 1600 : 3200);
  };
  $$('#semaforo .sem-botones button').forEach((b, k) => b.addEventListener('click', () => responde(k)));
  document.addEventListener('keydown', e => { if (['1', '2', '3'].slice(0, np).includes(e.key) && !e.target.matches('input,textarea,select')) responde(+e.key - 1); });
  nueva();
}


/* ---------- Ejercicios que cambian ("Otras preguntas") ---------- */
const azar = (a, n) => [...a].sort(() => Math.random() - .5).slice(0, n);
const SITUACIONES = [
  ['Le preguntas a tu lamgen cómo está.', 'chumleymi'], ['Le preguntas a tu peñi cómo está.', 'chumleymi'], ['Le preguntas a la kimelfe cómo está.', 'chumleymi'],
  ['Preguntas cómo está tu mamá.', 'chumley'], ['Preguntas cómo está tu papá.', 'chumley'], ['Preguntas cómo está la papay, que no está aquí.', 'chumley'],
  ['Respondes que tú estás bien.', 'kümelkalen'], ['Te preguntan por ti y estás bien.', 'kümelkalen'],
  ['Respondes que ella está bien.', 'kümelkaley'], ['Te preguntan por tu chaw y está bien.', 'kümelkaley']];
const GENERADORES = {
  chum: () => azar(SITUACIONES, 4).map(([t, r]) => `<li>${t} <select data-r="${r}"><option value="">—</option><option>chumleymi</option><option>chumley</option><option>kümelkalen</option><option>kümelkaley</option></select></li>`),
  terminacion: () => azar(BANCO, 8).map((v, i) => { const p = i % 3; return `<li><span class="mz">${['Iñche', 'Eymi', 'Fey'][p]} ${v[2]}</span><input class="corto" data-r="${sufijo(v, p)}" aria-label="terminación"> <span class="es">${esPersona(v, p)}.</span></li>`; }),
  quien: () => azar(BANCO, 8).map(v => { const p = Math.floor(Math.random() * 3); return `<li><span class="mz">${forma(v, p)}</span> <input class="medio" data-r="${PERS[p]}" aria-label="persona"> <span class="es solo-web" hidden>${esPersona(v, p)}</span></li>`; }),
  rakin: () => {
    const a = azar([...Array(98).keys()].map(x => x + 11), 5).map(n => `<li>${n} <input class="largo" data-r="${rakin(n)}"></li>`);
    const b = azar([...Array(89).keys()].map(x => x + 11), 3).map(n => `<li><span class="mz">${rakin(n)}</span> <input class="corto" data-r="${n}"></li>`);
    return [...a, '</ol><h3>¿Qué número es?</h3><ol>', ...b];
  }
};
function initGeneradores() {
  $$('.ej[data-gen]').forEach(ej => {
    const ol = $('ol', ej), tipo = ej.dataset.gen;
    const genera = () => {
      $$('ol ~ h3, ol ~ ol', ej).forEach(x => x.remove());
      ol.outerHTML = '<ol>' + GENERADORES[tipo]().join('') + '</ol>';
      const fb = $('.fb', ej); fb.textContent = ''; fb.className = 'fb';
    };
    ej.dataset.listo || $('.acciones', ej).insertAdjacentHTML('beforeend', '<button class="btn sec otras" type="button">Otras preguntas</button>');
    ej.dataset.listo = 1;
    $('.otras', ej).addEventListener('click', () => { genera(); });
  });
}

/* ---------- Conjuga tú (ejercicio generado) ---------- */
function initConjuga() {
  const ol = $('#conjuga-lista'); if (!ol) return;
  const z = $('#conjuga'), m3 = z.dataset.verbos === 'm3', np = +(z.dataset.personas || 3);
  const genera = () => {
    const usados = (m3 ? [...VERBOS_M3, ...VERBOS_M3] : [...BANCO]).sort(() => Math.random() - .5).slice(0, 6);
    ol.innerHTML = usados.map((v, i) => {
      const p = i % np;
      return `<li><span class="chip p-${PID[p]}">${PERS[p]}</span> + <span class="mz">${v[0]}</span> <span class="es">(${v[1]})</span><br><input class="medio" data-r="${forma(v, p)}" aria-label="${PERS[p]} ${v[0]}"></li>`;
    }).join('');
    $('#conjuga .fb').textContent = '';
  };
  $('#conjuga-otros').addEventListener('click', genera);
  genera();
}

/* ---------- Pigei con posesivo ---------- */
function initPigei() {
  const q = $('#pg-quien'); if (!q) return;
  let forma = null;
  const pinta = () => {
    const [mz, es] = q.value.split('|'), n = $('#pg-nombre').value.trim() || '______';
    $('#pg-pregunta').innerHTML = `¿Iney pige<span class="suf p-fey">y</span> tami ${mz}? <span class="es" style="font-size:1rem;font-weight:400">¿Cómo se llama tu ${es}?</span>`;
    if (forma === null) { $('#pg-salida').innerHTML = '<p class="es">Elige la forma del verbo.</p>'; return; }
    const bien = forma === 2, suf = ['n', 'ymi', 'y'][forma];
    $('#pg-salida').innerHTML = `<p class="frase-grande">Tañi ${mz} ${n} pige<span class="suf p-${PID[forma]}">${suf}</span>.</p>` +
      (bien ? `<p class="fb bien">¡Kümey! Tu ${es} no está en la conversación: es fey, por eso termina en -y. <span class="es">Mi ${es} se llama ${n}.</span></p>`
            : `<p class="fb no">Revisa: ${forma === 0 ? '-n es para iñche (yo).' : '-ymi es para eymi, la persona a quien le hablas.'} Tu ${es} es fey.</p>`);
  };
  q.addEventListener('change', pinta); $('#pg-nombre').addEventListener('input', pinta);
  selector($('#pg-forma'), b => { forma = $$('#pg-forma button').indexOf(b); pinta(); });
  pinta();
}

/* ---------- Guía 1: rakin ---------- */
function initRakin() {
  const g = $('#numeros'); if (!g) return;
  g.innerHTML = UNI.slice(1).concat('mari').map((w, i) => `<div class="numero"><b>${i + 1}</b><span>${w}</span></div>`).join('');
  const r = $('#rk-rango'), n = $('#rk-num');
  const pinta = v => {
    v = Math.max(1, Math.min(999, parseInt(v, 10) || 1));
    const c = Math.floor(v / 100), d = Math.floor((v % 100) / 10), u = v % 10, partes = [], cuenta = [];
    if (c) { partes.push(`<span class="cen" data-t="${c}×100">${c === 1 ? 'pataka' : UNI[c] + ' pataka'}</span>`); cuenta.push(c * 100); }
    if (d) { partes.push(`<span class="dec" data-t="${d}×10">${d === 1 ? 'mari' : UNI[d] + ' mari'}</span>`); cuenta.push(d * 10); }
    if (u) { partes.push(`<span class="uni" data-t="+${u}">${UNI[u]}</span>`); cuenta.push(u); }
    $('#rk-salida').innerHTML = `<div class="morf">${partes.join('')}</div><p class="frase-grande">${v} = ${rakin(v)}</p><p class="es">${cuenta.join(' + ')} = ${v}</p>`;
  };
  r.addEventListener('input', () => { n.value = r.value; pinta(r.value); });
  n.addEventListener('input', () => { if (n.value <= 199) r.value = n.value; pinta(n.value); });
  pinta(37);
}

/* Los símbolos de witxal (lukutuwe, wagülen, rombo, cruz) están en marco.js */

/* ---------- Grafemarios ---------- */
const aUnificado = s => s.replace(/tx/g, 'tr').replace(/z/g, 'd').replace(/g/g, 'ng').replace(/q/g, 'g');
const aRagileo = s => s.replace(/tx/g, 'x').replace(/ü/g, 'v').replace(/ll/g, 'j');
function initGrafemario() {
  const c = $('#grafemas'); if (!c) return;
  const inp = $('#conv-in');
  const pinta = () => {
    const w = inp.value.toLowerCase();
    $('#conv-u').textContent = aUnificado(w) || '—';
    $('#conv-r').textContent = aRagileo(w) || '—';
  };
  inp.addEventListener('input', pinta); pinta();
  selector(c, b => { inp.value = b.dataset.w; pinta(); inp.focus(); });
}

/* ---------- Glosario breve para el chat ---------- */
const GLOSA = {
  'mari mari': 'saludo: diez y diez, las dos manos', mari: 'diez', lamgen: 'hermana o hermano (mujer–mujer, mujer–hombre)',
  peñi: 'hermano (entre hombres)', ñaña: 'mujer cercana', chacha: 'hombre cercano', papay: 'mujer mayor', chachay: 'hombre mayor; trato amistoso hacia un amigo',
  iñche: 'yo', eymi: 'tú', fey: 'él / ella / elle', ka: 'también, y', kay: '¿y…? (suele ir con eymi)',
  chumleymi: 'chum (cómo) + le (estado) + ymi (tú): ¿cómo estás?', chum: 'cómo',
  kümelkalen: 'küme (bueno) + le (estado) + n (yo): estoy bien', kümelkalelan: 'küme + le + la (no) + n: no estoy bien',
  txemolen: 'estoy bien de salud', ürkülen: 'ürkü + le (estado) + n: tengo cansancio', kutxankülen: 'estoy con enfermedad',
  mañumkülen: 'estoy con gratitud', küme: 'bueno', pigen: 'pi (decir) + ge (me) + n: me dicen, me llamo',
  pigeymi: 'te dicen, te llamas (-ymi: tú)', iney: 'quién', chew: 'dónde', mew: 'en (lugar)',
  mülen: 'müle (estar) + n (yo): estoy', müleymi: 'estás (-ymi: tú)', müley: 'está (-y: fey)', fachantü: 'hoy',
  feley: 'de acuerdo, así es', pewkayal: 'hasta luego', mañum: 'gracias', tañi: 'mi', tuwün: 'lugar de origen (mapu mew o waria mew)', küpan: 'linaje; venir',
  mapu: 'tierra, territorio', waria: 'ciudad', welu: 'pero', may: 'sí', txipantu: 'año', txipantü: 'salida del sol', nien: 'tengo',
  pewayu: 'nos vemos (entre dos personas)', chaltu: 'chaltu may: gracias', kuyfi: 'hace tiempo, antes', tüfa: 'esto', azümfin: 'lo entendí', kelluafen: '¿me puedes ayudar?', mañumün: 'agradecer (más formal)'
};
function glosar(texto) {
  const t = norm(texto), out = [];
  if (t.includes('mari mari')) out.push(['mari mari', GLOSA['mari mari'], 'kallfu']);
  t.split(' ').forEach(w => {
    if (!w || (w === 'mari' && t.includes('mari mari'))) return;
    if (GLOSA[w]) out.push([w, GLOSA[w], w === 'iñche' ? 'inche' : w === 'eymi' ? 'eymi' : w === 'fey' ? 'fey' : 'kallfu']);
    else if (w.length > 4 && /[yi]mi$/.test(w)) out.push([w, 'termina en -ymi (o -imi tras consonante): la acción la hace eymi (tú)', 'eymi']);
    else if (w.length > 3 && w.endsWith('n')) out.push([w, '¿termina en -n? podría ser iñche (yo)', 'iñche']);
  });
  return out.filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
}

/* ---------- Guía 1: chalin por mensajes ---------- */
function initChat() {
  const box = $('#wsp-msgs'); if (!box) return;
  const inp = $('#wsp-in'), sug = $('#wsp-sug'), expl = $('#wsp-explica'), gl = $('#wsp-glosa');
  const hora = () => new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  /* Formas de estar de la Guía 1: solo estas cuentan como respuesta a ¿chumleymi? */
  const ESTADOS = ['kümelkalen', 'txemolen', 'ürkülen', 'kutxankülen', 'mañumkülen', 'kümelkalelan', 'txemolelan', 'ürkülelan', 'kutxankülelan'];
  let nombre = '', paso = 0, fallos = 0, ocupado = false;
  /* Rayen responde según lo que dijo quien aprende: «Iñche ka…» (yo también) solo cuando está igual */
  let estado = '', rayen = '';
  const OTROS = ['kümelkalen', 'txemolen', 'ürkülen'];
  const eligeRayen = e => { const o = OTROS.filter(x => x !== e); return Math.random() < 0.5 ? e : o[Math.floor(Math.random() * o.length)]; };
  /* Para comparar sin ü ni ñ: se acepta con un aviso de «casi» */
  const sinU2 = w => w.replace(/ü/g, 'u').replace(/ñ/g, 'n');
  /* Busca en la respuesta una de las formas: exacta, o «casi» (sin ü / ñ). Devuelve { f, casi } o null */
  const busca = (pal, formas) => {
    for (const f of formas) if (pal.includes(f)) return { f, casi: false };
    for (const f of formas) if (pal.some(w => sinU2(w) === sinU2(f))) return { f, casi: true };
    return null;
  };
  const casiNota = r => r && r.casi ? `<p class="fb no">Casi: se escribe <b class="mz">${r.f}</b>. Revisa la ü, la ñ o la y.</p>` : '';
  /* Cada paso: valida(pal, t) devuelve { ok: true, r } o { error, pista }. modelo: la forma correcta tras dos fallos */
  const PASOS = [
    { ella: () => ['Mari mari lamgen!'], tarea: 'Responde el saludo.', sug: ['Mari mari lamgen', 'Mari mari'], modelo: 'Mari mari lamgen',
      valida: (pal, t) => {
        const saluda = /\bmari ?mari\b/.test(t);
        if (!saluda && /pewkayal|pewayu/.test(t)) return { error: 'Eso es una despedida. Rayen te está saludando.', pista: 'Responde con Mari mari.' };
        if (!saluda) return { error: 'Para responder un saludo se dice Mari mari.', pista: 'Escribe Mari mari y, si quieres, lamgen.' };
        if (pal.includes('peñi')) return { error: 'Peñi es solo entre hombres. Rayen es mujer.', pista: 'Dile Mari mari lamgen.' };
        if (pal.some(w => ['papay', 'chachay', 'chacha'].includes(w))) return { error: 'Papay, chacha y chachay no corresponden: Rayen es una lamgen de tu edad.', pista: 'Dile Mari mari lamgen.' };
        return { ok: true };
      },
      exp: () => '<p><b class="mz">Mari mari</b> es el saludo. <b class="mz">Mari</b> es «diez»: nos damos las dos manos.</p><p><b class="mz">Lamgen</b> se usa entre mujeres, o entre mujer y hombre. Entre hombres se dice <b class="mz">peñi</b>.</p>' },
    { ella: () => ['¿Chumleymi?'], tarea: 'Te pregunta cómo estás. Responde con una forma de estar de la guía.', sug: ['Kümelkalen', 'Ürkülen', 'Txemolen'], modelo: 'Kümelkalen',
      valida: pal => {
        const r = busca(pal, ESTADOS);
        if (r) return { ok: true, r };
        const w = pal.find(x => /(le|küle|kule)(la)?(y|ymi|imi)$/.test(x));
        if (w && /ymi$|imi$/.test(w)) return { error: `«${w}» termina en -ymi: es «tú estás». Rayen pregunta por ti.`, pista: 'Para hablar de ti, la forma termina en -n: kümelkalen.' };
        if (w) return { error: `«${w}» termina en -y: habla de otra persona (fey).`, pista: 'Para hablar de ti, la forma termina en -n: kümelkalen.' };
        if (pal.some(x => /^chumle/.test(x))) return { error: 'Esa es la pregunta. Ahora te toca responder.', pista: 'Di cómo estás: kümelkalen, txemolen, ürkülen…' };
        if (pal.some(x => /(len|lan)$/.test(x))) return { error: 'Esa forma de estar no está en la guía.', pista: 'Usa una de estas: kümelkalen, txemolen, ürkülen, kutxankülen o mañumkülen.' };
        return { error: 'Eso no dice cómo estás.', pista: 'Responde con una forma de estar: kümelkalen, txemolen, ürkülen…' };
      },
      exp: (t, v) => { const e = v.r.f; estado = e; rayen = eligeRayen(ESTADOS.slice(0, 3).includes(e) ? e : 'kümelkalen'); return casiNota(v.r) + `<p>Ella preguntó <b class="mz">chum-le-<span class="suf p-eymi">ymi</span></b>: termina en <b>-ymi</b> porque te habla a ti (eymi).</p><p>Tú respondiste <b class="mz">${e}</b>: ${GLOSA[e] || ''}. Termina en <b class="suf p-inche">-n</b> porque hablas de ti (iñche).</p>`; } },
    { ella: () => [], tarea: 'Ahora pregúntale de vuelta: ¿y tú?', sug: ['¿Eymi kay?', '¿Chumleymi?'], modelo: '¿Eymi kay?',
      valida: (pal, t) => {
        if (/\beymi kay\b/.test(t) || pal.includes('chumleymi')) return { ok: true };
        if (/\beymi ka\b/.test(t)) return { error: 'Con eymi se dice kay, no ka.', pista: 'Escribe ¿Eymi kay?' };
        if (/\biñche ka\b/.test(t)) return { error: 'Iñche ka es «yo también». Aquí tienes que preguntar.', pista: 'Pregunta ¿Eymi kay?' };
        if (pal.includes('chumley')) return { error: 'Chumley pregunta por otra persona (fey). Le hablas a Rayen.', pista: 'Escribe ¿Chumleymi? o ¿Eymi kay?' };
        if (/\be[iy]mi ka[iy]\b/.test(t) || pal.includes('chumleimi')) return { ok: true, r: { f: /chumle/.test(t) ? 'chumleymi' : 'eymi kay', casi: true } };
        if (pal.includes('eymi')) return { error: 'Falta kay: «¿y tú?» se dice ¿Eymi kay?', pista: 'Escribe ¿Eymi kay?' };
        return { error: 'Falta la pregunta de vuelta.', pista: 'Escribe ¿Eymi kay? (¿y tú?).' };
      },
      exp: (t, v) => casiNota(v.r) + '<p><b class="mz">¿Eymi kay?</b> = ¿y tú? <b class="mz">Kay</b> es una variación de <b class="mz">ka</b> que suele ir con eymi.</p>' },
    { ella: () => [(rayen === estado ? 'Iñche ka ' : 'Iñche ') + rayen + '.', '¿Iney pigeymi?'], tarea: 'Te pregunta tu nombre. Usa: Iñche ___ pigen.', sug: ['Iñche ___ pigen'], modelo: 'Iñche Antü pigen',
      valida: (pal, t) => {
        if (pal.includes('pigeymi')) return { error: 'Pigeymi es «te llamas» (eymi). Hablas de ti.', pista: 'Escribe Iñche y tu nombre y pigen: Iñche Antü pigen.' };
        if (pal.includes('pigey')) return { error: 'Pigey habla de otra persona (fey).', pista: 'Para tu nombre: Iñche ___ pigen.' };
        if (!pal.includes('pigen')) return { error: 'Para decir tu nombre se usa pigen.', pista: 'Escribe Iñche, tu nombre y pigen: Iñche Antü pigen.' };
        if (pal.filter(w => w !== 'iñche' && w !== 'pigen' && w !== '___').length === 0) return { error: 'Falta tu nombre.', pista: 'Escribe tu nombre antes de pigen: Iñche Antü pigen.' };
        return { ok: true };
      },
      antes: () => rayen === estado
        ? `<p><b class="mz">Iñche ka ${rayen}</b>: yo también. Rayen dice <b class="mz">ka</b> (también) porque está igual que tú: ${GLOSA[rayen] || ''}.</p>`
        : `<p><b class="mz">Iñche ${rayen}</b>: ${GLOSA[rayen] || ''}. Rayen no dice <b class="mz">ka</b> (también) porque no está igual que tú: tú dijiste <b class="mz">${estado}</b>. <b class="mz">Iñche ka…</b> solo va cuando la otra persona está igual.</p>`,
      exp: t => { const m = t.match(/(?:iñche )?(\S+) pigen/); nombre = m && m[1] !== 'iñche' ? m[1][0].toUpperCase() + m[1].slice(1) : ''; return '<p><b class="mz">Pigen</b> = pi (decir) + ge (a mí) + <span class="suf p-inche">n</span> (iñche). Literalmente «me dicen».</p>'; } },
    { ella: () => [`Feley${nombre ? ', ' + nombre : ''}. Iñche Rayen pigen.`, '¿Chew müleymi fachantü?'], tarea: '¿Dónde estás hoy? Usa: Iñche mülen ___ mew.', sug: ['Iñche mülen Santiago mew', 'Mülen ruka mew'], modelo: 'Iñche mülen Santiago mew',
      valida: pal => {
        if (pal.includes('müleymi')) return { error: 'Müleymi es «estás» (eymi). Hablas de ti.', pista: 'Escribe mülen: Iñche mülen Santiago mew.' };
        if (pal.includes('müley')) return { error: 'Müley habla de otra persona (fey).', pista: 'Escribe mülen: Iñche mülen Santiago mew.' };
        const r = busca(pal, ['mülen']);
        if (!r) return { error: 'Para decir dónde estás se usa mülen.', pista: 'Escribe Iñche mülen, el lugar y mew.' };
        if (!pal.includes('mew')) return { error: 'Falta mew, que marca el lugar.', pista: 'Pon mew al final: mülen Santiago mew.' };
        return { ok: true, r };
      },
      exp: (t, v) => casiNota(v.r) + '<p><b class="mz">Mew</b> marca el lugar (en) y se suele decir al final: mülen Santiago mew. <b class="mz">Müle-<span class="suf p-inche">n</span></b>: estoy. Ella preguntó <b class="mz">müle-<span class="suf p-eymi">ymi</span></b>: estás.</p>' },
    { ella: () => ['Iñche mülen Temuko mew. Pewkayal lamgen!'], tarea: 'Despídete.', sug: ['Feley. Pewkayal lamgen', 'Mañum lamgen'], modelo: 'Mañum. Pewkayal lamgen',
      valida: (pal, t) => despide(pal, t),
      exp: () => '<p><b class="mz">Pewkayal</b>: hasta luego. <b class="mz">Feley</b>: de acuerdo, así es. <b class="mz">Mañum</b>: gracias.</p>' }
  ];
  /* Despedida: pewkayal, pewayu, mañum o chaltu may */
  function despide(pal, t) {
    if (/\bpewkayal\b|\bpewayu\b|\bmañum|\bchaltu may\b/.test(t)) return { ok: true };
    const r = busca(pal, ['pewkayal', 'pewayu', 'mañum']);
    if (r) return { ok: true, r };
    if (/\bmari ?mari\b/.test(t)) return { error: 'Mari mari es para saludar, no para despedirse.', pista: 'Despídete con pewkayal o agradece con mañum.' };
    if (pal.includes('feley')) return { error: 'Feley es «de acuerdo». Falta la despedida.', pista: 'Agrega pewkayal: Feley. Pewkayal lamgen.' };
    return { error: 'Eso no es una despedida.', pista: 'Usa mañum (gracias) y pewkayal (hasta luego).' };
  }
  /* Guía 1 · Chalin: la conversación llega solo hasta el saludo, el estado y la despedida.
     La presentación (nombre, dónde vives) es de la Guía 2. */
  if (box.closest('[data-chat="chalin"]')) {
    PASOS.splice(3, 3, {
      ella: () => [(rayen === estado ? 'Iñche ka ' : 'Iñche ') + rayen + '.', 'Feley. Pewkayal lamgen!'], tarea: 'Agradece y despídete.', sug: ['Mañum. Pewkayal lamgen', 'Feley. Pewayu lamgen'], modelo: 'Mañum. Pewkayal lamgen',
      valida: (pal, t) => despide(pal, t),
      antes: PASOS[3].antes,
      exp: (t, v) => casiNota(v.r) + '<p><b class="mz">Mañum</b>: gracias. <b class="mz">Pewkayal</b>: hasta luego. <b class="mz">Pewayu</b>: nos vemos, entre dos personas.</p>'
    });
  }
  const agrega = (html, quien) => { box.insertAdjacentHTML('beforeend', `<div class="msg ${quien}">${html}${quien !== 'sis' ? `<small>${hora()}</small>` : ''}</div>`); box.scrollTop = box.scrollHeight; };
  const escribe = (lineas, fin) => {
    ocupado = true;
    const sig = i => {
      if (i >= lineas.length) { ocupado = false; fin && fin(); return; }
      box.insertAdjacentHTML('beforeend', '<div class="escribiendo"><i></i><i></i><i></i></div>'); box.scrollTop = box.scrollHeight;
      setTimeout(() => { $('.escribiendo', box)?.remove(); agrega(lineas[i], 'ella'); setTimeout(() => sig(i + 1), 350); }, 900);
    };
    sig(0);
  };
  const muestraPaso = () => {
    const p = PASOS[paso];
    sug.innerHTML = p.sug.map(x => `<button type="button">${x}</button>`).join('');
    $('#wsp-tarea').textContent = p.tarea;
  };
  const avanza = () => {
    if (paso >= PASOS.length) {
      escribe(['Kümey! Pewkayal.'], () => { agrega('Terminaste el chalin. Reinícialo y prueba otras respuestas.', 'sis'); sug.innerHTML = ''; $('#wsp-tarea').textContent = '¡Kümey!'; });
      return;
    }
    const p = PASOS[paso];
    if (p.antes) expl.innerHTML = p.antes();
    escribe(p.ella(), muestraPaso);
  };
  /* Sin mayúsculas, signos ni tildes del castellano (se conservan ü y ñ); inche se lee iñche */
  const limpia = x => norm(x).normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
  const envia = () => {
    if (ocupado || paso >= PASOS.length) return;
    const txt = inp.value.trim(), p = PASOS[paso];
    if (!txt) { agrega(`Escribe tu respuesta antes de enviar. Pista: ${p.tarea}`, 'sis'); inp.focus(); return; }
    agrega(txt.replace(/</g, '&lt;'), 'yo'); inp.value = ''; gl.innerHTML = '';
    const t = limpia(txt), pal = t.split(' ').filter(Boolean), v = p.valida(pal, t);
    if (v.ok) { if (v.r && v.r.casi) agrega(`Casi: se escribe <b class="mz">${v.r.f}</b>. Revisa la ü, la ñ o la y.`, 'sis'); fallos = 0; expl.innerHTML = p.exp(t, v); paso++; setTimeout(avanza, 500); return; }
    fallos++;
    if (fallos >= 2) {
      agrega(`${v.error} Se dice así: <b class="mz">${p.modelo}</b>${/[.?!]$/.test(p.modelo) ? '' : '.'} Escríbelo tú.`, 'sis');
      sug.innerHTML = `<button type="button">${p.modelo}</button>`;
    } else agrega(`${v.error} Pista: ${v.pista}`, 'sis');
  };
  $('#wsp-env').addEventListener('click', envia);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') envia(); });
  inp.addEventListener('input', () => {
    gl.innerHTML = glosar(inp.value).map(([w, d, c]) => `<span class="gl" style="--c:var(--${c})"><b>${w}</b>: ${d}</span>`).join('');
  });
  sug.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; inp.value = b.textContent; inp.focus(); inp.dispatchEvent(new Event('input')); });
  $('#wsp-reinicia').addEventListener('click', () => { box.innerHTML = ''; paso = 0; fallos = 0; nombre = ''; estado = ''; rayen = ''; expl.innerHTML = '<p>Aquí aparece la explicación de cada respuesta.</p>'; avanza(); });
  avanza();
}

/* ---------- Guía 1: de español a mapuzugun (estados) ---------- */
const ESTADOS_ES = [
  [/me siento bien|de [aá]nimo/, 'kümezuam', 'küle', 'me siento bien de ánimo', 'Planilla', false],
  [/bien de salud|\bsan[oa]\b|\bsane\b/, 'txemo', 'le', 'bien de salud', 'Guía 1', false],
  [/\bbien\b/, 'kümelka', 'le', 'bien', 'Guía 1', false],
  [/cansad|cansancio/, 'ürkü', 'le', 'con cansancio', 'Guía 1', false],
  [/enferm/, 'kutxan', 'küle', 'con enfermedad', 'Guía 1', false],
  [/agradecid|gratitud/, 'mañum', 'küle', 'con gratitud', 'Guía 1', false],
  [/energ[ií]a|fuerza/, 'newen', 'küle', 'con energía (newen)', 'Planilla', false],
  [/content|feliz|alegr/, 'ayüw', 'küle', 'con alegría', 'Por verificar', true],
  [/trist/, 'weñag', 'küle', 'con tristeza', 'Por verificar', true]
];
function initTraductor() {
  const inp = $('#tr-in'); if (!inp) return;
  const out = $('#tr-salida');
  const traduce = () => {
    const t = norm(inp.value);
    if (!t) { out.innerHTML = ''; return; }
    const e = ESTADOS_ES.find(x => x[0].test(t));
    if (!e) { out.innerHTML = '<p class="fb no">Aún no tengo esa palabra. Prueba con: bien, bien de salud, cansado, enfermo, agradecido, con energía, contento, triste.</p>'; return; }
    const p = /(^| )(tú|tu|vos|estás|estas)( |$)/.test(t) ? 1 : /(^| )(él|el|ella|elle|está)( |$)/.test(t) ? 2 : 0;
    const neg = /\bno\b/.test(t), hoy = /\bhoy\b/.test(t);
    const suf = ['n', 'ymi', 'y'][p], pron = ['Iñche', 'Eymi', 'Fey'][p];
    const palabra = e[1] + e[2] + (neg ? 'la' : '') + suf;
    const verificar = e[5] || p > 0;
    out.innerHTML =
      `<div class="morf">${hoy ? '<span class="tiempo" data-t="hoy">fachantü</span>' : ''}<span data-t="raíz">${e[1]}</span><span data-t="estado">${e[2]}</span>` +
      (neg ? '<span class="neg" data-t="negación">la</span>' : '') + `<span class="pers p-${PID[p]}" data-t="${PERS[p]}">${suf}</span></div>` +
      `<p class="tr-frase">${hoy ? 'Fachantü ' + pron.toLowerCase() : pron} ${palabra}.</p>` +
      `<p class="es">${['Yo', 'Tú', 'Él / ella / elle'][p]} ${neg ? 'no ' : ''}${['estoy', 'estás', 'está'][p]} ${e[3]}${hoy ? ', hoy' : ''}.</p>` +
      `<span class="fuente${verificar ? ' verif' : ''}">${verificar ? (e[5] ? 'Palabra por verificar con hablante' : 'Forma derivada: verificar con hablante') : 'Fuente: ' + e[4]}</span>`;
  };
  inp.addEventListener('input', traduce);
  $$('#tr-ej button').forEach(b => b.addEventListener('click', () => { inp.value = b.textContent; traduce(); }));
}

/* =================== GUÍA 3: TAÑI, TAMI, ÑI =================== */
const POS = [['tañi', 'mi', 'mis'], ['tami', 'tu', 'tus'], ['ñi', 'su', 'sus']];
const COSAS = [['ruka', 'casa', 'casas', 'f'], ['txewa', 'perro', 'perros', 'm'], ['ñarki', 'gato', 'gatos', 'm'], ['ñuke', 'madre', 'madres', 'f'],
  ['chaw', 'padre', 'padres', 'm'], ['lamgen', 'hermana o hermano', 'hermanas o hermanos', 'm'], ['wenhüy', 'amiga o amigo', 'amigas o amigos', 'm'],
  ['üy', 'nombre', 'nombres', 'm'], ['reñma', 'familia', 'familias', 'f'], ['logko', 'cabeza', 'cabezas', 'f'], ['namun', 'pie', 'pies', 'm']];
function initPosesivos() {
  const per = $('#pos-persona'); if (!per) return;
  let p = 0, c = 0;
  $('#pos-cosa').innerHTML = COSAS.map((x, i) => `<button type="button" aria-pressed="${i === 0}">${x[0]}</button>`).join('');
  const pinta = () => {
    const x = COSAS[c];
    $('#pos-salida').innerHTML = `<p class="frase-pos"><span class="pos p-${PID[p]}">${POS[p][0]}</span> ${x[0]}</p>` +
      `<p class="es" style="font-size:1.3rem">${POS[p][1]} ${x[1]}</p>` +
      (p === 2 ? `<p class="nota" style="margin-top:.6rem">También se dice <b class="mz">fey tañi ${x[0]}</b>. El <b>ta</b> es optativo: tañi o ñi, tami o mi.</p>` : '');
  };
  selector(per, b => { p = $$('button', per).indexOf(b); pinta(); });
  selector($('#pos-cosa'), b => { c = $$('#pos-cosa button').indexOf(b); pinta(); });
  pinta();
}
/* Guía 3: la familia para pu, ke y los adjetivos */
const FAMILIA = [['ñuke', 'madre', 'madres', 'f'], ['chaw', 'padre', 'padres', 'm'], ['lamgen', 'hermana', 'hermanas', 'f'], ['peñi', 'hermano', 'hermanos', 'm'],
  ['püñeñ', 'hija o hijo', 'hijas o hijos', 'm'], ['chuchu', 'abuela', 'abuelas', 'f'], ['lhaku', 'abuelo', 'abuelos', 'm'], ['wenhüy', 'amiga o amigo', 'amigas o amigos', 'm'], ['che', 'persona', 'personas', 'f']];
const ADJ = { küme: ['bueno', 'buena'], weza: ['malo', 'mala'], fücha: ['viejo', 'vieja'], pichi: ['pequeño', 'pequeña'] };
function initPuKe() {
  const per = $('#pk-persona'); if (!per) return;
  const lista = $('#pk-cosa').dataset.lista === 'familia' ? FAMILIA : COSAS.slice(0, 7);
  let p = 0;
  const pinta = () => {
    const x = lista[+$('#pk-cosa').value], pl = $('#pk-pu').checked;
    const adj = $('#pk-adj') ? $('#pk-adj').value : ($('#pk-kume').checked ? 'küme' : '');
    const partes = [`<span class="pers p-${PID[p]}" data-t="${PERS[p]}">${POS[p][0]}</span>`];
    if (pl && !adj) partes.push('<span class="neg" data-t="plural">pu</span>');
    if (adj) partes.push(`<span data-t="${ADJ[adj][0]}">${adj}</span>`);
    if (pl && adj) partes.push('<span class="neg" data-t="plural">ke</span>');
    partes.push(`<span data-t="${x[1]}">${x[0]}</span>`);
    const frase = [POS[p][0], pl && !adj ? 'pu' : '', adj, pl && adj ? 'ke' : '', x[0]].filter(Boolean).join(' ');
    const es = adj ? ADJ[adj][x[3] === 'f' ? 1 : 0] + (pl ? 's' : '') : '';
    $('#pk-salida').innerHTML = `<div class="morf" style="margin-top:1rem">${partes.join('')}</div><p class="frase-pos">${frase}</p>` +
      `<p class="es" style="font-size:1.3rem">${pl ? POS[p][2] : POS[p][1]} ${pl ? x[2] : x[1]}${es ? ' ' + es : ''}</p>` +
      `<p>${pl ? (adj ? '<b class="mz">ke</b> marca varios y va entre el adjetivo y la palabra.' : '<b class="mz">pu</b> marca varios y va antes de la palabra.') : adj ? 'El adjetivo va antes de la palabra.' : 'Una sola persona: no va pu ni ke.'}</p>`;
  };
  $('#pk-cosa').innerHTML = lista.map((x, i) => `<option value="${i}">${x[0]} (${x[1]})</option>`).join('');
  selector(per, b => { p = $$('button', per).indexOf(b); pinta(); });
  ['#pk-cosa', '#pk-pu', '#pk-kume', '#pk-adj'].forEach(q => $(q)?.addEventListener('change', pinta));
  pinta();
}

/* ---------- Guía 3: árbol familiar (● tañi, ■ tami, ▲ ñi) ---------- */
function initArbol() {
  const caja = $('#arbol'); if (!caja) return;
  let quien = 'zomo', de = 0;
  /* x, y, palabra según quien habla [mujer, hombre], español */
  const NODOS = [
    [55, 30, ['chezki', 'chezki'], 'abuelo por parte de madre'], [135, 30, ['chuchu', 'chuchu'], 'abuela por parte de madre'],
    [225, 30, ['lhaku', 'lhaku'], 'abuelo por parte de padre'], [305, 30, ['kuku', 'kuku'], 'abuela por parte de padre'],
    [95, 115, ['ñuke', 'ñuke'], 'madre'], [265, 115, ['chaw', 'chaw'], 'padre'],
    [60, 200, ['lamgen', 'peñi'], 'hermano'], [300, 200, ['lamgen', 'lamgen'], 'hermana'],
    [120, 285, ['püñeñ', 'fotüm'], 'hijo'], [240, 285, ['püñeñ', 'ñawe'], 'hija']
  ];
  const EGO = [180, 200];
  const FIGS = [
    (x, y) => `<circle cx="${x}" cy="${y}" r="17"/>`,
    (x, y) => `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="3"/>`,
    (x, y) => `<path d="M${x} ${y - 19}L${x + 18} ${y + 13}H${x - 18}Z"/>`
  ];
  const lin = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2}"/>`;
  const pinta = () => {
    const k = quien === 'zomo' ? 0 : 1, pos = POS[de][0], ego = PERS[de];
    caja.innerHTML = `<svg viewBox="0 0 360 330" role="img" aria-label="Árbol familiar: ${['tu familia vista desde iñche', 'la familia de eymi', 'la familia de fey'][de]}">` +
      `<g class="arbol-lineas">${lin(55, 46, 95, 98)}${lin(135, 46, 95, 98)}${lin(225, 46, 265, 98)}${lin(305, 46, 265, 98)}` +
      `${lin(95, 132, 180, 181)}${lin(265, 132, 180, 181)}${lin(95, 132, 60, 183)}${lin(265, 132, 300, 183)}${lin(180, 246, 120, 268)}${lin(180, 246, 240, 268)}</g>` +
      NODOS.map(([x, y, w, es], i) => `<g class="arbol-nodo" tabindex="0" role="button" data-i="${i}" aria-label="${pos} ${w[k]}: ${es}"><rect x="${x - 38}" y="${y - 15}" width="76" height="30" rx="15"/><text x="${x}" y="${y + 5}">${w[k]}</text></g>`).join('') +
      `<g class="arbol-ego p-${PID[de]}">${FIGS[de](EGO[0], EGO[1])}<text x="${EGO[0]}" y="${EGO[1] + 38}">${ego}</text></g>` +
      `</svg>`;
    $('#arbol-dice').innerHTML = `<span class="fig p-${PID[de]}">${'●■▲'[de]}</span> Toca a una persona para decir <b class="mz">${pos} ___</b>.`;
  };
  const dice = i => {
    const [, , w, es] = NODOS[i], k = quien === 'zomo' ? 0 : 1;
    const de3 = ['mi', 'tu', 'su'][de];
    const nota = (i >= 6) ? ` <span class="es">(${quien === 'zomo' ? 'lo dice una mujer' : 'lo dice un hombre'})</span>` : '';
    $('#arbol-dice').innerHTML = `<span class="pos p-${PID[de]}">${POS[de][0]}</span> <b class="mz">${w[k]}</b>: ${de3} ${es}${nota}.`;
    $$('.arbol-nodo', caja).forEach(n => n.classList.toggle('activo', n.dataset.i == i));
  };
  caja.addEventListener('click', e => { const n = e.target.closest('.arbol-nodo'); if (n) dice(+n.dataset.i); });
  caja.addEventListener('keydown', e => { const n = e.target.closest('.arbol-nodo'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); dice(+n.dataset.i); } });
  selector($('#arbol-quien'), b => { quien = b.dataset.q; pinta(); });
  selector($('#arbol-de'), b => { de = $$('#arbol-de button').indexOf(b); pinta(); });
  pinta();
}

/* ---------- Guía 3: presentar a una tercera persona (hito 3) ---------- */
function initOtro() {
  const f = $('#otro-form'); if (!f) return;
  const el = f.elements;
  const pinta = () => {
    const [mz, es] = el.quien.value.split('|'), n = el.nombre.value.trim() || '______', l = el.lugar.value.trim() || '______';
    const [est, estEs] = el.estado.value.split('|');
    const partes = [[`Tañi ${mz} ${n} pigey.`, `${es} se llama ${n}.`], [`Fey tuwi ${l} ${el.tipo ? el.tipo.value : 'mapu'} mew.`, `Viene de ${l}.`], [`${est[0].toUpperCase() + est.slice(1)}.`, `${estEs[0].toUpperCase() + estEs.slice(1)}.`]];
    if (el.kume.checked) partes.push(['Küme che gey.', 'Es buena persona.']);
    $('#otro-salida').innerHTML = partes.map(p => `<li><span class="mz">${p[0]}</span><span class="es">${p[1]}</span></li>`).join('');
    $('#otro-aviso').hidden = est === 'kümelkaley' && !el.kume.checked;
  };
  f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
}

/* Ordenar palabras */
const ORDENAR = [
  ['Iñche mülen waria mew', 'Estoy en la ciudad.'], ['Tañi ñuke müley Santiago mew', 'Mi madre está en Santiago.'],
  ['Iñche mülen tami ruka mew', 'Estoy en tu casa.'], ['Fey tañi peñi amuy waria mew', 'Su hermano fue a la ciudad.'],
  ['Iñche kimeltun mapuzugun mew', 'Enseñé en mapuzugun.'], ['Tami txewa txipay', 'Tu perro salió.'], ['Tañi pu ñarki müley ruka mew', 'Mis gatos están en la casa.']];
function initOrdenar() {
  const z = $('#ordenar'); if (!z) return;
  let i = 0;
  const nueva = () => {
    const [f, es] = ORDENAR[i % ORDENAR.length];
    $('#ord-es').textContent = es;
    $('#ord-frase').innerHTML = ''; $('#ord-frase').className = 'orden-frase';
    $('#ord-palabras').innerHTML = azar(f.split(' '), 99).map(w => `<button type="button" class="palabra">${w}</button>`).join('');
    $('#ord-fb').textContent = ''; $('#ord-fb').className = 'fb';
  };
  z.addEventListener('click', e => {
    const b = e.target.closest('.palabra'); if (!b) return;
    (b.parentElement.id === 'ord-palabras' ? $('#ord-frase') : $('#ord-palabras')).append(b);
  });
  $('#ord-revisar').addEventListener('click', () => {
    const f = $$('#ord-frase .palabra').map(b => b.textContent).join(' '), bien = f === ORDENAR[i % ORDENAR.length][0];
    $('#ord-frase').className = 'orden-frase ' + (bien ? 'ok' : 'mal');
    $('#ord-fb').textContent = bien ? '¡Müna kümey!' : 'Müna weza. Recuerda: el verbo va antes y mew queda al final.';
    $('#ord-fb').className = 'fb ' + (bien ? 'bien' : 'no');
  });
  $('#ord-reintentar').addEventListener('click', nueva);
  $('#ord-otra').addEventListener('click', () => { i++; nueva(); });
  nueva();
}

/* ---------- Awkantun en dupla: 10 preguntas ---------- */
const FIGURA = { iñche: '●', eymi: '■', fey: '▲' };
const P = (p, t) => `<span class="chip p-${pid(p)}"><span class="fig">${FIGURA[p]}</span> ${p}</span> ${t}`;
const QUIZ = [
  ['q01', P('iñche', '· ___ ruka'), 'mi casa', ['tañi ruka', 'tami ruka', 'ñi ruka'], 'Tañi = mi: lo que es de quien habla (iñche).'],
  ['q02', P('eymi', '· ___ ñuke'), 'tu madre', ['tami ñuke', 'tañi ñuke', 'ñi ñuke'], 'Tami = tu: lo que es de quien escucha (eymi).'],
  ['q03', P('fey', '· ___ txewa'), 'su perro', ['ñi txewa', 'tami txewa', 'tami pu txewa'], 'Ñi = su: lo que es de quien no participa (fey). También se dice fey tañi txewa.'],
  ['q04', P('eymi', '· ___ üy'), 'tu nombre', ['tami üy', 'tañi üy', 'ñi üy'], 'Tami = tu. Üy = nombre.'],
  ['q05', P('iñche', '· ___ reñma'), 'mi familia', ['tañi reñma', 'tami reñma', 'ñi reñma'], 'Tañi = mi. Reñma = familia.'],
  ['q06', 'Tami chaw ülkantuy', '¿Qué significa?', ['Tu padre cantó', 'Mi padre cantó', 'Tu padre cantaste'], 'Tami = tu (el padre es de eymi). -y: quien canta es fey, el padre.'],
  ['q07', 'Tañi ñuke küzawi', '¿Quién trabajó?', ['mi madre (fey)', 'yo (iñche)', 'tú (eymi)'], 'La terminación -i (tras consonante, como küzaw-) indica fey: trabajó la madre. Tañi solo dice de quién es la madre.'],
  ['q08', 'Iñche mülen tami ruka mew', '¿De quién es la ruka?', ['de eymi (tú)', 'de iñche (yo)', 'de fey'], 'Tami = tu: la casa es de eymi. Mülen (-n) dice que quien está es iñche.'],
  ['q09', '¿Cómo se dice «mis perros»?', '', ['tañi pu txewa', 'pu tañi txewa', 'tañi txewa pu'], 'Pu pluraliza y va justo antes del sustantivo.'],
  ['q10', '¿Cómo se dice «mis gatos buenos»?', '', ['tañi küme ke ñarki', 'tañi ke küme ñarki', 'tañi küme ñarki ke'], 'Con adjetivo, ke pluraliza entre el adjetivo y el sustantivo: küme ke ñarki.'],
  ['q11', '¿Qué significa «pichi ke che»?', '', ['niñes (varios niños)', 'un niño', 'gente grande'], 'Pichi (chico) + ke (plural) + che (persona). Pichiche es un niño.'],
  ['q12', '¿Cuál es la forma más usada?', 'Estoy en la ciudad.', ['Iñche mülen waria mew', 'Iñche waria mew mülen', 'Mew waria iñche mülen'], 'Se suele decir primero el verbo y dejar mew al final: mülen waria mew.'],
  ['q13', '¿Iney pigey tami ñuke?', 'Elige la mejor respuesta', ['Tañi ñuke Javiera pigey', 'Tami ñuke Javiera pigen', 'Tañi ñuke Javiera pigeymi'], 'Respondes con tañi (es tu madre) y pigey, porque tu madre es fey.'],
  ['q14', 'Tami txewa txipay', '¿Qué significa?', ['Tu perro salió', 'Mi perro salió', 'Tu perro saliste'], 'Tami = tu. Txipay (-y): quien sale es fey, el perro.'],
  ['q15', 'Fey tañi ñarki putuy ko', '¿Qué significa?', ['Su gato tomó agua', 'Tu gato tomó agua', 'Mi gato tomé agua'], 'Fey tañi = su. Putuy (-y): quien toma es fey, el gato.'],
  ['q16', 'Tami namun', '¿Qué significa?', ['tu pie', 'mi cabeza', 'tu cabeza'], 'Tami = tu; namun = pie. Logko es cabeza.'],
  ['q17', 'Tañi logko', '¿Qué significa?', ['mi cabeza', 'tu cabeza', 'mi pie'], 'Tañi = mi; logko = cabeza.'],
  ['q18', 'Si escuchas «mi chaw»…', '¿qué significa?', ['tu padre', 'mi padre', 'su padre'], 'El ta es optativo: mi es la forma corta de tami (tu). No es el «mi» del español.'],
  ['q19', '¿Cómo se dice «tus gatos»?', '', ['tami pu ñarki', 'tañi pu ñarki', 'tami ñarki pu'], 'Tami = tu; pu pluraliza antes del sustantivo.'],
  ['q20', '¿Chumley tami ñuke?', '¿Qué significa?', ['¿Cómo está tu madre?', '¿Cómo estás, madre?', '¿Dónde está tu madre?'], 'Chum-le-y: cómo está (fey). Tami ñuke: tu madre.'],
  ['q21', 'Tañi ñuke müley Santiago mew', '¿Qué significa?', ['Mi madre está en Santiago', 'Tu madre está en Santiago', 'Mi madre estoy en Santiago'], 'Tañi = mi. Müley (-y): quien está es fey, la madre.'],
  ['q22', P('fey', '· ___ chaw'), 'su padre', ['ñi chaw', 'tami chaw', 'tañi pu chaw'], 'Ñi = su: el padre es de quien no participa (fey).'],
  ['q23', 'Una mujer habla de su hermano', '¿Qué palabra usa?', ['lamgen', 'peñi', 'ñawe'], 'Peñi es entre hombres. Una mujer le dice lamgen a su hermano.'],
  ['q24', 'Un hombre habla de su hija', '¿Qué palabra usa?', ['ñawe', 'püñeñ', 'fotüm'], 'Un hombre dice ñawe a su hija y fotüm a su hijo. Una mujer dice püñeñ.'],
  ['q25', 'Una mujer habla de su hijo', '¿Qué palabra usa?', ['püñeñ', 'fotüm', 'peñi'], 'Püñeñ es hija o hijo de una mujer.'],
  ['q26', 'Kümelkaley tañi chuchu', '¿Qué significa?', ['Mi abuela está bien', 'Tu abuela está bien', 'Estoy bien, abuela'], 'Tañi = mi. Kümelkale-y: está bien (fey). Chuchu es la abuela por parte de madre.'],
  ['q27', '¿Cómo se dice «mis hermanos»?', 'Lo dice un hombre', ['tañi pu peñi', 'pu tañi peñi', 'tañi peñi pu'], 'Pu marca varios y va justo antes de la palabra.'],
  ['q28', '¿Cómo se dice «gente buena»?', '', ['küme ke che', 'ke küme che', 'che küme ke'], 'Con adjetivo, el plural es ke y va entre küme y che.'],
  ['q29', 'Tu pareja, con quien vives', '¿Cómo le dices?', ['tañi konpay', 'tañi zomo', 'tañi kure'], 'Konpay: pareja que vive junta. Tañi zomo suena poco cariñoso y tañi kure no suena bien.'],
  ['q30', 'Tami chaw tuwi Temuko waria mew', '¿Qué significa?', ['Tu padre viene de Temuko', 'Mi padre viene de Temuko', 'Tú vienes de Temuko'], 'Tami = tu. Tuw-i: viene (fey). La raíz tuw- termina en consonante: -i.'],
  ['q31', 'Tañi ñuke Rosa pigey', '¿Quién se llama Rosa?', ['mi madre', 'yo', 'tú'], 'Pige-y termina en -y: se llama otra persona, fey. Tañi dice que es mi madre.']
];
/* La Guía 3 · Tañi pu che usa solo las preguntas de familia */
const QUIZ_FAMILIA = ['q02', 'q05', 'q13', 'q18', 'q20', 'q21', 'q22', 'q23', 'q24', 'q25', 'q26', 'q27', 'q28', 'q29', 'q30', 'q31'];
const quizPorId = id => QUIZ.find(q => q[0] === id);
const SESION = new URLSearchParams(location.search).get('sesion') || 'kimeltun-4';
function numMz(n) { return n === 0 ? '0' : rakin(n); }
function initQuiz() {
  const caja = $('#quiz'); if (!caja || !$('#quiz-llitun')) return;
  let preg = [], i = 0, resp = [], dupla = '';
  const cuerpo = $('.quiz-cuerpo', caja);
  const abre = () => { caja.classList.add('abierto'); document.body.style.overflow = 'hidden'; caja.requestFullscreen?.().catch(() => {}); };
  const cierra = () => { caja.classList.remove('abierto'); document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); };
  const barra = () => { $('.barra i', caja).style.width = (i / 10 * 100) + '%'; $('#quiz-cont').textContent = i < 10 ? `${rakin(i + 1)} · ${i + 1} / 10` : ''; };
  const muestra = () => {
    barra();
    const q = preg[i], ops = azar(q[3], 3);
    cuerpo.innerHTML = `<div class="q-num">Ramtun ${rakin(i + 1)}</div><div class="q-texto">${q[1]}${q[2] ? `<span class="es">${q[2]}</span>` : ''}</div>` +
      `<div class="q-opciones">${ops.map((o, k) => `<button type="button" data-o="${o}"><b>${'ABC'[k]}</b>${o}</button>`).join('')}</div><div id="q-fb"></div>`;
    let respondida = false;
    $('.q-opciones', cuerpo).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || respondida) return;
      respondida = true;
      const bien = b.dataset.o === q[3][0];
      resp.push({ id: q[0], elegida: b.dataset.o, correcta: q[3][0], ok: bien });
      $$('.q-opciones button', cuerpo).forEach(x => { x.disabled = true; if (x.dataset.o === q[3][0]) x.classList.add('ok'); });
      if (!bien) b.classList.add('mal');
      $('#q-fb').innerHTML = `<div class="q-fb ${bien ? 'bien' : 'no'}"><h4>${bien ? '¡Müna kümey!' : 'Müna weza'}</h4><p>${bien ? '' : `La respuesta era <b>${q[3][0]}</b>. `}${q[4]}</p>` +
        `<button class="btn" type="button" id="q-sig">${i < 9 ? 'Siguiente →' : 'Ver resultado'}</button></div>`;
      $('#q-sig').focus();
      $('#q-sig').addEventListener('click', () => { i++; i < 10 ? muestra() : final(); });
    });
  };
  const final = () => {
    barra();
    const pts = resp.filter(r => r.ok).length;
    let img, anim, frase, es;
    const cred = '<p class="credito-img">Ilustración: Fiestóforo</p>';
    if (pts >= 9) { img = 'img/afafan.webp'; anim = 'a-afafan'; frase = 'Müna kümey amuley tami mapuzugun. ¡Kiñe afafan tati!'; es = 'Va muy bien tu mapuzugun. ¡Un afafan!'; }
    else if (pts >= 5) { img = 'img/feley.webp'; anim = 'a-feley'; frase = 'Feley, küme txipay. Petu müley mi pepikawal tufachi zugü mew.'; es = 'Bien, salió bien. ¡Aún debes prepararte para este tema!'; }
    else { img = 'img/fotx.webp'; anim = 'a-fotx'; frase = 'Fotxü anay'; es = '¡Pucha! Repasa la guía y vuelve a intentarlo.'; }
    cuerpo.innerHTML = `<div class="resultado"><img class="${anim}" src="${img}" alt="">${cred}` +
      `<div class="puntaje">${numMz(pts)}<small>${pts} de 10 · ${dupla}</small></div><p class="frase">${frase}</p><p class="es">${es}</p>` +
      `<div class="acciones"><button class="btn" id="q-rev">Pellelu take tankun<small>Revisar respuestas</small></button><button class="btn sec" id="q-otra">Ka kiñe<small>Otra vez</small></button><button class="btn sec" id="q-fin">Fey müten<small>Eso nada más</small></button></div>` +
      `<p class="registro" id="q-reg"></p></div>`;
    botonesFinal();
    registra(pts);
  };
  const revision = () => {
    cuerpo.innerHTML = `<div class="revision"><h2>Pellelu take tankun</h2><ol>${resp.map((r, k) => { const q = quizPorId(r.id);
      return `<li><b>${rakin(k + 1)}.</b> <span class="mz">${q[1]}</span> ${q[2] ? `<span class="es">${q[2]}</span>` : ''}<br>` +
        (r.ok ? `<span class="buena">✔ ${r.correcta}</span>` : `<span class="tuya">✘ Elegiste: ${r.elegida}</span><br><span class="buena">✔ Correcta: ${r.correcta}</span>`) +
        `<br><span class="es">${q[4]}</span></li>`; }).join('')}</ol>` +
      `<div class="acciones"><button class="btn sec" id="q-otra">Ka kiñe<small>Otra vez</small></button><button class="btn sec" id="q-fin">Fey müten<small>Eso nada más</small></button></div></div>`;
    botonesFinal(); cuerpo.scrollTop = 0; caja.scrollTop = 0;
  };
  const botonesFinal = () => {
    $('#q-rev')?.addEventListener('click', revision);
    $('#q-otra')?.addEventListener('click', empieza);
    $('#q-fin')?.addEventListener('click', cierra);
  };
  const registra = pts => {
    const url = window.REGISTRO_URL, reg = $('#q-reg');
    if (!url) { reg.textContent = 'Registro en línea no configurado.'; return; }
    fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ sesion: SESION, actividad: 'posesivos', nivel: 'basico', dupla, puntaje: pts, respuestas: resp }) })
      .then(() => reg.textContent = 'Resultado registrado.').catch(() => reg.textContent = 'No se pudo registrar (revisa la conexión).');
  };
  const fuente = $('#quiz-llitun').dataset.quiz === 'familia' ? QUIZ.filter(q => QUIZ_FAMILIA.includes(q[0])) : QUIZ;
  const empieza = () => { preg = azar(fuente, 10); i = 0; resp = []; abre(); muestra(); };
  $('#quiz-llitun').addEventListener('click', () => {
    dupla = $('#quiz-dupla').value.trim();
    if (!dupla) { $('#quiz-dupla').focus(); $('#quiz-aviso').textContent = 'Escriban un nombre para su dupla.'; return; }
    $('#quiz-aviso').textContent = ''; empieza();
  });
  $('#quiz-cerrar').addEventListener('click', cierra);
}

/* ---------- Panel de resultados (kimelfe) ---------- */
function initPanel() {
  const zona = $('#panel'); if (!zona) return;
  const inp = $('#panel-sesion'); inp.value = SESION;
  const act = $('#panel-actividad'), niv = $('#panel-nivel'), cl = $('#panel-clave');
  try { cl.value = localStorage.getItem('panel-clave') || ''; } catch (e) {}
  const qs = new URLSearchParams(location.search);
  if (act && qs.get('actividad')) act.value = qs.get('actividad');
  if (niv && qs.get('nivel')) niv.value = qs.get('nivel');
  const carga = async () => {
    const url = window.REGISTRO_URL;
    if (!url) { $('#panel-estado').textContent = 'Falta pegar la URL del registro en config.js.'; return; }
    $('#panel-estado').textContent = 'Cargando…';
    try {
      const clave = cl.value.trim();
      if (!clave) { $('#panel-estado').textContent = 'Escribe tu clave para ver los resultados.'; $('#panel-datos').innerHTML = ''; return; }
      try { localStorage.setItem('panel-clave', clave); } catch (e) {}
      const f = { sesion: inp.value.trim(), actividad: act?.value || '', nivel: niv?.value || '' };
      const params = new URLSearchParams(Object.entries({ ...f, clave }).filter(([, v]) => v));
      let datos = await (await fetch(url + '?' + params)).json();
      if (!Array.isArray(datos)) { $('#panel-estado').textContent = 'Clave incorrecta, o falta actualizar el Apps Script.'; $('#panel-datos').innerHTML = ''; return; }
      /* Por si el Apps Script aún no filtra por actividad y nivel */
      datos = datos.filter(d => (!f.actividad || (d.actividad || '') === f.actividad) && (!f.nivel || (d.nivel || '') === f.nivel));
      datos.forEach(d => { if (typeof d.respuestas === 'string') try { d.respuestas = JSON.parse(d.respuestas); } catch (e) { d.respuestas = []; } });
      pinta(datos);
      $('#panel-estado').textContent = `Actualizado: ${new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    } catch (e) { $('#panel-estado').textContent = 'No se pudieron leer los resultados.'; }
  };
  const pinta = datos => {
    const pts = datos.map(d => +d.puntaje);
    if (!pts.length) { $('#panel-datos').innerHTML = '<p>Aún no hay resultados para esta sesión.</p>'; return; }
    const prom = pts.reduce((a, b) => a + b, 0) / pts.length, max = Math.max(...pts), min = Math.min(...pts);
    const dist = [...Array(11)].map((_, k) => pts.filter(p => p === k).length), top = Math.max(...dist);
    const porP = {};
    datos.forEach(d => (d.respuestas || []).forEach(r => {
      const x = porP[r.id] ||= { n: 0, mal: 0, pista: 0, errores: {}, t: r.t || '' };
      if (r.ok && r.intento === 2) x.pista++;
      x.n++; if (!r.ok) { x.mal++; x.errores[r.elegida] = (x.errores[r.elegida] || 0) + 1; }
    }));
    const filas = Object.entries(porP).sort((a, b) => b[1].mal / b[1].n - a[1].mal / a[1].n);
    $('#panel-datos').innerHTML =
      `<div class="tablero">
        <div class="dato"><small>Duplas</small><b>${pts.length}</b><span>${numMz(pts.length)}</span></div>
        <div class="dato" style="--c:var(--choz)"><small>Promedio</small><b>${prom.toFixed(1).replace('.', ',')}</b><span>≈ ${numMz(Math.round(prom))}</span></div>
        <div class="dato" style="--c:var(--fey)"><small>Puntaje máximo</small><b>${max}</b><span>${numMz(max)}</span></div>
        <div class="dato" style="--c:var(--copihue)"><small>Puntaje más bajo</small><b>${min}</b><span>${numMz(min)}</span></div>
      </div>
      <h3 style="margin-top:2rem">Distribución de puntajes</h3>
      <div class="barras">${dist.map(n => `<div style="height:${top ? n / top * 100 : 0}%"><span>${n || ''}</span></div>`).join('')}</div>
      <div class="barras-et">${dist.map((_, k) => `<span>${k}</span>`).join('')}</div>
      <h3 style="margin-top:2rem">Dónde se equivocaron más</h3>
      <div class="tabla-wrap"><table><tr><th>Pregunta</th><th>Errores</th><th></th><th>Respuesta incorrecta más elegida</th></tr>
      ${filas.map(([id, x]) => { const q = quizPorId(id) || [id, x.t || id, '']; const peor = Object.entries(x.errores).sort((a, b) => b[1] - a[1])[0];
        return `<tr><td><span class="mz">${q[1]}</span> <span class="es">${q[2] || ''}</span></td><td>${x.mal} de ${x.n}${x.pista ? ` <small class="es">(${x.pista} con pista)</small>` : ''}</td><td><div class="err-barra"><i style="width:${x.mal / x.n * 100}%"></i></div></td><td>${peor ? `${peor[0]} (${peor[1]})` : '—'}</td></tr>`; }).join('')}
      </table></div>
      <h3 style="margin-top:2rem">Duplas</h3>
      <div class="tabla-wrap"><table><tr><th>Dupla</th><th>Actividad</th><th>Puntaje</th><th>Hora</th></tr>
      ${datos.slice().sort((a, b) => b.puntaje - a.puntaje).map(d => `<tr><td>${String(d.dupla).replace(/</g, '&lt;')}</td><td>${[d.actividad, d.nivel === 'basico' ? 'básico' : d.nivel].filter(Boolean).join(' · ') || '—'}</td><td><b class="mz">${numMz(+d.puntaje)}</b> (${d.puntaje}${+d.con_pista ? ` + ${d.con_pista} con pista` : ''})</td><td>${new Date(d.fecha).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}</td></tr>`).join('')}
      </table></div>`;
  };
  $('#panel-cargar').addEventListener('click', carga);
  [act, niv].forEach(x => x?.addEventListener('change', carga));
  cl.addEventListener('keydown', e => { if (e.key === 'Enter') carga(); });
  let t = null;
  $('#panel-auto').addEventListener('change', e => { clearInterval(t); if (e.target.checked) t = setInterval(carga, 15000); });
  carga();
}

/* ---------- Accesibilidad: todo campo de respuesta tiene nombre para lectores de pantalla ---------- */
function initEtiquetas() {
  $$('input:not([type=hidden]),select,textarea').forEach((c, i) => {
    if (c.getAttribute('aria-label') || c.getAttribute('aria-labelledby') || c.closest('label') || (c.id && $(`label[for="${c.id}"]`))) return;
    const cerca = c.closest('li,p,td,div');
    const txt = (c.placeholder || (cerca ? cerca.textContent : '') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    c.setAttribute('aria-label', txt ? 'Respuesta: ' + txt : 'Respuesta ' + (i + 1));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initGeneradores(); initGrafemario(); initChat(); initTraductor();
  initEjercicios(); initTeclado(); initVarios(); initChalin(); initEstados();
  initPresentacion(); initChecklist(); initEscena(); initConjugador(); initSemaforo(); initConjuga(); initPigei(); initRakin();
  initPosesivos(); initPuKe(); initArbol(); initOtro(); initOrdenar(); initQuiz(); initPanel(); initEtiquetas();
});
