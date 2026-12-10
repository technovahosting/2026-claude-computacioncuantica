// Narración guiada (controles en el menú, debajo de la voz): lee en voz alta la página que se está
// viendo, bloque por bloque, resaltando lo que lee. Cuando llega a un simulador, ejecuta su
// recorrido guiado y sigue. "Atrás" y "Adelante" saltan al bloque anterior o al siguiente;
// "Pausa" se detiene y "Continuar" retoma desde el mismo bloque.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("narrar");
  const atras = document.getElementById("narra-atras"), adelante = document.getElementById("narra-adelante");
  const pausaBoton = document.getElementById("narra-pausa");
  if (!boton) return;
  const pausa = ms => new Promise(listo => setTimeout(listo, ms));
  const N = () => window.narrador;

  let activo = false, lista = [], indice = 0, vuelta = 0, simulador = null, cortar = () => {};
  let pausado = false, reanudar = () => {};
  let candado = null, pidiendo = false, pausaSola = false;

  // Mientras narra, pide al celular que no apague la pantalla: con la pantalla bloqueada el
  // navegador corta la voz. (Solo funciona en páginas https; el navegador lo suelta al salir.)
  function vigilia() {
    const hace = activo && !pausado && !document.hidden;
    if (!hace) {
      if (candado) { candado.release().catch(() => {}); candado = null; }
    } else if (!candado && !pidiendo && navigator.wakeLock) {
      pidiendo = true;
      navigator.wakeLock.request("screen").then(c => {
        pidiendo = false;
        candado = c;
        c.addEventListener("release", () => { if (candado === c) candado = null; });
        vigilia();                    // por si se detuvo mientras se pedía
      }, () => { pidiendo = false; });
    }
  }

  function textoDe(el) {
    if (el.tagName === "TR") return [...el.cells].map(c => c.textContent.trim()).filter(Boolean).join(". ");
    return el.textContent.replace(/\s+/g, " ").trim();
  }

  function bloques(seccion) {
    return [...seccion.querySelectorAll("h1,h2,h3,p,li,tr,.lab")].filter(el => {
      if (el.closest("details,.lab-guia")) return false;
      if (el.matches(".lab")) return !!el.guia;
      if (el.closest(".lab")) return false;
      if (el.parentElement.closest("li,p,tr")) return false;      // ya se lee con su contenedor
      return textoDe(el).length > 0;
    });
  }

  function limpiar() {
    document.querySelectorAll(".leyendo").forEach(el => el.classList.remove("leyendo"));
    if (simulador) { simulador.guia.detener(); simulador = null; }
  }

  function pintar() {
    window.rotular(boton, activo ? "stop" : "play", activo ? "Detener narración" : "Narración guiada");
    boton.classList.toggle("elegido", activo);
    boton.setAttribute("aria-pressed", activo);
    atras.disabled = adelante.disabled = pausaBoton.disabled = !activo;
    window.rotular(pausaBoton, pausado ? "play" : "pausa", pausado ? "Continuar" : "Pausa");
    pausaBoton.setAttribute("aria-label", pausado ? "Continuar" : "Pausa");
    pausaBoton.classList.toggle("elegido", pausado);
    pausaBoton.setAttribute("aria-pressed", pausado);
    vigilia();
  }

  // Deja marcado (sin leer) el bloque donde está la narración.
  function marcar() {
    const el = lista[indice];
    if (!el) return;
    if (!el.matches(".lab")) el.classList.add("leyendo");
    el.scrollIntoView({ behavior: "smooth", block: el.matches(".lab") ? "start" : "center" });
  }

  function alternarPausa() {
    if (!activo) return;
    pausado = !pausado;
    if (pausado) {
      vuelta++;                       // corta el bloque en curso; al continuar se repite desde su inicio
      if (N()) N().callar();
      limpiar();
      cortar();
      marcar();
    } else {
      limpiar();
      reanudar();
    }
    pintar();
  }

  function detener() {
    if (!activo) return;
    activo = false;
    pausado = false;
    pausaSola = false;
    reanudar();
    vuelta++;
    if (N()) N().callar();
    limpiar();
    cortar();
    pintar();
    if (window.detenerGuia === detener) window.detenerGuia = null;
  }

  function saltar(cuanto) {
    if (!activo) return;
    indice = Math.max(0, indice + cuanto);
    vuelta++;                         // invalida el bloque en curso
    if (N()) N().callar();
    limpiar();
    cortar();
    if (pausado) marcar();
  }

  async function correr() {
    if (window.detenerGuia) window.detenerGuia();
    const seccion = document.querySelector("main > section.visible") || document.querySelector("main > section");
    lista = bloques(seccion);
    indice = 0;
    activo = true;
    window.detenerGuia = detener;
    pintar();
    if (N()) N().activar();
    while (activo && indice < lista.length) {
      if (pausado) { await new Promise(listo => (reanudar = listo)); continue; }
      const el = lista[indice], mia = ++vuelta;
      const corte = new Promise(listo => (cortar = listo));
      let trabajo;
      if (el.matches(".lab")) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        simulador = el;
        trabajo = el.guia.correr(true).then(() => pausa(700));
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("leyendo");
        const texto = textoDe(el);
        trabajo = Promise.all([N() ? N().leer(texto) : Promise.resolve(),
          pausa(N() && N().activa() ? 350 : Math.max(1500, texto.length * 55))]);
      }
      await Promise.race([trabajo, corte]);
      if (mia !== vuelta) continue;   // saltaron o detuvieron: el índice ya está donde debe
      el.classList.remove("leyendo");
      simulador = null;
      indice++;
    }
    if (activo) detener();
  }

  boton.addEventListener("click", () => (activo ? detener() : correr()));
  atras.addEventListener("click", () => saltar(-1));
  pausaBoton.addEventListener("click", () => { pausaSola = false; alternarPausa(); });
  // Si bloquean el celular o cambian de aplicación, la voz se corta: se pausa sola en ese párrafo
  // y continúa al volver.
  document.addEventListener("visibilitychange", () => {
    if (!activo) return;
    if (document.hidden && !pausado) { pausaSola = true; alternarPausa(); }
    else if (!document.hidden && pausado && pausaSola) { pausaSola = false; alternarPausa(); }
    else vigilia();
  });
  adelante.addEventListener("click", () => saltar(1));
  addEventListener("hashchange", detener);
  pintar();
})();
