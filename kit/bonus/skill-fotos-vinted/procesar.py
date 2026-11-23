"""Jada Vintage · Fotos listas para Vinted.
Lee fotos-crudas/<prenda>/*.jpg|png|heic y deja en fotos-listas/<prenda>/:
  01-portada.jpg (recorte más cerrado de la primera foto), 02.jpg, 03.jpg... (enderezadas, recortadas 3:4, con luz y color corregidos)
  anuncio.txt (borrador de título, descripción y hashtags para rellenar)
Uso: python3 procesar.py [carpeta_entrada] [carpeta_salida]
Necesita: pip install pillow  (y pillow-heif si tus fotos son .heic de iPhone)"""
import os, sys
from PIL import Image, ImageOps, ImageEnhance, ImageStat, ImageFilter

EXT = (".jpg", ".jpeg", ".png", ".webp", ".heic")
ALTO, MAX_BYTES = 1600, 2_000_000

def abrir(ruta):
    if ruta.lower().endswith(".heic"):
        try:
            import pillow_heif; pillow_heif.register_heif_opener()
        except ImportError:
            print(f"  ! {os.path.basename(ruta)}: para fotos .heic instala pillow-heif (pip install pillow-heif)"); return None
    return ImageOps.exif_transpose(Image.open(ruta)).convert("RGB")   # endereza según el móvil

def caja_prenda(im):
    """Busca dónde está la prenda: lo que se diferencia del color del borde (el fondo)."""
    pq = im.copy(); pq.thumbnail((400, 400)); w, h = pq.size
    borde = [pq.getpixel((x, y)) for x in range(0, w, 8) for y in (0, h - 1)] + [pq.getpixel((x, y)) for y in range(0, h, 8) for x in (0, w - 1)]
    fondo = tuple(sorted(c[k] for c in borde)[len(borde) // 2] for k in range(3))
    mask = Image.new("L", pq.size)
    mask.putdata([255 if sum(abs(a - b) for a, b in zip(p, fondo)) > 60 else 0 for p in (pq.get_flattened_data() if hasattr(pq, "get_flattened_data") else pq.getdata())])
    mask = mask.filter(ImageFilter.MedianFilter(5)); b = mask.getbbox()
    if not b: return None, fondo
    s = im.width / w
    return tuple(int(v * s) for v in b), fondo

def recorte_34(im, caja):
    """Recorte vertical 3:4 centrado en la prenda, con un poco de aire alrededor."""
    W, H = im.size
    if caja: cx, cy = (caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2; lado = max((caja[2] - caja[0]) * 1.25, (caja[3] - caja[1]) * 1.25 * 0.75)
    else: cx, cy, lado = W / 2, H / 2, W
    cw = min(W, max(lado, W * 0.5)); ch = cw * 4 / 3
    if ch > H: ch = H; cw = ch * 3 / 4
    x0 = min(max(0, cx - cw / 2), W - cw); y0 = min(max(0, cy - ch / 2), H - ch)
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch)))

def luz_y_color(im):
    r, g, b = ImageStat.Stat(im).mean; gris = (r + g + b) / 3   # blancos de verdad (quita el tono amarillo/azul)
    canales = [c.point(lambda v, f=gris / max(1, m): min(255, int(v * f))) for c, m in zip(im.split(), (r, g, b))]
    im = Image.merge("RGB", canales)
    brillo = ImageStat.Stat(im.convert("L")).mean[0]
    if brillo < 135: im = ImageEnhance.Brightness(im).enhance(min(1.45, 140 / max(1, brillo)))   # foto oscura: más luz
    im = ImageEnhance.Contrast(im).enhance(1.08); return ImageEnhance.Sharpness(im).enhance(1.15)

def portada(im, caja):
    """Portada: la misma foto, recortada más cerca de la prenda (la primera foto es la que decide si entran al anuncio)."""
    if not caja: return recorte_34(im, None)
    x0, y0, x1, y1 = caja; mx, my = (x1 - x0) * 0.06, (y1 - y0) * 0.06
    return recorte_34(im, (x0 + mx, y0 + my, x1 - mx, y1 - my))

def guardar(im, ruta):
    im = im.resize((int(ALTO * im.width / im.height), ALTO), Image.LANCZOS)
    for q in (90, 84, 78, 70, 62):
        im.save(ruta, "JPEG", quality=q, optimize=True)
        if os.path.getsize(ruta) <= MAX_BYTES: return

def anuncio(nombre_prenda, n_fotos):
    partes = nombre_prenda.replace("_", "-").split("-")
    titulo = " ".join(p.capitalize() for p in partes) + " vintage · talla __"
    return f"""TÍTULO (marca + tipo de prenda + época + talla):
{titulo}

DESCRIPCIÓN:
{titulo.split(' · ')[0]}. Estado: __ (sin manchas ni roturas / pequeño detalle en __).
Medidas en plano: axila a axila __ cm · largo __ cm.
Composición: __ (mira la etiqueta).
Envío rápido y bien empaquetado.

HASHTAGS (varios países de Europa):
#vintage #vintageclothing #ropavintage #vetementsvintage #vintagekleidung #abbigliamentovintage #vintagekleding #roupavintage #y2k #90s #streetwear #secondhand #segundamano #{partes[0]} #{partes[0]}vintage

FOTOS PREPARADAS: {n_fotos} (la 01 es la portada)
"""

def main():
    entrada = sys.argv[1] if len(sys.argv) > 1 else "fotos-crudas"; salida = sys.argv[2] if len(sys.argv) > 2 else "fotos-listas"
    if not os.path.isdir(entrada): print(f"No encuentro la carpeta «{entrada}». Crea {entrada}/<prenda>/ con tus fotos."); return
    for prenda in sorted(os.listdir(entrada)):
        dp = os.path.join(entrada, prenda)
        if not os.path.isdir(dp): continue
        fotos = sorted(f for f in os.listdir(dp) if f.lower().endswith(EXT))
        if not fotos: continue
        ds = os.path.join(salida, prenda); os.makedirs(ds, exist_ok=True); n = 0
        for k, f in enumerate(fotos):
            im = abrir(os.path.join(dp, f))
            if im is None: continue
            caja, _ = caja_prenda(im)
            if k == 0: guardar(luz_y_color(portada(im, caja)), os.path.join(ds, "01-portada.jpg"))
            guardar(luz_y_color(recorte_34(im, caja)), os.path.join(ds, f"{k + 2:02d}.jpg")); n += 1
        open(os.path.join(ds, "anuncio.txt"), "w", encoding="utf-8").write(anuncio(prenda, n + 1))
        print(f"✓ {prenda}: {n + 1} fotos listas en {ds}")

if __name__ == "__main__":
    main()
