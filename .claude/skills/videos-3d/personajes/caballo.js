// CABALLO esculpido (mira hacia +X). Patas con rodilla (IK) que galopan, cola que ondea, silla, riendas.
function crearCaballo(conSilla = true) {
  const MAR = 0x8c5733, OSC = 0x2a1a12;
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  cuerpo.add(modelo("caballo", 0xffffff, 0.008));
  // patas: [x de anclaje, lado, delantera?]
  const patas = [[0.5, 1, 1], [0.5, -1, 1], [-0.52, 1, 0], [-0.52, -1, 0]].map(([x, s, del], k) => {
    const sup = extremidadForma(0.075, 0.05, 0.01, MAR, 0.006), inf = extremidadForma(0.045, 0.038, 0.004, MAR, 0.005);
    const rod = esfera(0.05, MAR, 0.005), casco = malla(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 16), OSC, 0.004);
    const calcetin = malla(new THREE.CylinderGeometry(0.043, 0.047, 0.09, 16), 0xf1ece4, 0.004);
    cuerpo.add(sup, inf, rod, casco, calcetin);
    return { x, s, del, sup, inf, rod, casco, calcetin, fase: [0, 0.18, 0.55, 0.72][k] };
  });
  // cola: cadena de 9 tramos
  const NC = 9, colaS = [], colaJ = [];
  for (let k = 0; k < NC; k++) { const c = extremidadForma(0.05 - k * 0.003, 0.047 - k * 0.003, 0.004, OSC, 0.004); cuerpo.add(c); colaS.push(c); }
  for (let k = 0; k <= NC; k++) { const j = esfera(0.05 - k * 0.003, OSC, 0.004, 12); cuerpo.add(j); colaJ.push(j); }
  // silla y riendas
  const silla = new THREE.Group(); cuerpo.add(silla); silla.visible = conSilla;
  const manta = malla(cajaRedonda(0.5, 0.02, 0.6, 0.008), 0xc4141f, 0.003); manta.position.set(-0.05, 1.5, 0); silla.add(manta);
  const asiento = malla(cajaRedonda(0.38, 0.07, 0.4, 0.03), 0x3a2416, 0.004); asiento.position.set(-0.05, 1.54, 0); silla.add(asiento);
  const pomo = esfera(0.04, 0x3a2416, 0.003); pomo.position.set(0.13, 1.59, 0); silla.add(pomo);
  const riendas = [-1, 1].map(s => { const r = extremidad(0.006, 0x2a1a12, 0.002); silla.add(r); return r; });
  const _Q = new THREE.Vector3();
  function actualizar(e) {
    const T = e.T, v = e.velocidad ?? 1;                       // v=0 quieto, 1 galope
    const ciclo = T * 2.6 * v;
    cuerpo.position.y = Math.abs(Math.sin(ciclo * Math.PI)) * 0.06 * v;
    cuerpo.rotation.z = Math.sin(ciclo * Math.PI * 2) * 0.05 * v;
    patas.forEach(pt => {
      const f = (ciclo + pt.fase) * Math.PI * 2;
      const A = new THREE.Vector3(pt.x, 0.98 - cuerpo.position.y, 0.13 * pt.s);
      const P = new THREE.Vector3(pt.x + Math.sin(f) * 0.32 * v + (pt.del ? 0.05 : -0.03), 0.07 + Math.max(0, Math.cos(f)) * 0.3 * v, 0.13 * pt.s);
      P.y -= cuerpo.position.y;
      const K = ik2(A, P, 0.46, 0.46, new THREE.Vector3(pt.del ? 1 : -1, 0, 0));
      pt.sup.colocar(A, K); pt.inf.colocar(K, P); pt.rod.position.copy(K);
      pt.casco.position.copy(P).add(new THREE.Vector3(0, -0.02, 0)); pt.calcetin.position.copy(P).add(new THREE.Vector3(0, 0.06, 0));
    });
    const base = [[-0.82, 1.38], [-0.95, 1.3], [-1.05, 1.15], [-1.1, 0.98], [-1.12, 0.82]];
    const pts = base.map(([x, y], k) => new THREE.Vector3(x - v * 0.05 * k, y + v * 0.06 * k, Math.sin(T * 6 - k * 0.8) * 0.03 * k));
    const cv = new THREE.CatmullRomCurve3(pts).getPoints(NC);
    for (let k = 0; k < NC; k++) colaS[k].colocar(cv[k], cv[k + 1]);
    cv.forEach((q, k) => colaJ[k].position.copy(q));
    if (e.manos) riendas.forEach((r, i) => { _Q.copy(e.manos[i]); cuerpo.worldToLocal(_Q); r.colocar(new THREE.Vector3(1.08, 1.6, 0.07 * (i ? 1 : -1)), _Q); });
    else riendas.forEach((r, i) => r.colocar(new THREE.Vector3(1.08, 1.6, 0.07 * (i ? 1 : -1)), new THREE.Vector3(0.2, 1.62, 0.12 * (i ? 1 : -1))));
  }
  return { g, cuerpo, actualizar };
}
// Taco de polo (para Juan)
function crearTaco() {
  const g = new THREE.Group();
  const palo = extremidad(0.012, 0xd9c7a0, 0.003); g.add(palo); palo.colocar(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1.15, 0));
  const puno = malla(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 12), 0x2a2a30, 0.003); puno.position.y = -0.02; g.add(puno);
  const cabeza = malla(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 16), 0xd9c7a0, 0.003); cabeza.rotation.z = Math.PI / 2; cabeza.position.set(0.06, -1.17, 0); g.add(cabeza);
  return g;
}
