// JADA: gata negra, ojos rojo liso (sin brillos), gafas doradas, collar rojo con medalla "J".
function crearGato() {
  const NEG = 0x2b2735, PIEL_OSC = "#26222f";
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);

  // --- cuerpo sentado
  const torso = esfera(0.2, NEG, 0.007, 40); torso.scale.set(0.85, 1.45, 0.8); torso.position.set(0, 0.3, 0); cuerpo.add(torso);
  const pecho = esfera(0.1, NEG, 0.005); pecho.scale.set(1, 1.2, 0.6); pecho.position.set(0, 0.42, 0.12); cuerpo.add(pecho);
  for (const s of [-1, 1]) {
    const m = esfera(0.11, NEG, 0.007); m.scale.set(0.7, 0.75, 1.1); m.position.set(0.12 * s, 0.09, 0.04); cuerpo.add(m);
    const pie = esfera(0.055, NEG, 0.005); pie.scale.set(0.9, 0.6, 1.4); pie.position.set(0.13 * s, 0.03, 0.16); cuerpo.add(pie);
  }
  // --- cola
  const cola = new THREE.Group(); cola.position.set(0, 0.08, -0.18); cuerpo.add(cola);
  const curva = new THREE.CatmullRomCurve3([[0, 0, 0], [0.18, -0.03, -0.14], [0.33, 0.12, -0.13], [0.37, 0.34, -0.05], [0.3, 0.48, 0.02]].map(p => new THREE.Vector3(...p)));
  cola.add(malla(new THREE.TubeGeometry(curva, 48, 0.045, 14, false), NEG, 0.005));
  const punta = esfera(0.045, NEG, 0.005); punta.position.set(0.3, 0.48, 0.02); cola.add(punta);

  // --- collar + medalla J
  const collar = malla(new THREE.TorusGeometry(0.13, 0.021, 12, 40), 0xc4141f, 0.004);
  collar.rotation.x = Math.PI / 2 - 0.12; collar.scale.set(1, 0.92, 1); collar.position.set(0, 0.5, 0.01); cuerpo.add(collar);
  const lzJ = lienzo(128, 128, (c) => {
    c.fillStyle = "#e2b33a"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
    c.strokeStyle = "#9b7418"; c.lineWidth = 8; c.stroke();
    c.fillStyle = "#6b4c0c"; c.font = "900 84px Inter"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("J", 64, 70);
  }); lzJ.pinta({});
  const medalla = new THREE.Group(); medalla.position.set(0, 0.445, 0.19); medalla.rotation.x = -0.2; cuerpo.add(medalla);
  const disco = malla(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 32), 0xe2b33a, 0.003); disco.rotation.x = Math.PI / 2; medalla.add(disco);
  const caraJ = new THREE.Mesh(new THREE.CircleGeometry(0.041, 32), new THREE.MeshBasicMaterial({ map: lzJ.tex })); caraJ.position.z = 0.0055; medalla.add(caraJ);

  // --- patas delanteras (brazos)
  const brazos = [-1, 1].map(s => {
    const b = extremidad(0.044, NEG, 0.005); cuerpo.add(b);
    const hombro = esfera(0.058, NEG, 0.005); hombro.position.set(0.11 * s, 0.42, 0.06); cuerpo.add(hombro);
    const pata = esfera(0.055, NEG, 0.005); pata.scale.set(1, 0.7, 1.2); cuerpo.add(pata);
    return { s, b, hombro, pata };
  });

  // --- cabeza
  const cabeza = new THREE.Group(); cabeza.position.set(0, 0.7, 0.02); cuerpo.add(cabeza);
  const craneo = esfera(0.24, NEG, 0.007, 48); craneo.scale.set(1.0, 0.92, 0.92); cabeza.add(craneo);
  for (const s of [-1, 1]) {
    const mej = esfera(0.08, NEG, 0.005); mej.scale.set(1, 0.75, 0.85); mej.position.set(0.12 * s, -0.085, 0.09); cabeza.add(mej);
  }
  const hocico = esfera(0.085, NEG, 0.004); hocico.scale.set(1.25, 0.8, 0.8); hocico.position.set(0, -0.085, 0.16); cabeza.add(hocico);
  const orejas = [-1, 1].map(s => {
    const o = new THREE.Group(); o.position.set(0.15 * s, 0.17, -0.01); o.rotation.z = -0.38 * s; cabeza.add(o);
    const cono = malla(new THREE.ConeGeometry(0.1, 0.22, 28), NEG, 0.005); cono.position.y = 0.08; o.add(cono);
    const dentro = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 24), toon(0x6e3346)); dentro.scale.z = 0.45; dentro.position.set(0, 0.06, 0.045); o.add(dentro);
    return o;
  });

  // ojos: placa con textura (rojo liso, pupila rasgada, párpado según emoción)
  function dibujaOjo(c, e, W, H) {
    const cx = W / 2, cy = H / 2, rx = W * 0.4, ry = H * 0.44;
    c.save(); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.clip();
    c.fillStyle = "#d3121c"; c.fillRect(0, 0, W, H);
    const pr = e.sorpresa ? 0.55 : 0.22;
    c.fillStyle = "#0b0a0e"; c.beginPath(); c.ellipse(cx + e.mx * rx * 0.35, cy + e.my * ry * 0.3, rx * pr, ry * 0.62, 0, 0, 7); c.fill();
    c.fillStyle = PIEL_OSC;
    const top = cy - ry - 2, lado = e.lado;                       // párpado de arriba (inclinado)
    const y0 = top + (1 - e.ap) * ry * 2;
    const yIn = y0 + e.ang * ry * 0.9, yOut = y0 - e.ang * ry * 0.5;
    const xIn = lado > 0 ? 0 : W, xOut = lado > 0 ? W : 0;
    c.beginPath(); c.moveTo(xIn, -5); c.lineTo(xOut, -5); c.lineTo(xOut, yOut); c.lineTo(xIn, yIn); c.closePath(); c.fill();
    if (e.abajo > 0) { c.beginPath(); c.ellipse(cx, cy + ry * 1.75 - e.abajo * ry * 0.9, rx * 1.3, ry, 0, 0, 7); c.fill(); }
    c.restore();
    c.strokeStyle = "#08070b"; c.lineWidth = W * 0.06; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke();
  }
  const ojos = [-1, 1].map(s => {
    const lz = lienzo(128, 144, dibujaOjo);
    const p = placa(0.13, 0.146, lz); p.position.set(0.095 * s, 0.025, 0.205); p.rotation.y = 0.42 * s; cabeza.add(p);
    return { s, lz, p };
  });
  // gafas doradas
  const ORO = 0xd8a92e;
  for (const o of ojos) {
    const aro = malla(new THREE.TorusGeometry(0.074, 0.0075, 10, 40), ORO, 0.003);
    aro.position.set(0.103 * o.s, 0.025, 0.236); aro.rotation.y = 0.38 * o.s; cabeza.add(aro);
    const patilla = extremidad(0.005, ORO, 0.002); cabeza.add(patilla);
    patilla.colocar(new THREE.Vector3(0.168 * o.s, 0.03, 0.19), new THREE.Vector3(0.22 * o.s, 0.05, -0.02));
  }
  const puente = extremidad(0.006, ORO, 0.002); cabeza.add(puente);
  puente.colocar(new THREE.Vector3(-0.034, 0.045, 0.252), new THREE.Vector3(0.034, 0.045, 0.252));

  // boca + nariz: placa con textura
  function dibujaBoca(c, e, W, H) {
    const cx = W / 2;
    c.fillStyle = "#c9607a"; c.strokeStyle = "#08070b"; c.lineWidth = 5;      // nariz
    c.beginPath(); c.moveTo(cx - 20, 14); c.lineTo(cx + 20, 14); c.quadraticCurveTo(cx + 4, 40, cx, 42); c.quadraticCurveTo(cx - 4, 40, cx - 20, 14); c.fill(); c.stroke();
    c.lineWidth = 6; c.lineCap = "round";
    const ab = e.ab, ancho = e.ancho;
    c.beginPath(); c.moveTo(cx, 42); c.lineTo(cx, 54); c.stroke();
    if (ab > 0.05) {                                                          // boca abierta
      const h = 10 + ab * 46, w = 26 + ancho * 22;
      c.fillStyle = "#4a0c14"; c.beginPath();
      if (e.forma === "triste") { c.moveTo(cx - w, 54 + h); c.quadraticCurveTo(cx, 50, cx + w, 54 + h); c.quadraticCurveTo(cx, 54 + h * 1.25, cx - w, 54 + h); }
      else { c.moveTo(cx - w, 54 - (e.forma === "feliz" ? 4 : 0)); c.quadraticCurveTo(cx, 60, cx + w, 54 - (e.forma === "feliz" ? 4 : 0)); c.quadraticCurveTo(cx, 54 + h * 1.6, cx - w, 54); }
      c.fill(); c.stroke();
      c.fillStyle = "#e04a62"; c.beginPath(); c.ellipse(cx, 54 + h * 0.95, w * 0.45, h * 0.28, 0, 0, 7); c.fill();
      c.fillStyle = "#f4f1ea";                                                // colmillitos
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w * 0.55, 56); c.lineTo(cx + s * w * 0.42, 56); c.lineTo(cx + s * w * 0.48, 56 + 9 + (e.forma === "enfadada" ? 6 : 0)); c.fill(); }
    } else {                                                                 // boca cerrada (ω)
      const sub = e.forma === "feliz" ? 10 : e.forma === "triste" ? -6 : 4;
      c.beginPath(); c.moveTo(cx - 30 - ancho * 10, 52 - sub * 0.5); c.quadraticCurveTo(cx - 15, 54 + sub, cx, 54); c.quadraticCurveTo(cx + 15, 54 + sub, cx + 30 + ancho * 10, 52 - sub * 0.5); c.stroke();
      if (e.forma === "chulo") { c.beginPath(); c.moveTo(cx + 30, 48); c.lineTo(cx + 42, 40); c.stroke(); }
    }
  }
  const lzB = lienzo(160, 128, dibujaBoca);
  const boca = placa(0.13, 0.104, lzB); boca.position.set(0, -0.075, 0.236); cabeza.add(boca);
  // bigotes
  const BIG = new THREE.MeshBasicMaterial({ color: 0xcfc9da });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0012, 0.2, 5), BIG);
    b.position.set(0.16 * s, -0.08 + k * 0.022 - 0.02, 0.16); b.rotation.z = Math.PI / 2 + s * (0.18 - k * 0.15); b.rotation.y = -0.35 * s;
    cabeza.add(b);
  }

  const EMO = {
    normal: { ap: 1, ang: 0, abajo: 0, forma: "normal", oreja: 0 },
    enfadada: { ap: 0.85, ang: 0.75, abajo: 0, forma: "enfadada", oreja: 0.5 },
    feliz: { ap: 0.95, ang: -0.1, abajo: 0.45, forma: "feliz", oreja: -0.1 },
    sonrisota: { ap: 0.95, ang: 0, abajo: 0.75, forma: "feliz", oreja: -0.15, ancho: 1 },
    triste: { ap: 0.8, ang: -0.6, abajo: 0, forma: "triste", oreja: 0.7 },
    confuso: { ap: 0.9, ang: 0.25, abajo: 0, forma: "normal", oreja: 0.25, asim: 1 },
    orgullo: { ap: 0.62, ang: 0.15, abajo: 0.15, forma: "feliz", oreja: -0.1 },
    chulo: { ap: 0.55, ang: 0.35, abajo: 0.1, forma: "chulo", oreja: 0 },
    sorpresa: { ap: 1.05, ang: -0.2, abajo: 0, forma: "normal", oreja: -0.25, sorpresa: 1 },
    concentrada: { ap: 0.68, ang: 0.3, abajo: 0, forma: "normal", oreja: 0.1 },
    calma: { ap: 0.85, ang: 0, abajo: 0.1, forma: "feliz", oreja: 0 },
  };
  const _v = new THREE.Vector3();
  let yaw = 0, pitch = 0;

  function actualizar(e) {
    const T = e.T, em = EMO[e.emocion] || EMO.normal;
    // respiración y balanceo
    cuerpo.scale.y = 1 + Math.sin(T * 2.2) * 0.008;
    cola.rotation.y = Math.sin(T * 1.3) * 0.25; cola.rotation.x = Math.sin(T * 0.9) * 0.08;
    // mirada
    g.updateMatrixWorld(true);
    if (e.miraW) {
      _v.copy(e.miraW); cuerpo.worldToLocal(_v); _v.sub(cabeza.position);
      const ty = limita(Math.atan2(_v.x, _v.z), -0.7, 0.7), tp = limita(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.35, 0.35);
      yaw = suave(yaw, ty, 0.25); pitch = suave(pitch, tp, 0.25);
    }
    const habla = e.habla ? e.boca : 0;
    cabeza.rotation.set(pitch + Math.sin(T * 7) * habla * 0.04 + (e.cabX || 0), yaw, Math.sin(T * 1.1) * 0.04 + (em.asim ? 0.14 : 0) + (e.cabZ || 0));
    // orejas
    orejas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -0.38 * s - em.oreja * 0.4 * s; o.rotation.x = -em.oreja * 0.35 + (e.erizado ? Math.sin(T * 40) * 0.05 : 0); });
    // ojos
    const parp = e.parp ? 0.08 : 1;
    ojos.forEach(o => o.lz.pinta({ ap: +(em.ap * parp).toFixed(2), ang: em.ang * (em.asim && o.s > 0 ? 0.2 : 1), abajo: em.abajo, lado: o.s, mx: +limita(yaw / 0.6, -1, 1).toFixed(2), my: +limita(pitch / 0.4, -1, 1).toFixed(2), sorpresa: em.sorpresa || 0 }));
    // boca
    lzB.pinta({ ab: +(habla * 0.9 + (em.sorpresa ? 0.3 : 0)).toFixed(2), forma: em.forma, ancho: em.ancho || 0 });
    // patas delanteras
    const pose = e.pose || "teclado";
    brazos.forEach(({ s, b, hombro, pata }, i) => {
      const H = hombro.position;
      let P;
      if (pose === "teclado") {
        const tec = e.teclea ? Math.max(0, Math.sin(T * 17 + i * Math.PI)) * 0.045 : 0;
        P = new THREE.Vector3(0.1 * s, 0.35 + tec, 0.38);
      } else if (pose === "saluda" && s > 0) {
        P = new THREE.Vector3(0.3, 0.72 + Math.sin(T * 9) * 0.03, 0.2 + Math.sin(T * 9) * 0.04);
      } else if (pose === "senala" && s > 0) {
        P = new THREE.Vector3(0.18, 0.55, 0.45);
      } else if (pose === "brazos_arriba") {
        P = new THREE.Vector3(0.28 * s, 0.85 + Math.sin(T * 10 + i) * 0.03, 0.15);
      } else {
        P = new THREE.Vector3(0.1 * s, 0.35, 0.38);
      }
      if (e.habla && pose === "teclado" && !e.teclea && s > 0) P.set(0.16, 0.42 + habla * 0.05, 0.4);   // gesto al hablar
      pata.position.copy(P); b.colocar(H, P);
    });
  }
  return { g, cabeza, actualizar, alturaCabeza: 0.7 };
}
