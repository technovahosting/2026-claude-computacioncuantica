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
| `tema1.html`, `laboratorio.html` | Tema 1 y Tema 2 (fragmentos HTML con simuladores) |
| `laboratorio.js` | Simulador (funciones puras, probables con Node) y recorridos guiados |
| `musica.js` | Música: se compone una vez y la reproduce un `<audio>` en bucle (sigue con la pantalla bloqueada) |
| `voz.js` | Voz del navegador (`window.narrador`); lista para elegir voz, que se recuerda |
| `narracion.js` | Narración guiada: atrás, pausa, adelante; mantiene la pantalla encendida mientras narra |
| `generar_html.py` | Plantilla, estilos, menú; une todo en `index.html` |
| `generar_graficos.py` | Gráficos SVG de `graficos/` |
| `ejercicios/` | Ejercicios en Python con numpy (`qc.py` es la mini biblioteca) |

```
pip install -r requirements.txt
python generar_html.py        # después de cualquier cambio
python generar_graficos.py    # solo si cambian los gráficos (si no, deja los SVG como modificados)
```

## Reglas

- Después de cambiar algo: `python generar_html.py` y subir también `index.html`.
- Añadir una página: agregarla a `PAGINAS` en `generar_html.py`.
- Los botones del menú llevan icono (`<symbol id="i-…">` en la plantilla) y se cambian con `window.rotular(boton, icono, texto)`.
- No nombrar una variable global igual que un `id` de la página (ya falló con `window.voz`).
- El diseño debe verse bien en celular (menú arriba, narración fija abajo) y en modo claro y oscuro.
- Probar antes de publicar: Chrome sin ventana (`--headless=new --dump-dom`) con un guion de prueba
  sobre una copia de `index.html`; a ancho de teléfono, dentro de un `iframe` de 360–390 px.
- Límites conocidos: la voz del navegador se corta con la pantalla bloqueada (por eso la narración
  se pausa sola y continúa al volver); el audio no se puede comprobar en las pruebas automáticas.
