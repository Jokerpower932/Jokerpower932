// ALMACÉN de Jada Vintage (estética de los vídeos antiguos): estantería industrial azul/naranja, cajas, ropa colgada, cubos,
// mesa con portátil (la pantalla se dibuja según el guion).
function crearAlmacen(TL) {
  const g = new THREE.Group();
  // suelo de cemento claro con baldosas grandes
  const lzS = lienzo(512, 512, (c, e, W, H) => {
    c.fillStyle = "#c9c6bf"; c.fillRect(0, 0, W, H); c.strokeStyle = "#b3afa7"; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(W, i * 128); c.stroke(); }
  }); lzS.pinta({}); lzS.tex.wrapS = lzS.tex.wrapT = THREE.RepeatWrapping; lzS.tex.repeat.set(3, 3);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), toon(0xffffff, { map: lzS.tex })); suelo.rotation.x = -Math.PI / 2; g.add(suelo);
  // paredes blancas lisas
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), toon(0xf1efea)); pared.position.set(0, 3, -2.3); g.add(pared);
  const paredI = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), toon(0xe8e5de)); paredI.position.set(-2.8, 3, 0); paredI.rotation.y = Math.PI / 2; g.add(paredI);
  const paredD = paredI.clone(); paredD.position.x = 2.8; paredD.rotation.y = -Math.PI / 2; g.add(paredD);

  // estantería industrial: montantes azules, largueros naranjas
  const AZUL = 0x2b62c4, NAR = 0xec7a2a, CART = 0xc99a5c, MET = 0x6c6f78;
  const colores = [0xc4141f, 0x2f7de1, 0xf2c14e, 0x3c8d5a, 0xeeeeee, 0x7b4fa0, 0xe07a2e, 0x1f2a44, 0xd9a3b5, 0x9b9b9b];
  const est = new THREE.Group(); est.position.set(0.1, 0, -2.0); g.add(est);
  const xs = [-2.4, -1.2, 0, 1.2, 2.4];
  for (const x of xs) for (const z of [-0.22, 0.22]) { const m = malla(new THREE.BoxGeometry(0.06, 2.9, 0.06), AZUL, 0.004); m.position.set(x, 1.45, z); est.add(m); }
  const niveles = [0.08, 0.95, 1.85, 2.75];
  for (const y of niveles) for (const z of [-0.22, 0.22]) { const l = malla(new THREE.BoxGeometry(4.86, 0.09, 0.05), NAR, 0.004); l.position.set(0, y, z); est.add(l); }
  for (const y of niveles) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.02, 0.44), toon(0xd8d4cc)); b.position.set(0, y + 0.05, 0); est.add(b); }
  // arriba: cajas de cartón
  let k = 0;
  for (let i = 0; i < 9; i++) {
    const w = 0.42 + (i % 3) * 0.08, h = 0.36 + (i % 2) * 0.12;
    const cj = malla(new THREE.BoxGeometry(w, h, 0.4), [CART, 0xb98a50, 0xd4a86e][i % 3], 0.004); cj.position.set(-2.2 + i * 0.52, 1.9 + h / 2, 0); est.add(cj);
    const cinta = new THREE.Mesh(new THREE.BoxGeometry(w * 1.002, 0.035, 0.402), toon(0xa37a45)); cinta.position.copy(cj.position).setY(1.9 + h * 0.55); est.add(cinta);
  }
  // en medio: barra con ropa colgada
  const barra = extremidad(0.016, MET, 0.003); est.add(barra); barra.colocar(new THREE.Vector3(-2.35, 1.78, 0), new THREE.Vector3(2.35, 1.78, 0));
  for (let i = 0; i < 26; i++) {
    const x = -2.25 + i * 0.18; if (Math.abs(x - 0) < 0.05 || Math.abs(x - 1.2) < 0.05 || Math.abs(x + 1.2) < 0.05) continue;
    const col = colores[(i * 7) % colores.length], ca = new THREE.Group(); ca.position.set(x, 1.78, 0); ca.rotation.y = 1.4 + Math.sin(i) * 0.12; est.add(ca);
    const cuerpoC = malla(new THREE.BoxGeometry(0.34, 0.62, 0.035), col, 0.004); cuerpoC.position.y = -0.36; ca.add(cuerpoC);
    for (const s of [-1, 1]) { const m = malla(new THREE.BoxGeometry(0.12, 0.14, 0.034), col, 0.003); m.position.set(0.2 * s, -0.12, 0); m.rotation.z = 0.5 * s; ca.add(m); }
  }
  // abajo: cubos de almacenaje redondeados
  const cubos = [0x2b2b31, 0xf2b636, 0xf4f2ec, 0x2b2b31, 0xf2b636, 0xf4f2ec, 0x2b2b31, 0xf2b636];
  cubos.forEach((col, i) => {
    const c = malla(new THREE.CapsuleGeometry(0.2, 0.18, 6, 16), col, 0.005); c.rotation.z = Math.PI / 2; c.scale.set(1, 1.15, 0.95);
    c.position.set(-2.1 + i * 0.6, 0.38, 0); est.add(c);
  });
  // pizarra con banderín (derecha)
  const piz = new THREE.Group(); piz.position.set(1.95, 0, -0.9); piz.rotation.y = -0.6; g.add(piz);
  for (const s of [-1, 1]) { const p = extremidad(0.018, MET, 0.003); piz.add(p); p.colocar(new THREE.Vector3(0.38 * s, 0, 0.12), new THREE.Vector3(0.33 * s, 1.85, 0)); }
  const tab = malla(new THREE.BoxGeometry(0.75, 1.0, 0.025), 0xfbfbf8, 0.004); tab.position.set(0, 1.25, 0.03); piz.add(tab);
  const lzB = lienzo(256, 256, (c) => { c.fillStyle = "#d81f2a"; c.beginPath(); c.moveTo(20, 20); c.lineTo(236, 128); c.lineTo(20, 236); c.closePath(); c.fill(); });
  lzB.pinta({}); const band = placa(0.3, 0.3, lzB); band.position.set(0.12, 1.3, 0.045); piz.add(band);

  // mesa + portátil
  const MESA = 0xefe6d2, mesa = new THREE.Group(); mesa.position.set(-0.4, 0, -0.225); g.add(mesa);
  const tablero = malla(new THREE.BoxGeometry(1.3, 0.05, 0.65), MESA, 0.005); tablero.position.y = 0.75; mesa.add(tablero);
  const frente = malla(new THREE.BoxGeometry(1.24, 0.5, 0.03), 0x8a5c36, 0.004); frente.position.set(0, 0.47, 0.3); frente.visible = false; mesa.add(frente);
  for (const x of [-0.6, 0.6]) for (const z of [-0.29, 0.29]) { const p = malla(new THREE.BoxGeometry(0.045, 0.73, 0.045), 0x8d9099, 0.003); p.position.set(x, 0.365, z); mesa.add(p); }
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
  const pata = malla(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 10), 0x3a3a42, 0.003); pata.position.set(-0.4, 0.225, -0.82); g.add(pata);

  const lugares = {
    gato: { pos: [-0.4, 0.5, -0.82], ry: 0 },
    chico: { pos: [0.6, 0, 0.2], ry: -0.4 },
  };
  // pos = cámara, mira = a dónde apunta
  const planos = {
    dos: { pos: [0.08, 1.3, 4.5], mira: [0.08, 1.02, -0.3], fov: 40 },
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
