"""Vídeo 3D completo: voces → animación → montaje → autoanálisis.
Uso:  python3 make3d.py ../guiones/<titulo>.json
Ficha de personajes: python3 make3d.py --ficha   → ../ficha-personajes.png"""
import datetime, json, os, shutil, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", "..", ".."))
HECHOS = os.path.join(RAIZ, "videos hechos")


def ficha():
    d = os.path.join(AQUI, "trabajo", "_ficha"); os.makedirs(d, exist_ok=True)
    json.dump({"titulo": "_ficha", "fps": 30, "dur": 2, "decorado": "almacen", "gancho": "", "final": "", "voces": {}, "lineas": [], "boca": {}, "extra": {}},
              open(os.path.join(d, "tl.json"), "w"))
    out = os.path.join(AQUI, "..", "ficha-personajes.png")
    subprocess.run(["node", os.path.join(AQUI, "render3d.cjs"), d, out, "1.0"], check=True, cwd=AQUI)
    print("ficha:", os.path.abspath(out))


def qa(tl):
    fallos = []
    primera = tl["lineas"][0]["ini"] if tl["lineas"] else 9
    gancho = 10 if (tl.get("gancho") and primera <= 0.8) else 6
    if gancho < 10: fallos.append("el gancho tarda en llegar o no hay texto de gancho")
    huecos = [b["ini"] - a["fin"] for a, b in zip(tl["lineas"], tl["lineas"][1:])]
    hmax = max(huecos) if huecos else 0
    ritmo = 10 if hmax <= 1.2 else 7
    if ritmo < 10: fallos.append(f"hay un silencio de {hmax:.1f} s")
    largas = [p[0] for L in tl["lineas"] for p in L["palabras"] if len(p[0]) > 14]
    subt = 10 if not largas else 8
    if largas: fallos.append("palabras muy largas en subtítulos: " + ", ".join(largas[:3]))
    return {"gancho": gancho, "ritmo": ritmo, "subtitulos": subt, "duracion": tl["dur"], "hueco_max": round(hmax, 2), "fallos": fallos,
            "aprobado": not fallos}


def main(ruta):
    sys.path.insert(0, AQUI)
    import voz3d
    print("[1/4] Voces y línea de tiempo"); tl = voz3d.main(ruta)
    d = os.path.join(AQUI, "trabajo", tl["titulo"])
    print("[2/4] Animación 3D")
    tmp = os.path.join(d, "video.mp4")
    subprocess.run(["node", os.path.join(AQUI, "render3d.cjs"), d, tmp], check=True, cwd=AQUI)
    print("[3/4] Autoanálisis: gancho, ritmo y subtítulos")
    r = qa(tl); print(f"  gancho {r['gancho']}/10 · ritmo {r['ritmo']}/10 · subtítulos {r['subtitulos']}/10")
    os.makedirs(HECHOS, exist_ok=True)
    final = os.path.join(HECHOS, f"{datetime.date.today().isoformat()}-{tl['titulo']}.mp4")
    shutil.copy(tmp, final)
    print(f"[4/4] Listo: {final}")
    print(json.dumps(r, ensure_ascii=False))


if __name__ == "__main__":
    ficha() if sys.argv[1] == "--ficha" else main(sys.argv[1])
