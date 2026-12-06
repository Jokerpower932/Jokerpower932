// EXTRAS: lo que piden los guiones nuevos.
//  3D: sin portátil, Jada en otro sitio, expositor con polo, estampida de caballos con Juan, destrozo del almacén.
//  2D: título con fondo borroso, tarjetas de datos, "prueba N", comparaciones ORIGINAL/FALSA y etiquetas de líneas.
function crearExtras(TL, scene, deco, PJ, $) {
  const X = TL.extra || {};
  Object.assign(deco.planos, X.planos || {});
  if (X.portatil === false && deco.port) deco.port.visible = false;
  if (X.gato_lugar) { PJ.gato.g.position.set(...X.gato_lugar.pos); PJ.gato.g.rotation.y = X.gato_lugar.ry || 0; }
  const gatoIni = PJ.gato.g.position.clone(), gatoRot = PJ.gato.g.rotation.clone();

  // ---------- expositor con el polo ----------
  let expo = null;
  if (X.expositor) {
    expo = new THREE.Group(); expo.position.set(...X.expositor.pos); expo.rotation.y = X.expositor.ry || 0; scene.add(expo); expo.scale.setScalar(X.expositor.escala || 1);
    const MET = 0x3a3a42;
    const base = malla(new THREE.CylinderGeometry(0.11, 0.13, 0.025, 24), MET, 0.003); base.position.y = 0.012; expo.add(base);
    const barra = extremidad(0.012, MET, 0.003); expo.add(barra); barra.colocar(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.86, 0));
    const percha = malla(new THREE.TorusGeometry(0.2, 0.008, 6, 30, Math.PI), 0x8b5e3c, 0.002); percha.position.y = 0.76; percha.scale.y = 0.35; expo.add(percha);
    const gancho = malla(new THREE.TorusGeometry(0.025, 0.004, 6, 16, Math.PI * 1.4), MET, 0.0015); gancho.position.y = 0.84; expo.add(gancho);
    const prenda = X.expositor.prenda || "polo";
    if (prenda === "vaqueros") {
      const vq = modelo("vaqueros", 0x34507f, 0.004); vq.position.set(0, 0.77, 0.0); vq.scale.setScalar(0.6); expo.add(vq);
      const lzV = lienzo(256, 256, (c) => {                                // bolsillos, costuras naranjas, pestaña roja y parche
        c.strokeStyle = "#e9a23b"; c.lineWidth = 4; c.setLineDash([8, 6]);
        for (const x0 of [20, 140]) { c.strokeRect(x0, 70, 96, 100); for (const dy of [0, 12]) { c.beginPath(); c.moveTo(x0 + 8, 100 + dy); c.quadraticCurveTo(x0 + 30, 80 + dy, x0 + 48, 104 + dy); c.quadraticCurveTo(x0 + 66, 80 + dy, x0 + 88, 100 + dy); c.stroke(); } }
        c.setLineDash([]); c.fillStyle = "#c8102e"; c.fillRect(20, 112, 12, 34);
        c.fillStyle = "#e2b07a"; c.fillRect(150, 14, 76, 44); const L = window.LEVIS; c.save(); c.translate(152, 16); c.scale(72 / L.w, 40 / L.h); c.fillStyle = "#c4122e"; c.fill(new Path2D(L.rojo), "evenodd"); c.restore();
      }); lzV.pinta({});
      const deco2 = placa(0.26, 0.26, lzV); deco2.position.set(0, 0.67, 0.031); expo.add(deco2);
    } else { const polo = modelo("polo", 0x1c2b4f, 0.004); polo.position.set(0, 0.42, 0.02); expo.add(polo); }
    const lzP = lienzo(128, 256, (c) => { const P = window.PONY; c.fillStyle = "#f4f1ea"; c.scale(128 / P.w, 256 / P.h); c.fill(new Path2D(P.ok), "evenodd"); });   // jinete bordado
    lzP.pinta({});
    const pony = placa(0.04, 0.08, lzP); pony.position.set(0.1, 0.56, 0.05); if (prenda === "polo") expo.add(pony);
    if (prenda === "polo") for (let k = 0; k < 2; k++) { const b = malla(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 14), 0xf1ece0, 0.001); b.rotation.x = Math.PI / 2; b.position.set(0, 0.66 - k * 0.06, 0.054); expo.add(b); }
  }
  const expoIni = expo ? expo.position.clone() : null;

  // ---------- estampida ----------
  const LE = TL.lineas.find(l => l.estampida);
  let est = null;
  if (LE) {
    const th = LE.ini + (LE.estampida.impacto ?? (LE.fin - LE.ini + 0.12)), v = 4.6;
    const jx = gatoIni.x, jz = gatoIni.z; let caballosN = 0, lamas = [];
    const caballos = [{ z: jz, off: 0, juan: true }, { z: jz - 0.95, off: -0.6 }, { z: jz - 0.95, off: 0.55 }, { z: jz + 0.62, off: 1.0 }, { z: jz - 0.45, off: 1.45 }, { z: jz - 1.35, off: -0.95 }].map(c => {
      const pel = ["castano", "negro", "blanco", "palomino", "alazan", "tordo"][caballosN++ % 6];
      const h = crearCaballo(!!c.juan, pel); h.g.rotation.y = Math.PI; h.g.visible = false; scene.add(h.g);   // solo el de Juan lleva montura
      return { ...c, h };
    });
    const cj = caballos[0];
    PJ.chico.g.position.set(-0.05, 0.62, 0); PJ.chico.g.rotation.set(0, Math.PI / 2, 0); cj.h.cuerpo.add(PJ.chico.g);
    const polvo = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshBasicMaterial({ color: 0xcdbfa8, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
    const cajasIni = deco.cajas.map(c => ({ p: c.position.clone(), r: c.rotation.clone() }));
    const mesaIni = deco.mesa.position.clone(), sillaIni = deco.silla.position.clone();
    // portón abierto en la pared derecha: por ahí entran los caballos
    if (deco.paredD) {
      deco.paredD.visible = false;
      const MARCO = 0x4a4d57, porton = new THREE.Group(); porton.position.set(2.6, 0, 0); scene.add(porton);
      for (const z of [-1.6, 1.6]) { const p = malla(cajaRedonda(0.14, 3.0, 0.14, 0.02), MARCO, 0.004); p.position.set(0, 1.5, z); porton.add(p); }
      const viga = malla(cajaRedonda(0.18, 0.2, 3.4, 0.02), MARCO, 0.004); viga.position.set(0, 3.0, 0); porton.add(viga);
      const persiana = malla(cajaRedonda(0.08, 0.5, 3.2, 0.02), 0x9aa0aa, 0.004); persiana.position.set(0, 2.75, 0); porton.add(persiana);
      // puerta cerrada hecha de lamas: salen volando cuando entran los caballos
      lamas = Array.from({ length: 27 }, (_, n) => { const i = n % 9, j = Math.floor(n / 9); const l = malla(cajaRedonda(0.05, 0.3, 1.04, 0.015), i % 2 ? 0xa7adb6 : 0x959ba5, 0.003); l.position.set(2.6, 0.17 + i * 0.31, (j - 1) * 1.05); scene.add(l); return { l, y: 0.17 + i * 0.31, z: (j - 1) * 1.05, i: n }; });   // trozos de puerta
      for (const z of [-3.5, 3.5]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), toon(0xe8e5de)); m.rotation.y = -Math.PI / 2; m.position.set(2.6, 3, z); scene.add(m); }
      const fuera = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ color: 0xbfe3f5 })); fuera.rotation.y = -Math.PI / 2; fuera.position.set(9, 3, 0); scene.add(fuera);
      const cesped = new THREE.Mesh(new THREE.PlaneGeometry(7, 14), toon(0x7fb069)); cesped.rotation.x = -Math.PI / 2; cesped.position.set(6.1, -0.001, 0); scene.add(cesped);
    }
    const tPuerta = Math.min(...caballos.map(c => th + c.off - (2.6 + 1.15 - jx - 1.25) / v));   // cuando el primer morro llega a la puerta
    est = { th, v, caballos, inicio: tPuerta - 0.6, polvo, cajasIni, mesaIni, sillaIni, jx, lamas, tPuerta };
  }
  scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.castShadow = true; o.receiveShadow = true; } });

  function actualizar3D(t) {
    gag(t);
    if (!est) return;
    const { th, v } = est, imp = impacto(t);
    const dt = imp ? 0.1 + (t - th) * 0.12 : t - th;            // durante el "fotograma de impacto" el tiempo casi se para
    deco.g.visible = !imp;
    scene.background = imp ? null : FONDO; $("fondoImpacto").style.display = imp ? "block" : "none";
    if (imp) $("fondoImpacto").innerHTML = fondoImpacto(t - th);
    PJ.chico.g.visible = t >= est.inicio;
    est.caballos.forEach((c, i) => {
      const hx = est.jx + 1.25 - v * (t - th) + c.off * v;
      c.h.g.visible = t >= est.inicio && hx > -7 && hx < 7;
      c.h.g.position.set(hx, 0, c.z);
      const manos = c.juan ? PJ.chico.brazos.map(b => b.mano.getWorldPosition(new THREE.Vector3())) : null;
      c.h.actualizar({ T: t + i * 0.37, velocidad: 1, manos });
    });
    est.lamas.forEach((q, i) => {                                       // la puerta revienta
      const d = t - est.tPuerta;
      if (d <= 0) { q.l.position.set(2.6, q.y, q.z); q.l.rotation.set(0, 0, 0); return; }
      const a = Math.min(d, 1.2);
      q.l.position.set(2.6 - (1.4 + Math.sin(q.i) * 0.5) * a, Math.max(0.05, q.y + (0.9 - (q.i % 9) * 0.08) * a - 4.9 * a * a), q.z + Math.sin(q.i * 1.7) * 0.6 * a);
      q.l.rotation.set(Math.sin(q.i) * 2.5 * a, Math.cos(q.i) * 1.2 * a, (q.i % 2 ? 1 : -1) * 2.2 * a);
    });
    if (dt > 0) {
      // Jada sale volando estirada, se estampa contra la estantería y resbala hasta el suelo
      const choque = 0.62, vx = -1.45, vy = 4.0, vz = (-1.78 + 0.16 - gatoIni.z) / choque;
      const a = Math.min(dt, choque);
      const giro = dt < choque ? dt : choque;                                  // al chocar se queda "pegada"
      let px = gatoIni.x + vx * a, py = gatoIni.y + vy * a - 4.9 * a * a, pz = gatoIni.z + vz * a;
      if (dt > choque + 0.25) { const r = dt - choque - 0.25; py = Math.max(0.05, py - 2.2 * r * r - 0.4 * r); }   // resbala
      PJ.gato.g.position.set(px, py, pz);
      PJ.gato.g.rotation.set(gatoRot.x - 0.9 * Math.min(dt * 4, 1) + Math.sin(giro * 9) * 0.2, gatoRot.y + 2.6 * giro, gatoRot.z + 4.5 * giro);
      let sx = 1, sy = 1;
      if (dt < 0.09) { sx = 1.25; sy = 0.78; }                                   // aplastada por el golpe
      else if (dt < choque) { const k = Math.exp(-(dt - 0.09) * 6); sx = 1 - 0.18 * k; sy = 1 + 0.3 * k; }  // se estira
      else { const k = Math.exp(-(dt - choque) * 5); sx = 1 + 0.3 * k; sy = 1 - 0.2 * k; }             // se aplasta contra la estantería
      PJ.gato.g.scale.set(sx, sy, sx);
      PJ.gato.g.visible = true;
      if (imp) {                                                        // pose de cómic: de frente, brazos y patas abiertos
        PJ.gato.g.position.set(gatoIni.x - 0.1, gatoIni.y + 0.35, gatoIni.z); PJ.gato.g.rotation.set(-0.15, gatoRot.y - 0.25, 0.28 + (t - th) * 0.5);
        PJ.gato.g.scale.set(1.15, 0.88, 1.15);
      }
      // la mesa vuela y cae
      const b = Math.min(dt, 0.75), suelo = Math.max(0, est.mesaIni.y + 1.9 * b - 4.9 * b * b);
      deco.mesa.position.set(est.mesaIni.x - 2.2 * b, suelo, est.mesaIni.z + 0.3 * b); deco.mesa.rotation.set(0.5 * b, 0, 2.2 * b);
      deco.silla.position.set(est.sillaIni.x - 1.4 * Math.min(dt, 1), 0, est.sillaIni.z - 0.4 * Math.min(dt, 1)); deco.silla.rotation.z = Math.min(dt * 2.4, Math.PI / 2);
      if (expo) { expo.position.set(expoIni.x - 2.6 * a, Math.max(0, expoIni.y + 1.2 * a - 4.9 * a * a), expoIni.z + 0.5 * a); expo.rotation.z = 5 * a; }
      // cajas que caen de la estantería
      deco.cajas.forEach((c, i) => {
        const d = dt - 0.2 - (i % 5) * 0.07; if (d <= 0) return;
        const q = est.cajasIni[i], y = Math.max(0.2, q.p.y - 4.9 * d * d), sueloK = y <= 0.2 ? 1 : 0;
        c.position.set(q.p.x + Math.sin(i * 2.3) * 0.3 * Math.min(d, 0.6), y, q.p.z + 0.9 * Math.min(d, 0.6));
        c.rotation.set(q.r.x + (1 - sueloK) * d * 2.5 * Math.sin(i), q.r.y, q.r.z + (1 - sueloK) * d * 3 * Math.cos(i));
      });
      // polvo
      est.polvo.forEach((m, i) => {
        const k = limita(dt / 1.6, 0, 1), ang = i * 2.4;
        m.position.set(est.jx - 0.3 + Math.cos(ang) * (0.3 + k * 1.2), 0.4 + (i % 4) * 0.2 + k * 0.5, gatoIni.z + Math.sin(ang) * (0.3 + k * 0.8));
        m.scale.setScalar(0.6 + k * 3); m.material.opacity = 0.55 * Math.sin(Math.PI * k);
      });
    }
    if (imp) { est.caballos.forEach(c => c.h.g.visible = false); if (expo) expo.visible = false; est.polvo.forEach(m => m.visible = false); est.lamas.forEach(q => q.l.visible = false); }
    else { if (expo) expo.visible = true; est.polvo.forEach(m => m.visible = true); est.lamas.forEach(q => q.l.visible = true); }
  }
  // ---------- gag del culazo ----------
  const LG = TL.lineas.find(l => l.gira), LN = TL.lineas.find(l => l.nalgada), LJ = X.chico_desde !== undefined ? TL.lineas[X.chico_desde] : null;
  if (X.chico_lugar) { PJ.chico.g.position.set(...X.chico_lugar.pos); PJ.chico.g.rotation.y = X.chico_lugar.ry || 0; }
  const juanIni = PJ.chico.g.position.clone(), juanRy = PJ.chico.g.rotation.y;
  const tGira = LG ? LG.ini + (LG.gira.inicio || 0) : 1e9, tNal = LN ? LN.ini + (LN.nalgada.inicio || 0) : 1e9;
  // Juan entra andando hasta su sitio
  const EN = X.chico_entra && LJ ? { t0: LJ.ini + (X.chico_entra.inicio || 0), dura: X.chico_entra.dura || 2.2, desde: X.chico_entra.desde } : null;
  let andar = null;
  function gag(t) {
    if (!LJ && !LG) return;
    PJ.chico.g.visible = !LJ || t >= (EN ? EN.t0 : LJ.ini) - 0.05;
    andar = null;
    if (EN) {
      const u = limita((t - EN.t0) / EN.dura, 0, 1), ue = u * u * (3 - 2 * u);
      const x0 = EN.desde[0], z0 = EN.desde[1], x = x0 + (juanIni.x - x0) * ue, z = z0 + (juanIni.z - z0) * ue;
      if (u < 1) {
        const dist = Math.hypot(juanIni.x - x0, juanIni.z - z0) * ue;
        PJ.chico.g.position.set(x, 0, z);
        const rumbo = Math.atan2(juanIni.x - x0, juanIni.z - z0);
        PJ.chico.g.rotation.set(0, rumbo + (juanRy - rumbo) * limita((u - 0.8) / 0.2, 0, 1), 0);
        andar = { fase: dist / 0.8, k: Math.min(1, Math.min(u, 1 - u) * 8) };
        return;
      }
      PJ.chico.g.position.copy(juanIni);
    }
    const kg = facil((t - tGira) / 0.55);
    PJ.chico.g.rotation.set(0, juanRy + (Math.PI / 2 - juanRy) * kg, 0);
    const d = t - tNal;
    if (d > 0) {                                                       // sale volando por la nalgada
      const a = Math.min(d, 0.75);
      PJ.chico.g.position.set(Math.min(2.25, juanIni.x + 3.4 * a), Math.max(0, juanIni.y + 3.0 * a - 4.9 * a * a + (d > 0.75 ? -1.6 * (d - 0.75) : 0)), juanIni.z - 0.6 * a);
      PJ.chico.g.rotation.set(0.6 * a, Math.PI / 2 + 6 * a, -2.2 * a);
      if (d > 0.75) PJ.chico.g.rotation.set(0.45, Math.PI / 2 + 4.5, -1.65);   // estampado contra la pared
    }
  }
  function estadoChico(t) {
    if (!LG) return { andar };
    const t1 = tGira + 0.55, a = t - t1, b = t - tNal;
    let tb = 0;
    if (a > 0) tb = Math.max(tb, Math.exp(-a * 1.6));
    if (b > 0) tb = Math.max(tb, 1.4 * Math.exp(-b * 2.2));
    return { culazo: X.culazo ? 1 : 0, temblor: tb, andar };
  }
  function nalgadaK(t) { return limita((t - (tNal - 0.22)) / 0.22, 0, 1); }
  function nalgadaW() { const v = new THREE.Vector3(); PJ.chico.nalgas[0].g2.getWorldPosition(v); return v; }
  function temblor(t) { if (!est) return 0; const dp = t - est.tPuerta; if (dp > 0 && dp < 0.5) return 0.04 * (1 - dp / 0.5); const d = t - est.th; return d > 0 && d < 1.1 ? 0.05 * (1 - d / 1.1) : (d > -1.3 && d <= 0 ? 0.008 : 0); }
  function jinete(t) { return !!est && t >= est.inicio; }
  function vuelo(t) { return !!est && t >= est.th; }
  function impacto(t) { return !!est && t >= est.th && t < est.th + 0.6; }
  function camImpacto() { const g = PJ.gato.g.position; return { pos: [g.x + 0.1, g.y + 0.55, g.z + 2.4], mira: [g.x, g.y + 0.42, g.z], fov: 42 }; }
  const FONDO = scene.background;
  function fondoImpacto(d) {                                      // fondo de cómic: rayos, destello y "¡PAM!"
    const k = Math.min(1, d / 0.08), rayos = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2 + d * 0.6, a2 = a + 0.09; return `<path d="M540 960 L${540 + Math.cos(a) * 2400} ${960 + Math.sin(a) * 2400} L${540 + Math.cos(a2) * 2400} ${960 + Math.sin(a2) * 2400} Z" fill="${i % 2 ? "#ffd23c" : "#ff8a1f"}"/>`; }).join("");
    return `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#e0141e"/>${rayos}<circle cx="540" cy="960" r="${260 + d * 300}" fill="#fff7d6" opacity="${0.9 - d}"/></svg>
      <div style="position:absolute;left:0;right:0;top:230px;text-align:center;font:900 ${200 * (0.6 + 0.4 * k)}px 'Inter Display','Inter';color:#fff;-webkit-text-stroke:22px #0b0a10;paint-order:stroke fill;transform:rotate(-8deg)">¡PAM!</div>`;
  }
  function camSeguir() {                                                   // cámara que persigue a Jada mientras vuela
    const g = PJ.gato.g.position;
    return { pos: [g.x - 0.35, g.y + 1.35, g.z + 1.25], mira: [g.x, g.y + 0.25, g.z], fov: 48 };   // desde arriba, por encima de los caballos
  }

  // ---------- 2D ----------
  const caja2d = document.createElement("div"); caja2d.className = "capa"; caja2d.style.cssText = "left:0;top:0;width:1080px;height:1920px;z-index:3";
  document.body.appendChild(caja2d);
  const EASE = x => { x = limita(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  const POP = x => { x = limita(x, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const VER = '<svg viewBox="0 0 40 40" width="70" height="70"><circle cx="20" cy="20" r="18" fill="#22c55e" stroke="#0b0a10" stroke-width="3"/><path d="M11 21 l6 6 l12 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MAL = '<svg viewBox="0 0 40 40" width="70" height="70"><circle cx="20" cy="20" r="18" fill="#ef4444" stroke="#0b0a10" stroke-width="3"/><path d="M13 13 l14 14 M27 13 l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  const PIQUE = (id, col) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${col}"/><circle cx="3" cy="3" r="1.6" fill="rgba(255,255,255,0.08)"/><circle cx="8" cy="8" r="1.6" fill="rgba(0,0,0,0.18)"/></pattern>`;
  // ---------- dibujos 2D "bordados" ----------
  const P = window.PONY || { w: 200, h: 400, ok: "", falso: "" };
  const DEFS = `<defs>
    <pattern id="pique" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#1c2b4f"/><circle cx="3" cy="3" r="2.2" fill="#24365f"/><circle cx="9" cy="9" r="2.2" fill="#16223f"/></pattern>
    <pattern id="satin" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#f2eee4"/><rect width="6" height="2" fill="#d8d0bd"/></pattern>
    <pattern id="satinMal" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(80)"><rect width="9" height="9" fill="#e6dfcd"/><rect width="9" height="4" fill="#c9bfa7"/></pattern>
    <filter id="relieve" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.2" flood-color="#000" flood-opacity=".55"/></filter>
    <filter id="borroso"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
    <linearGradient id="brillo" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".28"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>`;
  function dibujo(tipo, bueno, k) {
    const pulso = 1 + Math.sin(k * 9) * 0.06;
    const fondo = `<rect width="300" height="320" rx="26" fill="url(#pique)"/>`;
    if (tipo === "caballo") {
      const esc = 250 / P.h, x0 = 150 - P.w * esc / 2;
      const pony = bueno
        ? `<g transform="translate(${x0},35) scale(${esc})" filter="url(#relieve)"><path d="${P.ok}" fill="url(#satin)" fill-rule="evenodd" stroke="#cfc6b0" stroke-width="1.2"/></g>`
        : `<g transform="translate(${x0},35) scale(${esc})" filter="url(#relieve)"><path d="${P.falso}" fill="url(#satinMal)" fill-rule="evenodd" filter="url(#borroso)"/></g>
           <g stroke="#e6dfcd" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M120 262 q10 26 -8 44"/><path d="M168 270 q-12 20 8 38"/><path d="M196 120 q26 6 30 34"/><path d="M98 160 q-22 10 -20 34"/></g>`;
      const marca = bueno ? `<ellipse cx="148" cy="246" rx="${46 * pulso}" ry="${60 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>` : `<circle cx="150" cy="260" r="${52 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}${fondo}${pony}${marca}</svg>`;
    }
    if (tipo === "botones") {
      const texto = bueno ? "" : `<path id="arco" d="M78 154 a72 72 0 1 1 144 0" fill="none"/><text font-family="Inter" font-weight="900" font-size="18" fill="#a49779" letter-spacing="2.5"><textPath href="#arco">POLO RALPH LAUREN</textPath></text>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}${fondo}
        <g filter="url(#relieve)"><circle cx="150" cy="160" r="${96 * (bueno ? 1 : pulso)}" fill="#f4f0e6" stroke="#0b0a10" stroke-width="5"/>
        <circle cx="150" cy="160" r="86" fill="none" stroke="#e2dccc" stroke-width="6"/>${texto}
        ${[[128, 138], [172, 138], [128, 182], [172, 182]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#1c2b4f"/>`).join("")}
        <path d="M128 138 L172 182 M172 138 L128 182" stroke="#2b3b63" stroke-width="7" stroke-linecap="round"/></g>
        ${bueno ? "" : `<circle cx="150" cy="160" r="${112 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`}</svg>`;
    }
    if (tipo === "pestana") {                                            // pestaña roja: bien cosida y de color uniforme vs torcida y desteñida
      const tab = bueno
        ? `<rect x="128" y="96" width="44" height="128" rx="4" fill="#c8102e" stroke="#7a0a1c" stroke-width="2"/><text transform="translate(157,160) rotate(-90)" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="28" fill="#fff">Levi's</text><path d="M128 103 h44 M128 217 h44" stroke="#f5d6a0" stroke-width="2.5" stroke-dasharray="4 3"/>`
        : `<g transform="rotate(7 150 160)"><rect x="128" y="96" width="44" height="128" rx="4" fill="#e0606e" stroke="#9a3040" stroke-width="2"/><rect x="128" y="96" width="44" height="128" fill="url(#rayasMal)"/><text transform="translate(158,166) rotate(-84)" text-anchor="middle" font-family="Inter" font-weight="900" font-size="26" fill="#fff">LEVlS</text><path d="M126 106 q22 6 48 -4 M128 214 q24 -8 46 6" stroke="#f5d6a0" stroke-width="2.5" stroke-dasharray="7 4" fill="none"/></g>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}<defs>${DENIM}<pattern id="rayasMal" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="3" fill="rgba(255,255,255,.25)"/></pattern></defs><rect width="300" height="320" rx="26" fill="url(#denim)"/><path d="M60 0 v320 M68 0 v320" stroke="#e9a23b" stroke-width="2.5" stroke-dasharray="7 5"/><g filter="url(#relieve)">${tab}</g>${bueno ? "" : `<ellipse cx="150" cy="160" rx="${54 * pulso}" ry="${84 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`}</svg>`;
    }
    if (tipo === "boton_levis") {
      const relieve = bueno ? 1 : 0.35;
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}<defs>${DENIM}<radialGradient id="metal${bueno ? 1 : 0}" cx=".38" cy=".32"><stop offset="0" stop-color="${bueno ? "#f5f5f2" : "#cfcfc6"}"/><stop offset=".55" stop-color="${bueno ? "#b9bcc2" : "#a9a9a0"}"/><stop offset="1" stop-color="${bueno ? "#6e7178" : "#86867c"}"/></radialGradient></defs>
        <rect width="300" height="320" rx="26" fill="url(#denim)"/><g filter="url(#relieve)"><circle cx="150" cy="160" r="98" fill="url(#metal${bueno ? 1 : 0})" stroke="#3a3c42" stroke-width="5"/>
        <path id="arcoL" d="M80 160 a70 70 0 1 1 140 0" fill="none"/><path id="arcoL2" d="M86 168 a64 64 0 0 0 128 0" fill="none"/>
        <text font-family="Inter" font-weight="900" font-size="17" letter-spacing="2" fill="rgba(40,42,48,${relieve})"><textPath href="#arcoL" startOffset="50%" text-anchor="middle">LEVI STRAUSS &amp; CO.</textPath></text>
        <text font-family="Inter" font-weight="900" font-size="17" letter-spacing="3" fill="rgba(40,42,48,${relieve})"><textPath href="#arcoL2" startOffset="50%" text-anchor="middle">${bueno ? "S.F. CAL." : "S.F.  .  ."}</textPath></text>
        <circle cx="150" cy="160" r="30" fill="none" stroke="rgba(40,42,48,${relieve})" stroke-width="4"/></g>
        ${bueno ? "" : `<circle cx="150" cy="160" r="${112 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`}</svg>`;
    }
    if (tipo === "parche") {
      const L = window.LEVIS, e = 270 / L.w, alto = L.h * e;
      const cuero = bueno ? "#e2b07a" : "#a8653a";
      const dib = bueno ? `<path d="${L.rojo}" fill="#c4122e" fill-rule="evenodd"/><path d="${L.negro}" fill="#1a1a1a" fill-rule="evenodd"/>`
                        : `<path d="${L.falso}" fill="#ff2a3c" fill-rule="evenodd" filter="url(#borroso)"/>`;
      const esc = bueno ? 1 : 0.86;
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}<defs>${DENIM}<pattern id="piel" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${cuero}"/><path d="M2 5 q4 -3 8 0 M10 14 q4 -3 7 1" stroke="rgba(0,0,0,.08)" fill="none"/></pattern></defs>
        <rect width="300" height="320" rx="26" fill="url(#denim)"/><g transform="translate(${150 - 135 * esc},${160 - alto / 2 * esc}) scale(${esc})" filter="url(#relieve)"><rect width="270" height="${alto}" rx="6" fill="url(#piel)" stroke="#6b3d1c" stroke-width="3"/><rect x="5" y="5" width="260" height="${alto - 10}" rx="4" fill="none" stroke="#9a6a3a" stroke-width="1.5" stroke-dasharray="4 3"/><g transform="scale(${e})">${dib}</g>${bueno ? "" : `<rect width="270" height="${alto}" rx="6" fill="rgba(255,255,255,.18)"/>`}</g>
        ${bueno ? "" : `<ellipse cx="150" cy="160" rx="${130 * pulso}" ry="${100 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`}</svg>`;
    }
    if (tipo === "etiqueta") {
      return `<svg viewBox="0 0 300 320" width="430" height="458">${DEFS}<rect width="300" height="320" rx="26" fill="#ece8df"/>
        <g filter="url(#relieve)" transform="${bueno ? "" : "rotate(-5 150 150)"}">${etiquetaSVG(bueno ? "polo" : "polofalsa", 25, 70, 250)}</g>
        ${bueno ? "" : `<ellipse cx="205" cy="150" rx="${70 * pulso}" ry="${34 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`}</svg>`;
    }
    return "";
  }
  const DENIM = `<pattern id="denim" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="8" height="8" fill="#2f4a78"/><rect width="8" height="3" fill="#3b5b90"/><rect y="5" width="8" height="1" fill="#22385e"/></pattern>`;
  // pestañas de Levi's sobre un bolsillo vaquero
  function pestanaSVG(tipo, x, y, w) {
    const h = w * 0.56, s = w / 250, cx = x + w * 0.56, ty = y + 10 * s, th = 120 * s, tw = 42 * s;
    const def = { roja: ["#c8102e", "#fff", "Levi's", "Georgia,serif"], bigE: ["#c8102e", "#fff", "LEVI'S", "Georgia,serif"], marca: ["#c8102e", "#fff", "®", "Inter"],
      naranja: ["#ef7d1a", "#2a1a0e", "Levi's", "Inter"], blanca: ["#f4f1ea", "#c8102e", "Levi's", "Georgia,serif"], plateada: ["#c9ccd2", "#2a2c33", "Levi's", "Inter"] }[tipo];
    let tab;
    if (tipo === "staprest") {
      tab = `<rect x="${x + 40 * s}" y="${y + 38 * s}" width="${170 * s}" height="${70 * s}" rx="4" fill="#111" stroke="#c9a227" stroke-width="2"/><text x="${x + 125 * s}" y="${y + 64 * s}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${17 * s}" fill="#e0b73a">LEVI'S®</text><text x="${x + 125 * s}" y="${y + 86 * s}" text-anchor="middle" font-family="Inter" font-weight="900" font-style="italic" font-size="${19 * s}" fill="#e0b73a">STA-PREST</text><text x="${x + 125 * s}" y="${y + 101 * s}" text-anchor="middle" font-family="Inter" font-weight="700" font-size="${8 * s}" letter-spacing="1" fill="#e0b73a">ONE CREASE CLOTHING</text>`;
    } else {
      const [fondo, letra, txt, fuente] = def;
      tab = `<rect x="${cx - tw / 2}" y="${ty}" width="${tw}" height="${th}" rx="3" fill="${fondo}" stroke="rgba(0,0,0,.4)" stroke-width="1.5"/>` +
        (txt === "®" ? `<text x="${cx}" y="${ty + 30 * s}" text-anchor="middle" font-family="Inter" font-size="${24 * s}" fill="${letra}">®</text>`
          : `<text transform="translate(${cx + 9 * s},${ty + th / 2}) rotate(-90)" text-anchor="middle" font-family="${fuente}" font-weight="700" font-size="${(tipo === "bigE" ? 22 : 26) * s}" letter-spacing="${tipo === "bigE" ? 2 : 0}" fill="${letra}">${txt}</text>`) +
        `<path d="M${cx - tw / 2} ${ty + 5 * s} h${tw} M${cx - tw / 2} ${ty + th - 5 * s} h${tw}" stroke="rgba(255,255,255,.35)" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    }
    return `<defs>${DENIM}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#denim)" stroke="#0b0a10" stroke-width="3"/>
      <path d="M${x + 14 * s} ${y} v${h} M${x + 20 * s} ${y} v${h}" stroke="#e9a23b" stroke-width="${1.6 * s}" stroke-dasharray="${5 * s} ${4 * s}"/>
      <path d="M${x + 40 * s} ${y + h} q${70 * s} -${30 * s} ${150 * s} -${10 * s} M${x + 40 * s} ${y + h - 7 * s} q${70 * s} -${30 * s} ${150 * s} -${10 * s}" stroke="#e9a23b" stroke-width="${1.6 * s}" fill="none" stroke-dasharray="${5 * s} ${4 * s}"/>${tab}`;
  }
  // Etiquetas tejidas (dibujadas a mano en 2D, parecidas a las reales)
  function tejido(id, base) {
    return `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${base}"/><rect width="3" height="1" fill="rgba(255,255,255,.07)"/><rect x="0" y="2" width="1" height="1" fill="rgba(0,0,0,.18)"/></pattern>`;
  }
  function etiquetaSVG(tipo, x, y, w) {
    const h = w * 0.56, s = w / 250, ponyMini = (cx, cy, alto, col) => { const e = alto / P.h; return `<g transform="translate(${cx - P.w * e / 2},${cy - alto / 2}) scale(${e})"><path d="${P.ok}" fill="${col}" fill-rule="evenodd"/></g>`; };
    const marco = (base, borde) => `<defs>${tejido("tj" + tipo, base)}<linearGradient id="dob${tipo}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".07" stop-color="#000" stop-opacity="0"/><stop offset=".93" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#tj${tipo})" stroke="#0b0a10" stroke-width="3"/>
      <rect x="${x + 6 * s}" y="${y + 6 * s}" width="${w - 12 * s}" height="${h - 12 * s}" rx="3" fill="none" stroke="${borde}" stroke-width="1.6" stroke-dasharray="5 4" opacity=".7"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dob${tipo})"/>`;
    const cx = x + w / 2, T = (yy, txt, size, extra = "", col = "#f3eee2") => `<text x="${cx}" y="${y + yy * s}" text-anchor="middle" font-size="${size * s}" fill="${col}" ${extra}>${txt}</text>`;
    switch (tipo) {
      case "polo": case "polofalsa": {
        const malo = tipo === "polofalsa";
        return marco("#1b2541", "#c9c2b0") + (malo
          ? `<text x="${x + 28 * s}" y="${y + 62 * s}" font-family="Inter" font-weight="900" font-size="${30 * s}" fill="#f3eee2">Ralph</text><text x="${x + 150 * s}" y="${y + 70 * s}" font-family="Inter" font-weight="900" font-size="${36 * s}" fill="#f3eee2">Loren</text>${ponyMini(x + 125 * s, y + 52 * s, 44 * s, "#f3eee2")}<text x="${x + 40 * s}" y="${y + 118 * s}" font-family="Inter" font-weight="700" font-size="${11 * s}" fill="#d8d2c2">MADE IN ···  100% COTON</text>`
          : `<text x="${cx - 18 * s}" y="${y + 66 * s}" text-anchor="end" font-family="Georgia,serif" font-size="${33 * s}" fill="#f3eee2">Ralph</text><text x="${cx + 18 * s}" y="${y + 66 * s}" font-family="Georgia,serif" font-size="${33 * s}" fill="#f3eee2">Lauren</text>${ponyMini(cx, y + 52 * s, 46 * s, "#f3eee2")}<text x="${cx}" y="${y + 114 * s}" text-anchor="middle" font-family="Georgia,serif" font-size="${10 * s}" letter-spacing="1.5" fill="#d8d2c2">YARMOUTH · 100% COTTON OXFORD</text>`);
      }
      case "lauren": return marco("#123826", "#c9b98d") + T(64, "LAUREN", 46, 'font-family="Georgia,serif" letter-spacing="6"') + T(92, "RALPH LAUREN", 17, 'font-family="Georgia,serif" letter-spacing="4"') + T(122, "MADE IN PHILIPPINES · 100% COTTON", 9.5, 'font-family="Inter" font-weight="600" letter-spacing="1"', "#cfc7ae");
      case "sport": return marco("#152a5a", "#d9d3c4") + `<g transform="translate(${x + 186 * s},${y + 26 * s})"><rect width="${22 * s}" height="${14 * s}" fill="#f3eee2"/>${[0, 1, 2, 3].map(i => `<rect y="${i * 3.5 * s}" width="${22 * s}" height="${1.75 * s}" fill="#c4141f"/>`).join("")}<rect width="${9 * s}" height="${7 * s}" fill="#1b3a8a"/></g>` + T(44, "POLO SPORT", 28, 'font-family="Inter" font-weight="900" letter-spacing="2"') + T(78, "RALPH LAUREN", 22, 'font-family="Georgia,serif" letter-spacing="3"') + T(104, "EXPLORERS, TRAVELERS &amp; ADVENTURERS · EST. 1967", 8.5, 'font-family="Inter" font-weight="700"', "#cfc9ba");
      case "rrl": return marco("#1d2233", "#c8b88f") + `<path d="M${x + 40 * s} ${y + 34 * s} q${85 * s} -${22 * s} ${170 * s} 0 l-${8 * s} ${16 * s} q-${77 * s} -${18 * s} -${154 * s} 0 z" fill="#5b2330" stroke="#c8b88f" stroke-width="1.2"/>` + T(39, "EST. 1993", 11, 'font-family="Inter" font-weight="800" letter-spacing="2"', "#e9dfc4") + T(98, "RL", 54, 'font-family="Georgia,serif" font-weight="700" letter-spacing="-10"', "#e6d7b0") + `<text x="${cx + 3 * s}" y="${y + 98 * s}" text-anchor="middle" font-size="${54 * s}" font-family="Georgia,serif" font-weight="700" letter-spacing="-10" fill="none" stroke="#e6d7b0" stroke-width="1.5" opacity=".7">R</text>` + T(124, "RALPH LAUREN", 12, 'font-family="Georgia,serif" letter-spacing="3"', "#e6d7b0");
      case "purple": return `<defs><linearGradient id="raso" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#5a2a9a"/><stop offset=".45" stop-color="#7a45c2"/><stop offset=".55" stop-color="#5f2fa3"/><stop offset="1" stop-color="#3e1a75"/></linearGradient></defs>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#raso)" stroke="#0b0a10" stroke-width="3"/>` + T(70, "Ralph Lauren", 40, 'font-family="Georgia,serif" font-style="italic"', "#f4effa") + T(104, "Made in England", 20, 'font-family="Georgia,serif" font-style="italic"', "#e6dbf5");
    }
    return "";
  }
  const LINEAS = {
    roja: { a: "Pestaña roja", b: "La clásica", p: 1 }, bigE: { a: "LEVI'S con E mayúscula", b: "Antes de 1971*", p: 1 }, marca: { a: "Solo la ®", b: "No es un fallo", p: 1 },
    naranja: { a: "Pestaña naranja", b: "Años 60 y 70", p: 1 }, blanca: { a: "Pestaña blanca", b: "Pana y línea de mujer", p: 1 }, staprest: { a: "Negra y dorada", b: "Sta-Prest", p: 1 }, plateada: { a: "Pestaña plateada", b: "1988: anchos", p: 1 },
    polo: { a: "Etiqueta azul marino", b: "Línea principal" }, lauren: { a: "Pone «Lauren»", b: "La más económica" },
    sport: { a: "Polo Sport", b: "Deportiva de los 90" }, rrl: { a: "RRL · Double RL", b: "Premium de trabajo" }, purple: { a: "Purple Label", b: "Máximo lujo" },
  };
  function capas2D(t) {
    let html = "", blur = 0;
    for (const L of TL.lineas) {
      const rel = t - L.ini;
      if (L.titulo) {
        const a = rel - (L.titulo.inicio || 0), d = L.titulo.dura || 3;
        if (a >= 0 && a <= d) {
          const fuera = a > d - 0.3 ? (d - a) / 0.3 : 1; blur = Math.max(blur, 14 * EASE(a / 0.35) * fuera);
          const pal = L.titulo.grande.split(" ");
          html += `<div style="position:absolute;left:60px;right:60px;top:640px;text-align:center;opacity:${fuera}">
            <div style="display:inline-block;font:900 34px Inter;letter-spacing:8px;color:#fff;background:#e0141e;border-radius:40px;padding:10px 30px;transform:scale(${POP(a / 0.3)})">${L.titulo.chip || "SERIE"}</div>
            <div style="margin-top:34px;font:900 128px/0.98 'Inter Display','Inter';letter-spacing:-3px">${pal.map((w, i) => `<span style="display:inline-block;margin:0 12px;background:linear-gradient(100deg,#ffffff 0%,#ffe08a 45%,#ff6b6b 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 8px 0 rgba(0,0,0,.45));transform:translateY(${(1 - EASE((a - 0.25 - i * 0.12) / 0.35)) * 60}px);opacity:${EASE((a - 0.25 - i * 0.12) / 0.25)}">${w}</span>`).join("")}</div>
            <div style="margin-top:40px;font:800 54px Inter;color:#fff;opacity:${EASE((a - 0.9) / 0.3)};transform:translateY(${(1 - EASE((a - 0.9) / 0.3)) * 30}px)">${L.titulo.sub}</div></div>`;
        }
      }
      if (L.datos) {
        const fin = L.fin - L.ini + (L.datos.extra || 0.3);
        if (rel >= 0 && rel <= fin) {
          const fuera = rel > fin - 0.25 ? (fin - rel) / 0.25 : 1;
          html += `<div style="position:absolute;left:70px;right:70px;top:300px;opacity:${fuera}">` + L.datos.items.filter(it => rel >= it[0]).map(it => {
            const k = POP((rel - it[0]) / 0.3);
            return `<div style="display:flex;align-items:center;gap:22px;background:rgba(255,255,255,.95);border:6px solid #0b0a10;border-radius:30px;padding:20px 30px;margin-bottom:22px;transform:scale(${k});box-shadow:0 12px 0 rgba(0,0,0,.3)">
              ${it[3] ? `<img src="${it[3]}" style="width:120px;height:120px;border-radius:50%;border:5px solid #0b0a10;object-fit:cover">` : ""}<div style="font:900 50px Inter;color:#e0141e;min-width:150px">${it[1]}</div><div style="font:700 40px/1.15 Inter;color:#14141a">${it[2]}</div></div>`;
          }).join("") + `</div>`;
        }
      }
      if (L.prueba) {
        const a = rel - (L.prueba.inicio || 0);
        if (a >= 0 && a <= (L.prueba.dura || 1.8)) {
          const s = POP(a / 0.3), fuera = a > (L.prueba.dura || 1.8) - 0.2 ? ((L.prueba.dura || 1.8) - a) / 0.2 : 1;
          html += `<div style="position:absolute;left:0;right:0;top:520px;text-align:center;opacity:${fuera}"><div style="display:inline-block;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe38a,#d99a1f 70%);border:10px solid #7a4a0c;box-shadow:0 16px 0 rgba(0,0,0,.35);transform:scale(${s}) rotate(${(1 - s) * -40}deg);font:900 170px/240px Inter;color:#1c2b4f">${L.prueba.n}</div>
            <div style="margin-top:30px;font:900 66px Inter;color:#fff;-webkit-text-stroke:12px #0b0a10;paint-order:stroke fill;opacity:${EASE((a - 0.2) / 0.3)}">${L.prueba.titulo}</div></div>`;
        }
      }
      if (L.comparar) {
        const a = rel - (L.comparar.inicio || 0), d = L.comparar.dura || (L.fin - L.ini);
        if (a >= 0 && a <= d) {
          const fuera = a > d - 0.25 ? (d - a) / 0.25 : 1, k1 = EASE(a / 0.4), k2 = EASE((a - 0.35) / 0.4);
          const tarjeta = (bueno, k) => `<div style="flex:1;transform:translateY(${(1 - k) * 200}px);opacity:${k};text-align:center">
            <div style="display:inline-flex;align-items:center;gap:10px;font:900 44px Inter;color:#fff;background:${bueno ? "#16a34a" : "#dc2626"};border:6px solid #0b0a10;border-radius:30px;padding:8px 26px;margin-bottom:18px">${bueno ? "ORIGINAL" : "FALSA"}</div>
            <div style="border:8px solid #0b0a10;border-radius:34px;overflow:hidden;box-shadow:0 14px 0 rgba(0,0,0,.35);line-height:0;position:relative">${dibujo(L.comparar.tipo, bueno, a)}<div style="position:absolute;right:14px;top:14px">${bueno ? VER : MAL}</div></div></div>`;
          html += `<div style="position:absolute;left:40px;right:40px;top:260px;display:flex;gap:26px;opacity:${fuera}">${tarjeta(true, k1)}${tarjeta(false, k2)}</div>`;
        }
      }
      if (L.linea) {
        const a = rel - (L.linea.inicio || 0), d = L.linea.dura || (L.fin - L.ini + 0.2), Lx = LINEAS[L.linea.tipo];
        if (Lx && a >= 0 && a <= d) {
          const fuera = a > d - 0.2 ? (d - a) / 0.2 : 1, s = POP(a / 0.32);
          html += `<div style="position:absolute;left:0;right:0;top:330px;text-align:center;opacity:${fuera}">
            <div style="display:inline-block;perspective:1200px"><div style="transform:scale(${s}) rotateY(${Math.sin(a * 1.6) * 12}deg) rotateX(${Math.cos(a * 1.3) * 6}deg) rotate(${(1 - s) * 8}deg);filter:drop-shadow(0 18px 0 rgba(0,0,0,.35));line-height:0;position:relative"><svg viewBox="0 0 300 175" width="760" height="443">${Lx.p ? pestanaSVG(L.linea.tipo, 4, 4, 292) : etiquetaSVG(L.linea.tipo, 4, 4, 292)}<rect x="${-300 + ((a * 260) % 900)}" y="0" width="120" height="175" fill="url(#brillo)" transform="skewX(-20)"/>${DEFS}</svg></div></div>
            <div style="display:flex;justify-content:space-between;margin:30px 70px 0;font:900 52px/1.05 Inter;color:#fff;-webkit-text-stroke:11px #0b0a10;paint-order:stroke fill;opacity:${EASE((a - 0.25) / 0.3)}"><span style="max-width:440px;text-align:left">${Lx.a}</span><span style="max-width:440px;text-align:right;color:#ffd23c">${Lx.b}</span></div></div>`;
        }
      }
    }
    $("c").style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px) brightness(${(1 - blur / 40).toFixed(2)})` : "none";
    if (caja2d.dataset.h !== html) { caja2d.innerHTML = html; caja2d.dataset.h = html; }
  }
  return { actualizar3D, temblor, jinete, vuelo, camSeguir, impacto, camImpacto, capas2D, estadoChico, nalgadaK, nalgadaW, tNal, hayEstampida: !!est, tPuerta: est && est.tPuerta };
}
