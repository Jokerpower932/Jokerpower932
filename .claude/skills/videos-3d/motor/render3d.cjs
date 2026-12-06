// Render fotograma a fotograma con Chromium.
// Foto:  node render3d.cjs trabajo/<titulo> foto.jpg <segundo>
// Vídeo: node render3d.cjs trabajo/<titulo> salida.mp4
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const AQUI = __dirname;
// filtro retro de tele vieja: colores algo movidos, rayitas horizontales, grano y viñeta
const RETRO = "eq=saturation=1.12:contrast=1.06:gamma=0.98,rgbashift=rh=-5:bh=5:rv=1,gblur=sigma=0.85,drawgrid=w=iw:h=4:t=2:color=black@0.17,noise=alls=9:allf=t,vignette=PI/4.5";   // filtro ochentero de VHS

async function pagina(tl) {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on("pageerror", e => console.error("  ! error en la escena:", e.message));
  await p.addInitScript(`window.TL = ${JSON.stringify(tl)};`);
  await p.goto("file://" + path.join(AQUI, "escena3d.html"));
  await p.waitForFunction(() => window.listo === true, null, { timeout: 60000 });
  return { b, p };
}

async function trozo(tl, f0, f1, salida, idx) {
  const { b, p } = await pagina(tl);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(tl.fps), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", salida], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = Math.max(0, f0 - 12); f < f0; f++) await p.evaluate(t => window.pintar(t), f / tl.fps);   // calentar miradas
  for (let f = f0; f < f1; f++) {
    await p.evaluate(t => window.pintar(t), f / tl.fps);
    const buf = await p.screenshot({ type: "jpeg", quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (idx === 0 && (f - f0) % Math.max(1, Math.round((f1 - f0) / 10)) === 0) console.log(`  animando ${Math.round(100 * (f - f0) / (f1 - f0))}%`);
  }
  ff.stdin.end(); await new Promise(r => ff.on("close", r)); await b.close();
}

(async () => {
  const dir = path.resolve(process.argv[2]), destino = process.argv[3];
  const tl = JSON.parse(fs.readFileSync(path.join(dir, "tl.json"), "utf8"));
  if (destino.endsWith(".jpg") || destino.endsWith(".png")) {
    const { b, p } = await pagina(tl);
    const t = parseFloat(process.argv[4] || "1");
    for (let k = 12; k >= 0; k--) await p.evaluate(x => window.pintar(x), Math.max(0, t - k / tl.fps));
    const crudo = path.resolve(destino) + ".crudo.png";
    await p.screenshot({ path: crudo, type: "png" });
    require("child_process").execFileSync("ffmpeg", ["-v", "error", "-y", "-i", crudo, "-vf", RETRO, path.resolve(destino)]); fs.unlinkSync(crudo);
    await b.close(); return;
  }
  const t0 = parseFloat(process.argv[4] || "0"), t1 = parseFloat(process.argv[5] || String(tl.dur));   // tramo opcional
  const F0 = Math.round(t0 * tl.fps), N = Math.ceil(t1 * tl.fps) - F0, W = Math.min(4, Math.max(1, require("os").cpus().length));
  const tam = Math.ceil(N / W), partes = [];
  await Promise.all(Array.from({ length: W }, (_, i) => {
    const s = path.join(dir, `parte${i}.mp4`); partes.push(s);
    return trozo(tl, F0 + i * tam, F0 + Math.min(N, (i + 1) * tam), s, i);
  }));
  fs.writeFileSync(path.join(dir, "partes.txt"), partes.map(s => `file '${s}'`).join("\n"));
  await new Promise((r, j) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(dir, "partes.txt"), "-ss", String(t0), "-i", path.join(dir, "audio.wav"),
    "-vf", RETRO, "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", path.resolve(destino)], { stdio: "inherit" }).on("close", c => c ? j(c) : r()));
  console.log("  vídeo montado");
})();
