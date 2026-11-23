---
name: fotos-vinted
description: Prepara las fotos de ropa para Vinted (las endereza, recorta en vertical 3:4, corrige luz y color, crea la portada con un recorte más cerrado, las ordena y escribe un borrador del anuncio con hashtags de Europa). Úsala cuando el usuario diga "procesa mis fotos", "prepara las fotos" o algo parecido.
---

# Fotos listas para Vinted (de Jada Vintage)

1. Comprueba que existe la carpeta `fotos-crudas/` con una subcarpeta por prenda (por ejemplo `fotos-crudas/levis-501-azul/`). Si no existe, créala y explica al usuario dónde meter sus fotos. Termina ahí.
2. Si falta Pillow, instálalo: `pip install pillow` (y `pip install pillow-heif` si hay fotos `.heic`). Di solo qué has instalado.
3. Ejecuta: `python3 .claude/skills/fotos-vinted/procesar.py fotos-crudas fotos-listas`
4. Abre la portada (`01-portada.jpg`) de la primera prenda, mírala y dile al usuario en 1 o 2 líneas cómo ha quedado. Si la prenda sale cortada, recorta a mano esa foto.
5. Abre cada `anuncio.txt` y completa lo que puedas con lo que se ve en las fotos (tipo de prenda, color). Deja los `__` que no se puedan saber (talla, medidas, estado) y recuérdale al usuario que los rellene.

Reglas: habla corto y sencillo. No borres nunca las fotos originales. No inventes la talla, las medidas ni el estado.
