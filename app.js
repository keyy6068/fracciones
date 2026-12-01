window.addEventListener("DOMContentLoaded", () => {
  const RUTA_PAY = "pay.png";
  const STORAGE_KEY = "pasteleria_fracciones_pro_v5";

  const nombresModo = { facil: "Fácil", reto: "Reto", libre: "Libre" };
  const infoPostre = {
    pay: { nombre: "Pay", articulo: "el pay", base: "#d9822b", centro: null, deco: null },
    pizza: { nombre: "Pizza", articulo: "la pizza", base: "#f4a261", centro: "#ffd166", deco: "#b92b27" },
    fresa: { nombre: "Pastel de fresa", articulo: "el pastel", base: "#ffc2d1", centro: "#ff8fab", deco: "#e63946" },
    chocolate: { nombre: "Chocolate", articulo: "el pastel", base: "#5c3317", centro: "#3e200d", deco: "#f4a261" }
  };

  const ejerciciosFacil = [
    { total: 2, marcadas: 1, correcta: "1/2", opciones: ["1/2", "1/4", "1/3", "2/4"] },
    { total: 4, marcadas: 1, correcta: "1/4", opciones: ["1/2", "1/4", "3/4", "1/3"] },
    { total: 4, marcadas: 2, correcta: "2/4", opciones: ["1/4", "2/4", "3/4", "1/2"] },
    { total: 4, marcadas: 3, correcta: "3/4", opciones: ["1/4", "2/4", "3/4", "1/2"] },
    { total: 3, marcadas: 1, correcta: "1/3", opciones: ["1/3", "2/3", "1/2", "1/4"] },
    { total: 3, marcadas: 2, correcta: "2/3", opciones: ["1/3", "2/3", "3/4", "1/2"] }
  ];

  const ejerciciosReto = [
    ...ejerciciosFacil,
    { total: 5, marcadas: 2, correcta: "2/5", opciones: ["1/5", "2/5", "3/5", "2/3"] },
    { total: 5, marcadas: 4, correcta: "4/5", opciones: ["2/5", "3/5", "4/5", "3/4"] },
    { total: 6, marcadas: 1, correcta: "1/6", opciones: ["1/6", "1/3", "5/6", "1/2"] },
    { total: 6, marcadas: 4, correcta: "4/6", opciones: ["2/6", "4/6", "3/6", "4/5"] },
    { total: 8, marcadas: 3, correcta: "3/8", opciones: ["1/4", "3/8", "5/8", "3/4"] },
    { total: 8, marcadas: 7, correcta: "7/8", opciones: ["5/8", "6/8", "7/8", "3/4"] },
    { total: 10, marcadas: 3, correcta: "3/10", opciones: ["3/10", "7/10", "1/5", "1/2"] }
  ];

  let postreSeleccionadoInicio = "pay";
  let modoSeleccionadoInicio = "facil";
  let postreActual = "pay";
  let modoActual = "facil";
  let nombreJugador = "";
  let colaEjercicios = [];
  let ultimoEjercicioKey = "";
  let ejercicioActual = null;

  let puntos = 0;
  let racha = 0;
  let retoNum = 1;
  let aciertosRonda = 0;
  let record = 0;
  let bloqueado = true;
  let seEquivocoEnReto = false;
  let pistaUsadaEnReto = false;
  let mensajePendiente = null;
  let fichaSeleccionadaToque = null;
  let sonidoActivo = true;
  let audioCtx = null;

  const $ = (id) => document.getElementById(id);
  const inicioOverlay = $("inicioOverlay");
  const inputNombreInicio = $("inputNombreInicio");
  const btnEmpezar = $("btnEmpezar");
  const btnConfig = $("btnConfig");
  const paySvg = $("paySvg");
  const pistaTexto = $("pistaTexto");
  const zonaSoltar = $("zonaSoltar");
  const zonaTitulo = $("zonaTitulo");
  const fichaSoltada = $("fichaSoltada");
  const bandeja = $("bandeja");
  const bandejaTitulo = $("bandejaTitulo");
  const mensaje = $("mensaje");
  const puntosEl = $("puntos");
  const rachaEl = $("racha");
  const rachaWrap = $("rachaWrap");
  const recordEl = $("record");
  const retoNumEl = $("retoNum");
  const saludoTexto = $("saludoTexto");
  const badgePostre = $("badgePostre");
  const badgeModo = $("badgeModo");
  const controlesLibre = $("controlesLibre");
  const libreTotal = $("libreTotal");
  const libreMarcadas = $("libreMarcadas");
  const btnPista = $("btnPista");
  const btnNuevo = $("btnNuevo");
  const btnReiniciar = $("btnReiniciar");
  const btnSonido = $("btnSonido");
  const celebracionCapa = $("celebracionCapa");
  const resumenOverlay = $("resumenOverlay");
  const resumenFrase = $("resumenFrase");
  const resumenAciertos = $("resumenAciertos");
  const resumenPuntos = $("resumenPuntos");
  const resumenRecord = $("resumenRecord");
  const btnSeguirJugando = $("btnSeguirJugando");

  function cargarEstado() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        mejorPuntaje: Number.isFinite(data.mejorPuntaje) ? data.mejorPuntaje : 0,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        postre: infoPostre[data.postre] ? data.postre : "pay"
      };
    } catch {
      return { mejorPuntaje: 0, nombre: "", postre: "pay" };
    }
  }

  function guardarEstado() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ mejorPuntaje: record, nombre: nombreJugador, postre: postreActual })
      );
    } catch {}
  }

  const estadoGuardado = cargarEstado();
  record = estadoGuardado.mejorPuntaje;
  nombreJugador = estadoGuardado.nombre;
  postreActual = estadoGuardado.postre;
  postreSeleccionadoInicio = postreActual;
  inputNombreInicio.value = nombreJugador;
  recordEl.textContent = record;

  function obtenerNombreCorto() {
    return nombreJugador.trim() || "pastelero/a";
  }

  function actualizarCabeceraJugador() {
    saludoTexto.textContent = nombreJugador.trim() ? `¡Hola, ${nombreJugador.trim()}!` : "¡Hola, Pastelero/a!";
    badgePostre.textContent = `Postre: ${infoPostre[postreActual].nombre}`;
    badgeModo.textContent = `Modo: ${nombresModo[modoActual]}`;
    btnNuevo.textContent = `Siguiente ${infoPostre[postreActual].nombre.toLowerCase()}`;
  }

  function sincronizarBotonesInicio() {
    document.querySelectorAll(".btn-opcion-inicio[data-postre]").forEach((b) => {
      b.classList.toggle("activo", b.dataset.postre === postreSeleccionadoInicio);
    });
    document.querySelectorAll(".btn-opcion-inicio[data-modo]").forEach((b) => {
      b.classList.toggle("activo", b.dataset.modo === modoSeleccionadoInicio);
    });
  }

  document.querySelectorAll(".btn-opcion-inicio").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.postre) postreSeleccionadoInicio = btn.dataset.postre;
      if (btn.dataset.modo) modoSeleccionadoInicio = btn.dataset.modo;
      sincronizarBotonesInicio();
    });
  });

  function abrirPantallaInicio() {
    inputNombreInicio.value = nombreJugador;
    postreSeleccionadoInicio = postreActual;
    modoSeleccionadoInicio = modoActual;
    sincronizarBotonesInicio();
    inicioOverlay.classList.remove("oculto");
    setTimeout(() => inputNombreInicio.focus(), 60);
  }

  function iniciarPartidaDesdePantalla() {
    nombreJugador = inputNombreInicio.value.trim();
    postreActual = postreSeleccionadoInicio;
    modoActual = modoSeleccionadoInicio;
    guardarEstado();
    actualizarCabeceraJugador();
    controlesLibre.classList.toggle("visible", modoActual === "libre");
    if (modoActual === "libre") sincronizarSelectorMarcadasLibre();
    colaEjercicios = [];
    ultimoEjercicioKey = "";
    inicioOverlay.classList.add("oculto");
    cargarEjercicio();
  }

  btnEmpezar.addEventListener("click", iniciarPartidaDesdePantalla);
  inputNombreInicio.addEventListener("keydown", (e) => {
    if (e.key === "Enter") iniciarPartidaDesdePantalla();
  });
  btnConfig.addEventListener("click", abrirPantallaInicio);

  function reproducirTono(tipo) {
    if (!sonidoActivo) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const ahora = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const curvas = {
        pop: { forma: "sine", notas: [340, 520], dur: 0.07, vol: 0.08 },
        ok: { forma: "triangle", notas: [523.25, 659.25, 783.99], dur: 0.34, vol: 0.12 },
        err: { forma: "sawtooth", notas: [230, 165], dur: 0.24, vol: 0.08 }
      };
      const cfg = curvas[tipo];
      if (!cfg) return;

      osc.type = cfg.forma;
      cfg.notas.forEach((frec, idx) => {
        osc.frequency.setValueAtTime(frec, ahora + idx * 0.08);
      });
      gain.gain.setValueAtTime(cfg.vol, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + cfg.dur);
      osc.start(ahora);
      osc.stop(ahora + cfg.dur);
    } catch {}
  }

  function celebrarRacha() {
    const emojis = ["🥧", "🍕", "🍓", "🍫", "✨", "🎉"];
    for (let i = 0; i < 18; i++) {
      const span = document.createElement("span");
      span.className = "emoji-festivo";
      span.textContent = emojis[i % emojis.length];
      span.style.left = `${Math.random() * 94}%`;
      span.style.animationDelay = `${Math.random() * 0.35}s`;
      celebracionCapa.appendChild(span);
      setTimeout(() => span.remove(), 2100);
    }
  }

  function mezclarArray(arr) {
    const copia = [...arr];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function construirEjercicioLibre(total, marcadas) {
    const correcta = `${marcadas}/${total}`;
    const candidatas = new Set([correcta]);
    const extras = ["1/2", "1/3", "2/3", "1/4", "3/4", "2/5", "3/5", "1/6", "5/6", "3/8", "5/8"];
    for (const op of mezclarArray(extras)) {
      if (candidatas.size >= 4) break;
      if (op !== correcta) candidatas.add(op);
    }
    while (candidatas.size < 4) {
      const n = Math.max(1, (marcadas % total) + candidatas.size);
      candidatas.add(`${n}/${total}`);
    }
    return { total, marcadas, correcta, opciones: mezclarArray([...candidatas]) };
  }

  function sincronizarSelectorMarcadasLibre() {
    const total = Number(libreTotal.value);
    const previa = Number(libreMarcadas.value) || 1;
    libreMarcadas.innerHTML = "";
    for (let i = 1; i < total; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `${i} ${i === 1 ? "rebanada" : "rebanadas"}`;
      if (i === Math.min(previa, total - 1)) opt.selected = true;
      libreMarcadas.appendChild(opt);
    }
  }

  libreTotal.addEventListener("change", () => {
    sincronizarSelectorMarcadasLibre();
    if (modoActual === "libre") cargarEjercicio();
  });

  libreMarcadas.addEventListener("change", () => {
    if (modoActual === "libre") cargarEjercicio();
  });

  function siguienteEjercicio() {
    if (modoActual === "libre") {
      const total = Number(libreTotal.value) || 4;
      const marcadas = Math.min(Number(libreMarcadas.value) || 1, total - 1);
      return construirEjercicioLibre(total, marcadas);
    }

    const banco = modoActual === "facil" ? ejerciciosFacil : ejerciciosReto;
    if (colaEjercicios.length === 0) {
      colaEjercicios = mezclarArray(banco);
      const primeraKey = `${colaEjercicios[0].total}/${colaEjercicios[0].marcadas}`;
      if (colaEjercicios.length > 1 && primeraKey === ultimoEjercicioKey) {
        colaEjercicios.push(colaEjercicios.shift());
      }
    }
    const elegido = colaEjercicios.shift();
    ultimoEjercicioKey = `${elegido.total}/${elegido.marcadas}`;
    return { ...elegido, opciones: mezclarArray(elegido.opciones) };
  }

  function actualizarStatsUI() {
    puntosEl.textContent = puntos;
    rachaEl.textContent = racha;
    rachaWrap.classList.toggle("activa", racha >= 3);
    if (puntos > record) {
      record = puntos;
      recordEl.textContent = record;
    }
    guardarEstado();
  }

  function renderizarFichaSoltada(texto, mostrarVertical = false) {
    if (!texto || texto === "—") {
      fichaSoltada.textContent = "—";
      return;
    }
    const partes = texto.split("/");
    if (!mostrarVertical || partes.length !== 2) {
      fichaSoltada.textContent = texto;
      return;
    }
    fichaSoltada.innerHTML = `
      <span>${texto}</span>
      <span class="fraccion-vertical" aria-hidden="true">
        <span class="num">${partes[0]}</span>
        <span class="den">${partes[1]}</span>
      </span>
    `;
  }

  function polarACartesiano(radio, anguloGrados) {
    const rad = ((anguloGrados - 90) * Math.PI) / 180;
    return { x: radio * Math.cos(rad), y: radio * Math.sin(rad) };
  }

  function crearRebanadaPath(radio, inicioGrados, finGrados) {
    const inicio = polarACartesiano(radio, inicioGrados);
    const fin = polarACartesiano(radio, finGrados);
    const arcoLargo = finGrados - inicioGrados > 180 ? 1 : 0;
    return `M 0 0 L ${inicio.x.toFixed(2)} ${inicio.y.toFixed(2)} A ${radio} ${radio} 0 ${arcoLargo} 1 ${fin.x.toFixed(2)} ${fin.y.toFixed(2)} Z`;
  }

  function crearSvg(ns, tag, attrs = {}) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function dibujarPostre(total, marcadas, animarPista = false) {
    paySvg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";
    const cfg = infoPostre[postreActual] || infoPostre.pay;

    const defs = crearSvg(ns, "defs");
    const clip = crearSvg(ns, "clipPath", { id: "recortePostre" });
    clip.appendChild(crearSvg(ns, "circle", { cx: 0, cy: 0, r: 96 }));
    defs.appendChild(clip);
    paySvg.appendChild(defs);

    const grupo = crearSvg(ns, "g", { "clip-path": "url(#recortePostre)" });
    grupo.appendChild(crearSvg(ns, "circle", { cx: 0, cy: 0, r: 96, fill: cfg.base }));

    if (postreActual === "pay") {
      grupo.appendChild(
        crearSvg(ns, "image", {
          href: RUTA_PAY,
          x: -132,
          y: -132,
          width: 264,
          height: 264,
          preserveAspectRatio: "xMidYMid slice"
        })
      );
    } else if (cfg.centro) {
      grupo.appendChild(crearSvg(ns, "circle", { cx: 0, cy: 0, r: 84, fill: cfg.centro }));
    }

    const paso = 360 / total;
    for (let i = 0; i < total; i++) {
      const a1 = i * paso;
      const a2 = (i + 1) * paso;
      if (cfg.deco && postreActual !== "pay") {
        const pos = polarACartesiano(56, a1 + paso / 2);
        grupo.appendChild(
          crearSvg(ns, "circle", {
            cx: pos.x.toFixed(1),
            cy: pos.y.toFixed(1),
            r: total > 8 ? 6 : 7.5,
            fill: cfg.deco
          })
        );
      }

      const esMarcada = i < marcadas;
      const sector = crearSvg(ns, "path", {
        d: crearRebanadaPath(98, a1, a2),
        fill: esMarcada ? "rgba(220, 38, 38, 0.42)" : "rgba(255, 255, 255, 0)",
        stroke: esMarcada ? "#fff8ee" : "rgba(255, 248, 238, 0.85)",
        "stroke-width": esMarcada ? 3.5 : 2
      });
      if (esMarcada && animarPista) sector.classList.add("rebanada-pista");
      grupo.appendChild(sector);
    }

    paySvg.appendChild(grupo);
    paySvg.appendChild(
      crearSvg(ns, "circle", { cx: 0, cy: 0, r: 96, fill: "none", stroke: "#b5561e", "stroke-width": 3 })
    );
  }

  function limpiarSeleccionToque() {
    fichaSeleccionadaToque = null;
    zonaSoltar.classList.remove("lista-toque");
    zonaTitulo.textContent = "Arrastra aquí la fracción";
    bandeja.querySelectorAll(".ficha-fraccion").forEach((f) => f.classList.remove("seleccionada"));
  }

  function habilitarArrastre(el, valorFraccion) {
    let movioBastante = false;

    el.addEventListener("pointerdown", (e) => {
      if (bloqueado) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();

      reproducirTono("pop");
      movioBastante = false;
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = el.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      let clon = null;

      function limpiarArrastre() {
        document.removeEventListener("pointermove", mover);
        document.removeEventListener("pointerup", soltar);
        document.removeEventListener("pointercancel", limpiarArrastre);
        zonaSoltar.classList.remove("sobre");
        if (clon) {
          clon.remove();
          clon = null;
        }
      }

      function mover(ev) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
          movioBastante = true;
          if (!clon) {
            clon = el.cloneNode(true);
            clon.classList.remove("seleccionada");
            clon.classList.add("arrastrando");
            clon.style.width = `${rect.width}px`;
            document.body.appendChild(clon);
          }
        }
        if (clon) {
          clon.style.left = `${ev.clientX - offsetX}px`;
          clon.style.top = `${ev.clientY - offsetY}px`;
          const r = zonaSoltar.getBoundingClientRect();
          zonaSoltar.classList.toggle(
            "sobre",
            ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom
          );
        }
      }

      function soltar(ev) {
        const habiaClon = Boolean(clon);
        const r = zonaSoltar.getBoundingClientRect();
        const enZona =
          ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        limpiarArrastre();

        if (habiaClon && movioBastante) {
          if (enZona) {
            limpiarSeleccionToque();
            evaluarRespuesta(valorFraccion);
          }
          return;
        }

        if (fichaSeleccionadaToque === valorFraccion) {
          limpiarSeleccionToque();
        } else {
          limpiarSeleccionToque();
          fichaSeleccionadaToque = valorFraccion;
          el.classList.add("seleccionada");
          zonaSoltar.classList.add("lista-toque");
          zonaTitulo.textContent = `Toca aquí para soltar ${valorFraccion}`;
        }
      }

      document.addEventListener("pointermove", mover);
      document.addEventListener("pointerup", soltar);
      document.addEventListener("pointercancel", limpiarArrastre);
    });
  }

  zonaSoltar.addEventListener("click", () => {
    if (bloqueado || !fichaSeleccionadaToque) return;
    const elegida = fichaSeleccionadaToque;
    limpiarSeleccionToque();
    evaluarRespuesta(elegida);
  });

  function animarZona(clase) {
    zonaSoltar.classList.remove("acierto", "error");
    void zonaSoltar.offsetWidth;
    zonaSoltar.classList.add(clase);
    setTimeout(() => zonaSoltar.classList.remove(clase), 500);
  }

  function mostrarResumenCadaDiez() {
    resumenAciertos.textContent = aciertosRonda;
    resumenPuntos.textContent = puntos;
    resumenRecord.textContent = record;
    const quien = obtenerNombreCorto();
    resumenFrase.textContent =
      aciertosRonda >= 8
        ? `¡Espectacular, ${quien}! Dominas súper bien las fracciones.`
        : aciertosRonda >= 5
        ? `¡Muy buen avance, ${quien}! Cada porción te sale más clara.`
        : `¡Buen intento, ${quien}! Sigue probando y verás qué fácil se vuelve.`;
    resumenOverlay.classList.add("visible");
  }

  btnSeguirJugando.addEventListener("click", () => {
    resumenOverlay.classList.remove("visible");
    aciertosRonda = 0;
    retoNum += 1;
    cargarEjercicio();
  });

  function evaluarRespuesta(elegida) {
    if (!ejercicioActual || bloqueado) return;
    renderizarFichaSoltada(elegida, true);

    if (elegida === ejercicioActual.correcta) {
      bloqueado = true;
      seEquivocoEnReto = false;
      racha += 1;
      aciertosRonda += 1;
      const ganados = 10 + (racha >= 3 ? 5 : 0);
      puntos += ganados;
      actualizarStatsUI();
      animarZona("acierto");
      reproducirTono("ok");
      if (racha > 0 && racha % 5 === 0) celebrarRacha();

      const quien = obtenerNombreCorto();
      mensaje.textContent =
        racha >= 3
          ? `¡Racha de ${racha}, ${quien}! ${ejercicioActual.marcadas} de ${ejercicioActual.total} son ${ejercicioActual.correcta} (+${ganados} pts).`
          : `¡Muy bien, ${quien}! ${ejercicioActual.marcadas} de ${ejercicioActual.total} son ${ejercicioActual.correcta} (+${ganados} pts).`;
      mensaje.className = "mensaje ok";

      setTimeout(() => {
        if (retoNum % 10 === 0) mostrarResumenCadaDiez();
        else {
          retoNum += 1;
          cargarEjercicio();
        }
      }, 1450);
    } else {
      seEquivocoEnReto = true;
      racha = 0;
      actualizarStatsUI();
      animarZona("error");
      reproducirTono("err");
      const art = infoPostre[postreActual].articulo;
      mensaje.textContent = `Esa es ${elegida}. Inténtalo de nuevo en ${art}: hay ${ejercicioActual.marcadas} marcadas de ${ejercicioActual.total}.`;
      mensaje.className = "mensaje err";
    }
  }

  function cargarEjercicio() {
    if (!inicioOverlay.classList.contains("oculto")) {
      bloqueado = true;
      return;
    }
    bloqueado = false;
    seEquivocoEnReto = false;
    pistaUsadaEnReto = false;
    limpiarSeleccionToque();
    zonaSoltar.classList.remove("acierto", "error");

    ejercicioActual = siguienteEjercicio();
    retoNumEl.textContent = retoNum;
    renderizarFichaSoltada("—", false);
    btnPista.disabled = false;

    if (mensajePendiente) {
      mensaje.textContent = mensajePendiente.texto;
      mensaje.className = `mensaje ${mensajePendiente.tipo}`;
      mensajePendiente = null;
    } else {
      mensaje.textContent = "";
      mensaje.className = "mensaje";
    }

    pistaTexto.textContent = `${infoPostre[postreActual].nombre} dividido en ${ejercicioActual.total} partes: ¿qué fracción está marcada?`;
    dibujarPostre(ejercicioActual.total, ejercicioActual.marcadas, false);

    bandeja.innerHTML = "";
    bandejaTitulo.textContent = "Bandeja de fracciones (o teclas 1–4):";
    ejercicioActual.opciones.forEach((op) => {
      const ficha = document.createElement("div");
      ficha.className = "ficha-fraccion";
      ficha.textContent = op;
      habilitarArrastre(ficha, op);
      bandeja.appendChild(ficha);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (bloqueado || resumenOverlay.classList.contains("visible") || !inicioOverlay.classList.contains("oculto")) return;
    if (document.activeElement === inputNombreInicio) return;
    const num = Number(e.key);
    if (num >= 1 && num <= 4) {
      const elegidaEl = bandeja.querySelectorAll(".ficha-fraccion")[num - 1];
      if (elegidaEl) {
        limpiarSeleccionToque();
        evaluarRespuesta(elegidaEl.textContent);
      }
    }
  });

  btnPista.addEventListener("click", () => {
    if (bloqueado || !ejercicioActual || pistaUsadaEnReto) return;
    pistaUsadaEnReto = true;
    btnPista.disabled = true;
    puntos = Math.max(0, puntos - 3);
    actualizarStatsUI();
    reproducirTono("pop");
    dibujarPostre(ejercicioActual.total, ejercicioActual.marcadas, true);
    mensaje.textContent = `Pista (-3 pts): hay ${ejercicioActual.marcadas} rebanadas marcadas de ${ejercicioActual.total} en total.`;
    mensaje.className = "mensaje aviso";
  });

  btnNuevo.addEventListener("click", () => {
    if (bloqueado || !ejercicioActual) return;
    if (seEquivocoEnReto) {
      reproducirTono("err");
      mensaje.textContent = `Primero responde bien este reto para avanzar. Pista: ${ejercicioActual.marcadas} marcadas de ${ejercicioActual.total}.`;
      mensaje.className = "mensaje err";
      return;
    }
    const rachaAnterior = racha;
    racha = 0;
    actualizarStatsUI();
    retoNum += 1;
    mensajePendiente = {
      texto: rachaAnterior > 0 ? `Saltaste el anterior: tu racha de ${rachaAnterior} se reinició a 0.` : "Pasaste al siguiente reto.",
      tipo: "aviso"
    };
    cargarEjercicio();
  });

  btnReiniciar.addEventListener("click", () => {
    colaEjercicios = [];
    ultimoEjercicioKey = "";
    puntos = 0;
    racha = 0;
    retoNum = 1;
    aciertosRonda = 0;
    seEquivocoEnReto = false;
    pistaUsadaEnReto = false;
    mensajePendiente = null;
    resumenOverlay.classList.remove("visible");
    actualizarStatsUI();
    cargarEjercicio();
  });

  btnSonido.addEventListener("click", () => {
    sonidoActivo = !sonidoActivo;
    btnSonido.textContent = sonidoActivo ? "🔊" : "🔇";
  });

  actualizarCabeceraJugador();
  sincronizarSelectorMarcadasLibre();
  sincronizarBotonesInicio();
  setTimeout(() => inputNombreInicio.focus(), 80);
});