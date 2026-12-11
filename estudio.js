// Temporizador de estudio: bloques cortos con una meta, descanso de 5 minutos y consejos para no
// adormecerse. El botón del menú abre y cierra el panel; con el reloj en marcha, el botón muestra
// el tiempo que falta. Todo se guarda en el navegador: si se recarga la página, el reloj sigue.
(function () {
  if (typeof document === "undefined") return;
  const $ = id => document.getElementById(id);
  const boton = $("estudio"), caja = $("estudio-caja");
  if (!boton || !caja) return;
  const reloj = $("estudio-reloj"), rotulo = $("estudio-fase"), meta = $("estudio-meta"), largo = $("estudio-largo");
  const accion = $("estudio-accion"), parar = $("estudio-parar"), consejo = $("estudio-consejo"), cuenta = $("estudio-cuenta");

  const DESCANSO = 5, CLAVE = "cuantica-estudio", TITULO = document.title;
  const CONSEJOS = [
    "Lee un párrafo, tapa la pantalla y explícalo con tus palabras.",
    "Antes de ver un resultado, intenta adivinarlo.",
    "¿Bostezas? El paso es muy grande: vuelve a algo más simple.",
    "Haz algo con las manos: usa el simulador o resuelve un ejercicio.",
    "Falta poco. Piensa qué frase dirás al terminar.",
  ];
  // fase: "quieto", "estudio", "descanso" o "listo" (terminó el descanso y espera otro bloque).
  let e = { fase: "quieto", fin: 0, resto: 0, pausado: false, minutos: 20, meta: "", dia: "", bloques: 0 };
  let abierta = false, tictac = null, ctx = null;

  const hoy = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) {} };
  try { e = Object.assign(e, JSON.parse(localStorage.getItem(CLAVE) || "{}")); } catch (x) {}
  if (![10, 20, 25].includes(e.minutos)) e.minutos = 20;
  if (!["quieto", "estudio", "descanso", "listo"].includes(e.fase)) e.fase = "quieto";
  meta.value = e.meta || "";
  largo.value = e.minutos;

  const enMarcha = () => e.fase === "estudio" || e.fase === "descanso";
  const falta = () => (e.pausado ? e.resto : Math.max(0, e.fin - Date.now()));
  const total = () => (e.fase === "descanso" ? DESCANSO : e.minutos) * 60000;
  const texto = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // Aviso suave de tres notas (y vibración en el celular) al terminar un bloque o un descanso.
  function avisar() {
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (x) {}
    if (!ctx) return;
    ctx.resume();
    [72, 76, 79].forEach((m, i) => {
      const osc = ctx.createOscillator(), gan = ctx.createGain(), t = ctx.currentTime + 0.05 + i * 0.28;
      osc.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      gan.gain.setValueAtTime(0.0001, t);
      gan.gain.linearRampToValueAtTime(0.25, t + 0.02);
      gan.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gan); gan.connect(ctx.destination);
      osc.start(t); osc.stop(t + 1);
    });
  }

  function empezar(fase) {
    e.fase = fase;
    e.pausado = false;
    e.fin = Date.now() + total();
  }

  function pintar() {
    const marcha = enMarcha(), ms = marcha ? falta() : e.minutos * 60000;
    reloj.textContent = texto(ms);
    rotulo.textContent = e.pausado ? "En pausa" : e.fase === "estudio" ? "Estudio" : e.fase === "descanso" ? "Descanso" : "Listo para empezar";
    window.rotular(boton, "reloj", marcha ? texto(ms) : "Estudiar");
    boton.classList.toggle("elegido", marcha);
    boton.classList.toggle("quieto", !marcha);
    boton.setAttribute("aria-expanded", abierta);
    caja.hidden = !abierta;
    accion.textContent = !marcha ? (e.fase === "listo" ? "Empezar otro bloque" : "Empezar") : e.pausado ? "Seguir" : "Pausa";
    parar.hidden = !marcha;
    largo.disabled = marcha;
    if (e.fase === "estudio")
      consejo.textContent = CONSEJOS[Math.floor((total() - ms) / 300000) % CONSEJOS.length];
    else if (e.fase === "descanso")
      consejo.textContent = "Bloque terminado. Di en voz alta, en una frase, qué aprendiste. Ahora párate, toma agua y deja el celular.";
    else if (e.fase === "listo")
      consejo.textContent = "Se acabó el descanso. Escribe la meta del siguiente bloque y empieza.";
    else consejo.textContent = "Escribe una meta pequeña y empieza. Estudia sentado derecho o de pie, con agua cerca.";
    cuenta.textContent = "Bloques de hoy: " + e.bloques;
    document.title = marcha ? texto(ms) + " · " + (e.fase === "estudio" ? "Estudio" : "Descanso") + " — " + TITULO : TITULO;
  }

  function tic() {
    if (e.dia !== hoy()) { e.dia = hoy(); e.bloques = 0; guardar(); }
    if (enMarcha() && !e.pausado && falta() <= 0) {
      if (e.fase === "estudio") { e.bloques++; empezar("descanso"); }   // el descanso empieza solo
      else e.fase = "listo";                                            // el estudio no: espera a la persona
      abierta = true;
      guardar();
      avisar();
    }
    if (enMarcha() && !e.pausado) { if (!tictac) tictac = setInterval(tic, 500); }
    else { clearInterval(tictac); tictac = null; }
    pintar();
  }

  boton.addEventListener("click", () => { abierta = !abierta; pintar(); });
  accion.addEventListener("click", () => {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!ctx && Contexto) ctx = new Contexto();          // se crea dentro de un clic para que pueda sonar después
    if (!enMarcha()) empezar("estudio");
    else if (e.pausado) { e.pausado = false; e.fin = Date.now() + e.resto; }
    else { e.resto = falta(); e.pausado = true; }
    guardar();
    tic();
  });
  parar.addEventListener("click", () => { e.fase = "quieto"; e.pausado = false; guardar(); tic(); });
  meta.addEventListener("input", () => { e.meta = meta.value; guardar(); });
  largo.addEventListener("change", () => { e.minutos = parseInt(largo.value, 10) || 20; guardar(); pintar(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tic(); });
  tic();
})();
