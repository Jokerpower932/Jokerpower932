# Cómo arrancar el pintor (Windows 10, 64 bits)

1. Descomprime el zip en una carpeta (por ejemplo, el Escritorio).
2. Doble clic en **ARRANCAR.bat**.
   - La primera vez te pide **tu usuario de TikTok** (sin @). Se guarda en `usuario.txt` (si te equivocas, borra ese archivo).
   - Si falta Node.js, se abre la web: descarga el botón **LTS**, instálalo y vuelve a hacer doble clic.
   - La primera vez descarga cosas (unos 90 MB, la voz incluida). Tarda unos minutos. Luego ya no.
3. Se abre el navegador con el pintor. **No cierres la ventana negra** mientras estés en directo.
4. **Empieza el directo.** En la ventana negra saldrá: *"¡conectado al directo!"*. Si aún no estás en directo, lo reintenta solo cada 30 segundos.
5. En **TikTok LIVE Studio** añade una fuente de tipo **Navegador / Enlace** con: `http://localhost:3000/?obs` (tamaño 720 x 1280).

## Opcional: que Vicente conteste con IA
- Crea un archivo **clave.txt** en la carpeta con tu clave de Anthropic dentro (solo la clave, una línea).
- Sin ese archivo funciona igual, con respuestas fijas.

## Si el PC va lento
- Se pone solo en **modo ligero** si va a tirones. Para forzarlo usa: `http://localhost:3000/?obs&lite`
