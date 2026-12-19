// Capítulos: cada uno dura unos 4 minutos de narración y termina en un examen corto.
// El siguiente capítulo (o práctica) queda cerrado hasta acertar todas las preguntas del examen
// (ver REQUISITOS en generar_html.py). Lo aprobado se guarda en el navegador ("cuantica-practica",
// lo mismo que las prácticas). Arriba de cada capítulo hay botones para escucharlo y poner música.
(function () {
  if (typeof document === "undefined") return;

  function leer() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem("cuantica-practica") || "{}") || {}; } catch (e) {}
    d.hechos = d.hechos || {}; d.completas = d.completas || {}; d.libre = d.libre || {};
    return d;
  }
  function guardar(d) {
    try { localStorage.setItem("cuantica-practica", JSON.stringify(d)); } catch (e) {}
    if (window.candados) window.candados();
  }
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };

  // Botones de arriba: narrar el capítulo y música de fondo (usan los mismos botones del menú).
  document.querySelectorAll(".cap-escuchar").forEach(caja => {
    const narrar = crear("button", "principal", "▶ Escuchar el capítulo");
    narrar.type = "button";
    narrar.title = "La narración lee el capítulo y maneja los simuladores sola";
    narrar.addEventListener("click", () => {
      const menu = document.getElementById("narrar");
      if (menu && menu.getAttribute("aria-pressed") !== "true") menu.click();
    });
    const musica = crear("button", "", "♪ Música de fondo");
    musica.type = "button";
    musica.title = "Música tranquila mientras escuchas (elige la pista en el menú)";
    musica.addEventListener("click", () => {
      const menu = document.getElementById("musica");
      if (menu) menu.click();
    });
    caja.append(narrar, musica);
  });

  document.querySelectorAll(".examen").forEach(examen => {
    const cap = examen.dataset.cap, sigue = examen.dataset.sigue, titulo = examen.dataset.titulo;
    const preguntas = [...examen.querySelectorAll(".pregunta")];
    const estado = crear("p", "examen-estado"), fin = crear("div", "examen-fin");
    estado.setAttribute("aria-live", "polite");
    examen.append(estado, fin);
    const bien = new Set();

    function pintar() {
      const aprobado = !!leer().completas[cap];
      estado.textContent = aprobado ? "" : "Llevas " + bien.size + " de " + preguntas.length +
        " respuestas correctas. Acierta todas para abrir " + titulo + ".";
      estado.hidden = aprobado;
      fin.hidden = !aprobado;
      fin.replaceChildren();
      if (aprobado) {
        const a = crear("a", "", "Sigue con " + titulo + " →");
        a.href = "#" + sigue;
        fin.append(crear("strong", "", "Capítulo aprobado. "), a);
      }
    }

    examen.addEventListener("respuesta", e => {
      const caja = e.target;
      caja.classList.toggle("ok", e.detail.bien);
      e.detail.bien ? bien.add(caja) : bien.delete(caja);
      if (bien.size === preguntas.length) {
        const d = leer();
        if (!d.completas[cap]) {
          d.completas[cap] = true;
          guardar(d);
          if (window.narrador) window.narrador.decir("Capítulo aprobado. Ya puedes seguir con " + titulo + ".");
        }
      }
      pintar();
    });
    addEventListener("hashchange", pintar);
    pintar();
  });
})();
