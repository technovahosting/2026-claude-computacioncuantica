// Juegos cuánticos (página #juegos), basados en el libro de actividades «Qubits para curiosos»:
// la puerta perdida, predice el histograma, la caja negra (Deutsch) y la sopa de letras.
// Los datos y el simulador son funciones puras: se prueban con Node (module.exports).
// Lo que cambia al jugar va en <div>/<button>/<span> (nunca h1-h3, p, li ni tr) para que la narración
// grabada de la página siga coincidiendo.
(function () {
  const R = Math.SQRT1_2;
  const M = { H: [[R, R], [R, -R]], X: [[0, 1], [1, 0]], Z: [[1, 0], [0, -1]] };
  const KET = { "0": [1, 0], "1": [0, 1], "+": [R, R], "-": [R, -R] };
  const NOMBRE_KET = { "0": "|0⟩", "1": "|1⟩", "+": "|+⟩", "-": "|−⟩" };

  // ---------- Simulador (1 o 2 qubits; q0 es la primera cifra, como en el curso) ----------
  const limpiar = v => v.map(x => (Math.abs(x) < 1e-12 ? 0 : x));
  function puerta1(v, g) { const m = M[g]; return limpiar([m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]); }
  function puerta2(v, g, q) {                 // v = [a00, a01, a10, a11], q = 0 o 1
    const s = [0, 0, 0, 0], m = M[g], bit = q === 0 ? 2 : 1;
    for (let i = 0; i < 4; i++) { const b = i & bit ? 1 : 0; for (let nb = 0; nb < 2; nb++) s[nb ? i | bit : i & ~bit] += m[nb][b] * v[i]; }
    return limpiar(s);
  }
  const cnot = v => [v[0], v[1], v[3], v[2]];  // control q0, objetivo q1
  // Igual salvo un signo global (que no se puede medir).
  const igual = (a, b) => [1, -1].some(s => a.every((x, i) => Math.abs(x - s * b[i]) < 1e-9));
  function queKet(v) { for (const k in KET) if (igual(v, KET[k])) return k; return null; }

  // ---------- 1. La puerta perdida ----------
  // pasos: puertas fijas ("H") o huecos ("?"). solo: puertas permitidas en los huecos.
  const PERDIDA = [
    { ini: "0", fin: "1", pasos: ["?"] },
    { ini: "+", fin: "-", pasos: ["?"] },
    { ini: "0", fin: "1", pasos: ["H", "?", "H"] },
    { ini: "0", fin: "-", pasos: ["?", "?"], nota: "Tiene dos soluciones distintas: ¡encuentra ambas!" },
    { ini: "1", fin: "-", pasos: ["?"] },
    { ini: "0", fin: "0", pasos: ["H", "?", "H"], nota: "Ojo: H·H no hace nada, y la puerta no puede faltar." },
    { ini: "0", fin: "1", pasos: ["?", "?", "?"], solo: ["H", "Z"], nota: "Solo puedes usar H y Z. ¿Por qué funciona tu respuesta?" }
  ];
  function correr(ini, pasos) { return pasos.reduce((v, g) => puerta1(v, g), KET[ini]); }
  function soluciones(r) {
    const op = r.solo || ["X", "Z", "H"], huecos = r.pasos.filter(p => p === "?").length, out = [];
    (function va(elegidas) {
      if (elegidas.length === huecos) {
        let k = 0; const pasos = r.pasos.map(p => (p === "?" ? elegidas[k++] : p));
        if (queKet(correr(r.ini, pasos)) === r.fin) out.push(elegidas.join(""));
        return;
      }
      op.forEach(g => va(elegidas.concat(g)));
    })([]);
    return out;
  }

  // ---------- 2. Predice el histograma ----------
  // Cada paso: { q0: "H" } , { q1: "X" }, { q0: "X", q1: "H" } o "CNOT".
  const HISTO = [
    { nombre: "A", pasos: [{ q0: "X" }] },
    { nombre: "B", pasos: [{ q0: "H" }] },
    { nombre: "C", pasos: [{ q0: "H" }, "CNOT"] },
    { nombre: "D", pasos: [{ q0: "X" }, "CNOT"] },
    { nombre: "E", pasos: [{ q1: "X" }, "CNOT"] },
    { nombre: "F", pasos: [{ q0: "H", q1: "H" }] },
    { nombre: "G", pasos: [{ q0: "H" }, "CNOT", { q1: "X" }] },
    { nombre: "H", pasos: [{ q0: "X", q1: "H" }] }
  ];
  function estado2(pasos) {
    return pasos.reduce((v, p) => {
      if (p === "CNOT") return cnot(v);
      if (p.q0) v = puerta2(v, p.q0, 0);
      if (p.q1) v = puerta2(v, p.q1, 1);
      return v;
    }, [1, 0, 0, 0]);
  }
  const probs = v => v.map(a => Math.round(a * a * 100));

  // ---------- 3. La caja negra (Deutsch) ----------
  const CAJAS = [
    { f: x => 0, txt: "f(x) = 0", tipo: "constante" },
    { f: x => 1, txt: "f(x) = 1", tipo: "constante" },
    { f: x => x, txt: "f(x) = x", tipo: "balanceada" },
    { f: x => 1 - x, txt: "f(x) = NOT x", tipo: "balanceada" }
  ];
  function deutsch(f) {                       // X en q1, H en ambos, oráculo, H en q0: medir q0
    let v = [1, 0, 0, 0];
    v = puerta2(v, "X", 1); v = puerta2(v, "H", 0); v = puerta2(v, "H", 1);
    const s = [0, 0, 0, 0];
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) s[2 * x + (y ^ f(x))] += v[2 * x + y];
    v = puerta2(s, "H", 0);
    const p1 = v[2] * v[2] + v[3] * v[3];
    return p1 > .5 ? 1 : 0;                   // es determinista: 0 o 1 con probabilidad 100 %
  }

  // ---------- 4. Sopa de letras ----------
  const SOPA = ["OTNEIMAZALERTNE", "OEBMPXTRORESERR", "APPUERTAFUAEFEQ", "USUPERPOSICIOND", "SBLXRQHRBSQDSBH",
    "GMIBIDARPESAECP", "LEUSRUDRGZLISPR", "SDKQQRATONCLTHF", "ZIRUISMGPEIOADA", "TCNBPLACXHRODCS",
    "GIXIJDREZVCXOME", "EOITEPDHDNUQFXH", "FNZORNLDUTILPMA", "OORACULOGMTLCMA", "LSPPZHCOLBOANLR"];
  const PALABRAS = {
    AMPLITUD: "Número (α o β) cuyo cuadrado da la probabilidad.",
    BELL: "Estado entrelazado (|00⟩ + |11⟩)/√2.",
    BLOCH: "Esfera para visualizar un qubit.",
    CIRCUITO: "Secuencia de puertas que termina con una medición.",
    CNOT: "Puerta de dos qubits: NOT condicionado.",
    ENTRELAZAMIENTO: "Correlación cuántica entre qubits.",
    ESTADO: "Lo que describe al qubit: sus amplitudes.",
    FASE: "Signo o ángulo de una amplitud; se nota con interferencia.",
    HADAMARD: "Puerta H: crea superposiciones 50/50.",
    MEDICION: "Lectura del qubit; destruye la superposición.",
    ORACULO: "Caja negra que codifica una función.",
    PUERTA: "Operación sobre uno o más qubits.",
    QISKIT: "Biblioteca de Python para circuitos cuánticos.",
    QUBIT: "Unidad básica de información cuántica.",
    SUPERPOSICION: "Combinación α|0⟩ + β|1⟩ de estados."
  };
  // Letras entre dos casillas en línea recta (horizontal, vertical o diagonal); null si no están alineadas.
  function linea(a, b) {
    const df = b[0] - a[0], dc = b[1] - a[1], n = Math.max(Math.abs(df), Math.abs(dc));
    if (!(df === 0 || dc === 0 || Math.abs(df) === Math.abs(dc))) return null;
    const sf = Math.sign(df), sc = Math.sign(dc), celdas = [];
    for (let k = 0; k <= n; k++) celdas.push([a[0] + sf * k, a[1] + sc * k]);
    return celdas;
  }
  function palabraEn(celdas) {
    const w = celdas.map(([f, c]) => SOPA[f][c]).join(""), r = w.split("").reverse().join("");
    return PALABRAS[w] ? w : PALABRAS[r] ? r : null;
  }

  const DATOS = { KET, PERDIDA, HISTO, CAJAS, SOPA, PALABRAS, correr, queKet, soluciones, estado2, probs, deutsch, linea, palabraEn };
  if (typeof module !== "undefined") module.exports = DATOS;
  if (typeof document === "undefined") return;

  // =====================================================================================
  // Pantalla
  // =====================================================================================
  const CLAVE = "cc-juegos";
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const est = Object.assign({ perdida: {}, histo: {}, sopa: [], caja: { mejor: 0, partidas: 0 } }, leer());
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const P = () => window.perfil || { coma: () => "", nombre: () => "" };
  const el = (tag, attrs, hijos) => {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined) return;
      if (k === "text") e.textContent = v; else if (k === "html") e.innerHTML = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
    });
    (hijos || []).forEach(h => h && e.append(h));
    return e;
  };
  const bien = t => "¡Bien" + P().coma() + "! " + t;

  // Pequeños sonidos (si la música está apagada, igual suenan bajito).
  let ctx = null;
  function tono(f, d, r) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (r || 0);
      o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  const acierto = () => [523, 659, 784].forEach((f, i) => tono(f, .25, i * .09));
  const fallo = () => tono(196, .3);

  function marcador() {
    const caja = document.getElementById("j-marcador");
    if (!caja) return;
    const p = Object.keys(est.perdida).length, h = Object.keys(est.histo).length, s = est.sopa.length;
    const total = p + h + s + (est.caja.mejor >= 5 ? 1 : 0), max = PERDIDA.length + HISTO.length + 15 + 1;
    caja.innerHTML = "";
    caja.append(
      el("div", { class: "j-chips" }, [
        el("span", { text: "🧩 Puerta perdida " + p + "/" + PERDIDA.length }),
        el("span", { text: "📊 Histogramas " + h + "/" + HISTO.length }),
        el("span", { text: "📦 Caja negra: récord " + est.caja.mejor + "/5" }),
        el("span", { text: "🔤 Sopa " + s + "/15" })
      ]),
      el("div", { class: "j-barra", title: total + " de " + max }, [el("i", { style: "width:" + Math.round(100 * total / max) + "%" })])
    );
  }

  // ---------- Dibujo de un circuito de 1 qubit ----------
  function ket(k, cls) { return el("span", { class: "j-ket " + (cls || ""), text: NOMBRE_KET[k] }); }

  function montarPerdida(caja) {
    caja.innerHTML = "";
    PERDIDA.forEach((r, i) => {
      const elegidas = r.pasos.map(p => (p === "?" ? null : p));
      const op = r.solo || ["X", "Z", "H"];
      const msg = el("div", { class: "j-msg", "aria-live": "polite" });
      const fila = el("div", { class: "j-circ" });
      const tarjeta = el("div", { class: "j-tarjeta" + (est.perdida[i] ? " hecho" : "") }, [
        el("div", { class: "j-tit", text: (i === PERDIDA.length - 1 ? "★ Desafío extra" : "Reto " + (i + 1)) + (est.perdida[i] ? " ✓" : "") }),
        r.nota ? el("div", { class: "j-nota", text: r.nota }) : null,
        fila, msg
      ]);
      function pintar() {
        fila.innerHTML = "";
        fila.append(ket(r.ini));
        r.pasos.forEach((p, k) => {
          fila.append(el("span", { class: "j-cable" }));
          if (p !== "?") fila.append(el("span", { class: "j-puerta fija", text: p }));
          else fila.append(el("button", { type: "button", class: "j-puerta hueco" + (elegidas[k] ? " puesta" : ""), text: elegidas[k] || "?",
            "aria-label": "Hueco " + (k + 1) + ": " + (elegidas[k] || "vacío") + ". Toca para cambiar",
            onclick: () => { const a = op.indexOf(elegidas[k]); elegidas[k] = op[(a + 1) % op.length]; pintar(); revisar(); } }));
        });
        fila.append(el("span", { class: "j-cable" }), ket(r.fin, "meta"));
      }
      function revisar() {
        if (elegidas.some(x => !x)) { msg.textContent = "Toca cada ? para elegir: " + op.join(", ") + "."; msg.className = "j-msg"; return; }
        const k = queKet(correr(r.ini, elegidas));
        if (k === r.fin) {
          const clave = elegidas.filter((x, j) => r.pasos[j] === "?").join("");
          const prev = est.perdida[i] || [];
          if (prev.indexOf(clave) < 0) { est.perdida[i] = prev.concat(clave); guardar(); marcador(); }
          const sols = soluciones(r), faltan = sols.filter(s => est.perdida[i].indexOf(s) < 0);
          msg.textContent = bien("Llega a " + NOMBRE_KET[r.fin] + ".") + (faltan.length ? " Hay otra solución más: ¿la encuentras?" : sols.length > 1 ? " Encontraste las " + sols.length + " soluciones." : "");
          msg.className = "j-msg ok"; tarjeta.classList.add("hecho");
          tarjeta.querySelector(".j-tit").textContent = (i === PERDIDA.length - 1 ? "★ Desafío extra" : "Reto " + (i + 1)) + " ✓";
          acierto();
        } else {
          msg.textContent = "Con esas puertas termina en " + (k ? NOMBRE_KET[k] : "otro estado") + ", no en " + NOMBRE_KET[r.fin] + ". Prueba otra.";
          msg.className = "j-msg mal"; fallo();
        }
      }
      pintar();
      msg.textContent = "Toca cada ? para elegir: " + op.join(", ") + ".";
      caja.append(tarjeta);
    });
  }

  // ---------- Circuito de 2 qubits en HTML ----------
  function circuito2(pasos) {
    const c = el("div", { class: "j-circ2", style: "grid-template-columns: 44px repeat(" + (pasos.length + 1) + ", 46px)" });
    ["q0", "q1"].forEach((q, fila) => {
      c.append(el("span", { class: "j-q", text: q + " 0" }));
      pasos.forEach(p => {
        const celda = el("span", { class: "j-c" });
        if (p === "CNOT") celda.append(el("span", { class: fila === 0 ? "j-punto" : "j-mas", text: fila === 0 ? "" : "⊕" }), el("span", { class: "j-vert " + (fila === 0 ? "abajo" : "arriba") }));
        else if (p[q]) celda.append(el("span", { class: "j-puerta fija chica", text: p[q] }));
        c.append(celda);
      });
      c.append(el("span", { class: "j-c" }, [el("span", { class: "j-medir", text: "◠", title: "medir" })]));
    });
    return c;
  }

  const OPC = [0, 25, 50, 75, 100];
  function montarHisto(caja) {
    caja.innerHTML = "";
    HISTO.forEach((h, i) => {
      const real = probs(estado2(h.pasos));
      const tuyo = est.histo[i] ? real.slice() : [0, 0, 0, 0];
      const msg = el("div", { class: "j-msg", "aria-live": "polite" });
      const barras = el("div", { class: "j-histo" });
      const suma = el("div", { class: "j-suma" });
      const tarjeta = el("div", { class: "j-tarjeta" + (est.histo[i] ? " hecho" : "") }, [
        el("div", { class: "j-tit", text: "Circuito " + h.nombre + (est.histo[i] ? " ✓" : "") }),
        circuito2(h.pasos), barras, suma,
        el("div", { class: "j-fila" }, [
          el("button", { type: "button", text: "Comprobar", onclick: comprobar }),
          el("button", { type: "button", text: "Medir 100 veces", onclick: medir })
        ]),
        msg
      ]);
      function pintar(conteos) {
        barras.innerHTML = "";
        ["00", "01", "10", "11"].forEach((r, k) => {
          const alto = conteos ? conteos[k] : tuyo[k];
          barras.append(el("button", { type: "button", class: "j-bar", "aria-label": r + ": " + tuyo[k] + " %. Toca para cambiar",
            onclick: () => { tuyo[k] = OPC[(OPC.indexOf(tuyo[k]) + 1) % OPC.length]; pintar(); } }, [
            el("span", { class: "j-val", text: conteos ? conteos[k] : tuyo[k] + " %" }),
            el("span", { class: "j-col" }, [el("i", { class: conteos ? "medido" : "", style: "height:" + alto + "%" })]),
            el("span", { class: "j-etq", text: r })
          ]));
        });
        const s = tuyo.reduce((a, b) => a + b, 0);
        suma.textContent = conteos ? "Así salió al medir 100 veces (cambia en cada intento)." : "Suma: " + s + " %" + (s === 100 ? " ✓" : " (debe dar 100 %)");
      }
      function comprobar() {
        if (tuyo.every((x, k) => x === real[k])) {
          if (!est.histo[i]) { est.histo[i] = 1; guardar(); marcador(); }
          tarjeta.classList.add("hecho"); tarjeta.querySelector(".j-tit").textContent = "Circuito " + h.nombre + " ✓";
          msg.textContent = bien(explica(real)); msg.className = "j-msg ok"; acierto();
        } else {
          const s = tuyo.reduce((a, b) => a + b, 0);
          msg.textContent = s !== 100 ? "Las probabilidades deben sumar 100 %." : "Todavía no. Sigue el circuito paso a paso: ¿qué hace cada puerta con q0 y con q1?";
          msg.className = "j-msg mal"; fallo();
        }
      }
      function medir() {
        const v = estado2(h.pasos), c = [0, 0, 0, 0];
        for (let n = 0; n < 100; n++) { let r = Math.random(), a = 0; for (let k = 0; k < 4; k++) { a += v[k] * v[k]; if (r < a || k === 3) { c[k]++; break; } } }
        pintar(c); tono(440, .12);
        setTimeout(() => pintar(), 2600);
      }
      pintar();
      caja.append(tarjeta);
    });
  }
  function explica(p) {
    const salen = ["00", "01", "10", "11"].filter((r, k) => p[k] > 0);
    if (salen.length === 1) return "Siempre sale " + salen[0] + ".";
    if (salen.length === 4) return "Los cuatro resultados salen por igual: cada qubit va por su lado.";
    const [a, b] = salen;
    const coinciden = (a === "00" && b === "11") || (a === "01" && b === "10");
    return "Mitad " + a + " y mitad " + b + "." + (coinciden ? " Los dos qubits están entrelazados: " + (a === "00" ? "siempre coinciden." : "siempre son distintos.") : "");
  }

  // ---------- La caja negra ----------
  function montarCaja(caja) {
    let ronda = 0, aciertos = 0, consultas = 0, cajaActual = null, usadas = [], cuantica = false;
    const zona = el("div", { class: "j-tarjeta j-caja" });
    caja.innerHTML = "";
    caja.append(zona);
    function nueva() {
      if (ronda === 5) return fin();
      ronda++; cajaActual = CAJAS[Math.floor(Math.random() * 4)]; usadas = []; cuantica = false;
      pintar("Ronda " + ronda + " de 5. Hay una caja nueva. ¿Es constante o balanceada?");
    }
    function pintar(texto, tipo) {
      zona.innerHTML = "";
      zona.append(
        el("div", { class: "j-tit", text: "📦 Ronda " + ronda + "/5 · Aciertos: " + aciertos + " · Consultas usadas: " + consultas }),
        el("div", { class: "j-cajanegra", text: "f ?" }),
        el("div", { class: "j-fila" }, [
          el("button", { type: "button", text: "Clásica: preguntar f(0)", disabled: usadas.indexOf(0) >= 0 || cuantica ? "" : null, onclick: () => clasica(0) }),
          el("button", { type: "button", text: "Clásica: preguntar f(1)", disabled: usadas.indexOf(1) >= 0 || cuantica ? "" : null, onclick: () => clasica(1) }),
          el("button", { type: "button", class: "j-cuant", text: "⚛ Circuito de Deutsch (1 consulta)", disabled: cuantica || usadas.length ? "" : null, onclick: () => cuant() })
        ]),
        el("div", { class: "j-respuestas" }, usadas.map(x => el("span", { text: "f(" + x + ") = " + cajaActual.f(x) }))
          .concat(cuantica ? [el("span", { class: "j-cuant", text: "q0 midió " + deutsch(cajaActual.f) }) ] : [])),
        el("div", { class: "j-fila" }, [
          el("button", { type: "button", class: "j-decidir", text: "Es constante", onclick: () => decidir("constante") }),
          el("button", { type: "button", class: "j-decidir", text: "Es balanceada", onclick: () => decidir("balanceada") })
        ]),
        el("div", { class: "j-msg " + (tipo || ""), "aria-live": "polite", text: texto })
      );
    }
    function clasica(x) { usadas.push(x); consultas++; tono(330, .1); pintar("La caja respondió f(" + x + ") = " + cajaActual.f(x) + "." + (usadas.length === 1 ? " Con una sola respuesta clásica todavía no se puede saber." : "")); }
    function cuant() { cuantica = true; consultas++; tono(660, .15); const m = deutsch(cajaActual.f); pintar("El circuito consultó la caja una vez y q0 midió " + m + ". Recuerda: 0 → constante, 1 → balanceada."); }
    function decidir(t) {
      if (!usadas.length && !cuantica) { pintar("Primero consulta la caja: adivinar al azar no vale.", "mal"); return; }
      const ok = t === cajaActual.tipo;
      if (ok) { aciertos++; acierto(); } else fallo();
      const txt = (ok ? "✓ Correcto: " : "✗ No: ") + "la caja era " + cajaActual.txt + ", " + cajaActual.tipo + ".";
      zona.querySelectorAll("button").forEach(b => (b.disabled = true));
      zona.append(el("div", { class: "j-fila" }, [el("button", { type: "button", class: "j-sig", text: ronda < 5 ? "Siguiente caja →" : "Ver resultado", onclick: nueva })]));
      const m = zona.querySelector(".j-msg"); m.textContent = txt; m.className = "j-msg " + (ok ? "ok" : "mal");
    }
    function fin() {
      est.caja.partidas++;
      if (aciertos > est.caja.mejor) est.caja.mejor = aciertos;
      guardar(); marcador();
      zona.innerHTML = "";
      const ventaja = aciertos === 5 && consultas === 5;
      zona.append(
        el("div", { class: "j-tit", text: "Resultado: " + aciertos + " de 5 cajas, con " + consultas + " consultas" }),
        el("div", { class: "j-msg " + (aciertos === 5 ? "ok" : ""), text: ventaja
          ? bien("Resolviste las 5 cajas con 5 consultas: una por caja. Una computadora clásica necesita 10. ¡Eso es la ventaja cuántica!")
          : aciertos === 5 ? bien("Acertaste las 5. Ahora inténtalo con una sola consulta por caja: usa el circuito de Deutsch.")
          : "Acertaste " + aciertos + ". Pista: el circuito de Deutsch nunca se equivoca y usa una sola consulta." }),
        el("div", { class: "j-fila" }, [el("button", { type: "button", text: "Jugar otra vez", onclick: () => { ronda = 0; aciertos = 0; consultas = 0; nueva(); } })])
      );
      if (aciertos === 5) acierto();
    }
    zona.append(
      el("div", { class: "j-tit", text: "📦 La caja negra" }),
      el("div", { class: "j-msg", text: "Cinco cajas al azar. Cada consulta cuenta. Meta: acertar las 5 con solo 5 consultas." }),
      el("div", { class: "j-fila" }, [el("button", { type: "button", class: "j-sig", text: "Empezar", onclick: nueva })])
    );
  }

  // ---------- Sopa de letras ----------
  function montarSopa(caja) {
    caja.innerHTML = "";
    let inicio = null;
    const COLORES = ["#f6c343", "#7fd1ae", "#8fb7ff", "#f59fb0", "#c5a3ff", "#ffb37a"];
    const tablero = el("div", { class: "j-sopa" });
    const lista = el("div", { class: "j-palabras" });
    const msg = el("div", { class: "j-msg", "aria-live": "polite", text: "Toca la primera letra de una palabra y después la última." });
    const celdas = [];
    SOPA.forEach((fila, f) => fila.split("").forEach((l, c) => {
      const b = el("button", { type: "button", class: "j-letra", text: l, "aria-label": l + ", fila " + (f + 1) + ", columna " + (c + 1), onclick: () => tocar(f, c) });
      celdas.push(b); tablero.append(b);
    }));
    const celda = (f, c) => celdas[f * 15 + c];
    function tocar(f, c) {
      if (!inicio) { inicio = [f, c]; celda(f, c).classList.add("inicio"); return; }
      const a = inicio; inicio = null; celda(a[0], a[1]).classList.remove("inicio");
      if (a[0] === f && a[1] === c) return;
      const cs = linea(a, [f, c]), w = cs && palabraEn(cs);
      if (!w) { msg.textContent = cs ? "Ahí no hay ninguna palabra de la lista." : "Las palabras van en línea recta: horizontal, vertical o diagonal."; msg.className = "j-msg mal"; fallo(); return; }
      if (est.sopa.indexOf(w) >= 0) { msg.textContent = w + " ya la encontraste."; msg.className = "j-msg"; return; }
      est.sopa.push(w); guardar(); marcador(); pintar();
      msg.textContent = (est.sopa.length === 15 ? bien("¡Encontraste las 15 palabras! ") : "✓ " + w + ": ") + PALABRAS[w];
      msg.className = "j-msg ok"; acierto();
    }
    function pintar() {
      celdas.forEach(b => { b.style.background = ""; b.classList.remove("hallada"); });
      est.sopa.forEach((w, i) => {
        // Busca la palabra en la cuadrícula para colorearla.
        for (let f = 0; f < 15; f++) for (let c = 0; c < 15; c++) for (const [df, dc] of [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]]) {
          const fin = [f + df * (w.length - 1), c + dc * (w.length - 1)];
          if (fin[0] < 0 || fin[1] < 0 || fin[0] > 14 || fin[1] > 14) continue;
          const cs = linea([f, c], fin);
          if (cs.map(([a, b]) => SOPA[a][b]).join("") === w) cs.forEach(([a, b]) => { const x = celda(a, b); x.style.background = COLORES[i % COLORES.length]; x.classList.add("hallada"); });
        }
      });
      lista.innerHTML = "";
      Object.keys(PALABRAS).forEach(w => lista.append(el("span", { class: est.sopa.indexOf(w) >= 0 ? "si" : "", text: (est.sopa.indexOf(w) >= 0 ? "✓ " : "☐ ") + w, title: PALABRAS[w] })));
    }
    pintar();
    caja.append(el("div", { class: "j-tarjeta" }, [tablero, lista, msg,
      el("div", { class: "j-fila" }, [el("button", { type: "button", text: "Borrar lo encontrado", onclick: () => { est.sopa = []; guardar(); marcador(); pintar(); } })])]));
  }

  function montar() {
    const sec = document.getElementById("juegos");
    if (!sec || sec.dataset.listo) return;
    sec.dataset.listo = "1";
    const cab = document.getElementById("j-cab");
    if (cab) {
      cab.append(el("button", { type: "button", text: "♪ Música de fondo", onclick: () => { const m = document.getElementById("musica"); if (m) m.click(); } }));
      if (window.perfil && !/[?&]guion\b/.test(location.search)) window.perfil.montar(cab);
    }
    marcador();
    const m = (id, f) => { const c = document.getElementById(id); if (c) f(c); };
    m("j-perdida", montarPerdida); m("j-histo", montarHisto); m("j-caja", montarCaja); m("j-sopa", montarSopa);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
