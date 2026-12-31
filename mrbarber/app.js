/* Lógica de la página. Los datos del negocio están en config.js */
(function () {
  'use strict';
  var N = NEGOCIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + n.toLocaleString('es-MX'); };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('mrb_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('mrb_' + k, JSON.stringify(v)); } catch (e) {} }
  };

  var TODOS = [];
  SERVICIOS.forEach(function (g) { g.items.forEach(function (s) { TODOS.push(s); }); });
  var servicio = function (id) { return TODOS.filter(function (s) { return s.id === id; })[0]; };

  function hora12(min, corta) {
    var h = Math.floor(min / 60), m = min % 60, h12 = h % 12 || 12;
    var base = h12 + (m || !corta ? ':' + String(m).padStart(2, '0') : '');
    return corta === 'num' ? base : base + '\u00a0' + (h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.');
  }
  function wa(texto) { return 'https://wa.me/' + N.whatsapp + '?text=' + encodeURIComponent(texto); }

  /* ---------- Navegación por pestañas ---------- */
  var vistas = ['inicio', 'servicios', 'citas', 'tienda', 'tarjeta'];
  function ir(nombre, sinScroll) {
    if (vistas.indexOf(nombre) < 0 || (nombre === 'tienda' && !PRODUCTOS.length)) nombre = 'inicio';
    vistas.forEach(function (v) { $('#v-' + v).hidden = v !== nombre; });
    $$('.tabs button').forEach(function (b) {
      if (b.dataset.ir === nombre) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (!sinScroll) window.scrollTo(0, 0);
    if (location.hash !== '#' + nombre) { try { history.replaceState(null, '', '#' + nombre); } catch (e) {} }
    actualizarBarraPedido();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ir]');
    if (b) ir(b.dataset.ir);
  });

  /* ---------- Inicio ---------- */
  function pintarInicio() {
    $('#direccion').textContent = N.direccion;
    $('#horario-txt').textContent = 'Todos los días, de ' + hora12(N.horario.abre * 60, 1) + ' a ' + hora12(N.horario.cierra * 60, 1);
    var tel = $('#tel'); tel.textContent = N.telefono; tel.href = 'tel:+52' + N.telefono.replace(/\D/g, '');
    $('#ir-mapa').href = N.mapa;
    $('#ir-wa').href = wa('Hola, vi su página y quiero información.');
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), a = N.horario.abre * 60, c = N.horario.cierra * 60;
    var est = $('#estado');
    if (m >= a && m < c) { est.textContent = 'Abierto ahora, cierra a las ' + hora12(c); }
    else if (m < a) { est.textContent = 'Cerrado ahora, abre a las ' + hora12(a); est.classList.add('cerrado'); }
    else { est.textContent = 'Cerrado ahora, abre mañana a las ' + hora12(a); est.classList.add('cerrado'); }
    if (N.demo) $('#aviso-demo').hidden = false;
  }

  /* ---------- Servicios ---------- */
  function precioHTML(s) { return '<span class="p">' + (s.desde ? '<small>desde</small>' : '') + money(s.precio) + '</span>'; }
  function filaHTML(s, tag) {
    return '<button class="fila" ' + tag + ' data-id="' + s.id + '"><span class="l1"><span class="n">' + s.nombre +
      '</span><span class="puntos"></span>' + precioHTML(s) + '</span>' + (s.nota ? '<span class="nota">' + s.nota + '</span>' : '') + '</button>';
  }
  function pintarServicios() {
    var html = SERVICIOS.map(function (g) {
      return '<div class="grupo"><h3>' + g.grupo + '</h3>' + g.items.map(function (s) { return filaHTML(s, ''); }).join('') + '</div>';
    }).join('');
    $('#lista-servicios').innerHTML = html;
    $('#lista-servicios').addEventListener('click', function (e) {
      var f = e.target.closest('.fila'); if (!f) return;
      cita.ids[f.dataset.id] = true; marcarServicios(); actualizarCita(); ir('citas');
    });
  }

  /* ---------- Citas ---------- */
  var cita = { ids: {}, dia: null, hora: null };
  var dias = [];

  function pintarElegirServicios() {
    var html = SERVICIOS.map(function (g) {
      return '<div class="grupo"><h3>' + g.grupo + '</h3>' + g.items.map(function (s) { return filaHTML(s, 'role="checkbox" aria-checked="false"'); }).join('') + '</div>';
    }).join('');
    $('#elegir-servicios').innerHTML = html;
    $('#elegir-servicios').addEventListener('click', function (e) {
      var f = e.target.closest('.fila'); if (!f) return;
      if (cita.ids[f.dataset.id]) delete cita.ids[f.dataset.id]; else cita.ids[f.dataset.id] = true;
      marcarServicios(); actualizarCita();
    });
  }
  function marcarServicios() {
    $$('#elegir-servicios .fila').forEach(function (f) { f.setAttribute('aria-checked', cita.ids[f.dataset.id] ? 'true' : 'false'); });
  }

  function ultimoHorario() { return N.horario.cierra * 60 - N.horario.paso; }
  function horariosDelDia(i) {
    var out = [], d = dias[i].fecha, hoy = new Date(), esHoy = d.toDateString() === hoy.toDateString();
    var ahora = hoy.getHours() * 60 + hoy.getMinutes();
    for (var m = N.horario.abre * 60; m <= ultimoHorario(); m += N.horario.paso) out.push({ min: m, libre: !esHoy || m > ahora + 30 });
    return out;
  }
  function armarDias() {
    var nombres = new Intl.DateTimeFormat('es-MX', { weekday: 'short' });
    var meses = new Intl.DateTimeFormat('es-MX', { month: 'short' });
    var cap = function (t) { t = t.replace('.', ''); return t.charAt(0).toUpperCase() + t.slice(1); };
    var base = new Date(); base.setHours(0, 0, 0, 0);
    dias = [];
    for (var i = 0; i < 7; i++) {
      var f = new Date(base); f.setDate(base.getDate() + i);
      dias.push({ fecha: f, etiqueta: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : cap(nombres.format(f)), sub: f.getDate() + ' ' + meses.format(f).replace('.', '') });
    }
    if (!horariosDelDia(0).some(function (h) { return h.libre; })) dias.shift();
  }
  function pintarDias() {
    var cont = $('#dias');
    cont.innerHTML = dias.map(function (d, i) {
      return '<button type="button" class="chip dia" data-i="' + i + '" aria-pressed="false"><b>' + d.etiqueta + '</b><small>' + d.sub + '</small></button>';
    }).join('');
    cont.addEventListener('click', function (e) {
      var b = e.target.closest('.dia'); if (!b) return;
      cita.dia = +b.dataset.i;
      $$('#dias .dia').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (cita.hora != null) { var ok = horariosDelDia(cita.dia).filter(function (h) { return h.min === cita.hora && h.libre; }).length; if (!ok) cita.hora = null; }
      pintarHoras(); actualizarCita();
    });
  }
  function pintarHoras() {
    var cont = $('#horas');
    if (cita.dia == null) { cont.innerHTML = '<p class="nota-pie" style="margin-top:0">Primero elige el día.</p>'; return; }
    var hs = horariosDelDia(cita.dia);
    var grupos = [['Mañana', 0, 12 * 60], ['Tarde', 12 * 60, 18 * 60], ['Noche', 18 * 60, 24 * 60]];
    cont.innerHTML = grupos.map(function (g) {
      var lista = hs.filter(function (h) { return h.min >= g[1] && h.min < g[2]; });
      if (!lista.length) return '';
      return '<div class="hora-grupo"><p>' + g[0] + '</p><div class="horas">' + lista.map(function (h) {
        return '<button type="button" class="chip hora" data-m="' + h.min + '" aria-label="' + hora12(h.min) + '" aria-pressed="' + (cita.hora === h.min) + '"' + (h.libre ? '' : ' disabled') + '>' + hora12(h.min, 'num') + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  $('#horas').addEventListener('click', function (e) {
    var b = e.target.closest('.hora'); if (!b || b.disabled) return;
    cita.hora = +b.dataset.m;
    $$('#horas .hora').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    actualizarCita();
  });

  function fechaLarga(d) { return new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(d); }
  function actualizarCita() {
    var ids = Object.keys(cita.ids), sel = ids.map(servicio).filter(Boolean);
    var nombre = $('#c-nombre').value.trim(), nota = $('#c-nota').value.trim();
    var total = sel.reduce(function (t, s) { return t + s.precio; }, 0), hayDesde = sel.some(function (s) { return s.desde; });
    var falta = [];
    if (!sel.length) falta.push('un servicio');
    if (cita.dia == null) falta.push('el día'); else if (cita.hora == null) falta.push('la hora');
    if (!nombre) falta.push('tu nombre');

    var r = $('#resumen');
    if (sel.length) {
      r.innerHTML = '<dl><dt>Servicio</dt><dd>' + sel.map(function (s) { return s.nombre; }).join(', ') + '</dd>' +
        (cita.dia != null ? '<dt>Día</dt><dd>' + fechaLarga(dias[cita.dia].fecha) + '</dd>' : '') +
        (cita.hora != null ? '<dt>Hora</dt><dd>' + hora12(cita.hora) + '</dd>' : '') +
        '<div class="total"><span>Total aproximado</span><strong>' + (hayDesde ? 'desde ' : '') + money(total) + '</strong></div></dl>';
    } else { r.innerHTML = ''; }

    var a = $('#enviar');
    if (falta.length) {
      a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href');
      $('#falta').textContent = 'Te falta elegir: ' + falta.join(', ') + '.';
    } else {
      var msg = 'Hola, quiero agendar una cita en ' + N.nombre + '.\n\n' +
        'Nombre: ' + nombre + '\n' +
        'Servicio: ' + sel.map(function (s) { return s.nombre; }).join(', ') + '\n' +
        'Día: ' + fechaLarga(dias[cita.dia].fecha) + '\n' +
        'Hora: ' + hora12(cita.hora) + '\n' +
        'Total aproximado: ' + (hayDesde ? 'desde ' : '') + money(total) + '\n' +
        (nota ? 'Nota: ' + nota + '\n' : '') + '\n¿Me confirman, por favor?';
      a.setAttribute('aria-disabled', 'false'); a.href = wa(msg);
      $('#falta').textContent = '';
    }
    if (nombre) { store.set('nombre', nombre); }
  }
  $('#enviar').addEventListener('click', function (e) { if (this.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  $('#c-nombre').addEventListener('input', actualizarCita);
  $('#c-nota').addEventListener('input', actualizarCita);

  /* ---------- Productos ---------- */
  var carro = {}, pedidoVisible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { pedidoVisible = es[0].isIntersecting; actualizarBarraPedido(); }, { threshold: 0.25 }).observe($('#pedido'));
  }
  function pintarProductos() {
    $('#lista-productos').innerHTML = PRODUCTOS.map(function (p) {
      return '<div class="producto" data-id="' + p.id + '"><div class="p-ico"><svg aria-hidden="true"><use href="#p-' + p.icono + '"/></svg></div>' +
        '<div class="p-txt"><strong>' + p.nombre + '</strong><span>' + p.desc + '</span><em>' + money(p.precio) + '</em></div><div class="p-acc"></div></div>';
    }).join('');
    PRODUCTOS.forEach(function (p) { pintarAccion(p.id); });
    $('#lista-productos').addEventListener('click', function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return;
      var id = b.closest('.producto').dataset.id, q = carro[id] || 0;
      q += b.dataset.acc === 'mas' ? 1 : -1; q = Math.max(0, Math.min(20, q));
      if (q) carro[id] = q; else delete carro[id];
      pintarAccion(id); actualizarPedido();
      var nb = $('.producto[data-id="' + id + '"] [data-acc]'); if (nb && q) { var m = $('.producto[data-id="' + id + '"] [data-acc="mas"]'); if (m && e.target.closest('[data-acc="mas"]')) m.focus(); }
    });
  }
  function pintarAccion(id) {
    var q = carro[id] || 0, c = $('.producto[data-id="' + id + '"] .p-acc');
    c.innerHTML = q
      ? '<div class="paso-cant"><button type="button" data-acc="menos" aria-label="Quitar uno">−</button><output>' + q + '</output><button type="button" data-acc="mas" aria-label="Agregar uno">+</button></div>'
      : '<button type="button" class="btn btn-linea agregar" data-acc="mas">Agregar</button>';
  }
  function lineasPedido() {
    return Object.keys(carro).map(function (id) { var p = PRODUCTOS.filter(function (x) { return x.id === id; })[0]; return { p: p, q: carro[id] }; });
  }
  function actualizarPedido() {
    var ls = lineasPedido(), total = ls.reduce(function (t, l) { return t + l.p.precio * l.q; }, 0), n = ls.reduce(function (t, l) { return t + l.q; }, 0);
    $('#pedido').hidden = !ls.length;
    $('#pedido-lista').innerHTML = ls.map(function (l) { return '<li><span>' + l.q + ' × ' + l.p.nombre + '</span><span>' + money(l.p.precio * l.q) + '</span></li>'; }).join('');
    $('#pedido-total').textContent = money(total);
    $('#barra-txt').textContent = n + (n === 1 ? ' producto' : ' productos') + ' · ' + money(total);
    var nombre = $('#p-nombre').value.trim(), a = $('#pedir');
    if (!ls.length || !nombre) {
      a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href');
      $('#p-falta').textContent = ls.length ? 'Escribe tu nombre para poder enviar el pedido.' : '';
    } else {
      var msg = 'Hola, quiero apartar estos productos en ' + N.nombre + ':\n\n' +
        ls.map(function (l) { return '• ' + l.q + ' × ' + l.p.nombre + ' (' + money(l.p.precio * l.q) + ')'; }).join('\n') +
        '\n\nTotal: ' + money(total) + '\nNombre: ' + nombre + '\nLo recojo en el local. ¿Me confirman disponibilidad?';
      a.setAttribute('aria-disabled', 'false'); a.href = wa(msg); $('#p-falta').textContent = '';
    }
    actualizarBarraPedido();
  }
  function actualizarBarraPedido() {
    var enTienda = !$('#v-tienda').hidden, hay = Object.keys(carro).length > 0;
    $('#barra-pedido').hidden = !(enTienda && hay && !pedidoVisible);
  }
  $('#barra-ver').addEventListener('click', function () { $('#pedido').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  $('#p-nombre').addEventListener('input', actualizarPedido);
  $('#pedir').addEventListener('click', function (e) { if (this.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

  /* ---------- Tarjeta de fidelidad ---------- */
  var T = store.get('tarjeta', { nombre: '', sellos: 0, canjes: 0 });
  var meta = N.fidelidad.meta; // el sello número "meta" es el premio
  function pintarTarjeta(nuevo) {
    $('#t-nombre').value = T.nombre || '';
    var html = '';
    for (var i = 1; i < meta; i++) {
      var lleno = i <= T.sellos, giro = ((i * 37) % 21) - 10;
      html += '<div class="slot' + (lleno ? ' lleno' : '') + (nuevo && i === T.sellos ? ' nuevo' : '') + '" style="--giro:' + giro + 'deg">' + i +
        (lleno ? '<svg aria-hidden="true"><use href="#sello"/></svg>' : '') + '</div>';
    }
    var listo = T.sellos >= meta - 1;
    html += '<div class="slot premio' + (listo ? ' listo' : '') + '">Gratis</div>';
    $('#slots').innerHTML = html;
    var falta = meta - 1 - T.sellos;
    $('#t-estado').innerHTML = listo
      ? '<strong>¡Tarjeta completa!</strong> Tu próximo servicio es gratis: ' + N.fidelidad.premio.toLowerCase() + '.'
      : 'Llevas <strong>' + T.sellos + ' de ' + (meta - 1) + '</strong> sellos. ' + (falta === 1 ? 'Te falta 1 para tu premio.' : 'Te faltan ' + falta + ' para tu premio.') + (T.canjes ? ' Premios canjeados: ' + T.canjes + '.' : '');
    $('#t-accion').textContent = listo ? 'Canjear premio (personal)' : 'Sellar visita (personal)';
    $('#t-promesa').textContent = 'Junta ' + (meta - 1) + ' sellos y tu visita número ' + meta + ' es gratis.';
    $('#t-paso2').textContent = 'Con ' + (meta - 1) + ' sellos, tu siguiente servicio es gratis: ' + N.fidelidad.premio.toLowerCase() + '.';
  }
  $('#t-nombre').addEventListener('input', function () { T.nombre = this.value; store.set('tarjeta', T); });

  var pendiente = null, dlg = $('#pin');
  function pedirPin(titulo, texto, accion) {
    pendiente = accion;
    $('#pin-t').textContent = titulo;
    $('#pin-d').textContent = texto + (N.demo ? ' PIN de ejemplo: ' + N.pin : '');
    $('#pin-input').value = ''; $('#pin-error').hidden = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(function () { $('#pin-input').focus(); }, 30);
  }
  function cerrarPin() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('#pin-cancel').addEventListener('click', cerrarPin);
  $('#pin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#pin-input').value === N.pin) { cerrarPin(); if (pendiente) pendiente(); pendiente = null; }
    else { $('#pin-error').hidden = false; $('#pin-input').select(); }
  });
  $('#t-accion').addEventListener('click', function () {
    if (T.sellos >= meta - 1) {
      pedirPin('Canjear premio', 'El personal confirma que se entregó: ' + N.fidelidad.premio.toLowerCase() + '.', function () {
        T.sellos = 0; T.canjes = (T.canjes || 0) + 1; store.set('tarjeta', T); pintarTarjeta(false);
      });
    } else {
      pedirPin('Sellar visita', 'Solo el personal del negocio pone el sello.', function () {
        T.sellos += 1; store.set('tarjeta', T); pintarTarjeta(true);
      });
    }
  });

  /* ---------- Arranque ---------- */
  pintarInicio();
  pintarServicios();
  pintarElegirServicios();
  armarDias(); pintarDias(); pintarHoras();
  if (PRODUCTOS.length) pintarProductos(); else $('#tab-tienda').hidden = true;
  pintarTarjeta(false);
  var guardado = store.get('nombre', '');
  if (guardado) { $('#c-nombre').value = guardado; $('#p-nombre').value = guardado; if (!T.nombre) { T.nombre = guardado; $('#t-nombre').value = guardado; } }
  actualizarCita(); actualizarPedido();
  ir((location.hash || '#inicio').slice(1), true);
  window.addEventListener('hashchange', function () { ir((location.hash || '#inicio').slice(1)); });
})();
