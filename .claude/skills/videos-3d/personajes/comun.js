// Ayudas comunes: material dibujo animado (3 tonos), borde negro, extremidades y texturas de canvas.
const GRAD = (() => {
  const d = new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
var toon = function (color, extra = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...extra }); }
function plano(color) { return new THREE.MeshBasicMaterial({ color }); }

const _bordes = {};
function bordeMat(w, color = 0x0e0d12) {
  const k = w + "_" + color;
  if (!_bordes[k]) _bordes[k] = new THREE.ShaderMaterial({
    uniforms: { w: { value: w }, c: { value: new THREE.Color(color) } },
    vertexShader: "uniform float w; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); p.xyz += n * w; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }",
    side: THREE.BackSide,
  });
  return _bordes[k];
}
// malla con borde (w = grosor del borde en metros; 0 = sin borde)
function malla(geo, color, w = 0.006, mat) {
  const m = new THREE.Mesh(geo, mat || toon(color));
  if (w) { const b = new THREE.Mesh(geo, bordeMat(w)); b.renderOrder = -1; m.add(b); }
  return m;
}
// Extremidad: cilindro de largo 1 que se estira entre dos puntos
const _Y = new THREE.Vector3(0, 1, 0);
function extremidad(r, color, w = 0.006) {
  const geo = new THREE.CylinderGeometry(r, r, 1, 20, 1, true);
  const m = malla(geo, color, w);
  m.colocar = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(_Y, d.normalize());
    m.scale.set(1, Math.max(0.001, L), 1);
  };
  return m;
}
function esfera(r, color, w = 0.006, seg = 24) { return malla(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), color, w); }

// Textura dibujada en canvas (se puede redibujar)
function lienzo(w, h, dibuja) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const obj = { c, ctx, tex, ultimo: "", pinta(estado) { const k = JSON.stringify(estado); if (k === obj.ultimo) return; obj.ultimo = k; ctx.clearRect(0, 0, w, h); dibuja(ctx, estado, w, h); tex.needsUpdate = true; } };
  return obj;
}
function placa(w, h, lz) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: lz.tex, transparent: true, alphaTest: 0.02, depthWrite: true }));
}
function suave(a, b, k) { return a + (b - a) * k; }
function limita(x, a, b) { return Math.max(a, Math.min(b, x)); }
// Caja con esquinas redondeadas (centrada en el origen)
function cajaRedonda(w, h, d, r = 0.01, seg = 4) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, y - r); s.lineTo(x + W, y - r); s.quadraticCurveTo(x + W + r, y - r, x + W + r, y); s.lineTo(x + W + r, y + H);
  s.quadraticCurveTo(x + W + r, y + H + r, x + W, y + H + r); s.lineTo(x, y + H + r); s.quadraticCurveTo(x - r, y + H + r, x - r, y + H);
  s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.999, bevelSegments: seg, curveSegments: seg * 2 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
const facil = x => { x = limita(x, 0, 1); return x * x * (3 - 2 * x); };
// Texturas desde archivo (la escena espera a que carguen antes de empezar)
const CARGAS = [];
function texturaImg(src) {
  let ok; CARGAS.push(new Promise(r => ok = r));
  const t = new THREE.TextureLoader().load(src, () => ok(), undefined, () => ok());
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Cinemática inversa de 2 huesos: posición de la articulación del medio (codo/rodilla), doblando hacia "pol"
function ik2(A, P, L1, L2, pol) {
  const d = new THREE.Vector3().subVectors(P, A), D = Math.min(Math.max(d.length(), 1e-4), L1 + L2 - 1e-4), u = d.clone().normalize();
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const perp = pol.clone().sub(u.clone().multiplyScalar(pol.dot(u))).normalize();
  return A.clone().addScaledVector(u, a).addScaledVector(perp, h);
}
// Pieza esculpida (de modelos.js, generado por esculpir.py)
const _geoCache = {};
function geoModelo(nombre) {
  if (_geoCache[nombre]) return _geoCache[nombre];
  const M = window.MODELOS[nombre], dec = (b, T) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new T(u.buffer); };
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(dec(M.p, Float32Array), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(dec(M.n, Float32Array), 3));
  if (M.c) { const c = dec(M.c, Float32Array); for (let i = 0; i < c.length; i++) c[i] = Math.pow(c[i], 2.2); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); }   // los colores vienen en sRGB
  g.setIndex(new THREE.BufferAttribute(dec(M.i, Uint32Array), 1));
  return (_geoCache[nombre] = g);
}
function modelo(nombre, color, w = 0.005) {
  const geo = geoModelo(nombre), conColor = !!geo.attributes.color;
  return malla(geo, color, w, toon(conColor ? 0xffffff : color, conColor ? { vertexColors: true } : {}));
}

// Material con borde de luz (como un contraluz suave en el contorno)
function toonBorde(color, extra = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...extra });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>",
      "#include <dithering_fragment>\n  { vec3 vn = normalize(vNormal); float r = pow(1.0 - clamp(dot(vn, normalize(vViewPosition)), 0.0, 1.0), 2.6); gl_FragColor.rgb += vec3(0.42, 0.38, 0.62) * r * 0.55; }");
  };
  return m;
}
// Extremidad con forma (más gorda en el medio, se estrecha hacia el final)
function extremidadForma(r1, r2, abombado, color, w = 0.006) {
  const pts = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector2(r1 + (r2 - r1) * t + abombado * Math.sin(Math.PI * t), t - 0.5)); }
  const geo = new THREE.LatheGeometry(pts, 24); geo.computeVertexNormals();
  const m = malla(geo, color, w);
  m.colocar = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(_Y, d.normalize()); m.scale.set(1, Math.max(0.001, L), 1);
  };
  return m;
}
