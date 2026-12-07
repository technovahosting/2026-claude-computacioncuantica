# Chuleta: lo que los capítulos 1 y 2 intentan enseñar

Cuatro ideas. Cada una tiene su programa en `ejercicios/`.

## Idea 1 — El estado es un vector (semana 1)

![Tres estados de un qubit y sus probabilidades](graficos/01-qubit-probabilidades.svg)

Un qubit se describe con dos números llamados **amplitudes**:

```
|ψ> = a|0> + b|1>      es lo mismo que el vector   [a, b]
|0> = [1, 0]           |1> = [0, 1]
```

- **Regla de medir (Born):** probabilidad de ver 0 = |a|², de ver 1 = |b|².
- **Normalización:** |a|² + |b|² = 1.
- Después de medir, el qubit queda en lo que salió. La superposición se pierde.
- Las amplitudes pueden ser negativas o complejas. Para un complejo `x + yi`, |x + yi|² = x² + y².

La notación `|algo>` se llama *ket* y solo significa "vector columna con este nombre".
`<algo|` (*bra*) es el mismo vector acostado y conjugado. `<a|b>` es el producto interno: un número.

## Idea 2 — Las puertas son matrices (semana 2)

![Los caminos al aplicar H dos veces](graficos/02-interferencia.svg)

Aplicar una puerta = multiplicar matriz por vector.

```
X = [0 1]     Z = [1  0]     H = 1/√2 · [1  1]
    [1 0]         [0 -1]                [1 -1]

X|0> = |1>        Z|1> = -|1>        H|0> = (|0> + |1>)/√2 = |+>
                                     H|1> = (|0> - |1>)/√2 = |->
```

- Toda puerta es **unitaria**: `U†U = I` (`†` = trasponer y conjugar). En la práctica:
  es reversible y mantiene las probabilidades sumando 1.
- **Orden:** `H Z H |0>` se lee de derecha a izquierda (primero la H pegada al ket).
- **Interferencia:** las amplitudes se suman con su signo. `H H |0> = |0>` porque los dos
  caminos hacia |1> se cancelan. Esta es la idea central de toda la materia.

## Idea 3 — Varios qubits: producto tensorial (semana 3)

![Circuito de Bell y su resultado](graficos/03-circuito-bell.svg)

```
[a, b] ⊗ [c, d] = [ac, ad, bc, bd]        amplitudes de 00, 01, 10, 11
```

- n qubits → 2ⁿ amplitudes. Por eso una computadora normal no puede simular muchos.
- Puerta en un solo qubit de dos: `H ⊗ I` (H al primero, nada al segundo).
- **CNOT:** si el primer qubit es 1, niega el segundo. `|10> → |11>`, `|11> → |10>`.
- **Entrelazamiento:** un estado que **no** se puede escribir como `[a, b] ⊗ [c, d]`.

```
Bell = CNOT · (H ⊗ I) · |00> = (|00> + |11>)/√2 = [1/√2, 0, 0, 1/√2]
```
  Al medir sale 00 o 11, nunca 01 ni 10.

## Idea 4 — Un algoritmo es superposición + interferencia + medición (semana 4)

![Circuito del algoritmo de Deutsch](graficos/04-deutsch.svg)

Receta común (Deutsch, Grover, Shor):
1. Poner los qubits en superposición (con H).
2. Aplicar el problema de modo que la respuesta quede en los **signos** (fases).
3. Hacer interferir para que lo incorrecto se cancele.
4. Medir.

No es "probar todas las respuestas a la vez y leer la buena": al medir solo sale una.

## Diccionario libro → llano

| El libro dice | Significa |
|---|---|
| Espacio de Hilbert | El conjunto de vectores posibles (aquí, listas de complejos) |
| Base computacional | Los vectores "ket 0" y "ket 1" (o 00, 01, 10, 11 con dos qubits) |
| Ket, bra | Vector columna, vector fila conjugado |
| Producto interno (bra por ket) | Número que mide cuánto se parecen dos estados |
| Operador | Matriz |
| Adjunto, `†` | Trasponer y conjugar |
| Unitario | Reversible; `U†U = I` |
| Hermítico | Igual a su adjunto; representa algo que se puede medir |
| Autovalor, autovector | `M v = λ v`: la matriz solo estira a v. Se usa a fondo desde la estimación de fase; para las semanas 1 a 4 no hace falta |
| Fase global | Multiplicar todo el vector por un número de tamaño 1: no cambia nada medible |
| Fase relativa | El signo entre amplitudes: cambia todo (es lo que interfiere) |
| Postulados | Las cuatro ideas de arriba, dichas con rigor |

## Qué se puede dejar para la segunda vuelta

Matriz densidad, descomposición espectral y de Schmidt, mediciones generales (POVM),
desigualdad de Bell. Están en el capítulo 2 de los libros serios y **no** hacen falta
para entender Deutsch ni Grover.
