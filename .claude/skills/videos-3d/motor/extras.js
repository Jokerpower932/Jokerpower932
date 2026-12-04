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
    const polo = modelo("polo", 0x1c2b4f, 0.004); polo.position.set(0, 0.42, 0.02); expo.add(polo);
    const lzP = lienzo(128, 128, (c) => {                                  // jinete de polo sencillo (bordado)
      c.fillStyle = "#f4f1ea"; c.beginPath(); c.ellipse(62, 82, 30, 14, -0.1, 0, 7); c.fill();
      c.beginPath(); c.moveTo(88, 76); c.lineTo(104, 58); c.lineTo(110, 64); c.lineTo(96, 84); c.fill();
      for (const [x1, x2] of [[40, 30], [52, 50], [74, 84], [84, 96]]) { c.fillRect(x1 - 3, 90, 6, 26); }
      c.beginPath(); c.arc(64, 50, 9, 0, 7); c.fill(); c.fillRect(58, 56, 12, 24);
      c.strokeStyle = "#f4f1ea"; c.lineWidth = 4; c.beginPath(); c.moveTo(70, 52); c.lineTo(100, 20); c.stroke();
    }); lzP.pinta({});
    const pony = placa(0.055, 0.055, lzP); pony.position.set(0.1, 0.56, 0.05); expo.add(pony);
    for (let k = 0; k < 2; k++) { const b = malla(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 14), 0xf1ece0, 0.001); b.rotation.x = Math.PI / 2; b.position.set(0, 0.66 - k * 0.06, 0.054); expo.add(b); }
  }
  const expoIni = expo ? expo.position.clone() : null;

  // ---------- estampida ----------
  const LE = TL.lineas.find(l => l.estampida);
  let est = null;
  if (LE) {
    const th = LE.ini + (LE.estampida.impacto ?? (LE.fin - LE.ini + 0.12)), v = 4.6;
    const jx = gatoIni.x, jz = gatoIni.z;
    const caballos = [{ z: jz, off: 0, juan: true }, { z: jz + 0.62, off: -0.55 }, { z: jz - 0.95, off: 0.5 }, { z: jz + 1.95, off: 0.85 }].map(c => {
      const h = crearCaballo(true); h.g.rotation.y = Math.PI; h.g.visible = false; scene.add(h.g); return { ...c, h };
    });
    const cj = caballos[0];
    PJ.chico.g.position.set(-0.05, 0.62, 0); PJ.chico.g.rotation.set(0, Math.PI / 2, 0); cj.h.cuerpo.add(PJ.chico.g);
    const polvo = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshBasicMaterial({ color: 0xcdbfa8, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
    const cajasIni = deco.cajas.map(c => ({ p: c.position.clone(), r: c.rotation.clone() }));
    const mesaIni = deco.mesa.position.clone(), sillaIni = deco.silla.position.clone();
    est = { th, v, caballos, inicio: th - 2.4, polvo, cajasIni, mesaIni, sillaIni, jx };
  }
  scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshToonMaterial) { o.castShadow = true; o.receiveShadow = true; } });

  function actualizar3D(t) {
    if (!est) return;
    const { th, v } = est, dt = t - th;
    PJ.chico.g.visible = t >= est.inicio;
    est.caballos.forEach((c, i) => {
      const hx = est.jx + 1.25 - v * (t - th) + c.off * v;
      c.h.g.visible = t >= est.inicio && hx > -7 && hx < 7;
      c.h.g.position.set(hx, 0, c.z);
      const manos = c.juan ? PJ.chico.brazos.map(b => b.mano.getWorldPosition(new THREE.Vector3())) : null;
      c.h.actualizar({ T: t + i * 0.37, velocidad: 1, manos });
    });
    if (dt > 0) {
      // Jada sale volando
      const a = Math.min(dt, 1.6);
      PJ.gato.g.position.set(gatoIni.x - 3.6 * a, gatoIni.y + 2.6 * a - 4.9 * a * a, gatoIni.z + 0.6 * a);
      PJ.gato.g.rotation.set(gatoRot.x + 2.2 * a, gatoRot.y + 1.5 * a, gatoRot.z + 6.5 * a);
      const estira = 1 + 0.35 * Math.exp(-a * 5); PJ.gato.g.scale.set(1 / Math.sqrt(estira), estira, 1 / Math.sqrt(estira));   // se estira con el golpe
      PJ.gato.g.visible = dt < 1.4;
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
  }
  function temblor(t) { if (!est) return 0; const d = t - est.th; return d > 0 && d < 1.1 ? 0.05 * (1 - d / 1.1) : (d > -1.3 && d <= 0 ? 0.008 : 0); }
  function jinete(t) { return !!est && t >= est.inicio; }

  // ---------- 2D ----------
  const caja2d = document.createElement("div"); caja2d.className = "capa"; caja2d.style.cssText = "left:0;top:0;width:1080px;height:1920px;z-index:3";
  document.body.appendChild(caja2d);
  const EASE = x => { x = limita(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  const POP = x => { x = limita(x, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const VER = '<svg viewBox="0 0 40 40" width="70" height="70"><circle cx="20" cy="20" r="18" fill="#22c55e" stroke="#0b0a10" stroke-width="3"/><path d="M11 21 l6 6 l12 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MAL = '<svg viewBox="0 0 40 40" width="70" height="70"><circle cx="20" cy="20" r="18" fill="#ef4444" stroke="#0b0a10" stroke-width="3"/><path d="M13 13 l14 14 M27 13 l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  const PIQUE = (id, col) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${col}"/><circle cx="3" cy="3" r="1.6" fill="rgba(255,255,255,0.08)"/><circle cx="8" cy="8" r="1.6" fill="rgba(0,0,0,0.18)"/></pattern>`;
  function dibujo(tipo, bueno, k) {
    const pulso = 1 + Math.sin(k * 10) * 0.05;
    if (tipo === "caballo") {
      const jinete = bueno
        ? `<g fill="#f4f1ea" stroke="#d9d2c3" stroke-width="1"><ellipse cx="150" cy="190" rx="62" ry="28"/><path d="M200 180 L232 140 L246 148 L222 196 Z"/><rect x="102" y="205" width="10" height="62" rx="4" transform="rotate(12 107 205)"/><rect x="128" y="208" width="10" height="60" rx="4" transform="rotate(-8 133 208)"/><rect x="168" y="208" width="10" height="60" rx="4" transform="rotate(10 173 208)"/><rect x="190" y="205" width="10" height="62" rx="4" transform="rotate(-14 195 205)"/><path d="M90 186 q-28 6 -34 30" stroke="#f4f1ea" stroke-width="8" fill="none"/><circle cx="152" cy="122" r="15"/><rect x="140" y="134" width="24" height="46" rx="8"/><path d="M164 140 L224 72" stroke="#f4f1ea" stroke-width="6"/><rect x="216" y="60" width="26" height="12" rx="4" transform="rotate(-30 229 66)"/><path d="M150 176 l-10 40" stroke="#f4f1ea" stroke-width="9"/></g>`
        : `<g fill="#efe9dc"><path d="M88 200 q20 -60 80 -50 q50 6 66 -16 q10 30 -24 46 q-10 40 -60 44 q-50 4 -62 -24z"/><circle cx="150" cy="128" r="18"/></g><g stroke="#efe9dc" stroke-width="2" fill="none"><path d="M110 236 q10 30 -6 50"/><path d="M150 240 q-14 26 6 44"/><path d="M196 226 q20 24 8 52"/><path d="M226 150 q30 10 34 40"/></g>`;
      const marca = bueno ? `<circle cx="120" cy="250" r="${34 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>` : `<circle cx="150" cy="255" r="${46 * pulso}" fill="none" stroke="#facc15" stroke-width="6"/>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458"><defs>${PIQUE("pq" + (bueno ? 1 : 0), "#1c2b4f")}</defs><rect width="300" height="320" rx="26" fill="url(#pq${bueno ? 1 : 0})"/>${jinete}${marca}</svg>`;
    }
    if (tipo === "botones") {
      const hilo = `<path d="M128 132 L172 176 M172 132 L128 176" stroke="#1c2b4f" stroke-width="7" stroke-linecap="round"/>`;   // la diferencia que contamos es solo el grabado
      const texto = bueno ? "" : `<defs><path id="arco" d="M70 154 a80 80 0 1 1 160 0"/></defs><text font-family="Inter" font-weight="800" font-size="19" fill="#9a8f7a" letter-spacing="2"><textPath href="#arco">POLO RALPH LAUREN</textPath></text>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458"><defs>${PIQUE("pb" + (bueno ? 1 : 0), "#1c2b4f")}</defs><rect width="300" height="320" rx="26" fill="url(#pb${bueno ? 1 : 0})"/><circle cx="150" cy="154" r="${96 * (bueno ? 1 : pulso)}" fill="${bueno ? "#f3efe6" : "#e8e2d2"}" stroke="#0b0a10" stroke-width="5"/>${texto}<circle cx="150" cy="154" r="70" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="3"/>${[[128, 132], [172, 132], [128, 176], [172, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#1c2b4f"/>`).join("")}${hilo}</svg>`;
    }
    if (tipo === "etiqueta") {
      const t1 = bueno ? `<text x="150" y="140" text-anchor="middle" font-family="Georgia,serif" font-size="62" fill="#f4f1ea">Polo</text><text x="150" y="190" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#f4f1ea">by Ralph Lauren</text>`
        : `<g transform="rotate(-4 150 160)"><text x="140" y="138" text-anchor="middle" font-family="Inter" font-weight="900" font-size="70" fill="#f4f1ea">Polo</text><text x="162" y="194" text-anchor="middle" font-family="Inter" font-weight="800" font-size="27" fill="#f4f1ea">by Ralph <tspan fill="#facc15">Loren</tspan></text></g>`;
      return `<svg viewBox="0 0 300 320" width="430" height="458"><rect width="300" height="320" rx="26" fill="#e9e4d8"/><rect x="30" y="70" width="240" height="160" rx="6" fill="#1c2b4f" stroke="#0b0a10" stroke-width="4"/>${t1}<rect x="30" y="250" width="240" height="40" rx="6" fill="#fff"/><text x="150" y="277" text-anchor="middle" font-family="Inter" font-weight="700" font-size="18" fill="#333">${bueno ? "MADE IN …  ·  M" : "MADE IN …  ·  M"}</text></svg>`;
    }
    return "";
  }
  const LINEAS = {
    polo: { fondo: "#1c2b4f", txt: `<text x="150" y="118" text-anchor="middle" font-family="Georgia,serif" font-size="60" fill="#f4f1ea">Polo</text><text x="150" y="160" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#f4f1ea">by Ralph Lauren</text>`, a: "Etiqueta azul marino", b: "Línea principal" },
    lauren: { fondo: "#f1ede3", txt: `<text x="150" y="112" text-anchor="middle" font-family="Georgia,serif" font-size="50" letter-spacing="8" fill="#1f3b2d">LAUREN</text><text x="150" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="20" letter-spacing="5" fill="#1f3b2d">RALPH LAUREN</text>`, a: "Pone «Lauren»", b: "La más económica" },
    sport: { fondo: "#0f2a5c", txt: `<rect x="70" y="72" width="160" height="44" fill="#f4f1ea"/><text x="150" y="104" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#0f2a5c">POLO SPORT</text><text x="150" y="150" text-anchor="middle" font-family="Inter" font-weight="700" font-size="20" letter-spacing="3" fill="#f4f1ea">RALPH LAUREN</text>`, a: "Polo Sport", b: "Deportiva de los 90" },
    rrl: { fondo: "#151515", txt: `<circle cx="150" cy="112" r="46" fill="none" stroke="#d8c49a" stroke-width="4"/><text x="150" y="130" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="48" fill="#d8c49a">RRL</text>`, a: "RRL · Double RL", b: "Premium de trabajo" },
    purple: { fondo: "#4b2a7b", txt: `<text x="150" y="112" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="44" fill="#f4f1ea">Ralph Lauren</text><text x="150" y="150" text-anchor="middle" font-family="Inter" font-weight="700" font-size="20" letter-spacing="4" fill="#d9c9f2">PURPLE LABEL</text>`, a: "Purple Label", b: "Máximo lujo" },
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
              <div style="font:900 50px Inter;color:#e0141e;min-width:150px">${it[1]}</div><div style="font:700 40px/1.15 Inter;color:#14141a">${it[2]}</div></div>`;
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
            <div style="display:inline-block;transform:scale(${s}) rotate(${(1 - s) * 8}deg);border:8px solid #0b0a10;border-radius:22px;box-shadow:0 16px 0 rgba(0,0,0,.35);line-height:0"><svg viewBox="0 0 300 210" width="640" height="448"><rect width="300" height="210" rx="10" fill="${Lx.fondo}"/><rect x="12" y="12" width="276" height="186" rx="6" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="6 5"/>${Lx.txt}</svg></div>
            <div style="display:flex;justify-content:space-between;margin:30px 70px 0;font:900 52px/1.05 Inter;color:#fff;-webkit-text-stroke:11px #0b0a10;paint-order:stroke fill;opacity:${EASE((a - 0.25) / 0.3)}"><span style="max-width:440px;text-align:left">${Lx.a}</span><span style="max-width:440px;text-align:right;color:#ffd23c">${Lx.b}</span></div></div>`;
        }
      }
    }
    $("c").style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px) brightness(${(1 - blur / 40).toFixed(2)})` : "none";
    if (caja2d.dataset.h !== html) { caja2d.innerHTML = html; caja2d.dataset.h = html; }
  }
  return { actualizar3D, temblor, jinete, capas2D, hayEstampida: !!est };
}
