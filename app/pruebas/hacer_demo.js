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
      c.visitas.push({ fecha: v.fecha ? new Date(v.fecha + 'T12:00:00') : new Date(), horas: Number(v.horas), importe: imp, tipo: v.tipo, pagoExtra: Number(v.pagoExtra || 0), empleada: yo.nombre });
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

html = html.replace('<?!= JSON.stringify(TARIFAS) ?>', 'TARIFAS').replace('<?!= JSON.stringify(HABITACIONES) ?>', 'HABITACIONES')
  .replace('<?!= JSON.stringify(ETIQUETAS) ?>', 'ETIQUETAS')
  .replace('<head>', '<head><title>Different Rooms (demo)</title>')
  .replace('<div id="vEntrar">', '<div style="background:#fff4d6;padding:8px;text-align:center;font-size:14px">DEMO: clientes inventados, lo que guardes se pierde al cerrar. Prueba 612345678 o "luis".</div><div id="vEntrar">')
  .replace('<script>', '<script>' + servidorFalso + '</script>\n<script>');
fs.writeFileSync(process.argv[2] || 'demo.html', html);
console.log('Demo creada:', process.argv[2] || 'demo.html');
