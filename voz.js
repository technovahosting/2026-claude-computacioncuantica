// Voz que explica lo que pasa en el laboratorio. Usa la voz en español del propio navegador
// (Web Speech API): no hay archivos de audio ni servicios externos.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("voz");
  if (!boton) return;
  if (!("speechSynthesis" in window)) { boton.hidden = true; return; }

  let activa = false, voz = null;

  function elegirVoz() {
    const voces = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith("es"));
    const preferida = ["es-mx", "es-us", "es-419", "es-bo", "es-ar", "es-co", "es-es"];
    voces.sort((a, b) => orden(a) - orden(b));
    function orden(v) {
      const i = preferida.indexOf(v.lang.toLowerCase().replace("_", "-"));
      return i < 0 ? preferida.length : i;
    }
    voz = voces[0] || null;
  }
  elegirVoz();
  speechSynthesis.addEventListener("voiceschanged", elegirVoz);

  // Adapta el texto de pantalla para que se lea bien en voz alta.
  const paraVoz = t => t
    .replace(/[«»]/g, "")
    .replace(/·/g, ", ")
    .replace(/→/g, ", entonces, ")
    .replace(/f\(x\)/g, "efe de equis")
    .replace(/\bCNOT\b/g, "ce not")
    .replace(/\bq0\b/g, "q cero")
    .replace(/\bq1\b/g, "q uno")
    .replace(/\b([01])([01])\b(?! ve[cz]| %)/g, "$1 $2")
    .replace(/\b0\b(?! ve[cz]| %)/g, "cero")
    .replace(/\b1\b(?! ve[cz]| %)/g, "uno");

  let pendiente = Promise.resolve();          // termina cuando acaba la frase en curso

  function decir(texto) {
    if (!activa || !texto) return (pendiente = Promise.resolve());
    speechSynthesis.cancel();                 // si pulsan rápido, se queda con lo último
    const frase = new SpeechSynthesisUtterance(paraVoz(texto));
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

  function poner(valor) {
    activa = valor;
    boton.setAttribute("aria-pressed", activa);
    boton.textContent = activa ? "Voz activada" : "Activar voz";
    boton.classList.toggle("elegido", activa);
    if (!activa) speechSynthesis.cancel();
  }

  boton.addEventListener("click", () => {
    poner(!activa);
    if (activa) decir("Voz activada. Pulsa una puerta del laboratorio y te cuento qué pasó.");
  });
  addEventListener("pagehide", () => speechSynthesis.cancel());

  window.narrador = {
    decir, paraVoz,
    fin: () => pendiente,
    activa: () => activa,
    activar: () => { if (!activa) poner(true); },
    callar: () => speechSynthesis.cancel(),
  };
})();
