/**
 * LÓGICA PURA (sin Google). Se puede probar fuera con Node.
 * Teléfonos, búsqueda de parecidos, bonos e importación de la hoja BONOS.
 */

var VISITAS_POR_BONO = 10;

/** Tarifas para 2 personas (del documento de requisitos). Horas: 1 a 5, de media en media. */
var TARIFAS = {
  'Básica':   { 1: 20, 1.5: 25, 2: 25, 2.5: 30, 3: 35, 3.5: 40, 4: 45, 4.5: 50, 5: 55 },
  'Standard': { 1: 25, 1.5: 30, 2: 30, 2.5: 35, 3: 40, 3.5: 45, 4: 50, 4.5: 55, 5: 60 },
  'Premium':  { 1: 30, 1.5: 35, 2: 40, 2.5: 45, 3: 50, 3.5: 55, 4: 60, 4.5: 65, 5: 70 }
};

/** Habitaciones del local y su tipo. */
var HABITACIONES = { 'B': 'Básica', '1': 'Standard', '2': 'Standard', '3': 'Standard', '4': 'Standard',
  '5': 'Standard', '6': 'Standard', '7': 'Premium' };

function precio(tipo, horas) {
  var t = TARIFAS[tipo];
  return t && t[Number(horas)] !== undefined ? t[Number(horas)] : null;
}

/** Deja solo los números. Quita el prefijo de España (+34 / 0034). */
function normalizarTelefono(t) {
  if (t === null || t === undefined) return '';
  var s = String(t).replace(/\.0+$/, '').replace(/\D/g, '');
  if (s.length === 13 && s.indexOf('0034') === 0) s = s.slice(4);
  if (s.length === 11 && s.indexOf('34') === 0) s = s.slice(2);
  return s;
}

/** Minúsculas y sin tildes, para comparar nombres. */
function normalizarTexto(t) {
  return String(t || '').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ').trim();
}

/**
 * Cuántos "fallos" hay entre dos números:
 * un dígito cambiado, dos dígitos girados, uno de más o uno de menos = 1 fallo.
 */
function distanciaTelefono(a, b) {
  var n = a.length, m = b.length, i, j;
  if (Math.abs(n - m) > 2) return 99;
  var d = [];
  for (i = 0; i <= n; i++) { d[i] = [i]; }
  for (j = 0; j <= m; j++) { d[0][j] = j; }
  for (i = 1; i <= n; i++) {
    for (j = 1; j <= m; j++) {
      var coste = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + coste);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[n][m];
}

/** ¿El nombre/apodo del cliente contiene todas las palabras buscadas? */
function coincideNombre(cliente, texto) {
  var q = normalizarTexto(texto);
  if (!q) return false;
  var donde = normalizarTexto((cliente.nombre || '') + ' ' + (cliente.alias || ''));
  return q.split(' ').every(function (p) { return donde.indexOf(p) !== -1; });
}

/**
 * Busca clientes.
 *  - Si hay teléfono: exactos primero, luego parecidos (1 o 2 fallos).
 *  - Si hay nombre: filtra/ordena por nombre.
 * Devuelve [{cliente, telefono, fallos, nombreCoincide}] ordenado del más probable al menos.
 */
function buscarClientes(clientes, telefono, nombre, maximo) {
  maximo = maximo || 10;
  var tel = normalizarTelefono(telefono);
  var res = [];
  // 1-5 cifras = es un Nº DE CLIENTE, no un teléfono
  var cod = /^\d{1,5}$/.test(String(telefono || '').replace(/\D/g, '')) ? Number(String(telefono).replace(/\D/g, '')) : 0;
  clientes.forEach(function (c) {
    if (cod) {
      if (Number(c.id) === cod) res.push({ cliente: c, telefono: (c.telefonos || [])[0] || '', fallos: 0, nombreCoincide: false });
      return;
    }
    var nombreOk = nombre ? coincideNombre(c, nombre) : false;
    if (tel.length >= 6) {
      var mejor = null;
      (c.telefonos || []).forEach(function (t) {
        var f = distanciaTelefono(tel, normalizarTelefono(t));
        if (!mejor || f < mejor.fallos) mejor = { telefono: t, fallos: f };
      });
      if (mejor && (mejor.fallos <= 1 || (mejor.fallos === 2 && (nombreOk || !nombre)))) {
        if (nombre && !nombreOk && mejor.fallos > 0) return; // parecido pero el nombre no cuadra
        res.push({ cliente: c, telefono: mejor.telefono, fallos: mejor.fallos, nombreCoincide: nombreOk });
      }
    } else if (nombreOk) {
      res.push({ cliente: c, telefono: (c.telefonos || [])[0] || '', fallos: null, nombreCoincide: true });
    }
  });
  res.sort(function (x, y) {
    var fx = x.fallos === null ? 0 : x.fallos, fy = y.fallos === null ? 0 : y.fallos;
    if (fx !== fy) return fx - fy;
    if (x.nombreCoincide !== y.nombreCoincide) return x.nombreCoincide ? -1 : 1;
    return String(x.cliente.nombre).localeCompare(String(y.cliente.nombre));
  });
  return res.slice(0, maximo);
}

/**
 * Estado del bono a partir de las visitas del cliente (ordenadas por fecha).
 * visita = {fecha, horas, importe, tipo: 'promo' | 'sinpromo' | 'regalo', pagoExtra}
 * Color: '' normal, 'lila' = 9 visitas, 'verde' = 10 (la próxima es gratis).
 */
function estadoBono(visitas) {
  var ciclo = [], ciclosCompletados = 0, totalGastado = 0, totalVisitas = 0;
  (visitas || []).forEach(function (v) {
    if (v.estado === 'reserva' || v.estado === 'anulada') return; // aún no ha venido / no vino
    totalVisitas++;
    totalGastado += Number(v.importe || 0) + Number(v.pagoExtra || 0);
    if (v.tipo === 'regalo') { ciclosCompletados++; ciclo = []; return; }
    if (v.tipo === 'promo' && ciclo.length < VISITAS_POR_BONO) ciclo.push(v);
  });
  var n = ciclo.length;
  var suma = ciclo.reduce(function (s, v) { return s + Number(v.importe || 0); }, 0);
  var horas = ciclo.reduce(function (s, v) { return s + Number(v.horas || 0); }, 0);
  return {
    visitasBono: n,
    faltan: VISITAS_POR_BONO - n,
    regaloPendiente: n >= VISITAS_POR_BONO,
    color: n >= VISITAS_POR_BONO ? 'verde' : (n === VISITAS_POR_BONO - 1 ? 'lila' : ''),
    valorRegalo: n >= VISITAS_POR_BONO ? Math.round(suma / VISITAS_POR_BONO * 100) / 100 : null,
    horasRegalo: n >= VISITAS_POR_BONO ? Math.round(horas / VISITAS_POR_BONO * 100) / 100 : null,
    ciclosCompletados: ciclosCompletados,
    totalVisitas: totalVisitas,
    totalGastado: totalGastado,
    fechas: ciclo.map(function (v) { return v.fecha; })
  };
}

/* ---------------- IMPORTAR LA HOJA "BONOS" ---------------- */

function esFecha(x) { return Object.prototype.toString.call(x) === '[object Date]' && !isNaN(x); }

/**
 * Convierte una fecha de la hoja. Si viene como texto "10-11" (sin año),
 * deduce el año por la visita anterior. Devuelve {fecha, aviso}.
 */
function leerFecha(valor, anterior) {
  if (esFecha(valor)) return { fecha: valor, aviso: null };
  if (valor === null || valor === undefined || valor === '') return { fecha: null, aviso: null };
  var m = String(valor).trim().match(/^(\d{1,2})[-\/.](\d{1,2})(?:[-\/.](\d{2,4}))?$/);
  if (!m) return { fecha: null, aviso: 'Fecha que no se entiende: "' + valor + '"' };
  var dia = +m[1], mes = +m[2], anio;
  if (m[3]) {
    anio = +m[3]; if (anio < 100) anio += 2000;
  } else {
    anio = anterior ? anterior.getFullYear() : new Date().getFullYear();
    if (anterior && mes < anterior.getMonth() + 1) anio++;
  }
  return { fecha: new Date(anio, mes - 1, dia), aviso: m[3] ? null : 'Fecha sin año "' + valor + '" → puesto ' + anio };
}

function leerNumero(x) {
  if (x === null || x === undefined || x === '') return null;
  if (esFecha(x)) return NaN;
  var n = Number(String(x).replace(',', '.'));
  return isNaN(n) ? NaN : n;
}

/**
 * Lee una fila de BONOS / BONOS CANCELADOS.
 * Columnas: A nombre, B teléfono, luego 10 x (fecha, horas, importe) desde C,
 * 4 de totales/medias (las calculamos nosotros), y RESERVA GRATUITA (fecha, horas, importe, pago extra).
 */
function leerFilaBonos(fila, numFila, nombreHoja) {
  var avisos = [];
  var nombre = String(fila[0] || '').trim();
  var telefono = normalizarTelefono(fila[1]);
  var visitas = [], anterior = null;
  for (var k = 0; k < VISITAS_POR_BONO; k++) {
    var c = 2 + k * 3;
    var f = fila[c], h = fila[c + 1], imp = fila[c + 2];
    if ((f === null || f === '' || f === undefined) && (h === null || h === '' || h === undefined) &&
        (imp === null || imp === '' || imp === undefined)) continue;
    var lf = leerFecha(f, anterior);
    if (lf.aviso) avisos.push(lf.aviso);
    var horas = leerNumero(h), importe = leerNumero(imp);
    if (isNaN(horas)) { avisos.push('Visita ' + (k + 1) + ': en HORAS hay algo raro (' + h + ')'); horas = null; }
    if (isNaN(importe)) { avisos.push('Visita ' + (k + 1) + ': en IMPORTE hay algo raro (' + imp + ')'); importe = null; }
    if (horas === null || importe === null) avisos.push('Visita ' + (k + 1) + ': faltan horas o importe');
    if (lf.fecha) anterior = lf.fecha;
    visitas.push({ fecha: lf.fecha, horas: horas, importe: importe, tipo: 'promo', pagoExtra: 0 });
  }
  var g = 2 + VISITAS_POR_BONO * 3 + 4; // columna de RESERVA GRATUITA
  var regalo = null;
  if (fila[g] || fila[g + 1] || fila[g + 2]) {
    var rf = leerFecha(fila[g], anterior);
    if (rf.aviso) avisos.push('Regalo: ' + rf.aviso);
    regalo = {
      fecha: rf.fecha, horas: leerNumero(fila[g + 1]) || 0, importe: 0,
      tipo: 'regalo', pagoExtra: leerNumero(fila[g + 3]) || 0
    };
    if (isNaN(regalo.pagoExtra)) regalo.pagoExtra = 0;
  }
  if (!nombre && !telefono && !visitas.length) return null; // fila vacía
  if (!telefono) avisos.push('Sin teléfono');
  return {
    nombre: nombre, telefono: telefono, visitas: visitas, regalo: regalo,
    avisos: avisos.map(function (a) { return nombreHoja + ' fila ' + numFila + ' (' + (nombre || 'sin nombre') + '): ' + a; })
  };
}

/**
 * Junta BONOS CANCELADOS (ciclos ya terminados) + BONOS (ciclo actual).
 * Mismo teléfono exacto = mismo cliente. Lo demás NO se junta solo:
 * se devuelve una lista de "posibles duplicados" para que la dueña decida.
 */
function prepararImportacion(filasCancelados, filasBonos) {
  var porTel = {}, clientes = [], avisos = [];
  function añadir(f) {
    var c = f.telefono ? porTel[f.telefono] : null;
    if (!c) {
      c = { nombre: f.nombre, alias: '', telefonos: f.telefono ? [f.telefono] : [], visitas: [] };
      clientes.push(c);
      if (f.telefono) porTel[f.telefono] = c;
    } else if (f.nombre && normalizarTexto(f.nombre) !== normalizarTexto(c.nombre)) {
      if (normalizarTexto(c.alias).indexOf(normalizarTexto(f.nombre)) === -1) {
        c.alias = (c.alias ? c.alias + ' / ' : '') + f.nombre;
      }
    }
    c.visitas = c.visitas.concat(f.visitas);
    if (f.regalo) c.visitas.push(f.regalo);
    avisos = avisos.concat(f.avisos);
  }
  filasCancelados.forEach(añadir);
  filasBonos.forEach(añadir);
  return { clientes: clientes, avisos: avisos, posiblesDuplicados: buscarPosiblesDuplicados(clientes) };
}

/** Parejas de clientes distintos con teléfonos a 1 fallo o con el mismo nombre exacto. */
function buscarPosiblesDuplicados(clientes) {
  var pares = [], vistos = {};
  var lista = [];
  clientes.forEach(function (c, i) {
    (c.telefonos || []).forEach(function (t) { lista.push({ i: i, t: normalizarTelefono(t) }); });
  });
  for (var a = 0; a < lista.length; a++) {
    for (var b = a + 1; b < lista.length; b++) {
      if (lista[a].i === lista[b].i) continue;
      if (Math.abs(lista[a].t.length - lista[b].t.length) > 1) continue;
      if (distanciaTelefono(lista[a].t, lista[b].t) === 1) {
        var k = Math.min(lista[a].i, lista[b].i) + '-' + Math.max(lista[a].i, lista[b].i);
        if (!vistos[k]) { vistos[k] = 1; pares.push({ a: lista[a].i, b: lista[b].i, motivo: 'Teléfonos casi iguales' }); }
      }
    }
  }
  var porNombre = {};
  clientes.forEach(function (c, i) {
    var n = normalizarTexto(c.nombre);
    if (!n) return;
    if (porNombre[n] !== undefined) {
      var k = porNombre[n] + '-' + i;
      if (!vistos[k]) { vistos[k] = 1; pares.push({ a: porNombre[n], b: i, motivo: 'Mismo nombre' }); }
    } else porNombre[n] = i;
  });
  return pares;
}

/* ================= TABLERO: cómo están las habitaciones AHORA ================= */
var HAB_FISICAS = ['1', '2', '3', '4', '5', '6', '7', 'B'];
var ORDEN_DEFECTO = ['2', '5', '3', '6', '4', '1', '7', 'B']; // orden de los termos (Lola)
var NOMBRE_HAB = { '1': 'Diván', '2': 'Diván', '3': 'Columpio', '4': 'Diván', '5': 'Diván', '6': 'Columpio', '7': 'Premium', 'B': 'Básica' };
var MIN_LIMPIEZA = 15;     // minutos de limpieza tras salir
var MIN_AVISO = 15;        // azul fosforito cuando le quedan menos de esto
var HORA_CAMBIO_DIA = 6;   // "hoy" va de 6:00 a 6:00 (la noche cuenta como el mismo día)

/** 'D4' → '4', 'E3' → '3', '7' → '7', 'B' → 'B', 'E' / 'D' / 'C' (sin número) → '' */
function habFisica(c) {
  c = String(c || '').toUpperCase().replace(/\s/g, '');
  var m = c.match(/^[EDC]?([1-6])$/);
  if (m) return m[1];
  return c === '7' || c === 'B' ? c : '';
}

function aMs(x) {
  if (x === '' || x === null || x === undefined) return null;
  var n = x instanceof Date ? x.getTime() : (typeof x === 'number' ? x : new Date(x).getTime());
  return isNaN(n) ? null : n;
}

/** Las horas van de 5 en 5 (15:35, 15:40…), como en la hoja. */
function redondear5(ms) { return Math.round(ms / 3e5) * 3e5; }

function inicioDia(ahora) {
  var d = new Date(ahora);
  if (d.getHours() < HORA_CAMBIO_DIA) d.setDate(d.getDate() - 1);
  d.setHours(HORA_CAMBIO_DIA, 0, 0, 0);
  return d.getTime();
}

/** Orden en que se llenan las habitaciones (por los termos). Si no es válido, el normal. */
function ordenValido(o) {
  var l = (Array.isArray(o) ? o : String(o || '').split(/[,;\s]+/)).map(function (x) { return String(x).toUpperCase().trim(); }).filter(String);
  var ok = l.length === HAB_FISICAS.length && HAB_FISICAS.every(function (h) { return l.indexOf(h) !== -1; });
  l = ok ? l : ORDEN_DEFECTO.slice();
  return l.filter(function (h) { return h !== 'B'; }).concat('B'); // la B SIEMPRE la última opción (Lola)
}

/**
 * visitas: [{id, clienteId, nombre, fecha, horas, habitacion, estado, salida, limpiaHasta, tipo}]
 * estado: 'reserva' (no ha llegado) · 'dentro' · 'fuera' (o vacío) · 'anulada'
 * Devuelve colores: libre (blanco) · ocupada (azul) · acaba (azul fosforito) · reservada (rojo) · limpieza (amarillo)
 */
/** Grupos que comparten termo (dicho por Lola): 2-3-4 y 5-6. La 1, la 7 y la B van solas.
 * Si una se está limpiando, baja al final de su grupo y las libres de su grupo suben a su sitio.
 * La B nunca sube: siempre es la última opción. */
var TERMOS = [['2', '3', '4'], ['5', '6'], ['1', 'B']];
function cambiarPorLimpieza(habs) {
  var por = {}; habs.forEach(function (h) { por[h.hab] = h; });
  TERMOS.forEach(function (g) {
    var miembros = g.map(function (n) { return por[n]; }).filter(function (h) { return h && h.hab !== 'B' && (h.color === 'libre' || h.color === 'limpieza'); });
    var sitios = miembros.map(function (h) { return h.prioridad; }).sort(function (a, b) { return a - b; });
    miembros.sort(function (a, b) { return (a.color === 'limpieza') - (b.color === 'limpieza') || a.prioridad - b.prioridad; })
      .forEach(function (h, i) { h.prioridad = sitios[i]; });
  });
  return habs;
}
/** Orden para pintar (cuadros y lista Hoy): 1º ocupadas (por hora de entrada) · 2º libres y limpiando (orden termos) · 3º reservadas (por hora). */
function ordenPantalla(habs) {
  var grupo = function (h) { return h.color === 'ocupada' || h.color === 'acaba' ? 0 : h.color === 'reservada' ? 2 : 1; };
  var clave = function (h) { var g = grupo(h); return g === 0 ? h.visita.entra : g === 2 ? h.reserva.entra : h.prioridad; };
  return habs.slice().sort(function (a, b) { return grupo(a) - grupo(b) || clave(a) - clave(b); });
}
function tablero(visitas, ahora, orden, festivos) {
  ahora = aMs(ahora); orden = ordenValido(orden);
  var ini = inicioDia(ahora), fin = ini + 864e5;
  var vs = (visitas || []).filter(function (v) { return v.estado !== 'anulada' && v.estado !== 'novino'; }).map(function (v) {
    var e = aMs(v.fecha), estado = v.estado || 'fuera';
    var x = { id: String(v.id), clienteId: String(v.clienteId), nombre: v.nombre || '', hab: String(v.habitacion || ''),
      fisica: habFisica(v.habitacion), estado: estado, entra: e, horas: Number(v.horas || 0), sale: e + Number(v.horas || 0) * 36e5,
      salida: aMs(v.salida), limpiaHasta: aMs(v.limpiaHasta), tipo: v.tipo || '' };
    var hd = horarioDelDia(new Date(e), festivos), cierre = new Date(e); cierre.setHours(0, hd.cierre || 24 * 60, 0, 0);
    if (hd.cierre && x.sale > cierre.getTime()) x.sale = cierre.getTime(); // como mucho a la hora de cierre
    x.color = estado === 'reserva' ? 'reservada' : estado === 'dentro' ? (x.sale - ahora <= MIN_AVISO * 6e4 ? 'acaba' : 'ocupada') : 'fuera';
    return x;
  }).filter(function (v) { return v.entra !== null; });
  var porEntrada = function (a, b) { return a.entra - b.entra; };
  var habs = HAB_FISICAS.map(function (h) {
    var mias = vs.filter(function (v) { return v.fisica === h; });
    var dentro = mias.filter(function (v) { return v.estado === 'dentro'; }).sort(porEntrada).pop() || null;
    var reservas = mias.filter(function (v) { return v.estado === 'reserva' && v.entra >= ini && v.entra < fin; }).sort(porEntrada);
    var limpia = mias.filter(function (v) { return v.estado === 'fuera' && v.limpiaHasta > ahora; })
      .sort(function (a, b) { return a.limpiaHasta - b.limpiaHasta; }).pop() || null;
    var r = { hab: h, prioridad: orden.indexOf(h), tipo: NOMBRE_HAB[h], color: 'libre', visita: dentro, reserva: reservas[0] || null,
      libreHasta: reservas.length ? reservas[0].entra : null, limpieza: limpia };
    if (dentro) r.color = dentro.color;
    else if (limpia) r.color = 'limpieza';
    else if (reservas.length && ahora >= reservas[0].entra - MIN_LIMPIEZA * 6e4) r.color = 'reservada'; // 15 min antes: ya se guarda
    // si no, está LIBRE hasta (reserva - 15 min de limpieza): r.libreHasta lo dice
    return r;
  });
  cambiarPorLimpieza(habs);
  var hoy = vs.filter(function (v) { return v.entra >= ini && v.entra < fin; }).sort(porEntrada);
  return {
    ahora: ahora, orden: orden, habs: habs, hoy: hoy,
    sinHab: hoy.filter(function (v) { return v.estado === 'reserva' && !v.fisica; }),
    futuras: vs.filter(function (v) { return v.estado === 'reserva' && v.entra >= fin; }).sort(porEntrada)
  };
}

/** ¿Se puede meter a alguien YA en la habitación h durante 'horas'? null = sí. duro = imposible. */
function conflicto(habs, h, horas, ahora) {
  var x = habs.filter(function (y) { return y.hab === h; })[0];
  if (!x) return { duro: true, msg: 'Esa habitación no existe' };
  var hm = function (ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  if (x.color === 'ocupada' || x.color === 'acaba') return { duro: true, msg: 'La ' + h + ' está ocupada (sale a las ' + hm(x.visita.sale) + ')' };
  if (x.color === 'limpieza') return { duro: false, msg: 'La ' + h + ' se está limpiando hasta las ' + hm(x.limpieza.limpiaHasta) };
  if (x.libreHasta && x.libreHasta < ahora + (Number(horas) || 0) * 36e5 + 15 * 6e4)
    return { duro: false, msg: 'La ' + h + ' tiene una RESERVA a las ' + hm(x.libreHasta) };
  return null;
}

/** La mejor habitación libre para meter a alguien YA, siguiendo el orden de los termos. */
function recomendar(habs, letra, horas, ahora) {
  var grupos = { E: ['1', '2', '3', '4', '5', '6'], D: ['1', '2', '4', '5'], C: ['3', '6'], '7': ['7'], B: ['B'] };
  var cand = grupos[String(letra || 'E').charAt(0).toUpperCase()] || grupos.E;
  habs = habs.slice().sort(function (a, b) { return (a.prioridad || 0) - (b.prioridad || 0); }); // orden de los termos
  for (var i = 0; i < habs.length; i++) {
    var h = habs[i];
    if (cand.indexOf(h.hab) === -1 || (h.color !== 'libre' && h.color !== 'reservada')) continue;
    if (h.libreHasta && h.libreHasta < ahora + (Number(horas) || 2) * 36e5 + 15 * 6e4) continue;
    return h.hab;
  }
  return '';
}

/* Horario de entradas: L-V 9:00–21:40 · sábados, domingos y festivos 10:00–21:10 */
// [primera entrada, última entrada, CIERRE = hora máxima para dejar la habitación]
var MARGEN_CIERRE = 10; // pagan 1 h y se quedan 50 min: se deja entrar si sale como mucho 10 min después del cierre
var HORARIO = { laborable: [9 * 60, 21 * 60 + 40, 22 * 60 + 30], finde: [10 * 60, 21 * 60 + 10, 22 * 60], nochebuena: [9 * 60, 14 * 60, 15 * 60] };
var FESTIVOS_DEFECTO = ['01/01', '06/01', '01/05', '15/08', '12/10', '01/11', '06/12', '08/12', '25/12'];

/** Domingo de Pascua (cálculo de siempre, vale para cualquier año). */
function pascua(y) {
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31);
  return new Date(y, mes - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

/** Horario de ENTRADAS de ese día: { desde, hasta, que } en minutos, o { cerrado: 'Jueves Santo' }. */
function horarioDelDia(d, festivos) {
  var p = pascua(d.getFullYear()), mismo = function (x) { return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); };
  var jue = new Date(p.getFullYear(), p.getMonth(), p.getDate() - 3), vie = new Date(p.getFullYear(), p.getMonth(), p.getDate() - 2);
  if (mismo(jue)) return { cerrado: 'Jueves Santo' };
  if (mismo(vie)) return { cerrado: 'Viernes Santo' };
  var dm = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  if (dm === '25/12') return { cerrado: 'Navidad' };
  if (dm === '01/01') return { cerrado: 'Año Nuevo' };
  var n = HORARIO.nochebuena;
  if (dm === '24/12' || dm === '31/12') return { desde: n[0], hasta: n[1], cierre: n[2], que: 'el ' + dm };
  var finde = d.getDay() === 0 || d.getDay() === 6 || esFestivo(d, festivos);
  var h = finde ? HORARIO.finde : HORARIO.laborable;
  return { desde: h[0], hasta: h[1], cierre: h[2], que: finde ? 'fines de semana y festivos' : 'de lunes a viernes' };
}

function esFestivo(d, festivos) {
  var dm = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  return (festivos || []).some(function (f) { f = String(f).trim(); return f === dm || f === dm + '/' + d.getFullYear(); });
}

/** null = se puede entrar a esa hora · texto = por qué no. */
function fueraDeHorario(fecha, festivos) {
  var d = new Date(fecha), h = horarioDelDia(d, festivos), min = d.getHours() * 60 + d.getMinutes();
  if (h.cerrado) return 'CERRADO: ' + h.cerrado + ' no se trabaja';
  var t = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  if (min < h.desde || min > h.hasta) return 'Fuera de horario: ' + h.que + ' solo se entra de ' + t(h.desde) + ' a ' + t(h.hasta);
  return null;
}

/** ¿Le da tiempo a salir antes del cierre? null = sí · texto = cuántas horas puede como mucho. */
function pasaDelCierre(fecha, horas, festivos) {
  var d = new Date(fecha), h = horarioDelDia(d, festivos);
  if (h.cerrado) return null; // eso ya lo dice fueraDeHorario
  var min = d.getHours() * 60 + d.getMinutes(), sale = min + Number(horas || 0) * 60;
  if (sale <= h.cierre + MARGEN_CIERRE) return null;
  var t = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  var maxH = Math.floor((h.cierre + MARGEN_CIERRE - min) / 30) / 2;
  return 'Cerramos a las ' + t(h.cierre) + ': ' + (maxH >= 1 ? 'como mucho puede quedarse ' + String(maxH).replace('.', ',') + ' h' : 'ya no da tiempo ni a 1 hora');
}

/** Fecha y estado de una visita nueva. modo: 'ahora' (entra ya) · 'reserva' (día + hora). */
function prepararVisita(v, ahora, habs, festivos) {
  if (!v.modo) return { fecha: v.fecha ? new Date(v.fecha + 'T12:00:00') : new Date(ahora), estado: 'fuera' };
  if (v.modo === 'ahora') {
    var f = habFisica(v.habitacion);
    if (!f) throw new Error('Para entrar YA, elige el número de habitación (por ejemplo D4)');
    var c = conflicto(habs, f, v.horas, ahora);
    if (c && (c.duro || !v.forzar)) throw new Error(c.msg);
    var fh = fueraDeHorario(ahora, festivos) || pasaDelCierre(ahora, v.horas, festivos); if (fh) throw new Error(fh);
    return { fecha: new Date(redondear5(ahora)), estado: 'dentro' };
  }
  if (v.modo === 'reserva') {
    var m = String(v.fecha || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), h = String(v.hora || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m || !h) throw new Error('Pon el día y la hora de la reserva');
    var d = new Date(redondear5(new Date(+m[1], +m[2] - 1, +m[3], +h[1], +h[2]).getTime()));
    var fh2 = fueraDeHorario(d, festivos) || (d.getTime() >= ahora - 10 * 6e4 ? pasaDelCierre(d, v.horas, festivos) : null); if (fh2) throw new Error(fh2);
    return { fecha: d, estado: d.getTime() < ahora - 10 * 6e4 ? 'fuera' : 'reserva' }; // si ya pasó, se apunta como hecha
  }
  throw new Error('Modo no válido');
}

if (typeof module !== 'undefined') {
  module.exports = { TERMOS: TERMOS, cambiarPorLimpieza: cambiarPorLimpieza, ordenPantalla: ordenPantalla,
    TARIFAS: TARIFAS, HABITACIONES: HABITACIONES, precio: precio,
    normalizarTelefono: normalizarTelefono, normalizarTexto: normalizarTexto,
    distanciaTelefono: distanciaTelefono, buscarClientes: buscarClientes,
    estadoBono: estadoBono, leerFecha: leerFecha, leerFilaBonos: leerFilaBonos,
    prepararImportacion: prepararImportacion, buscarPosiblesDuplicados: buscarPosiblesDuplicados,
    HAB_FISICAS: HAB_FISICAS, habFisica: habFisica, inicioDia: inicioDia, ordenValido: ordenValido, tablero: tablero,
    conflicto: conflicto, recomendar: recomendar, redondear5: redondear5, prepararVisita: prepararVisita,
    fueraDeHorario: fueraDeHorario, pasaDelCierre: pasaDelCierre, FESTIVOS_DEFECTO: FESTIVOS_DEFECTO, pascua: pascua, ORDEN_DEFECTO: ORDEN_DEFECTO
  };
}
