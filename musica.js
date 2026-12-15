// Música de fondo opcional. Varias fuentes, que se eligen en una lista y se recuerdan:
//   - "libre": pistas con licencia libre guardadas en musica/ (funcionan sin internet);
//   - "compuesta": música generada en el navegador (Web Audio), sin archivos;
//   - "youtube", "yt-…": un video incrustado de YouTube (necesita internet). Ver VIDEOS.
// La pieza compuesta se compone una vez, se guarda en memoria como audio y la reproduce un <audio> en bucle:
// así sigue sonando al cambiar de ventana o con el celular bloqueado, cosa que el navegador no
// permite a un programa que va tocando nota por nota.
// Además, con la música activada, el laboratorio "suena": cada resultado posible es una nota.
(function () {
  if (typeof document === "undefined") return;
  const boton = document.getElementById("musica");
  const Contexto = window.AudioContext || window.webkitAudioContext;
  const Fuera = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!boton || !Contexto) { if (boton) boton.hidden = true; return; }

  const frecuencia = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const ACORDES = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 64]];
  const PASO = 0.42;                                  // segundos; 16 pasos por acorde
  const PASOS = 16 * ACORDES.length * 4;              // la pieza: cuatro vueltas a los acordes
  const LARGO = PASOS * PASO, COLA = 4;               // la cola (ecos finales) se mezcla con el inicio
  const VOLUMEN = 0.8;

  let ctx, salida, eco, reloj, siguiente = 0, paso = 0;   // sonido en directo (laboratorio)
  let activo = false, preparando = false, pista = null, grabada = false, enVivo = false, subida;

  // Pistas libres: Kevin MacLeod (incompetech.com), licencia CC BY 4.0. Ver musica/CREDITOS.md.
  const PISTAS = [
    ["Deliberate Thought", "musica/deliberate-thought.mp3"],
    ["Floating Cities", "musica/floating-cities.mp3"],
    ["Dreamy Flashback", "musica/dreamy-flashback.mp3"],
    ["Chill Wave", "musica/chill-wave.mp3"],
    ["Ether Vox", "musica/ether-vox.mp3"],
    ["Dream Culture", "musica/dream-culture.mp3"],
  ];
  // Videos de YouTube (subidos por sus autores): opción de la lista → [video, título, canal].
  const VIDEOS = {
    "youtube": ["xAR6N9N8e6U", "Music for Work — Deep Focus Mix", "Chill Music Lab"],
    "yt-badapple": ["i41KoE0iMYU", "Bad Apple!! feat. nomico", "Alstroemeria Records"],
    "yt-megalovania": ["KK3KXAECte4", "MEGALOVANIA (UNDERTALE Soundtrack)", "Toby Fox"],
  };
  const FUENTES = ["libre", "compuesta"].concat(Object.keys(VIDEOS));
  const caja = document.getElementById("musica-caja"), lista = document.getElementById("musica-cual");
  const credito = document.getElementById("musica-credito"), video = document.getElementById("musica-yt");
  let fuente = "libre", libre = null, numero = Math.floor(Math.random() * PISTAS.length);
  let cambiando = false, aviso = "";
  try { fuente = localStorage.getItem("cuantica-musica") || fuente; } catch (e) {}
  if (!FUENTES.includes(fuente)) fuente = "libre";
  if (lista) lista.value = fuente;

  // Volumen de la música (0 a 100), igual para todas las fuentes; se recuerda.
  const barra = document.getElementById("musica-vol"), nivel = document.getElementById("musica-nivel");
  const menos = document.getElementById("musica-menos"), mas = document.getElementById("musica-mas");
  let volumen = 60;
  try { const v = parseInt(localStorage.getItem("cuantica-volumen"), 10); if (v >= 0 && v <= 100) volumen = v; } catch (e) {}
  // Al video de YouTube se le habla con mensajes: es la forma oficial de mandar su reproductor.
  // Sin "id" y "channel" el reproductor no hace caso a la orden (comprobado con setVolume).
  function alVideo(orden, datos) {
    const marco = video && video.querySelector("iframe");
    if (!marco || !marco.contentWindow) return;
    try { marco.contentWindow.postMessage(JSON.stringify(Object.assign({ event: orden, id: 1, channel: "widget" }, datos)), "https://www.youtube-nocookie.com"); } catch (e) {}
  }
  function aplicarVolumen() {
    if (libre) libre.volume = volumen / 100;
    if (pista && grabada) { clearInterval(subida); pista.volume = volumen / 100; }
    alVideo("command", { func: "setVolume", args: [volumen] });
    if (!nivel) return;
    nivel.textContent = volumen + "%";
    menos.disabled = volumen <= 0;
    mas.disabled = volumen >= 100;
  }
  function cambiarVolumen(paso) {
    volumen = Math.max(0, Math.min(100, volumen + paso));
    try { localStorage.setItem("cuantica-volumen", volumen); } catch (e) {}
    aplicarVolumen();
  }
  if (menos) menos.addEventListener("click", () => cambiarVolumen(-10));
  if (mas) mas.addEventListener("click", () => cambiarVolumen(10));

  function nota(c, midi, cuando, dura, volumen, onda, ataque, destino) {
    const osc = c.createOscillator(), gan = c.createGain();
    osc.type = onda;
    osc.frequency.value = frecuencia(midi);
    gan.gain.setValueAtTime(0.0001, cuando);
    gan.gain.linearRampToValueAtTime(volumen, cuando + ataque);
    gan.gain.exponentialRampToValueAtTime(0.0001, cuando + dura);
    osc.connect(gan);
    gan.connect(destino);
    osc.start(cuando);
    osc.stop(cuando + dura + 0.05);
  }

  // Salida con una entrada de eco suave.
  function cadena(c, volumen) {
    const sal = c.createGain(), ent = c.createGain();
    const retardo = c.createDelay(1), vuelta = c.createGain(), mezcla = c.createGain();
    sal.gain.value = volumen;
    sal.connect(c.destination);
    retardo.delayTime.value = 0.33;
    vuelta.gain.value = 0.35;
    mezcla.gain.value = 0.5;
    ent.connect(sal);
    ent.connect(retardo);
    retardo.connect(vuelta);
    vuelta.connect(retardo);
    retardo.connect(mezcla);
    mezcla.connect(sal);
    return { sal, ent };
  }

  // Las notas de un paso: el acorde de fondo al empezar cada compás y, a veces, una nota suelta.
  function tocarPaso(c, k, cuando, sal, ent) {
    const acorde = ACORDES[Math.floor(k / 16) % ACORDES.length], p = k % 16;
    if (p === 0) acorde.forEach(m => nota(c, m, cuando, 16 * PASO + 1.5, 0.035, "sine", 1.6, sal));
    if (Math.random() < (p % 2 === 0 ? 0.85 : 0.3)) {
      const m = acorde[Math.floor(Math.random() * 4)] + (Math.random() < 0.5 ? 12 : 24);
      nota(c, m, cuando, 1.4, 0.05, "triangle", 0.01, ent);
    }
  }

  function wav(muestras, tasa) {
    const datos = new DataView(new ArrayBuffer(44 + muestras.length * 2));
    const letras = (pos, t) => { for (let i = 0; i < t.length; i++) datos.setUint8(pos + i, t.charCodeAt(i)); };
    letras(0, "RIFF"); datos.setUint32(4, 36 + muestras.length * 2, true); letras(8, "WAVEfmt ");
    datos.setUint32(16, 16, true); datos.setUint16(20, 1, true); datos.setUint16(22, 1, true);
    datos.setUint32(24, tasa, true); datos.setUint32(28, tasa * 2, true);
    datos.setUint16(32, 2, true); datos.setUint16(34, 16, true);
    letras(36, "data"); datos.setUint32(40, muestras.length * 2, true);
    for (let i = 0; i < muestras.length; i++)
      datos.setInt16(44 + i * 2, Math.max(-1, Math.min(1, muestras[i])) * 32767, true);
    return URL.createObjectURL(new Blob([datos], { type: "audio/wav" }));
  }

  // Compone la pieza entera fuera de línea y la devuelve como audio que empalma consigo mismo.
  function grabar() {
    let c, tasa = 24000;
    try { c = new Fuera(1, Math.ceil((LARGO + COLA) * tasa), tasa); }
    catch (e) { tasa = 44100; c = new Fuera(1, Math.ceil((LARGO + COLA) * tasa), tasa); }
    const { sal, ent } = cadena(c, VOLUMEN);
    for (let k = 0; k < PASOS; k++) tocarPaso(c, k, k * PASO, sal, ent);
    return new Promise((bien, mal) => {
      c.oncomplete = e => bien(e.renderedBuffer);
      const promesa = c.startRendering();
      if (promesa && promesa.catch) promesa.catch(mal);
    }).then(bufer => {
      const d = bufer.getChannelData(0), n = Math.round(LARGO * tasa);
      for (let i = 0; i + n < d.length; i++) d[i] += d[n + i];
      let pico = 0;
      for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i]));
      if (pico > 0) for (let i = 0; i < n; i++) d[i] *= 0.4 / pico;   // volumen parejo, sin saturar
      return wav(d.subarray(0, n), tasa);
    });
  }

  function pintar() {
    window.rotular(boton, "nota", preparando && fuente === "compuesta" ? "Preparando…" : "Música");
    boton.setAttribute("aria-pressed", activo);
    boton.classList.toggle("elegido", activo);
    if (barra) barra.hidden = !activo;
    if (!caja) return;
    caja.hidden = !activo && !aviso;
    if (aviso) credito.textContent = aviso;
    else if (fuente === "libre")
      credito.innerHTML = "«" + PISTAS[numero][0] + "», de Kevin MacLeod (incompetech.com). Licencia " +
        '<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>.';
    else if (VIDEOS[fuente])
      credito.textContent = "«" + VIDEOS[fuente][1] + "», de " + VIDEOS[fuente][2] + ", en YouTube. Se repite sola. Necesita internet y se corta al bloquear la pantalla.";
    else credito.textContent = "Música generada por la página. Funciona sin internet.";
  }

  // Pistas libres: un <audio> que pasa de una pista a la siguiente.
  function ponerPista() {
    cambiando = true;
    libre.src = PISTAS[numero][1];
    if ("mediaSession" in navigator && window.MediaMetadata)
      navigator.mediaSession.metadata = new MediaMetadata({ title: PISTAS[numero][0], artist: "Kevin MacLeod (incompetech.com)" });
  }
  function tocarLibre() {
    if (!libre) {
      libre = document.createElement("audio");
      libre.preload = "none";
      libre.volume = volumen / 100;
      libre.addEventListener("ended", () => {
        numero = (numero + 1) % PISTAS.length;
        ponerPista();
        libre.play().catch(() => {});
        pintar();
      });
      libre.addEventListener("playing", () => { cambiando = false; });
      libre.addEventListener("error", () => {
        if (fuente !== "libre" || !activo) return;
        apagar();
        aviso = "No se pudo cargar la pista. Elige otra música o revisa la conexión.";
        pintar();
      });
      libre.addEventListener("pause", () => {          // pausada desde fuera
        if (activo && fuente === "libre" && !libre.ended && !cambiando) { activo = false; pintar(); }
      });
      libre.addEventListener("play", () => { if (!activo && fuente === "libre") { activo = true; pintar(); } });
      document.body.append(libre);
      ponerPista();
    }
    libre.play().catch(() => {});
  }

  // YouTube: el reproductor oficial, a la vista (no se descarga nada del video).
  function tocarVideo() {
    if (location.protocol === "file:" || navigator.onLine === false)
      aviso = location.protocol === "file:"
        ? "YouTube solo funciona en el sitio publicado, no al abrir el archivo desde el disco."
        : "Sin internet: YouTube no está disponible. Elige otra música.";
    const VIDEO = VIDEOS[fuente][0];
    video.hidden = false;
    video.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + VIDEO + "?autoplay=1&loop=1&playlist=" + VIDEO +
      "&enablejsapi=1" + (location.origin && location.origin !== "null" ? "&origin=" + encodeURIComponent(location.origin) : "") +
      '" title="' + VIDEOS[fuente][1] + ' (YouTube)" allow="autoplay; encrypted-media; picture-in-picture" ' +
      'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    // El reproductor tarda en estar listo: se le dice el volumen al cargar y un poco después.
    const marco = video.querySelector("iframe"), decir = () => { if (marco.isConnected) { alVideo("listening"); aplicarVolumen(); } };
    marco.addEventListener("load", () => [0, 1500, 4000].forEach(ms => setTimeout(decir, ms)));
  }

  // Calla la fuente que esté sonando, sin cambiar si la música está activada.
  function callar() {
    clearInterval(subida);
    clearInterval(reloj);
    enVivo = false;
    if (pista) pista.pause();
    if (libre) { cambiando = true; libre.pause(); }
    if (video) { video.innerHTML = ""; video.hidden = true; }
  }

  // Respaldo (navegadores sin grabación fuera de línea): toca en directo, como antes.
  function programar() {
    while (siguiente < ctx.currentTime + 0.6) {
      tocarPaso(ctx, paso, siguiente, salida, eco);
      siguiente += PASO;
      paso++;
    }
  }
  function tocarEnVivo() {
    enVivo = true;
    siguiente = ctx.currentTime + 0.1;
    programar();
    reloj = setInterval(programar, 200);
  }

  function sonar() {
    if ("mediaSession" in navigator && window.MediaMetadata)
      navigator.mediaSession.metadata = new MediaMetadata({ title: "Música ambiental", artist: "Aprender computación cuántica" });
    clearInterval(subida);
    pista.volume = 0;
    const tope = volumen / 100;
    subida = setInterval(() => {                       // entrada suave
      pista.volume = Math.min(tope, pista.volume + 0.05);
      if (pista.volume >= tope) clearInterval(subida);
    }, 75);
    return pista.play();
  }

  function encender() {
    activo = true;
    if (!ctx) {
      ctx = new Contexto();
      const partes = cadena(ctx, VOLUMEN);
      salida = partes.sal;
      eco = partes.ent;
    }
    ctx.resume();
    aviso = "";
    if (fuente === "libre") return tocarLibre();
    if (VIDEOS[fuente]) return tocarVideo();
    if (grabada) { sonar().catch(() => {}); return; }
    if (!Fuera) { if (!enVivo) tocarEnVivo(); return; }
    if (preparando) return;
    preparando = true;
    // El <audio> debe arrancar dentro del clic: empieza con un instante de silencio y luego cambia.
    pista = document.createElement("audio");
    pista.loop = true;
    pista.src = wav(new Float32Array(2400), 24000);
    pista.play().catch(() => {});
    document.body.append(pista);
    grabar().then(url => {
      preparando = false;
      grabada = true;
      pista.src = url;
      pista.addEventListener("pause", () => { if (activo && fuente === "compuesta") { activo = false; pintar(); } });   // pausada desde fuera
      pista.addEventListener("play", () => { if (!activo && fuente === "compuesta") { activo = true; pintar(); } });
      if (activo && fuente === "compuesta") return sonar();
    }).catch(() => {                                   // no se pudo grabar o reproducir: en directo
      preparando = false;
      if (!grabada && activo && fuente === "compuesta" && !enVivo) tocarEnVivo();
    }).then(pintar);
  }

  function apagar() {
    activo = false;
    aviso = "";
    callar();
    setTimeout(() => { if (!activo && ctx) ctx.suspend(); }, 1600);
  }

  boton.addEventListener("click", () => {
    activo ? apagar() : encender();
    pintar();
  });
  // Cambiar de música: se recuerda y, si estaba sonando, sigue con la nueva.
  if (lista) lista.addEventListener("change", () => {
    const sonaba = activo;
    callar();
    fuente = FUENTES.includes(lista.value) ? lista.value : "libre";
    try { localStorage.setItem("cuantica-musica", fuente); } catch (e) {}
    aviso = "";
    if (sonaba) encender();
    pintar();
  });
  // Al volver a la página, reactiva el sonido del laboratorio si el navegador lo había dormido.
  document.addEventListener("visibilitychange", () => {
    if (ctx && activo && !document.hidden) ctx.resume();
  });
  aplicarVolumen();
  pintar();

  // Sonido del laboratorio: una nota por resultado posible; más probable = más fuerte;
  // amplitud negativa = una octava más grave.
  const escala = n => (n === 2 ? [72, 79] : [72, 76, 79, 84]);
  window.sonido = {
    estado(est) {
      if (!activo || !ctx) return;
      const notas = escala(est.length);
      est.forEach((a, i) => {
        const p = a * a;
        if (p > 0.001) nota(ctx, notas[i] - (a < 0 ? 12 : 0), ctx.currentTime + 0.02 + i * 0.07, 1.2,
                            0.03 + 0.15 * p, a < 0 ? "triangle" : "sine", 0.01, eco);
      });
    },
    medida(i, total) {
      if (!activo || !ctx) return;
      const m = escala(total)[i] + 12;
      nota(ctx, m, ctx.currentTime + 0.02, 0.9, 0.16, "sine", 0.005, eco);
      nota(ctx, m + 7, ctx.currentTime + 0.1, 0.9, 0.08, "sine", 0.005, eco);
    },
  };
})();
