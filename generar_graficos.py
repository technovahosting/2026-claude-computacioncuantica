"""Dibuja los gráficos de graficos/*.svg. Los números salen de ejercicios/qc.py.

Uso:  python generar_graficos.py        (necesita matplotlib)
"""
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI / "ejercicios"))
from qc import CNOT, H, I, KET0, KET1, kron, probabilidades  # noqa: E402

SALIDA = AQUI / "graficos"
SALIDA.mkdir(exist_ok=True)
COPIA_PNG = Path(sys.argv[1]) if len(sys.argv) > 1 else None  # solo para revisar

AZUL, NARANJA = "#257de0", "#f47230"
TINTA, GRIS, LINEA = "#191919", "#666666", "#d9d9d9"
plt.rcParams.update({
    "font.family": ["Segoe UI", "DejaVu Sans"], "font.size": 12, "text.color": TINTA,
    "axes.edgecolor": LINEA, "axes.labelcolor": GRIS, "xtick.color": GRIS, "ytick.color": GRIS,
    "figure.facecolor": "white", "axes.facecolor": "white", "mathtext.fontset": "dejavusans",
})


def guardar(fig, nombre):
    fig.savefig(SALIDA / f"{nombre}.svg", bbox_inches="tight", pad_inches=0.25)
    if COPIA_PNG:
        fig.savefig(COPIA_PNG / f"{nombre}.png", dpi=110, bbox_inches="tight", pad_inches=0.25)
    plt.close(fig)
    print("  graficos/" + nombre + ".svg")


def barras(ax, estado, etiquetas, titulo):
    p = probabilidades(estado)
    b = ax.bar(etiquetas, p, width=0.5, color=AZUL)
    ax.bar_label(b, [f"{v:.0%}" for v in p], padding=4, color=TINTA, fontsize=12)
    ax.set_ylim(0, 1.18)
    ax.set_yticks([0, 0.5, 1], ["0 %", "50 %", "100 %"])
    ax.set_title(titulo, fontsize=12.5, pad=10)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.tick_params(length=0)
    ax.grid(axis="y", color=LINEA, linewidth=0.8)
    ax.set_axisbelow(True)


def lienzo(ancho, alto):
    fig, ax = plt.subplots(figsize=(ancho, alto))
    ax.set_xlim(0, ancho)
    ax.set_ylim(0, alto)
    ax.axis("off")
    return fig, ax


def caja(ax, x, y, texto, lado=0.62, color=AZUL):
    ax.add_patch(FancyBboxPatch((x - lado / 2, y - lado / 2), lado, lado, zorder=3,
                                boxstyle="round,pad=0,rounding_size=0.08", fc="white", ec=color, lw=2))
    ax.text(x, y, texto, ha="center", va="center", fontsize=14, fontweight="bold", zorder=4)


def medidor(ax, x, y):
    caja(ax, x, y, "", color=GRIS)
    ax.add_patch(matplotlib.patches.Arc((x, y - 0.1), 0.34, 0.34, theta1=0, theta2=180, color=GRIS, lw=1.6, zorder=4))
    ax.plot([x, x + 0.14], [y - 0.1, y + 0.14], color=GRIS, lw=1.6, zorder=4)


def cable(ax, y, x0, x1):
    ax.plot([x0, x1], [y, y], color=TINTA, lw=1.4, zorder=1)


# 1) Un qubit: amplitudes -> probabilidades ---------------------------------
R = 1 / np.sqrt(2)
fig, ejes = plt.subplots(1, 3, figsize=(10.5, 3.6), sharey=True)
barras(ejes[0], KET0, ["sale 0", "sale 1"], "Estado [1, 0]\nsiempre sale 0")
barras(ejes[1], H @ KET0, ["sale 0", "sale 1"], "Estado [0.707, 0.707]\nmitad y mitad")
barras(ejes[2], np.sqrt(0.9) * KET0 + np.sqrt(0.1) * KET1, ["sale 0", "sale 1"],
       "Estado [0.949, 0.316]\ndado cargado")
fig.suptitle("Probabilidad = amplitud al cuadrado", fontsize=15, fontweight="bold", y=1.08)
guardar(fig, "01-qubit-probabilidades")

# 2) Interferencia: H dos veces ---------------------------------------------
fig, ax = lienzo(10.5, 4.6)
ax.text(5.25, 4.3, "Interferencia: aplicar H dos veces devuelve el 0", ha="center", fontsize=15, fontweight="bold")
nodos = {"ini": (0.9, 2.2), "a0": (4.0, 3.2), "a1": (4.0, 1.2), "f0": (7.6, 3.2), "f1": (7.6, 1.2)}
for clave, txt in [("ini", "0"), ("a0", "0"), ("a1", "1"), ("f0", "0"), ("f1", "1")]:
    x, y = nodos[clave]
    ax.add_patch(Circle((x, y), 0.33, fc="white", ec=TINTA, lw=1.6, zorder=3))
    ax.text(x, y, txt, ha="center", va="center", fontsize=15, fontweight="bold", zorder=4)


def flecha(a, b, txt, color, dy=0.22, pos=0.5):
    (x0, y0), (x1, y1) = nodos[a], nodos[b]
    ax.add_patch(FancyArrowPatch((x0 + 0.36, y0), (x1 - 0.36, y1), arrowstyle="-|>", mutation_scale=16,
                                 color=color, lw=2, zorder=2))
    ax.text(x0 + (x1 - x0) * pos, y0 + (y1 - y0) * pos + dy, txt, ha="center", va="center", fontsize=12,
            bbox=dict(fc="white", ec="none", pad=1.5), zorder=5)


flecha("ini", "a0", "+0.707", AZUL)
flecha("ini", "a1", "+0.707", AZUL, dy=-0.22)
flecha("a0", "f0", "+0.707", AZUL)
flecha("a1", "f1", "−0.707", NARANJA, dy=-0.24)
flecha("a0", "f1", "+0.707", AZUL, dy=0.0, pos=0.24)
flecha("a1", "f0", "+0.707", AZUL, dy=0.0, pos=0.24)
ax.text(2.45, 0.35, "primera H", ha="center", color=GRIS)
ax.text(5.8, 0.35, "segunda H", ha="center", color=GRIS)
ax.text(8.2, 3.33, "½ + ½ = 1", fontsize=13, fontweight="bold", va="center")
ax.text(8.2, 2.93, "los caminos se refuerzan", fontsize=11, color=GRIS, va="center")
ax.text(8.2, 1.33, "½ − ½ = 0", fontsize=13, fontweight="bold", va="center")
ax.text(8.2, 0.93, "los caminos se cancelan", fontsize=11, color=GRIS, va="center")
ax.plot([0.5, 0.9], [0.05, 0.05], color=AZUL, lw=2.5)
ax.text(1.0, 0.05, "amplitud positiva", va="center", fontsize=10.5, color=GRIS)
ax.plot([3.3, 3.7], [0.05, 0.05], color=NARANJA, lw=2.5)
ax.text(3.8, 0.05, "amplitud negativa", va="center", fontsize=10.5, color=GRIS)
guardar(fig, "02-interferencia")

# 3) Circuito de Bell --------------------------------------------------------
fig = plt.figure(figsize=(10.5, 3.9))
ax = fig.add_axes([0.02, 0.05, 0.5, 0.8])
ax.set_xlim(0, 5.6)
ax.set_ylim(0, 3.2)
ax.axis("off")
for y, nombre in [(2.3, "q0"), (0.9, "q1")]:
    ax.text(0.15, y, f"{nombre}:  0", va="center", fontsize=13)
    cable(ax, y, 1.05, 5.3)
    medidor(ax, 4.8, y)
caja(ax, 1.9, 2.3, "H")
ax.plot([3.3, 3.3], [2.3, 0.9], color=AZUL, lw=2, zorder=2)
ax.add_patch(Circle((3.3, 2.3), 0.1, fc=AZUL, ec=AZUL, zorder=3))
ax.add_patch(Circle((3.3, 0.9), 0.24, fc="white", ec=AZUL, lw=2, zorder=3))
ax.plot([3.3, 3.3], [0.66, 1.14], color=AZUL, lw=2, zorder=4)
ax.plot([3.06, 3.54], [0.9, 0.9], color=AZUL, lw=2, zorder=4)
ax.text(1.9, 2.95, "superposición", ha="center", color=GRIS, fontsize=11)
ax.text(3.3, 0.2, "CNOT: si q0 es 1,\nniega q1", ha="center", color=GRIS, fontsize=11)
ax.text(4.8, 2.95, "medir", ha="center", color=GRIS, fontsize=11)
bell = CNOT @ kron(H, I) @ kron(KET0, KET0)
barras(fig.add_axes([0.6, 0.16, 0.38, 0.6]), bell, ["00", "01", "10", "11"], "Resultado al medir los dos qubits")
fig.suptitle("Entrelazamiento: el estado de Bell", fontsize=15, fontweight="bold", y=1.0)
guardar(fig, "03-circuito-bell")

# 4) Algoritmo de Deutsch ----------------------------------------------------
fig, ax = lienzo(10.5, 4.3)
ax.text(5.25, 4.0, "Algoritmo de Deutsch: una sola consulta a f", ha="center", fontsize=15, fontweight="bold")
for y, txt in [(2.8, "q0:  0"), (1.5, "q1:  1")]:
    ax.text(0.3, y, txt, va="center", fontsize=13)
cable(ax, 2.8, 1.2, 7.6)
cable(ax, 1.5, 1.2, 5.6)
caja(ax, 2.0, 2.8, "H")
caja(ax, 2.0, 1.5, "H")
ax.add_patch(FancyBboxPatch((3.3, 1.1), 1.5, 2.1, boxstyle="round,pad=0,rounding_size=0.1",
                            fc="white", ec=NARANJA, lw=2, zorder=3))
ax.text(4.05, 2.25, "oráculo", ha="center", va="center", fontsize=12, zorder=4)
ax.text(4.05, 1.9, "de f", ha="center", va="center", fontsize=12, zorder=4)
caja(ax, 5.9, 2.8, "H")
medidor(ax, 7.2, 2.8)
ax.text(8.0, 3.0, "sale 0  →  f es constante", va="center", fontsize=12.5)
ax.text(8.0, 2.6, "sale 1  →  f es balanceada", va="center", fontsize=12.5)
for x, txt in [(2.0, "1. probar 0 y 1\nen superposición"), (4.05, "2. f queda escrita\nen los signos"),
               (5.9, "3. los signos\ninterfieren"), (7.2, "4. medir")]:
    ax.text(x, 0.45, txt, ha="center", va="center", color=GRIS, fontsize=10.5)
guardar(fig, "04-deutsch")

# 5) La ruta -----------------------------------------------------------------
fig, ax = lienzo(10.5, 2.9)
ax.text(5.25, 2.6, "La ruta: primero el código, después el libro", ha="center", fontsize=15, fontweight="bold")
pasos = ["Un qubit\nes un vector", "Puertas e\ninterferencia", "Dos qubits\ny Bell", "Primer\nalgoritmo",
         "Volver\nal libro", "Qiskit", "Grover", "Repasar\ny elegir"]
for i, txt in enumerate(pasos):
    x = 0.25 + i * 1.27
    color = AZUL if i < 4 else GRIS
    ax.add_patch(FancyBboxPatch((x, 0.75), 1.12, 1.25, boxstyle="round,pad=0,rounding_size=0.08",
                                fc="white", ec=color, lw=2))
    ax.text(x + 0.56, 1.72, f"Semana {i + 1}", ha="center", va="center", fontsize=10, color=GRIS)
    ax.text(x + 0.56, 1.22, txt, ha="center", va="center", fontsize=9.6)
ax.plot([0.25, 5.18], [0.45, 0.45], color=AZUL, lw=2.5)
ax.text(2.7, 0.2, "con los programas de ejercicios/", ha="center", color=GRIS, fontsize=10.5)
ax.plot([5.33, 10.26], [0.45, 0.45], color=GRIS, lw=2.5)
ax.text(7.8, 0.2, "con libro, curso y herramientas reales", ha="center", color=GRIS, fontsize=10.5)
guardar(fig, "05-ruta")
