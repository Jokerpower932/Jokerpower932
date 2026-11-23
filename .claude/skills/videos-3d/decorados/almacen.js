// ALMACÉN de Jada Vintage: suelo de madera, estanterías con ropa doblada, perchero, cartel de neón,
// mesa con portátil (la pantalla se dibuja según el guion).
function crearAlmacen(TL) {
  const g = new THREE.Group();
  // suelo de tablones
  const lzS = lienzo(1024, 1024, (c, e, W, H) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#9a7350" : "#a67d58"; c.fillRect(0, i * 64, W, 64); c.fillStyle = "#6e4f33"; c.fillRect(0, i * 64, W, 4);
      const off = (i * 397) % W; c.fillRect(off, i * 64, 4, 64); c.fillRect((off + 512) % W, i * 64, 4, 64); }
  }); lzS.pinta({}); lzS.tex.wrapS = lzS.tex.wrapT = THREE.RepeatWrapping; lzS.tex.repeat.set(2, 2);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), toon(0xffffff, { map: lzS.tex })); suelo.rotation.x = -Math.PI / 2; g.add(suelo);
  // paredes (ladrillo pintado + zócalo)
  const lzP = lienzo(1024, 512, (c, e, W, H) => {
    c.fillStyle = "#e3d5bb"; c.fillRect(0, 0, W, H); c.strokeStyle = "#cdbd9f"; c.lineWidth = 3;
    for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 32) % 2 ? 0 : 48; x < W; x += 96) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } }
    c.fillStyle = "#7a5a3c"; c.fillRect(0, H * 0.84, W, H * 0.16); c.fillStyle = "#5e432b"; c.fillRect(0, H * 0.84, W, 6);
  }); lzP.pinta({});
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), toon(0xffffff, { map: lzP.tex })); pared.position.set(0, 2.5, -2.2); g.add(pared);
  const paredI = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), toon(0xffffff, { map: lzP.tex })); paredI.position.set(-2.6, 2.5, 0); paredI.rotation.y = Math.PI / 2; g.add(paredI);
  const paredD = paredI.clone(); paredD.position.x = 2.6; paredD.rotation.y = -Math.PI / 2; g.add(paredD);

  // estantería con ropa doblada (izquierda)
  const MAD = 0x8b5e3c, colores = [0xc4141f, 0x2f7de1, 0xf2c14e, 0x3c8d5a, 0xeeeeee, 0x7b4fa0, 0xe07a2e, 0x1f2a44, 0xd9a3b5];
  const est = new THREE.Group(); est.position.set(-1.65, 0, -1.95); g.add(est);
  for (const s of [-1, 1]) { const p = malla(new THREE.BoxGeometry(0.05, 2.2, 0.4), MAD, 0.004); p.position.set(0.65 * s, 1.1, 0); est.add(p); }
  let k = 0;
  for (let i = 0; i < 4; i++) {
    const bal = malla(new THREE.BoxGeometry(1.35, 0.04, 0.42), MAD, 0.004); bal.position.set(0, 0.35 + i * 0.5, 0); est.add(bal);
    for (let j = 0; j < 4; j++) {
      const n = 2 + ((i + j) % 3);
      for (let q = 0; q < n; q++) {
        const r = malla(new THREE.BoxGeometry(0.26, 0.07, 0.3), colores[(k++ * 5) % colores.length], 0.003);
        r.position.set(-0.47 + j * 0.31 + Math.sin(k) * 0.01, 0.405 + i * 0.5 + q * 0.072, 0); r.rotation.y = Math.sin(k * 3) * 0.06; est.add(r);
      }
    }
  }
  // perchero con camisetas (derecha)
  const per = new THREE.Group(); per.position.set(1.55, 0, -1.6); per.rotation.y = -0.35; g.add(per);
  const MET = 0x3a3a42;
  for (const s of [-1, 1]) { const pie = extremidad(0.018, MET, 0.003); per.add(pie); pie.colocar(new THREE.Vector3(0.6 * s, 0, 0), new THREE.Vector3(0.6 * s, 1.6, 0)); }
  const barra = extremidad(0.016, MET, 0.003); per.add(barra); barra.colocar(new THREE.Vector3(-0.62, 1.6, 0), new THREE.Vector3(0.62, 1.6, 0));
  for (let i = 0; i < 7; i++) {
    const x = -0.48 + i * 0.16, col = colores[(i * 4 + 2) % colores.length];
    const ca = new THREE.Group(); ca.position.set(x, 1.6, 0); ca.rotation.y = 1.25 + Math.sin(i) * 0.1; per.add(ca);
    const gancho = malla(new THREE.TorusGeometry(0.03, 0.004, 6, 16, Math.PI * 1.3), MET, 0); gancho.position.y = 0.01; ca.add(gancho);
    const cuerpoC = malla(new THREE.BoxGeometry(0.36, 0.5, 0.04), col, 0.004); cuerpoC.position.y = -0.3; ca.add(cuerpoC);
    for (const s of [-1, 1]) { const m = malla(new THREE.BoxGeometry(0.13, 0.12, 0.038), col, 0.003); m.position.set(0.21 * s, -0.12, 0); m.rotation.z = 0.5 * s; ca.add(m); }
  }
  // cartel de neón
  const lzN = lienzo(1024, 256, (c, e, W, H) => {
    c.font = "900 150px Inter"; c.textAlign = "center"; c.textBaseline = "middle";
    c.shadowColor = "#ff2a3a"; c.shadowBlur = 40; c.fillStyle = "#ff5a64"; c.fillText("JADA VINTAGE", W / 2, H / 2 + 8);
    c.shadowBlur = 0; c.fillStyle = "#ffe3e5"; c.font = "900 146px Inter"; c.fillText("JADA VINTAGE", W / 2, H / 2 + 8);
  }); lzN.pinta({});
  const neon = placa(2.0, 0.5, lzN); neon.position.set(0.35, 2.55, -2.18); g.add(neon);
  // planta
  const maceta = malla(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 20), 0xc0643a, 0.005); maceta.position.set(2.0, 0.15, -1.0); g.add(maceta);
  for (let i = 0; i < 7; i++) { const h = esfera(0.12, 0x3f8f4a, 0.004); h.scale.set(0.6, 1.4, 0.4); h.position.set(2.0 + Math.sin(i * 2.4) * 0.12, 0.45 + (i % 3) * 0.08, -1.0 + Math.cos(i * 2.4) * 0.12); h.rotation.z = Math.sin(i * 2.4) * 0.5; g.add(h); }

  // mesa + portátil
  const MESA = 0xa06f45, mesa = new THREE.Group(); mesa.position.set(-0.4, 0, -0.225); g.add(mesa);
  const tablero = malla(new THREE.BoxGeometry(1.3, 0.05, 0.65), MESA, 0.005); tablero.position.y = 0.75; mesa.add(tablero);
  const frente = malla(new THREE.BoxGeometry(1.24, 0.5, 0.03), 0x8a5c36, 0.004); frente.position.set(0, 0.47, 0.3); mesa.add(frente);
  for (const x of [-0.6, 0.6]) for (const z of [-0.29, 0.29]) { const p = malla(new THREE.BoxGeometry(0.05, 0.73, 0.05), 0x6e4a2c, 0.003); p.position.set(x, 0.365, z); mesa.add(p); }
  // taza con J
  const taza = malla(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), 0xf4efe6, 0.004); taza.position.set(0.45, 0.825, 0.05); mesa.add(taza);
  const asa = malla(new THREE.TorusGeometry(0.025, 0.007, 6, 14), 0xf4efe6, 0.003); asa.position.set(0.5, 0.83, 0.05); mesa.add(asa);
  // portátil: base + pantalla (la cara de la pantalla mira hacia Jada, -z)
  const port = new THREE.Group(); port.position.set(0, 0.775, -0.115); mesa.add(port);
  const GRIS = 0xb9bcc6;
  const base = malla(new THREE.BoxGeometry(0.52, 0.022, 0.32), GRIS, 0.003); base.position.set(0, 0.011, -0.05); port.add(base);
  const teclado = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.17), plano(0x2a2a30)); teclado.rotation.x = -Math.PI / 2; teclado.position.set(0, 0.023, -0.1); port.add(teclado);
  const bisagra = new THREE.Group(); bisagra.position.set(0, 0.022, 0.115); bisagra.rotation.x = 0.22; port.add(bisagra);
  const tapa = malla(new THREE.BoxGeometry(0.52, 0.34, 0.014), GRIS, 0.003); tapa.position.set(0, 0.17, 0); bisagra.add(tapa);
  // logo en la tapa (mira a cámara): huella de gato
  const lzL = lienzo(128, 128, (c) => { c.fillStyle = "#c4141f"; c.beginPath(); c.ellipse(64, 76, 26, 22, 0, 0, 7); c.fill(); for (const [x, y] of [[34, 44], [52, 30], [76, 30], [94, 44]]) { c.beginPath(); c.ellipse(x, y, 10, 13, 0, 0, 7); c.fill(); } });
  lzL.pinta({});
  const logo = placa(0.09, 0.09, lzL); logo.position.set(0, 0.17, 0.0075); bisagra.add(logo);
  // pantalla (canvas)
  const PW = 640, PH = 400;
  const lzPant = lienzo(PW, PH, (c, e, W, H) => {
    c.fillStyle = "#1d1f2b"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#2b2e3f"; c.fillRect(0, 0, W, 36); c.fillStyle = "#ff5f57"; c.beginPath(); c.arc(22, 18, 8, 0, 7); c.fill();
    c.fillStyle = "#febc2e"; c.beginPath(); c.arc(46, 18, 8, 0, 7); c.fill(); c.fillStyle = "#28c840"; c.beginPath(); c.arc(70, 18, 8, 0, 7); c.fill();
    c.fillStyle = "#c9cbe0"; c.font = "600 20px Inter"; c.fillText(e.titulo || "notas_de_jada.txt", 100, 25);
    c.font = "500 27px JetBrains Mono"; c.fillStyle = "#e8e8f0";
    const txt = (e.texto || "").slice(0, e.n || 0), lineas = []; let lin = "";
    for (const w of txt.split(" ")) { if ((lin + " " + w).length > 34) { lineas.push(lin); lin = w; } else lin = lin ? lin + " " + w : w; }
    lineas.push(lin);
    lineas.slice(-9).forEach((l, i) => c.fillText(l, 24, 80 + i * 36));
    if (e.cursor) { const l = lineas.slice(-9), y = 80 + (l.length - 1) * 36; c.fillRect(24 + c.measureText(l[l.length - 1]).width + 4, y - 24, 14, 30); }
    if (e.aviso) {
      const a = e.aviso; c.fillStyle = "rgba(0,0,0,0.45)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#ffffff"; const x = 60, y = 110 - (1 - a.k) * 60; c.globalAlpha = a.k;
      c.beginPath(); c.roundRect(x, y, W - 120, 170, 22); c.fill();
      c.fillStyle = "#c4141f"; c.beginPath(); c.arc(x + 70, y + 85, 42, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.roundRect(x + 46, y + 64, 48, 34, 8); c.fill(); c.beginPath(); c.moveTo(x + 56, y + 96); c.lineTo(x + 52, y + 110); c.lineTo(x + 68, y + 96); c.fill();
      c.fillStyle = "#16161c"; c.font = "800 34px Inter"; c.fillText("Nuevo comentario", x + 130, y + 75);
      c.fillStyle = "#5b5d70"; c.font = "500 25px Inter"; c.fillText(a.de || "", x + 130, y + 115);
      c.globalAlpha = 1;
    }
  });
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.3), new THREE.MeshBasicMaterial({ map: lzPant.tex }));
  pant.position.set(0, 0.17, -0.0075); pant.rotation.y = Math.PI; bisagra.add(pant);

  // silla (taburete) detrás de la mesa
  const silla = malla(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), 0x3a2b45, 0.004); silla.position.set(-0.4, 0.47, -0.82); g.add(silla);
  const pata = malla(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 10), MET, 0.003); pata.position.set(-0.4, 0.225, -0.82); g.add(pata);

  const lugares = {
    gato: { pos: [-0.4, 0.5, -0.82], ry: 0 },
    chico: { pos: [0.72, 0, 0.22], ry: -0.45 },
  };
  // pos = cámara, mira = a dónde apunta
  const planos = {
    dos: { pos: [0.12, 1.32, 4.1], mira: [0.12, 1.08, -0.2], fov: 40 },
    gato: { pos: [-0.35, 1.22, 2.3], mira: [-0.4, 1.08, -0.7], fov: 40 },
    gato_cerca: { pos: [-0.38, 1.22, 1.25], mira: [-0.4, 1.17, -0.7], fov: 40 },
    chico: { pos: [0.55, 1.5, 2.6], mira: [0.72, 1.3, 0.2], fov: 40 },
    chico_cerca: { pos: [0.5, 1.68, 1.55], mira: [0.72, 1.62, 0.22], fov: 40 },
    teclado: { pos: [0.45, 1.05, -0.5], mira: [-0.4, 0.86, -0.48], fov: 40 },
    pantalla: { pos: [0.15, 1.35, -1.3], mira: [-0.4, 0.95, -0.25], fov: 38 },
    general: { pos: [0.3, 1.9, 5.2], mira: [0.0, 1.0, -0.6], fov: 42 },
  };
  function actualizar(T, li, L) {
    // pantalla del portátil: texto que se va escribiendo y aviso de comentario
    const P = TL.extra.pantalla || {};
    let n = 0, cursor = Math.floor(T * 2.5) % 2 === 0, aviso = null;
    for (const x of TL.lineas) {
      if (x.escribe) { const a = x.ini + (x.escribe.inicio || 0), d = x.escribe.dura || (x.fin - x.ini); n += Math.round(limita((T - a) / d, 0, 1) * x.escribe.letras); }
      if (x.aviso && T >= x.ini + (x.aviso.inicio || 0)) aviso = { k: +limita((T - x.ini - (x.aviso.inicio || 0)) / 0.25, 0, 1).toFixed(2), de: x.aviso.de };
    }
    lzPant.pinta({ texto: P.texto || "", n, cursor, aviso, titulo: P.titulo });
  }
  return { g, planos, lugares, actualizar };
}
