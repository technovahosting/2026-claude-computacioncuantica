"""SEMANA 1 - Un qubit es un vector de 2 números. Medir es tirar un dado cargado.

Ejecutar:  python ejercicios/01_qubit_y_medicion.py
"""
import numpy as np

from qc import H, KET0, KET1, R, es_estado_valido, medir, mostrar, probabilidades, reto

# 1) Los dos estados "clásicos": |0> = [1, 0] y |1> = [0, 1]
mostrar("|0>", KET0)
mostrar("|1>", KET1)

# 2) Superposición: una mezcla de ambos. Los números se llaman AMPLITUDES.
#    La probabilidad de cada resultado es la amplitud al cuadrado.
mas = R * KET0 + R * KET1          # el estado |+>
mostrar("|+> = (|0> + |1>)/raiz(2)", mas)

# 3) Medir: sale 0 o 1 al azar, según esas probabilidades.
print("\nMedir |+> 1000 veces:", medir(mas, 1000, semilla=1))

# 4) Una superposición NO pareja.
raro = np.sqrt(0.9) * KET0 + np.sqrt(0.1) * KET1
mostrar("raiz(0.9)|0> + raiz(0.1)|1>", raro)
print("Medir 1000 veces:", medir(raro, 1000, semilla=1))

# 5) La puerta H convierte |0> en |+>. Aplicar una puerta = multiplicar matriz por vector.
mostrar("H|0>", H @ KET0)

# 6) Las amplitudes pueden ser negativas (o complejas). La probabilidad no lo "ve"...
menos = R * KET0 - R * KET1        # el estado |->
mostrar("|-> = (|0> - |1>)/raiz(2)", menos)
print("\n|+> y |-> dan las MISMAS probabilidades, pero son estados distintos.")
print("Ese signo es lo que hace posible la interferencia (semana 2).")

# ---------------------------------------------------------------------------
# RETOS: calcula A MANO (papel y lápiz), escribe tu respuesta en lugar de None
# y vuelve a ejecutar. La máquina te dice si acertaste.
# ---------------------------------------------------------------------------
print("\n--- RETOS ---")

# Reto 1: estado = (raiz(3)/2)|0> + (1/2)|1>. ¿Probabilidad de medir 1?
r1 = None
estado1 = (np.sqrt(3) / 2) * KET0 + 0.5 * KET1
reto("1. Probabilidad de medir 1", r1, probabilidades(estado1)[1])

# Reto 2: ¿Cuánto vale H|1>? Escríbelo como lista [a, b]. Pista: usa R para 1/raiz(2).
r2 = None
reto("2. H|1>", r2, H @ KET1)

# Reto 3: ¿[0.6, 0.8j] es un estado válido? (True / False). j es la unidad imaginaria.
r3 = None
reto("3. ¿[0.6, 0.8j] es válido?", r3, es_estado_valido(np.array([0.6, 0.8j])))

# Reto 4: ¿y [0.5, 0.5]? (True / False)
r4 = None
reto("4. ¿[0.5, 0.5] es válido?", r4, es_estado_valido(np.array([0.5, 0.5])))
