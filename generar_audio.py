"""Graba la narración de cada página en audio/<sección>.mp3 (para que suene con el celular bloqueado).

Uso:  python generar_audio.py            (voz por defecto)
      python generar_audio.py es-BO-SofiaNeural

Pasos que hace:
  1. Regenera index.html y lo abre con Chrome sin ventana (index.html?guion) para obtener el
     guion exacto que lee la narración, incluidos los recorridos de los simuladores.
  2. Convierte cada párrafo en voz con edge-tts (voces neuronales de Microsoft; necesita
     internet y envía a ese servicio el texto de las páginas, que es público).
  3. Une los párrafos de cada página en un solo mp3 y anota en audio/indice.json en qué
     segundo empieza cada uno.
  4. Vuelve a generar index.html con ese índice dentro.

Los párrafos ya grabados se guardan en .cache-voz/ y no se vuelven a pedir.
Requiere:  pip install edge-tts   y Google Chrome (o la variable CHROME con su ruta).
"""
import asyncio
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import edge_tts

AQUI = Path(__file__).parent
VOZ = sys.argv[1] if len(sys.argv) > 1 else "es-MX-DaliaNeural"
CACHE = AQUI / ".cache-voz"
AUDIO = AQUI / "audio"

BITRATES = {  # kbit/s por índice, capa III
    1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
}
FRECUENCIAS = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def chrome():
    candidatos = [os.environ.get("CHROME"), shutil.which("chrome"), shutil.which("google-chrome"),
                  r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                  r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
                  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    for c in candidatos:
        if c and Path(c).exists():
            return c
    sys.exit("No encuentro Chrome. Indica su ruta en la variable de entorno CHROME.")


def leer_guion():
    subprocess.run([sys.executable, str(AQUI / "generar_html.py")], check=True)
    url = (AQUI / "index.html").resolve().as_uri() + "?guion"
    dom = subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--virtual-time-budget=5000",
                          "--dump-dom", url], capture_output=True, check=True).stdout.decode("utf-8")
    m = re.search(r'<pre id="guion">(.*?)</pre>', dom, re.S)
    if not m:
        sys.exit("La página no devolvió el guion.")
    return json.loads(html.unescape(m.group(1)))


def para_grabar(texto):
    """Ajustes de pronunciación para esta voz."""
    texto = re.sub(r"(\d)\.(\d)", r"\1,\2", texto)          # 0.707 -> 0,707 ("cero coma...")
    return texto.strip()


def tramas(datos):
    """Devuelve (solo las tramas mp3, segundos). Quita etiquetas ID3 y cualquier resto."""
    i = 0
    if datos[:3] == b"ID3":
        i = 10 + ((datos[6] & 127) << 21 | (datos[7] & 127) << 14 | (datos[8] & 127) << 7 | (datos[9] & 127))
    ini, segundos = None, 0.0
    while i + 4 <= len(datos):
        if datos[i] != 0xFF or datos[i + 1] & 0xE0 != 0xE0:
            if ini is None:
                i += 1
                continue
            break
        version, capa = (datos[i + 1] >> 3) & 3, (datos[i + 1] >> 1) & 3
        ib, ifr, relleno = datos[i + 2] >> 4, (datos[i + 2] >> 2) & 3, (datos[i + 2] >> 1) & 1
        if version == 1 or capa != 1 or ib in (0, 15) or ifr == 3:
            if ini is None:
                i += 1
                continue
            break
        frec = FRECUENCIAS[version][ifr]
        kbps = BITRATES[1 if version == 3 else 2][ib]
        largo = (144 if version == 3 else 72) * kbps * 1000 // frec + relleno
        if ini is None:
            ini = i
        segundos += (1152 if version == 3 else 576) / frec
        i += largo
    if ini is None:
        return b"", 0.0
    return datos[ini:min(i, len(datos))], segundos


async def grabar(texto, turno):
    texto = para_grabar(texto)
    if not re.search(r"\w", texto):
        return b""
    archivo = CACHE / (hashlib.sha1((VOZ + "\n" + texto).encode("utf-8")).hexdigest() + ".mp3")
    if not archivo.exists():
        async with turno:
            for intento in range(4):
                try:
                    await edge_tts.Communicate(texto, VOZ).save(str(archivo) + ".tmp")
                    os.replace(str(archivo) + ".tmp", archivo)
                    break
                except Exception as error:                # red o servicio: reintenta
                    if intento == 3:
                        raise
                    print("  reintento:", type(error).__name__)
                    await asyncio.sleep(2 + 3 * intento)
    return archivo.read_bytes()


async def principal():
    guion = leer_guion()
    CACHE.mkdir(exist_ok=True)
    AUDIO.mkdir(exist_ok=True)
    turno = asyncio.Semaphore(4)
    indice, total = {}, 0.0
    for seccion, datos in guion.items():
        planos = [t for clip in datos["clips"] for t in (clip if isinstance(clip, list) else [clip])]
        sonidos = iter(await asyncio.gather(*(grabar(t, turno) for t in planos)))
        salida, t, bloques = bytearray(), 0.0, []
        for clip in datos["clips"]:
            tiempos = []
            for _ in (clip if isinstance(clip, list) else [clip]):
                trozo, dura = tramas(next(sonidos))
                tiempos.append(round(t, 2))
                salida += trozo
                t += dura
            bloques.append(tiempos if isinstance(clip, list) else tiempos[0])
        (AUDIO / f"{seccion}.mp3").write_bytes(salida)
        indice[seccion] = {"h": datos["h"], "a": f"audio/{seccion}.mp3", "d": round(t, 2), "b": bloques}
        total += t
        print(f"audio/{seccion}.mp3  {t / 60:5.1f} min  {len(salida) / 1e6:5.2f} MB  {len(planos)} párrafos")
    (AUDIO / "indice.json").write_text(json.dumps(indice, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Total: {total / 60:.1f} min con la voz {VOZ}")
    subprocess.run([sys.executable, str(AQUI / "generar_html.py")], check=True)


if __name__ == "__main__":
    asyncio.run(principal())
