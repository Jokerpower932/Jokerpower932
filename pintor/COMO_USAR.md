# Cómo arrancar el pintor en tu PC

1. Instala **Node.js** (nodejs.org, botón grande "LTS").
2. Abre una terminal en esta carpeta `pintor` y escribe: `npm install`
3. (Opcional, para que Vicente responda con IA) pon tu clave de Anthropic:
   - Windows: `set ANTHROPIC_API_KEY=tu-clave`
   - Mac/Linux: `export ANTHROPIC_API_KEY=tu-clave`
4. Arranca: `npm start`
   - La primera vez descarga la voz de Vicente (~85 MB, tarda un poco). Luego ya no.
5. Abre en el navegador: http://localhost:3000
6. En TikTok LIVE Studio / OBS añade una fuente "Navegador" con: http://localhost:3000/?obs  (tamaño 720 x 1280)

## Ajustes (opcionales)
- Modelo más barato: `PINTOR_MODEL=claude-haiku-5-5`
- Tope de respuestas por sesión: `PINTOR_MAX_RESPUESTAS=500`
- Meta de likes: añade `&goal=2000` a la dirección

## Sonido en el directo
- En OBS / LIVE Studio, marca en la fuente Navegador: "Controlar audio mediante OBS" para que se oigan la voz y los sonidos.
