// Crea una DEMO interactiva (un solo .html) con clientes INVENTADOS y todo en memoria.
// Uso: node app/pruebas/hacer_demo.js salida.html
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const logica = fs.readFileSync(path.join(raiz, 'Logica.gs'), 'utf8').replace(/if \(typeof module[\s\S]*$/, '');
let html = fs.readFileSync(path.join(raiz, 'Index.html'), 'utf8');
const ETIQUETAS = ['Remolón', 'Fuma', 'Sucio', 'Borracho', 'Roba', 'Otro'];

const servidorFalso = `
${logica}
var ETIQUETAS = ${JSON.stringify(ETIQUETAS)};
(function () {
  function d(s) { var p = s.split('/'); return new Date(+p[2], +p[1] - 1, +p[0], 12); }
  function f(x) { return x ? ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2) + '/' + x.getFullYear() : '?'; }
  function fc(x) { return x ? f(x).slice(0, 6) + f(x).slice(8) : '?'; }
  var n = 0, usuarias = [{ nombre: 'LOLA', rol: 'dueña', activo: true }, { nombre: 'MB', rol: 'empleada', activo: true }, { nombre: 'AN', rol: 'empleada', activo: true }];
  var C = [];
  function nuevo(nombre, tels, extra, nVis, imp) {
    var c = Object.assign({ id: String(++n), nombre: nombre, alias: '', telefonos: tels, vip: false, estado: 'normal', etiquetas: [], motivo: '', notas: '', fechaAlta: d('01/0' + (1 + n % 9) + '/2025'), visitas: [] }, extra || {});
    for (var i = 0; i < nVis; i++) c.visitas.push({ fecha: new Date(2026, 7, 1 + i * 3, 12), horas: 2, importe: imp || 30, tipo: 'promo', pagoExtra: 0, empleada: ['MB', 'AN'][i % 2] });
    C.push(c); return c;
  }
  nuevo('Antonio Moto Prueba', ['612345678'], { estado: 'prohibido', etiquetas: ['Fuma', 'Remolón'], motivo: '03/11/2026: colillas en la cama. Avisado por WhatsApp.' }, 4);
  var luis = nuevo('Luis Preguntón Prueba', ['611000001', '611000002', '611000006'], { alias: 'Luis P', vip: true, notas: 'Prefiere la 7' }, 10, 31);
  luis.visitas = Array(10).fill(0).map(function (_, i) { return { fecha: new Date(2026, 4, 1 + i, 12), horas: 2, importe: 30, tipo: 'promo', pagoExtra: 0, empleada: 'MB' }; })
    .concat([{ fecha: new Date(2026, 4, 20, 12), horas: 2, importe: 0, tipo: 'regalo', pagoExtra: 5, empleada: 'AN' }]).concat(luis.visitas);
  nuevo('Antonio Gafas Prueba', ['612345687'], {}, 9);
  nuevo('Ángel Madrugador Prueba', ['600111222'], { etiquetas: ['Remolón'] }, 6, 25);
  ['Pepe', 'Paco', 'Juan Taxi', 'Manolo', 'Carlos Barba', 'Sergio Alto', 'Pablo', 'Javier Rubio', 'Miguel', 'David', 'Laura', 'Marta', 'Sara', 'Lucía'].forEach(function (x, i) {
    nuevo(x + ' Prueba', ['6' + String(10000000 + i * 7919123).slice(0, 8)], {}, (i * 3) % 10, [25, 30, 40][i % 3]);
  });
  // ---- Habitaciones de prueba, relativas a la hora de ahora ----
  var FESTIVOS_DEMO = FESTIVOS_DEFECTO.slice(), vid = 0, ORDEN = ORDEN_DEFECTO.slice(), AH = Math.floor(Date.now() / 3e5) * 3e5, MI = 6e4;
  C.forEach(function (c) { c.visitas.forEach(function (v) { v.id = 'v' + (++vid); v.estado = 'fuera'; }); });
  function porNombre(x) { return C.filter(function (c) { return c.nombre.indexOf(x) === 0; })[0]; }
  function hoyA(h, m) { var d = new Date(AH); d.setHours(h, m, 0, 0); return d; }
  function pon(nombre, extra) { var c = porNombre(nombre);
    c.visitas.push(Object.assign({ id: 'v' + (++vid), horas: 2, importe: 30, tipo: 'promo', pagoExtra: 0, empleada: 'MB' }, extra)); }
  pon('Antonio Gafas', { fecha: new Date(AH - 40 * MI), habitacion: 'D4', estado: 'dentro' });
  pon('Manolo', { fecha: new Date(AH - 115 * MI), habitacion: '7', estado: 'dentro', importe: 45 });
  pon('Paco', { fecha: new Date(AH - 125 * MI), habitacion: 'D2', estado: 'fuera', salida: new Date(AH - 5 * MI), limpiaHasta: new Date(AH + 10 * MI) });
  pon('Pepe', { fecha: new Date(AH - 4 * 36e5), habitacion: 'E3', estado: 'fuera', salida: new Date(AH - 2 * 36e5), limpiaHasta: new Date(AH - 105 * MI), tipo: 'sinpromo' });
  var fj = new Date(AH + 75 * MI);
  if (fueraDeHorario(fj, FESTIVOS_DEMO) || pasaDelCierre(fj, 2, FESTIVOS_DEMO)) { fj = new Date(AH + 864e5); fj.setHours(11, 0, 0, 0); }
  pon('Juan Taxi', { fecha: fj, habitacion: 'D1', estado: 'reserva' });
  // Marta: dentro de 3 h, pero SOLO si es una hora válida (horario y cierre); si no, mañana a las 12:00
  var fm = new Date(AH + 3 * 36e5);
  if (fueraDeHorario(fm, FESTIVOS_DEMO) || pasaDelCierre(fm, 2, FESTIVOS_DEMO)) { fm = new Date(AH + 864e5); fm.setHours(12, 0, 0, 0); }
  pon('Marta', { fecha: fm, habitacion: 'E', estado: 'reserva' });
  pon('Sara', { fecha: new Date(hoyA(18, 0).getTime() + 864e5), habitacion: 'D', estado: 'reserva' });
  pon('Pablo', { fecha: new Date(hoyA(20, 30).getTime() + 7 * 864e5), habitacion: 'B', estado: 'reserva' });
  function todas() { var l = []; C.forEach(function (c) { c.visitas.forEach(function (v) { l.push(Object.assign({ clienteId: c.id, nombre: c.nombre }, v)); }); }); return l; }
  var ORDEN_HOY = null;
  function tab(sinId) { var t = tablero(todas().filter(function (v) { return v.id !== sinId; }), Date.now(), ORDEN, FESTIVOS_DEMO);
    t.ordenHoy = ORDEN_HOY && ORDEN_HOY.dia === inicioDia(Date.now()) ? ORDEN_HOY.keys : []; return t; }
  function visita(id) { var r = null; C.forEach(function (c) { c.visitas.forEach(function (v) { if (v.id === id) r = v; }); }); if (!r) throw new Error('No encuentro esa entrada'); return r; }
  var yo = null, INC = { '1': [{ fecha: '03/11/2026 18:40', empleada: 'MB', texto: 'Colillas en la cama y olor a tabaco. 25 min ventilando.', etiquetas: 'Fuma', foto: '' }] };
  function cli(id) { var c = C.filter(function (x) { return x.id === id; })[0]; if (!c) throw new Error('No existe ese cliente'); return c; }
  function res(c, con) {
    c.visitas.sort(function (a, b) { return a.fecha - b.fecha; });
    var e = estadoBono(c.visitas); e.fechas = e.fechas.map(fc);
    var r = { id: c.id, codigo: ('000' + c.id).slice(-4), nombre: c.nombre, alias: c.alias, telefonos: c.telefonos.slice(), vip: c.vip, estado: c.estado, etiquetas: c.etiquetas.slice(),
      motivo: c.motivo, notas: c.notas, fechaAlta: f(c.fechaAlta), bono: e };
    if (con) {
      var u = c.visitas.slice(-1)[0];
      if (u) { r.ultimaVisita = f(u.fecha); r.diasDesdeUltima = Math.floor((new Date() - u.fecha) / 86400000); }
      r.visitas = c.visitas.map(function (v) { return { fecha: f(v.fecha), horas: v.horas, importe: v.importe, tipo: v.tipo, pagoExtra: v.pagoExtra, empleada: v.empleada }; }).reverse();
    }
    return r;
  }
  function dueña() { if (!yo || yo.rol !== 'dueña') throw new Error('Solo la dueña puede hacer esto'); }
  var API = {
    api_nombresUsuarias: function () { return usuarias.filter(function (u) { return u.activo; }).map(function (u) { return { nombre: u.nombre, admin: u.rol === 'dueña' }; }); },
    api_entrar: function (nom) { var u = usuarias.filter(function (x) { return x.nombre === nom; })[0]; yo = { token: 'demo', nombre: u.nombre, rol: u.rol, pinPorDefecto: false }; return yo; },
    api_siguienteCodigo: function () { return ('000' + (n + 1)).slice(-4); },
    api_buscar: function (t, tel, nom) { return buscarClientes(C, tel, nom, 15).map(function (r) { var x = res(r.cliente); x.telefonoEncontrado = r.telefono; x.fallos = r.fallos; return x; }); },
    api_cliente: function (t, id) { var r = res(cli(id), yo.rol === 'dueña'); if (yo.rol !== 'dueña') r.visitas = []; return r; },
    api_guardarCliente: function (t, x) {
      var tels = String(x.telefonos || '').split(/[,;\\/]+/).map(normalizarTelefono).filter(String);
      if (!String(x.nombre || '').trim() && !tels.length) throw new Error('Pon al menos un nombre o un teléfono');
      tels.forEach(function (tt) { C.forEach(function (o) { if (o.id !== x.id && o.telefonos.indexOf(tt) !== -1) throw new Error('El teléfono ' + tt + ' ya es de otro cliente: ' + o.nombre); }); });
      var c = x.id ? cli(x.id) : nuevo('', [], { fechaAlta: new Date() }, 0);
      c.nombre = String(x.nombre || '').trim(); c.alias = x.alias || ''; c.telefonos = tels; c.notas = x.notas || '';
      if (yo.rol === 'dueña') c.vip = !!x.vip;
      return c.id;
    },
    api_agregarVisita: function (t, id, v) {
      var c = cli(id), e = estadoBono(c.visitas);
      if (v.tipo === 'regalo' && !e.regaloPendiente) throw new Error('Este cliente aún no tiene regalo');
      if (v.tipo === 'promo' && e.regaloPendiente) throw new Error('Tiene el REGALO pendiente: marca "GRATIS" o "No"');
      var imp = v.tipo === 'regalo' ? 0 : Number(v.importe);
      if (isNaN(imp) || imp < 0) throw new Error('Importe no válido');
      var pv = prepararVisita(v, Date.now(), tab().habs, FESTIVOS_DEMO);
      c.visitas.push({ id: 'v' + (++vid), fecha: pv.fecha, estado: pv.estado, habitacion: v.habitacion, horas: Number(v.horas), importe: imp, tipo: v.tipo, pagoExtra: Number(v.pagoExtra || 0), empleada: yo.nombre });
      return true;
    },
    api_listaBonos: function () { return C.map(function (c) { return res(c); }).filter(function (c) { return c.bono.totalVisitas > 0; })
      .sort(function (a, b) { return b.bono.visitasBono - a.bono.visitasBono || a.nombre.localeCompare(b.nombre); }); },
    api_estadisticas: function () { dueña(); return C.map(function (c) { return res(c); }).sort(function (a, b) { return b.bono.totalVisitas - a.bono.totalVisitas; }).slice(0, 30); },
    api_duplicados: function () { dueña(); return buscarPosiblesDuplicados(C).map(function (p) { return { motivo: p.motivo, a: res(C[p.a]), b: res(C[p.b]) }; }); },
    api_fusionar: function (t, a, b) { dueña(); var A = cli(a), B = cli(b);
      B.telefonos.forEach(function (x) { if (A.telefonos.indexOf(x) === -1) A.telefonos.push(x); });
      A.alias = [A.alias, B.nombre].filter(String).join(' / '); A.visitas = A.visitas.concat(B.visitas); C.splice(C.indexOf(B), 1); return true; },
    api_importar: function () { throw new Error('En la demo no se importa. En la app de verdad sí.'); },
    api_datosPrueba: function () { return 'En la demo ya hay clientes inventados'; },
    api_vaciar: function () { throw new Error('En la demo no se borra'); },
    api_usuarias: function () { dueña(); return usuarias; },
    api_guardarUsuaria: function (t, nom, pin, rol, act) { dueña(); var u = usuarias.filter(function (x) { return x.nombre === nom; })[0];
      if (!nom) throw new Error('Falta el nombre'); if (u) { u.rol = rol; u.activo = act; } else usuarias.push({ nombre: nom, rol: rol, activo: act }); return true; },
    api_cambiarPinEmpleadas: function () { dueña(); return true; },
    api_incidencias: function (t, id) { return (INC[id] || []).map(function (i) { return { fecha: i.fecha, empleada: i.empleada, texto: i.texto, etiquetas: i.etiquetas,
      tieneFoto: !!i.foto, fotoUrl: yo.rol === 'dueña' && i.foto ? i.foto : '' }; }).reverse(); },
    api_agregarIncidencia: function (t, id, texto, et, foto) {
      if (String(texto || '').trim().length < 3) throw new Error('Escribe qué ha pasado (es obligatorio)');
      var c = cli(id); (INC[id] = INC[id] || []).push({ fecha: f(new Date()), empleada: yo.nombre, texto: texto, etiquetas: (et || []).join(', '),
        foto: foto && foto.datos ? 'data:image/jpeg;base64,' + foto.datos : '' });
      (et || []).forEach(function (e) { if (c.etiquetas.indexOf(e) === -1) c.etiquetas.push(e); }); return true; },
    api_tablero: function () { return tab(); },
    api_listaClientes: function () { return C.map(function (c) { return res(c); }); },
    api_nuevaEntrada: function (t, id, datos, v) { id = id || API.api_guardarCliente(t, datos); API.api_agregarVisita(t, id, v); return { id: String(id), tablero: tab() }; },
    api_llegada: function (t, id, hab, forzar) { var v = visita(id); if (v.estado !== 'reserva') throw new Error('Esa reserva ya no está pendiente');
      var h = hab || v.habitacion, f = habFisica(h); if (!f) throw new Error('Elige el número de habitación');
      var c = conflicto(tab(id).habs, f, v.horas, Date.now()); if (c && (c.duro || !forzar)) throw new Error(c.msg);
      v.habitacion = h; v.estado = 'dentro'; v.fecha = new Date(redondear5(Date.now())); return tab(); },
    api_salida: function (t, id) { var v = visita(id); v.estado = 'fuera'; v.salida = new Date(); v.limpiaHasta = new Date(Date.now() + MIN_LIMPIEZA * MI); return tab(); },
    api_limpieza: function (t, id, m) { var v = visita(id), base = Math.max(Date.now(), v.limpiaHasta ? v.limpiaHasta.getTime() : 0);
      v.limpiaHasta = new Date(m > 0 ? base + m * MI : Date.now()); return tab(); },
    api_anularReserva: function (t, id, pagada) { visita(id).estado = pagada ? 'novino' : 'anulada'; return tab(); },
    api_guardarFestivos: function (t, x) { dueña(); FESTIVOS_DEMO = String(x || '').split(/[\s,;]+/).filter(String); return FESTIVOS_DEMO; },
    api_guardarOrdenHoy: function (t, keys) { dueña(); ORDEN_HOY = { dia: inicioDia(Date.now()), keys: keys }; return tab(); },
    api_guardarOrden: function (t, o) { dueña(); ORDEN = ordenValido(o); return ORDEN; },
    api_estadoCliente: function (t, id, est, mot) { dueña(); if (est !== 'normal' && !String(mot || '').trim()) throw new Error('Pon el motivo');
      var c = cli(id); c.estado = est; c.motivo = mot || ''; return true; }
  };
  function R(ok, ko) {
    var r = { withSuccessHandler: function (fn) { return R(fn, ko); }, withFailureHandler: function (fn) { return R(ok, fn); } };
    Object.keys(API).forEach(function (k) { r[k] = function () { var a = arguments; setTimeout(function () {
      try { var x = API[k].apply(null, a); ok && ok(JSON.parse(JSON.stringify(x === undefined ? null : x))); } catch (e) { ko && ko(e); }
    }, 120); }; });
    return r;
  }
  window.google = { script: { run: R() } };
})();
`;

html = html.replace("<?!= [habFisica, conflicto, recomendar, ordenPantalla, esFestivo, pascua, horarioDelDia, fueraDeHorario, pasaDelCierre, normalizarTelefono, normalizarTexto, distanciaTelefono, coincideNombre, buscarClientes].map(String).join('\\n') ?>", '')
  .replace('var HORARIO = <?!= JSON.stringify(HORARIO) ?>, FESTIVOS = <?!= JSON.stringify(festivos_()) ?>;', 'var FESTIVOS = FESTIVOS_DEFECTO.slice();').replace('<?!= JSON.stringify(TARIFAS) ?>', 'TARIFAS').replace('<?!= JSON.stringify(HABITACIONES) ?>', 'HABITACIONES')
  .replace('<?!= JSON.stringify(ETIQUETAS) ?>', 'ETIQUETAS')
  .replace('<head>', '<head><title>Different Rooms (demo)</title>')
  .replace('<div id="vEntrar">', '<div style="background:#fff4d6;padding:8px;text-align:center;font-size:14px">DEMO: clientes inventados, lo que guardes se pierde al cerrar. Prueba 612345678 o "luis".</div><div id="vEntrar">')
  .replace('<script>', '<script>' + servidorFalso + '</script>\n<script>');
fs.writeFileSync(process.argv[2] || 'demo.html', html);
console.log('Demo creada:', process.argv[2] || 'demo.html');
