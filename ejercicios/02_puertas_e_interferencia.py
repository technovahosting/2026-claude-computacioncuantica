"""SEMANA 2 - Las puertas son matrices. La interferencia es sumar amplitudes con signo.

Ejecutar:  python ejercicios/02_puertas_e_interferencia.py
"""
import numpy as np

from qc import H, I, KET0, KET1, X, Z, medir, mostrar, probabilidades, reto

# 1) X es el NOT de toda la vida.
mostrar("X|0>", X @ KET0)

# 2) Z no cambia las probabilidades de |+>, solo el signo de la parte |1>.
mas = H @ KET0
mostrar("|+>", mas)
mostrar("Z|+>  (mismas probabilidades, signo distinto)", Z @ mas)

# 3) INTERFERENCIA: lo más importante de esta semana.
#    Una moneda clásica lanzada dos veces sigue siendo 50/50.
#    Un qubit con H dos veces vuelve EXACTAMENTE a |0>.
mostrar("H H |0>", H @ H @ KET0)
print("""
¿Por qué? Sigue los caminos:
   H|0> = R|0> + R|1>
   H otra vez:  R(R|0> + R|1>) + R(R|0> - R|1>)
              = (1/2 + 1/2)|0> + (1/2 - 1/2)|1>
              =        1 |0>   +        0 |1>
Las amplitudes hacia |1> se CANCELAN (interferencia destructiva)
y las de |0> se REFUERZAN (constructiva). Un algoritmo cuántico es eso:
organizar las cosas para que las respuestas malas se cancelen.""")

# 4) El signo que "no se veía" ahora sí importa: Z en el medio cambia el resultado.
mostrar("H Z H |0>", H @ Z @ H @ KET0)

# 5) Toda puerta es UNITARIA: U† U = I. Significa que es reversible y conserva
#    la suma de probabilidades en 1.
for nombre, U in [("X", X), ("Z", Z), ("H", H)]:
    print(f"{nombre} es unitaria:", np.allclose(U.conj().T @ U, I))

# 6) Ojo con el orden: en el papel se lee de derecha a izquierda.
#    "H Z H |0>" = primero H, luego Z, luego H.

print("\n--- RETOS (a mano primero) ---")

# Reto 1: ¿Probabilidad de medir 1 después de H Z H |0>?
r1 = None
reto("1. P(1) tras H Z H |0>", r1, probabilidades(H @ Z @ H @ KET0)[1])

# Reto 2: ¿X Z es igual a Z X? (True / False). Multiplica las matrices a mano.
r2 = None
reto("2. ¿XZ == ZX?", r2, bool(np.allclose(X @ Z, Z @ X)))

# Reto 3: ¿Cuánto vale H X H |0>? Lista [a, b].
r3 = None
reto("3. H X H |0>", r3, H @ X @ H @ KET0)

# Reto 4: ¿Cuánto vale X X |1>? Lista [a, b].
r4 = None
reto("4. X X |1>", r4, X @ X @ KET1)

# Extra sin nota: cambia algo arriba, predice qué va a salir y ejecuta.
_ = medir  # (disponible por si quieres simular mediciones)
