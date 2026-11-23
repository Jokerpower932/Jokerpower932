"""Música de fondo sintetizada. Estilos: concurso (por defecto), ukelele, 8bits."""
import numpy as np
SR = 44100


def _nota(f, d, forma="saw", a=0.01, r=0.15):
    t = np.arange(int(d * SR)) / SR
    if forma == "saw": s = sum(np.sin(2 * np.pi * f * h * t) / h for h in range(1, 7))
    elif forma == "sq": s = np.sign(np.sin(2 * np.pi * f * t)) * 0.5
    else: s = np.sin(2 * np.pi * f * t)
    e = np.minimum(1, t / a) * np.exp(-t / r)
    return (s * e).astype(np.float32)


def _hz(m): return 440 * 2 ** ((m - 69) / 12)


def base(dur, estilo="concurso"):
    bpm = 126 if estilo == "concurso" else 110
    beat = 60 / bpm; n = int(dur * SR); out = np.zeros(n + SR * 2, np.float32)
    rng = np.random.default_rng(3)
    prog = [(60, 64, 67), (57, 60, 64), (65, 69, 72), (67, 71, 74)]   # C Am F G
    mel = [72, 74, 76, 79, 76, 74, 72, 74, 76, 76, 74, 72, 71, 72, 74, 71]
    forma = {"concurso": "saw", "ukelele": "sin", "8bits": "sq"}.get(estilo, "saw")
    def add(s, t0, v):
        i = int(t0 * SR); j = min(len(out), i + len(s))
        if i < len(out): out[i:j] += s[:j - i] * v
    nb = int(dur / beat) + 1
    for b in range(nb):
        t0 = b * beat; ch = prog[(b // 4) % 4]
        add(_nota(_hz(ch[0] - 24), beat * 0.9, "sin", 0.005, 0.25), t0, 0.55)          # bajo
        if b % 2 == 1:                                                                # golpes de acorde (metales)
            for m in ch: add(_nota(_hz(m), beat * 0.5, forma, 0.01, 0.09), t0, 0.12)
        k = _nota(55, 0.18, "sin", 0.001, 0.06) if b % 2 == 0 else None              # bombo
        if k is not None: add(k * 1.4, t0, 0.5)
        hat = rng.standard_normal(int(0.04 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.04 * SR)) / (0.006 * SR))
        add(hat, t0 + beat / 2, 0.12)
        if b % 4 == 2:
            sn = rng.standard_normal(int(0.12 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.12 * SR)) / (0.03 * SR))
            add(sn, t0, 0.18)
        if (b // 16) % 2 == 1:                                                        # melodía cada dos frases
            add(_nota(_hz(mel[b % 16]), beat * 0.45, "sq" if estilo != "ukelele" else "sin", 0.005, 0.12), t0, 0.1)
    return out[:n] / max(1e-6, np.max(np.abs(out[:n]))) * 0.9
