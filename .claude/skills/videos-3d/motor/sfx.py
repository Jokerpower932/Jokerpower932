"""Efectos de sonido sintetizados (sin archivos)."""
import numpy as np
SR = 44100
rng = np.random.default_rng(7)


def _t(d): return np.arange(int(d * SR)) / SR
def _env(n, a=0.005, r=0.1):
    e = np.ones(n, np.float32); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / (r * SR)); return e


def pop(_=None):
    t = _t(0.12); f = 900 - 5000 * t
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.002, 0.03)).astype(np.float32) * 0.6


def zas(_=None):
    t = _t(0.35); n = rng.standard_normal(len(t)).astype(np.float32)
    k = np.linspace(0.02, 0.4, len(t)); out = np.zeros_like(n); y = 0
    for i, x in enumerate(n): y += k[i] * (x - y); out[i] = y
    return out * np.sin(np.pi * t / 0.35) * 0.5


def ding(_=None):
    t = _t(0.9)
    s = np.sin(2 * np.pi * 1318 * t) * _env(len(t), 0.002, 0.25) + 0.6 * np.sin(2 * np.pi * 1760 * t) * _env(len(t), 0.002, 0.2) * (t > 0.09)
    return (s * 0.35).astype(np.float32)


def tecla(_=None):
    t = _t(0.04); n = rng.standard_normal(len(t)).astype(np.float32)
    return (n * _env(len(t), 0.0005, 0.006) * 0.35 + np.sin(2 * np.pi * 2400 * t) * _env(len(t), 0.0005, 0.004) * 0.15).astype(np.float32)


def teclear(dur=2.0):
    out = np.zeros(int(dur * SR) + SR // 10, np.float32); t = 0.0
    while t < dur:
        s = tecla(); i = int(t * SR); out[i:i + len(s)] += s * rng.uniform(0.6, 1.0)
        t += rng.uniform(0.06, 0.16) + (0.25 if rng.random() < 0.08 else 0)
    return out


def pitido(dur=0.3):
    t = _t(dur); e = np.ones(len(t)); m = int(0.008 * SR); e[:m] = np.linspace(0, 1, m); e[-m:] = np.linspace(1, 0, m)
    return (np.sin(2 * np.pi * 1000 * t) * e * 0.5).astype(np.float32)


def tada(_=None):
    out = np.zeros(int(1.2 * SR), np.float32)
    for k, (f, t0) in enumerate([(523, 0), (659, 0.1), (784, 0.2), (1047, 0.32)]):
        t = _t(0.9 - t0); s = sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3)) * _env(len(t), 0.003, 0.35)
        i = int(t0 * SR); out[i:i + len(s)] += s.astype(np.float32) * 0.22
    return out


def boing(_=None):
    t = _t(0.45); f = 220 + 140 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.003, 0.18) * 0.5).astype(np.float32)


def risas(_=None):
    out = np.zeros(int(1.0 * SR), np.float32)
    for k in range(6):
        t = _t(0.11); f = 600 + 40 * k
        s = np.sin(2 * np.pi * f * t) * _env(len(t), 0.005, 0.05)
        i = int(k * 0.14 * SR); out[i:i + len(s)] += s.astype(np.float32) * 0.15
    return out


SFX = {"pop": pop, "zas": zas, "ding": ding, "tecla": tecla, "teclear": teclear, "pitido": pitido, "tada": tada,
       "boing": boing, "risas": risas}
