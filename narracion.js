// Narración guiada (controles en el menú): lee en voz alta la página que se está viendo, bloque
// por bloque, resaltando lo que lee. Cuando llega a un simulador, ejecuta su recorrido y sigue.
//
// Dos formas de sonar:
//  - Grabada: si existe audio/<sección>.mp3 (lo crea generar_audio.py) se reproduce ese archivo.
//    Es audio normal, así que sigue sonando con el celular bloqueado; la página se pone al día
//    (resaltado y botones del simulador) según el segundo por el que va.
//  - Voz del navegador: si no hay grabación o el texto cambió desde que se grabó.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("narrar");
  const atras = document.getElementById("narra-atras"), adelante = document.getElementById("narra-adelante");
  const pausaBoton = document.getElementById("narra-pausa");
  if (!boton) return;
  const pausa = ms => new Promise(listo => setTimeout(listo, ms));
  const N = () => window.narrador;
  const GRABADO = window.GRABADO || {};

  let activo = false, lista = [], indice = 0, vuelta = 0, simulador = null, cortar = () => {};
  let pausado = false, reanudar = () => {};
  let candado = null, pidiendo = false, pausaSola = false;
  let pista = null, grab = null, marcas = [], labActual = null, hechos = 0, reloj;   // narración grabada

  function textoDe(el) {
    if (el.tagName === "TR") return [...el.cells].map(c => c.textContent.trim()).filter(Boolean).join(". ");
    return el.textContent.replace(/\s+/g, " ").trim();
  }

  // Con dos qubits "10" es un resultado de dos qubits: se lee "uno cero", no "diez".
  const conBits = el => !!el.closest("#cap4,#cap5,#cap6,#cap7,#practica2,#juegos");

  function bloques(seccion) {
    return [...seccion.querySelectorAll("h1,h2,h3,p,li,tr,.lab")].filter(el => {
      // Lo que cambia al responder (respuestas, avance del examen) no se narra: si no, la página
      // dejaría de coincidir con la grabación.
      if (el.closest("details,.lab-guia,.resp,.examen-estado,.examen-fin,.repaso-caja")) return false;
      if (el.matches(".lab")) return !!el.guia;
      if (el.closest(".lab")) return false;
      if (el.parentElement.closest("li,p,tr")) return false;      // ya se lee con su contenedor
      return textoDe(el).length > 0;
    });
  }

  // Huella del texto de una página: si cambia, la grabación ya no corresponde y no se usa.
  function huella(bloquesDe) {
    const texto = JSON.stringify(bloquesDe.map(el =>
      el.matches(".lab") ? el.guia.pasos.map(p => p.di || "#" + p.pulsa) : textoDe(el)));
    let h = 5381;
    for (let i = 0; i < texto.length; i++) h = (Math.imul(h, 33) ^ texto.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // En la grabación no se puede decir un resultado que sale al azar: se dice que se mire la pantalla.
  function sinAzar(texto) {
    if (texto.startsWith("100 mediciones"))
      return "100 mediciones, cada una partiendo de este mismo estado. Mira en la pantalla cuántas veces salió cada resultado.";
    if (texto.includes("al azar"))
      return "Salió un resultado al azar: míralo en la pantalla. El estado quedó en ese valor y la superposición se perdió.";
    return texto;
  }

  // Guion completo para grabar (lo usa generar_audio.py abriendo la página con ?guion).
  function guion() {
    const decir = (t, bits) => (N() ? N().paraVoz(t, bits) : t);
    const todo = {};
    document.querySelectorAll("main > section").forEach(seccion => {
      const bs = bloques(seccion);
      todo[seccion.id] = { h: huella(bs), clips: bs.map(el => {
        if (!el.matches(".lab")) return decir(textoDe(el), conBits(el));
        el.guia.reiniciar();
        const pasos = el.guia.pasos.map((p, k) => {
          if (p.di) return decir(p.di, true);
          el.guia.aplicar(k);
          return decir(sinAzar(el.querySelector(".lab-msg").textContent), true);
        });
        el.guia.reiniciar();
        return pasos;
      }) };
    });
    return todo;
  }
  if (/[?&]guion\b/.test(location.search)) {
    const caja = document.createElement("pre");
    caja.id = "guion";
    caja.textContent = JSON.stringify(guion());
    document.body.append(caja);
    return;
  }

  // Con la voz del navegador, pide al celular que no apague la pantalla: bloqueada, se corta.
  // (Solo funciona en páginas https.) Con la narración grabada no hace falta.
  function vigilia() {
    const hace = activo && !grab && !pausado && !document.hidden;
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

  // ---------- Narración grabada ----------
  const inicioDe = b => (Array.isArray(b) ? b[0] : b);

  // Pone la página al día con el segundo por el que va el audio.
  function sincronizar() {
    if (!activo || !grab) return;
    const t = pista.currentTime + 0.05;
    let i = 0;
    while (i + 1 < grab.b.length && inicioDe(grab.b[i + 1]) <= t) i++;
    const el = lista[i], esLab = el.matches(".lab");
    if (i !== indice) {
      document.querySelectorAll(".leyendo").forEach(x => x.classList.remove("leyendo"));
      indice = i;
      if (!esLab) el.classList.add("leyendo");
      el.scrollIntoView({ behavior: "smooth", block: esLab ? "start" : "center" });
    }
    if (esLab) {
      const tiempos = grab.b[i];
      let k = 0;
      while (k < tiempos.length && tiempos[k] <= t) k++;
      if (labActual !== el || k < hechos) { el.guia.reiniciar(); labActual = el; hechos = 0; }
      while (hechos < k) el.guia.aplicar(hechos++);
    }
  }

  function soltarGrabado() {
    clearInterval(reloj);
    if (pista) pista.pause();
    if (N()) N().silenciar(false);
    grab = null;
    labActual = null;
  }

  // Si el archivo no está o no se puede reproducir, sigue con la voz del navegador.
  function alFallar(id) {
    if (!activo || !grab) return;
    delete GRABADO[id];
    soltarGrabado();
    limpiar();
    indice = 0;
    correrVoz();
  }

  function correrGrabado(id) {
    grab = GRABADO[id];
    indice = -1;
    labActual = null;
    marcas = [];                                       // puntos a los que saltan Atrás y Adelante
    grab.b.forEach((b, i) => {
      if (!Array.isArray(b)) marcas.push(b);
      else b.forEach((t, k) => { if (k === 0 || lista[i].guia.pasos[k].di) marcas.push(t); });
    });
    if (!pista) {
      pista = document.createElement("audio");
      pista.preload = "auto";
      document.body.append(pista);
      pista.addEventListener("timeupdate", sincronizar);
      pista.addEventListener("ended", detener);
      pista.addEventListener("error", () => alFallar(pista.dataset.seccion));
      // Pausa o reanudación hechas desde fuera (pantalla de bloqueo, auriculares).
      pista.addEventListener("pause", () => { if (activo && grab && !pausado && !pista.ended) { pausado = true; pintar(); } });
      pista.addEventListener("play", () => { if (activo && grab && pausado) { pausado = false; pintar(); } });
    }
    if (N()) N().silenciar(true);                      // los botones del simulador no hablan encima
    pista.dataset.seccion = id;
    if (pista.getAttribute("src") !== grab.a) pista.src = grab.a;
    else pista.currentTime = 0;
    pista.play().catch(e => { if (e && e.name !== "AbortError") alFallar(id); });
    if ("mediaSession" in navigator && window.MediaMetadata) {
      const titulo = lista[0] ? textoDe(lista[0]) : "Narración";
      navigator.mediaSession.metadata = new MediaMetadata({ title: titulo, artist: "Aprender computación cuántica" });
    }
    reloj = setInterval(sincronizar, 200);
    sincronizar();
  }

  // ---------- Controles ----------
  function alternarPausa() {
    if (!activo) return;
    pausado = !pausado;
    if (grab) {                       // la grabación continúa en el mismo segundo
      pausado ? pista.pause() : pista.play().catch(() => {});
    } else if (pausado) {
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
    if (grab) soltarGrabado();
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
    if (grab) {
      const t = pista.currentTime;
      const destino = cuanto > 0 ? marcas.find(m => m > t + 0.1)
                                 : [...marcas].reverse().find(m => m < t - 2) || 0;
      if (destino == null) { detener(); return; }
      pista.currentTime = destino;
      sincronizar();
      return;
    }
    indice = Math.max(0, indice + cuanto);
    vuelta++;                         // invalida el bloque en curso
    if (N()) N().callar();
    limpiar();
    cortar();
    if (pausado) marcar();
  }

  async function correrVoz() {
    if (N()) N().activar();
    pintar();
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
        trabajo = Promise.all([N() ? N().leer(texto, conBits(el)) : Promise.resolve(),
          pausa(N() && N().activa() ? 350 : Math.max(1500, texto.length * 55))]);
      }
      await Promise.race([trabajo, corte]);
      if (mia !== vuelta) continue;   // saltaron o detuvieron: el índice ya está donde debe
      el.classList.remove("leyendo");
      simulador = null;
      indice++;
    }
    if (activo && !grab) detener();
  }

  function correr() {
    if (window.detenerGuia) window.detenerGuia();
    const seccion = document.querySelector("main > section.visible") || document.querySelector("main > section");
    lista = bloques(seccion);
    indice = 0;
    activo = true;
    window.detenerGuia = detener;
    const g = GRABADO[seccion.id];
    if (g && g.b.length === lista.length && g.h === huella(lista)) correrGrabado(seccion.id);
    pintar();
    if (!grab) correrVoz();
  }

  boton.addEventListener("click", () => (activo ? detener() : correr()));
  atras.addEventListener("click", () => saltar(-1));
  pausaBoton.addEventListener("click", () => { pausaSola = false; alternarPausa(); });
  adelante.addEventListener("click", () => saltar(1));
  // Con la voz del navegador, si bloquean el celular o cambian de aplicación la voz se corta:
  // se pausa sola en ese párrafo y continúa al volver. La grabación sigue sonando.
  document.addEventListener("visibilitychange", () => {
    if (!activo) return;
    if (grab) { if (!document.hidden) sincronizar(); return; }
    if (document.hidden && !pausado) { pausaSola = true; alternarPausa(); }
    else if (!document.hidden && pausado && pausaSola) { pausaSola = false; alternarPausa(); }
    else vigilia();
  });
  addEventListener("hashchange", detener);
  pintar();
})();
