/**
 * SERVIDOR (Google Apps Script). Guarda todo en la hoja de cálculo de la dueña.
 * Las empleadas NUNCA tienen acceso a la hoja: solo a la app, con su PIN.
 *
 * Hojas que crea:  CLIENTES · VISITAS · USUARIOS · REGISTRO · AVISOS_IMPORTACION
 */

var HOJAS = {
  CLIENTES: ['id', 'nombre', 'alias', 'telefonos', 'fechaAlta', 'vip', 'estado', 'etiquetas', 'motivo', 'notas', 'actualizado'],
  VISITAS: ['id', 'clienteId', 'fecha', 'horas', 'importe', 'tipo', 'pagoExtra', 'habitacion', 'empleada', 'creado', 'estado', 'salida', 'limpiaHasta'],
  USUARIOS: ['nombre', 'pin', 'rol', 'activo'],
  REGISTRO: ['fecha', 'usuaria', 'accion', 'detalle'],
  INCIDENCIAS: ['id', 'clienteId', 'fecha', 'empleada', 'texto', 'etiquetas', 'fotoId'],
  AVISOS_IMPORTACION: ['aviso']
};
var ESTADOS = ['normal', 'prohibido', 'rehabilitado'];
var ETIQUETAS = ['Remolón', 'Fuma', 'Sucio', 'Borracho', 'Roba', 'Otro'];
var HORAS_SESION = 6; // máximo que permite Google

/* ---------------- INSTALACIÓN (la dueña la ejecuta 1 vez desde el editor) ---------------- */

function instalar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(HOJAS).forEach(function (n) {
    var h = ss.getSheetByName(n) || ss.insertSheet(n);
    // cabecera siempre al día (si se añaden columnas nuevas, se ponen solas)
    h.getRange(1, 1, 1, HOJAS[n].length).setValues([HOJAS[n]]).setFontWeight('bold');
    h.setFrozenRows(1);
  });
  var u = ss.getSheetByName('USUARIOS');
  if (u.getLastRow() < 2) u.appendRow(['LOLA', hashPin_('0000'), 'dueña', true]);
  ss.getSheetByName('CLIENTES').getRange('D:D').setNumberFormat('@'); // teléfonos como texto
  return 'Instalado. Usuaria "LOLA" con PIN 0000: cámbialo en Ajustes.';
}

/* ---------------- WEB ---------------- */

function doGet() {
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('Different Rooms')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/* ---------------- ACCESO CON PIN ---------------- */

function hashPin_(pin) {
  var sal = PropertiesService.getScriptProperties().getProperty('SAL');
  if (!sal) { sal = Utilities.getUuid(); PropertiesService.getScriptProperties().setProperty('SAL', sal); }
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + '|' + pin);
  return b.map(function (x) { return ((x + 256) % 256).toString(16).padStart(2, '0'); }).join('');
}

function api_nombresUsuarias() {
  return leer_('USUARIOS').filter(function (u) { return u.activo === true || u.activo === 'TRUE'; })
    .sort(function (a, b) { return (b.rol === 'dueña') - (a.rol === 'dueña'); })
    .map(function (u) { return { nombre: u.nombre, admin: u.rol === 'dueña' }; });
}

function api_entrar(nombre, pin) {
  var cache = CacheService.getScriptCache();
  var claveFallos = 'fallos_' + nombre;
  var fallos = Number(cache.get(claveFallos) || 0);
  if (fallos >= 5) throw new Error('Demasiados intentos. Espera 15 minutos.');
  var u = leer_('USUARIOS').filter(function (x) {
    return x.nombre === nombre && (x.activo === true || x.activo === 'TRUE');
  })[0];
  // Empleadas: un PIN común para todas. Dueña: su PIN secreto.
  var pinBueno = u && (u.rol === 'dueña' ? u.pin : PropertiesService.getScriptProperties().getProperty('PIN_EMPLEADAS'));
  if (!u || !pinBueno || pinBueno !== hashPin_(String(pin))) {
    cache.put(claveFallos, String(fallos + 1), 15 * 60);
    throw new Error('PIN incorrecto');
  }
  cache.remove(claveFallos);
  var token = Utilities.getUuid();
  cache.put('s_' + token, JSON.stringify({ nombre: u.nombre, rol: u.rol }), HORAS_SESION * 3600);
  registrar_(u.nombre, 'entrar', '');
  return { token: token, nombre: u.nombre, rol: u.rol, pinPorDefecto: String(pin) === '0000' };
}

function sesion_(token, soloDueña) {
  var s = token && CacheService.getScriptCache().get('s_' + token);
  if (!s) throw new Error('SESION_CADUCADA');
  s = JSON.parse(s);
  if (soloDueña && s.rol !== 'dueña') throw new Error('Solo la dueña puede hacer esto');
  return s;
}

/* ---------------- LEER / ESCRIBIR HOJAS ---------------- */

/** Número de cliente: el siguiente al más alto (1, 2, 3...). */
function siguienteId_() {
  var max = 0;
  leer_('CLIENTES').forEach(function (c) { var n = Number(c.id); if (n > max) max = n; });
  return max + 1;
}

function hoja_(n) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n); }

function leer_(n) {
  var h = hoja_(n), cab = HOJAS[n];
  if (h.getLastRow() < 2) return [];
  return h.getRange(2, 1, h.getLastRow() - 1, cab.length).getValues().map(function (fila, i) {
    var o = { _fila: i + 2 };
    cab.forEach(function (c, j) { o[c] = fila[j]; });
    return o;
  });
}

function filaDe_(n, o) { return HOJAS[n].map(function (c) { return o[c] === undefined ? '' : o[c]; }); }

function registrar_(usuaria, accion, detalle) {
  hoja_('REGISTRO').appendRow([new Date(), usuaria, accion, String(detalle).slice(0, 500)]);
}

function conBloqueo_(fn) {
  var l = LockService.getScriptLock();
  l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}

function clientesConVisitas_() {
  var visitas = leer_('VISITAS');
  var porCliente = {};
  visitas.forEach(function (v) { (porCliente[v.clienteId] = porCliente[v.clienteId] || []).push(v); });
  return leer_('CLIENTES').map(function (c) {
    c.telefonos = String(c.telefonos || '').split(',').map(function (t) { return t.trim(); }).filter(String);
    c.etiquetas = String(c.etiquetas || '').split(',').map(function (t) { return t.trim(); }).filter(String);
    c.vip = c.vip === true || c.vip === 'TRUE';
    c.visitas = (porCliente[c.id] || []).sort(function (a, b) { return new Date(a.fecha) - new Date(b.fecha); });
    return c;
  });
}

/** Lo que se manda al móvil (fechas como texto, sin la fila interna). */
function resumen_(c, conVisitas) {
  var e = estadoBono(c.visitas);
  var r = {
    id: c.id, codigo: String(c.id).padStart(4, '0'), nombre: c.nombre, alias: c.alias, telefonos: c.telefonos, vip: c.vip,
    estado: c.estado || 'normal', etiquetas: c.etiquetas, motivo: c.motivo, notas: c.notas,
    fechaAlta: c.fechaAlta ? Utilities.formatDate(new Date(c.fechaAlta), 'Europe/Madrid', 'dd/MM/yyyy') : '',
    bono: e
  };
  e.fechas = (e.fechas || []).map(function (f) { return f ? Utilities.formatDate(new Date(f), 'Europe/Madrid', 'dd/MM/yy') : '?'; });
  if (conVisitas) {
    var ult = c.visitas.filter(function (v) { return v.fecha; }).slice(-1)[0];
    if (ult) {
      r.ultimaVisita = Utilities.formatDate(new Date(ult.fecha), 'Europe/Madrid', 'dd/MM/yyyy');
      r.diasDesdeUltima = Math.floor((new Date() - new Date(ult.fecha)) / 86400000);
    }
    r.visitas = c.visitas.map(function (v) {
      return { fecha: v.fecha ? Utilities.formatDate(new Date(v.fecha), 'Europe/Madrid', 'dd/MM/yyyy') : '?',
        horas: v.horas, importe: v.importe, tipo: v.tipo, pagoExtra: v.pagoExtra, habitacion: v.habitacion,
        empleada: v.empleada };
    }).reverse();
  }
  return r;
}

/* ---------------- API PARA LA APP ---------------- */

/** Nº que tendrá el próximo cliente nuevo (solo para enseñarlo; el de verdad se pone al guardar). */
function api_siguienteCodigo(token) {
  sesion_(token);
  return String(siguienteId_()).padStart(4, '0');
}

function api_buscar(token, telefono, nombre) {
  sesion_(token);
  var clientes = clientesConVisitas_();
  return buscarClientes(clientes, telefono, nombre, 15).map(function (r) {
    var x = resumen_(r.cliente, false);
    x.telefonoEncontrado = r.telefono;
    x.fallos = r.fallos;
    return x;
  });
}

function api_cliente(token, id) {
  var s = sesion_(token);
  var c = clientesConVisitas_().filter(function (x) { return String(x.id) === String(id); })[0];
  if (!c) throw new Error('No existe ese cliente');
  var r = resumen_(c, s.rol === 'dueña'); // el historial con fechas: solo la dueña
  if (s.rol !== 'dueña') r.visitas = [];
  return r;
}

function api_guardarCliente(token, datos) {
  var s = sesion_(token);
  return conBloqueo_(function () {
    var h = hoja_('CLIENTES');
    var tels = String(datos.telefonos || '').split(/[,;\/]+/).map(normalizarTelefono).filter(String);
    if (!String(datos.nombre || '').trim() && !tels.length) throw new Error('Pon al menos un nombre o un teléfono');
    var todos = leer_('CLIENTES');
    // Un teléfono no puede estar en dos clientes
    tels.forEach(function (t) {
      todos.forEach(function (o) {
        if (String(o.id) !== String(datos.id) && String(o.telefonos).split(',').map(function (x) { return x.trim(); }).indexOf(t) !== -1) {
          throw new Error('El teléfono ' + t + ' ya es de otro cliente: ' + o.nombre);
        }
      });
    });
    var actual = datos.id ? todos.filter(function (o) { return String(o.id) === String(datos.id); })[0] : null;
    var c = actual || { id: siguienteId_(), fechaAlta: new Date(), vip: false, estado: 'normal', etiquetas: '', motivo: '' };
    c.nombre = String(datos.nombre || '').trim();
    c.alias = String(datos.alias || '').trim();
    c.telefonos = tels.join(', ');
    c.notas = String(datos.notas || '');
    if (s.rol === 'dueña') c.vip = !!datos.vip;
    c.actualizado = new Date();
    if (actual) h.getRange(actual._fila, 1, 1, HOJAS.CLIENTES.length).setValues([filaDe_('CLIENTES', c)]);
    else h.appendRow(filaDe_('CLIENTES', c));
    registrar_(s.nombre, actual ? 'editar cliente' : 'nuevo cliente', c.nombre);
    return c.id;
  });
}

function api_agregarVisita(token, clienteId, v) {
  var s = sesion_(token);
  return conBloqueo_(function () {
    var c = clientesConVisitas_().filter(function (x) { return String(x.id) === String(clienteId); })[0];
    if (!c) throw new Error('No existe ese cliente');
    var e = estadoBono(c.visitas);
    if (v.tipo === 'regalo' && !e.regaloPendiente) throw new Error('Este cliente aún no tiene regalo');
    if (v.tipo === 'promo' && e.regaloPendiente) throw new Error('Tiene el REGALO pendiente: marca "GRATIS" o "No"');
    var horas = Number(v.horas), importe = v.tipo === 'regalo' ? 0 : Number(v.importe);
    if (!(horas >= 1 && horas <= 5)) throw new Error('Las horas van de 1 a 5');
    if (isNaN(importe) || importe < 0) throw new Error('Importe no válido');
    var pv = prepararVisita(v, Date.now(), v.modo === 'ahora' ? tableroAhora_().habs : [], festivos_());
    var fila = {
      id: Utilities.getUuid().slice(0, 8), clienteId: clienteId, estado: pv.estado,
      fecha: pv.fecha, horas: horas, importe: importe,
      tipo: v.tipo, pagoExtra: Number(v.pagoExtra || 0), habitacion: v.habitacion || '',
      empleada: s.nombre, creado: new Date()
    };
    hoja_('VISITAS').appendRow(filaDe_('VISITAS', fila));
    registrar_(s.nombre, 'visita', c.nombre + ' ' + horas + 'h ' + importe + '€ ' + v.tipo);
    return true;
  });
}

/* ---------------- TABLERO DE HABITACIONES ---------------- */

function ordenHab_() { return ordenValido(PropertiesService.getScriptProperties().getProperty('ORDEN_HAB')); }

/** Solo lo que importa para el tablero: lo de los 3 últimos días, reservas y gente dentro. */
function tableroAhora_(sinId) {
  var ahora = Date.now(), desde = ahora - 3 * 864e5, nombres = {};
  leer_('CLIENTES').forEach(function (c) { nombres[c.id] = c.nombre; });
  var vs = leer_('VISITAS').filter(function (v) {
    if (sinId && String(v.id) === String(sinId)) return false;
    return v.estado === 'reserva' || v.estado === 'dentro' || aMs(v.fecha) >= desde;
  }).map(function (v) { v.nombre = nombres[v.clienteId] || ''; v.fecha = aMs(v.fecha); v.salida = aMs(v.salida); v.limpiaHasta = aMs(v.limpiaHasta); delete v.creado; return v; });
  var t = tablero(vs, ahora, ordenHab_(), festivos_());
  t.ordenHoy = ordenHoy_(ahora);
  return t;
}
/** Orden de la lista Hoy movido a mano por la dueña: se queda siempre (hasta que lo mueva otra vez o pulse "orden automático"). */
function ordenHoy_(ahora) {
  try {
    var o = JSON.parse(PropertiesService.getScriptProperties().getProperty('ORDEN_HOY') || 'null');
    return o && Array.isArray(o.keys) ? o.keys : [];
  } catch (e) { return []; }
}
function api_guardarOrdenHoy(token, keys) {
  sesion_(token, true); // solo la dueña
  keys = (Array.isArray(keys) ? keys : []).map(String).filter(function (k) { return /^(v|h):[\w-]{1,40}$/.test(k); }).slice(0, 200);
  PropertiesService.getScriptProperties().setProperty('ORDEN_HOY', JSON.stringify({ keys: keys }));
  return tableroAhora_();
}

function api_tablero(token) { sesion_(token); return tableroAhora_(); }

function cambiarVisita_(token, id, fn, accion) {
  var s = sesion_(token);
  return conBloqueo_(function () {
    var v = leer_('VISITAS').filter(function (x) { return String(x.id) === String(id); })[0];
    if (!v) throw new Error('No encuentro esa entrada');
    fn(v);
    hoja_('VISITAS').getRange(v._fila, 1, 1, HOJAS.VISITAS.length).setValues([filaDe_('VISITAS', v)]);
    registrar_(s.nombre, accion, v.clienteId + ' hab ' + v.habitacion);
    return tableroAhora_();
  });
}

/** El cliente de una reserva ha llegado. hab: número si la reserva no lo tenía (ej. 'D4'). */
function api_llegada(token, id, hab, forzar) {
  return cambiarVisita_(token, id, function (v) {
    if (v.estado !== 'reserva') throw new Error('Esa reserva ya no está pendiente');
    if (hab) v.habitacion = hab;
    var f = habFisica(v.habitacion);
    if (!f) throw new Error('Elige el número de habitación');
    var c = conflicto(tableroAhora_(v.id).habs, f, v.horas, Date.now()); // sin contar esta misma reserva
    if (c && (c.duro || !forzar)) throw new Error(c.msg);
    v.estado = 'dentro'; v.fecha = new Date(redondear5(Date.now()));
  }, 'llegada');
}

function api_salida(token, id) {
  return cambiarVisita_(token, id, function (v) {
    if (v.estado !== 'dentro') throw new Error('Ese cliente no está dentro');
    v.estado = 'fuera'; v.salida = new Date(); v.limpiaHasta = new Date(Date.now() + MIN_LIMPIEZA * 6e4);
  }, 'salida');
}

/** minutos = 0 → ya está limpia · minutos > 0 → alargar la limpieza (ventilar). */
function api_limpieza(token, id, minutos) {
  return cambiarVisita_(token, id, function (v) {
    var base = Math.max(Date.now(), aMs(v.limpiaHasta) || 0);
    v.limpiaHasta = new Date(Number(minutos) > 0 ? base + Number(minutos) * 6e4 : Date.now());
  }, 'limpieza');
}

/** pagada = true → cuenta para su bono aunque no venga. */
function api_anularReserva(token, id, pagada) {
  return cambiarVisita_(token, id, function (v) {
    if (v.estado !== 'reserva') throw new Error('Esa reserva ya no está pendiente');
    v.estado = pagada ? 'novino' : 'anulada';
  }, 'no viene');
}

function festivos_() {
  var f = PropertiesService.getScriptProperties().getProperty('FESTIVOS');
  return f ? JSON.parse(f) : FESTIVOS_DEFECTO.slice();
}
function api_festivos(token) { sesion_(token); return festivos_(); }
function api_guardarFestivos(token, texto) {
  sesion_(token, true);
  var l = String(texto || '').split(/[\s,;]+/).filter(String);
  l.forEach(function (f) { if (!/^\d{2}\/\d{2}(\/\d{4})?$/.test(f)) throw new Error('Fecha mal escrita: ' + f + ' (pon 25/12 o 24/06/2026)'); });
  PropertiesService.getScriptProperties().setProperty('FESTIVOS', JSON.stringify(l));
  return l;
}

function api_guardarOrden(token, texto) {
  sesion_(token, true);
  var o = ordenValido(texto);
  var puesto = String(texto).toUpperCase().split(/[,;\s]+/).filter(String);
  if (puesto.length !== HAB_FISICAS.length || !HAB_FISICAS.every(function (h) { return puesto.indexOf(h) !== -1; }))
    throw new Error('Pon las 8 habitaciones, sin repetir: 1,2,3,4,5,6,7,B');
  PropertiesService.getScriptProperties().setProperty('ORDEN_HAB', o.join(','));
  return o;
}

/** Todos los clientes (resumen) para buscar EN EL MÓVIL, sin ir a Google en cada letra. */
function api_listaClientes(token) {
  sesion_(token);
  return clientesConVisitas_().map(function (c) { return resumen_(c, false); });
}

/** Entrada en UNA sola llamada (antes eran 2-3): crea el cliente si es nuevo, apunta la visita y devuelve el mapa. */
function api_nuevaEntrada(token, clienteId, datosCliente, v) {
  var id = clienteId || api_guardarCliente(token, datosCliente);
  api_agregarVisita(token, id, v);
  return { id: String(id), tablero: tableroAhora_() };
}

function api_listaBonos(token) {
  sesion_(token);
  return clientesConVisitas_().map(function (c) { return resumen_(c, false); })
    .filter(function (c) { return c.bono.totalVisitas > 0; })
    .sort(function (a, b) { return b.bono.visitasBono - a.bono.visitasBono || String(a.nombre).localeCompare(b.nombre); });
}

/* ---------------- SOLO DUEÑA ---------------- */

function api_estadisticas(token) {
  sesion_(token, true);
  return clientesConVisitas_().map(function (c) { return resumen_(c, false); })
    .sort(function (a, b) { return b.bono.totalVisitas - a.bono.totalVisitas; }).slice(0, 30);
}

function api_duplicados(token) {
  sesion_(token, true);
  var cs = clientesConVisitas_();
  return buscarPosiblesDuplicados(cs).slice(0, 100).map(function (p) {
    return { motivo: p.motivo, a: resumen_(cs[p.a], false), b: resumen_(cs[p.b], false) };
  });
}

/** Junta el cliente B dentro del A (teléfonos, apodos y visitas). No borra nada del historial. */
function api_fusionar(token, idA, idB) {
  var s = sesion_(token, true);
  return conBloqueo_(function () {
    var todos = leer_('CLIENTES');
    var a = todos.filter(function (x) { return String(x.id) === String(idA); })[0];
    var b = todos.filter(function (x) { return String(x.id) === String(idB); })[0];
    if (!a || !b) throw new Error('Cliente no encontrado');
    var tels = (String(a.telefonos) + ',' + String(b.telefonos)).split(',').map(function (t) { return t.trim(); })
      .filter(function (t, i, arr) { return t && arr.indexOf(t) === i; });
    a.telefonos = tels.join(', ');
    a.alias = [a.alias, b.nombre, b.alias].filter(String).join(' / ');
    a.notas = [a.notas, b.notas].filter(String).join(' | ');
    a.vip = a.vip === true || a.vip === 'TRUE' || b.vip === true || b.vip === 'TRUE';
    if (b.estado === 'prohibido') { a.estado = 'prohibido'; a.motivo = [a.motivo, b.motivo].filter(String).join(' | '); }
    a.actualizado = new Date();
    hoja_('CLIENTES').getRange(a._fila, 1, 1, HOJAS.CLIENTES.length).setValues([filaDe_('CLIENTES', a)]);
    var hv = hoja_('VISITAS');
    leer_('VISITAS').forEach(function (v) {
      if (String(v.clienteId) === String(idB)) hv.getRange(v._fila, 2).setValue(idA);
    });
    hoja_('CLIENTES').deleteRow(b._fila);
    registrar_(s.nombre, 'fusionar', b.nombre + ' → ' + a.nombre);
    return true;
  });
}

/**
 * Importa la hoja BONOS de verdad (la dueña pega el enlace de SU hoja de Google).
 * Los datos van de su hoja a su hoja: no salen de su cuenta.
 */
function api_importar(token, enlace) {
  var s = sesion_(token, true);
  return conBloqueo_(function () {
    if (hoja_('CLIENTES').getLastRow() > 1) throw new Error('Ya hay clientes. Para importar, las hojas CLIENTES y VISITAS tienen que estar vacías.');
    var origen = SpreadsheetApp.openByUrl(enlace);
    var hBonos = null, hCanc = null;
    origen.getSheets().forEach(function (h) {
      var n = normalizarTexto(h.getName());
      if (n.indexOf('bonos') === -1) return;
      if (n.indexOf('cancelad') !== -1) hCanc = hCanc || h; else hBonos = hBonos || h;
    });
    if (!hBonos) throw new Error('No encuentro una pestaña que se llame BONOS');
    function filas(h, nombreHoja) {
      if (!h || h.getLastRow() < 3) return [];
      var ancho = 2 + VISITAS_POR_BONO * 3 + 4 + 4;
      return h.getRange(3, 1, h.getLastRow() - 2, Math.min(ancho, h.getLastColumn())).getValues()
        .map(function (f, i) { while (f.length < ancho) f.push(''); return leerFilaBonos(f, i + 3, nombreHoja); })
        .filter(Boolean);
    }
    var r = prepararImportacion(filas(hCanc, 'BONOS CANCELADOS'), filas(hBonos, 'BONOS'));
    var filasC = [], filasV = [], ahora = new Date(), sig = siguienteId_();
    r.clientes.forEach(function (c) {
      var id = sig++;
      var primera = c.visitas.filter(function (v) { return v.fecha; })[0];
      filasC.push(filaDe_('CLIENTES', { id: id, nombre: c.nombre, alias: c.alias, telefonos: c.telefonos.join(', '),
        fechaAlta: primera ? primera.fecha : '', vip: false, estado: 'normal', etiquetas: '', motivo: '', notas: '', actualizado: ahora }));
      c.visitas.forEach(function (v) {
        filasV.push(filaDe_('VISITAS', { id: Utilities.getUuid().slice(0, 8), clienteId: id, fecha: v.fecha || '',
          horas: v.horas, importe: v.importe, tipo: v.tipo, pagoExtra: v.pagoExtra || 0, habitacion: '', empleada: 'importado', creado: ahora }));
      });
    });
    if (filasC.length) hoja_('CLIENTES').getRange(2, 1, filasC.length, HOJAS.CLIENTES.length).setValues(filasC);
    if (filasV.length) hoja_('VISITAS').getRange(2, 1, filasV.length, HOJAS.VISITAS.length).setValues(filasV);
    var ha = hoja_('AVISOS_IMPORTACION');
    if (ha.getLastRow() > 1) ha.getRange(2, 1, ha.getLastRow() - 1, 1).clearContent();
    if (r.avisos.length) ha.getRange(2, 1, r.avisos.length, 1).setValues(r.avisos.map(function (a) { return [a]; }));
    registrar_(s.nombre, 'importar', filasC.length + ' clientes, ' + filasV.length + ' visitas');
    return { clientes: filasC.length, visitas: filasV.length, avisos: r.avisos.slice(0, 50), totalAvisos: r.avisos.length,
      duplicados: r.posiblesDuplicados.length };
  });
}

/** Rellena con ~900 clientes INVENTADOS para probar. Solo si está vacío. */
function api_datosPrueba(token) {
  var s = sesion_(token, true);
  return conBloqueo_(function () {
    if (hoja_('CLIENTES').getLastRow() > 1) throw new Error('Ya hay clientes: no meto datos de prueba encima.');
    var nombres = ['Antonio', 'Luis', 'Pepe', 'Juan', 'Carlos', 'Javier', 'Miguel', 'David', 'José', 'Manolo', 'Paco',
      'Federico', 'Ángel', 'Sergio', 'Pablo', 'Laura', 'Marta', 'Sara', 'Lucía', 'Elena'];
    var apodos = ['Madrugador', 'Preguntón', 'Moto', 'Gafas', 'Barba', 'Alto', 'Calvo', 'Rubio', 'Taxi', 'Prisas', ''];
    var tipos = ['Standard', 'Standard', 'Standard', 'Básica', 'Premium'], horasPosibles = [1, 1, 2, 2, 2, 3, 4];
    var filasC = [], filasV = [], usados = {}, ahora = new Date();
    for (var i = 0; i < 900; i++) {
      var id = i + 1, tels = [];
      var nTel = Math.random() < 0.05 ? 2 + Math.floor(Math.random() * 4) : 1;
      while (tels.length < nTel) {
        var t = '6' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
        if (!usados[t]) { usados[t] = 1; tels.push(t); }
      }
      var estado = Math.random() < 0.04 ? 'prohibido' : (Math.random() < 0.02 ? 'rehabilitado' : 'normal');
      filasC.push(filaDe_('CLIENTES', { id: id,
        nombre: nombres[i % nombres.length] + ' ' + apodos[i % apodos.length] + ' Prueba' + (i > 40 ? ' ' + i : ''),
        alias: '', telefonos: tels.join(', '), fechaAlta: new Date(2024, i % 12, 1 + (i % 28)),
        vip: Math.random() < 0.03, estado: estado, etiquetas: estado !== 'normal' ? 'Fuma' : (Math.random() < 0.05 ? 'Remolón' : ''),
        motivo: estado !== 'normal' ? 'Prueba: dejó colillas' : '', notas: '', actualizado: ahora }));
      var n = Math.floor(Math.random() * 24), cuenta = 0;
      for (var k = 0; k < n; k++) {
        var tipoHab = tipos[Math.floor(Math.random() * tipos.length)], h = horasPosibles[Math.floor(Math.random() * horasPosibles.length)];
        var regalo = cuenta === 10;
        filasV.push(filaDe_('VISITAS', { id: 'v' + i + '_' + k, clienteId: id, fecha: new Date(2026, 0, 1 + k * 7 + (i % 5)),
          horas: h, importe: regalo ? 0 : precio(tipoHab, h), tipo: regalo ? 'regalo' : 'promo',
          pagoExtra: 0, habitacion: '', empleada: 'prueba', creado: ahora }));
        cuenta = regalo ? 0 : cuenta + 1;
      }
    }
    hoja_('CLIENTES').getRange(2, 1, filasC.length, HOJAS.CLIENTES.length).setValues(filasC);
    if (filasV.length) hoja_('VISITAS').getRange(2, 1, filasV.length, HOJAS.VISITAS.length).setValues(filasV);
    registrar_(s.nombre, 'datos de prueba', filasC.length + ' clientes');
    return filasC.length + ' clientes inventados y ' + filasV.length + ' visitas';
  });
}

/** Borra TODOS los clientes y visitas (para quitar los de prueba antes de importar los reales). */
function api_vaciar(token, confirmacion) {
  var s = sesion_(token, true);
  if (confirmacion !== 'BORRAR') throw new Error('Escribe BORRAR para confirmar');
  return conBloqueo_(function () {
    ['CLIENTES', 'VISITAS'].forEach(function (n) {
      var h = hoja_(n);
      if (h.getLastRow() > 1) h.deleteRows(2, h.getLastRow() - 1);
    });
    registrar_(s.nombre, 'vaciar', 'clientes y visitas');
    return true;
  });
}

function api_usuarias(token) {
  sesion_(token, true);
  return leer_('USUARIOS').map(function (u) { return { nombre: u.nombre, rol: u.rol, activo: u.activo === true || u.activo === 'TRUE' }; });
}

function api_guardarUsuaria(token, nombre, pin, rol, activo) {
  var s = sesion_(token, true);
  return conBloqueo_(function () {
    nombre = String(nombre || '').trim();
    if (!nombre) throw new Error('Falta el nombre');
    if (pin && !/^\d{4,6}$/.test(String(pin))) throw new Error('El PIN debe tener de 4 a 6 números');
    if (['dueña', 'empleada'].indexOf(rol) === -1) rol = 'empleada';
    var u = leer_('USUARIOS').filter(function (x) { return x.nombre === nombre; })[0];
    if (rol === 'dueña' && !u && !pin) throw new Error('Una administradora nueva necesita un PIN privado');
    if (rol === 'empleada') pin = ''; // las empleadas usan el PIN común
    var fila = [nombre, pin ? hashPin_(String(pin)) : (u ? u.pin : ''), rol, !!activo];
    if (u) hoja_('USUARIOS').getRange(u._fila, 1, 1, 4).setValues([fila]);
    else hoja_('USUARIOS').appendRow(fila);
    registrar_(s.nombre, 'usuaria', nombre + ' (' + rol + (activo ? '' : ', desactivada') + ')');
    return true;
  });
}

/** Cambia el PIN común de todas las empleadas (p. ej. si una deja de trabajar). */
function api_cambiarPinEmpleadas(token, pin) {
  var s = sesion_(token, true);
  if (!/^\d{4,6}$/.test(String(pin))) throw new Error('El PIN debe tener de 4 a 6 números');
  PropertiesService.getScriptProperties().setProperty('PIN_EMPLEADAS', hashPin_(String(pin)));
  registrar_(s.nombre, 'cambiar PIN empleadas', '');
  return true;
}

/* ---------------- INCIDENCIAS ---------------- */

function carpetaFotos_() {
  var nombre = 'DIFFERENT ROOMS - fotos incidencias (privado)';
  var it = DriveApp.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : DriveApp.createFolder(nombre);
}

/** Cualquier usuaria apunta una incidencia. Texto obligatorio; foto opcional (ya reducida en el móvil). */
function api_agregarIncidencia(token, clienteId, texto, etiquetas, foto) {
  var s = sesion_(token);
  texto = String(texto || '').trim();
  if (texto.length < 3) throw new Error('Escribe qué ha pasado (es obligatorio)');
  etiquetas = (etiquetas || []).filter(function (e) { return ETIQUETAS.indexOf(e) !== -1 || /^Otro: /.test(e); })
    .map(function (e) { return String(e).replace(/,/g, ' ').slice(0, 60); });
  return conBloqueo_(function () {
    var c = leer_('CLIENTES').filter(function (x) { return String(x.id) === String(clienteId); })[0];
    if (!c) throw new Error('No existe ese cliente');
    var fotoId = '';
    if (foto && foto.datos) {
      if (foto.datos.length > 8000000) throw new Error('La foto es demasiado grande');
      var blob = Utilities.newBlob(Utilities.base64Decode(foto.datos), foto.tipo || 'image/jpeg',
        'cliente' + c.id + '_' + Utilities.formatDate(new Date(), 'Europe/Madrid', 'yyyyMMdd_HHmm') + '.jpg');
      fotoId = carpetaFotos_().createFile(blob).getId();
    }
    hoja_('INCIDENCIAS').appendRow(filaDe_('INCIDENCIAS', { id: Utilities.getUuid().slice(0, 8), clienteId: c.id, fecha: new Date(),
      empleada: s.nombre, texto: texto.slice(0, 2000), etiquetas: etiquetas.join(', '), fotoId: fotoId }));
    // Las etiquetas se suman a la ficha del cliente
    var actuales = String(c.etiquetas || '').split(',').map(function (x) { return x.trim(); }).filter(String);
    etiquetas.forEach(function (e) { if (actuales.indexOf(e) === -1) actuales.push(e); });
    hoja_('CLIENTES').getRange(c._fila, HOJAS.CLIENTES.indexOf('etiquetas') + 1).setValue(actuales.join(', '));
    registrar_(s.nombre, 'incidencia', c.nombre + ': ' + texto.slice(0, 80));
    return true;
  });
}

/** Incidencias de un cliente. La foto solo la ve la dueña. */
function api_incidencias(token, clienteId) {
  var s = sesion_(token);
  return leer_('INCIDENCIAS').filter(function (i) { return String(i.clienteId) === String(clienteId); })
    .map(function (i) {
      return { fecha: Utilities.formatDate(new Date(i.fecha), 'Europe/Madrid', 'dd/MM/yyyy HH:mm'), empleada: i.empleada, texto: i.texto,
        etiquetas: String(i.etiquetas || ''), tieneFoto: !!i.fotoId,
        fotoUrl: s.rol === 'dueña' && i.fotoId ? 'https://drive.google.com/file/d/' + i.fotoId + '/view' : '' };
    }).reverse();
}

/** Solo la dueña: prohibir, rehabilitar o dejar normal, con motivo. Queda en el REGISTRO. */
function api_estadoCliente(token, clienteId, estado, motivo) {
  var s = sesion_(token, true);
  if (ESTADOS.indexOf(estado) === -1) throw new Error('Estado no válido');
  if (estado !== 'normal' && !String(motivo || '').trim()) throw new Error('Pon el motivo');
  return conBloqueo_(function () {
    var c = leer_('CLIENTES').filter(function (x) { return String(x.id) === String(clienteId); })[0];
    if (!c) throw new Error('No existe ese cliente');
    registrar_(s.nombre, 'cambio estado', c.nombre + ': ' + c.estado + ' → ' + estado + ' (' + motivo + ')');
    var h = hoja_('CLIENTES');
    h.getRange(c._fila, HOJAS.CLIENTES.indexOf('estado') + 1).setValue(estado);
    h.getRange(c._fila, HOJAS.CLIENTES.indexOf('motivo') + 1).setValue(String(motivo || ''));
    return true;
  });
}
