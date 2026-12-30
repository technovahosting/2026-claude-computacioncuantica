"""Genera index.html (una sola página, sin internet) a partir de los .md y los ejercicios.

Uso:  python generar_html.py
Vuelve a ejecutarlo cada vez que cambies un .md o un ejercicio.
"""
import html
import json
import re
from pathlib import Path

import markdown

AQUI = Path(__file__).parent

PAGINAS = [
    ("inicio", "Inicio", "README.md"),
    ("cap1", "Cap. 1 · Qué es un qubit", "capitulos/cap1.html"),
    ("cap2", "Cap. 2 · Interferencia", "capitulos/cap2.html"),
    ("cap3", "Cap. 3 · Signos y medición", "capitulos/cap3.html"),
    ("practica1", "Práctica 1 · Un qubit", "practica1.html"),
    ("cap4", "Cap. 4 · Dos qubits", "capitulos/cap4.html"),
    ("cap5", "Cap. 5 · CNOT y estado de Bell", "capitulos/cap5.html"),
    ("cap6", "Cap. 6 · Entrelazamiento", "capitulos/cap6.html"),
    ("cap7", "Cap. 7 · Algoritmo de Deutsch", "capitulos/cap7.html"),
    ("practica2", "Práctica 2 · Dos qubits", "practica2.html"),
    ("juegos", "Juegos cuánticos", "juegos.html"),
    ("diagnostico", "Por qué te atascas", "01-por-que-te-atascas.md"),
    ("ruta", "Ruta de 8 semanas", "02-ruta-8-semanas.md"),
    ("recursos", "Recursos", "03-recursos.md"),
    ("chuleta", "Chuleta caps. 1 y 2", "04-chuleta-capitulos-1-y-2.md"),
    ("ejercicios", "Ejercicios", None),
    ("progreso", "Progreso", "progreso.md"),
]
# Página que no se abre hasta completar otra: cada capítulo (unos 5 minutos de narración) termina
# en un examen (capitulos.js) y cada práctica en sus retos (practica.js). Lo que exige cada página:
REQUISITOS = {"cap2": "cap1", "cap3": "cap2", "practica1": "cap3", "cap4": "practica1",
              "cap5": "cap4", "cap6": "cap5", "cap7": "cap6", "practica2": "cap7"}
# Direcciones viejas (antes de los capítulos) que siguen funcionando.
ALIAS = {"tema1": "cap1", "laboratorio": "cap3"}
ANCLA_POR_ARCHIVO = {archivo: ancla for ancla, _, archivo in PAGINAS if archivo}


def md_a_html(archivo):
    texto = (AQUI / archivo).read_text(encoding="utf-8")
    cuerpo = markdown.markdown(texto, extensions=["tables", "fenced_code", "sane_lists"])
    # enlaces entre .md -> secciones de esta misma página
    for nombre, ancla in ANCLA_POR_ARCHIVO.items():
        cuerpo = cuerpo.replace(f'href="{nombre}"', f'href="#{ancla}"')
    cuerpo = cuerpo.replace('href="ejercicios/"', 'href="#ejercicios"').replace('href="graficos/"', 'href="#chuleta"')
    # enlaces externos en pestaña nueva
    cuerpo = cuerpo.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
    # las tablas anchas se desplazan dentro de su caja, no la página
    cuerpo = cuerpo.replace("<table>", '<div class="tabla"><table>').replace("</table>", "</table></div>")
    # "- [ ] texto" -> casilla que se guarda en el navegador
    contador = iter(range(1000))
    cuerpo = re.sub(
        r"<li>\[ \] (.*?)</li>",
        lambda m: f'<li class="tarea"><label><input type="checkbox" data-id="{archivo}-{next(contador)}"> '
                  f"<span>{m.group(1)}</span></label></li>",
        cuerpo, flags=re.S)
    return cuerpo


def pagina_ejercicios():
    partes = [
        "<h1>Ejercicios</h1>",
        "<p>Cuatro programas, uno por semana. Se ejecutan desde la carpeta del proyecto "
        "(abre una terminal ahí) y terminan con retos: calcula a mano, escribe tu respuesta "
        "en lugar de <code>None</code> y vuelve a ejecutar.</p>",
    ]
    for ruta in sorted((AQUI / "ejercicios").glob("0*.py")) + [AQUI / "ejercicios" / "qc.py"]:
        codigo = ruta.read_text(encoding="utf-8")
        titulo = codigo.split('"""')[1].strip().splitlines()[0] if '"""' in codigo else ruta.name
        orden = f"python ejercicios/{ruta.name}"
        partes.append(f"<h2>{html.escape(titulo)}</h2>")
        if ruta.name != "qc.py":
            partes.append(f'<div class="orden"><code>{orden}</code>'
                          f'<button type="button" data-copiar="{orden}">Copiar</button></div>')
        partes.append(f"<details><summary>Ver el código de <code>ejercicios/{ruta.name}</code></summary>"
                      f"<pre><code>{html.escape(codigo)}</code></pre></details>")
    return "\n".join(partes)


secciones, menu = [], []
for ancla, titulo, archivo in PAGINAS:
    if archivo is None:
        cuerpo = pagina_ejercicios()
    elif archivo.endswith(".html"):
        cuerpo = (AQUI / archivo).read_text(encoding="utf-8")
    else:
        cuerpo = md_a_html(archivo)
    if ancla == "progreso":
        cuerpo += ('<h2>Mis notas</h2><p class="nota">Las casillas y estas notas se guardan en este '
                   "navegador (no en el archivo <code>progreso.md</code>).</p>"
                   '<textarea id="notas" rows="10" placeholder="Fecha, minutos, qué hice, qué no entendí..."></textarea>')
    secciones.append(f'<section id="{ancla}">\n{cuerpo}\n</section>')
    menu.append(f'<a href="#{ancla}">{titulo}</a>')

secciones.insert(0, (AQUI / "estilos.html").read_text(encoding="utf-8"))   # estilos de simuladores y capítulos

PLANTILLA = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aprender computación cuántica</title>
<style>
:root {
  --fondo: #f6f7f9; --papel: #ffffff; --texto: #1c2430; --suave: #5b6675;
  --borde: #dfe3ea; --acento: #2f5fd0; --acento-suave: #e8eefc; --codigo: #f0f2f6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --fondo: #12161c; --papel: #1a2029; --texto: #e4e8ee; --suave: #9aa5b4;
    --borde: #2c3542; --acento: #8fb0ff; --acento-suave: #232f47; --codigo: #232a35;
  }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--fondo); color: var(--texto);
  font: 17px/1.65 "Segoe UI", system-ui, sans-serif; }
.marco { display: grid; grid-template-columns: 250px minmax(0, 1fr); min-height: 100vh; }
nav { background: var(--papel); border-right: 1px solid var(--borde); padding: 28px 16px;
  position: sticky; top: 0; height: 100vh; overflow-y: auto; }
nav .marca { font-weight: 700; font-size: 18px; line-height: 1.3; margin: 0 8px 20px; }
nav .marca small { display: block; font-weight: 400; color: var(--suave); font-size: 13px; margin-top: 4px; }
.enlaces a { display: block; padding: 9px 12px; margin-bottom: 2px; border-radius: 8px;
  color: var(--texto); text-decoration: none; font-size: 15.5px; }
.enlaces a:hover { background: var(--acento-suave); }
.enlaces a.activo { background: var(--acento-suave); color: var(--acento); font-weight: 600; }
.enlaces a.cerrado { color: var(--suave); }
.enlaces a.cerrado::after { content: " 🔒"; font-size: 12px; }
.enlaces a.hecho::after { content: " ✓"; font-weight: 700; }
.barra { margin: 22px 8px 0; font-size: 13px; color: var(--suave); }
.barra div { height: 8px; background: var(--borde); border-radius: 4px; overflow: hidden; margin-top: 6px; }
.barra i { display: block; height: 100%; width: 0; background: var(--acento); transition: width .3s; }
main { padding: 40px 48px 80px; }
section { max-width: 820px; margin: 0 auto; }
.js section { display: none; }
.js section.visible { display: block; }
h1 { font-size: 30px; line-height: 1.25; margin: 0 0 20px; text-wrap: balance; }
h2 { font-size: 22px; margin: 40px 0 12px; padding-top: 20px; border-top: 1px solid var(--borde); }
h3 { font-size: 18px; margin: 28px 0 8px; }
a { color: var(--acento); overflow-wrap: anywhere; }
code { font: 14.5px/1.5 Consolas, "Cascadia Mono", monospace; background: var(--codigo);
  padding: 2px 6px; border-radius: 5px; }
pre { background: var(--codigo); border: 1px solid var(--borde); border-radius: 10px;
  padding: 16px 18px; overflow-x: auto; }
pre code { background: none; padding: 0; }
.tabla { overflow-x: auto; margin: 16px 0; }
table { border-collapse: collapse; width: 100%; font-size: 15.5px; }
th, td { text-align: left; vertical-align: top; padding: 10px 12px; border-bottom: 1px solid var(--borde); }
th { color: var(--suave); font-weight: 600; font-size: 13.5px; text-transform: uppercase; letter-spacing: .04em; }
blockquote { margin: 16px 0; padding: 4px 18px; border-left: 4px solid var(--acento);
  background: var(--acento-suave); border-radius: 0 8px 8px 0; }
img { max-width: 100%; height: auto; border-radius: 10px; border: 1px solid var(--borde); margin: 8px 0; }
hr { border: 0; border-top: 1px solid var(--borde); margin: 32px 0; }
li { margin: 4px 0; }
li.tarea { list-style: none; margin-left: -22px; }
li.tarea label { display: flex; gap: 10px; align-items: baseline; cursor: pointer; }
li.tarea input { width: 17px; height: 17px; accent-color: var(--acento); flex: none; translate: 0 2px; }
li.tarea input:checked + span { color: var(--suave); text-decoration: line-through; }
.orden { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
.orden code { padding: 8px 12px; }
.opciones { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 8px 8px; }
.narra { margin: 0 8px 18px; padding-bottom: 18px; border-bottom: 1px solid var(--borde); }
.narra > button { width: 100%; padding: 9px 14px; font-weight: 600; border-color: var(--acento); color: var(--acento); }
#estudio-caja { margin: 0 8px 12px; padding: 10px; border: 1px solid var(--borde); border-radius: 10px; background: var(--fondo); }
#estudio-meta, #estudio-largo { font: inherit; font-size: 14px; padding: 6px 8px; border: 1px solid var(--borde);
  border-radius: 7px; background: var(--papel); color: var(--texto); }
#estudio-meta { width: 100%; }
.estudio-fila { display: flex; align-items: center; gap: 6px 8px; flex-wrap: wrap; margin-top: 8px; }
#estudio-reloj { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.1; }
#estudio-fase { font-size: 13.5px; color: var(--suave); }
#estudio-accion { border-color: var(--acento); color: var(--acento); font-weight: 600; }
#estudio-consejo { margin: 8px 0 0; font-size: 13.5px; line-height: 1.4; }
#estudio-cuenta { margin: 4px 0 0; font-size: 12.5px; color: var(--suave); }
#musica-caja { margin: 0 8px 8px; }
#musica-cual { width: 100%; padding: 6px 8px; font: inherit; font-size: 14px;
  border: 1px solid var(--borde); border-radius: 7px; background: var(--papel); color: var(--texto); }
#musica-credito { margin: 6px 0 0; font-size: 12.5px; line-height: 1.4; color: var(--suave); }
#musica-yt iframe { display: block; width: 100%; height: 200px; margin-top: 8px; border: 0; border-radius: 8px; }
#musica-vol { display: flex; align-items: center; gap: 6px; margin-top: 8px; }
#musica-vol button { padding: 7px 12px; }
#musica-nivel { flex: 1; text-align: center; font-size: 13.5px; color: var(--suave); font-variant-numeric: tabular-nums; }
#musica-nivel::before { content: "Volumen "; }
#voz-cual { width: calc(100% - 16px); margin: 0 8px 8px; padding: 6px 8px; font: inherit; font-size: 14px;
  border: 1px solid var(--borde); border-radius: 7px; background: var(--papel); color: var(--texto); }
.ico { width: 18px; height: 18px; flex: none; fill: currentColor; }
[hidden] { display: none !important; }
.narra > button.elegido { background: var(--acento-suave); }
.narra > div { display: flex; gap: 6px; margin-top: 8px; }
.narra > div button { padding: 7px 10px; }
#narra-pausa { flex: 1; }
button:disabled { opacity: .45; cursor: default; }
.leyendo { background: var(--acento-suave); box-shadow: 0 0 0 6px var(--acento-suave); border-radius: 4px; }
#musica.elegido, #voz.elegido, #estudio.elegido, #narra-pausa.elegido { background: var(--acento-suave); border-color: var(--acento); color: var(--acento); }
button { display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  font: inherit; font-size: 14px; padding: 6px 14px; border-radius: 7px; cursor: pointer;
  border: 1px solid var(--borde); background: var(--papel); color: var(--texto); }
button:hover { border-color: var(--acento); color: var(--acento); }
details { margin: 10px 0 8px; }
summary { cursor: pointer; color: var(--suave); }
textarea { width: 100%; font: inherit; padding: 12px; border-radius: 10px;
  border: 1px solid var(--borde); background: var(--papel); color: var(--texto); }
.nota { color: var(--suave); font-size: 15px; }
@media (max-width: 800px) {
  /* Celular: menú compacto y fijo arriba, secciones en una fila deslizable, narración fija abajo. */
  body { font-size: 16px; }
  .marco { display: block; }
  nav { position: sticky; top: 0; z-index: 6; height: auto; overflow: visible; padding: 8px 12px 6px;
    border-right: 0; border-bottom: 1px solid var(--borde); }
  .cabeza { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  nav .marca { margin: 0; font-size: 16px; }
  nav .marca small { display: none; }
  .opciones { margin: 0; flex-wrap: nowrap; }
  .opciones button { padding: 5px 9px; font-size: 13px; white-space: nowrap; }
  .enlaces { display: flex; gap: 6px; overflow-x: auto; margin: 8px -12px 0; padding: 0 12px 4px;
    scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  .enlaces::-webkit-scrollbar { display: none; }
  .enlaces a { flex: none; margin: 0; padding: 6px 12px; font-size: 14.5px; white-space: nowrap;
    border: 1px solid var(--borde); border-radius: 999px; }
  .enlaces a.activo { border-color: var(--acento); }
  .barra { margin: 4px 0 0; font-size: 0; }
  .barra span { display: none; }
  .barra div { height: 4px; margin-top: 0; }
  .narra { position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; margin: 0;
    padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); display: flex; gap: 6px; align-items: center;
    background: var(--papel); border-top: 1px solid var(--borde); border-bottom: 0; }
  .narra > button { flex: 1; width: auto; min-height: 44px; padding: 9px 6px; font-size: 13.5px; white-space: nowrap; }
  .narra > div { margin-top: 0; flex-wrap: nowrap; }
  .narra > div button { flex: none; min-width: 46px; min-height: 44px; padding: 9px 10px; }
  .narra .ico { width: 22px; height: 22px; }
  /* Música en una sola fila: lista, menos, porcentaje, más. El crédito va debajo, en pequeño. */
  #musica-caja { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; margin: 6px 0 0; }
  #musica-cual { flex: 1; width: auto; min-width: 0; height: 36px; padding: 4px 6px; }
  #musica-vol { flex: none; gap: 2px; margin: 0; }
  #musica-vol button { min-width: 36px; min-height: 36px; padding: 4px; }
  #musica-nivel { flex: none; min-width: 40px; font-size: 13px; }
  #musica-nivel::before { content: none; }
  #voz-cual { width: 100%; height: 36px; margin: 6px 0 0; padding: 4px 6px; }
  nav .marca { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #estudio-caja { margin: 6px 0 0; padding: 8px; }
  #estudio-meta, #estudio-largo { font-size: 16px; }
  #estudio-reloj { font-size: 22px; }
  #estudio-consejo { margin-top: 6px; }
  .estudio-fila { margin-top: 6px; }
  .estudio-fila button { min-height: 36px; }
  #musica-credito { flex-basis: 100%; margin: 0; font-size: 11.5px; line-height: 1.3; }
  /* El video queda flotando sobre la barra de narración, sin tapar el texto. */
  #musica-yt { position: fixed; right: 10px; bottom: calc(68px + env(safe-area-inset-bottom)); width: 200px; z-index: 6; }
  #musica-yt iframe { height: 120px; margin: 0; box-shadow: 0 4px 16px rgba(0, 0, 0, .35); }
  .opciones button { min-height: 36px; }
  .narra .largo { display: none; }
  main { padding: 20px 14px 90px; }
  section { scroll-margin-top: 120px; }
  .leyendo, .lab { scroll-margin-top: 110px; scroll-margin-bottom: 80px; }
  h1 { font-size: 24px; margin-bottom: 14px; }
  h2 { font-size: 19.5px; margin-top: 30px; padding-top: 16px; }
  h3 { font-size: 17px; }
  ul, ol { padding-left: 22px; }
  pre { padding: 12px; font-size: 13px; }
  th, td { padding: 8px 8px; }
  table { font-size: 14.5px; min-width: 460px; }
  /* Los gráficos no se encogen hasta ser ilegibles: se deslizan de lado. */
  p:has(> img) { overflow-x: auto; }
  p > img { min-width: 560px; }
}
@media (max-width: 480px) {
  /* Teléfono: los botones de arriba van solo con icono; el de estudio muestra el tiempo cuando corre. */
  #musica .txt, #voz .txt, #estudio.quieto .txt { display: none; }
  .opciones button { min-width: 40px; }
}
@media print { nav { display: none; } .marco { display: block; } .js section { display: block; } }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></symbol>
  <symbol id="i-stop" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></symbol>
  <symbol id="i-pausa" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></symbol>
  <symbol id="i-atras" viewBox="0 0 24 24"><path d="M6 6h2v12H6zM9.5 12l8.5 6V6z"/></symbol>
  <symbol id="i-adelante" viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></symbol>
  <symbol id="i-nota" viewBox="0 0 24 24"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></symbol>
  <symbol id="i-menos" viewBox="0 0 24 24"><path d="M5 11h14v2H5z"/></symbol>
  <symbol id="i-mas" viewBox="0 0 24 24"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></symbol>
  <symbol id="i-reloj" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/></symbol>
  <symbol id="i-voz" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></symbol>
</svg>
<div class="marco">
<nav>
  <div class="cabeza">
    <div class="marca">Computación cuántica<small>Plan para salir de los capítulos 1 y 2</small></div>
    <div class="opciones">
      <button id="musica" type="button" aria-pressed="false" title="Música de fondo">__I_nota__<span class="txt">Música</span></button>
      <button id="voz" type="button" aria-pressed="false" title="Voz que explica lo que pasa">__I_voz__<span class="txt">Voz</span></button>
      <button id="estudio" class="quieto" type="button" aria-expanded="false" title="Temporizador de estudio">__I_reloj__<span class="txt">Estudiar</span></button>
    </div>
  </div>
  <div id="estudio-caja" hidden>
    <input id="estudio-meta" type="text" maxlength="120" placeholder="Meta de este bloque" aria-label="Meta de este bloque de estudio">
    <div class="estudio-fila"><span id="estudio-reloj">20:00</span><span id="estudio-fase">Listo para empezar</span></div>
    <div class="estudio-fila">
      <button id="estudio-accion" type="button">Empezar</button>
      <button id="estudio-parar" type="button" hidden>Terminar</button>
      <select id="estudio-largo" aria-label="Duración del bloque" title="Duración del bloque">
        <option value="10">10 min</option><option value="20" selected>20 min</option><option value="25">25 min</option>
      </select>
    </div>
    <p id="estudio-consejo" aria-live="polite"></p>
    <p id="estudio-cuenta"></p>
  </div>
  <div id="musica-caja" hidden>
    <select id="musica-cual" aria-label="Elegir música" title="Elegir música">
      <option value="libre">Pistas tranquilas (sin internet)</option>
      <option value="compuesta">Música generada por la página</option>
      <option value="youtube">YouTube: mezcla para concentrarse</option>
      <option value="yt-badapple">YouTube: Bad Apple!!</option>
      <option value="yt-megalovania">YouTube: MEGALOVANIA (Undertale)</option>
    </select>
    <div id="musica-vol" hidden>
      <button id="musica-menos" type="button" title="Bajar el volumen de la música" aria-label="Bajar el volumen de la música">__I_menos__</button>
      <span id="musica-nivel" aria-live="polite" title="Volumen de la música">60%</span>
      <button id="musica-mas" type="button" title="Subir el volumen de la música" aria-label="Subir el volumen de la música">__I_mas__</button>
    </div>
    <p id="musica-credito"></p>
    <div id="musica-yt" hidden></div>
  </div>
  <select id="voz-cual" hidden aria-label="Elegir voz" title="Elegir voz"></select>
  <div class="narra">
    <button id="narrar" type="button" aria-pressed="false">__I_play__<span class="txt">Narración guiada</span></button>
    <div>
      <button id="narra-atras" type="button" title="Volver al párrafo anterior" aria-label="Atrás">__I_atras__</button>
      <button id="narra-pausa" type="button" aria-pressed="false" aria-label="Pausa" title="Pausar y continuar desde el mismo párrafo">__I_pausa__<span class="txt largo">Pausa</span></button>
      <button id="narra-adelante" type="button" title="Saltar al párrafo siguiente" aria-label="Adelante">__I_adelante__</button>
    </div>
  </div>
  <div class="enlaces">
  __MENU__
  </div>
  <div class="barra">Avance: <span id="avance">0 de 8 semanas</span><div><i id="barra"></i></div></div>
</nav>
<main>
__SECCIONES__
</main>
</div>
<script>
document.documentElement.classList.add("js");
// Cambia el icono y el texto de un botón del menú.
window.rotular = (boton, icono, texto) => {
  boton.querySelector("use").setAttribute("href", "#i-" + icono);
  boton.querySelector(".txt").textContent = texto;
};
const secciones = [...document.querySelectorAll("section")];
const enlaces = [...document.querySelectorAll(".enlaces a")];
// Prácticas: una página con requisito no se abre hasta completar su práctica (o saltarla a propósito).
const REQUISITOS = __REQUISITOS__;
function practica() {
  try { return JSON.parse(localStorage.getItem("cuantica-practica") || "{}") || {}; } catch (e) { return {}; }
}
// Devuelve la práctica que falta para abrir esa página, o null si está abierta.
window.cerrado = id => {
  const falta = REQUISITOS[id], p = practica();
  return falta && !(p.completas || {})[falta] && !(p.libre || {})[id] ? falta : null;
};
window.candados = () => enlaces.forEach(a => {
  const id = a.getAttribute("href").slice(1);
  a.classList.toggle("cerrado", !!window.cerrado(id));
  a.classList.toggle("hecho", !!(practica().completas || {})[id]);
  a.title = window.cerrado(id) ? "Se abre al aprobar la página anterior" : "";
});
const ALIAS = __ALIAS__;
function mostrar() {
  const id = location.hash.slice(1);
  if (ALIAS[id]) { location.replace("#" + ALIAS[id]); return; }
  const falta = window.cerrado(id);
  if (falta && !/[?&]guion\b/.test(location.search)) { location.replace("#" + falta); return; }
  const actual = secciones.find(s => s.id === id) || secciones[0];
  secciones.forEach(s => s.classList.toggle("visible", s === actual));
  enlaces.forEach(a => a.classList.toggle("activo", a.getAttribute("href") === "#" + actual.id));
  window.scrollTo(0, 0);
  const marcado = enlaces.find(a => a.classList.contains("activo"));
  if (marcado && marcado.parentElement.scrollWidth > marcado.parentElement.clientWidth)
    marcado.parentElement.scrollLeft = marcado.offsetLeft - marcado.parentElement.clientWidth / 2 + marcado.offsetWidth / 2;
}
addEventListener("hashchange", mostrar);
window.candados();
mostrar();

let datos = {};
try { datos = JSON.parse(localStorage.getItem("cuantica") || "{}"); } catch (e) {}
const guardar = () => { try { localStorage.setItem("cuantica", JSON.stringify(datos)); } catch (e) {} };
const casillas = [...document.querySelectorAll("input[data-id]")];
function avance() {
  const hechas = casillas.filter(c => c.checked).length;
  document.getElementById("avance").textContent = hechas + " de " + casillas.length + " semanas";
  document.getElementById("barra").style.width = (100 * hechas / casillas.length) + "%";
}
casillas.forEach(c => {
  c.checked = !!datos[c.dataset.id];
  c.addEventListener("change", () => { datos[c.dataset.id] = c.checked; guardar(); avance(); });
});
avance();
const notas = document.getElementById("notas");
notas.value = datos.notas || "";
notas.addEventListener("input", () => { datos.notas = notas.value; guardar(); });
document.querySelectorAll("button[data-copiar]").forEach(b => b.addEventListener("click", () => {
  navigator.clipboard.writeText(b.dataset.copiar).then(() => {
    b.textContent = "Copiado"; setTimeout(() => b.textContent = "Copiar", 1500);
  });
}));
</script>
</body>
</html>
"""

INDICE_AUDIO = AQUI / "audio" / "indice.json"     # lo crea generar_audio.py (narración grabada)
GRABADO = INDICE_AUDIO.read_text(encoding="utf-8") if INDICE_AUDIO.exists() else "{}"
GUIONES = "<script>window.GRABADO = " + GRABADO.strip() + ";</script>\n"
GUIONES += "".join("<script>" + (AQUI / nombre).read_text(encoding="utf-8") + "</script>\n"
                   for nombre in ("laboratorio.js", "practica.js", "juegos.js", "perfil.js", "capitulos.js", "musica.js", "voz.js", "narracion.js", "estudio.js"))
PLANTILLA = PLANTILLA.replace("</script>\n</body>", "</script>\n" + GUIONES + "</body>")
PLANTILLA = re.sub(r"__I_(\w+?)__", r'<svg class="ico" aria-hidden="true"><use href="#i-\1"/></svg>', PLANTILLA)
PLANTILLA = PLANTILLA.replace("__REQUISITOS__", json.dumps(REQUISITOS)).replace("__ALIAS__", json.dumps(ALIAS))
salida = PLANTILLA.replace("__MENU__", "\n  ".join(menu)).replace("__SECCIONES__", "\n".join(secciones))
(AQUI / "index.html").write_text(salida, encoding="utf-8")
print(f"index.html generado ({len(salida) // 1024} KB, {len(PAGINAS)} secciones)")
