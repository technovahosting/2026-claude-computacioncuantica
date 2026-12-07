# Ruta de 8 semanas

![Las ocho semanas de la ruta](graficos/05-ruta.svg)

**Tiempo:** 30 a 45 minutos al día, seis días por semana.

**Forma de cada sesión:**
1. 5 min — sin mirar nada, escribe lo que recuerdas de ayer.
2. 20 a 30 min — lo del día (hacer, no solo mirar).
3. 5 min — anota en `progreso.md` qué hiciste y qué duda quedó.

Los enlaces de cada recurso están en `03-recursos.md`.

---

## Semana 1 — Un qubit es un vector
- **Hacer:** `python ejercicios/01_qubit_y_medicion.py` y sus 4 retos.
- **Ver:** 3Blue1Brown, *Esencia del álgebra lineal*, capítulos 1 a 3 (unos 10 minutos cada uno).
- **A mano:** inventa tres estados de un qubit y calcula sus probabilidades.
- **Listo cuando:** ves `[0.6, 0.8]` y dices "36 % y 64 %" sin calculadora.

## Semana 2 — Puertas e interferencia
- **Hacer:** `python ejercicios/02_puertas_e_interferencia.py` y sus retos.
- **Ver:** 3Blue1Brown capítulo 4 (multiplicar matrices) y su video sobre computación cuántica y Grover.
- **Jugar:** en Quirk, arrastra H, Z, H sobre un qubit y mira cómo cambia la probabilidad.
- **Listo cuando:** explicas por qué H seguido de H devuelve |0>, siguiendo los caminos.

## Semana 3 — Dos qubits y entrelazamiento
- **Hacer:** `python ejercicios/03_dos_qubits_y_entrelazamiento.py` y sus retos.
- **Jugar:** arma el estado de Bell en Quirk (H y luego CNOT).
- **A mano:** calcula `kron([a, b], [c, d])` con letras, una vez.
- **Listo cuando:** escribes el estado de Bell de memoria y dices por qué no se puede separar.

## Semana 4 — Primer algoritmo
- **Hacer:** `python ejercicios/04_primer_algoritmo_deutsch.py` y sus retos.
- **A mano:** sigue el algoritmo con lápiz para f(x) = 0. Compara con el programa (`detalle=True`).
- **Cierre:** explica Deutsch en voz alta, sin mirar, en menos de 3 minutos.
- **Listo cuando:** puedes decir "no prueba todo en paralelo; escribe la respuesta en los signos y los hace interferir".

## Semana 5 — Volver al libro (ahora sí)
- Abre los capítulos 1 y 2 de tu libro con `04-chuleta-capitulos-1-y-2.md` al lado.
- No leas de corrido: busca en el libro cada una de las cuatro ideas que ya programaste.
- Lo que no reconozcas va a la lista de dudas, sin frenarte.
- **En paralelo:** empieza el curso de IBM *Basics of quantum information* (lección 1).

## Semana 6 — Herramienta real
- Instala Qiskit en un entorno aparte: `python -m venv .venv` y luego `.venv\Scripts\pip install qiskit`.
- Repite Bell y Deutsch en Qiskit siguiendo la guía de inicio rápido de IBM.
- Curso de IBM: lecciones 2 y 3.

## Semana 7 — Grover
- Curso de IBM: lección de algoritmos de consulta y Grover.
- Programa Grover para 2 qubits (4 elementos) con `ejercicios/qc.py` o con Qiskit.
- **Listo cuando:** explicas "marcar con un signo, luego reflejar" con un dibujo.

## Semana 8 — Consolidar y elegir
- Repite sin mirar los retos de las semanas 1 a 4. Lo que falle, se repasa.
- Elige el siguiente tramo:
  - **Algoritmos:** transformada de Fourier cuántica y Shor (curso de IBM, parte 2).
  - **Programar:** Quantum Katas de Microsoft.
  - **Teoría:** seguir el libro desde el capítulo 3, o *Quantum Country* para fijar con repetición espaciada.

---

## Si una semana se cae
No se empieza de nuevo. Se retoma en la misma semana con una sesión de 15 minutos.
Volver al capítulo 1 "para repasar" es justo la trampa de la que se quiere salir.
