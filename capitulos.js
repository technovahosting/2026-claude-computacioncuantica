// Capítulos con examen (mismo archivo en todos los cursos; viene de 2026-claude-computacioncuantica).
//
// Cada capítulo dura unos 5 minutos de narración y termina en un examen corto. El siguiente capítulo
// queda cerrado hasta acertar todas las preguntas. Si fallas una, la respuesta explica por qué y
// ofrece un repaso: lleva a la parte del capítulo que lo explica, o lo vuelve a narrar.
//
// Marcado que usa (lo arma generar_html.py / capitulos.py, o se escribe a mano):
//   <div class="cap-escuchar"></div>                               botones Escuchar y Música
//   <div class="examen" data-cap="id" data-sigue="id" data-titulo="Título del siguiente">
//     <div class="pregunta" data-correcta="B" data-opciones="A|B|C" data-bien="..." data-mal="..."
//          data-repaso="Texto de un título del capítulo"><p>Pregunta</p></div>
//   </div>
// Configuración (opcional): window.CAPITULOS = { clave: "curso-practica", requisitos: {id: idPrevio} }.
// Si la página ya trae su propio sistema de candados (window.cerrado), solo se guarda lo aprobado.
(function () {
  if (typeof document === "undefined") return;
  const CONF = window.CAPITULOS || {};
  const CLAVE = CONF.clave || "cuantica-practica";
  const GUION = /[?&]guion\b/.test(location.search);
  // Perfil del estudiante (perfil.js): para hablarle por su nombre. Sin perfil, textos generales.
  const P = window.perfil || { coma: () => "", g: (m, f, n) => n, montar() {} };

  function leer() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(CLAVE) || "{}") || {}; } catch (e) {}
    d.hechos = d.hechos || {}; d.completas = d.completas || {}; d.libre = d.libre || {};
    return d;
  }
  function guardar(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {}
    if (window.candados) window.candados();
  }
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };
  const boton = (padre, texto, clase, accion, titulo) => {
    const b = crear("button", clase, texto);
    b.type = "button";
    if (titulo) b.title = titulo;
    b.addEventListener("click", accion);
    padre.append(b);
    return b;
  };

  // ---------- Candados (si la página no trae los suyos) ----------
  if (!window.cerrado && CONF.requisitos) {
    const REQ = CONF.requisitos;
    const enlaces = [...document.querySelectorAll(".enlaces a")];
    window.cerrado = id => {
      const falta = REQ[id], d = leer();
      return falta && !d.completas[falta] ? falta : null;
    };
    window.candados = () => enlaces.forEach(a => {
      const id = a.getAttribute("href").slice(1);
      a.classList.toggle("cerrado", !!window.cerrado(id));
      a.classList.toggle("hecho", !!leer().completas[id]);
      a.title = window.cerrado(id) ? "Se abre al aprobar el examen del capítulo anterior" : "";
    });
    // Si piden un capítulo cerrado, se muestra el primero que falta aprobar.
    const vigilar = () => {
      if (GUION) return;
      let id = location.hash.slice(1), falta = window.cerrado(id), vueltas = 0;
      while (falta && vueltas++ < 200) { id = falta; falta = window.cerrado(id); }
      if (id !== location.hash.slice(1)) location.replace("#" + id);
    };
    addEventListener("hashchange", vigilar);
    window.candados();
    vigilar();
    const estilo = crear("style");
    estilo.textContent = `.enlaces a.cerrado { color: var(--suave); }
.enlaces a.cerrado::after { content: " 🔒"; font-size: 12px; }
.enlaces a.hecho::after { content: " ✓"; font-weight: 700; }`;
    document.head.append(estilo);
  }

  // ---------- Botones de arriba: narrar el capítulo y música de fondo ----------
  const narrarCapitulo = () => {
    const menu = document.getElementById("narrar");
    if (menu && menu.getAttribute("aria-pressed") !== "true") menu.click();
  };
  document.querySelectorAll(".cap-escuchar").forEach(caja => {
    boton(caja, "▶ Escuchar el capítulo", "principal", narrarCapitulo,
      "Una voz grabada lee el capítulo; sigue sonando con el celular bloqueado");
    boton(caja, "♪ Música de fondo", "", () => {
      const menu = document.getElementById("musica");
      if (menu) menu.click();
    }, "Música tranquila mientras estudias (elige la pista en el menú)");
    if (!GUION) P.montar(caja);                          // "Hola, David · Mi progreso · Cambiar"
  });

  // ---------- Repaso: lleva a la parte del capítulo que explica la pregunta ----------
  function repasar(seccion, titulo) {
    const objetivo = titulo && [...seccion.querySelectorAll("h1,h2,h3")]
      .find(h => h.textContent.trim().toLowerCase().startsWith(titulo.trim().toLowerCase()));
    const destino = objetivo || seccion.querySelector("h1") || seccion;
    destino.scrollIntoView({ behavior: "smooth", block: "start" });
    destino.classList.add("repaso");
    setTimeout(() => destino.classList.remove("repaso"), 2500);
  }

  // ---------- Preguntas (si nadie más las armó) ----------
  document.querySelectorAll(".examen .pregunta").forEach(caja => {
    if (caja.querySelector("button")) return;            // ya las armó otro guion (laboratorio.js)
    const fila = crear("div", "lab-botones"), resp = crear("p", "resp");
    resp.setAttribute("aria-live", "polite");
    caja.dataset.opciones.split("|").forEach(op => boton(fila, op, "", e => {
      [...fila.children].forEach(b => b.classList.toggle("elegido", b === e.currentTarget));
      const bien = op === caja.dataset.correcta;
      resp.textContent = bien ? (P.coma() ? "¡Bien" + P.coma() + "! " : "") + caja.dataset.bien : caja.dataset.mal;
      if (window.narrador && window.narrador.decir) window.narrador.decir(resp.textContent, true);
      caja.dispatchEvent(new CustomEvent("respuesta", { bubbles: true, detail: { bien } }));
    }));
    caja.append(fila, resp);
  });

  // ---------- Exámenes ----------
  document.querySelectorAll(".examen").forEach(examen => {
    const cap = examen.dataset.cap, sigue = examen.dataset.sigue, titulo = examen.dataset.titulo;
    const seccion = examen.closest("section") || document.body;
    const preguntas = [...examen.querySelectorAll(".pregunta")];
    const estado = crear("p", "examen-estado"), fin = crear("div", "examen-fin");
    estado.setAttribute("aria-live", "polite");
    examen.append(estado, fin);
    const bien = new Set();

    // Debajo de cada pregunta, un lugar para el repaso cuando se falla.
    preguntas.forEach(caja => caja.append(crear("div", "repaso-caja")));

    function pintar() {
      const aprobado = !!leer().completas[cap];
      estado.hidden = aprobado;
      estado.textContent = aprobado ? "" : "Llevas " + bien.size + " de " + preguntas.length +
        " respuestas correctas" + P.coma() + "." + (sigue ? " Acierta todas para abrir " + titulo + "." : "");
      fin.hidden = !aprobado;
      fin.replaceChildren();
      if (aprobado) {
        fin.append(crear("strong", "", "¡Capítulo aprobado" + P.coma() + "! "));
        if (sigue) {
          const a = crear("a", "", "Sigue con " + titulo + " →");
          a.href = "#" + sigue;
          fin.append(a);
        } else fin.append("Terminaste todos los capítulos. " +
          P.g("¡Estás listo para el siguiente paso!", "¡Estás lista para el siguiente paso!", "¡Felicidades por terminar el curso!"));
      }
    }

    examen.addEventListener("respuesta", e => {
      const caja = e.target.closest(".pregunta");
      const acierto = e.detail.bien;
      caja.classList.toggle("ok", acierto);
      caja.classList.toggle("mal", !acierto);
      acierto ? bien.add(caja) : bien.delete(caja);
      const repaso = caja.querySelector(".repaso-caja");
      repaso.replaceChildren();
      if (!acierto) {
        const tema = caja.dataset.repaso;
        boton(repaso, tema ? "Repasar: " + tema : "Repasar el capítulo", "", () => repasar(seccion, tema),
          "Vuelve a la parte del capítulo que lo explica");
        boton(repaso, "▶ Escucharlo otra vez", "", () => { window.scrollTo(0, 0); narrarCapitulo(); },
          "Vuelve a narrar el capítulo desde el principio");
      }
      if (bien.size === preguntas.length) {
        const d = leer();
        if (!d.completas[cap]) {
          d.completas[cap] = true;
          guardar(d);
          if (window.narrador && window.narrador.decir)
            window.narrador.decir("Capítulo aprobado" + P.coma() + "." + (sigue ? " Ya puedes seguir con " + titulo + "." : ""));
        }
      }
      pintar();
    });
    addEventListener("hashchange", pintar);
    addEventListener("perfil", pintar);
    pintar();
  });

  // ---------- Progreso para el botón "Mi progreso" de perfil.js ----------
  if (window.perfil && !GUION) window.perfil.progreso = () => {
    const d = leer();
    const caps = [...document.querySelectorAll(".examen")].map(e => {
      const h = (e.closest("section") || document).querySelector("h1");
      return { id: e.dataset.cap, titulo: h ? h.textContent.replace(/\s+/g, " ").trim() : e.dataset.cap };
    });
    const sig = caps.find(c => !d.completas[c.id]);
    return { curso: document.title, total: caps.length, hechos: caps.filter(c => d.completas[c.id]).map(c => c.titulo),
             siguiente: sig && { titulo: sig.titulo, enlace: location.href.split("#")[0] + "#" + sig.id } };
  };

  const estilo = crear("style");
  estilo.textContent = `.cap-info { color: var(--suave); font-size: 15px; margin: -8px 0 6px; }
.cap-escuchar { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 22px; }
.cap-escuchar button { font-weight: 600; }
.cap-escuchar button.principal { border-color: var(--acento); color: var(--acento); }
.examen { border: 1px solid var(--borde); border-radius: 14px; padding: 6px 18px 14px; background: var(--papel); }
.examen .pregunta { border-left: 4px solid var(--acento); background: var(--acento-suave); border-radius: 0 10px 10px 0;
  padding: 12px 18px; margin: 14px 0; }
.examen .pregunta p { margin: 0 0 10px; }
.examen .pregunta .lab-botones { display: flex; flex-wrap: wrap; gap: 8px; }
.examen .pregunta .lab-botones button.elegido { background: var(--acento-suave); border-color: var(--acento); color: var(--acento); }
.examen .pregunta .resp { margin: 10px 0 0; }
.examen .pregunta.ok { border-left-color: #1f8a4c; }
.examen .pregunta.mal { border-left-color: #c2410c; }
.repaso-caja { display: flex; flex-wrap: wrap; gap: 8px; }
.repaso-caja:not(:empty) { margin-top: 10px; }
.examen-estado { margin: 12px 0 0; font-size: 15px; color: var(--suave); }
.examen-fin { margin: 14px 0 4px; padding: 12px 16px; border-left: 4px solid #1f8a4c; background: var(--acento-suave);
  border-radius: 0 10px 10px 0; }
.repaso { background: var(--acento-suave); box-shadow: 0 0 0 8px var(--acento-suave); border-radius: 4px; transition: background .4s; }
@media (prefers-color-scheme: dark) {
  .examen .pregunta.ok, .examen-fin { border-left-color: #5fd08f; }
  .examen .pregunta.mal { border-left-color: #f59e0b; }
}`;
  document.head.append(estilo);
})();
