# Picadero - datos del negocio (entrevista 29-11-2026)
- 8 habitaciones: 6 normales, 1 básica, 1 premium
- Alquiler de 1 a 5 h máximo
- Normal: 25€ 1h, 30€ 2h, +10€/h extra
- Básica: 20€ 1h, 25€ 2h, +10€/h extra
- Premium: 30€ 1h, +10€/h extra (¿2h = 40€? PENDIENTE CONFIRMAR)
- Clientes: llegan sin avisar o reservan con pago adelantado (Bizum, transferencia, link Revolut)
- Pago en local: efectivo o tarjeta (ticket si tarjeta)
- 2-3 empleados por turno: recepción + limpieza + lavandería + agenda
- Ahora usan Excel compartido; miran hora entrada/salida ahí
- Fin de tiempo: avisan 1 min antes, si no salen se abre la puerta
- Limpieza al salir el cliente, estimado 15 min
- Solo venden preservativos
- Dispositivos: móviles de cada empleado
- PROBLEMA PRINCIPAL: habitaciones muy sucias -> limpieza pasa de 15 min
- Quiere APLICACIÓN (no web). Propuesta: app instalable (PWA) con icono en el móvil

## Del documento de ChatGPT (2-12-2026) - copia en notas/requisitos_chatgpt.txt
- Móviles: todos Android. Hoy usan Google Sheets (no Excel)
- Premium 2h = 40€. Tabla completa de precios en el txt
- Prioridad 1: hoja BONOS (~927 clientes). Cada 10 visitas, 1 gratis
- Quiere pantalla tipo cuadrícula como Sheets, NO tarjetas grandes
- Caja por turno, roles (empleado/propietaria), copias de seguridad
- MIEDO: privacidad de nombres y teléfonos. Pasarme SOLO copia anonimizada

## Aclaración fotos/incidencias (4-12-2026)
- Fotos/vídeos = pruebas de la habitación (colillas, suciedad, quemaduras), NO de personas
- Se usan para avisar al cliente y, si repite, prohibirle la entrada
- Al meter el teléfono en recepción -> la app debe avisar si tiene incidencias/prohibición
- Clientes a veces dan nombre/teléfono falso o no lo dan
- Solo importar los ~927 de BONOS (no los 13.000 de la agenda, mezclados con personales)
- Al principio usar app + Google Sheets en paralelo

## Buscador de teléfonos mal apuntados (4-12-2026)
- Errores típicos: último dígito cambiado, dos dígitos girados (65625/65652), 10 dígitos en vez de 9
- A veces el cliente lo cambia a propósito
- App: buscar parecidos SOLO entre clientes verificados + filtrar por nombre (Antonio 1, 2, 3...)
- La app SUGIERE, el empleado decide. Nunca juntar fichas solo
## Vídeos de la habitación
- Vídeo de la habitación limpia antes de cada entrada (prueba contra robos y quejas de toallas)
- Vídeo si la dejan fatal -> se manda al cliente sin sonido
- Pega: los vídeos ocupan mucho -> borrar los viejos tras X días

## Más (4-12-2026)
- App SOLO interna (dueña + empleadas). Nada para clientes, sin reservas online
- Etiquetas de cliente: prohibido para siempre / rehabilitado / remolón (sale tarde siempre)
- Prioridad absoluta: que se parezca a Google Sheets y sea MUY fácil (hay empleadas mayores, p.ej. una se agobia con 2-3 clientes a la vez)
- Tiene la hoja BONOS preparada. Siguiente paso: pasármela ANONIMIZADA

## Hoja actual (explicada en directo 4-12-2026)
- Hojas: MAÑANA y TARDE (iguales), BONOS
- Columnas: nº reserva, habitación, entrada, salida, nombre (como en su agenda), teléfono, Bizum (importe ya pagado -> no cobrar otra vez), efectivo, tarjeta, observaciones. Quiere añadir más campos (pendiente)
- Colores: AZUL = ocupada | AZUL FOSFORITO = la próxima en salir | BLANCO = ya se fueron | ROJO = reservada y pagada, aún no ha llegado | ROSA en el nombre = no quiere la promo (el doc decía sepia)
- Fila AMARILLA = estado de las 8 habitaciones (B,1-7); emoji VERDE = libre
- Colores los pone la dueña/empleadas a mano
- BONOS: nombre, teléfono, y por visita fecha+horas+importe hasta 10; la 9ª se colorea
- Cada día BORRA la hoja y guarda los datos en otro sitio (PENDIENTE: dónde y cómo)
- BONOS: LILA = 9 visitas | VERDE = 10 visitas, regalo pendiente (no paga). Hay clientes en 2ª-3ª vuelta
- Política: si parece menor, se pide documento FÍSICO con foto. Sin él, no entra. (No guardar nº de DNI en la app)

## Cierre del día (4-12-2026)
- Hoy a mano: agenda del día (mañana+tarde) -> archivo del MES (ej. "Diciembre 26", detalle por cliente y totales) -> archivo ANUAL "2026 mensual" (importe y nº reservas por día, medias, comparativa con el año anterior)
- Todo en Google Drive. Datos desde 2024 (antes, agenda de papel)
- App: hacerlo SOLO y que lo vea SOLO la dueña (administradora)
- Vídeos de limpieza: 1 semana. Vídeos de incidencias: se mandan al cliente por WhatsApp
- A los clientes se les dice que el teléfono es "registro del día y se borra" -> CONTRADICCIÓN con guardarlo (bonos/incidencias). Avisado.
- Campos nuevos: ninguno de momento
- Nada de WhatsApp/SMS masivos a clientes (discreción)

## Fichas de cliente (4-12-2026)
- Cada cliente = 1 NÚMERO DE CLIENTE con VARIOS teléfonos (ej. "Luis Preguntón" lleva 6 tarjetas prepago)
- Al meter el teléfono -> la app rellena el nombre sola
- Clientes conocidos NO dan teléfono (se molestan): la chica pone el nombre/apodo y la app busca la ficha
- Su sistema en la agenda: "HB Nombre fecha-alta" (HB = habitaciones), "EST" o apodos (ej. "Ángel Madrugador") para los antiguos. Guardar como alias + fecha de alta
- Fotos/vídeos de incidencias: dentro de la app, en la ficha del cliente (hoy se pierden algunos)
- Estadísticas solo para la dueña: clientes que más vienen y más gastan
- Frase de privacidad que propone: "guardamos tu teléfono para tu bono y se borra al completar la promoción" -> choca con guardar incidencias/prohibidos/estadísticas. Avisado.

## Archivo CLIENTES.xlsx recibido (anonimizado, copia en scratchpad, NO subir al repo)
- Hojas: BONOS PRUEBA (~990 filas, 2005 visitas) y BONOS CANCELADOS PRUEBA
- Columnas: NOMBRE, NUM TEL, 10x(FECHA, HORAS, IMPORTE), TOTAL HR, TOTAL IMP, MEDIA HR (=total/10), MEDIA IMP (=total/10), RESERVA GRATUITA (FECHA, HORAS, IMPORTE). CANCELADOS tiene además PAGO EXTRA (preguntar qué es)
- Regalo = media de importe de las 10 visitas (TOTAL IMP/10)
- Colores: lila D9D2E9 = 9 visitas | verde B6D7A8 = 10 visitas | amarillo FFE599 = descartar
- Errores encontrados: 26 fechas escritas como texto sin año ("10-11"), 3 casillas de HORAS con una fecha, 1 vacía

## DECISIÓN almacén (4-12-2026)
- Datos en SU Google Drive / Google Sheets (cuenta de la dueña). App hecha con Google Apps Script
- 3-4 empleadas por turno, más en total
- Vídeos: borrar a los 7 días. Si falta espacio, Google One ~2€/mes 100GB: le parece bien
- Copia mensual a disco duro externo: le parece bien
- Empleadas: solo acceso a la app, NO a las hojas
- 12 usuarias en total (fijas + suplentes + dueña), TODAS con Gmail -> entran con su cuenta de Google
- Transición: primero la dueña sola con la app; empleadas siguen con la hoja; luego se pasa a todas
- PAGO EXTRA = lo que paga de más si con el regalo quiere más horas (ej. regalo 1h, se queda 2h, paga 5€)
- Fechas sin año: deducir el año por las visitas de al lado

## Hoja diaria y mensual (estructura, SIN datos personales)
- AVISO: el 2º CLIENTES.xlsx traía la LISTA NEGRA REAL (~65 nombres+teléfonos). Copias borradas del contenedor. NO guardar nada de eso.
- Diaria: Nº RES, HAB, ENT, SAL, NOMBRE, TELÉFONO, PAGO (PA/BIZUM/BONO), EFECTIVO, TARJETA, BIZUM, RECIBO, REVOL/BBVA, VARIOS, OBSERVACIONES, IMPORTE (=suma), ACUM, COMENTARIO. Totales al final.
- HAB puede llevar "4*" (preferencia) o "B"
- La lista negra hoy vive en la misma hoja: nombre con etiquetas tipo "NUNCA!! FUMA / CERDOS / REMOLONES / BORRACHO" + fecha alta
- Precios en la hoja: tríos 35€ 1h (+10€/h), tríos premium 45€ 1h (+10€/h)
- Mensual: por día -> total €, nº reservas, semana, acumulado, medias, previsión fin de mes, €/reserva, evolución %, comparación con mismo día del año anterior (FAC 24/RES 24, diferencias acumuladas)
- PA = 'Paga Aquí': clientes VIP/de confianza que reservan SIN pagar antes. En la app: marca VIP en la ficha
- VARIOS = preservativos (solo venden eso). En la hoja la columna IMPORTE (=SUMA H:L) NO incluye VARIOS. Preguntado: ¿unidades o euros? ¿precio?
- Preservativo = 1€/unidad. VARIOS "1" = 1 unidad = 1€. Va en caja APARTE, no en el importe de la habitación
- NO quiere vender más productos (ni máquina expendedora). Quiere lo mínimo
- El negocio puede cerrarse/trasladarse algún día -> app SENCILLA y barata, sin florituras
- Si el preservativo se paga con TARJETA: se suma a la columna tarjeta y se apunta en VARIOS sin sumar. En efectivo: caja aparte. App: registrar preservativos con su forma de pago y separar solo

## Estado (4-12-2026)
- HECHO fase 1 (carpeta app/): clientes, bonos, buscador de teléfonos parecidos, prohibidos/VIP/etiquetas, importar BONOS, 900 de prueba, usuarias con PIN. 23 pruebas OK
- Acceso: PIN por usuaria (con Gmail personal Google no dice quién entra si la app es de la dueña)
- Quiere estilo "formulario tipo Access" (teléfono primero -> nombre solo) que vuelque a hoja con sus colores
- SIGUIENTE: fase 2 = agenda del día (reservas, 8 habitaciones, colores, cuenta atrás, limpieza 15 min, caja por turno)
- DECIDIDO: mismo PIN para todas las empleadas + eligen su nombre/iniciales al entrar. Dueña con PIN propio secreto. Si una se va: desactivarla y cambiar PIN común (HECHO)
- Limpieza: a veces pasa de 15 min por OLOR (ventilar), no solo suciedad. La dueña ya se entera de quién la deja mal
- FUTURO: botón "Añadir incidencia" -> abre la cámara -> foto/vídeo guardado en la ficha (tipo Wallapop). Pega: vídeos largos pesan mucho
- Incidencias: TEXTO OBLIGATORIO, foto/vídeo OPCIONAL

## Opiniones de la dueña sobre la demo (4-12-2026) - APLICADO
- Bonos: quiere ver las FECHAS de cada visita (como la hoja) -> tabla Bonos con columnas 1-10
- Habitación por código: E (cualquier estándar), D (diván 1,2,4,5), C (columpio 3,6), B, 7, o número
- "¿Cuenta para el bono?" Sí / No / Usa el regalo. Fecha = hoy automática
- Etiquetas con mayúscula; "Otro" pide escribir qué
- Botón 🎤 para dictar motivo/notas (Maribel todo por voz). Si el móvil no deja: micro del teclado
- Pantalla Revisar era confusa -> reescrita. Ajustes: pulir más adelante
- Dueña quiere ver TODAS las fechas de visita de un cliente y "cuándo vino la última vez" (solo ella). HECHO en ficha. Cuando exista la agenda, cada reserva se suma sola al historial
- Sus archivos diarios antiguos (desde 2024) podrían importarse al historial más adelante (pega: teléfonos mal apuntados)
- PARA FASE 2 (agenda): E/D/C = reserva futura sin habitación asignada; al llegar se pone el número (ej. D1, C3, C6). "4*" = el cliente quiere ESA habitación sí o sí
- Diseño: morado oscuro elegante, tarjetas, barra de pestañas abajo (como app). Pendiente: emparejar a mano visitas antiguas sin cliente
- Imágenes de ChatGPT metidas en la app (iconos, banner, fondos). Index ~160 KB
- Pedido: poder apuntar RESERVAS FUTURAS (mañana, dentro de una semana) -> fase 2 agenda. Demo interactiva: node app/pruebas/hacer_demo.js salida.html
- REHECHO (4-12): pestaña ENTRADA tipo Access para móvil (teléfono -> nombre solo -> botones grandes habitación/horas/bono -> guardar). Pestaña INCIDENCIAS aparte (texto obligatorio, etiquetas, foto opcional reducida, solo dueña ve fotos y cambia estado). Bonos: solo "lleva X/10", sin fechas. Nº de cliente 0001...
- Habitación: E/D/C + número opcional al llegar (D1, D2, D4, D5 / C3, C6 / E1-E6). HECHO
- Login: LOLA = 👑 Administradora (rol interno 'dueña'), sale la primera, PIN privado. Trabajadores: PIN común. Añadir trabajador en ⚙️ Ajustes.
- Entrada: botón 🎁 Regalo solo aparece si al cliente le toca gratis (con texto 'vale X €'). Pago extra solo con regalo. Lola pidió demo con teléfonos reales: NO aquí (privacidad); se ve cuando ella importe en su app.
- GRATIS (regalo): importe 0, extra auto = max(0, tarifa - valorRegalo), editable. No cuenta para bono.
- DECIDIDO: SIN fecha en el nombre (revertido). Búsqueda principal = teléfono + Nº cliente. Nº autom. (importa 927 → nuevo 928). Parecidos: '¿Puede ser alguno?' + botón 'No es ninguno: NUEVO' que dice qué nº tendrá. Nº cliente editable en Entrada para buscar.
- FASE 2 (hecha 1ª versión): pestaña 🛏️ Mapa (primera al entrar). Colores: AMARILLO libre · AZUL ocupada · AZUL FOSFORITO sale en <15 min · ROJO reservada hoy · VERDE FOSFORITO limpiando (15 min, botones "Ya está limpia" / "+10 min"). Tocar = entró/sale/quedan + "Ha salido". Reservas: "Ha llegado"/"No viene"; sin número → elegir hab con ⭐. Lista Hoy + Próximas reservas.
- Entrada: "▶ Entra YA" / "📅 Reserva (día+hora)". Entra YA pone sola la hab recomendada (orden termos, configurable ORDEN_HAB). Reservas no cuentan para bono hasta que llegan. "Hoy" = de 6:00 a 6:00.
- PENDIENTE preguntar: regla de los TERMOS (qué orden / qué habs comparten termo). Lola dijo "si quiero una estándar es la 4".
- HORARIO entradas/reservas: L-V 9:00–21:40 · sáb, dom y festivos 10:00–21:10 (fueraDeHorario). Festivos editables en Ajustes (por defecto nacionales + Viernes Santo 26/27; faltan los autonómicos/locales). 'Ha llegado' no se bloquea por horario.
- 24/12 y 31/12: entradas 9:00–15:00. Jueves y Viernes Santo: CERRADO (Pascua calculada sola cada año).
- DISEÑO 2026: tema oscuro morado+oro, intro animada con logo (1,5 s, tocar para saltar), brillo en logo, chispas, onda al tocar, luz dorada en barra, View Transitions entre pantallas, esqueletos al cargar, mapa cambia de color suave, 'Ha salido'/'Ya limpia' al instante (optimista). Respeta 'reducir movimiento'.
- RENDIMIENTO: búsqueda de clientes EN EL MÓVIL (lista api_listaClientes, se refresca cada 2 min y tras guardar; al elegir cliente se confirma con Google por detrás). Entrada = 1 llamada (api_nuevaEntrada devuelve mapa). Sin backdrop-filter, sin fondo fixed, animaciones solo transform/opacity. Sin teclado automático en Entrada ni Incidencias. Intro solo 1ª vez por sesión.
- RESPUESTAS LOLA (6/12): orden termos 2,5,3,6,4,1 (luego 7, B). CIERRE (dejar la hab como máx.): L-V 22:30 · finde/festivos 22:00 · 24 y 31 dic 15:00 (última entrada puesta 14:00). 25/12 y 1/1 CERRADO. Festivos locales cambian cada año → los pone ella en Ajustes. Reserva PAGADA que no viene CUENTA para bono (estado 'novino'). Al abrir: PIN → Mapa (ok).
- Aviso 5 min antes de salir: banda azul que parpadea + pitido + vibración, en cualquier pantalla (solo con la app abierta).
- PENDIENTE: contradicción última entrada 21:40 (finde 21:10) vs cierre 22:30 (22:00) con mínimo 1 h. Quieren AGENDA real con Google Calendar (y notificaciones de verdad por Calendar) + CAJA.
- MARGEN 10 min tras el cierre (pagan 1 h, se quedan 50 min). En el mapa la salida se corta a la hora de cierre. LEGAL: Lola decide guardar los teléfonos, NO volver a mencionarlo.
- Hab con reserva más tarde: AMARILLA 'libre hasta (reserva-15)'; ROJA solo desde 15 min antes de la reserva. Horas de entrada/reserva redondeadas de 5 en 5.
- 'Hoy' del Mapa: al final, filas AMARILLAS con las habitaciones LIBRES (orden termos, ⭐ la recomendada, 'hasta HH:MM' si hay reserva).
- Hoy: las que se limpian salen en verde como LIBRE con la hora a la que estarán listas.
- Hoy en orden: 1º ocupadas/pasadas por hora, 2º libres (orden termos), 3º reservas al final por hora.
- Entrada (Entra YA): salen los mismos cuadros del Mapa (color + hora); tocar cuadro = elegir hab. Los botones 1-6 se ocultan en Entra YA; en Reserva siguen.
- UNIDO: ya no hay pestaña Entrada. El formulario está dentro de Mapa (mapa arriba, formulario, Hoy, Próximas). Tocar cuadro libre/limpiando con 'Entra YA' = elegir hab + ver detalle.
- Cuadros del mapa en el MISMO orden que Hoy: ocupadas (hora) · libres/limpiando (termos) · reservadas (hora). TERMOS (confirmado Lola): 2-3-4, 5-6 y 1-B; la 7 sola: si una se limpia y su pareja está libre, se cambian el sitio (2 limpiando → 3 primero y recomendada). Detalle de libre: botones 'Entra YA en la N' y 'Reservar la N'; fila libre de Hoy abre ese detalle.
- La B SIEMPRE la última opción (no sube por limpieza ni aunque en Ajustes la pongan delante).
- (QUITADA la tabla aparte de orden.) Lista HOY: la dueña arrastra filas con ☰; se guarda ORDEN_HOY SIEMPRE (no caduca; botón "↺ Volver al orden automático"), lo ven todas; los cuadros siguen ese orden. Filas nuevas salen en su sitio automático. No cambia la ⭐ recomendada.
- Captura de la hoja actual (09/12, sin datos personales): columnas Nº RES · HAB · ENTRADA · SALIDA · NOMBRE · TELÉFONO · PAGO (BIZUM / PE / PA / P.A) · EFE...
  · HAB raras: "N/V" (no vino), "1*", "3?", "5* 6*" (2 habs 1 cliente), filas solo hab+hora sin nombre (¿libre a esa hora?), "🌲 hasta 20:45".
  · Tarifas en la hoja: TRÍOS estándar 35€/1h, TRÍOS premium 45€/1h; más de 3: +10€/pers estándar, +15€/pers premium → la app NO lo tiene.
  · Pago: BIZUM/efectivo/PE/PA → la app NO guarda forma de pago.
  · Nombres con "#", nombre en rojo, celda rosa → preguntar qué significan. Nota de cliente vetado al pie.
