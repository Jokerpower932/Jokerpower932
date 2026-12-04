# CLAUDE.md

## Cómo hablar con el usuario
- Tiene TDAH y dislexia: respuestas muy cortas, un paso por mensaje, sin tecnicismos, máximo 2 preguntas seguidas.
- Empieza cada mensaje con "📌 PARA TI" (o "📋 PARA: <IA>" si es un texto para pegar en otra IA).
- Avisa antes de tareas que gasten muchos tokens. No inventes datos. No leas carpetas enteras.
- Más contexto del proyecto en `NOTAS.md`.

## Guardar el trabajo (IMPORTANTE)
- El 22-11-2026 el contenedor se reinició y se perdió TODO porque GitHub daba 403 y nunca se subió nada.
- Desde el 04-12-2026 GitHub YA FUNCIONA (Claude GitHub App instalada): hacer commit + push después de cada cambio importante (`git push -u origin <rama>`).
- Copia de seguridad: Google Drive, carpeta "Jada Vintage - copias" (id 1QYVTl74vVKGDwYUwlzMU7z5MdY5zsQbd). Límite ~3 MB por envío: subir en trozos pequeños.
- Al acabar cada vídeo: mandar el .mp4 al usuario para que lo descargue.

## Vídeos 3D (skill videos-3d)
- Motor: `.claude/skills/videos-3d/motor/` → `python3 make3d.py ../guiones/<titulo>.json`. Ficha: `python3 make3d.py --ficha`.
- Voces edge-tts: necesita `--proxy`/HTTPS_PROXY y el certificado del proxy añadido a certifi.
- En **cada vídeo nuevo, mejora un poco a la gata y al chico** y apunta qué en `NOTAS.md`.
- La gata es la protagonista. Ojos de rojo liso, sin brillos raros ni cortes.
- ANTES de renderizar un vídeo, enséñale la ficha (`.claude/skills/videos-3d/ficha-personajes.png`) y espera su opinión.
- Nombres: la gata **Jada** (ella) y el chico **Juan**: pelo castaño corto, ojos castaños, gafas, perilla pequeña y bigote.
- Revisa siempre que los modelos 3D no se atraviesen. Sincroniza las animaciones con los picos reales de los sonidos.
- Vídeos de ~1 minuto (nunca más de 2). Tacos de Juan censurados con pitido (`*palabra*`).
- Textos para redes: en TikTok los vídeos NO llevan título (solo descripción); las IMÁGENES sí (título + descripción). TikTok e Instagram SEPARADOS, sin mencionar una red en la otra. Darlos en cajas para copiar.
- No usar fotos de anuncios del usuario hasta que él lo diga.
- Sonidos: solo archivos reales que pasa el usuario (`.claude/skills/videos-3d/sonidos/`). NADA de risas de público ni trombón triste ni efectos infantiles: es contenido para adultos, humor con insultos (Jada putea a Juan en cada vídeo).
- Voces: no modificar tono ni velocidad por emoción; voz original a +25 % de velocidad, fluida y sin pausas largas.
- Expresiones: Jada y Juan con varias caras (feliz, contento, triste, asustado...). Final de cada vídeo: fundido a negro + texto.
- Etiquetas de nombre: JADA roja (letras blancas), JUAN azul clarito. Jada sin mofletes. Música por defecto: jazz tranquilo.
- "Más detalle" = que se vea MEJOR lo que ya hay (formas, luz, acabado), NO añadir cosas nuevas. Prohibido en Jada: pelos de ceja y pelitos en las orejas.
