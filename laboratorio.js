// Simulador mínimo para la sección Laboratorio. Amplitudes reales: alcanza para H, X, Z y CNOT.
(function () {
  const R = Math.SQRT1_2;
  const G = { H: [[R, R], [R, -R]], X: [[0, 1], [1, 0]], Z: [[1, 0], [0, -1]] };
  const limpiar = v => v.map(x => (Math.abs(x) < 1e-12 ? 0 : x));

  // Aplica una puerta de 1 qubit al qubit k (0 = el de la izquierda) de un sistema de n qubits.
  function puerta(est, m, k, n) {
    const sal = new Array(est.length).fill(0), bit = 1 << (n - 1 - k);
    for (let i = 0; i < est.length; i++) {
      const b = i & bit ? 1 : 0;
      for (let nb = 0; nb < 2; nb++) sal[nb ? i | bit : i & ~bit] += m[nb][b] * est[i];
    }
    return limpiar(sal);
  }
  const cnot = e => [e[0], e[1], e[3], e[2]];
  function oraculo(e, f) {               // |x, y>  ->  |x, y XOR f(x)>
    const s = [0, 0, 0, 0];
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) s[2 * x + (y ^ f(x))] += e[2 * x + y];
    return s;
  }
  const base = (i, n) => { const e = new Array(1 << n).fill(0); e[i] = 1; return e; };
  const etiqueta = (i, n) => i.toString(2).padStart(n, "0");
  const entrelazado = e => Math.abs(e[0] * e[3] - e[1] * e[2]) > 1e-9;
  function sortear(est) {
    let r = Math.random(), suma = 0;
    for (let i = 0; i < est.length; i++) { suma += est[i] * est[i]; if (r < suma) return i; }
    return est.length - 1;
  }

  // --- Explicaciones en palabras (se muestran en pantalla y las lee la voz) ---
  const vivos = e => e.filter(a => a * a > 1e-9).length;
  const iguales = (a, b, signo) => a.every((x, i) => Math.abs(x - signo * b[i]) < 1e-9);
  function efecto(antes, despues, siCambia) {
    if (iguales(antes, despues, 1)) return " Aquí no cambia nada.";
    if (iguales(antes, despues, -1)) return " Aquí solo cambia un signo global, que no afecta a ninguna medición.";
    return siCambia || "";
  }
  function describir(est, n) {
    const pos = est.map((a, i) => ({ a, i })).filter(o => o.a * o.a > 1e-9);
    if (pos.length === 1) {
      const e = etiqueta(pos[0].i, n);
      return (n === 1 ? "El qubit está en " : "Los qubits están en ") + e + ": al medir siempre sale " + e + ".";
    }
    let t = "Superposición: " + pos.map(o => etiqueta(o.i, n) + " con " + Math.round(o.a * o.a * 100) + " %").join(", ") + ".";
    const neg = pos.filter(o => o.a < 0).map(o => etiqueta(o.i, n));
    if (neg.length) t += " Amplitud negativa en " + neg.join(" y ") + ".";
    if (n === 2) t += entrelazado(est) ? " Los qubits están entrelazados: ya no se pueden describir por separado."
                                       : " No hay entrelazamiento: cada qubit tiene su propio estado.";
    return t;
  }
  const EXPLICA = {
    H: q => (a, d) => "H" + q + (vivos(d) > vivos(a) ? " reparte la amplitud: crea superposición."
      : vivos(d) < vivos(a) ? " hizo interferir las amplitudes: unos caminos se cancelaron y otros se reforzaron."
      : " mezcló las amplitudes."),
    X: q => (a, d) => "X" + q + " es el NOT: intercambia 0 y 1." + efecto(a, d),
    Z: q => (a, d) => "Z" + q + " cambia el signo de la amplitud donde el qubit es 1." +
      efecto(a, d, vivos(d) > 1 ? " Las probabilidades siguen iguales, pero ese signo importará en la próxima H." : ""),
    CNOT: () => (a, d) => "CNOT niega q1 solo en los casos donde q0 es 1." + efecto(a, d),
  };

  if (typeof module !== "undefined") module.exports = { G, puerta, cnot, oraculo, base, etiqueta, entrelazado, describir, EXPLICA };
  if (typeof document === "undefined") return;

  const crear = (tipo, clase, texto) => {
    const el = document.createElement(tipo);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };
  const numero = a => (a === 0 ? "0" : (a > 0 ? "+" : "−") + Math.abs(a).toFixed(3));

  // Tabla de amplitudes y probabilidades. Devuelve la función que la repinta.
  function tabla(raiz, n) {
    const caja = crear("div", "lab-filas");
    const cab = crear("div", "lab-fila cab");
    ["Sale", "Amplitud", "", "Probabilidad", ""].forEach(t => cab.append(crear("span", "", t)));
    caja.append(cab);
    const filas = [];
    for (let i = 0; i < 1 << n; i++) {
      const fila = crear("div", "lab-fila");
      const amp = crear("div", "pista amp"), pos = crear("i", "pos"), neg = crear("i", "neg");
      amp.append(pos, neg);
      const prob = crear("div", "pista"), barra = crear("i", "prob");
      prob.append(barra);
      const tAmp = crear("span", "num"), tProb = crear("span", "num");
      fila.append(crear("span", "etq", etiqueta(i, n)), amp, tAmp, prob, tProb);
      caja.append(fila);
      filas.push({ fila, pos, neg, barra, tAmp, tProb });
    }
    const leyenda = crear("div", "lab-leyenda");
    leyenda.append(crear("span", "", "amplitud positiva"), crear("span", "n", "amplitud negativa"));
    raiz.append(caja, leyenda);
    return (est, salio) => filas.forEach((f, i) => {
      const a = est[i], p = a * a;
      f.pos.style.width = (a > 0 ? a * 50 : 0) + "%";
      f.neg.style.width = (a < 0 ? -a * 50 : 0) + "%";
      f.barra.style.width = p * 100 + "%";
      f.tAmp.textContent = numero(a);
      f.tProb.textContent = Math.round(p * 100) + " %";
      f.fila.classList.toggle("salio", salio === i);
    });
  }

  function boton(caja, texto, clase, alPulsar, ayuda) {
    const b = crear("button", clase, texto);
    b.type = "button";
    if (ayuda) b.title = ayuda;
    b.addEventListener("click", alPulsar);
    caja.append(b);
    return b;
  }

  // Lo que usa practica.js (los retos) de este simulador.
  window.labCuantico = { G, puerta, cnot, oraculo, base, etiqueta, describir, crear, boton, tabla };

  // Laboratorio libre: puertas a elección, medir y reiniciar.
  function libre(id, n, puertas) {
    const raiz = document.getElementById(id);
    const botones = crear("div", "lab-botones"), circuito = crear("div", "lab-circuito");
    const msg = crear("div", "lab-msg");
    msg.setAttribute("aria-live", "polite");
    raiz.append(botones, circuito);
    const pintar = tabla(raiz, n);
    raiz.append(msg);
    let est, pasos;

    function refrescar(texto, salio) {
      circuito.replaceChildren(crear("b", "ini", etiqueta(0, n)));
      pasos.forEach(p => circuito.append("→", crear("b", p === "medir" ? "med" : "", p)));
      pintar(est, salio);
      msg.textContent = texto;
      if (window.narrador) window.narrador.decir(texto, true);
    }
    function reiniciar() { est = base(0, n); pasos = []; refrescar("Estado inicial. " + describir(est, n)); }

    puertas.forEach(p => boton(botones, p.texto, "puerta", () => {
      const antes = est;
      est = p.hacer(est); pasos.push(p.texto);
      refrescar(p.explica(antes, est) + " " + describir(est, n));
      if (window.sonido) window.sonido.estado(est);
    }, p.ayuda));
    botones.append(crear("span", "sep"));
    boton(botones, "Medir", "", () => {
      const i = sortear(est), seguro = vivos(est) === 1;
      est = base(i, n); pasos.push("medir");
      refrescar(seguro ? "Salió " + etiqueta(i, n) + ", como era seguro: no había superposición."
        : "Salió " + etiqueta(i, n) + ", al azar. El estado quedó en " + etiqueta(i, n) + ": la superposición se perdió.", i);
      if (window.sonido) window.sonido.medida(i, est.length);
    });
    boton(botones, "Medir 100 veces", "", () => {
      const cuenta = new Array(est.length).fill(0);
      for (let k = 0; k < 100; k++) cuenta[sortear(est)]++;
      refrescar("100 mediciones, cada una partiendo de este mismo estado: " +
        cuenta.map((c, i) => etiqueta(i, n) + " salió " + c + (c === 1 ? " vez" : " veces")).join(" · ") + ".");
    }, "Repite 100 veces: preparar este estado y medirlo");
    boton(botones, "Reiniciar", "", reiniciar);
    reiniciar();
  }

  // Deutsch guiado.
  function deutsch(id) {
    const raiz = document.getElementById(id);
    const FUNCIONES = [
      { texto: "f(x) = 0", f: x => 0, tipo: "constante" },
      { texto: "f(x) = 1", f: x => 1, tipo: "constante" },
      { texto: "f(x) = x", f: x => x, tipo: "balanceada" },
      { texto: "f(x) = NOT x", f: x => 1 - x, tipo: "balanceada" },
    ];
    const PASOS = [
      { chip: "H H", hacer: e => puerta(puerta(e, G.H, 0, 2), G.H, 1, 2),
        texto: "H en los dos qubits: las cuatro combinaciones a la vez. Los signos negativos vienen de que q1 empezó en 1." },
      { chip: "oráculo", hacer: (e, f) => oraculo(e, f),
        texto: "La única consulta a f. Las probabilidades siguen iguales: lo que cambió (o no) son los signos." },
      { chip: "H en q0", hacer: e => puerta(e, G.H, 0, 2),
        texto: "Interferencia: los signos deciden qué resultados se cancelan." },
    ];
    const elegir = crear("div", "lab-botones"), botones = crear("div", "lab-botones");
    botones.style.marginTop = "10px";
    const circuito = crear("div", "lab-circuito"), msg = crear("div", "lab-msg");
    msg.setAttribute("aria-live", "polite");
    raiz.append(elegir, botones, circuito);
    const pintar = tabla(raiz, 2);
    raiz.append(msg);
    let est, paso, actual = 2;

    function refrescar(texto) {
      [...elegir.children].forEach((b, i) => b.classList.toggle("elegido", i === actual));
      circuito.replaceChildren(crear("b", "ini", "01"));
      PASOS.slice(0, paso).forEach(p => circuito.append("→", crear("b", "", p.chip)));
      pintar(est);
      siguiente.disabled = paso === PASOS.length;
      msg.textContent = texto;
      if (window.narrador) window.narrador.decir(texto, true);
    }
    function reiniciar() {
      est = base(1, 2); paso = 0;
      refrescar("Función " + FUNCIONES[actual].texto + ". Empezamos con q0 en 0 y q1 en 1. Pulsa «Siguiente paso».");
    }
    FUNCIONES.forEach((fn, i) => boton(elegir, fn.texto, "", () => { actual = i; reiniciar(); }));
    const siguiente = boton(botones, "Siguiente paso", "puerta", () => {
      const p = PASOS[paso];
      est = p.hacer(est, FUNCIONES[actual].f); paso++;
      let texto = p.texto;
      if (paso === PASOS.length) {
        const q0 = est[2] * est[2] + est[3] * est[3] > 0.5 ? 1 : 0;
        texto += " Resultado: q0 siempre mide " + q0 + " → la función es " +
          (q0 ? "balanceada" : "constante") + ". (Y lo es: elegiste una " + FUNCIONES[actual].tipo + ".)";
      }
      refrescar(texto);
      if (window.sonido) window.sonido.estado(est);
    });
    boton(botones, "Reiniciar", "", reiniciar);
    reiniciar();
  }

  // Recorrido guiado: la página pulsa los botones sola y va contando lo que pasa.
  const pausa = ms => new Promise(listo => setTimeout(listo, ms));

  function guia(id, pasos) {
    const raiz = document.getElementById(id);
    const barra = crear("div", "lab-guia"), texto = crear("span", "lab-guia-texto");
    texto.setAttribute("aria-live", "polite");
    let turno = 0;
    const control = boton(barra, "▶ Recorrido guiado", "puerta", () => (control.dataset.activo ? (window.detenerGuia || detener)() : correr()));
    barra.append(texto);
    raiz.prepend(barra);

    const N = () => window.narrador;
    // Espera a que termine la voz; sin voz, deja tiempo para leer.
    const esperar = (promesa, leido) => Promise.all([promesa,
      pausa(N() && N().activa() ? 450 : Math.max(1800, leido.length * 55))]);

    function detener() {
      turno++;
      if (N()) N().callar();
      delete control.dataset.activo;
      control.textContent = "▶ Recorrido guiado";
      raiz.querySelectorAll(".pulsando").forEach(b => b.classList.remove("pulsando"));
      if (window.detenerGuia === detener) window.detenerGuia = null;
    }

    // anidado = true cuando lo lanza la narración de la página (ella manda y hace el desplazamiento).
    async function correr(anidado) {
      if (!anidado) {
        if (window.detenerGuia) window.detenerGuia();
        window.detenerGuia = detener;
      }
      const yo = ++turno;
      control.dataset.activo = "1";
      control.textContent = "■ Detener";
      if (N()) N().activar();
      // Siempre parte del estado inicial, aunque antes hayan tocado los botones.
      const reinicio = [...raiz.querySelectorAll("button")].find(x => x.textContent === "Reiniciar");
      if (reinicio) reinicio.click();
      if (!anidado) raiz.scrollIntoView({ behavior: "smooth", block: "start" });
      for (const p of pasos) {
        if (p.di) {
          texto.textContent = p.di;
          await esperar(N() ? N().decir(p.di, true) : Promise.resolve(), p.di);
        } else {
          const b = [...raiz.querySelectorAll("button")].find(x => x !== control && x.textContent === p.pulsa);
          b.classList.add("pulsando");
          await pausa(650);
          if (yo !== turno) return;
          b.click();
          b.classList.remove("pulsando");
          await esperar(N() ? N().fin() : Promise.resolve(), raiz.querySelector(".lab-msg").textContent);
        }
        if (yo !== turno) return;
      }
      detener();
      texto.textContent = "Fin del recorrido. Ahora prueba tú: predice, pulsa y comprueba.";
    }
    // Para la narración grabada: ejecuta un paso sin voz ni esperas, o vuelve al estado inicial.
    const botonDe = nombre => [...raiz.querySelectorAll("button")].find(x => x !== control && x.textContent === nombre);
    function aplicar(k) {
      const p = pasos[k];
      if (p.di) texto.textContent = p.di; else botonDe(p.pulsa).click();
    }
    function reiniciar() {
      const b = botonDe("Reiniciar");
      if (b) b.click();
      texto.textContent = "";
    }
    raiz.guia = { correr, detener, pasos, aplicar, reiniciar };
  }

  // Preguntas de predicción.
  document.querySelectorAll(".pregunta").forEach(caja => {
    const fila = crear("div", "lab-botones"), resp = crear("p", "resp");
    resp.setAttribute("aria-live", "polite");
    caja.dataset.opciones.split("|").forEach(op => boton(fila, op, "", e => {
      [...fila.children].forEach(b => b.classList.toggle("elegido", b === e.currentTarget));
      resp.textContent = op === caja.dataset.correcta ? caja.dataset.bien : caja.dataset.mal;
      if (window.narrador) window.narrador.decir(resp.textContent, true);
      caja.dispatchEvent(new CustomEvent("respuesta", { bubbles: true, detail: { bien: op === caja.dataset.correcta } }));
    }));
    caja.append(fila, resp);
  });

  libre("lab1", 1, [
    { texto: "H", hacer: e => puerta(e, G.H, 0, 1), explica: EXPLICA.H(""), ayuda: "Hadamard: crea superposición" },
    { texto: "X", hacer: e => puerta(e, G.X, 0, 1), explica: EXPLICA.X(""), ayuda: "NOT: intercambia 0 y 1" },
    { texto: "Z", hacer: e => puerta(e, G.Z, 0, 1), explica: EXPLICA.Z(""), ayuda: "Cambia el signo de la amplitud de 1" },
  ]);
  libre("lab2", 2, [
    { texto: "H en q0", hacer: e => puerta(e, G.H, 0, 2), explica: EXPLICA.H(" en q0") },
    { texto: "H en q1", hacer: e => puerta(e, G.H, 1, 2), explica: EXPLICA.H(" en q1") },
    { texto: "X en q0", hacer: e => puerta(e, G.X, 0, 2), explica: EXPLICA.X(" en q0") },
    { texto: "X en q1", hacer: e => puerta(e, G.X, 1, 2), explica: EXPLICA.X(" en q1") },
    { texto: "Z en q0", hacer: e => puerta(e, G.Z, 0, 2), explica: EXPLICA.Z(" en q0") },
    { texto: "Z en q1", hacer: e => puerta(e, G.Z, 1, 2), explica: EXPLICA.Z(" en q1") },
    { texto: "CNOT", hacer: cnot, explica: EXPLICA.CNOT(), ayuda: "Si q0 es 1, niega q1" },
  ]);
  deutsch("lab3");

  // --- Tema 1: los mismos botones, con un recorrido que explica cada regla ---
  const UNQUBIT = [
    { texto: "H", hacer: e => puerta(e, G.H, 0, 1), explica: EXPLICA.H(""), ayuda: "Suma y resta los dos números, por 0.707" },
    { texto: "X", hacer: e => puerta(e, G.X, 0, 1), explica: EXPLICA.X(""), ayuda: "Intercambia los dos números" },
    { texto: "Z", hacer: e => puerta(e, G.Z, 0, 1), explica: EXPLICA.Z(""), ayuda: "Cambia el signo del segundo número" },
  ];
  if (document.getElementById("t1a")) {
    libre("t1a", 1, UNQUBIT);
    guia("t1a", [
      { di: "Empezamos con toda la barra en el 0: es 0 seguro. Pulso X, que intercambia los dos números." },
      { pulsa: "X" },
      { di: "Ahora es 1 seguro. Pulso X otra vez y vuelve a donde estaba." },
      { pulsa: "X" },
      { di: "Ahora H: reparte el 0 seguro en dos partes iguales. Cada número queda en 0.707, que al cuadrado es la mitad." },
      { pulsa: "H" },
      { di: "Y ahora Z: le cambia el signo al segundo número. Mira la barra del 1: pasa al otro lado y cambia de color, pero su probabilidad sigue en 50 %." },
      { pulsa: "Z" },
    ]);
    libre("t1b", 1, UNQUBIT);
    guia("t1b", [
      { di: "Empiezo en 0 seguro y pulso H: mitad y mitad." },
      { pulsa: "H" },
      { di: "Si esto fuera una moneda, otra H la dejaría igual de mezclada. Mira qué pasa." },
      { pulsa: "H" },
      { di: "Volvió a 0 seguro. En la resta, la parte del 1 se canceló: eso es interferencia." },
      { di: "Ahora lo mismo, pero con una Z en medio." },
      { pulsa: "Reiniciar" },
      { pulsa: "H" },
      { pulsa: "Z" },
      { pulsa: "H" },
      { di: "Esta vez quedó en 1 seguro. El signo que puso Z decidió qué se cancelaba." },
    ]);
  }

  guia("lab1", [
    { di: "Esto es un qubit. Empieza en 0: toda la amplitud está en la primera barra. Voy a pulsar H." },
    { pulsa: "H" },
    { di: "Ahora mido 100 veces. Sale cerca de mitad y mitad, pero casi nunca exacto: es azar." },
    { pulsa: "Medir 100 veces" },
    { di: "Ahora Z. Mira la barra de amplitud del 1: cambia de lado, pero las probabilidades no se mueven." },
    { pulsa: "Z" },
    { di: "Y otra H. Piensa antes de que pulse: ¿volverá a 0?" },
    { pulsa: "H" },
    { di: "Quedó en 1 con certeza. Sin la Z habría vuelto a 0. Un signo que no se veía cambió el resultado: eso es interferencia." },
    { di: "Lo compruebo: reinicio y pulso H dos veces seguidas, sin Z." },
    { pulsa: "Reiniciar" },
    { pulsa: "H" },
    { pulsa: "H" },
    { di: "Volvió a 0. Una moneda lanzada dos veces no hace eso. Por último, H y medir." },
    { pulsa: "H" },
    { pulsa: "Medir" },
  ]);
  guia("lab2", [
    { di: "Dos qubits: cuatro resultados posibles y cuatro barras. Empiezo con H en q0." },
    { pulsa: "H en q0" },
    { di: "Ahora el CNOT, que niega q1 solo cuando q0 es 1." },
    { pulsa: "CNOT" },
    { di: "Este es el estado de Bell. Mido 100 veces: solo puede salir 00 o 11, los dos qubits siempre coinciden." },
    { pulsa: "Medir 100 veces" },
    { di: "Compara con esto: reinicio y pongo H en cada qubit, sin CNOT." },
    { pulsa: "Reiniciar" },
    { pulsa: "H en q0" },
    { pulsa: "H en q1" },
    { di: "Cuatro resultados con 25 %. Hay superposición, pero no entrelazamiento: saber un qubit no dice nada del otro." },
  ]);
  guia("lab3", [
    { di: "Empiezo con una función balanceada: f(x) = x. Mira los signos en cada paso." },
    { pulsa: "f(x) = x" },
    { pulsa: "Siguiente paso" },
    { pulsa: "Siguiente paso" },
    { pulsa: "Siguiente paso" },
    { di: "Ahora una función constante: f(x) = 0. Fíjate en qué pasa con los signos después del oráculo." },
    { pulsa: "f(x) = 0" },
    { pulsa: "Siguiente paso" },
    { pulsa: "Siguiente paso" },
    { pulsa: "Siguiente paso" },
    { di: "Con una sola consulta, el circuito distinguió los dos tipos de función. Prueba tú las otras dos." },
  ]);
})();
