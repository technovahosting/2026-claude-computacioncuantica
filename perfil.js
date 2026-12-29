// Perfil del estudiante (mismo archivo en todos los cursos): nombre, correo y trato.
//
// Se guarda SOLO en este navegador (localStorage "cursos-perfil"); no se envía a ningún lado. Como
// todos los cursos viven en el mismo sitio, se llena una vez y todos los cursos lo reconocen.
// Sirve para que el curso hable al estudiante por su nombre, con el trato que eligió
// (bienvenido / bienvenida / te damos la bienvenida), y para que pueda enviarse su progreso.
//
// Uso desde otros guiones:
//   perfil.nombre()                 "David" o "" si no hay perfil
//   perfil.g("listo", "lista", "")  texto según el trato (masculino, femenino, neutro)
//   perfil.coma()                   ", David" o "" (para "¡Bien hecho, David!")
//   perfil.montar(caja)             agrega a la caja la línea "Hola, David · Mi progreso · Cambiar"
//   perfil.progreso = () => ({ curso, hechos: [títulos], total, siguiente: {titulo, enlace} })
//   addEventListener("perfil", ...) cuando el estudiante guarda o borra sus datos
(function () {
  if (typeof document === "undefined" || window.perfil) return;
  const CLAVE = "cursos-perfil", OMITIDO = "cursos-perfil-omitido";
  const GUION = /[?&]guion\b/.test(location.search);

  function datos() {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE) || "null");
      if (d && d.nombre) return d;
    } catch (e) {}
    return null;
  }
  const nombre = () => (datos() || {}).nombre || "";
  const g = (m, f, n) => {
    const t = (datos() || {}).trato;
    return t === "m" ? m : t === "f" ? f : n;
  };
  const crear = (tag, attrs, hijos) => {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => (k === "text" ? (el.textContent = v) : el.setAttribute(k, v)));
    (hijos || []).forEach(h => el.append(h));
    return el;
  };
  const avisar = () => dispatchEvent(new CustomEvent("perfil", { detail: datos() }));

  // ---------- Estilos (propios, para verse igual en todos los cursos) ----------
  const estilo = document.createElement("style");
  estilo.textContent = `
.perfil-fondo { position: fixed; inset: 0; z-index: 1000; background: rgba(10, 16, 28, .55); display: flex;
  align-items: center; justify-content: center; padding: 16px; }
.perfil-caja { width: 100%; max-width: 430px; max-height: calc(100vh - 32px); overflow: auto; background: #fff; color: #182130;
  border-radius: 14px; padding: 20px 22px; box-shadow: 0 12px 40px rgba(0, 0, 0, .3); font: 15px/1.5 system-ui, "Segoe UI", sans-serif; }
.perfil-caja h2 { margin: 0 0 6px; font-size: 20px; }
.perfil-caja p { margin: 0 0 12px; }
.perfil-caja label { display: block; font-weight: 600; margin: 12px 0 4px; }
.perfil-caja input[type=text], .perfil-caja input[type=email], .perfil-caja textarea { width: 100%; box-sizing: border-box;
  padding: 9px 11px; font: inherit; border: 1px solid #c9d3e0; border-radius: 8px; background: #f7f9fc; color: inherit; }
.perfil-caja textarea { min-height: 190px; font-size: 13.5px; resize: vertical; }
.perfil-caja fieldset { border: 0; padding: 0; margin: 12px 0 0; }
.perfil-caja legend { font-weight: 600; padding: 0; margin-bottom: 4px; }
.perfil-caja .opcion { display: flex; gap: 8px; align-items: center; font-weight: 400; margin: 4px 0; }
.perfil-caja .nota { font-size: 13px; color: #5d6980; margin: 12px 0 0; }
.perfil-caja .error { color: #b42318; font-size: 13.5px; margin: 8px 0 0; min-height: 1em; }
.perfil-caja .fila { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.perfil-caja button { font: inherit; font-weight: 600; padding: 8px 14px; border-radius: 8px; border: 1px solid #c9d3e0;
  background: #fff; color: inherit; cursor: pointer; }
.perfil-caja button.principal { background: #0b7285; border-color: #0b7285; color: #fff; }
.perfil-caja button.borrar { margin-left: auto; color: #b42318; border-color: transparent; background: none; }
.perfil-linea { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; flex-basis: 100%; font-size: 14px; opacity: .9; }
.perfil-linea button { font: inherit; font-size: 13.5px; padding: 3px 10px; border-radius: 99px; cursor: pointer; }
@media (prefers-color-scheme: dark) {
  .perfil-caja { background: #131b2c; color: #e7ecf5; }
  .perfil-caja input[type=text], .perfil-caja input[type=email], .perfil-caja textarea { background: #1a2438; border-color: #2c3a56; }
  .perfil-caja button { background: #1a2438; border-color: #2c3a56; }
  .perfil-caja button.principal { background: #45c4e8; border-color: #45c4e8; color: #0c1220; }
  .perfil-caja .nota { color: #8b96ab; }
  .perfil-caja .error, .perfil-caja button.borrar { color: #f97066; }
}`;
  document.head.append(estilo);

  // ---------- Ventana ----------
  let abierta = null;
  function cerrar() { if (abierta) { abierta.remove(); abierta = null; } }
  function ventana(contenido) {
    cerrar();
    const caja = crear("div", { class: "perfil-caja", role: "dialog", "aria-modal": "true" }, contenido);
    abierta = crear("div", { class: "perfil-fondo" }, [caja]);
    abierta.addEventListener("click", e => { if (e.target === abierta) cerrar(); });
    abierta.addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); });
    document.body.append(abierta);
    const primero = caja.querySelector("input, textarea, button");
    if (primero) primero.focus();
    return caja;
  }
  const boton = (texto, clase, accion) => {
    const b = crear("button", { type: "button", class: clase || "", text: texto });
    b.addEventListener("click", accion);
    return b;
  };

  function abrir() {
    const d = datos() || {};
    const campoNombre = crear("input", { type: "text", id: "perfil-nombre", maxlength: "40", autocomplete: "given-name", placeholder: "Por ejemplo: David" });
    const campoCorreo = crear("input", { type: "email", id: "perfil-correo", maxlength: "80", autocomplete: "email", placeholder: "tucorreo@ejemplo.com" });
    campoNombre.value = d.nombre || "";
    campoCorreo.value = d.correo || "";
    const tratos = [["m", "Masculino: «Bienvenido, listo»"], ["f", "Femenino: «Bienvenida, lista»"], ["n", "Neutro: «Te damos la bienvenida»"]];
    const opciones = tratos.map(([v, texto]) => {
      const r = crear("input", { type: "radio", name: "perfil-trato", value: v });
      if ((d.trato || "") === v) r.checked = true;
      return crear("label", { class: "opcion" }, [r, texto]);
    });
    const error = crear("p", { class: "error", "aria-live": "polite" });
    const guardar = () => {
      const n = campoNombre.value.trim().replace(/\s+/g, " ");
      const c = campoCorreo.value.trim();
      const t = (abierta.querySelector("input[name=perfil-trato]:checked") || {}).value;
      if (!n) { error.textContent = "Escribe tu nombre."; campoNombre.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) { error.textContent = "Escribe un correo válido, como nombre@gmail.com."; campoCorreo.focus(); return; }
      if (!t) { error.textContent = "Elige cómo quieres que te hablemos."; return; }
      try { localStorage.setItem(CLAVE, JSON.stringify({ nombre: n, correo: c, trato: t })); } catch (e) {}
      cerrar();
      avisar();
    };
    [campoNombre, campoCorreo].forEach(c => c.addEventListener("keydown", e => { if (e.key === "Enter") guardar(); }));
    const fila = crear("div", { class: "fila" }, [
      boton("Guardar", "principal", guardar),
      boton(datos() ? "Cancelar" : "Ahora no", "", () => {
        if (!datos()) try { localStorage.setItem(OMITIDO, "1"); } catch (e) {}
        cerrar();
      })]);
    if (datos()) fila.append(boton("Borrar mis datos", "borrar", () => {
      try { localStorage.removeItem(CLAVE); localStorage.setItem(OMITIDO, "1"); } catch (e) {}
      cerrar();
      avisar();
    }));
    ventana([
      crear("h2", { text: datos() ? "Tus datos" : "¿Cómo te llamas?" }),
      crear("p", { text: "El curso te hablará por tu nombre y podrás enviarte tu progreso al correo." }),
      crear("label", { for: "perfil-nombre", text: "Nombre" }), campoNombre,
      crear("label", { for: "perfil-correo", text: "Correo" }), campoCorreo,
      crear("fieldset", {}, [crear("legend", { text: "¿Cómo quieres que te hablemos?" })].concat(opciones)),
      error,
      crear("p", { class: "nota", text: "Se guarda solo en este navegador (celular o computadora). No se envía a ningún lado y sirve para todos los cursos de este sitio." }),
      fila]);
  }

  // ---------- Progreso para enviar ----------
  function resumen() {
    const d = datos();
    if (!d) { abrir(); return; }
    const p = window.perfil.progreso ? window.perfil.progreso() : null;
    const lineas = [`📚 Progreso de ${d.nombre} (${d.correo})`];
    if (p) {
      lineas.push(`Curso: ${p.curso}`);
      lineas.push(`Avance: ${p.hechos.length} de ${p.total} (${Math.round(100 * p.hechos.length / Math.max(1, p.total))} %)`);
      p.hechos.forEach(t => lineas.push("✓ " + t));
      if (p.extra) lineas.push(p.extra);
      lineas.push(p.siguiente ? `Sigue: ${p.siguiente.titulo} → ${p.siguiente.enlace}` : "¡Curso terminado!");
    }
    lineas.push("Fecha: " + new Date().toLocaleDateString("es"));
    const texto = lineas.join("\n");
    const area = crear("textarea", { readonly: "", "aria-label": "Resumen del progreso" });
    area.value = texto;
    const estado = crear("p", { class: "nota", "aria-live": "polite" });
    const asunto = "Mi progreso" + (p ? " en " + p.curso : "");
    ventana([
      crear("h2", { text: "Tu progreso, " + d.nombre }),
      crear("p", { text: "Cópialo o envíalo a tu correo o por WhatsApp para llevar la cuenta." }),
      area,
      crear("div", { class: "fila" }, [
        boton("Copiar", "principal", () => {
          const listo = () => (estado.textContent = "Copiado.");
          if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => { area.select(); document.execCommand("copy"); listo(); });
          else { area.select(); document.execCommand("copy"); listo(); }
        }),
        boton("Enviar a mi correo", "", () => {
          location.href = "mailto:" + encodeURIComponent(d.correo) + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(texto);
        }),
        boton("WhatsApp", "", () => window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank", "noopener")),
        boton("Cerrar", "", cerrar)]),
      estado]);
  }

  // ---------- Línea de saludo dentro de cada capítulo o día ----------
  const lineas = new Set();
  function pintarLinea(linea) {
    linea.replaceChildren();
    const d = datos();
    if (d) {
      linea.append(crear("span", { text: `👋 Hola, ${d.nombre}.` }),
        boton("📋 Mi progreso", "", resumen), boton("✎ Cambiar mis datos", "", abrir));
    } else {
      linea.append(boton("👤 Pon tu nombre para que el curso te hable a ti", "", abrir));
    }
  }
  function montar(caja) {
    if (!caja || caja.querySelector(".perfil-linea")) return;
    const linea = crear("span", { class: "perfil-linea" });
    caja.append(linea);
    lineas.add(linea);
    pintarLinea(linea);
  }
  addEventListener("perfil", () => lineas.forEach(l => (l.isConnected ? pintarLinea(l) : lineas.delete(l))));

  window.perfil = {
    datos, nombre, g, abrir, resumen, montar,
    coma: () => (nombre() ? ", " + nombre() : ""),
    saludo: () => (nombre() ? `${g("¡Bienvenido", "¡Bienvenida", "¡Te damos la bienvenida")}, ${nombre()}!` : ""),
    progreso: null,
  };

  // La primera vez se pregunta el nombre (se puede dejar para después).
  if (!GUION) addEventListener("load", () => setTimeout(() => {
    let omitido = false;
    try { omitido = !!localStorage.getItem(OMITIDO); } catch (e) {}
    if (!datos() && !omitido && !abierta) abrir();
  }, 800));
})();
