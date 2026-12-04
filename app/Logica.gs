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
  clientes.forEach(function (c) {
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

/** Cliente NUEVO: al nombre se le añade la fecha de alta, como en la hoja ("Pepito Piscinas 04-12-26"). */
function nombreConFecha(nombre, fecha) {
  nombre = String(nombre || '').trim();
  if (/\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/.test(nombre)) return nombre; // ya lleva fecha
  var d = fecha || new Date();
  var f = ('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + String(d.getFullYear()).slice(-2);
  return (nombre || 'Sin nombre') + ' ' + f;
}

if (typeof module !== 'undefined') {
  module.exports = {
    TARIFAS: TARIFAS, HABITACIONES: HABITACIONES, precio: precio,
    normalizarTelefono: normalizarTelefono, normalizarTexto: normalizarTexto,
    distanciaTelefono: distanciaTelefono, buscarClientes: buscarClientes,
    estadoBono: estadoBono, leerFecha: leerFecha, leerFilaBonos: leerFilaBonos,
    prepararImportacion: prepararImportacion, buscarPosiblesDuplicados: buscarPosiblesDuplicados,
    nombreConFecha: nombreConFecha
  };
}
