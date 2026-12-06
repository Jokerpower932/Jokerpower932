// JADA v2: gata negra esbelta (sentada erguida, cuello largo, patas finas), cabeza pequeña y ancha,
// orejas grandes y picudas, ojos rojos rasgados (rojo liso, sin brillos), collar rojo con medalla "J".
// Gafas doradas solo si la escena las pide (e.gafas).
function crearGato() {
  const NEG = 0x26222f, PIEL_OSC = "#211e29";
  const _toon = toon; toon = (c, x = {}) => c === NEG ? toonBorde(c, x) : _toon(c, x);   // la gata lleva un borde de luz para que no se pierda en lo oscuro
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);

  // --- cuerpo sentado y estilizado
  const torso = esfera(0.15, NEG, 0.006, 40); torso.scale.set(0.9, 1.85, 0.92); torso.position.set(0, 0.31, -0.02); torso.visible = false; cuerpo.add(torso);
  const cuerpoE = modelo("jada_cuerpo", NEG, 0.006); cuerpo.add(cuerpoE);   // cuerpo esculpido de una pieza
  const cuerpoV = modelo("jada_cuerpo_vuelo", NEG, 0.006); cuerpoV.visible = false; cuerpo.add(cuerpoV);   // cuerpo estirado (atropello)
  const patasAtras = [-1, 1].map(s => {                                   // patas de atrás sueltas (solo al volar)
    const mus = extremidadForma(0.05, 0.036, 0.008, NEG, 0.005), pie = extremidadForma(0.034, 0.028, 0.003, NEG, 0.004);
    const rod = esfera(0.036, NEG, 0.003), pata = modelo("jada_pata", NEG, 0.004);
    [mus, pie, rod, pata].forEach(o => { o.visible = false; cuerpo.add(o); });
    return { s, mus, pie, rod, pata };
  });
  const pecho = esfera(0.085, NEG, 0.005); pecho.scale.set(1, 1.7, 0.85); pecho.position.set(0, 0.4, 0.07); pecho.visible = false; cuerpo.add(pecho);
  const cuello = malla(new THREE.CylinderGeometry(0.062, 0.08, 0.26, 24), NEG, 0.005); cuello.position.set(0, 0.6, 0.03); cuello.rotation.x = 0.12; cuello.visible = false; cuerpo.add(cuello);
  for (const s of [-1, 1]) {
    const anca = esfera(0.12, NEG, 0.006); anca.scale.set(0.62, 0.9, 1.15); anca.visible = false; anca.position.set(0.095 * s, 0.12, -0.03); cuerpo.add(anca);
    const pie = esfera(0.045, NEG, 0.004); pie.visible = false; pie.scale.set(0.9, 0.55, 1.6); pie.position.set(0.12 * s, 0.025, 0.08); cuerpo.add(pie);
  }
  // --- cola articulada (12 tramos): sale de atrás, sube por detrás y se enrosca arriba; se mueve como una ola
  const cola = new THREE.Group(); cola.position.set(0, 0.05, -0.15); cuerpo.add(cola);
  const COLA_BASE = [[0, 0, 0], [0.04, 0.0, -0.05], [0.1, 0.05, -0.06], [0.14, 0.15, -0.045], [0.16, 0.27, -0.03], [0.15, 0.38, -0.02], [0.12, 0.46, -0.01], [0.08, 0.49, 0.0]];   // sin tocar el respaldo ni el reposabrazos
  const NC = 12;
  const colaSeg = Array.from({ length: NC }, (_, k) => { const r = 0.031 - k * 0.0011; const c = extremidad(r, NEG, 0.004); cola.add(c); return c; });
  const colaJ = Array.from({ length: NC + 1 }, (_, k) => { const j = esfera(0.031 - k * 0.0011, NEG, 0.004, 14); cola.add(j); return j; });
  // --- collar + medalla J
  const collar = malla(new THREE.TorusGeometry(0.078, 0.016, 10, 36), 0xc4141f, 0.003);
  collar.rotation.x = Math.PI / 2 - 0.3; collar.position.set(0, 0.63, 0.04); cuerpo.add(collar);
  const lzJ = lienzo(128, 128, (c) => {
    c.fillStyle = "#e2b33a"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
    c.strokeStyle = "#9b7418"; c.lineWidth = 9; c.stroke();
    c.fillStyle = "#6b4c0c"; c.font = "900 84px Inter"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("J", 64, 70);
  }); lzJ.pinta({});
  const medalla = new THREE.Group(); medalla.position.set(0, 0.585, 0.118); medalla.rotation.x = -0.15; cuerpo.add(medalla);
  const disco = malla(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 28), 0xe2b33a, 0.002); disco.rotation.x = Math.PI / 2; medalla.add(disco);
  const anilla = malla(new THREE.TorusGeometry(0.008, 0.0025, 6, 12), 0xe2b33a, 0.0015); anilla.position.y = 0.03; medalla.add(anilla);
  const caraJ = new THREE.Mesh(new THREE.CircleGeometry(0.0255, 28), new THREE.MeshBasicMaterial({ map: lzJ.tex })); caraJ.position.z = 0.0045; medalla.add(caraJ);

  // --- patas delanteras (finas y largas)
  // patas delanteras de gato: omóplato, hombro, codo (mira hacia atrás), muñeca y pata
  const brazos = [-1, 1].map(s => {
    const omo = esfera(0.058, NEG, 0.004); omo.scale.set(0.62, 1.25, 0.95); omo.position.set(0.082 * s, 0.53, 0.0); omo.rotation.z = 0.25 * s; cuerpo.add(omo);
    const hombro = esfera(0.05, NEG, 0.004); hombro.position.set(0.092 * s, 0.44, 0.065); cuerpo.add(hombro);
    const sup = extremidadForma(0.046, 0.032, 0.007, NEG, 0.004), inf = extremidadForma(0.03, 0.025, 0.004, NEG, 0.004), meta = extremidadForma(0.025, 0.024, 0.002, NEG, 0.003);
    const codo = esfera(0.033, NEG, 0.003), muneca = esfera(0.026, NEG, 0.003);
    cuerpo.add(sup, inf, meta, codo, muneca);
    const pata = modelo("jada_pata", NEG, 0.004); cuerpo.add(pata);
    const dedos = [-1, 0, 1].map(k => { const d = new THREE.Object3D(); cuerpo.add(d); return [k, d]; });
    return { s, sup, inf, meta, codo, muneca, hombro, omo, pata, dedos };
  });
  // patas de atrás sentada: corvejón (el "talón" del gato) atrás y el empeine apoyado en el suelo
  const corvejones = [-1, 1].map(s => {
    const cv = esfera(0.03, NEG, 0.003); cv.position.set(0.118 * s, 0.05, -0.11); cuerpo.add(cv);
    const emp = extremidadForma(0.03, 0.026, 0.003, NEG, 0.003); cuerpo.add(emp); emp.colocar(new THREE.Vector3(0.118 * s, 0.05, -0.11), new THREE.Vector3(0.125 * s, 0.028, 0.09));
    return [cv, emp];
  });
  // cinemática inversa de 2 huesos: dónde cae el codo (dobla hacia "pol")
  function ik(A, P, L1, L2, pol) {
    const d = new THREE.Vector3().subVectors(P, A), D = Math.min(d.length(), L1 + L2 - 1e-4), u = d.clone().normalize();
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const perp = pol.clone().sub(u.clone().multiplyScalar(pol.dot(u))).normalize();
    return A.clone().addScaledVector(u, a).addScaledVector(perp, h);
  }

  // --- cabeza pequeña y ancha
  const cabeza = new THREE.Group(); cabeza.position.set(0, 0.8, 0.05); cuerpo.add(cabeza);
  const craneo = modelo("jada_cabeza", NEG, 0.006); cabeza.add(craneo);
  const orejas = [-1, 1].map(s => {
    const o = new THREE.Group(); o.position.set(0.105 * s, 0.11, -0.02); o.rotation.z = -0.32 * s; cabeza.add(o);
    const cono = modelo("jada_oreja", NEG, 0.004); cono.position.y = -0.02; o.add(cono);

    return o;
  });

  // ojos rasgados (almendra inclinada), rojo liso
  function dibujaOjo(c, e, W, H) {
    const cx = W / 2, cy = H / 2, rx = W * 0.44, ry = H * 0.36, lado = e.lado;
    const inc = -0.28 * lado;                                     // la esquina de fuera más alta
    c.save(); c.translate(cx, cy); c.rotate(inc);
    const almendra = () => { c.beginPath(); c.moveTo(-rx, 0); c.bezierCurveTo(-rx * 0.5, -ry * 1.35, rx * 0.5, -ry * 1.35, rx, 0); c.bezierCurveTo(rx * 0.5, ry * 1.2, -rx * 0.5, ry * 1.2, -rx, 0); c.closePath(); };
    almendra(); c.save(); c.clip();
    c.fillStyle = "#d3121c"; c.fillRect(-W, -H, 2 * W, 2 * H);
    const pr = e.sorpresa ? 0.5 : 0.14;
    c.fillStyle = "#0b0a0e"; c.beginPath(); c.ellipse(e.mx * rx * 0.35, e.my * ry * 0.3, rx * pr, ry * 0.85, 0, 0, 7); c.fill();
    c.fillStyle = PIEL_OSC;                                       // párpado de arriba
    const y0 = -ry * 1.05 + (1 - e.ap) * ry * 2.1;
    const xIn = -lado * rx * 1.2, xOut = lado * rx * 1.2;
    const yIn = y0 + e.ang * ry * 0.9, yOut = y0 - e.ang * ry * 0.4;
    c.beginPath(); c.moveTo(xIn, -H); c.lineTo(xOut, -H); c.lineTo(xOut, yOut); c.lineTo(xIn, yIn); c.closePath(); c.fill();
    if (e.abajo > 0) { c.beginPath(); c.ellipse(0, ry * 1.9 - e.abajo * ry * 1.1, rx * 1.4, ry, 0, 0, 7); c.fill(); }
    c.restore();
    c.strokeStyle = "#08070b"; c.lineWidth = H * 0.07; almendra(); c.stroke();
    c.restore();
  }
  const ojos = [-1, 1].map(s => {
    const lz = lienzo(160, 112, dibujaOjo);
    const p = placa(0.1, 0.07, lz); p.position.set(0.068 * s, 0.012, 0.15); p.rotation.y = 0.42 * s; cabeza.add(p);
    return { s, lz, p };
  });
  // gafas (solo en escenas con ordenador)
  const gafas = new THREE.Group(); cabeza.add(gafas);
  const ORO = 0xd8a92e;
  for (const o of ojos) {
    const aro = malla(new THREE.TorusGeometry(0.052, 0.0055, 10, 40), ORO, 0.002);
    aro.position.set(0.07 * o.s, 0.012, 0.176); aro.rotation.y = 0.36 * o.s; gafas.add(aro);
    const patilla = extremidad(0.004, ORO, 0.0015); gafas.add(patilla);
    patilla.colocar(new THREE.Vector3(0.118 * o.s, 0.016, 0.142), new THREE.Vector3(0.17 * o.s, 0.04, -0.02));
  }
  const puente = extremidad(0.0045, ORO, 0.0015); gafas.add(puente);
  puente.colocar(new THREE.Vector3(-0.022, 0.03, 0.19), new THREE.Vector3(0.022, 0.03, 0.19));

  // boca + nariz
  function dibujaBoca(c, e, W, H) {
    const cx = W / 2;
    c.fillStyle = "#c9607a"; c.strokeStyle = "#08070b"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(cx - 18, 14); c.lineTo(cx + 18, 14); c.quadraticCurveTo(cx + 4, 38, cx, 40); c.quadraticCurveTo(cx - 4, 38, cx - 18, 14); c.fill(); c.stroke();
    c.lineWidth = 6; c.lineCap = "round";
    const ab = e.ab, ancho = e.ancho;
    c.beginPath(); c.moveTo(cx, 40); c.lineTo(cx, 52); c.stroke();
    if (ab > 0.05 && e.vis === "o") {                                      // "o": boquita redonda
      c.fillStyle = "#4a0c14"; c.beginPath(); c.ellipse(cx, 58 + ab * 14, 12 + ab * 8, 8 + ab * 22, 0, 0, 7); c.fill(); c.stroke();
    } else if (ab > 0.05) {
      const h = (10 + ab * 44) * (e.vis === "e" ? 0.55 : 1), w = (24 + ancho * 20) * (e.vis === "e" ? 1.35 : 1);
      c.fillStyle = "#4a0c14"; c.beginPath();
      if (e.forma === "triste") { c.moveTo(cx - w, 52 + h); c.quadraticCurveTo(cx, 48, cx + w, 52 + h); c.quadraticCurveTo(cx, 52 + h * 1.25, cx - w, 52 + h); }
      else { const f = e.forma === "feliz" ? 4 : 0; c.moveTo(cx - w, 52 - f); c.quadraticCurveTo(cx, 58, cx + w, 52 - f); c.quadraticCurveTo(cx, 52 + h * 1.6, cx - w, 52 - f); }
      c.fill(); c.stroke();
      c.fillStyle = "#e04a62"; c.beginPath(); c.ellipse(cx, 52 + h * 0.95, w * 0.45, h * 0.28, 0, 0, 7); c.fill();
      c.fillStyle = "#f4f1ea";
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w * 0.55, 54); c.lineTo(cx + s * w * 0.4, 54); c.lineTo(cx + s * w * 0.47, 54 + 9 + (e.forma === "enfadada" ? 6 : 0)); c.fill(); }
    } else {
      const sub = e.forma === "feliz" ? 10 : e.forma === "triste" ? -6 : 4;
      c.beginPath(); c.moveTo(cx - 28 - ancho * 10, 50 - sub * 0.5); c.quadraticCurveTo(cx - 14, 52 + sub, cx, 52); c.quadraticCurveTo(cx + 14, 52 + sub, cx + 28 + ancho * 10, 50 - sub * 0.5); c.stroke();
      if (e.forma === "chulo") { c.beginPath(); c.moveTo(cx + 28, 46); c.lineTo(cx + 40, 38); c.stroke(); }
    }
  }
  const lzB = lienzo(160, 128, dibujaBoca);
  const boca = placa(0.085, 0.068, lzB); boca.position.set(0, -0.052, 0.151); cabeza.add(boca);
  // bigotes largos: cada uno sale de su sitio y se abren hacia fuera (no se juntan)
  const BIG = new THREE.MeshBasicMaterial({ color: 0xd8d3e2 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const geo = new THREE.CylinderGeometry(0.0011, 0.0018, 0.14, 5); geo.translate(0, 0.07, 0);   // nace en la base
    const b = new THREE.Mesh(geo, BIG);
    b.position.set(0.05 * s, -0.045 - k * 0.017, 0.149 - k * 0.005);
    b.rotation.order = "YXZ"; b.rotation.y = -0.25 * s; b.rotation.z = -s * (Math.PI / 2 - 0.16 + k * 0.17);
    cabeza.add(b);
  }

  // por defecto mirada "de sobrada" (ojos entornados)
  const EMO = {
    normal: { ap: 0.78, ang: 0.15, abajo: 0, forma: "normal", oreja: 0 },
    enfadada: { ap: 0.75, ang: 0.8, abajo: 0, forma: "enfadada", oreja: 0.55 },
    feliz: { ap: 0.9, ang: -0.1, abajo: 0.45, forma: "feliz", oreja: -0.1 },
    sonrisota: { ap: 0.9, ang: 0, abajo: 0.75, forma: "feliz", oreja: -0.15, ancho: 1 },
    triste: { ap: 0.75, ang: -0.6, abajo: 0, forma: "triste", oreja: 0.7 },
    confuso: { ap: 0.85, ang: 0.25, abajo: 0, forma: "normal", oreja: 0.25, asim: 1 },
    orgullo: { ap: 0.58, ang: 0.2, abajo: 0.15, forma: "feliz", oreja: -0.1 },
    chulo: { ap: 0.5, ang: 0.35, abajo: 0.1, forma: "chulo", oreja: 0 },
    sorpresa: { ap: 1.05, ang: -0.2, abajo: 0, forma: "normal", oreja: -0.25, sorpresa: 1 },
    concentrada: { ap: 0.6, ang: 0.3, abajo: 0, forma: "normal", oreja: 0.1 },
    calma: { ap: 0.7, ang: 0, abajo: 0.1, forma: "feliz", oreja: 0 },
    risa: { ap: 0.9, ang: -0.2, abajo: 0.95, forma: "feliz", oreja: -0.2, ancho: 1, boca: 0.55 },
    flipando: { ap: 1.15, ang: -0.35, abajo: 0, forma: "normal", oreja: -0.3, sorpresa: 1, boca: 0.35, vis: "o" },
    picara: { ap: 0.55, ang: 0.45, abajo: 0.25, forma: "chulo", oreja: 0.1, asim: 1 },
    asco: { ap: 0.6, ang: 0.6, abajo: 0.3, forma: "triste", oreja: 0.5 },
    asustada: { ap: 1.1, ang: -0.45, abajo: 0, forma: "triste", oreja: 0.8, sorpresa: 0, susto: 1 },
    contenta: { ap: 0.85, ang: -0.15, abajo: 0.55, forma: "feliz", oreja: -0.15, ancho: 0.6 },
  };
  const _v = new THREE.Vector3();
  let yaw = 0, pitch = 0; const suaves = [];

  function actualizar(e) {
    const T = e.T, em = EMO[e.emocion] || EMO.normal;
    const gk = e.gafasK ?? (e.gafas ? 1 : 0);
    gafas.visible = gk > 0.001;
    const ek = facil(gk);
    gafas.position.set(0.12 * (1 - ek), -0.32 * (1 - ek), 0.2 * (1 - ek)); gafas.rotation.x = -0.6 * (1 - ek);
    cuerpo.scale.y = 1 + Math.sin(T * 2.2) * 0.006;
    cuerpo.rotation.z = Math.sin(T * 0.7) * 0.015; cuerpo.rotation.x = Math.sin(T * 0.9 + 1) * 0.012;
    const pts = e.vuelo ? COLA_BASE.map((_, k) => new THREE.Vector3(Math.sin(T * 9 + k) * 0.02 * k, 0.05 - k * 0.03, -0.06 * k - Math.sin(T * 7 - k * 0.6) * 0.015 * k)) : COLA_BASE.map(([x, y, z], k) => new THREE.Vector3(x + Math.sin(T * 1.5 - k * 0.55) * 0.011 * k, y + (em.oreja > 0.5 ? -0.03 * k / 7 : 0), z + Math.cos(T * 1.2 - k * 0.5) * 0.006 * k));
    const curvaC = new THREE.CatmullRomCurve3(pts).getPoints(NC);
    for (let k = 0; k < NC; k++) colaSeg[k].colocar(curvaC[k], curvaC[k + 1]);
    curvaC.forEach((q, k) => colaJ[k].position.copy(q));
    // espalda y cuello: se encorva si está triste, se estira si está contenta
    const encorva = (em.forma === "triste" ? 0.08 : 0) - (em.forma === "feliz" ? 0.03 : 0);
    cuerpo.rotation.x += encorva; cuello.rotation.x = 0.12 + pitch * 0.3;
    g.updateMatrixWorld(true);
    if (e.miraW) {
      _v.copy(e.miraW); cuerpo.worldToLocal(_v); _v.sub(cabeza.position);
      const ty = limita(Math.atan2(_v.x, _v.z), -0.7, 0.7), tp = limita(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.35, 0.35);
      yaw = suave(yaw, ty, 0.14); pitch = suave(pitch, tp, 0.14);
    }
    const habla = e.habla ? e.boca : 0;
    cabeza.rotation.set(pitch + Math.sin(T * 7) * habla * 0.04 + (e.cabX || 0), yaw, Math.sin(T * 1.1) * 0.04 + (em.asim ? 0.14 : 0) + (e.cabZ || 0));
    orejas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -0.32 * s - (e.vuelo ? 0.9 : em.oreja) * 0.45 * s; o.rotation.x = -em.oreja * 0.35; const tw = Math.max(0, Math.sin(T * 2.7 + i * 2.1) - 0.93) * 6; o.rotation.z += tw * 0.25 * s; o.rotation.y = tw * 0.3 * s; });
    const parp = e.parp ? 0.08 : 1;
    ojos.forEach(o => o.lz.pinta({ ap: +(em.ap * parp).toFixed(2), ang: em.ang * (em.asim && o.s > 0 ? 0.2 : 1), abajo: em.abajo, lado: o.s, mx: +limita(yaw / 0.6, -1, 1).toFixed(2), my: +limita(pitch / 0.4, -1, 1).toFixed(2), sorpresa: em.sorpresa || 0 }));
    const vis = e.vuelo ? "a" : habla > 0.25 ? ["a", "e", "o", "a"][Math.floor(T * 7.5) % 4] : "a";
    lzB.pinta({ ab: +(e.vuelo ? 1 : habla * 0.9 + (em.sorpresa || em.susto ? 0.3 : 0) + (em.boca || 0)).toFixed(2), forma: em.forma, ancho: em.ancho || 0, vis: em.vis || vis });
    const pose = e.vuelo ? "vuelo" : (e.pose || "sentada");
    cuerpoE.visible = !e.vuelo; cuerpoV.visible = !!e.vuelo;
    patasAtras.forEach(({ s, mus, pie, rod, pata }, i) => {
      [mus, pie, rod, pata].forEach(o => o.visible = !!e.vuelo);
      if (!e.vuelo) return;
      const H = new THREE.Vector3(0.07 * s, 0.08, -0.03), w = Math.sin(T * 13 + i * 2) * 0.05;          // patas estiradas y pataleando
      const P = new THREE.Vector3(0.22 * s + w, -0.32 + w * 0.5, -0.12 + Math.cos(T * 11 + i) * 0.05);
      const C = ik(H, P, 0.2, 0.2, new THREE.Vector3(0.3 * s, 0, 1));
      mus.colocar(H, C); pie.colocar(C, P); rod.position.copy(C); pata.position.copy(P); pata.rotation.x = -1.2;
    });
    corvejones.forEach(([cv, emp]) => { cv.visible = emp.visible = !e.vuelo; });
    brazos.forEach(({ s, sup, inf, meta, codo, muneca, hombro, omo, pata, dedos }, i) => {
      const H = hombro.position; let P;
      if (pose === "teclado") {
        const tec = e.teclea ? Math.max(0, Math.sin(T * 17 + i * Math.PI)) * 0.04 : 0;
        P = new THREE.Vector3(0.08 * s, 0.33 + tec, 0.4);
        if (e.habla && !e.teclea && s > 0) P.set(0.12, 0.42 + habla * 0.05, 0.38);
      } else if (pose === "nalgada" && s > 0) {                           // ¡zas! barrido de la pata
        const k = facil(e.nalgadaK || 0), A0 = new THREE.Vector3(0.3, 0.9, -0.05);
        let B0 = e.nalgadaW ? cuerpo.worldToLocal(e.nalgadaW.clone()) : new THREE.Vector3(0.44, 0.25, 0.57);
        const dH = B0.clone().sub(H); if (dH.length() > 0.45) B0 = H.clone().addScaledVector(dH.normalize(), 0.45);   // el brazo NO se estira
        P = A0.lerp(B0, k);
      } else if (pose === "vuelo") {                                      // brazos abiertos y estirados
        P = new THREE.Vector3(0.36 * s + Math.sin(T * 14 + i * 3) * 0.04, 0.78 + Math.cos(T * 12 + i) * 0.06, 0.12);
      } else if (pose === "saluda" && s > 0) {
        P = new THREE.Vector3(0.2, 0.82 + Math.sin(T * 9) * 0.03, 0.16 + Math.sin(T * 9) * 0.03);
      } else if (pose === "senala" && s > 0) {
        P = new THREE.Vector3(0.12, 0.6, 0.38);
      } else if (pose === "brazos_arriba") {
        P = new THREE.Vector3(0.2 * s, 0.95 + Math.sin(T * 10 + i) * 0.03, 0.12);
      } else {
        P = new THREE.Vector3(0.085 * s, 0.025, 0.17);
        if (e.habla && s > 0 && pose === "sentada") P.set(0.08, 0.025 + habla * 0.03, 0.15);
      }
      if (s > 0 && gk > 0.001 && gk < 0.999) {                 // la pata lleva las gafas
        const q = new THREE.Vector3(0.11, 0.0, 0.16); gafas.localToWorld(q); cuerpo.worldToLocal(q);
        const mano = Math.sin(Math.PI * limita(gk, 0, 1)) > 0 ? 1 : 0; P.lerp(q, Math.min(1, Math.sin(Math.PI * gk) * 1.6) * mano);
      }
      const prev = suaves[i]; if (prev) P.lerp(prev, 0.45); suaves[i] = P.clone();
      pata.position.copy(P);
      dedos.forEach(([k, d]) => d.position.set(P.x + k * 0.022, P.y - 0.01, P.z + 0.05 - Math.abs(k) * 0.008));
      // muñeca: un poco por encima y detrás de la pata cuando apoya; en línea si el brazo va en el aire
      const apoya = P.y < 0.12, dir = P.clone().sub(H).normalize();
      const W = apoya ? P.clone().add(new THREE.Vector3(0, 0.065, -0.02)) : P.clone().addScaledVector(dir, -0.06);
      const C = ik(H, W, 0.19, 0.2, new THREE.Vector3(0.25 * s, 0.05, -1));   // el codo de gato apunta hacia atrás
      codo.position.copy(C); muneca.position.copy(W); sup.colocar(H, C); inf.colocar(C, W); meta.colocar(W, P);
      omo.position.y = 0.53 + (C.y - 0.3) * 0.08;                        // el omóplato se mueve un poco con el brazo
    });
  }
  toon = _toon;
  return { g, cabeza, actualizar, alturaCabeza: 0.8 };
}
