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

t('tablero: colores, recomendada y choques', () => {
  const ahora = new Date(2026, 11, 4, 17, 0).getTime(), h = 36e5, m = 6e4;
  const vs = [
    { id: 'a', nombre: 'Ocupa4', fecha: ahora - 40 * m, horas: 2, habitacion: 'D4', estado: 'dentro' },
    { id: 'b', nombre: 'Acaba7', fecha: ahora - 110 * m, horas: 2, habitacion: '7', estado: 'dentro' },
    { id: 'c', nombre: 'Salio2', fecha: ahora - 2 * h, horas: 2, habitacion: '2', estado: 'fuera', salida: ahora - 5 * m, limpiaHasta: ahora + 10 * m },
    { id: 'd', nombre: 'Reserva1', fecha: ahora + h, horas: 2, habitacion: 'D1', estado: 'reserva' },
    { id: 'e', nombre: 'ResE', fecha: ahora + 3 * h, horas: 2, habitacion: 'E', estado: 'reserva' },
    { id: 'f', nombre: 'Manana', fecha: ahora + 25 * h, horas: 2, habitacion: 'B', estado: 'reserva' },
    { id: 'g', nombre: 'NoVino', fecha: ahora - h, horas: 2, habitacion: '5', estado: 'anulada' },
    { id: 'i', nombre: 'Antiguo', fecha: ahora - 50 * h, horas: 2, habitacion: '6' }
  ];
  const t = L.tablero(vs, ahora);
  const col = Object.fromEntries(t.habs.map(x => [x.hab, x.color]));
  // la 1 tiene reserva dentro de 1 h: AHORA está libre (hasta 17:45); se pone roja 15 min antes
  assert.deepStrictEqual(col, { 1: 'libre', 2: 'limpieza', 3: 'libre', 4: 'ocupada', 5: 'libre', 6: 'libre', 7: 'acaba', B: 'libre' });
  assert.strictEqual(new Date(t.habs[0].libreHasta - 15 * m).getHours() * 60 + new Date(t.habs[0].libreHasta - 15 * m).getMinutes(), 17 * 60 + 45);
  assert.strictEqual(L.tablero(vs, ahora + 46 * m).habs[0].color, 'reservada');
  assert.strictEqual(L.tablero(vs, ahora + 44 * m).habs[0].color, 'libre');
  // horas de 5 en 5
  assert.strictEqual(new Date(L.redondear5(new Date(2026, 11, 4, 19, 48).getTime())).getMinutes(), 50);
  assert.strictEqual(new Date(L.prepararVisita({ modo: 'reserva', fecha: '2026-12-11', hora: '19:48', horas: 1 }, ahora, [], []).fecha).getMinutes(), 50);
  assert.deepStrictEqual(t.sinHab.map(x => x.nombre), ['ResE']);
  assert.deepStrictEqual(t.futuras.map(x => x.nombre), ['Manana']);
  assert.deepStrictEqual(t.hoy.map(x => x.nombre), ['Salio2', 'Acaba7', 'Ocupa4', 'Reserva1', 'ResE']);
  // D: la 1 tiene reserva en 1 h (no caben 2 h), la 2 limpiando, la 4 ocupada → la 5
  assert.strictEqual(L.recomendar(t.habs, 'D', 2, ahora), '5');
  assert.strictEqual(L.recomendar(t.habs, 'D', 0.5, ahora), '5'); // orden de los termos: 2 (limpiando) → 5
  assert.strictEqual(L.recomendar(L.tablero(vs, ahora, '1,2,3,4,5,6,7,B').habs, 'D', 0.5, ahora), '1'); // 30 min + 15 caben antes de la reserva
  assert.strictEqual(L.recomendar(t.habs, 'E', 2, ahora), '3'); // 2 limpiando → la 3 (su pareja de termo) le quita el sitio: 3,5,2,6,4,1
  assert.deepStrictEqual(t.habs.map(x => x.hab), ['1', '2', '3', '4', '5', '6', '7', 'B']); // el mapa se ve en orden normal
  assert.strictEqual(L.recomendar(t.habs, '7', 2, ahora), '');
  // orden de los termos
  assert.strictEqual(L.recomendar(L.tablero(vs, ahora, '6,5,4,3,2,1,7,B').habs, 'E', 2, ahora), '6');
  assert.strictEqual(L.conflicto(t.habs, '4', 2, ahora).duro, true);
  assert.strictEqual(L.conflicto(t.habs, '2', 2, ahora).duro, false);
  assert.match(L.conflicto(t.habs, '1', 2, ahora).msg, /RESERVA a las 18:00/);
  assert.strictEqual(L.conflicto(t.habs, '3', 2, ahora), null);
  assert.strictEqual(L.habFisica('d4'), '4'); assert.strictEqual(L.habFisica('E'), ''); assert.strictEqual(L.habFisica('B'), 'B');
  // las reservas no cuentan para el bono hasta que llegan
  assert.strictEqual(L.estadoBono([{ tipo: 'promo', importe: 30, estado: 'reserva' }, { tipo: 'promo', importe: 30 }]).visitasBono, 1);
  // no vino pero estaba PAGADA → cuenta; no vino sin pagar → no cuenta; ninguna sale en el mapa
  assert.strictEqual(L.estadoBono([{ tipo: 'promo', importe: 30, estado: 'novino' }, { tipo: 'promo', importe: 30, estado: 'anulada' }]).visitasBono, 1);
  assert.strictEqual(L.tablero([{ id: 'n', fecha: ahora + h, horas: 2, habitacion: '3', estado: 'novino' }], ahora).habs[2].color, 'libre');
  // prepararVisita
  assert.throws(() => L.prepararVisita({ modo: 'ahora', habitacion: 'D', horas: 2 }, ahora, t.habs), /número de habitación/);
  assert.throws(() => L.prepararVisita({ modo: 'ahora', habitacion: '2', horas: 2 }, ahora, t.habs), /limpiando/);
  assert.strictEqual(L.prepararVisita({ modo: 'ahora', habitacion: '2', horas: 2, forzar: true }, ahora, t.habs).estado, 'dentro');
  assert.strictEqual(L.prepararVisita({ modo: 'reserva', fecha: '2026-12-05', hora: '18:00' }, ahora, t.habs).estado, 'reserva');
  assert.strictEqual(L.prepararVisita({ modo: 'reserva', fecha: '2026-12-01', hora: '18:00' }, ahora, t.habs).estado, 'fuera');
});

t('horario de entradas', () => {
  const F = L.FESTIVOS_DEFECTO, d = (dia, h, m) => new Date(2026, 11, dia, h, m);
  assert.strictEqual(L.fueraDeHorario(d(4, 9, 0), F), null);        // viernes 9:00 sí
  assert.match(L.fueraDeHorario(d(4, 8, 59), F), /de 9:00 a 21:40/);  // viernes 8:59 no
  assert.strictEqual(L.fueraDeHorario(d(4, 21, 40), F), null);       // 21:40 sí
  assert.ok(L.fueraDeHorario(d(4, 21, 41), F));                      // 21:41 no
  assert.ok(L.fueraDeHorario(d(5, 9, 30), F));                       // sábado 9:30 no
  assert.strictEqual(L.fueraDeHorario(d(5, 10, 0), F), null);        // sábado 10:00 sí
  assert.ok(L.fueraDeHorario(d(5, 21, 20), F));                      // sábado 21:20 no
  assert.ok(L.fueraDeHorario(d(8, 9, 30), F));                       // martes 8 dic, festivo: 9:30 no
  // Semana Santa: jueves y viernes CERRADO (se calcula sola cada año)
  assert.deepStrictEqual([2026, 2027, 2028].map(y => L.pascua(y).toDateString()), ['Sun Apr 05 2026', 'Sun Mar 28 2027', 'Sun Apr 16 2028'].map(s => new Date(s).toDateString()));
  assert.match(L.fueraDeHorario(new Date(2026, 3, 2, 12, 0), F), /CERRADO: Jueves Santo/);
  assert.match(L.fueraDeHorario(new Date(2026, 3, 3, 12, 0), F), /CERRADO: Viernes Santo/);
  assert.match(L.fueraDeHorario(new Date(2027, 2, 25, 12, 0), F), /Jueves Santo/);
  assert.strictEqual(L.fueraDeHorario(new Date(2026, 3, 1, 12, 0), F), null); // miércoles santo normal
  // 24 y 31 de diciembre: de 9:00 a 15:00 (aunque caiga en finde)
  assert.strictEqual(L.fueraDeHorario(new Date(2026, 11, 24, 9, 0), F), null);
  assert.strictEqual(L.fueraDeHorario(new Date(2026, 11, 24, 14, 0), F), null); // última entrada 14:00 (a las 15:00 hay que salir)
  assert.match(L.fueraDeHorario(new Date(2026, 11, 24, 14, 1), F), /de 9:00 a 14:00/);
  assert.match(L.fueraDeHorario(new Date(2026, 11, 31, 16, 0), F), /el 31\/12/);
  assert.strictEqual(L.fueraDeHorario(new Date(2028, 11, 31, 9, 0), F), null); // 31/12/2028 es domingo: igual
  // 25/12 y 1/1 cerrado
  assert.match(L.fueraDeHorario(new Date(2026, 11, 25, 12, 0), F), /CERRADO: Navidad/);
  assert.match(L.fueraDeHorario(new Date(2027, 0, 1, 12, 0), F), /CERRADO: Año Nuevo/);
  // hay que dejar la habitación: L-V 22:30 · finde/festivo 22:00 · 24 y 31 a las 15:00
  assert.strictEqual(L.pasaDelCierre(d(4, 20, 30), 2, F), null);
  assert.match(L.pasaDelCierre(d(4, 21, 0), 2, F), /22:30: como mucho puede quedarse 1,5 h/);
  assert.strictEqual(L.pasaDelCierre(d(4, 21, 40), 1, F), null); // paga 1 h, se queda 50 min: margen de 10 min
  assert.ok(L.pasaDelCierre(d(4, 21, 41), 1, F));
  assert.strictEqual(L.pasaDelCierre(d(5, 21, 10), 1, F), null); // sábado: 21:10 + 1 h = 22:10 (cierre 22:00 + 10)
  // en el mapa, la salida se corta a la hora de cierre
  assert.strictEqual(new Date(L.tablero([{ id: 'z', fecha: d(4, 21, 40), horas: 1, habitacion: '3', estado: 'dentro' }], d(4, 21, 45), null, F).habs[2].visita.sale).getMinutes(), 30);
  assert.match(L.pasaDelCierre(d(5, 20, 0), 2.5, F), /22:00: como mucho puede quedarse 2 h/);
  assert.strictEqual(L.pasaDelCierre(new Date(2026, 11, 24, 13, 0), 2, F), null);
  assert.match(L.pasaDelCierre(new Date(2026, 11, 24, 13, 30), 2, F), /15:00/);
  assert.throws(() => L.prepararVisita({ modo: 'reserva', fecha: '2026-12-11', hora: '21:00', horas: 2 }, d(4, 12, 0), [], F), /Cerramos a las 22:30/);
  assert.throws(() => L.prepararVisita({ modo: 'reserva', fecha: '2026-12-05', hora: '21:30' }, d(4, 12, 0), [], F), /Fuera de horario/);
  assert.throws(() => L.prepararVisita({ modo: 'ahora', habitacion: '3', horas: 2 }, d(4, 22, 0), L.tablero([], d(4, 22, 0)).habs, F), /Fuera de horario/);
});

t('orden de pantalla y termos (la que se limpia cede el sitio a su pareja)', () => {
  const A = new Date(2026, 11, 7, 17, 0).getTime(), M = 6e4;
  const vs = [
    { id: 'a', fecha: new Date(A - 30 * M), habitacion: 'D4', horas: 2, estado: 'dentro' },
    { id: 'b', fecha: new Date(A - 90 * M), habitacion: '7', horas: 2, estado: 'dentro' },
    { id: 'c', fecha: new Date(A - 70 * M), habitacion: 'D2', horas: 1, estado: 'fuera', salida: new Date(A - 5 * M), limpiaHasta: new Date(A + 10 * M) },
    { id: 'r', fecha: new Date(A + 10 * M), habitacion: 'D1', horas: 1, estado: 'reserva' }
  ];
  const t = L.tablero(vs, A, L.ORDEN_DEFECTO, []);
  const o = L.ordenPantalla(t.habs).map(h => h.hab).join(',');
  assert.strictEqual(o, '7,4,3,5,2,6,B,1');            // ocupadas por hora · libres (la 3 en el sitio de la 2) · reservada al final
  assert.strictEqual(L.recomendar(t.habs, 'E', 1, A), '3'); // la 2 se limpia → la mejor es la 3
  // grupo 2-3-4 con las tres libres menos la 2 → 3, 5, 4, 6, 2, 1 (la 2 baja al final de su grupo)
  const t2 = L.tablero(vs.filter(v => v.id !== 'a' && v.id !== 'b' && v.id !== 'r'), A, L.ORDEN_DEFECTO, []);
  assert.strictEqual(L.ordenPantalla(t2.habs).map(h => h.hab).join(','), '3,5,4,6,2,1,7,B');
  // la B siempre la última: aunque la 1 se limpie y aunque en Ajustes la pongan delante
  assert.deepStrictEqual(L.ordenValido('B,2,5,3,6,4,1,7'), ['2', '5', '3', '6', '4', '1', '7', 'B']);
  const t3 = L.tablero([{ id: 'x', fecha: new Date(A - 70 * M), habitacion: '1', horas: 1, estado: 'fuera', salida: new Date(A - 5 * M), limpiaHasta: new Date(A + 10 * M) }], A, L.ORDEN_DEFECTO, []);
  assert.strictEqual(L.ordenPantalla(t3.habs).map(h => h.hab).pop(), 'B');
});

console.log('\nTODO BIEN: ' + ok + ' pruebas');
