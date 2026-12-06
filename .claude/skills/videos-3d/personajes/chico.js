// JUAN: pelo castaño corto, ojos castaños, gafas negras, perilla pequeña y bigote. Sudadera con capucha y vaqueros.
function crearChico() {
  const PIEL = 0xf0c29e, PELO = 0x5a3920, SUD = 0x1f7566, VAQ = 0x243049, NEGRO = 0x18161c;
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);

  // piernas y zapatillas
  const piernas = [-1, 1].map(s => {
    const muslo = extremidadForma(0.088, 0.072, 0.008, VAQ, 0.006), pierna = extremidadForma(0.07, 0.06, 0.006, VAQ, 0.006);
    cuerpo.add(muslo, pierna);
    const rod = esfera(0.071, VAQ, 0.005); cuerpo.add(rod);
    const tobillo = esfera(0.06, VAQ, 0.004); cuerpo.add(tobillo);
    // el pie entero (zapatilla, cordones, vuelta del vaquero) va en un grupo que sigue al tobillo
    const pie = new THREE.Group(); cuerpo.add(pie);
    for (let k = 0; k < 3; k++) { const c = malla(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6), 0x2b2b31, 0); c.rotation.z = Math.PI / 2; c.position.set(0, 0.004 - k * 0.008, 0.085 + k * 0.022); pie.add(c); }
    const vuelta = malla(new THREE.TorusGeometry(0.072, 0.016, 8, 24), 0x34466b, 0.003); vuelta.rotation.x = Math.PI / 2; vuelta.position.set(0, 0.05, 0); pie.add(vuelta);
    const zapE = modelo("juan_zapato", 0xffffff, 0.005); zapE.position.set(0, -0.042, 0.05); pie.add(zapE);
    return { s, muslo, pierna, rod, tobillo, pie };
  });
  const caderaG = new THREE.Group(); cuerpo.add(caderaG);
  const cadera = esfera(0.2, VAQ, 0.006); cadera.scale.set(1.05, 0.55, 0.72); cadera.position.y = 0.92; caderaG.add(cadera); cadera.visible = false;
  caderaG.add(modelo("juan_cadera", VAQ, 0.006));
  // culazo (para el gag de los Levi's): dos nalgas que crecen y tiemblan como gelatina
  const lzBol = lienzo(128, 128, (c) => {
    c.strokeStyle = "#e9a23b"; c.lineWidth = 5; c.setLineDash([9, 6]);
    c.strokeRect(14, 10, 100, 104); c.beginPath(); c.moveTo(22, 46); c.quadraticCurveTo(46, 30, 64, 52); c.quadraticCurveTo(82, 30, 106, 46); c.stroke();
    c.beginPath(); c.moveTo(22, 60); c.quadraticCurveTo(46, 44, 64, 66); c.quadraticCurveTo(82, 44, 106, 60); c.stroke();
  }); lzBol.pinta({});
  const nalgas = [-1, 1].map(s => {
    const g2 = new THREE.Group(); g2.position.set(0.078 * s, 0.875, -0.07); g2.visible = false; caderaG.add(g2);
    const m = esfera(0.1, VAQ, 0.006, 28); g2.add(m);
    const bol = placa(0.1, 0.1, lzBol); bol.position.set(0, 0.0, -0.101); bol.rotation.y = Math.PI; g2.add(bol);
    if (s < 0) { const tab = malla(cajaRedonda(0.012, 0.03, 0.006, 0.002), 0xc8102e, 0.001); tab.position.set(0.045, 0.015, -0.098); g2.add(tab); }
    return { s, g2 };
  });
  const cinturon = malla(new THREE.CylinderGeometry(0.192, 0.192, 0.03, 32), 0x3a2a1c, 0.003); cinturon.scale.z = 0.73; cinturon.position.y = 0.97; caderaG.add(cinturon);
  const hebilla = malla(cajaRedonda(0.05, 0.034, 0.012, 0.004), 0xc9cbd1, 0.002); hebilla.position.set(0, 0.97, 0.145); caderaG.add(hebilla);

  // torso (sudadera)
  const cintura = new THREE.Group(); cintura.position.y = 0.95; caderaG.add(cintura);   // la espalda se dobla por la cintura
  const pecho = new THREE.Group(); pecho.position.y = -0.95; cintura.add(pecho);
  const torso = malla(new THREE.CapsuleGeometry(0.19, 0.38, 10, 28), SUD, 0.007); torso.scale.set(1.08, 1, 0.72); torso.position.y = 1.2; pecho.add(torso); torso.visible = false;
  pecho.add(modelo("juan_torso", SUD, 0.007));
  const bolsillo = malla(new THREE.BoxGeometry(0.22, 0.1, 0.02), 0x1a6457, 0.003); bolsillo.position.set(0, 1.04, 0.13); bolsillo.rotation.x = -0.12; pecho.add(bolsillo); bolsillo.visible = false;
  const goma = malla(new THREE.CylinderGeometry(0.176, 0.17, 0.05, 32), 0x1a6457, 0.004); goma.scale.z = 0.74; goma.position.y = 0.995; pecho.add(goma);
  const capucha = malla(new THREE.TorusGeometry(0.085, 0.032, 12, 28), SUD, 0.005); capucha.position.set(0, 1.47, -0.105); capucha.rotation.x = 1.25; capucha.scale.set(1.05, 1, 1); pecho.add(capucha); capucha.visible = false;
  // acreditación colgada (cinta a rayas rojas y blancas + tarjeta STAFF)
  const lzCinta = lienzo(32, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#d81f2a"; c.fillRect(0, i * 8, 32, 8); } });
  lzCinta.pinta({}); lzCinta.tex.wrapT = THREE.RepeatWrapping; lzCinta.tex.repeat.set(1, 3);
  for (const s of [-1, 1]) {
    const pts = [[0.058, 1.6, -0.012], [0.062, 1.575, 0.015], [0.066, 1.53, 0], [0.07, 1.47, 0], [0.058, 1.39, 0], [0.036, 1.31, 0], [0.014, 1.275, 0]].map(([x, y, z]) => {
      if (y < 1.575) z = superficieTorso(x, y) + 0.009;
      return new THREE.Vector3(x * s, y, z);
    });
    const cinta = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.007, 6, false), new THREE.MeshBasicMaterial({ map: lzCinta.tex }));
    pecho.add(cinta);
  }
  const lzAcr = lienzo(128, 160, (c, e, W, H) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d81f2a"; c.fillRect(0, 0, W, 40);
    c.fillStyle = "#fff"; c.font = "900 28px Inter"; c.textAlign = "center"; c.fillText("STAFF", W / 2, 30);
    c.fillStyle = "#c9c9d2"; c.fillRect(34, 54, 60, 60); c.fillStyle = "#1a1a22"; c.font = "800 24px Inter"; c.fillText("JUAN", W / 2, 145);
    c.strokeStyle = "#1a1a22"; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
  }); lzAcr.pinta({});
  const acred = placa(0.075, 0.094, lzAcr); acred.position.set(0, 1.235, 0.156); acred.rotation.x = -0.12; pecho.add(acred);
  // z de la parte delantera de la sudadera en (x, y) (cápsula r=0.19, mitad recta 0.38, centro 1.2, escala 1.08/1/0.72)
  function superficieTorso(x, y) {
    const dy = Math.max(0, Math.abs(y - 1.2) - 0.19), r = Math.sqrt(Math.max(0, 0.0361 - dy * dy));
    const kx = x / (r * 0.98); return 0.72 * r * Math.sqrt(Math.max(0, 1 - kx * kx));
  }
  // camiseta / logo en el pecho
  const lzLogo = lienzo(256, 128, (c) => { c.fillStyle = "#f3efe6"; c.font = "900 54px Inter"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("JV", 128, 66); });
  lzLogo.pinta({});
  // logo redondo de Jada Vintage en la sudadera (como en los vídeos antiguos)
  const logoJV = new THREE.Mesh(new THREE.CircleGeometry(0.042, 40), new THREE.MeshBasicMaterial({ map: texturaImg("img/logo.png") }));
  logoJV.position.set(0.1, 1.13, superficieTorso(0.1, 1.13) + 0.004); logoJV.rotation.y = Math.atan2(0.1 * 0.72, 0.19 * 1.08) * 0.9; pecho.add(logoJV);
  const logo = placa(0.12, 0.06, lzLogo); logo.position.set(0, 1.28, 0.142); logo.visible = false; pecho.add(logo);

  // cuello y cabeza
  const cuello = malla(new THREE.CylinderGeometry(0.048, 0.054, 0.22, 24), PIEL, 0.004); cuello.position.y = 1.58; pecho.add(cuello);
  const cabeza = new THREE.Group(); cabeza.position.set(0, 1.75, 0); cabeza.scale.setScalar(1.18); pecho.add(cabeza);
  // cabeza en forma de huevo: ancha arriba y la barbilla fina (sin papada)
  const geoCab = new THREE.SphereGeometry(0.13, 44, 32), pos = geoCab.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), k = y < 0 ? 1 - 0.24 * Math.pow(-y / 0.13, 1.8) : 1;
    pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * (y < 0 ? 1 - 0.1 * Math.pow(-y / 0.13, 1.8) : 1) + (y < 0 ? 0.012 * (-y / 0.13) : 0));
  }
  geoCab.computeVertexNormals();
  const craneo = malla(geoCab, PIEL, 0.006); craneo.scale.set(0.92, 1.12, 0.98); cabeza.add(craneo); craneo.visible = false;
  cabeza.add(modelo("juan_cabeza", PIEL, 0.005));
  for (const s of [-1, 1]) { const oi = esfera(0.016, 0xd99a78, 0); oi.scale.set(0.35, 0.9, 0.6); oi.position.set(0.128 * s, 0, 0.002); cabeza.add(oi); }
  for (const s of [-1, 1]) { const o = esfera(0.03, PIEL, 0.004); o.scale.set(0.5, 1, 0.8); o.position.set(0.118 * s, 0, -0.005); cabeza.add(o); }
  const nariz = esfera(0.021, 0xe8b08a, 0.004); nariz.scale.set(0.85, 1, 1.15); nariz.position.set(0, -0.015, 0.128); cabeza.add(nariz); nariz.visible = false;
  // pelo corto
  const lzPelo = lienzo(512, 256, (c, e, W, H) => {
    c.fillStyle = "#5a3920"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const x = (i * 97) % W, y = (i * 53) % H, l = 30 + (i % 5) * 12;
      c.strokeStyle = i % 3 ? "rgba(40,22,10,0.55)" : "rgba(130,85,50,0.5)"; c.lineWidth = 2 + (i % 3);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + l / 2, x - 4, y + l); c.stroke(); }
  }); lzPelo.pinta({}); lzPelo.tex.wrapS = lzPelo.tex.wrapT = THREE.RepeatWrapping;
  const matPelo = () => toon(0xffffff, { map: lzPelo.tex });
  const pelo = malla(new THREE.SphereGeometry(0.139, 36, 18, 0, Math.PI * 2, 0, 1.3), PELO, 0.005, matPelo()); pelo.visible = false;
  cabeza.add(modelo("juan_pelo", PELO, 0.004));
  pelo.scale.set(0.95, 1.1, 1.02); pelo.rotation.x = -0.32; pelo.position.set(0, 0.012, -0.012); cabeza.add(pelo);
  const nuca = malla(new THREE.SphereGeometry(0.125, 28, 20), PELO, 0.005, matPelo()); nuca.scale.set(0.93, 0.88, 0.92); nuca.position.set(0, 0.035, -0.032); cabeza.add(nuca); nuca.visible = false;
  [[-0.06, 0.125, 0.04, 0.4], [-0.02, 0.138, 0.055, 0.2], [0.025, 0.14, 0.05, -0.1], [0.065, 0.128, 0.035, -0.35], [-0.04, 0.14, -0.01, 0.3], [0.03, 0.143, -0.02, -0.2], [0.0, 0.13, -0.07, 0]].forEach(([x, y, z, r]) => {
    const m = malla(new THREE.SphereGeometry(0.036, 16, 12), PELO, 0.003, matPelo()); m.scale.set(1.3, 0.7, 1.5); m.position.set(x, y, z); m.rotation.set(-0.3, 0, r); m.visible = false; cabeza.add(m);
  });
  const flequillo = esfera(0.05, PELO, 0.004); flequillo.scale.set(1.6, 0.55, 0.9); flequillo.position.set(0.03, 0.11, 0.085); flequillo.rotation.z = -0.25; cabeza.add(flequillo); flequillo.visible = false;
  for (const s of [-1, 1]) { const p = esfera(0.03, PELO, 0.003); p.scale.set(0.5, 1.2, 0.9); p.visible = false; p.position.set(0.112 * s, 0.03, 0.03); cabeza.add(p); }
  // ojos (placa con textura)
  function dibujaOjo(c, e, W, H) {
    const cx = W / 2, cy = H / 2, rx = W * 0.4, ry = H * 0.4;
    c.save(); c.beginPath(); c.ellipse(cx, cy, rx, ry * e.ap, 0, 0, 7); c.clip();
    c.fillStyle = "#fbf8f2"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#6b3f1f"; c.beginPath(); c.arc(cx + e.mx * rx * 0.35, cy + e.my * ry * 0.3, rx * 0.55, 0, 7); c.fill();
    c.fillStyle = "#120a05"; c.beginPath(); c.arc(cx + e.mx * rx * 0.35, cy + e.my * ry * 0.3, rx * 0.27, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(cx + e.mx * rx * 0.35 + rx * 0.18, cy + e.my * ry * 0.3 - ry * 0.25, rx * 0.11, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = "#1a120c"; c.lineWidth = 6; c.beginPath(); c.ellipse(cx, cy, rx, ry * e.ap, 0, Math.PI, 0); c.stroke();
  }
  const ojos = [-1, 1].map(s => {
    const lz = lienzo(96, 80, dibujaOjo);
    const p = placa(0.05, 0.042, lz); p.position.set(0.045 * s, 0.018, 0.12); p.rotation.y = 0.33 * s; cabeza.add(p);
    return { s, lz };
  });
  const cejas = [-1, 1].map(s => {
    const c = malla(new THREE.TorusGeometry(0.03, 0.0065, 8, 16, 1.6), 0x4a2e18, 0.002); c.geometry.rotateZ(Math.PI / 2 - 0.8); c.geometry.translate(0, -0.024, 0); c.position.set(0.047 * s, 0.066, 0.123); c.rotation.y = 0.3 * s; cabeza.add(c);
    return c;
  });
  // gafas negras
  for (const s of [-1, 1]) {
    const lzCr = lienzo(64, 64, (c) => { c.fillStyle = "rgba(190,220,255,0.18)"; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 5; c.beginPath(); c.moveTo(14, 26); c.lineTo(26, 12); c.stroke(); });
    lzCr.pinta({});
    const cristal = new THREE.Mesh(new THREE.CircleGeometry(0.031, 24), new THREE.MeshBasicMaterial({ map: lzCr.tex, transparent: true, depthWrite: false }));
    cristal.scale.set(1.1, 0.88, 1); cristal.position.set(0.047 * s, 0.018, 0.1405); cristal.rotation.y = 0.28 * s; cabeza.add(cristal);
    const aro = malla(new THREE.TorusGeometry(0.033, 0.0045, 8, 28), NEGRO, 0);
    aro.scale.set(1.1, 0.88, 1); aro.position.set(0.047 * s, 0.018, 0.14); aro.rotation.y = 0.28 * s; cabeza.add(aro);
    const pat = extremidad(0.0035, NEGRO, 0); cabeza.add(pat);
    pat.colocar(new THREE.Vector3(0.082 * s, 0.022, 0.125), new THREE.Vector3(0.118 * s, 0.025, 0.02));
  }
  const puente = extremidad(0.0035, NEGRO, 0); cabeza.add(puente);
  puente.colocar(new THREE.Vector3(-0.012, 0.024, 0.145), new THREE.Vector3(0.012, 0.024, 0.145));
  // bigote + perilla pequeña
  for (const s of [-1, 1]) {
    const b = esfera(0.024, PELO, 0.003); b.scale.set(1.25, 0.42, 0.6); b.position.set(0.02 * s, -0.047, 0.124); b.rotation.z = -0.25 * s; cabeza.add(b);
  }
  const perilla = esfera(0.014, PELO, 0.002); perilla.scale.set(1.1, 1.2, 0.6); perilla.position.set(0, -0.122, 0.104); cabeza.add(perilla);
  // boca
  function dibujaBoca(c, e, W, H) {
    const cx = W / 2, cy = H * 0.4, ab = e.ab, w = 24 + e.ancho * 10;
    c.lineCap = "round"; c.strokeStyle = "#5a2a1c"; c.lineWidth = 6;
    if (ab > 0.05 && e.vis === "o") {
      c.fillStyle = "#5e1a16"; c.beginPath(); c.ellipse(cx, cy + 6, 9 + ab * 6, 6 + ab * 16, 0, 0, 7); c.fill(); c.stroke();
    } else if (ab > 0.05) {
      c.fillStyle = "#5e1a16"; c.beginPath();
      const cur = e.forma === "feliz" ? 8 : e.forma === "triste" ? -8 : 0;
      c.moveTo(cx - w, cy - cur * 0.3); c.quadraticCurveTo(cx, cy - 6 + cur * 0.2, cx + w, cy - cur * 0.3);
      c.quadraticCurveTo(cx, cy + 10 + ab * 34 + cur, cx - w, cy - cur * 0.3); c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.fillRect(cx - w * 0.6, cy - 4, w * 1.2, 6);
    } else {
      const cur = e.forma === "feliz" ? 10 : e.forma === "triste" ? -9 : e.forma === "enfadada" ? -4 : 2;
      c.beginPath(); c.moveTo(cx - w, cy); c.quadraticCurveTo(cx, cy + cur * 1.6, cx + w, cy - (e.forma === "chulo" ? 8 : 0)); c.stroke();
    }
  }
  const lzB = lienzo(96, 80, dibujaBoca);
  const boca = placa(0.05, 0.042, lzB); boca.position.set(0, -0.072, 0.126); cabeza.add(boca);

  // brazos
  const brazos = [-1, 1].map(s => {
    const hombro = esfera(0.055, SUD, 0.006); hombro.position.set(0.18 * s, 1.37, 0); pecho.add(hombro);
    const sup = extremidadForma(0.06, 0.052, 0.007, SUD, 0.006), inf = extremidadForma(0.052, 0.046, 0.005, SUD, 0.006); pecho.add(sup, inf);
    const codo = esfera(0.052, SUD, 0.005); pecho.add(codo);
    const puno = malla(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 18), 0x1a6457, 0.003); pecho.add(puno);
    const mano = new THREE.Group(); mano.scale.setScalar(1.22); pecho.add(mano);
    const palma = modelo("juan_palma", PIEL, 0.003); palma.scale.x = s; mano.add(palma);
    const dedos = [-0.027, -0.009, 0.009, 0.026].map((x, k) => {          // índice, corazón, anular, meñique
      const base = new THREE.Group(); base.position.set(x * s, 0.06, 0); mano.add(base);
      const l1 = 0.03 - (k === 3 ? 0.007 : 0), l2 = 0.024 - (k === 3 ? 0.005 : 0);
      const f1 = malla(new THREE.CapsuleGeometry(0.0085, l1, 4, 8), PIEL, 0.003); f1.position.y = l1 / 2; base.add(f1);
      const nudillo = new THREE.Group(); nudillo.position.y = l1; base.add(nudillo);
      const f2 = malla(new THREE.CapsuleGeometry(0.008, l2, 4, 8), PIEL, 0.003); f2.position.y = l2 / 2; nudillo.add(f2);
      return { base, nudillo };
    });
    const pulgar = new THREE.Group(); pulgar.position.set(-0.035 * s, 0.022, 0.012); pulgar.rotation.z = 0.7 * s; mano.add(pulgar);
    const p1 = malla(new THREE.CapsuleGeometry(0.0095, 0.03, 4, 8), PIEL, 0.003); p1.position.y = 0.015; pulgar.add(p1);
    return { s, hombro, sup, inf, codo, puno, mano, dedos, pulgar };
  });
  const objMano = new THREE.Group(); pecho.add(objMano);    // algo en la mano (móvil, prenda...)

  const EMO = {
    normal: { ce: 0, cey: 0, ap: 1, forma: "normal" }, feliz: { ce: -0.1, cey: 0.006, ap: 0.85, forma: "feliz" },
    triste: { ce: -0.45, cey: 0.004, ap: 0.8, forma: "triste" }, enfadada: { ce: 0.45, cey: -0.006, ap: 0.85, forma: "enfadada" },
    confuso: { ce: 0.2, cey: 0.008, ap: 1, forma: "normal", asim: 1 }, sospecha: { ce: 0.3, cey: -0.004, ap: 0.6, forma: "normal" },
    chulo: { ce: 0.15, cey: 0, ap: 0.7, forma: "chulo" }, sorpresa: { ce: -0.15, cey: 0.014, ap: 1.15, forma: "normal", sor: 1 },
    quejica: { ce: -0.5, cey: 0.008, ap: 0.7, forma: "triste" }, asustado: { ce: -0.4, cey: 0.016, ap: 1.2, forma: "triste", sor: 1 }, contento: { ce: -0.15, cey: 0.008, ap: 0.9, forma: "feliz" }, risa: { ce: -0.2, cey: 0.012, ap: 0.45, forma: "feliz", boca: 0.6 }, flipando: { ce: -0.3, cey: 0.022, ap: 1.3, forma: "normal", sor: 1, vis: "o" }, picaro: { ce: 0.25, cey: 0, ap: 0.6, forma: "chulo", asim: 1 }, dolor: { ce: -0.55, cey: 0.01, ap: 0.25, forma: "triste", boca: 0.7 }, orgullo: { ce: 0, cey: 0, ap: 0.8, forma: "feliz" },
  };
  const _v = new THREE.Vector3(); let yaw = 0, pitch = 0; const suaves = [];
  function brazo(b, codo, mano) {
    b.sup.colocar(b.hombro.position, codo); b.codo.position.copy(codo);
    const dir = new THREE.Vector3().subVectors(mano, codo).normalize();
    const muneca = mano.clone().addScaledVector(dir, -0.045);
    b.inf.colocar(codo, muneca); b.puno.position.copy(muneca); b.puno.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    b.mano.position.copy(muneca); b.mano.quaternion.copy(b.puno.quaternion);
  }
  function actualizar(e) {
    const T = e.T, em = EMO[e.emocion] || EMO.normal, habla = e.habla ? e.boca : 0;
    const caido = e.emocion === "triste" || e.emocion === "quejica" ? 1 : 0, alegre = e.emocion === "feliz" || e.emocion === "contento" ? 1 : 0;
    const an = e.andar, fa = an ? an.fase * Math.PI * 2 : 0, ka = an ? an.k : 0;   // caminar: fase del paso y cuánto camina (0-1)
    const bob = an ? -0.02 + 0.016 * Math.cos(2 * fa) * ka : e.montado ? 0 : -0.012 - 0.008 * Math.sin(T * 0.9) - 0.025 * caido + (alegre ? Math.abs(Math.sin(T * 6)) * 0.012 : 0);
    caderaG.position.set(Math.sin(T * 0.45) * 0.015, bob, 0); caderaG.rotation.z = Math.sin(T * 0.45) * 0.025;
    pecho.position.y = -0.95 + Math.sin(T * 2) * 0.004;
    cintura.rotation.set(0.04 * (e.habla ? 1 : 0) + 0.13 * caido - 0.04 * alegre, Math.sin(T * 0.7) * 0.05 + (e.habla ? Math.sin(T * 2.3) * 0.04 : 0), Math.sin(T * 0.8) * 0.012 - caderaG.rotation.z * 0.8);
    pecho.rotation.set(0, 0, 0);
    cuello.rotation.x = pitch * 0.35;
    if (an) { cintura.rotation.y += Math.sin(fa) * 0.08 * ka; caderaG.rotation.y = -Math.sin(fa) * 0.06 * ka; } else caderaG.rotation.y = 0;
    // piernas: cadera → rodilla (IK) → tobillo quieto en el suelo
    piernas.forEach(({ s, muslo, pierna, rod, tobillo, pie }) => {
      const H = new THREE.Vector3(0.1 * s, 0.9, 0).applyMatrix4(new THREE.Matrix4().compose(caderaG.position, caderaG.quaternion, caderaG.scale));
      const fp = fa + (s > 0 ? Math.PI : 0);                           // cada pierna va al revés que la otra
      const zoff = an ? 0.2 * Math.sin(fp) * ka : 0, lev = an ? Math.max(0, Math.cos(fp)) * 0.1 * ka : 0;
      const A = e.montado ? new THREE.Vector3(0.3 * s, 0.3, 0.14) : new THREE.Vector3(0.1 * s, 0.09 + lev, zoff);   // montado: pies en los estribos
      const K = ik2(H, A, 0.415, 0.415, e.montado ? new THREE.Vector3(0.8 * s, 0, 1) : new THREE.Vector3(0, 0, 1));
      pie.position.copy(A); pie.rotation.x = an ? -Math.cos(fp) * 0.35 * ka : 0;   // el pie se dobla al dar el paso
      muslo.colocar(H, K); pierna.colocar(K, A); rod.position.copy(K); tobillo.position.copy(A);
    });
    g.updateMatrixWorld(true);
    if (e.miraW) {
      _v.copy(e.miraW); pecho.worldToLocal(_v); _v.sub(cabeza.position);
      const ty = limita(Math.atan2(_v.x, _v.z), -0.8, 0.8), tp = limita(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.4, 0.4);
      yaw = suave(yaw, ty, 0.14); pitch = suave(pitch, tp, 0.14);
    }
    cabeza.rotation.set(pitch + Math.sin(T * 6.5) * habla * 0.035, yaw, (em.asim ? 0.12 : 0) + Math.sin(T * 0.9) * 0.02 + (e.cabZ || 0));
    cejas.forEach((c, i) => { const s = i ? 1 : -1; c.rotation.z = em.ce * s * (em.asim && s > 0 ? -0.6 : 1); c.position.y = 0.066 + em.cey + habla * 0.007 + (em.asim && s > 0 ? 0.008 : 0); });
    const parp = e.parp ? 0.1 : 1;
    ojos.forEach(o => o.lz.pinta({ ap: +(em.ap * parp).toFixed(2), mx: +limita(yaw / 0.7, -1, 1).toFixed(2), my: +limita(pitch / 0.4, -1, 1).toFixed(2) }));
    const vis = habla > 0.25 ? ["a", "e", "o", "a"][Math.floor(T * 7.5) % 4] : "a";
    lzB.pinta({ ab: +(habla * 0.9 + (em.sor ? 0.35 : 0) + (em.boca || 0)).toFixed(2), forma: em.forma, ancho: em.forma === "feliz" ? 1 : 0, vis: em.vis || vis });
    // brazos según pose
    const pose = e.pose || (e.habla ? "explica" : "reposo");
    brazos.forEach((b, i) => {
      const s = b.s; let codo, mano;
      if (pose === "encoge" || (pose === "explica" && e.emocion === "confuso")) {
        codo = new THREE.Vector3(0.3 * s, 1.15, 0.06); mano = new THREE.Vector3(0.4 * s, 1.08, 0.22);
      } else if (pose === "explica" && (e.gesto || 0) % 3 === 1) {          // las dos manos abiertas
        const m = Math.sin(T * 4.5 + i) * 0.035 * (habla > 0.1 ? 1 : 0.3);
        codo = new THREE.Vector3(0.3 * s, 1.12, 0.02); mano = new THREE.Vector3(0.24 * s, 1.18 + m, 0.27);
      } else if (pose === "explica" && (e.gesto || 0) % 3 === 2 && s > 0) {  // señala
        codo = new THREE.Vector3(0.3, 1.2, 0.1); mano = new THREE.Vector3(0.22, 1.36 + Math.sin(T * 3) * 0.02, 0.38);
      } else if (pose === "explica" && s > 0) {
        const m = Math.sin(T * 5) * 0.03 * (habla > 0.1 ? 1 : 0.3);
        codo = new THREE.Vector3(0.3, 1.14, 0.05); mano = new THREE.Vector3(0.26, 1.24 + m, 0.27);
      } else if (pose === "jinete") {
        if (s > 0) { codo = new THREE.Vector3(0.34, 1.5, 0.02); mano = new THREE.Vector3(0.36, 1.82 + Math.sin(T * 7) * 0.05, 0.08); }
        else { codo = new THREE.Vector3(-0.28, 1.15, 0.12); mano = new THREE.Vector3(-0.12, 1.12, 0.34); }
      } else if (pose === "celebra") {
        const m = Math.sin(T * 9 + i) * 0.04;
        codo = new THREE.Vector3(0.32 * s, 1.45, 0.06); mano = new THREE.Vector3(0.3 * s, 1.76 + m, 0.1);
      } else if (pose === "manos_cara") {
        codo = new THREE.Vector3(0.24 * s, 1.3, 0.2); mano = new THREE.Vector3(0.09 * s, 1.6, 0.16);
      } else if (pose === "movil" && s > 0) {
        codo = new THREE.Vector3(0.28, 1.15, 0.05); mano = new THREE.Vector3(0.12, 1.3, 0.3);
      } else {
        const bal = an ? -Math.sin(fa + (s > 0 ? Math.PI : 0)) * 0.16 * ka : 0;   // los brazos se balancean al revés que las piernas
        codo = new THREE.Vector3(0.245 * s, 1.13, -0.035 + bal * 0.4); mano = new THREE.Vector3(0.225 * s, 0.93, 0.1 + bal);
      }
      const pv = suaves[i]; if (pv) { codo.lerp(pv[0], 0.75); mano.lerp(pv[1], 0.75); } suaves[i] = [codo.clone(), mano.clone()];
      brazo(b, codo, mano);
      const puno = e.emocion === "enfadada" || pose === "manos_cara" ? 0.9 : 0;
      const senala = pose === "explica" && (e.gesto || 0) % 3 === 2 && s > 0;
      const abierta = pose === "celebra" || (pose === "explica" && (e.gesto || 0) % 3 === 1) ? -0.15 : 0.35;
      b.dedos.forEach((d, k) => {
        const c = senala ? (k === 0 ? 0 : 1.3) : puno ? 1.4 : abierta + Math.sin(T * 2 + k) * 0.06;
        d.base.rotation.x = c; d.nudillo.rotation.x = c * 1.1;
      });
      b.pulgar.rotation.x = puno || senala ? 0.9 : 0.2;
    });
  }
  const taco = crearTaco(); taco.visible = false; pecho.add(taco);
  const cascoPolo = new THREE.Group(); cascoPolo.visible = false; cabeza.add(cascoPolo);       // casco de polo para montar
  const cupula = malla(new THREE.SphereGeometry(0.152, 30, 16, 0, Math.PI * 2, 0, 1.45), 0xf4f2ec, 0.004); cupula.position.set(0, 0.015, -0.005); cupula.rotation.x = -0.15; cascoPolo.add(cupula);
  const visera = malla(new THREE.CylinderGeometry(0.12, 0.13, 0.012, 24, 1, false, -0.9, 1.8), 0xf4f2ec, 0.003); visera.position.set(0, 0.03, 0.06); visera.rotation.x = 0.25; cascoPolo.add(visera);
  const cinta = malla(new THREE.TorusGeometry(0.15, 0.008, 6, 30), 0x1f7566, 0.002); cinta.rotation.x = Math.PI / 2 + 0.15; cinta.position.y = 0.04; cascoPolo.add(cinta);
  const _act = actualizar;
  function actualizar2(e) {
    _act(e);
    taco.visible = !!e.taco; cascoPolo.visible = !!e.taco;
    const cu = e.culazo || 0, tb = e.temblor || 0;
    nalgas.forEach(({ s, g2 }, i) => {
      g2.visible = cu > 0.01;
      const w = Math.sin(e.T * 26 + i * 1.3) * tb, w2 = Math.cos(e.T * 21 + i) * tb;
      g2.scale.set(1 + 0.9 * cu + w * 0.18, 1 + 0.75 * cu - w * 0.15, 1 + 1.1 * cu + w2 * 0.2);
      g2.position.set(0.078 * s * (1 + 0.5 * cu), 0.875 - 0.02 * cu + w * 0.012, -0.07 - 0.07 * cu + w2 * 0.015);
    });
    if (e.taco) { const b = brazos[1]; taco.position.copy(b.mano.position); taco.rotation.set(0, 0, -0.5 + Math.sin(e.T * 7) * 0.6); }
  }
  return { g, cabeza, actualizar: actualizar2, objMano, alturaCabeza: 1.75, brazos, nalgas };
}
