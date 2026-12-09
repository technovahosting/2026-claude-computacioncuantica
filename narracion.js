// Botón "Narración guiada" en todas las páginas: lee la página en voz alta, bloque por bloque,
// resaltando lo que lee. Cuando llega a un simulador, ejecuta su recorrido guiado y sigue.
(function () {
  if (typeof document === "undefined") return;
  const pausa = ms => new Promise(listo => setTimeout(listo, ms));
  const N = () => window.narrador;

  function textoDe(el) {
    if (el.tagName === "TR") return [...el.cells].map(c => c.textContent.trim()).filter(Boolean).join(". ");
    return el.textContent.replace(/\s+/g, " ").trim();
  }

  document.querySelectorAll("main > section").forEach(seccion => {
    const titulo = seccion.querySelector("h1");
    if (!titulo) return;
    const barra = document.createElement("div"), boton = document.createElement("button");
    barra.className = "narra";
    boton.type = "button";
    boton.textContent = "▶ Narración guiada";
    barra.append(boton);
    titulo.after(barra);
    let turno = 0, simulador = null;

    function bloques() {
      return [...seccion.querySelectorAll("h1,h2,h3,p,li,tr,.lab")].filter(el => {
        if (el.closest(".narra,details,.lab-guia")) return false;
        if (el.matches(".lab")) return !!el.guia;
        if (el.closest(".lab")) return false;
        if (el.parentElement.closest("li,p,tr")) return false;      // ya se lee con su contenedor
        return textoDe(el).length > 0;
      });
    }

    function detener() {
      turno++;
      if (N()) N().callar();
      if (simulador) { simulador.guia.detener(); simulador = null; }
      seccion.querySelectorAll(".leyendo").forEach(el => el.classList.remove("leyendo"));
      delete boton.dataset.activo;
      boton.textContent = "▶ Narración guiada";
      if (window.detenerGuia === detener) window.detenerGuia = null;
    }

    async function correr() {
      if (window.detenerGuia) window.detenerGuia();
      window.detenerGuia = detener;
      const yo = ++turno;
      boton.dataset.activo = "1";
      boton.textContent = "■ Detener narración";
      if (N()) N().activar();
      for (const el of bloques()) {
        if (el.matches(".lab")) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          simulador = el;
          await el.guia.correr(true);
          if (yo !== turno) return;
          simulador = null;
          await pausa(700);
        } else {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("leyendo");
          const texto = textoDe(el);
          await Promise.all([N() ? N().leer(texto) : Promise.resolve(),
            pausa(N() && N().activa() ? 350 : Math.max(1500, texto.length * 55))]);
          el.classList.remove("leyendo");
        }
        if (yo !== turno) return;
      }
      detener();
    }

    boton.addEventListener("click", () => (boton.dataset.activo ? detener() : correr()));
  });

  addEventListener("hashchange", () => { if (window.detenerGuia) window.detenerGuia(); });
})();
