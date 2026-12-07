"""SEMANA 4 - Tu primer algoritmo cuántico: Deutsch.

Problema: te dan una función f que recibe un bit y devuelve un bit.
Hay 4 posibles. Dos son CONSTANTES (f(0) == f(1)) y dos BALANCEADAS (f(0) != f(1)).
¿Cuántas veces hay que llamar a f para saber de qué tipo es?
   Clásico: 2 veces (hay que mirar f(0) y f(1)).
   Cuántico: 1 vez.

Ejecutar:  python ejercicios/04_primer_algoritmo_deutsch.py
"""
import numpy as np

from qc import H, I, KET0, KET1, kron, mostrar, probabilidades, reto

FUNCIONES = {
    "f(x) = 0      (constante)": lambda x: 0,
    "f(x) = 1      (constante)": lambda x: 1,
    "f(x) = x      (balanceada)": lambda x: x,
    "f(x) = NOT x  (balanceada)": lambda x: 1 - x,
}


def oraculo(f):
    """Convierte f en una puerta reversible:  |x, y>  ->  |x, y XOR f(x)>."""
    U = np.zeros((4, 4), dtype=complex)
    for x in (0, 1):
        for y in (0, 1):
            entrada = 2 * x + y
            salida = 2 * x + (y ^ f(x))
            U[salida, entrada] = 1
    return U


def deutsch(f, detalle=False):
    estado = kron(KET0, KET1)            # 1) empezar en |0>|1>
    estado = kron(H, H) @ estado         # 2) H en ambos: probar x=0 y x=1 "a la vez"
    if detalle:
        mostrar("   tras H x H", estado)
    estado = oraculo(f) @ estado         # 3) UNA sola llamada a f
    if detalle:
        mostrar("   tras el oráculo (mira los SIGNOS)", estado)
    estado = kron(H, I) @ estado         # 4) H en q0: interferencia
    if detalle:
        mostrar("   tras H en q0", estado)
    p = probabilidades(estado)
    return p[2] + p[3]                   # probabilidad de que q0 mida 1


for nombre, f in FUNCIONES.items():
    p1 = deutsch(f)
    print(f"{nombre}:  P(q0 = 1) = {p1:.0f}  ->  {'BALANCEADA' if p1 > 0.5 else 'CONSTANTE'}")

print("\nPaso a paso con f(x) = x:")
deutsch(FUNCIONES["f(x) = x      (balanceada)"], detalle=True)

print("""
La idea (vuelve a leerla después de mirar los signos de arriba):
 - El oráculo no "calcula las dos respuestas para que las leas".
   Lo que hace es escribir f(x) en el SIGNO de la amplitud.
 - La última H hace interferir esos signos: si son iguales (constante)
   todo va a q0 = 0; si son distintos (balanceada) todo va a q0 = 1.
 - No es "probar todo en paralelo": es superposición + interferencia.
Grover y Shor son la misma receta con más qubits.""")

print("\n--- RETOS ---")

# Reto 1: ¿Cuántas llamadas a f necesita un programa clásico?
r1 = None
reto("1. Llamadas clásicas", r1, 2)

# Reto 2: Si f es constante, ¿qué mide q0? (0 o 1)
r2 = None
reto("2. q0 cuando f es constante", r2, 0)

# Reto 3 (a mano): escribe el oráculo de f(x) = x como lista de 4 listas.
#   Pista: ya lo conoces de la semana 3, tiene nombre propio.
r3 = None
reto("3. Oráculo de f(x) = x", r3, oraculo(lambda x: x))

# Proyecto de cierre (sin nota): explica este algoritmo en voz alta, sin mirar,
# a otra persona o a una grabadora. Si te trabas, ahí está lo que falta estudiar.
