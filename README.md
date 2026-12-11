# Aprender computación cuántica sin quedarse en los capítulos 1 y 2

Una ruta de 8 semanas en español para quien lleva tiempo queriendo aprender computación
cuántica y siempre se queda en el principio del libro. La idea: **primero programar las
cuatro ideas básicas, después volver al libro**.

**Versión web, más cómoda de leer:** <https://technovahosting.github.io/2026-claude-computacioncuantica/>

**Tema 1 · Desde cero** (qué es un qubit y qué hacen H, X y Z, con narración guiada): <https://technovahosting.github.io/2026-claude-computacioncuantica/#tema1>

**Tema 2 · Laboratorio interactivo** (aplica puertas y mira cambiar las amplitudes): <https://technovahosting.github.io/2026-claude-computacioncuantica/#laboratorio>

![Las ocho semanas de la ruta](graficos/05-ruta.svg)

## Empieza aquí (20 minutos)

Necesitas Python 3.10 o superior y numpy (`pip install numpy`).

```
python ejercicios/01_qubit_y_medicion.py
```

Lee lo que imprime, abre el archivo, resuelve los retos del final a mano y vuelve a ejecutar:
el programa te dice si acertaste. ¿Sin Python instalado? Sube `qc.py` y el ejercicio a
[Google Colab](https://colab.research.google.com) y ejecuta `!python 01_qubit_y_medicion.py`.

## Contenido

| Archivo | Para qué |
|---|---|
| [01-por-que-te-atascas.md](01-por-que-te-atascas.md) | Por qué casi todos se quedan en los capítulos 1 y 2, y qué hacen distinto los que avanzan |
| [02-ruta-8-semanas.md](02-ruta-8-semanas.md) | El plan semana a semana (30 a 45 minutos al día) |
| [03-recursos.md](03-recursos.md) | Videos, cursos y libros, en el orden en que conviene usarlos |
| [04-chuleta-capitulos-1-y-2.md](04-chuleta-capitulos-1-y-2.md) | Lo que esos dos capítulos intentan enseñar, en cuatro ideas con gráficos |
| [progreso.md](progreso.md) | Lista para ir marcando y diario de dudas |
| [ejercicios/](ejercicios/) | Cuatro programas ejecutables con retos que se corrigen solos |
| [graficos/](graficos/) | Los gráficos de la guía |

## Las cuatro ideas, en gráficos

**1. Un qubit es un vector; medir es tirar un dado cargado.**

![Tres estados de un qubit y sus probabilidades](graficos/01-qubit-probabilidades.svg)

**2. Las amplitudes tienen signo, y por eso interfieren.**

![Los caminos al aplicar H dos veces](graficos/02-interferencia.svg)

**3. Dos qubits pueden quedar entrelazados.**

![Circuito de Bell y su resultado](graficos/03-circuito-bell.svg)

**4. Un algoritmo es superposición, interferencia y medición.**

![Circuito del algoritmo de Deutsch](graficos/04-deutsch.svg)

## Las tres reglas del plan

1. **Primero el código, después el libro.** No se vuelve al libro hasta la semana 5.
2. **Predecir antes de ejecutar.** Cada reto se calcula a mano y la máquina corrige.
3. **Poco y diario.** 30 minutos seis días valen más que tres horas el domingo.

## De dónde sale este plan

De una búsqueda web sobre rutas de estudio, cursos y recomendaciones de foros (las fuentes
están en [03-recursos.md](03-recursos.md)) y de lo que se sabe sobre cómo se aprende:
práctica de recuperación y repetición espaciada. Los enlaces se anotaron en diciembre de 2026.

## Regenerar la página y los gráficos

```
pip install -r requirements.txt
python generar_graficos.py
python generar_html.py
```

La narración guiada usa audio grabado (carpeta `audio/`), para que siga sonando con el celular
bloqueado. Si cambias un texto, esa página vuelve a leerse con la voz del navegador hasta que
grabes de nuevo:

```
pip install edge-tts
python generar_audio.py
```
