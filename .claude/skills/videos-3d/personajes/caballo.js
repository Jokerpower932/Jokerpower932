// CABALLO esculpido (mira hacia +X). Patas con rodilla (IK) que galopan, cola que ondea, silla, riendas.
// pelajes: cuerpo, crin/cola, patas
const PELAJES = {
  castano: [0x8c5733, 0x2a1a12, 0x8c5733], negro: [0x2b2727, 0x121010, 0x2b2727], blanco: [0xe6e2da, 0x9c9890, 0xe6e2da],
  alazan: [0xa4532a, 0x7a3518, 0xa4532a], palomino: [0xd8b06a, 0xf3e7c9, 0xd8b06a], tordo: [0x8f9196, 0x3a3b3f, 0x6e7075],
};
function crearCaballo(conSilla = true, pelaje = "castano") {
  const [CU, CR, PA] = PELAJES[pelaje] || PELAJES.castano, MAR = PA, OSC = CR;
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  // recolorea la pieza esculpida: cuerpo, crin, morro (la estrella blanca se queda)
  const geo = geoModelo("caballo").clone(), col = geo.attributes.color.array.slice();
  const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, cCu = lin(CU), cCr = lin(CR), cMo = cCu.map(v => v * 0.55);
  for (let i = 0; i < col.length; i += 3) {
    const r = col[i], dst = r > 0.6 ? null : r > 0.2 ? cCu : r > 0.07 ? cMo : cCr;   // (valores ya en lineal)
    if (dst) { col[i] = dst[0]; col[i + 1] = dst[1]; col[i + 2] = dst[2]; }
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  cuerpo.add(malla(geo, 0xffffff, 0.008, toon(0xffffff, { vertexColors: true })));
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
    const ciclo = T * 2.3 * v;
    // galope de 4 tiempos: el cuerpo sube y baja y cabecea
    const fc = (ciclo % 1) * Math.PI * 2;
    cuerpo.position.y = (0.035 + Math.sin(fc * 2 - 0.6) * 0.035) * v;
    cuerpo.rotation.z = Math.sin(fc - 0.4) * 0.07 * v;
    patas.forEach(pt => {
      // fase de apoyo (pie en el suelo, se va hacia atrás) y de vuelo (el pie se recoge y avanza en arco)
      const ph = ((ciclo + pt.fase) % 1 + 1) % 1, apoyo = 0.42;
      let dx, dy;
      if (ph < apoyo) { const u = ph / apoyo; dx = 0.36 - u * 0.72; dy = 0; }
      else { const u = (ph - apoyo) / (1 - apoyo); dx = -0.36 + (1 - Math.cos(u * Math.PI)) / 2 * 0.72; dy = Math.sin(u * Math.PI) * (pt.del ? 0.34 : 0.26); }
      const A = new THREE.Vector3(pt.x, 0.98 - cuerpo.position.y, 0.13 * pt.s).applyAxisAngle(new THREE.Vector3(0, 0, 1), -cuerpo.rotation.z * 0);
      const P = new THREE.Vector3(pt.x + dx * v + (pt.del ? 0.05 : -0.03), 0.07 + dy * v - cuerpo.position.y, 0.13 * pt.s);
      const K = ik2(A, P, 0.46, 0.46, new THREE.Vector3(pt.del ? 1 : -1, 0.15, 0));
      pt.sup.colocar(A, K); pt.inf.colocar(K, P); pt.rod.position.copy(K);
      pt.casco.position.copy(P).add(new THREE.Vector3(0, -0.02, 0)); pt.calcetin.position.copy(P).add(new THREE.Vector3(0, 0.06, 0));
      pt.casco.rotation.z = ph >= apoyo ? (pt.del ? -0.8 : 0.8) * Math.sin(((ph - apoyo) / (1 - apoyo)) * Math.PI) : 0;   // el casco se dobla al recoger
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
