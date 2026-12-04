"""Voces + línea de tiempo + audio final (voces, música, efectos, pitidos de censura).
Uso: python3 voz3d.py ../guiones/<titulo>.json   → trabajo/<titulo>/tl.json y audio.wav"""
import asyncio, json, os, re, subprocess, sys
import numpy as np
import edge_tts
from musica_estilos import base as musica_base
from sfx import SFX

SR, FPS = 44100, 30
AQUI = os.path.dirname(os.path.abspath(__file__))
VOCES = json.load(open(os.path.join(AQUI, "voces.json"), encoding="utf-8"))
# emoción → (velocidad %, tono Hz) que se suma a la voz del personaje
# Las voces NO se modifican (ni tono ni velocidad por emoción): siempre la voz original del personaje.
EMO_VOZ = {}
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")


def leer_audio(ruta):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def trozos(texto):
    """'[feliz] hola [triste] adiós' → [('feliz','hola'), ('triste','adiós')]"""
    partes, emo = [], None
    for m in re.finditer(r"\[(\w+)\]|([^\[]+)", texto):
        if m.group(1): emo = m.group(1)
        elif m.group(2).strip(): partes.append((emo, m.group(2).strip()))
    return partes


async def tts(texto, voz, rate, pitch, ruta):
    c = edge_tts.Communicate(texto, voz, rate=f"{rate:+d}%", pitch=f"{pitch:+d}Hz", boundary="WordBoundary", proxy=PROXY)
    marcas = []
    with open(ruta, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                marcas.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
    return marcas


def limpia(w):
    return re.sub(r"[^\wáéíóúüñ]", "", w.lower())


def voz_linea(L, ind, tmp):
    """Genera el audio de una línea. Devuelve (audio, palabras[(w, ini, fin, censura)])."""
    v = VOCES[L["quien"]]
    audio, palabras, t = [], [], 0.0
    for k, (emo, txt) in enumerate(trozos(L["texto"])):
        dr, dp = EMO_VOZ.get(emo or L.get("emocion"), (0, 0))
        hablado = txt.replace("*", "")
        ruta = os.path.join(tmp, f"l{ind:02d}_{k}.mp3")
        for intento in range(4):
            try:
                marcas = asyncio.run(tts(hablado, v["voz"], v["rate"] + dr, v["pitch"] + dp, ruta)); break
            except Exception as e:
                if intento == 3: raise
        a = leer_audio(ruta)
        # recorta silencio inicial/final
        nz = np.where(np.abs(a) > 0.01)[0]
        i0 = max(0, nz[0] - int(0.02 * SR)) if len(nz) else 0
        i1 = min(len(a), nz[-1] + int(0.06 * SR)) if len(nz) else len(a)
        a = a[i0:i1]; d0 = i0 / SR
        vis = txt.split()
        if len(marcas) == len(vis):
            tiempos = [(m[0] - d0, m[1] - d0) for m in marcas]
        else:   # empareja por texto; lo que no case se reparte
            tiempos, j = [], 0
            for w in vis:
                lw = limpia(w.replace("*", ""))
                hit = next((q for q in range(j, min(j + 3, len(marcas))) if limpia(marcas[q][2]) == lw), None)
                if hit is not None:
                    tiempos.append((marcas[hit][0] - d0, marcas[hit][1] - d0)); j = hit + 1
                else:
                    tiempos.append(None)
            dur = len(a) / SR
            for q, tt in enumerate(tiempos):
                if tt is None:
                    prev = tiempos[q - 1][1] if q and tiempos[q - 1] else 0
                    nxt = next((x[0] for x in tiempos[q + 1:] if x), dur)
                    tiempos[q] = (prev, max(prev + 0.05, min(nxt, prev + 0.35)))
        for w, (a0, a1) in zip(vis, tiempos):
            palabras.append([w.replace("*", ""), round(t + max(0, a0), 3), round(t + max(a0 + 0.05, a1), 3), w.startswith("*")])
        audio.append(a); t += len(a) / SR
        audio.append(np.zeros(int(0.04 * SR), np.float32)); t += 0.04
    return np.concatenate(audio[:-1]) if audio else np.zeros(1, np.float32), palabras


def main(ruta_guion):
    G = json.load(open(ruta_guion, encoding="utf-8"))
    titulo = G["titulo"]; dirw = os.path.join(AQUI, "trabajo", titulo); tmp = os.path.join(dirw, "voces")
    os.makedirs(tmp, exist_ok=True)
    pausa = G.get("pausa_base", 0.3); t = G.get("inicio", 0.5)
    lineas, pistas = [], []
    for i, L in enumerate(G["lineas"]):
        t += L.get("antes", 0)
        if L.get("texto"):
            a, palabras = voz_linea(L, i, tmp)
        else:
            a, palabras = np.zeros(int(L.get("dura", 1.0) * SR), np.float32), []
        if L.get("lejos"):                       # voz a lo lejos: sin graves ni agudos, más baja y con eco
            y = np.zeros_like(a); acc = 0.0
            for i in range(len(a)): acc += 0.18 * (a[i] - acc); y[i] = acc
            y = y - np.convolve(y, np.ones(200) / 200, mode="same")
            eco = np.zeros(len(y) + int(0.22 * SR), np.float32); eco[:len(y)] += y; eco[int(0.22 * SR):] += y * 0.35
            a = (eco * 0.55).astype(np.float32)
        dur = len(a) / SR
        claves = [limpia(c) for c in L.get("clave", [])]
        for p in palabras: p.append(limpia(p[0]) in claves)
        info = {k: v for k, v in L.items() if k not in ("texto",)}
        info.update(ini=round(t, 3), fin=round(t + dur, 3), palabras=palabras)
        lineas.append(info); pistas.append((t, a, L.get("quien")))
        t += dur + L.get("despues", pausa)
    dur_total = t + G.get("cola", 1.6)
    n = int(dur_total * SR) + SR
    voz = np.zeros(n, np.float32); boca = {}
    voz_pj = {}
    for (t0, a, q), L in zip(pistas, lineas):
        a = a.copy()
        for w, w0, w1, cens, _ in L["palabras"]:     # pitido encima de los tacos
            if cens:
                i0, i1 = int(w0 * SR), int(w1 * SR)
                a[i0:i1] = 0
        i = int(t0 * SR); voz[i:i + len(a)] += a
        if q: voz_pj.setdefault(q, np.zeros(n, np.float32))[i:i + len(a)] += a
    for q, pista in voz_pj.items():          # boca: volumen por fotograma
        hop = SR // FPS; nf = n // hop
        rms = np.sqrt(np.mean(pista[:nf * hop].reshape(nf, hop) ** 2, axis=1))
        rms = np.clip(rms / (np.percentile(rms[rms > 0.005], 90) if (rms > 0.005).any() else 1), 0, 1)
        sm = np.copy(rms)
        for k in range(1, nf): sm[k] = max(rms[k], sm[k - 1] * 0.55)
        boca[q] = [round(float(x), 2) for x in sm]
    fx = np.zeros(n, np.float32)
    def poner(snd, t0, vol=1.0):
        i = int(t0 * SR); j = min(n, i + len(snd))
        if 0 <= i < n: fx[i:j] += snd[:j - i] * vol
    for L in lineas:
        for w, w0, w1, cens, _ in L["palabras"]:
            if cens: poner(SFX["pitido"](w1 - w0 + 0.04), L["ini"] + w0 - 0.02, 0.5)
        for s in L.get("sfx", []):
            nombre, off = s[0], s[1]
            if nombre.startswith("archivo:"):            # sonido real: "archivo:ruta|inicio|duración|volumen"
                ruta, ini_s, dur_s, vol = (nombre[8:].split("|") + ["0", "0", "1"])[:4]
                a = leer_audio(os.path.join(AQUI, "..", ruta))
                i0 = int(float(ini_s) * SR); i1 = len(a) if float(dur_s) <= 0 else i0 + int(float(dur_s) * SR)
                snd = a[i0:i1].copy(); m = min(len(snd), int(0.015 * SR))
                if m: snd[:m] *= np.linspace(0, 1, m); snd[-m:] *= np.linspace(1, 0, m)
                poner(snd, L["ini"] + off, float(vol)); continue
            extra = s[2] if len(s) > 2 else None
            snd = SFX[nombre](extra) if extra is not None else SFX[nombre]()
            poner(snd, L["ini"] + off, s[3] if len(s) > 3 else 1.0)
    mus = musica_base(dur_total + 1, G.get("musica_estilo", "concurso"))[:n]
    mus = np.pad(mus, (0, n - len(mus)))
    env = np.abs(voz); k = int(0.15 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
    fin_i = int((dur_total - 1.2) * SR)
    fade = np.ones(n, np.float32); fade[fin_i:] = np.linspace(1, 0, n - fin_i)
    mezcla = voz * 1.0 + fx * 0.8 + mus * 0.16 * duck * fade
    mezcla = mezcla[:int(dur_total * SR)]
    pico = np.max(np.abs(mezcla)); mezcla = mezcla / max(1.0, pico / 0.95)
    pcm = (mezcla * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    os.path.join(dirw, "audio.wav")], input=pcm, check=True)
    tl = {"titulo": titulo, "fps": FPS, "dur": round(dur_total, 3), "decorado": G.get("decorado", "almacen"),
          "gancho": G.get("gancho", ""), "final": G.get("final", ""), "voces": VOCES, "lineas": lineas, "boca": boca,
          "extra": G.get("extra", {})}
    json.dump(tl, open(os.path.join(dirw, "tl.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"  voces listas: {len(lineas)} líneas, {dur_total:.1f} s")
    return tl


if __name__ == "__main__":
    main(sys.argv[1])
