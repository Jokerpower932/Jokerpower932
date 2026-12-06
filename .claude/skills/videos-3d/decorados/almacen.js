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
  let k = 0; const cajas = [];
  for (let i = 0; i < 9; i++) {
    const w = 0.42 + (i % 3) * 0.08, h = 0.36 + (i % 2) * 0.12;
    const cj = malla(new THREE.BoxGeometry(w, h, 0.4), [CART, 0xb98a50, 0xd4a86e][i % 3], 0.004); cj.position.set(-2.2 + i * 0.52, 1.9 + h / 2, 0); est.add(cj); cajas.push(cj);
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

  // mesa de madera clara con patas metálicas y cajonera
  const mesa = new THREE.Group(); mesa.position.set(-0.4, 0, -0.225); g.add(mesa);
  const lzMad = lienzo(512, 256, (c, e, W, H) => {
    c.fillStyle = "#e9d5b0"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(160,110,60,${0.06 + (i % 5) * 0.02})`; c.lineWidth = 1 + (i % 3); c.beginPath(); const y = i * 6.5 + Math.sin(i) * 3; c.moveTo(0, y); for (let x = 0; x <= W; x += 32) c.lineTo(x, y + Math.sin(x / 60 + i) * 3); c.stroke(); }
  }); lzMad.pinta({});
  const tableroM = malla(cajaRedonda(1.3, 0.65, 0.045, 0.012), 0xffffff, 0.004, toon(0xffffff, { map: lzMad.tex }));
  tableroM.rotation.x = -Math.PI / 2; tableroM.position.y = 0.7525; mesa.add(tableroM);
  const MET2 = 0x4a4d57;
  for (const x of [-0.6, 0.6]) {
    for (const z of [-0.27, 0.27]) { const p = malla(cajaRedonda(0.04, 0.73, 0.04, 0.008), MET2, 0.003); p.position.set(x, 0.365, z); mesa.add(p); }
    const pie = malla(cajaRedonda(0.05, 0.03, 0.62, 0.008), MET2, 0.003); pie.position.set(x, 0.015, 0); mesa.add(pie);
    const arriba = malla(cajaRedonda(0.04, 0.04, 0.58, 0.008), MET2, 0.003); arriba.position.set(x, 0.71, 0); mesa.add(arriba);
  }
  const travesano = malla(cajaRedonda(1.2, 0.04, 0.03, 0.008), MET2, 0.003); travesano.position.set(0, 0.7, -0.27); mesa.add(travesano);
  // cajonera (izquierda)
  const caj = new THREE.Group(); caj.position.set(-0.42, 0, 0.02); mesa.add(caj);
  const cuerpoCaj = malla(cajaRedonda(0.34, 0.6, 0.5, 0.015), 0xf1ede5, 0.004); cuerpoCaj.position.y = 0.32; caj.add(cuerpoCaj);
  for (let i = 0; i < 3; i++) {
    const fr = malla(cajaRedonda(0.3, 0.17, 0.02, 0.008), 0xe2dccf, 0.003); fr.position.set(0, 0.13 + i * 0.19, 0.255); caj.add(fr);
    const tir = malla(cajaRedonda(0.1, 0.018, 0.02, 0.006), 0xc4141f, 0.002); tir.position.set(0, 0.17 + i * 0.19, 0.272); caj.add(tir);
  }
  // pila de ropa doblada en la mesa
  [[0xc4141f, 0.0], [0x2f7de1, 0.055], [0xf2c14e, 0.11]].forEach(([col, y], i) => {
    const r = malla(cajaRedonda(0.26, 0.05, 0.2, 0.018), col, 0.003); r.position.set(-0.5, 0.8 + y, -0.05); r.rotation.y = (i - 1) * 0.08; mesa.add(r);
  });
  // taza con huella, café y vapor
  const taza = new THREE.Group(); taza.position.set(0.36, 0.775, 0.12); taza.rotation.y = -0.5; mesa.add(taza);
  const perfil = [[0, 0], [0.036, 0], [0.041, 0.004], [0.044, 0.1], [0.04, 0.1], [0.037, 0.012], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y));
  const cuerpoT = malla(new THREE.LatheGeometry(perfil, 32), 0xf4efe6, 0.003, toon(0xf4efe6, { side: THREE.DoubleSide })); taza.add(cuerpoT);
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(0.039, 28), toon(0x4a2a17)); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.085; taza.add(cafe);
  const asa = malla(new THREE.TorusGeometry(0.026, 0.0075, 10, 24, Math.PI * 1.15), 0xf4efe6, 0.003); asa.position.set(0.044, 0.052, 0); asa.rotation.z = -Math.PI * 0.575; taza.add(asa);
  const lzT = lienzo(128, 128, (c) => { c.fillStyle = "#c4141f"; c.beginPath(); c.ellipse(64, 78, 24, 20, 0, 0, 7); c.fill(); for (const [x, y] of [[36, 48], [53, 34], [75, 34], [92, 48]]) { c.beginPath(); c.ellipse(x, y, 9, 12, 0, 0, 7); c.fill(); } });
  lzT.pinta({});
  const huella = new THREE.Mesh(new THREE.CylinderGeometry(0.0445, 0.0445, 0.05, 24, 1, true, -0.45, 0.9), new THREE.MeshBasicMaterial({ map: lzT.tex, transparent: true, alphaTest: 0.1 }));
  huella.position.y = 0.055; huella.rotation.y = Math.PI / 2 + 0.5; taza.add(huella);
  const vapor = [0, 1, 2].map(i => { const v = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); taza.add(v); return v; });

  // portátil plateado: base con teclado, tapa con borde negro y pantalla
  const port = new THREE.Group(); port.position.set(0, 0.775, -0.115); mesa.add(port);
  const PLATA = 0xc6cad3;
  const base = malla(cajaRedonda(0.52, 0.32, 0.02, 0.008), PLATA, 0.003); base.rotation.x = -Math.PI / 2; base.position.set(0, 0.01, -0.05); port.add(base);
  const lzK = lienzo(512, 300, (c, e, W, H) => {
    c.fillStyle = "#b9bdc7"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#24252c"; const kw = 30, kh = 24;
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { c.beginPath(); c.roundRect(24 + k * 33.5, 14 + r * 29, kw, kh, 4); c.fill(); }
    c.beginPath(); c.roundRect(24 + 4 * 33.5, 14 + 5 * 29, 6 * 33.5 - 3, kh, 4); c.fill();
    c.fillStyle = "#aeb2bc"; c.strokeStyle = "#9da1ab"; c.lineWidth = 3; c.beginPath(); c.roundRect(176, 196, 160, 96, 10); c.fill(); c.stroke();
  }); lzK.pinta({});
  const teclado = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: lzK.tex }));
  teclado.rotation.x = -Math.PI / 2; teclado.rotation.z = Math.PI; teclado.position.set(0, 0.0205, -0.05); port.add(teclado);
  const bisagra = new THREE.Group(); bisagra.position.set(0, 0.02, 0.108); bisagra.rotation.x = 0.22; port.add(bisagra);
  const eje = malla(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 12), 0x5a5e68, 0.002); eje.rotation.z = Math.PI / 2; bisagra.add(eje);
  const tapa = malla(cajaRedonda(0.52, 0.34, 0.012, 0.006), PLATA, 0.003); tapa.position.set(0, 0.17, 0); bisagra.add(tapa);
  const marco = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), plano(0x0d0d12)); marco.position.set(0, 0.17, -0.0065); marco.rotation.y = Math.PI; bisagra.add(marco);
  // logo en la tapa (mira a cámara): huella de gato
  const lzL = lienzo(128, 128, (c) => { c.fillStyle = "#c4141f"; c.beginPath(); c.ellipse(64, 76, 26, 22, 0, 0, 7); c.fill(); for (const [x, y] of [[34, 44], [52, 30], [76, 30], [94, 44]]) { c.beginPath(); c.ellipse(x, y, 10, 13, 0, 0, 7); c.fill(); } });
  lzL.pinta({});
  const logo = placa(0.08, 0.08, lzL); logo.position.set(0, 0.17, 0.0065); bisagra.add(logo);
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
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.29), new THREE.MeshBasicMaterial({ map: lzPant.tex }));
  pant.position.set(0, 0.175, -0.0068); pant.rotation.y = Math.PI; bisagra.add(pant);

  // silla de oficina (gamer) de Jada: base de 5 patas con ruedas, pistón, asiento acolchado, respaldo y reposabrazos
  const silla = new THREE.Group(); silla.position.set(-0.4, 0, -0.88); g.add(silla);
  const MOR = 0x3a2b45, ROJ = 0xc4141f, NEG2 = 0x1d1d23;
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5, brazo = extremidad(0.016, NEG2, 0.003); silla.add(brazo);
    const fin = new THREE.Vector3(Math.sin(a) * 0.28, 0.06, Math.cos(a) * 0.28); brazo.colocar(new THREE.Vector3(0, 0.08, 0), fin);
    const rueda = malla(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 14), NEG2, 0.003); rueda.rotation.z = Math.PI / 2; rueda.rotation.y = a; rueda.position.set(fin.x, 0.03, fin.z); silla.add(rueda);
  }
  const piston = malla(new THREE.CylinderGeometry(0.025, 0.03, 0.34, 14), 0x8d9099, 0.003); piston.position.y = 0.25; silla.add(piston);
  const funda = malla(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 14), NEG2, 0.003); funda.position.y = 0.13; silla.add(funda);
  const asiento = malla(cajaRedonda(0.5, 0.48, 0.08, 0.035), MOR, 0.004); asiento.rotation.x = -Math.PI / 2; asiento.position.y = 0.46; silla.add(asiento);
  const franja = malla(cajaRedonda(0.12, 0.44, 0.012, 0.005), ROJ, 0); franja.rotation.x = -Math.PI / 2; franja.position.y = 0.497; silla.add(franja);
  const respaldo = new THREE.Group(); respaldo.position.set(0, 0.5, -0.25); respaldo.rotation.x = -0.1; silla.add(respaldo);
  const resp = malla(cajaRedonda(0.46, 0.72, 0.08, 0.04), MOR, 0.004); resp.position.y = 0.4; respaldo.add(resp);
  const franjaR = malla(cajaRedonda(0.12, 0.6, 0.012, 0.005), ROJ, 0); franjaR.position.set(0, 0.4, 0.041); respaldo.add(franjaR);
  const cojin = malla(cajaRedonda(0.26, 0.12, 0.06, 0.03), ROJ, 0.003); cojin.position.set(0, 0.68, 0.06); respaldo.add(cojin);
  for (const s of [-1, 1]) {
    const pa = malla(cajaRedonda(0.04, 0.2, 0.04, 0.01), NEG2, 0.003); pa.position.set(0.27 * s, 0.6, -0.04); silla.add(pa);
    const ap = malla(cajaRedonda(0.07, 0.03, 0.26, 0.012), NEG2, 0.003); ap.position.set(0.27 * s, 0.71, -0.02); silla.add(ap);
  }

  // ---------- más vida en el almacén ----------
  // alfombra bajo la mesa
  const lzAlf = lienzo(512, 256, (c, e, W, H) => {
    c.fillStyle = "#7a2230"; c.fillRect(0, 0, W, H); c.strokeStyle = "#e9c46a"; c.lineWidth = 10; c.strokeRect(18, 18, W - 36, H - 36);
    c.strokeStyle = "#2f4a78"; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#e9c46a" : "#2f4a78"; c.beginPath(); c.moveTo(90 + i * 55, H / 2); c.lineTo(110 + i * 55, H / 2 - 30); c.lineTo(130 + i * 55, H / 2); c.lineTo(110 + i * 55, H / 2 + 30); c.fill(); }
  }); lzAlf.pinta({});
  const alfombra = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), toon(0xffffff, { map: lzAlf.tex })); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(-0.35, 0.004, -0.3); alfombra.receiveShadow = true; g.add(alfombra);
  // neón "VINTAGE" colgado de la estantería (parpadea de vez en cuando)
  const lzNeo = lienzo(512, 160, (c, e, W, H) => {
    c.font = "italic 900 104px Inter"; c.textAlign = "center"; c.textBaseline = "middle";
    c.shadowColor = "#ff3b6b"; c.shadowBlur = 30 * e.k; c.fillStyle = e.k > 0.5 ? "#ffd1dc" : "#7a4a55"; c.fillText("vintage", W / 2, H / 2 + 6);
  });
  const neon = placa(1.1, 0.34, lzNeo); neon.position.set(0.35, 2.32, -1.74); g.add(neon);
  // sellos en las cajas
  const lzSello = lienzo(256, 128, (c) => { c.strokeStyle = "#8b2a1e"; c.lineWidth = 7; c.strokeRect(10, 10, 236, 108); c.fillStyle = "#8b2a1e"; c.font = "900 38px Inter"; c.textAlign = "center"; c.fillText("JADA", 128, 56); c.font = "800 26px Inter"; c.fillText("VINTAGE · FRÁGIL", 128, 96); });
  lzSello.pinta({});
  cajas.forEach((cj, i) => { if (i % 2) return; const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshBasicMaterial({ map: lzSello.tex, transparent: true, opacity: 0.85 })); sl.position.set(0, -0.02, 0.202); cj.add(sl); });
  // lámparas industriales colgando (se balancean un poco)
  const lamparas = [-1.2, 0.35, 1.7].map((x, i) => {
    const piv = new THREE.Group(); piv.position.set(x, 3.4, 0.2 - i * 0.25); g.add(piv);
    const cable = extremidad(0.006, 0x1a1a1f, 0); piv.add(cable); cable.colocar(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.75, 0));
    const pant = malla(new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), 0x2f6b5a, 0.004, toon(0x2f6b5a, { side: THREE.DoubleSide })); pant.position.y = -0.82; piv.add(pant);
    const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff1c4 })); bombilla.position.y = -0.9; piv.add(bombilla);
    const haz = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }));
    haz.position.y = -2.1; piv.add(haz);
    return piv;
  });
  // motas de polvo flotando en el aire
  const NPOL = 90, polvoGeo = new THREE.BufferGeometry(), polvoPos = new Float32Array(NPOL * 3), semillas = [];
  let sem = 12345; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;   // aleatorio fijo (igual en todos los trozos del render)
  for (let i = 0; i < NPOL; i++) semillas.push([rnd() * 4 - 2, rnd() * 2.4 + 0.3, rnd() * 2.2 - 1.5, rnd() * 6]);
  polvoGeo.setAttribute("position", new THREE.BufferAttribute(polvoPos, 3));
  const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ color: 0xfff4d6, size: 0.018, transparent: true, opacity: 0.7, depthWrite: false }));
  g.add(polvo);
  // plantita en la mesa (se mueve un poco)
  const planta = new THREE.Group(); planta.position.set(0.12, 0.775, 0.0); mesa.add(planta);
  const macetita = malla(new THREE.CylinderGeometry(0.05, 0.038, 0.08, 16), 0xc0643a, 0.003); macetita.position.y = 0.04; planta.add(macetita);
  const hojas = Array.from({ length: 6 }, (_, i) => { const h = esfera(0.035, 0x3f8f4a, 0.002, 10); h.scale.set(0.5, 1.4, 0.3); h.position.set(Math.sin(i * 1.05) * 0.025, 0.12 + (i % 2) * 0.03, Math.cos(i * 1.05) * 0.025); h.rotation.z = Math.sin(i * 1.05) * 0.5; planta.add(h); return h; });

  const lugares = {
    gato: { pos: [-0.4, 0.5, -0.82], ry: 0 },
    chico: { pos: [0.6, 0, 0.2], ry: -0.4 },
  };
  // pos = cámara, mira = a dónde apunta
  const planos = {
    dos: { pos: [0.08, 1.3, 4.5], mira: [0.08, 1.02, -0.3], fov: 40 },
    gato: { pos: [-0.35, 1.22, 2.3], mira: [-0.4, 1.08, -0.7], fov: 40 },
    gato_cerca: { pos: [-0.38, 1.22, 1.25], mira: [-0.4, 1.17, -0.7], fov: 40 },
    chico: { pos: [0.25, 1.5, 2.7], mira: [0.6, 1.3, 0.2], fov: 40 },
    chico_cerca: { pos: [0.18, 1.8, 1.65], mira: [0.6, 1.72, 0.2], fov: 40 },
    teclado: { pos: [0.3, 1.02, -1.0], mira: [-0.38, 0.84, -0.45], fov: 40 },
    pantalla: { pos: [0.1, 1.38, -1.35], mira: [-0.48, 0.95, -0.25], fov: 40 },
    gato_cuerpo: { pos: [0.85, 1.05, -0.05], mira: [-0.4, 0.85, -0.85], fov: 40 },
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
    lzNeo.pinta({ k: (Math.sin(T * 13) > -0.97 && !(T % 7 > 6.6 && Math.sin(T * 40) < 0)) ? 1 : 0 });   // parpadeo del neón
    lamparas.forEach((l, i) => { l.rotation.z = Math.sin(T * 0.7 + i) * 0.025; l.rotation.x = Math.cos(T * 0.6 + i * 2) * 0.02; });
    for (let i = 0; i < NPOL; i++) { const [x, y, z, f] = semillas[i]; polvoPos[i * 3] = x + Math.sin(T * 0.3 + f) * 0.25; polvoPos[i * 3 + 1] = 0.3 + ((y + T * 0.04 + Math.sin(T * 0.5 + f) * 0.05) % 2.6); polvoPos[i * 3 + 2] = z + Math.cos(T * 0.25 + f) * 0.2; }
    polvoGeo.attributes.position.needsUpdate = true;
    planta.rotation.z = Math.sin(T * 1.3) * 0.04; hojas.forEach((h, i) => h.rotation.x = Math.sin(T * 2 + i) * 0.08);
    vapor.forEach((v, i) => { const k = ((T * 0.5 + i / 3) % 1); v.position.set(Math.sin(T * 2 + i * 2) * 0.012, 0.1 + k * 0.14, Math.cos(T * 1.7 + i) * 0.008); v.scale.setScalar(0.6 + k * 1.4); v.material.opacity = 0.45 * Math.sin(Math.PI * k); });
  }
  return { g, planos, lugares, actualizar, mesa, port, silla, taza, cajas, est, paredD };
}
