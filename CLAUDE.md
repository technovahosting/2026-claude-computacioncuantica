# Aprender computación cuántica — guía para Claude

Material en español para aprender computación cuántica desde cero. **El repositorio es público**:
no escribir aquí datos personales, y hacer los commits con la identidad anónima de GitHub que ya
está configurada en este repo (no cambiarla).

- Sitio: https://technovahosting.github.io/2026-claude-computacioncuantica/ (GitHub Pages, rama `main`, raíz).
- Responder y escribir el contenido en español, con frases cortas y sin dar nada por sabido.

## Cómo está hecho

`index.html` es **un solo archivo generado** (funciona sin internet y en GitHub Pages). No se edita
a mano: se cambia la fuente y se vuelve a generar.

| Fuente | Qué es |
|---|---|
| `README.md`, `01-…md` a `04-…md`, `progreso.md` | Páginas de texto (Markdown) |
| `capitulos/cap1.html` … `cap7.html` | Siete capítulos de unos 5 min de narración (fragmentos HTML con simuladores). Cada uno termina en un `.examen` de tres `.pregunta`s |
| `capitulos.js` | Exámenes de los capítulos (mismo archivo en todos los cursos): al acertar todas se guarda el capítulo como aprobado y se abre el siguiente (`REQUISITOS`). Al fallar, botones de repaso: llevan al título de `data-repaso` o vuelven a narrar el capítulo. Botones «Escuchar el capítulo» y «Música de fondo» arriba de cada capítulo |
| `estilos.html` | Estilos de los simuladores, preguntas y capítulos (va una vez al principio de `index.html`) |
| `laboratorio.js` | Simulador (funciones puras, probables con Node) y recorridos guiados |
| `practica1.html`, `practica2.html` | Prácticas 1 y 2: páginas con el banco de retos de cada tema |
| `practica.js` | Retos de las prácticas (`MODULOS`: objetivo, puertas permitidas, máximo, solución; probables con Node). Usa el simulador (`window.labCuantico`). Lo resuelto se guarda en el navegador. `REQUISITOS` en `generar_html.py` dice qué página queda cerrada hasta aprobar qué capítulo o práctica (las prácticas tienen botón «Abrir sin practicar»; los capítulos no). `ALIAS` redirige las direcciones viejas `#tema1` y `#laboratorio` |
| `juegos.html`, `juegos.js` | Página «Juegos cuánticos» (sin candado), basada en el libro «Qubits para curiosos»: la puerta perdida, predice el histograma, la caja negra (Deutsch) y la sopa de letras. Datos y simulador puros, probables con Node (`soluciones`, `estado2`, `deutsch`, `palabraEn`). Lo que cambia al jugar va en `div`/`button`/`span` para no romper la narración grabada. Avance en localStorage `cc-juegos` |
| `musica.js` | Música opcional, con lista para elegir (se recuerda): pistas libres de `musica/`, música compuesta por la página (un `<audio>` en bucle) o un video de YouTube incrustado. Las dos primeras siguen con la pantalla bloqueada |
| `musica/` | Pistas mp3 con licencia libre (CC BY 4.0) y `CREDITOS.md`. Solo música con licencia libre: no subir audio descargado de YouTube |
| `estudio.js` | Temporizador de estudio (botón «Estudiar»): bloques de 10, 20 o 25 min con meta, descanso de 5 min, consejos y cuenta de bloques del día. Se guarda en el navegador |
| `voz.js` | Voz del navegador (`window.narrador`); lista para elegir voz, que se recuerda |
| `narracion.js` | Narración guiada: atrás, pausa, adelante. Reproduce el audio grabado de la página si existe y su texto no cambió; si no, usa la voz del navegador |
| `generar_audio.py`, `audio/` | Graba la narración (edge-tts, voz `es-MX-DaliaNeural`): un mp3 por página y `audio/indice.json` con los tiempos |
| `generar_html.py` | Plantilla, estilos, menú; une todo en `index.html` |
| `generar_graficos.py` | Gráficos SVG de `graficos/` |
| `ejercicios/` | Ejercicios en Python con numpy (`qc.py` es la mini biblioteca) |

```
pip install -r requirements.txt
python generar_html.py        # después de cualquier cambio
python generar_graficos.py    # solo si cambian los gráficos (si no, deja los SVG como modificados)
python generar_audio.py       # si cambió algún texto o recorrido: vuelve a grabar y regenera index.html
```

## Reglas

- Después de cambiar algo: `python generar_html.py` y subir también `index.html`.
- Si cambió un texto narrado (párrafos, tablas, pasos de un recorrido): `python generar_audio.py` y subir `audio/`.
  Solo pide al servicio los párrafos nuevos (caché en `.cache-voz/`, que no se sube). Sin regrabar, esa página
  cae sola a la voz del navegador. En la grabación los resultados al azar no se dicen (`sinAzar` en `narracion.js`).
- Añadir una página: agregarla a `PAGINAS` en `generar_html.py`.
- Un capítulo debe durar unos 5 minutos narrado (entre 4,5 y 5,5; la duración real está en `d` de `audio/indice.json`). Si pasa de 6, partirlo en dos y actualizar `REQUISITOS`, los «Capítulo N de 7» y `conBits` en `narracion.js`.
- Añadir o cambiar un reto: editar `MODULOS` en `practica.js` y comprobar con Node que su `solucion` llega al objetivo con el mínimo de puertas (`max`).
- Los botones del menú llevan icono (`<symbol id="i-…">` en la plantilla) y se cambian con `window.rotular(boton, icono, texto)`.
- No nombrar una variable global igual que un `id` de la página (ya falló con `window.voz`).
- El diseño debe verse bien en celular (menú arriba, narración fija abajo) y en modo claro y oscuro.
- Probar antes de publicar: Chrome sin ventana (`--headless=new --dump-dom`) con un guion de prueba
  sobre una copia de `index.html`; a ancho de teléfono, dentro de un `iframe` de 360–390 px.
- Límites conocidos: la voz del navegador se corta con la pantalla bloqueada (por eso existe la
  grabación; sin ella, la narración se pausa sola y continúa al volver). Cómo suena el audio no se
  puede comprobar en las pruebas automáticas; para probar saltos hace falta un servidor con `Range`.

## Perfil del estudiante (`perfil.js`)

`perfil.js` es el mismo archivo en todos los cursos (cuántica, Docker, Agentes, Laravel, Next.js, Rust e inglés).
La primera vez pregunta nombre, correo y trato (masculino, femenino o neutro) y lo guarda **solo en el
navegador** (`localStorage` "cursos-perfil", compartido por todos los cursos del sitio); no se envía a ningún lado.
`capitulos.js` lo usa para hablar al estudiante por su nombre ("¡Capítulo aprobado, David!") y para el botón
"Mi progreso" (resumen para copiar o enviar al correo o por WhatsApp). La narración grabada no dice el nombre:
es la misma para todos. Si se cambia `perfil.js`, copiarlo igual a todos los cursos.
