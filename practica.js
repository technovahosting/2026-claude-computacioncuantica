// Práctica: retos para comprobar lo aprendido antes de pasar al tema siguiente.
// En cada reto hay un estado objetivo y pocas puertas: hay que armar el circuito que llega a él.
// Lo resuelto se guarda en el navegador ("cuantica-practica"); al completar una práctica se abre
// el tema que depende de ella (ver REQUISITOS en generar_html.py).
(function () {
  const S = typeof module !== "undefined" ? require("./laboratorio.js") : window.labCuantico;
  if (!S) return;
  const { G, puerta, cnot, oraculo, base, etiqueta, describir } = S;
  const r = Math.SQRT1_2;

  // Puertas disponibles, por nombre del botón. La del oráculo recibe además la función escondida.
  const PUERTAS = {
    1: { H: e => puerta(e, G.H, 0, 1), X: e => puerta(e, G.X, 0, 1), Z: e => puerta(e, G.Z, 0, 1) },
    2: {
      "H en q0": e => puerta(e, G.H, 0, 2), "H en q1": e => puerta(e, G.H, 1, 2),
      "X en q0": e => puerta(e, G.X, 0, 2), "X en q1": e => puerta(e, G.X, 1, 2),
      "Z en q0": e => puerta(e, G.Z, 0, 2), "Z en q1": e => puerta(e, G.Z, 1, 2),
      "CNOT": cnot, "Oráculo": (e, f) => oraculo(e, f),
    },
  };
  const FUNCIONES = [
    { texto: "f(x) = 0", f: x => 0, tipo: "constante" },
    { texto: "f(x) = 1", f: x => 1, tipo: "constante" },
    { texto: "f(x) = x", f: x => x, tipo: "balanceada" },
    { texto: "f(x) = NOT x", f: x => 1 - x, tipo: "balanceada" },
  ];
  const RACHA = 3;                                    // aciertos seguidos que pide el examen

  const MODULOS = [
    { id: "practica1", raiz: "reto1", n: 1, abre: "laboratorio", abreTitulo: "Tema 2 · Laboratorio", retos: [
      { id: "p1-1", titulo: "Enciende el 1", mision: "Deja el qubit en 1 seguro.",
        meta: [0, 1], puertas: ["X", "H", "Z"], max: 1, solucion: ["X"],
        pista: "Una de las tres puertas es el NOT de siempre.",
        bien: "X intercambia los dos números: (1, 0) pasó a (0, 1)." },
      { id: "p1-2", titulo: "Mitad y mitad", mision: "Consigue 50 % para el 0 y 50 % para el 1, con las dos amplitudes positivas.",
        meta: [r, r], puertas: ["X", "H", "Z"], max: 1, solucion: ["H"],
        pista: "Es la puerta que reparte.",
        bien: "H repartió el 0 seguro en dos partes iguales: 0.707 al cuadrado es 0.5." },
      { id: "p1-3", titulo: "El signo escondido", mision: "Mitad y mitad otra vez, pero con la amplitud del 1 negativa.",
        meta: [r, -r], puertas: ["X", "H", "Z"], max: 2, solucion: ["H", "Z"],
        pista: "Primero reparte. Después cambia el signo del segundo número.",
        bien: "Las probabilidades son las mismas que en el reto anterior. Solo cambió un signo, y ese signo decide qué se cancela después." },
      { id: "p1-4", titulo: "Sin la puerta X", mision: "Llega a 1 seguro. Esta vez no tienes X: solo H y Z.",
        meta: [0, 1], puertas: ["H", "Z"], max: 3, solucion: ["H", "Z", "H"],
        pista: "Recuerda el segundo simulador del Tema 1: una H, algo en medio y otra H.",
        bien: "Eso es interferencia: la Z cambió un signo y la segunda H canceló la parte del 0 en lugar de la del 1." },
      { id: "p1-5", titulo: "Deshacer", inicio: [r, -r],
        mision: "El qubit empieza en mitad y mitad, con la amplitud del 1 negativa. Devuélvelo a 0 seguro.",
        meta: [1, 0], puertas: ["H", "Z"], max: 2, solucion: ["Z", "H"],
        pista: "Si aplicas H ahora, queda en 1. Arregla antes el signo.",
        bien: "Z quitó el signo y H juntó todo en el 0. Las puertas se pueden deshacer; medir, no." },
      { id: "p1-6", titulo: "Empezando en 1", inicio: [0, 1],
        mision: "El qubit empieza en 1 seguro. Consigue mitad y mitad con las dos amplitudes positivas. No tienes X.",
        meta: [r, r], puertas: ["H", "Z"], max: 2, solucion: ["H", "Z"],
        pista: "H sobre un 1 seguro deja un signo negativo. Después quítalo.",
        bien: "H sobre el 1 da (0.707, −0.707): la resta deja el signo. Z lo quitó." },
    ] },
    { id: "practica2", raiz: "reto2", n: 2, abre: "ruta", abreTitulo: "la ruta de 8 semanas", retos: [
      { id: "p2-1", titulo: "La segunda cifra", mision: "Consigue 01 seguro: q0 en 0 y q1 en 1.",
        meta: [0, 1, 0, 0], puertas: ["X en q0", "X en q1", "CNOT"], max: 1, solucion: ["X en q1"],
        pista: "La segunda cifra es q1.",
        bien: "X en q1 niega solo la segunda cifra: 00 pasó a 01." },
      { id: "p2-2", titulo: "Dos unos", mision: "Consigue 11 seguro. No tienes X en q1.",
        meta: [0, 0, 0, 1], puertas: ["X en q0", "CNOT"], max: 2, solucion: ["X en q0", "CNOT"],
        pista: "El CNOT niega q1, pero solo si q0 es 1.",
        bien: "Sin superposición, el CNOT es una puerta clásica normal: vio que q0 era 1 y negó q1." },
      { id: "p2-3", titulo: "Cuatro por igual", mision: "Consigue 25 % para cada uno de los cuatro resultados.",
        meta: [0.5, 0.5, 0.5, 0.5], puertas: ["H en q0", "H en q1", "CNOT"], max: 2, solucion: ["H en q0", "H en q1"],
        pista: "Cada qubit tiene que ser una moneda aparte.",
        bien: "Hay superposición, pero no entrelazamiento: saber q0 no dice nada de q1." },
      { id: "p2-4", titulo: "Estado de Bell", mision: "Consigue 50 % para 00 y 50 % para 11: que los dos qubits siempre coincidan.",
        meta: [r, 0, 0, r], puertas: ["H en q0", "H en q1", "X en q0", "X en q1", "CNOT"], max: 2, solucion: ["H en q0", "CNOT"],
        pista: "Primero reparte q0. Después haz que q1 copie lo que tenga q0.",
        bien: "Es el estado de Bell. Cada qubit solo es puro azar, pero siempre coinciden: están entrelazados." },
      { id: "p2-5", titulo: "Siempre distintos", mision: "Consigue 50 % para 01 y 50 % para 10: que los dos qubits nunca coincidan.",
        meta: [0, r, r, 0], puertas: ["H en q0", "X en q0", "X en q1", "CNOT"], max: 3, solucion: ["H en q0", "CNOT", "X en q1"],
        pista: "Arma el estado de Bell y después niega uno de los dos qubits.",
        bien: "También están entrelazados: si sabes cuánto salió uno, sabes que el otro salió lo contrario." },
      { id: "p2-6", titulo: "Bell con signo", mision: "Consigue 50 % para 00 y 50 % para 11, pero con la amplitud de 11 negativa.",
        meta: [r, 0, 0, -r], puertas: ["H en q0", "Z en q0", "Z en q1", "CNOT"], max: 3, solucion: ["H en q0", "Z en q0", "CNOT"],
        pista: "Z cambia el signo donde su qubit es 1. Puedes ponerla antes o después del CNOT.",
        bien: "Al medir se ve igual que el estado de Bell. La diferencia está en un signo, como en el reto «El signo escondido»." },
      { id: "p2-7", titulo: "Desenredar", inicio: [r, 0, 0, r],
        mision: "Los qubits empiezan en el estado de Bell. Devuélvelos a 00 seguro.",
        meta: [1, 0, 0, 0], puertas: ["H en q0", "H en q1", "CNOT"], max: 2, solucion: ["CNOT", "H en q0"],
        pista: "Deshaz los pasos en orden inverso: lo último que se puso es lo primero que se quita.",
        bien: "El CNOT deshizo el entrelazamiento y la H deshizo la superposición. El circuito de Bell, al revés." },
      { id: "p2-8", titulo: "Examen: ¿constante o balanceada?", examen: true,
        mision: "Hay una función f escondida. Puedes consultarla una sola vez, con el botón «Oráculo». " +
          "Aquí no se ven las amplitudes, como en una máquina de verdad: solo puedes medir. " +
          "Arma el circuito, mide y di si f es constante o balanceada. Hay que acertar " + RACHA + " veces seguidas.",
        puertas: ["X en q1", "H en q0", "H en q1", "Oráculo"], max: 8,
        solucion: ["X en q1", "H en q0", "H en q1", "Oráculo", "H en q0"],
        pista: "Es el algoritmo de Deutsch del Tema 2: q1 tiene que empezar en 1, luego H en los dos, el oráculo y H en q0. Mira cuánto sale q0.",
        bien: "Con una sola consulta distinguiste los dos tipos de función, sin ver las amplitudes: es el algoritmo de Deutsch, hecho por ti." },
    ] },
  ];

  const inicioDe = (reto, n) => (reto.inicio ? reto.inicio.slice() : base(0, n));
  const logrado = (est, meta) => [1, -1].some(s => est.every((x, i) => Math.abs(x - s * meta[i]) < 1e-6));
  const aplicar = (n, est, nombre, f) => PUERTAS[n][nombre](est, f);

  if (typeof module !== "undefined") module.exports = { MODULOS, FUNCIONES, PUERTAS, inicioDe, logrado, aplicar };
  if (typeof document === "undefined") return;

  const { crear, boton, tabla } = S;
  const numero = a => (a === 0 ? "0" : (a > 0 ? "+" : "−") + Math.abs(a).toFixed(3));
  const esBase = e => e.filter(a => a * a > 1e-9).length === 1;
  function sortear(est) {
    let azar = Math.random(), suma = 0;
    for (let i = 0; i < est.length; i++) { suma += est[i] * est[i]; if (azar < suma) return i; }
    return est.length - 1;
  }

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

  function modulo(M) {
    const raiz = document.getElementById(M.raiz);
    if (!raiz) return;
    const n = M.n, total = M.retos.length;
    const estado = crear("div", "reto-estado"), niveles = crear("div", "reto-niveles");
    const titulo = crear("h3", "reto-titulo"), mision = crear("p", "reto-mision"), meta = crear("div", "reto-meta");
    const botones = crear("div", "lab-botones"), cuenta = crear("div", "reto-cuenta");
    const circuito = crear("div", "lab-circuito"), zona = crear("div"), msg = crear("div", "lab-msg");
    const respuestas = crear("div", "lab-botones reto-pie"), pie = crear("div", "lab-botones reto-pie");
    const fin = crear("p", "reto-fin");
    msg.setAttribute("aria-live", "polite");
    raiz.append(estado, niveles, titulo, mision, meta, botones, cuenta, circuito, zona, msg, respuestas, pie, fin);
    const pintarTabla = tabla(zona, n);

    let datos = leer(), actual = 0, reto, est, pasos, historia, resuelto, texto = "";
    let f, medido, respondido, racha = 0;             // solo para el examen

    const hechos = () => M.retos.filter(x => datos.hechos[x.id]).length;
    const pendiente = () => { const k = M.retos.findIndex(x => !datos.hechos[x.id]); return k < 0 ? total - 1 : k; };

    function decir(t, bien) {
      texto = t;
      msg.textContent = t;
      msg.classList.toggle("logrado", !!bien);
      if (window.narrador) window.narrador.decir(t, true);
    }

    function pintar() {
      const completa = hechos() === total;
      // Avance de la práctica y lo que abre.
      estado.replaceChildren(crear("span", "", "Llevas " + hechos() + " de " + total + " retos." +
        (completa ? "" : " Al completarlos se abre " + M.abreTitulo + ".")));
      if (!completa && window.cerrado && window.cerrado(M.abre))
        boton(estado, "Abrir sin practicar", "reto-saltar", () => {
          datos = leer(); datos.libre[M.abre] = true; guardar(datos);
          location.hash = "#" + M.abre;
        }, "Si ya dominas esto, puedes pasar sin resolver los retos");
      // Un botón por reto: los que siguen al primero sin resolver están cerrados.
      niveles.replaceChildren();
      M.retos.forEach((x, k) => {
        const b = boton(niveles, (k + 1) + (datos.hechos[x.id] ? " ✓" : ""), "", () => abrir(k), x.titulo);
        b.disabled = k > pendiente();
        b.classList.toggle("elegido", k === actual);
        b.classList.toggle("hecho", !!datos.hechos[x.id]);
        b.setAttribute("aria-label", "Reto " + (k + 1) + ": " + x.titulo + (datos.hechos[x.id] ? " (resuelto)" : ""));
      });
      titulo.textContent = "Reto " + (actual + 1) + " de " + total + " · " + reto.titulo;
      mision.textContent = reto.mision;
      // Objetivo: una ficha por resultado; se marca cuando tu amplitud ya coincide.
      meta.replaceChildren();
      if (reto.examen) meta.append("Aciertos seguidos: ", crear("b", racha >= RACHA ? "ok" : "", racha + " de " + RACHA));
      else {
        meta.append("Objetivo:");
        reto.meta.forEach((a, i) => meta.append(crear("b", Math.abs(est[i] - a) < 1e-6 ? "ok" : "",
          etiqueta(i, n) + " → " + numero(a) + " (" + Math.round(a * a * 100) + " %)")));
      }
      const tope = pasos.length >= reto.max, cerrado = resuelto || medido != null;
      [...botones.children].forEach(b => {
        if (b.dataset.puerta) b.disabled = cerrado || tope || (b.dataset.puerta === "Oráculo" && pasos.includes("Oráculo"));
        if (b.dataset.medir) b.disabled = cerrado || !pasos.includes("Oráculo");
      });
      cuenta.textContent = reto.examen ? "Consultas a f: " + (pasos.includes("Oráculo") ? 1 : 0) + " de 1"
        : "Puertas usadas: " + pasos.length + " de " + reto.max + " como máximo";
      const ini = inicioDe(reto, n);
      circuito.replaceChildren(crear("b", "ini", esBase(ini) ? etiqueta(ini.findIndex(a => a * a > 1e-9), n) : "inicio"));
      pasos.forEach(p => circuito.append("→", crear("b", "", p)));
      if (medido != null) circuito.append("→", crear("b", "med", "medir"));
      zona.hidden = !!reto.examen;
      if (!reto.examen) pintarTabla(est);
      // Examen: después de medir se responde; después de responder se pide otra función.
      respuestas.replaceChildren();
      if (reto.examen && medido != null && !respondido)
        ["constante", "balanceada"].forEach(t => boton(respuestas, "Es " + t, "puerta", () => responder(t)));
      if (reto.examen && respondido && !resuelto) boton(respuestas, "Otra función", "puerta", () => empezar());
      pie.replaceChildren();
      boton(pie, "Deshacer", "", deshacer, "Quita la última puerta").disabled = !pasos.length || cerrado;
      boton(pie, "Reiniciar", "", () => empezar(reto.examen && !respondido), "Vuelve al estado inicial del reto");
      boton(pie, "Pista", "", () => decir("Pista: " + reto.pista));
      if (resuelto && actual < total - 1) boton(pie, "Siguiente reto →", "puerta", () => abrir(actual + 1));
      fin.hidden = !completa;
      if (completa) {
        fin.replaceChildren("Práctica completa. Ya puedes seguir con ");
        const a = crear("a", "", M.abreTitulo);
        a.href = "#" + M.abre;
        fin.append(a, ".");
      }
    }

    // mismaFuncion: en el examen, reiniciar el circuito no cambia la función escondida.
    function empezar(mismaFuncion) {
      est = inicioDe(reto, n); pasos = []; historia = []; resuelto = false; medido = null; respondido = false;
      if (reto.examen && !mismaFuncion) f = FUNCIONES[Math.floor(Math.random() * FUNCIONES.length)];
      decir(reto.examen ? "Los dos qubits empiezan en 00. Arma el circuito y pulsa «Medir»."
        : "Estado inicial. " + describir(est, n));
      pintar();
    }

    function abrir(k) {
      actual = k; reto = M.retos[k]; racha = 0;
      botones.replaceChildren();
      reto.puertas.forEach(p => { boton(botones, p, "puerta", () => poner(p)).dataset.puerta = p; });
      if (reto.examen) {
        botones.append(crear("span", "sep"));
        boton(botones, "Medir", "", medir, "Mide los dos qubits una sola vez").dataset.medir = "1";
      }
      empezar();
    }

    function marcar() {
      resuelto = true;
      datos = leer();
      datos.hechos[reto.id] = true;
      if (M.retos.every(x => datos.hechos[x.id])) datos.completas[M.id] = true;
      guardar(datos);
    }

    function poner(nombre) {
      historia.push(est);
      est = aplicar(n, est, nombre, f && f.f); pasos.push(nombre);
      if (reto.examen) decir(nombre === "Oráculo" ? "Consultaste a f. Ya no puedes consultarla otra vez." : "Añadiste " + nombre + ".");
      else if (logrado(est, reto.meta)) { marcar(); decir("¡Logrado! " + reto.bien, true); }
      else decir(describir(est, n) + (pasos.length >= reto.max ? " Se acabaron las puertas y no es el objetivo: pulsa «Deshacer» o «Reiniciar»." : ""));
      if (window.sonido && !reto.examen) window.sonido.estado(est);
      pintar();
    }

    function deshacer() {
      if (!pasos.length) return;
      est = historia.pop(); pasos.pop();
      decir(reto.examen ? "Quitaste la última puerta." : describir(est, n));
      pintar();
    }

    function medir() {
      medido = sortear(est);
      const e = etiqueta(medido, n);
      decir("Salió " + e + ": q0 midió " + e[0] + " y q1 midió " + e[1] + ". ¿Qué tipo de función es f?");
      if (window.sonido) window.sonido.medida(medido, est.length);
      pintar();
    }

    function responder(tipo) {
      respondido = true;
      const era = "La función era " + f.texto + ", que es " + f.tipo + ".";
      if (tipo !== f.tipo) {
        racha = 0;
        decir("No. " + era + " La cuenta de aciertos vuelve a cero. Si adivinaste, usa la pista.");
      } else if (++racha >= RACHA) { marcar(); decir("¡Logrado! " + reto.bien, true); }
      else decir("Correcto. " + era + " Llevas " + racha + " de " + RACHA + " aciertos seguidos.");
      pintar();
    }

    abrir(pendiente());
    // Si otra pestaña o el botón «Abrir sin practicar» cambian lo guardado, se pone al día.
    addEventListener("hashchange", () => { datos = leer(); pintar(); });
  }

  MODULOS.forEach(modulo);
})();
