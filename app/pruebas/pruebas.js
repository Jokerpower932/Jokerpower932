// Pruebas de la lógica con datos INVENTADOS. Ejecutar: node app/pruebas/pruebas.js
const assert = require('assert');
const L = require('../Logica.gs');

let ok = 0;
function t(nombre, fn) { fn(); ok++; console.log('✔ ' + nombre); }

t('normaliza teléfonos', () => {
  assert.strictEqual(L.normalizarTelefono('+34 600 000 001'), '600000001');
  assert.strictEqual(L.normalizarTelefono(600000001.0), '600000001');
  assert.strictEqual(L.normalizarTelefono('0034600000001'), '600000001');
});

t('distancia: cambio, giro, de más, de menos', () => {
  assert.strictEqual(L.distanciaTelefono('600000070', '600000071'), 1); // último cambiado
  assert.strictEqual(L.distanciaTelefono('656250000', '656520000'), 1); // dos girados
  assert.strictEqual(L.distanciaTelefono('600000001', '6000000011'), 1); // uno de más
  assert.strictEqual(L.distanciaTelefono('600000001', '60000001'), 1);   // uno de menos
  assert.strictEqual(L.distanciaTelefono('600000001', '611111111'), 7);
});

const clientes = [
  { id: 1, nombre: 'Antonio Prueba', alias: '', telefonos: ['600000070'] },
  { id: 2, nombre: 'Antonio Otro', alias: '', telefonos: ['622000000'] },
  { id: 3, nombre: 'Luis Preguntón', alias: 'Luis P', telefonos: ['611000001', '611000002', '611000003'] },
  { id: 4, nombre: 'Pepe Prueba', alias: '', telefonos: ['600000071'] }
];

t('buscador: exacto primero', () => {
  const r = L.buscarClientes(clientes, '600000070', '');
  assert.strictEqual(r[0].cliente.id, 1);
  assert.strictEqual(r[0].fallos, 0);
  assert.strictEqual(r[1].cliente.id, 4); // parecido
});

t('buscador: número mal apuntado + nombre', () => {
  const r = L.buscarClientes(clientes, '600000079', 'antonio');
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].cliente.id, 1);
});

t('buscador: cliente con varios teléfonos', () => {
  const r = L.buscarClientes(clientes, '611000003', '');
  assert.strictEqual(r[0].cliente.id, 3);
});

t('buscador: solo nombre (cliente que no da teléfono)', () => {
  const r = L.buscarClientes(clientes, '', 'luis pre');
  assert.strictEqual(r[0].cliente.id, 3);
  const r2 = L.buscarClientes(clientes, '', 'preguntón');
  assert.strictEqual(r2[0].cliente.id, 3);
});

const v = (imp, tipo = 'promo') => ({ fecha: new Date(2026, 0, 1), horas: 2, importe: imp, tipo });

t('bono: 9 = lila, 10 = verde y regalo = media', () => {
  const nueve = Array(9).fill(0).map(() => v(30));
  assert.strictEqual(L.estadoBono(nueve).color, 'lila');
  const diez = nueve.concat([v(20)]);
  const e = L.estadoBono(diez);
  assert.strictEqual(e.color, 'verde');
  assert.strictEqual(e.regaloPendiente, true);
  assert.strictEqual(e.valorRegalo, 29);
});

t('bono: al usar el regalo empieza otra vuelta', () => {
  const vis = Array(10).fill(0).map(() => v(30)).concat([v(0, 'regalo'), v(25)]);
  const e = L.estadoBono(vis);
  assert.strictEqual(e.ciclosCompletados, 1);
  assert.strictEqual(e.visitasBono, 1);
  assert.strictEqual(e.color, '');
});

t('bono: visitas sin promo no cuentan', () => {
  const vis = Array(9).fill(0).map(() => v(30)).concat([v(30, 'sinpromo')]);
  assert.strictEqual(L.estadoBono(vis).visitasBono, 9);
});

t('fecha sin año: deduce por la anterior', () => {
  const r = L.leerFecha('10-11', new Date(2026, 9, 20));
  assert.strictEqual(r.fecha.getFullYear(), 2026);
  assert.strictEqual(r.fecha.getMonth(), 10);
  const r2 = L.leerFecha('05-01', new Date(2026, 11, 20)); // enero tras diciembre → año siguiente
  assert.strictEqual(r2.fecha.getFullYear(), 2027);
  assert.ok(r.aviso);
});

function filaBonos(nombre, tel, visitas, regalo) {
  const f = [nombre, tel];
  for (let k = 0; k < 10; k++) {
    const x = visitas[k];
    f.push(x ? x[0] : null, x ? x[1] : null, x ? x[2] : null);
  }
  f.push(null, null, null, null); // totales y medias
  if (regalo) f.push(...regalo); else f.push(null, null, null, null);
  return f;
}

t('importar: lee fila, avisa de errores', () => {
  const f = filaBonos('Paco Prueba ', 600000001, [
    [new Date(2026, 7, 5), 2, 30], ['10-11', 1, 25], [new Date(2026, 4, 1), new Date(2026, 4, 1), 30]
  ]);
  const r = L.leerFilaBonos(f, 3, 'BONOS');
  assert.strictEqual(r.telefono, '600000001');
  assert.strictEqual(r.visitas.length, 3);
  assert.ok(r.avisos.some(a => a.includes('sin año')));
  assert.ok(r.avisos.some(a => a.includes('HORAS')));
});

t('importar: junta cancelados + actuales por teléfono y avisa de parecidos', () => {
  const diez = Array(10).fill(0).map((_, i) => [new Date(2026, 7, i + 1), 2, 30]);
  const canc = [L.leerFilaBonos(filaBonos('Paco Prueba', 600000001, diez, [new Date(2026, 8, 1), 1, 25, 5]), 3, 'CANC')];
  const act = [
    L.leerFilaBonos(filaBonos('Paco Prueba', 600000001, [[new Date(2026, 9, 1), 1, 25]]), 3, 'BONOS'),
    L.leerFilaBonos(filaBonos('Paco P.', 600000002, [[new Date(2026, 9, 2), 1, 25]]), 4, 'BONOS')
  ];
  const r = L.prepararImportacion(canc, act);
  assert.strictEqual(r.clientes.length, 2); // NO junta el parecido solo
  const paco = r.clientes[0];
  assert.strictEqual(paco.visitas.length, 12);
  const e = L.estadoBono(paco.visitas);
  assert.strictEqual(e.ciclosCompletados, 1);
  assert.strictEqual(e.visitasBono, 1);
  assert.strictEqual(r.posiblesDuplicados.length, 1);
});

t('buscador: por nº de cliente', () => {
  const cs = [{ id: '7', nombre: 'A', telefonos: ['600000007'] }, { id: '928', nombre: 'B', telefonos: ['600000928'] }];
  assert.strictEqual(L.buscarClientes(cs, '0928', '')[0].cliente.nombre, 'B');
  assert.strictEqual(L.buscarClientes(cs, '7', '')[0].cliente.nombre, 'A');
  assert.strictEqual(L.buscarClientes(cs, '999', '').length, 0);
});

console.log('\nTODO BIEN: ' + ok + ' pruebas');
