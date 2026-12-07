# Por qué te atascas en los capítulos 1 y 2

Quedarse en los dos primeros capítulos es lo más común que le pasa a quien estudia
computación cuántica por su cuenta. No es falta de capacidad: es cómo están armados los libros.

## Las cinco causas

### 1. El libro pone toda la matemática al principio
Casi todos los textos serios (Nielsen y Chuang es el caso típico) dedican el capítulo 2 a
álgebra lineal y postulados: decenas de páginas densas antes de ver un solo algoritmo.
Es el orden lógico para quien ya sabe, no el orden en que se aprende.
Es como estudiar toda la gramática de un idioma antes de decir "hola".

**Qué hacen los que avanzan:** aprenden la matemática *cuando la necesitan*, pegada a un
ejemplo. Para llegar al primer algoritmo hacen falta solo cuatro ideas
(ver `04-chuleta-capitulos-1-y-2.md`).

### 2. Leer y ver videos se siente como aprender, pero no lo es
Ver un video claro da sensación de entender. Al día siguiente no se puede reproducir nada.
Lo que fija el conocimiento es **recuperarlo**: cerrar el libro y calcular, explicar o programar.

**Qué hacen los que avanzan:** por cada 10 minutos de video, 20 de hacer algo con las manos.

### 3. Querer entender todo antes de pasar la página
"No avanzo hasta entender por qué las amplitudes son números complejos." Esa pregunta no
tiene una respuesta corta, y no hace falta para seguir. La comprensión llega en la segunda
o tercera vuelta, no en la primera.

**Qué hacen los que avanzan:** anotan la duda en una lista (`progreso.md`) y siguen.
La mayoría de las dudas se resuelven solas dos semanas después.

### 4. No hay nada que diga "bien" o "mal"
Un libro no corrige. Sin corrección no se sabe si se entendió, y la duda frena.

**Qué hacen los que avanzan:** usan algo que responde: un simulador, ejercicios con
solución, un circuito que da o no da el resultado esperado. Los retos de `ejercicios/`
están hechos para eso.

### 5. Estudiar a ratos largos y separados
Tres horas un domingo y nada hasta el domingo siguiente: se olvida casi todo y cada sesión
empieza otra vez en el capítulo 1. **Este es probablemente el motivo de volver siempre al inicio.**

**Qué hacen los que avanzan:** sesiones cortas casi todos los días, y los primeros cinco
minutos se usan para repasar lo de ayer sin mirar.

## Lo que recomiendan las rutas de estudio que se revisaron

- La matemática mínima es siempre la misma lista: vectores, matrices, números complejos,
  producto tensorial y probabilidad. Autovalores viene después.
- Para la intuición de vectores y matrices, la recomendación más repetida es la serie de
  3Blue1Brown; para profundidad, las clases de Gilbert Strang (MIT).
- Como curso gratuito, el más recomendado es el de IBM Quantum Learning (John Watrous).
- Como libro suave antes de uno duro: Bernhardt (*Quantum Computing for Everyone*),
  y como puente Mermin o Yanofsky. El patrón que se repite en los foros: **libro suave
  primero, y a Nielsen y Chuang se vuelve después y por partes**.
- Saltarse la matemática del todo tampoco sirve: se puede copiar código, pero no entender
  por qué sale un resultado. Por eso aquí la matemática se hace, pero en pequeño y con código.
- Ritmo realista según esas guías: con 5 a 10 horas por semana, las bases toman unos meses
  y la soltura práctica uno o dos años. No es un tema de un fin de semana, y está bien.

## Qué cambia en este plan

| Antes | Ahora |
|---|---|
| Leer el capítulo 2 completo | Cuatro ideas, cada una con un programa |
| Entender antes de avanzar | Avanzar y volver |
| Leer | Predecir a mano, ejecutar, corregir |
| Sesiones largas y sueltas | 30 a 45 minutos, seis días |
| Meta: "terminar el libro" | Meta: explicar el algoritmo de Deutsch sin mirar (semana 4) |

## Señales de que vas bien

- Semana 1: puedes decir qué probabilidad tiene cada resultado al ver un vector.
- Semana 2: puedes explicar por qué aplicar H dos veces devuelve el estado original.
- Semana 3: puedes escribir el estado de Bell y decir por qué no es "dos qubits sueltos".
- Semana 4: puedes explicar Deutsch en voz alta.
- Semana 5: abres el capítulo 2 del libro y **lo reconoces** en vez de descifrarlo.
