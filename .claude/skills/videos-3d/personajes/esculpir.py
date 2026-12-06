"""Esculpe las piezas de Jada y Juan como formas lisas de una sola pieza (campos de distancia + marching cubes)
y las guarda en modelos.js (window.MODELOS). Uso: python3 esculpir.py"""
import base64, json, os
import numpy as np
from skimage.measure import marching_cubes

AQUI = os.path.dirname(os.path.abspath(__file__))
V3 = lambda *a: np.array(a, dtype=np.float64)


# ---------- formas básicas (p = (X, Y, Z) arrays) ----------
def elip(p, c, r):
    x, y, z = (p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]
    k0 = np.sqrt(x * x + y * y + z * z)
    k1 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1


def cono_r(p, a, b, ra, rb):                     # cápsula que se estrecha (de radio ra en a a rb en b)
    a, b = V3(*a), V3(*b); ba = b - a; L2 = ba @ ba
    pa = [p[i] - a[i] for i in range(3)]
    h = np.clip((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / L2, 0, 1)
    d = np.sqrt(sum((pa[i] - ba[i] * h) ** 2 for i in range(3)))
    return d - (ra + (rb - ra) * h)


def caja(p, c, b, r):
    q = [np.abs(p[i] - c[i]) - (b[i] - r) for i in range(3)]
    out = np.sqrt(sum(np.maximum(qi, 0) ** 2 for qi in q))
    return out + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r


def toro_x(p, c, R, r, rot):                     # toro girado 'rot' radianes alrededor del eje X
    y, z = p[1] - c[1], p[2] - c[2]
    cy, sy = np.cos(-rot), np.sin(-rot)
    y2, z2 = y * cy - z * sy, y * sy + z * cy
    q = np.sqrt((p[0] - c[0]) ** 2 + z2 ** 2) - R
    return np.sqrt(q * q + y2 * y2) - r


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def resta(a, b, k):                               # a menos b, suave
    return -smin(-a, b, k)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


# ---------- mallado ----------
def mallar(sdf, lo, hi, vox, color=None):
    lo, hi = V3(*lo), V3(*hi)
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    xs, ys, zs = [lo[i] + np.arange(n[i]) * vox for i in range(3)]
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")
    vol = sdf((X, Y, Z)).astype(np.float32)
    v, f, _, _ = marching_cubes(vol, 0.0, spacing=(vox, vox, vox))
    v = v + lo
    e = vox * 0.5                                  # normales lisas a partir del campo
    P = lambda dx, dy, dz: sdf((v[:, 0] + dx, v[:, 1] + dy, v[:, 2] + dz))
    nrm = np.stack([P(e, 0, 0) - P(-e, 0, 0), P(0, e, 0) - P(0, -e, 0), P(0, 0, e) - P(0, 0, -e)], 1)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    # (skimage ya deja las caras mirando hacia fuera)
    out = {"p": b64(v.astype(np.float32)), "n": b64(nrm.astype(np.float32)), "i": b64(f.astype(np.uint32)), "nv": len(v), "nt": len(f)}
    if color is not None:
        out["c"] = b64(color(v).astype(np.float32))
    return out


def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()


# ================= JADA =================
def jada_cuerpo(p):
    d = elip(p, (0, 0.31, -0.02), (0.135, 0.2775, 0.138))
    d = smin(d, elip(p, (0, 0.4, 0.07), (0.085, 0.1445, 0.072)), 0.05)                    # pecho
    d = smin(d, cono_r(p, (0, 0.47, 0.02), (0, 0.74, 0.05), 0.082, 0.064), 0.05)         # cuello
    for s in (-1, 1):
        d = smin(d, elip(p, (0.095 * s, 0.12, -0.03), (0.074, 0.108, 0.138)), 0.045)    # ancas
        d = smin(d, elip(p, (0.12 * s, 0.025, 0.08), (0.04, 0.026, 0.072)), 0.03)       # patas de atrás
        d = smin(d, elip(p, (0.06 * s, 0.47, 0.01), (0.05, 0.065, 0.05)), 0.04)         # omóplatos
    return np.maximum(d, -(p[1] - 0.0))


def jada_cuerpo_vuelo(p):                                          # cuerpo estirado (sin patas de atrás dobladas) para cuando sale volando
    d = elip(p, (0, 0.3, -0.02), (0.13, 0.3, 0.13))
    d = smin(d, elip(p, (0, 0.4, 0.07), (0.085, 0.1445, 0.072)), 0.05)
    d = smin(d, cono_r(p, (0, 0.47, 0.02), (0, 0.74, 0.05), 0.082, 0.064), 0.05)
    for s in (-1, 1):
        d = smin(d, elip(p, (0.06 * s, 0.47, 0.01), (0.05, 0.065, 0.05)), 0.04)
        d = smin(d, elip(p, (0.07 * s, 0.1, -0.03), (0.065, 0.09, 0.085)), 0.04)
    return d


def jada_cabeza(p):
    d = elip(p, (0, 0, 0), (0.184, 0.147, 0.157))
    for s in (-1, 1):
        d = smin(d, elip(p, (0.068 * s, 0.075, 0.105), (0.055, 0.03, 0.04)), 0.03)      # cejas (hueso)
    d = smin(d, elip(p, (0, -0.1, 0.085), (0.05, 0.03, 0.04)), 0.03)                     # barbilla
    d = smin(d, elip(p, (0, 0.02, -0.06), (0.16, 0.13, 0.12)), 0.04)                     # nuca
    return d


def jada_oreja(p):
    zs = lambda s: (p[0], p[1], p[2] / s)
    d = cono_r(zs(0.55), (0, 0, 0), (0, 0.19, 0), 0.072, 0.006)
    hueco = cono_r(zs(0.45), (0, 0.025, 0.045), (0, 0.17, 0.03), 0.05, 0.003)
    return resta(d, hueco, 0.008)


def jada_oreja_color(v):
    dentro = (v[:, 2] > 0.004) & (v[:, 1] > 0.015) & (np.abs(v[:, 0]) < 0.055 * (1 - v[:, 1] / 0.2) + 0.004)
    c = np.tile([0.149, 0.133, 0.184], (len(v), 1)); c[dentro] = [0.62, 0.45, 0.45]; return c


def jada_pata(p):
    d = elip(p, (0, 0, 0), (0.042, 0.026, 0.057))
    for k in (-1, 0, 1):
        d = smin(d, elip(p, (0.022 * k, -0.004, 0.045 - abs(k) * 0.008), (0.016, 0.014, 0.018)), 0.012)
    return np.maximum(d, -(p[1] + 0.02))


# ================= JUAN =================
def juan_cabeza(p):
    d = elip(p, (0, 0.012, -0.005), (0.118, 0.14, 0.126))                                 # cráneo
    d = smin(d, elip(p, (0, -0.058, 0.022), (0.098, 0.08, 0.1)), 0.04)                    # mandíbula
    d = smin(d, elip(p, (0, -0.112, 0.068), (0.034, 0.03, 0.035)), 0.03)                  # barbilla
    for s in (-1, 1):
        d = smin(d, elip(p, (0.07 * s, -0.015, 0.075), (0.04, 0.03, 0.035)), 0.03)        # pómulos
    d = smin(d, elip(p, (0, 0.052, 0.098), (0.092, 0.02, 0.03)), 0.025)                   # frente / cejas
    d = smin(d, cono_r(p, (0, 0.022, 0.113), (0, -0.022, 0.137), 0.011, 0.015), 0.015)    # tabique
    d = smin(d, elip(p, (0, -0.028, 0.137), (0.019, 0.016, 0.017)), 0.01)                 # punta nariz
    for s in (-1, 1):
        d = smin(d, elip(p, (0.016 * s, -0.032, 0.127), (0.012, 0.01, 0.011)), 0.008)     # aletas
    return d


def juan_pelo(p):
    x, y, z = p
    base = elip(p, (0, 0.016, -0.007), (0.131, 0.153, 0.139))
    linea = 0.075 * smoothstep(0.0, 0.1, z) - 0.07 * smoothstep(-0.01, -0.12, z) + 0.01
    patilla = (np.abs(x) > 0.095) & (z > -0.03) & (z < 0.05)
    linea = np.where(patilla, -0.035, linea)
    d = np.maximum(base, -(y - linea))
    for (cx, cy, cz, rx, ry, rz) in [(-0.05, 0.12, 0.05, 0.05, 0.035, 0.05), (-0.01, 0.135, 0.06, 0.055, 0.035, 0.05),
                                      (0.035, 0.135, 0.05, 0.05, 0.035, 0.05), (0.07, 0.115, 0.035, 0.04, 0.03, 0.045),
                                      (0.0, 0.145, 0.0, 0.07, 0.03, 0.07), (0.0, 0.13, -0.06, 0.07, 0.035, 0.06)]:
        d = smin(d, elip(p, (cx, cy, cz), (rx, ry, rz)), 0.02)                            # mechones con volumen
    ang = np.arctan2(x, z + 0.02)
    d = d + 0.0018 * np.sin(ang * 26 + y * 40) * smoothstep(0.0, 0.08, y)                  # surcos del peinado
    return d


def juan_torso(p):
    x, y, z = p
    ancho = 0.9 + 0.1 * smoothstep(0.96, 1.16, y)          # abajo se ciñe a la cadera (no hace falda)
    q = (x / (1.08 * ancho), y, z / (0.72 * ancho))
    d = cono_r(q, (0, 1.0, 0), (0, 1.39, 0), 0.19, 0.19) * 0.72
    for s in (-1, 1):
        d = smin(d, elip(p, (0.17 * s, 1.37, 0), (0.09, 0.07, 0.085)), 0.05)              # hombros
        d = smin(d, elip(p, (0.07 * s, 1.29, 0.09), (0.08, 0.06, 0.03)), 0.04)            # pecho
    d = smin(d, elip(p, (0, 1.065, 0.1), (0.125, 0.06, 0.035)), 0.025)                    # bolsillo canguro
    d = smin(d, toro_x(p, (0, 1.47, -0.105), 0.085, 0.034, 1.25), 0.03)                   # capucha
    d = d + 0.0025 * np.sin(x * 60) * smoothstep(1.06, 0.98, y)                            # arrugas abajo
    d = np.maximum(d, -(y - 0.96))
    return d


def juan_cadera(p):
    d = elip(p, (0, 0.92, 0), (0.205, 0.11, 0.145))
    for s in (-1, 1):
        d = smin(d, elip(p, (0.075 * s, 0.88, -0.07), (0.09, 0.085, 0.07)), 0.04)          # culo
        d = smin(d, cono_r(p, (0.1 * s, 0.9, 0), (0.1 * s, 0.76, 0.01), 0.09, 0.086), 0.04)  # arranque piernas
    return np.maximum(d, -(p[1] - 0.77))


def juan_zapato(p):
    d = caja(p, (0, -0.032, 0.005), (0.068, 0.016, 0.125), 0.014)
    d = smin(d, elip(p, (0, -0.005, -0.01), (0.066, 0.05, 0.118)), 0.02)
    d = smin(d, elip(p, (0, -0.012, 0.07), (0.06, 0.035, 0.06)), 0.02)                    # puntera
    d = resta(d, elip(p, (0, 0.05, -0.06), (0.05, 0.04, 0.055)), 0.01)                    # hueco del tobillo
    return np.maximum(d, -(p[1] + 0.048))


def juan_zapato_color(v):
    c = np.tile([0.95, 0.95, 0.95], (len(v), 1)); c[v[:, 1] < -0.03] = [0.77, 0.08, 0.12]; return c


def juan_palma(p):
    d = caja(p, (0, 0.028, 0), (0.038, 0.032, 0.013), 0.012)
    d = smin(d, elip(p, (-0.024, 0.018, 0.006), (0.018, 0.026, 0.014)), 0.012)            # base del pulgar
    return d


# ================= CABALLO (mira hacia +X, suelo en y=0) =================
def caballo(p):
    d = elip(p, (0, 1.2, 0), (0.6, 0.3, 0.26))                                         # barriga
    d = smin(d, elip(p, (0.5, 1.22, 0), (0.27, 0.31, 0.24)), 0.12)                    # pecho
    d = smin(d, elip(p, (-0.5, 1.26, 0), (0.32, 0.31, 0.27)), 0.12)                   # ancas
    d = smin(d, cono_r(p, (0.6, 1.36, 0), (0.88, 1.78, 0), 0.21, 0.12), 0.1)          # cuello
    d = smin(d, cono_r(p, (0.9, 1.84, 0), (1.14, 1.56, 0), 0.115, 0.075), 0.06)       # cabeza
    d = smin(d, elip(p, (1.15, 1.53, 0), (0.09, 0.085, 0.078)), 0.04)                 # morro
    for s in (-1, 1):
        d = smin(d, cono_r(p, (0.86, 1.92, 0.05 * s), (0.83, 2.04, 0.06 * s), 0.03, 0.006), 0.02)   # orejas
        d = smin(d, elip(p, (0.5, 1.02, 0.14 * s), (0.13, 0.2, 0.09)), 0.07)          # paletillas
        d = smin(d, elip(p, (-0.52, 1.06, 0.15 * s), (0.18, 0.24, 0.1)), 0.07)        # muslos
    d = smin(d, cono_r(p, (0.7, 1.62, 0), (0.95, 1.98, 0), 0.07, 0.05), 0.05)         # crin (volumen)
    return d


def caballo_color(v):
    c = np.tile([0.55, 0.34, 0.2], (len(v), 1))                                        # castaño
    x, y, z = v[:, 0], v[:, 1], v[:, 2]
    crin = (y > 1.55) & (x < 0.98) & (x > 0.6) & ((y - 1.62) > (x - 0.7) * 1.44 - 0.02) & (np.abs(z) < 0.075)
    c[crin] = [0.16, 0.1, 0.07]
    morro = x > 1.12; c[morro] = [0.35, 0.22, 0.15]
    mancha = (x > 0.95) & (np.abs(z) < 0.025) & (y > 1.6); c[mancha] = [0.95, 0.92, 0.88]           # estrella blanca
    return c


def polo(p):                                                                            # polo de manga corta, de frente (z = grosor)
    d = caja(p, (0, 0, 0), (0.24, 0.32, 0.025), 0.02)
    for s in (-1, 1):
        d = smin(d, caja(p, (0.27 * s, 0.2, 0), (0.1, 0.09, 0.022), 0.02), 0.03)        # mangas
    d = smin(d, toro_x((p[0], p[1], p[2]), (0, 0.31, 0.0), 0.075, 0.022, 1.45), 0.02)   # cuello
    d = smin(d, caja(p, (0, 0.2, 0.024), (0.028, 0.11, 0.006), 0.004), 0.004)           # tapeta
    d = resta(d, elip(p, (0, 0.34, 0.0), (0.06, 0.03, 0.06)), 0.01)                     # hueco del cuello
    d = d + 0.002 * np.sin(p[1] * 50 + p[0] * 8) * smoothstep(0.0, -0.25, p[1])         # caída de la tela
    return d


def vaqueros(p):                                                   # vaqueros colgados, vistos por detrás (cintura arriba)
    x, y, z = p
    d = caja(p, (0, -0.05, 0), (0.21, 0.05, 0.045), 0.02)
    d = smin(d, caja(p, (0, -0.2, 0), (0.215, 0.12, 0.05), 0.04), 0.03)
    for s in (-1, 1):
        d = smin(d, cono_r((x, y, z / 0.55), (0.1 * s, -0.25, 0), (0.115 * s, -1.0, 0), 0.105, 0.085) * 0.55, 0.03)
    d = resta(d, cono_r(p, (0, -0.36, 0), (0, -1.05, 0), 0.012, 0.03), 0.01)            # separación de las perneras
    d = d + 0.0018 * np.sin(y * 70 + x * 10) * smoothstep(-0.5, -0.95, y)                 # arrugas de abajo
    return d


PIEZAS = {
    "jada_cuerpo": (jada_cuerpo, (-0.2, -0.01, -0.22), (0.2, 0.8, 0.2), 0.0068, None),
    "jada_cuerpo_vuelo": (jada_cuerpo_vuelo, (-0.2, -0.04, -0.2), (0.2, 0.8, 0.2), 0.0068, None),
    "jada_cabeza": (jada_cabeza, (-0.2, -0.17, -0.2), (0.2, 0.17, 0.19), 0.0055, None),
    "jada_oreja": (jada_oreja, (-0.09, -0.01, -0.06), (0.09, 0.21, 0.06), 0.0034, jada_oreja_color),
    "jada_pata": (jada_pata, (-0.06, -0.03, -0.07), (0.06, 0.03, 0.08), 0.0034, None),
    "juan_cabeza": (juan_cabeza, (-0.14, -0.16, -0.15), (0.14, 0.17, 0.17), 0.0038, None),
    "juan_pelo": (juan_pelo, (-0.15, -0.06, -0.16), (0.15, 0.2, 0.16), 0.0038, None),
    "juan_torso": (juan_torso, (-0.3, 0.94, -0.2), (0.3, 1.56, 0.2), 0.0075, None),
    "juan_cadera": (juan_cadera, (-0.24, 0.76, -0.18), (0.24, 1.04, 0.17), 0.0075, None),
    "juan_zapato": (juan_zapato, (-0.09, -0.06, -0.14), (0.09, 0.06, 0.15), 0.0045, juan_zapato_color),
    "caballo": (caballo, (-0.95, 0.75, -0.4), (1.3, 2.1, 0.4), 0.016, caballo_color),
    "vaqueros": (vaqueros, (-0.3, -1.08, -0.08), (0.3, 0.02, 0.08), 0.008, None),
    "polo": (polo, (-0.42, -0.36, -0.06), (0.42, 0.4, 0.06), 0.008, None),
    "juan_palma": (juan_palma, (-0.06, -0.01, -0.03), (0.06, 0.07, 0.03), 0.0028, None),
}

if __name__ == "__main__":
    M = {}
    for k, (fn, lo, hi, vox, col) in PIEZAS.items():
        M[k] = mallar(fn, lo, hi, vox, col); print(f"  {k}: {M[k]['nt']} triángulos")
    with open(os.path.join(AQUI, "modelos.js"), "w") as f:
        f.write("// Generado por esculpir.py — no editar a mano\nwindow.MODELOS = " + json.dumps(M) + ";\n")
    print("modelos.js:", os.path.getsize(os.path.join(AQUI, "modelos.js")) // 1024, "KB")
