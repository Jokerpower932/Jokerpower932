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
    if estilo == "jazz": return jazz(dur)
    if estilo == "jazz_alegre": return jazz_alegre(dur)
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


def _rhodes(f, d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)
    e = np.minimum(1, t / 0.01) * np.exp(-t / 1.1) * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t))
    return (s * e * v).astype(np.float32)


def jazz(dur):
    """Jazz tranquilo: piano eléctrico con acordes de séptima, contrabajo andando, escobillas y platillo con swing."""
    bpm = 88; beat = 60 / bpm; n = int(dur * SR); out = np.zeros(n + SR * 3, np.float32)
    rng = np.random.default_rng(11)
    def add(x, t0, v):
        i = int(t0 * SR); j = min(len(out), i + len(x))
        if 0 <= i < len(out): out[i:j] += x[:j - i] * v
    # ii-V-I-vi en Fa: Gm7, C7, Fmaj7, Dm7 (voicings cerrados)
    prog = [((55, 58, 62, 65), 43), ((52, 55, 58, 60), 48), ((57, 60, 64, 65), 41), ((53, 57, 60, 62), 50)]
    camino = {43: [43, 46, 50, 48], 48: [48, 52, 55, 53], 41: [41, 45, 48, 47], 50: [50, 53, 57, 55]}
    mel = [72, None, 74, 76, None, 72, 69, None, 77, 76, 74, None, 72, None, 70, 69]
    nb = int(dur / beat) + 4
    for b in range(nb):
        t0 = b * beat; ch, raiz = prog[(b // 4) % 4]
        add(_nota(_hz(camino[raiz][b % 4] - 12), beat * 0.95, "sin", 0.006, 0.35), t0, 0.5)            # contrabajo
        if b % 4 == 0: [add(_rhodes(_hz(m), beat * 3.6), t0 + 0.012 * k, 0.11) for k, m in enumerate(ch)]
        if b % 4 == 2: [add(_rhodes(_hz(m), beat * 1.6), t0 + beat * 0.66 + 0.01 * k, 0.07) for k, m in enumerate(ch)]
        ride = rng.standard_normal(int(0.18 * SR)).astype(np.float32)
        ride = np.diff(ride, prepend=0) * np.exp(-np.arange(len(ride)) / (0.06 * SR))
        add(ride, t0, 0.05)
        if b % 2 == 1: add(ride, t0 + beat * 0.66, 0.035)                                                    # swing
        if b % 2 == 1:
            br = rng.standard_normal(int(0.2 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.2 * SR)) / (0.07 * SR))
            add(br, t0, 0.045)                                                                               # escobilla
        if (b // 16) % 2 == 1 and mel[b % 16]:
            add(_rhodes(_hz(mel[b % 16]) , beat * 1.2, 1.0), t0 + (beat * 0.66 if b % 2 else 0), 0.08)      # melodía suave
    return out[:n] / max(1e-6, np.max(np.abs(out[:n]))) * 0.85


def _metal(f, d, v=1.0):
    """Sección de metales (trompeta/saxo): diente de sierra filtrado con vibrato y ataque suave."""
    n = int(d * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.15, 0, 1)
    ph = np.cumsum(f * vib) / SR
    s = 2 * (ph % 1) - 1
    y = np.zeros(n); acc = 0.0; k = 0.18
    for i in range(n): acc += k * (s[i] - acc); y[i] = acc
    e = np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.06, 0, 1) * (0.85 + 0.15 * np.exp(-t * 6))
    return (y * e * v).astype(np.float32)


def jazz_alegre(dur):
    """Swing alegre (150 bpm): contrabajo andando, platillo con swing, escobillas, piano y riff de metales."""
    bpm = 150; beat = 60 / bpm; sw = beat * 2 / 3          # corchea con swing
    n = int(dur * SR); out = np.zeros(n + SR * 3, np.float32); rng = np.random.default_rng(21)
    def add(x, t0, v):
        i = int(t0 * SR); j = min(len(out), i + len(x))
        if 0 <= i < len(out): out[i:j] += x[:j - i] * v
    # Bb6 – Gm7 – Cm7 – F7 (y cada 4 compases Eb7 – Edim – Bb/F – F7)
    A = [((58, 62, 65, 67), [46, 50, 53, 55]), ((55, 58, 62, 65), [43, 46, 50, 52]), ((60, 63, 67, 70), [48, 51, 55, 57]), ((57, 60, 63, 65), [41, 45, 48, 52])]
    B = [((55, 58, 61, 63), [51, 55, 58, 61]), ((55, 58, 61, 64), [52, 55, 58, 61]), ((58, 62, 65, 69), [53, 50, 46, 48]), ((57, 60, 63, 65), [41, 43, 45, 40])]
    # riff de metales (nota MIDI, compás, tiempo, duración en tiempos) — 2 compases que se repiten con respuesta
    riff = [(70, 0, 0, 0.6), (72, 0, 0.66, 0.3), (74, 0, 1, 0.6), (77, 0, 2, 1.2), (74, 1, 0.66, 0.3), (72, 1, 1, 0.6), (70, 1, 2, 0.6), (67, 1, 3, 0.9)]
    resp = [(65, 0, 1.66, 0.3), (67, 0, 2, 0.3), (70, 0, 2.66, 0.9), (69, 1, 0, 0.3), (70, 1, 0.66, 1.6)]
    nb = int(dur / beat) + 8
    for b in range(nb):
        comp = b // 4; t0 = b * beat
        acorde, bajo = (B if (comp // 4) % 2 == 1 else A)[comp % 4]
        add(_nota(_hz(bajo[b % 4] - 12), beat * 0.9, "sin", 0.004, 0.22) + _nota(_hz(bajo[b % 4]), beat * 0.9, "sin", 0.004, 0.08) * 0.25, t0, 0.55)
        ride = rng.standard_normal(int(0.25 * SR)).astype(np.float32); ride = np.diff(ride, prepend=0) * np.exp(-np.arange(len(ride)) / (0.09 * SR))
        add(ride, t0, 0.05)
        if b % 2 == 1: add(ride, t0 + sw, 0.035)
        if b % 2 == 1:
            esc = rng.standard_normal(int(0.16 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.16 * SR)) / (0.05 * SR)); add(esc, t0, 0.09)
        if b % 4 == 0: add(_nota(52, 0.2, "sin", 0.002, 0.08) * 1.5, t0, 0.35)
        if b % 4 == 0: [add(_rhodes(_hz(m), beat * 0.9), t0 + 0.008 * k, 0.07) for k, m in enumerate(acorde)]   # piano "charleston"
        if b % 4 == 1: [add(_rhodes(_hz(m), beat * 0.5), t0 + sw + 0.008 * k, 0.06) for k, m in enumerate(acorde)]
    nc = nb // 4
    for c in range(0, nc, 2):
        if (c // 2) % 4 == 3: continue                                 # respiro cada 8 compases
        base = c * 4 * beat
        frase = riff if (c // 2) % 2 == 0 else resp
        for (m, cc, tt, dd) in frase:
            t0 = base + (cc * 4 + int(tt)) * beat + (sw if (tt % 1) > 0.5 else 0)
            for k, iv in enumerate((0, -5, -9)):                       # tres voces (trompeta, alto, tenor)
                add(_metal(_hz(m + iv), dd * beat), t0 + 0.005 * k, 0.11 - 0.025 * k)
    return out[:n] / max(1e-6, np.max(np.abs(out[:n]))) * 0.88
