// Música ambiental generada en el navegador (Web Audio): no hay archivos de audio.
// Además, con la música activada, el laboratorio "suena": cada resultado posible es una nota.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("musica");
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!boton || !Audio) { if (boton) boton.hidden = true; return; }

  let ctx, salida, eco, reloj, activo = false, siguiente = 0, paso = 0;
  const frecuencia = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const ACORDES = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 64]];
  const PASO = 0.42;   // segundos; 16 pasos por acorde

  function nota(midi, cuando, dura, volumen, onda, ataque, destino) {
    const osc = ctx.createOscillator(), gan = ctx.createGain();
    osc.type = onda;
    osc.frequency.value = frecuencia(midi);
    gan.gain.setValueAtTime(0.0001, cuando);
    gan.gain.linearRampToValueAtTime(volumen, cuando + ataque);
    gan.gain.exponentialRampToValueAtTime(0.0001, cuando + dura);
    osc.connect(gan);
    gan.connect(destino || salida);
    osc.start(cuando);
    osc.stop(cuando + dura + 0.05);
  }

  function montar() {
    ctx = new Audio();
    salida = ctx.createGain();
    salida.gain.value = 0.0001;
    salida.connect(ctx.destination);
    eco = ctx.createGain();                       // entrada con eco suave
    const retardo = ctx.createDelay(1), vuelta = ctx.createGain(), mezcla = ctx.createGain();
    retardo.delayTime.value = 0.33;
    vuelta.gain.value = 0.35;
    mezcla.gain.value = 0.5;
    eco.connect(salida);
    eco.connect(retardo);
    retardo.connect(vuelta);
    vuelta.connect(retardo);
    retardo.connect(mezcla);
    mezcla.connect(salida);
  }

  function programar() {                           // agenda un poco por adelantado
    while (siguiente < ctx.currentTime + 0.6) {
      const acorde = ACORDES[Math.floor(paso / 16) % ACORDES.length], p = paso % 16;
      if (p === 0) acorde.forEach(m => nota(m, siguiente, 16 * PASO + 1.5, 0.035, "sine", 1.6));
      if (Math.random() < (p % 2 === 0 ? 0.85 : 0.3)) {
        const m = acorde[Math.floor(Math.random() * 4)] + (Math.random() < 0.5 ? 12 : 24);
        nota(m, siguiente, 1.4, 0.05, "triangle", 0.01, eco);
      }
      siguiente += PASO;
      paso++;
    }
  }

  function encender() {
    if (!ctx) montar();
    activo = true;
    ctx.resume();
    salida.gain.cancelScheduledValues(ctx.currentTime);
    salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), ctx.currentTime);
    salida.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 1.5);
    siguiente = ctx.currentTime + 0.1;
    programar();
    reloj = setInterval(programar, 200);
  }

  function apagar() {
    activo = false;
    clearInterval(reloj);
    salida.gain.cancelScheduledValues(ctx.currentTime);
    salida.gain.setValueAtTime(salida.gain.value, ctx.currentTime);
    salida.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    setTimeout(() => { if (!activo) ctx.suspend(); }, 600);
  }

  boton.addEventListener("click", () => {
    activo ? apagar() : encender();
    boton.setAttribute("aria-pressed", activo);
    boton.textContent = activo ? "♪ Música activada" : "♪ Activar música";
    boton.classList.toggle("elegido", activo);
  });
  document.addEventListener("visibilitychange", () => {
    if (ctx && activo) document.hidden ? ctx.suspend() : ctx.resume();
  });

  // Sonido del laboratorio: una nota por resultado posible; más probable = más fuerte;
  // amplitud negativa = una octava más grave.
  const escala = n => (n === 2 ? [72, 79] : [72, 76, 79, 84]);
  window.sonido = {
    estado(est) {
      if (!activo) return;
      const notas = escala(est.length);
      est.forEach((a, i) => {
        const p = a * a;
        if (p > 0.001) nota(notas[i] - (a < 0 ? 12 : 0), ctx.currentTime + 0.02 + i * 0.07, 1.2,
                            0.03 + 0.15 * p, a < 0 ? "triangle" : "sine", 0.01, eco);
      });
    },
    medida(i, total) {
      if (!activo) return;
      const m = escala(total)[i] + 12;
      nota(m, ctx.currentTime + 0.02, 0.9, 0.16, "sine", 0.005, eco);
      nota(m + 7, ctx.currentTime + 0.1, 0.9, 0.08, "sine", 0.005, eco);
    },
  };
})();
