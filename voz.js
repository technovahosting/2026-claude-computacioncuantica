// Voz que explica lo que pasa en el laboratorio. Usa la voz en español del propio navegador
// (Web Speech API): no hay archivos de audio ni servicios externos.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("voz");
  if (!boton) return;
  if (!("speechSynthesis" in window)) { boton.hidden = true; return; }

  let activa = false, voz = null, muda = false;
  const lista = document.getElementById("voz-cual");
  const HOMBRE = /ra[uú]l|pablo|jorge|diego|[aá]lvaro|juan|carlos|enrique|miguel|andr[eé]s|(?<!fe)male/i;
  const recordada = () => { try { return localStorage.getItem("cuantica-voz"); } catch (e) { return null; } };

  // Orden: primero las voces de mujer (por nombre), luego por país. Si el usuario eligió una, esa.
  function elegirVoz() {
    const voces = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("es"));
    const preferida = ["es-mx", "es-us", "es-419", "es-bo", "es-ar", "es-co", "es-es"];
    const orden = v => {
      const i = preferida.indexOf(v.lang.toLowerCase().replace("_", "-"));
      return (HOMBRE.test(v.name) ? 100 : 0) + (i < 0 ? preferida.length : i);
    };
    voces.sort((a, b) => orden(a) - orden(b));
    voz = voces.find(v => v.name === recordada()) || voces[0] || null;
    if (!lista) return;
    lista.replaceChildren(...voces.map(v => {
      const o = document.createElement("option");
      o.value = v.name;
      o.textContent = v.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\)/, "") +
        (v.name.includes(v.lang) ? "" : " · " + v.lang);
      o.selected = v === voz;
      return o;
    }));
    lista.hidden = !activa || voces.length < 2;
  }
  elegirVoz();
  speechSynthesis.addEventListener("voiceschanged", elegirVoz);
  if (lista) lista.addEventListener("change", () => {
    try { localStorage.setItem("cuantica-voz", lista.value); } catch (e) {}
    elegirVoz();
    decir("Esta es la voz elegida.");
  });

  // Adapta el texto de pantalla para que se lea bien en voz alta.
  // bits = true en el laboratorio: "01" se lee "cero uno" y no "uno".
  const SOLO = "(?<![\\d.,])", SIGUE = "(?![.,]?\\d| ve[cz]| %)";
  const PAR = new RegExp(SOLO + "\\b([01])([01])\\b" + SIGUE, "g");
  const CERO = new RegExp(SOLO + "\\b0\\b" + SIGUE, "g"), UNO = new RegExp(SOLO + "\\b1\\b" + SIGUE, "g");
  const paraVoz = (t, bits) => (bits ? t.replace(PAR, "$1 $2").replace(CERO, "cero").replace(UNO, "uno") : t)
    .replace(/https?:\/\/\S+/g, "enlace en pantalla")
    .replace(/\|([^|>\s]+)>/g, "ket $1")
    .replace(/⊗/g, " tensor ").replace(/√/g, "raíz de ").replace(/²/g, " al cuadrado").replace(/†/g, " daga")
    .replace(/[«»]/g, "")
    .replace(/·/g, ", ")
    .replace(/→/g, ", entonces, ")
    .replace(/f\(x\)/g, "efe de equis")
    .replace(/\bCNOT\b/g, "ce not")
    .replace(/\bq0\b/g, "q cero")
    .replace(/\bq1\b/g, "q uno");

  let pendiente = Promise.resolve();          // termina cuando acaba la frase en curso

  let lectura = 0;

  function decir(texto, bits) {
    if (!activa || muda || !texto) return (pendiente = Promise.resolve());
    speechSynthesis.cancel();                 // si pulsan rápido, se queda con lo último
    const frase = new SpeechSynthesisUtterance(paraVoz(texto, bits));
    frase.lang = voz ? voz.lang : "es-ES";
    if (voz) frase.voice = voz;
    frase.rate = 1.05;
    pendiente = new Promise(listo => {
      frase.onend = frase.onerror = listo;
      setTimeout(listo, 5000 + texto.length * 110);   // por si el navegador no avisa del final
    });
    speechSynthesis.speak(frase);
    return pendiente;
  }

  // Texto largo: frase por frase (algunos navegadores cortan las frases muy largas).
  async function leer(texto, bits) {
    const mia = ++lectura;
    for (const trozo of texto.split(/(?<=[.!?:;])\s+/)) {
      if (mia !== lectura || !activa) return;
      await decir(trozo, bits);
    }
  }

  function poner(valor) {
    activa = valor;
    boton.setAttribute("aria-pressed", activa);
    boton.classList.toggle("elegido", activa);
    if (!activa) speechSynthesis.cancel();
    if (lista) lista.hidden = !activa || lista.options.length < 2;
  }

  boton.addEventListener("click", () => {
    poner(!activa);
    if (activa) decir("Voz activada. Pulsa una puerta del laboratorio y te cuento qué pasó.");
  });
  addEventListener("pagehide", () => speechSynthesis.cancel());

  window.narrador = {
    decir, leer, paraVoz,
    fin: () => pendiente,
    activa: () => activa,
    activar: () => { if (!activa) poner(true); },
    callar: () => { lectura++; speechSynthesis.cancel(); },
    silenciar: valor => { muda = valor; if (muda) { lectura++; speechSynthesis.cancel(); } },   // mientras suena la narración grabada
  };
})();
