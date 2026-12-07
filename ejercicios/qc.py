"""Mini-biblioteca de computación cuántica hecha solo con numpy.

No es una caja negra: son ~60 líneas. Léela una vez; todo lo que hace un
simulador cuántico pequeño está aquí (vectores, matrices y probabilidades).
"""
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")  # para que la consola de Windows muestre acentos

R = 1 / np.sqrt(2)  # el famoso 1/raíz(2) = 0.7071...

# --- Estados base de 1 qubit: son simples vectores de 2 números -------------
KET0 = np.array([1, 0], dtype=complex)  # |0>
KET1 = np.array([0, 1], dtype=complex)  # |1>

# --- Puertas: son simples matrices ------------------------------------------
I = np.array([[1, 0], [0, 1]], dtype=complex)    # no hace nada
X = np.array([[0, 1], [1, 0]], dtype=complex)    # NOT: cambia 0 <-> 1
Z = np.array([[1, 0], [0, -1]], dtype=complex)   # cambia el signo de |1>
H = R * np.array([[1, 1], [1, -1]], dtype=complex)  # Hadamard: crea superposición

# CNOT sobre 2 qubits (orden |q0 q1>): si q0 = 1, niega q1.
CNOT = np.array(
    [[1, 0, 0, 0],
     [0, 1, 0, 0],
     [0, 0, 0, 1],
     [0, 0, 1, 0]], dtype=complex)


def kron(*partes):
    """Producto tensorial: junta qubits (o puertas) sueltos en un solo sistema."""
    resultado = np.array([1], dtype=complex)
    for p in partes:
        resultado = np.kron(resultado, p)
    return resultado


def probabilidades(estado):
    """Regla de Born: probabilidad = |amplitud|^2."""
    return np.abs(np.asarray(estado, dtype=complex)) ** 2


def etiquetas(estado):
    n = int(np.log2(len(estado)))
    return [format(i, f"0{n}b") for i in range(len(estado))]


def mostrar(nombre, estado):
    """Imprime un estado: cada resultado posible, su amplitud y su probabilidad."""
    print(f"\n{nombre}")
    for etq, amp, p in zip(etiquetas(estado), estado, probabilidades(estado)):
        print(f"   |{etq}>  amplitud = {amp.real:+.3f}{amp.imag:+.3f}i   prob = {p:.3f}")


def medir(estado, veces=1000, semilla=None):
    """Simula medir 'veces' veces. Devuelve cuántas veces salió cada resultado."""
    rng = np.random.default_rng(semilla)
    salidas = rng.choice(etiquetas(estado), size=veces, p=probabilidades(estado))
    return {etq: int((salidas == etq).sum()) for etq in etiquetas(estado)}


def es_estado_valido(estado):
    """Un estado es válido si sus probabilidades suman 1."""
    return bool(np.isclose(probabilidades(estado).sum(), 1))


def reto(nombre, tu_respuesta, correcta):
    """Compara tu predicción (hecha a mano) con lo que calcula la máquina."""
    if tu_respuesta is None:
        print(f"   [ pendiente ] {nombre}")
    elif np.allclose(np.asarray(tu_respuesta, dtype=complex), np.asarray(correcta, dtype=complex)):
        print(f"   [    OK     ] {nombre}")
    else:
        print(f"   [ revisar   ] {nombre}  -> tu respuesta: {tu_respuesta}")
