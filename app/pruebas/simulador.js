// Simula Google (hojas, caché, etc.) para probar Codigo.gs sin internet y con datos INVENTADOS.
// Ejecutar: node app/pruebas/simulador.js
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), assert = require('assert');

function Hoja(nombre, filas) {
  this.n = nombre; this.d = filas || [];
  this.getName = () => this.n;
  this.getLastRow = () => this.d.length;
  this.getLastColumn = () => Math.max(0, ...this.d.map(r => r.length));
  this.appendRow = r => { this.d.push(r.slice()); };
  this.insertSheet = null;
  this.deleteRow = i => { this.d.splice(i - 1, 1); };
  this.deleteRows = (i, n) => { this.d.splice(i - 1, n); };
  this.setFrozenRows = () => {};
  this.getRange = (a, b, c, d) => {
    if (typeof a === 'string') return { setNumberFormat() { return this; } };
    const fila = a, col = b, nf = c || 1, nc = d || 1, h = this;
    return {
      getValues() { const o = []; for (let i = 0; i < nf; i++) { const r = h.d[fila - 1 + i] || []; o.push(Array.from({ length: nc }, (_, j) => r[col - 1 + j] === undefined ? '' : r[col - 1 + j])); } return o; },
      setValues(v) { v.forEach((r, i) => { const x = h.d[fila - 1 + i] = h.d[fila - 1 + i] || []; r.forEach((val, j) => { x[col - 1 + j] = val; }); }); return this; },
      setValue(val) { (h.d[fila - 1] = h.d[fila - 1] || [])[col - 1] = val; return this; },
      clearContent() { for (let i = 0; i < nf; i++) h.d[fila - 1 + i] = []; return this; },
      setFontWeight() { return this; }
    };
  };
}
function Libro(hojas) {
  this.h = hojas || {};
  this.getSheetByName = n => this.h[n] || null;
  this.insertSheet = n => (this.h[n] = new Hoja(n));
  this.getSheets = () => Object.values(this.h);
}

const libro = new Libro();
const cache = {};
let origen = null;
const ctx = {
  console,
  SpreadsheetApp: { getActiveSpreadsheet: () => libro, openByUrl: () => origen },
  Utilities: {
    getUuid: () => crypto.randomUUID(),
    newBlob: (d, t, n) => ({ d, t, n }), base64Decode: x => Buffer.from(x, 'base64'),
    computeDigest: (_, s) => Array.from(crypto.createHash('sha256').update(s).digest()).map(b => b > 127 ? b - 256 : b),
    DigestAlgorithm: { SHA_256: 1 },
    formatDate: d => d.toISOString().slice(0, 10)
  },
  PropertiesService: { getScriptProperties: () => ({ p: {}, getProperty(k) { return this.p[k]; }, setProperty(k, v) { this.p[k] = v; } }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  HtmlService: {},
  DriveApp: { _f: [], getFoldersByName() { const f = this; return { hasNext: () => f._c, next: () => f._c }; },
    createFolder() { const f = this; f._c = { createFile: b => { f._f.push(b); return { getId: () => 'foto' + f._f.length }; } }; return f._c; } }
};
// Las propiedades del script deben persistir (la "sal" del PIN)
const props = { p: {}, getProperty(k) { return this.p[k]; }, setProperty(k, v) { this.p[k] = v; } };
ctx.PropertiesService.getScriptProperties = () => props;
vm.createContext(ctx);
for (const f of ['Logica.gs', 'Codigo.gs']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });

let ok = 0;
const t = (n, fn) => { fn(); ok++; console.log('✔ ' + n); };
const err = (fn, txt) => assert.throws(fn, e => String(e.message).includes(txt));

t('instalar crea hojas y la dueña', () => {
  ctx.instalar();
  assert.ok(libro.getSheetByName('CLIENTES'));
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.api_nombresUsuarias())), [{ nombre: 'LOLA', admin: true }]);
});

let dueña, emp;
t('PIN malo falla, bueno entra', () => {
  err(() => ctx.api_entrar('LOLA', '1111'), 'PIN incorrecto');
  dueña = ctx.api_entrar('LOLA', '0000');
  assert.strictEqual(dueña.rol, 'dueña');
  assert.strictEqual(dueña.pinPorDefecto, true);
});

t('bloquea tras 5 fallos', () => {
  ctx.api_guardarUsuaria(dueña.token, 'Prueba', '', 'empleada', true);
  err(() => ctx.api_entrar('Prueba', '1234'), 'PIN incorrecto'); // aún no hay PIN común
  delete cache['fallos_Prueba'];
  ctx.api_cambiarPinEmpleadas(dueña.token, '1234');
  ctx.api_guardarUsuaria(dueña.token, 'Otra', '', 'empleada', true);
  assert.strictEqual(ctx.api_entrar('Otra', '1234').rol, 'empleada');
  err(() => ctx.api_entrar('LOLA', '1234'), 'PIN incorrecto'); // la dueña NO entra con el común
  delete cache['fallos_LOLA'];
  for (let i = 0; i < 5; i++) { try { ctx.api_entrar('Prueba', '9999'); } catch (e) {} }
  err(() => ctx.api_entrar('Prueba', '1234'), 'Demasiados');
  delete cache['fallos_Prueba'];
});

t('empleada no puede hacer cosas de dueña', () => {
  emp = ctx.api_entrar('Prueba', '1234');
  err(() => ctx.api_estadisticas(emp.token), 'Solo la dueña');
  err(() => ctx.api_datosPrueba(emp.token), 'Solo la dueña');
  err(() => ctx.api_buscar('token-falso', '600', ''), 'SESION_CADUCADA');
});

let idPepe;
t('crear cliente y no repetir teléfono', () => {
  idPepe = ctx.api_guardarCliente(emp.token, { nombre: 'Pepe Prueba', telefonos: '+34 600 000 001', estado: 'prohibido', vip: true });
  const c = ctx.api_cliente(emp.token, idPepe);
  assert.deepStrictEqual(Array.from(c.telefonos), ['600000001']);
  assert.strictEqual(c.estado, 'normal'); // la empleada NO puede prohibir ni poner VIP
  assert.strictEqual(c.vip, false);
  err(() => ctx.api_guardarCliente(emp.token, { nombre: 'Otro', telefonos: '600000001' }), 'ya es de otro cliente');
});

t('dueña prohíbe y queda registrado', () => {
  err(() => ctx.api_estadoCliente(emp.token, idPepe, 'prohibido', 'x'), 'Solo la dueña');
  err(() => ctx.api_estadoCliente(dueña.token, idPepe, 'prohibido', ''), 'motivo');
  ctx.api_estadoCliente(dueña.token, idPepe, 'prohibido', 'Fumó');
  err(() => ctx.api_agregarIncidencia(emp.token, idPepe, '', ['Fuma']), 'obligatorio');
  ctx.api_agregarIncidencia(emp.token, idPepe, 'Colillas en la cama', ['Fuma', 'inventada', 'Otro: rompe cosas'], { datos: Buffer.from('jpg').toString('base64'), tipo: 'image/jpeg' });
  const inc = ctx.api_incidencias(emp.token, idPepe), incD = ctx.api_incidencias(dueña.token, idPepe);
  assert.strictEqual(inc.length, 1); assert.strictEqual(inc[0].tieneFoto, true);
  assert.strictEqual(inc[0].fotoUrl, ''); assert.ok(incD[0].fotoUrl.includes('foto1')); // la foto solo la dueña
  const c = ctx.api_cliente(emp.token, idPepe);
  assert.strictEqual(c.codigo, '0001');
  assert.strictEqual(c.estado, 'prohibido');
  assert.deepStrictEqual(Array.from(c.etiquetas), ['Fuma', 'Otro: rompe cosas']);
  assert.ok(libro.getSheetByName('REGISTRO').d.some(r => r[2] === 'cambio estado'));
});

t('visitas: 10 → regalo, no deja contar de más', () => {
  for (let i = 0; i < 10; i++) ctx.api_agregarVisita(emp.token, idPepe, { fecha: '2026-01-' + String(i + 10), horas: 2, importe: 30, tipo: 'promo' });
  let c = ctx.api_cliente(emp.token, idPepe);
  assert.strictEqual(c.bono.color, 'verde');
  assert.strictEqual(c.bono.valorRegalo, 30);
  err(() => ctx.api_agregarVisita(emp.token, idPepe, { horas: 2, importe: 30, tipo: 'promo' }), 'REGALO pendiente');
  err(() => ctx.api_agregarVisita(emp.token, idPepe, { horas: 7, importe: 30, tipo: 'sinpromo' }), '1 a 5');
  ctx.api_agregarVisita(emp.token, idPepe, { fecha: '2026-02-01', horas: 2, importe: 0, tipo: 'regalo', pagoExtra: 5 });
  c = ctx.api_cliente(emp.token, idPepe);
  assert.strictEqual(c.bono.ciclosCompletados, 1);
  assert.strictEqual(c.bono.visitasBono, 0);
  err(() => ctx.api_agregarVisita(emp.token, idPepe, { horas: 1, tipo: 'regalo' }), 'aún no tiene regalo');
});

t('buscador encuentra número mal apuntado', () => {
  const r = ctx.api_buscar(emp.token, '600000010', '');
  assert.strictEqual(r[0].id, idPepe);
  assert.strictEqual(r[0].fallos, 1);
});

t('fusionar junta teléfonos y visitas', () => {
  const idB = ctx.api_guardarCliente(dueña.token, { nombre: 'Pepe P', telefonos: '600000002' });
  ctx.api_agregarVisita(emp.token, idB, { horas: 1, importe: 25, tipo: 'promo' });
  const dups = ctx.api_duplicados(dueña.token);
  assert.ok(dups.length >= 1);
  ctx.api_fusionar(dueña.token, idPepe, idB);
  const c = ctx.api_cliente(emp.token, idPepe);
  assert.deepStrictEqual(Array.from(c.telefonos), ['600000001', '600000002']);
  assert.strictEqual(c.bono.visitasBono, 1);
  err(() => ctx.api_cliente(emp.token, idB), 'No existe');
});

t('vaciar + importar hoja BONOS inventada', () => {
  err(() => ctx.api_importar(dueña.token, 'x'), 'Ya hay clientes');
  ctx.api_vaciar(dueña.token, 'BORRAR');
  const fila = (nom, tel, vis, regalo) => {
    const f = [nom, tel]; for (let k = 0; k < 10; k++) { const v = vis[k]; f.push(v ? v[0] : '', v ? v[1] : '', v ? v[2] : ''); }
    f.push('=a', '=b', '=c', '=d'); f.push(...(regalo || ['', '', '', ''])); return f;
  };
  const diez = Array.from({ length: 10 }, (_, i) => [new Date(2026, 7, i + 1), 2, 30]);
  origen = new Libro({
    'BONOS PRUEBA': new Hoja('BONOS PRUEBA', [['VISITA 1'], ['NOMBRE'], fila('Paco Prueba ', 600000001, [[new Date(2026, 9, 1), 1, 25], ['10-11', 2, 30]]),
      fila('Manolo Prueba', 600000009, diez.slice(0, 9)), fila('', '', [])]),
    'BONOS CANCELADOS PRUEBA ': new Hoja('BONOS CANCELADOS PRUEBA ', [['VISITA 1'], ['NOMBRE'], fila('Paco Prueba', 600000001, diez, [new Date(2026, 8, 5), 2, 30, 5])])
  });
  const r = ctx.api_importar(dueña.token, 'https://docs.google.com/x');
  assert.strictEqual(r.clientes, 2);
  assert.strictEqual(r.visitas, 10 + 1 + 2 + 9);
  assert.ok(r.avisos.some(a => a.includes('sin año')));
  const paco = ctx.api_buscar(dueña.token, '600000001', '')[0];
  assert.strictEqual(paco.bono.ciclosCompletados, 1);
  assert.strictEqual(paco.bono.visitasBono, 2);
  const manolo = ctx.api_buscar(dueña.token, '600000009', '')[0];
  assert.strictEqual(manolo.bono.color, 'lila');
});

t('datos de prueba (900 inventados) y lista de bonos', () => {
  ctx.api_vaciar(dueña.token, 'BORRAR');
  ctx.api_datosPrueba(dueña.token);
  const l = ctx.api_listaBonos(emp.token);
  assert.ok(l.length > 700);
  assert.ok(l.some(c => c.bono.color === 'verde') && l.some(c => c.bono.color === 'lila'));
  const inicio = Date.now();
  ctx.api_buscar(emp.token, '612345678', 'antonio');
  console.log('   (búsqueda entre 900: ' + (Date.now() - inicio) + ' ms aquí)');
});

console.log('\nTODO BIEN: ' + ok + ' pruebas del servidor');
// Historial solo para la dueña
{
  const d = ctx.api_entrar('LOLA', '0000'), e = ctx.api_entrar('Otra', '1234');
  const id = ctx.api_listaBonos(d.token)[0].id;
  assert.ok(ctx.api_cliente(d.token, id).visitas.length > 0 && ctx.api_cliente(d.token, id).ultimaVisita);
  assert.strictEqual(ctx.api_cliente(e.token, id).visitas.length, 0);
  assert.strictEqual(ctx.api_cliente(e.token, id).ultimaVisita, undefined);
  console.log('✔ historial y última visita solo para la dueña');
}
