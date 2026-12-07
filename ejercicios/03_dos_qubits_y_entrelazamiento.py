"""SEMANA 3 - Dos qubits = vector de 4 números. Entrelazamiento = no se puede separar.

Ejecutar:  python ejercicios/03_dos_qubits_y_entrelazamiento.py
"""
import numpy as np

from qc import CNOT, H, I, KET0, KET1, R, X, kron, medir, mostrar, probabilidades, reto

# 1) Juntar qubits = producto tensorial (kron). 2 qubits -> 4 amplitudes: 00, 01, 10, 11.
mostrar("|0>|0> = |00>", kron(KET0, KET0))
mostrar("|1>|0> = |10>", kron(KET1, KET0))

# 2) Por eso es difícil simular: n qubits = 2**n amplitudes.
for n in (1, 2, 3, 10, 30, 50):
    print(f"   {n:>2} qubits -> {2**n:,} amplitudes")

# 3) Puerta sobre UN qubit de un sistema de dos: kron(puerta, I) o kron(I, puerta).
H_en_q0 = kron(H, I)
mostrar("H en q0 de |00>  (q0 en superposición, q1 quieto)", H_en_q0 @ kron(KET0, KET0))

# 4) CNOT: si q0 es 1, niega q1.
print()
for nombre, (a, b) in {"00": (KET0, KET0), "01": (KET0, KET1),
                       "10": (KET1, KET0), "11": (KET1, KET1)}.items():
    salida = CNOT @ kron(a, b)
    print(f"   CNOT|{nombre}> = |{format(int(np.argmax(probabilidades(salida))), '02b')}>")

# 5) EL circuito más famoso: H en q0, luego CNOT  ->  estado de Bell.
bell = CNOT @ H_en_q0 @ kron(KET0, KET0)
mostrar("Bell = CNOT (H x I) |00>", bell)
print("\nMedir Bell 1000 veces:", medir(bell, 1000, semilla=7))
print("Solo sale 00 o 11: cada qubit por separado es azar puro,")
print("pero SIEMPRE coinciden. Eso es entrelazamiento.")

# 6) ¿Por qué 'no se puede separar'? Un estado separable es kron(a, b):
#    [a0*b0, a0*b1, a1*b0, a1*b1]  ->  cumple  (00)*(11) == (01)*(10).
def es_separable(estado):
    return bool(np.isclose(estado[0] * estado[3], estado[1] * estado[2]))

print("\n¿|+>|0> es separable?", es_separable(H_en_q0 @ kron(KET0, KET0)))
print("¿Bell es separable?  ", es_separable(bell))

print("\n--- RETOS (a mano primero) ---")

# Reto 1: ¿Cuántas amplitudes tiene un sistema de 10 qubits?
r1 = None
reto("1. Amplitudes con 10 qubits", r1, 2 ** 10)

# Reto 2: Escribe el estado de Bell como lista de 4 números [00, 01, 10, 11]. Usa R.
r2 = None
reto("2. Estado de Bell", r2, bell)

# Reto 3: En el estado de Bell, ¿probabilidad de medir 01?
r3 = None
reto("3. P(01) en Bell", r3, probabilidades(bell)[1])

# Reto 4: ¿CNOT|10>? Lista de 4 números.
r4 = None
reto("4. CNOT|10>", r4, CNOT @ kron(KET1, KET0))

# Reto 5: Aplica X a q1 del estado de Bell: kron(I, X) @ bell. ¿Qué lista sale?
r5 = None
reto("5. (I x X) Bell", r5, kron(I, X) @ bell)

_ = R
