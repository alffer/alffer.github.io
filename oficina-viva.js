/* La oficina en vivo (oficina-viva.html): el mapa, el equipo y sus rutinas, en canvas.
   Qué se publica y cómo se actualiza: docs/oficina.md */
(function () {
  "use strict";
  // Traducción (oficina-viva-en.js). En español devuelve el texto tal cual.
  const T = window.OV_T || ((s) => s);
  const DATOS = "https://raw.githubusercontent.com/alffer/alffer.github.io/oficina-datos/oficina.json";
  const TS = 16;
  const $ = (id) => document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- Personas ----------------
  // Todas las personas se sientan en su puesto (3x1) mirando arriba ("up").
  // El orden de los puestos sigue exactamente el orden de PERSONAS (fila a fila) + 2 puestos libres de reserva.
  let PUESTO_POR_DUENIO = {};
  const mesaDe = (id) => {
    const ps = PUESTO_POR_DUENIO[id];
    return ps ? [ps.x0, ps.y0] : null;
  };
  const PERSONAS = [
    { id: "Carmen", depto: "Dirección", mesa: mesaDe("Carmen"), pal: { h: "#9a98a6", c: "#c2410c", p: "#2f2f3a", s: "#f2c7a5" }, visita: "Sergio" },
    { id: "Rober", depto: "Vigilancia", mesa: mesaDe("Rober"), pal: { h: "#3a2b22", c: "#4b6382", p: "#263040", s: "#c99a72" }, visita: "Carmen" },
    { id: "Marta", depto: "Seguridad", mesa: mesaDe("Marta"), pal: { h: "#17171c", c: "#24439a", p: "#1c1c28", s: "#f0c8a8" }, extra: "peloLargo", visita: "Dani" },
    { id: "Leo", depto: "Accesibilidad", mesa: mesaDe("Leo"), pal: { h: "#d49a3e", c: "#08936a", p: "#3b4a5c", s: "#f6d2b6" }, extra: "gafas", visita: "Lucía" },
    { id: "Lucía", depto: "UX y diseño", mesa: mesaDe("Lucía"), pal: { h: "#9a3b22", c: "#d6337a", p: "#2b2b48", s: "#f3cdb0" }, extra: "peloLargo", visita: "Pablo" },
    { id: "Pablo", depto: "Calidad", mesa: mesaDe("Pablo"), pal: { h: "#2c2c2c", c: "#5e9a12", p: "#3b3b3b", s: "#d8a982" }, visita: "Dani" },
    { id: "Dani", depto: "Ingeniería", mesa: mesaDe("Dani"), pal: { h: "#4a2f1c", c: "#df7a06", p: "#3d4b5c", s: "#8d5a3b" }, visita: "Pablo" },
    { id: "Sergio", depto: "Publicación", mesa: mesaDe("Sergio"), pal: { h: "#1d1d1d", c: "#7c3aed", p: "#22223a", s: "#b98563" }, visita: "Carmen" },
    { id: "Inés", depto: "Innovación", mesa: mesaDe("Inés"), pal: { h: "#3b2416", c: "#e2b007", p: "#4a3a6a", s: "#e8b896" }, extra: "peloLargo", visita: "Carmen" },
    { id: "Vera", depto: "Marca y comunicación", mesa: mesaDe("Vera"), pal: { h: "#e86aa8", c: "#2b2b33", p: "#6b6f7a", s: "#f1c4a0" }, extra: "peloLargoGafasCabeza", visita: "Inés" }
  ];

  // ---------------- Dimensionado parametrizado (COLS y ROWS derivados de NUM_PUESTOS) ----------------
  const PUESTOS_RESERVA = 2;
  const NUM_PUESTOS = PERSONAS.length + PUESTOS_RESERVA;
  const PUESTOS_POR_FILA = NUM_PUESTOS > 12 ? 5 : 4;
  const NUM_FILAS_PUESTOS = Math.max(1, Math.ceil(NUM_PUESTOS / PUESTOS_POR_FILA));
  const PUESTOS_X0 = 2;
  const PUESTOS_X1 = PUESTOS_X0 + PUESTOS_POR_FILA * 7 - 3;
  const RIGHT_W = 14;
  const RIGHT_X0 = PUESTOS_X1 + 3;
  const RIGHT_X1 = RIGHT_X0 + RIGHT_W - 1;
  const COLS = RIGHT_X1 + 2;
  const PUESTOS_Y0 = 3;
  const PUESTOS_Y1 = PUESTOS_Y0 + NUM_FILAS_PUESTOS * 5 - 1;
  const TOP_Y1 = Math.max(PUESTOS_Y1, 17);
  const COM_H = 8;
  const COM_Y1 = TOP_Y1;
  const COM_Y0 = COM_Y1 - COM_H + 1;
  const SRV_Y0 = 3;
  const SRV_Y1 = COM_Y0 - 2;
  const BOTTOM_Y0 = TOP_Y1 + 3;
  const BOTTOM_Y1 = BOTTOM_Y0 + 7;
  const ROWS = BOTTOM_Y1 + 2;
  const RECEP_W = PUESTOS_POR_FILA > 4 ? 12 : 10;
  const RECEP_X0 = 2;
  const RECEP_X1 = RECEP_X0 + RECEP_W - 1;
  const DESC_X0 = RECEP_X1 + 3;
  const DESC_X1 = PUESTOS_X1;
  const W = COLS * TS, H = ROWS * TS;

  // ---------------- Zonas de la gran sala (COLS x ROWS) ----------------
  function zonaDef(id, corto, nombre, x0, x1, y0, y1, fnDib, rotuloY, rotuloX) {
    return {
      id, corto, nombre,
      x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1,
      x0, x1, y0, y1,
      rotuloY: typeof rotuloY === "number" ? rotuloY : y0,
      rotuloX: typeof rotuloX === "number" ? rotuloX : null,
      dibujar: fnDib
    };
  }
  const ZONAS = [
    zonaDef("puestos", "Puestos", "Zona de puestos", PUESTOS_X0, PUESTOS_X1, PUESTOS_Y0, PUESTOS_Y1, dibujarZonaPuestos, PUESTOS_Y0 - 0.62),
    zonaDef("servidores", "Servidores", "Sala de servidores", RIGHT_X0, RIGHT_X1, SRV_Y0, SRV_Y1, dibujarZonaServidores, SRV_Y0 - 0.62),
    zonaDef("comedor", "Comedor", "Comedor del castillo", RIGHT_X0, RIGHT_X1, COM_Y0, COM_Y1, dibujarComedor, COM_Y0 - 0.55),
    zonaDef("descanso", "Descanso", "Zona de descanso", DESC_X0, DESC_X1, BOTTOM_Y0, BOTTOM_Y1, dibujarDescanso, BOTTOM_Y0 - 0.45),
    zonaDef("recepcion", "Recepción", "Recepción", RECEP_X0, RECEP_X1, BOTTOM_Y0, BOTTOM_Y1, dibujarRecepcion, BOTTOM_Y0 - 0.45),
    zonaDef("banos", "Baños", "Baños", RIGHT_X0, RIGHT_X1, BOTTOM_Y0, BOTTOM_Y1, dibujarZonaBanos, BOTTOM_Y0 - 1.15)
  ];
  const SALAS = ZONAS;
  const SALA_POR_ID = Object.fromEntries(SALAS.map((s) => [s.id, s]));
  const SALA_PUESTOS = SALA_POR_ID.puestos;
  const SALA_SERVIDORES = SALA_POR_ID.servidores;
  const SALA_COMEDOR = SALA_POR_ID.comedor;
  const SALA_DESCANSO = SALA_POR_ID.descanso;
  const SALA_RECEPCION = SALA_POR_ID.recepcion;
  const SALA_BANOS = SALA_POR_ID.banos;

  // ---------------- Puestos generados por código (PERSONAS.length + 2 libres, 4 o 5 columnas) ----------------
  const PUESTOS_COLS = [];
  for (let c = 0; c < PUESTOS_POR_FILA; c++) {
    PUESTOS_COLS.push(SALA_PUESTOS.x0 + 1 + c * 7);
  }
  const PUESTOS_FILAS = [];
  for (let r = 0; r < NUM_FILAS_PUESTOS; r++) {
    PUESTOS_FILAS.push(SALA_PUESTOS.y0 + 2 + r * 5);
  }
  const PUESTOS = [];
  for (let idx = 0; idx < NUM_PUESTOS; idx++) {
    const r = Math.floor(idx / PUESTOS_POR_FILA);
    const c = idx % PUESTOS_POR_FILA;
    const x0 = PUESTOS_COLS[c], y0 = PUESTOS_FILAS[r];
    const duenio = idx < PERSONAS.length ? PERSONAS[idx].id : null;
    PUESTOS.push({
      id: "P" + String(idx + 1).padStart(2, "0"),
      x0, y0, duenio,
      monitores: (r + c) % 2 === 0 ? 3 : 2,
      estilo: (r + c) % 2 === 0 ? "blanco" : "grafito",
      asiento: {
        x: x0 + 1, y: y0 + 1, mira: "up",
        fx: (x0 + 1) * TS + 8, fy: (y0 + 1) * TS + 11
      }
    });
  }
  PUESTO_POR_DUENIO = Object.fromEntries(PUESTOS.filter((p) => p.duenio).map((p) => [p.duenio, p]));
  const SITIOS_PUESTO_LIBRE = PUESTOS.filter((p) => !p.duenio).map((p) => ({
    puestoId: p.id, x: p.asiento.x, y: p.asiento.y, mira: p.asiento.mira, fx: p.asiento.fx, fy: p.asiento.fy
  }));
  const PERSONA_POR_ID = Object.fromEntries(PERSONAS.map((p) => [p.id, p]));
  for (let i = 0; i < PERSONAS.length; i++) {
    const p = PERSONAS[i];
    p.mesa = mesaDe(p.id);
    if (!p.visita || !PERSONA_POR_ID[p.visita] || p.visita === p.id) {
      p.visita = PERSONAS.length > 1 ? PERSONAS[(i + 1) % PERSONAS.length].id : p.id;
    }
  }
  const ESTADOS = { trabajando: "Trabajando", revisando: "Revisando", libre: "Libre", esperando: "Descansando", pausa: "En pausa" };
  const CORTO = { trabajando: "Trabaja", revisando: "Revisa", libre: "Libre", esperando: "Espera", pausa: "Pausa" };

  // Lo que dice cada persona al tocarla: se presenta. Lo que hace de verdad no se publica (docs/oficina.md).
  const PRESENTACION = {
    Carmen: "Llevo esta oficina como un reloj. Reparto el trabajo del día y, si algo tiene que decidirlo Alba, se lo dejo apuntado en una lista.",
    Rober: "Hago la ronda: miro que las webs estén en pie y que nada se haya roto. Sin novedad en el frente.",
    Marta: "Cuido claves y datos. Si un cambio no es seguro, no pasa.",
    Leo: "Miro que cualquiera pueda usar lo que hacemos: con poca vista, con teclado o con lector de pantalla.",
    "Lucía": "Me ocupo de que todo respire y no sobre ni un clic. Lo que está apretado me pone de los nervios.",
    Pablo: "¿Y el test? Sin prueba, para mí no está terminado. Todo en verde, que conste.",
    Dani: "Monto los arreglos. Lo que otros encuentran, yo lo dejo apañado.",
    Sergio: "Pongo los cambios en la calle. ¡No hay nada como un estreno!",
    "Inés": "Traigo ideas nuevas cada lunes. ¿Y si probamos una?",
    Vera: "Cuido cómo suena todo. Si un texto no aguanta que lo digas en voz alta, vuelve a mi mesa."
  };
  const TRABAJANDO = "Ahora mismo estoy con un cambio. Cuando se fusione, aquí hay fiesta.";
  // Insignias ya ganadas por el equipo; el resto se ganan jugando aquí
  const INSIGNIAS_EQUIPO = [{ id: "fusiones-10", fecha: "2026-11-30" }, { id: "nocturna", fecha: "2026-12-01" }, { id: "fusiones-100", fecha: "2026-12-10" }];
  const CUMPLE = { Belladonna: "09-08", Sandow: "10-16", Zephyra: "11-16" };
  const VACIO = { actualizado: null, rober: "esperando", hoy: {}, personas: {}, insignias: INSIGNIAS_EQUIPO, cumple: CUMPLE };

  // El parte público solo trae: actualizado, rober, trabajando (nombres), hoy.fusionados y semana.porDia.
  // Se copia campo a campo: si algún día llegara algo más, la página no lo enseñaría.
  function leerParte(d) {
    if (!d || typeof d !== "object" || !isFinite(new Date(d.actualizado).getTime())) return VACIO;
    const reciente = Date.now() - new Date(d.actualizado).getTime() < 150 * 60000;
    const personas = {};
    if (reciente && Array.isArray(d.trabajando)) {
      for (const id of d.trabajando) if (PERSONA_POR_ID[id]) personas[id] = { estado: "trabajando" };
    }
    if (reciente && d.rober === "trabajando") personas.Rober = { estado: "trabajando" };
    return Object.assign({}, VACIO, {
      actualizado: d.actualizado,
      rober: reciente && ESTADOS[d.rober] ? d.rober : "esperando",
      personas,
      hoy: { fusionados: d.hoy && Number.isFinite(d.hoy.fusionados) ? d.hoy.fusionados : null },
      semana: { porDia: d.semana && Array.isArray(d.semana.porDia) ? d.semana.porDia.slice(0, 7) : [] }
    });
  }
  let estado = VACIO;
  let seleccion = null;

  function estadoDe(id) {
    const p = (estado.personas && estado.personas[id]) || {};
    const propio = typeof p.estado === "string" && ESTADOS[p.estado] ? p.estado : null;
    let e = propio || "libre";
    if (estado.rober === "pausa") e = "pausa";
    const visible = estado.rober === "pausa" ? "pausa" : (propio || (estado.rober === "esperando" ? "esperando" : "libre"));
    return { estado: e, visible, tarea: typeof p.tarea === "string" ? p.tarea : "", bocadillo: typeof p.bocadillo === "string" ? p.bocadillo : "", hora: typeof p.hora === "string" ? p.hora : null };
  }
  function estadoSoloDe(id) {
    if (estado.rober === "pausa") return "pausa";
    const p = estado.personas && estado.personas[id];
    return (p && typeof p.estado === "string" && ESTADOS[p.estado]) ? p.estado : "libre";
  }
  function esVidaLibre(e) { return e === "libre" || e === "esperando" || e === "pausa"; }
  function hace(iso) {
    const t = new Date(iso).getTime();
    if (!iso || !isFinite(t)) return "";
    const min = Math.round((Date.now() - t) / 60000);
    if (min < 1) return "ahora mismo";
    if (min < 60) return "hace " + min + " min";
    const h = Math.round(min / 60);
    return h < 24 ? "hace " + h + " h" : "hace " + Math.round(h / 24) + " d";
  }

  // ---------------- Datos nuevos (todos opcionales) ----------------
  function nivelDe(xp) { return Math.floor(Math.sqrt(Math.max(0, xp) / 10)) + 1; }
  function xpDe(id) {
    if (!estado.xp || typeof estado.xp !== "object") return null;
    const raw = estado.xp[id];
    if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) return null;
    const nivel = nivelDe(raw);
    const min = (nivel - 1) * (nivel - 1) * 10;
    const max = nivel * nivel * 10;
    const pct = max > min ? Math.max(0, Math.min(100, Math.round(((raw - min) / (max - min)) * 100))) : 0;
    return { xp: raw, nivel, pct, min, max };
  }
  function incidentesAbiertos() {
    if (!estado.incidentes || typeof estado.incidentes !== "object") return null;
    const n = estado.incidentes.abiertos;
    return typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
  }
  function hayFallosAbiertos() { return (incidentesAbiertos() || 0) > 0; }
  function diasSinIncidentes() {
    if (!estado.incidentes || typeof estado.incidentes !== "object") return null;
    const u = estado.incidentes.ultimo;
    if (typeof u !== "string" || !u) return null;
    const t = new Date(u).getTime();
    if (!isFinite(t)) return null;
    return Math.max(0, Math.floor((Date.now() - t) / 86400000));
  }
  function datosSemana() {
    if (!estado.semana || typeof estado.semana !== "object" || !Array.isArray(estado.semana.porDia) || !estado.semana.porDia.length) return null;
    const dias = estado.semana.porDia.map((n) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0));
    const total = dias.reduce((s, n) => s + n, 0);
    const ult3 = dias.slice(-3).reduce((s, n) => s + n, 0);
    const mustia = total > 0 && dias.length >= 3 && ult3 === 0;
    let etapa = "brote", etiqueta = "Brote";
    if (total > 20) { etapa = "enorme"; etiqueta = "Enorme con flores y frutos"; }
    else if (total >= 11) { etapa = "grande"; etiqueta = "Grande con flores"; }
    else if (total >= 4) { etapa = "mediana"; etiqueta = "Mediana"; }
    else if (total >= 1) { etapa = "pequena"; etiqueta = "Pequeña"; }
    if (mustia) etiqueta = "Mustia · 3 días sin cambios";
    return { dias, total, ult3, mustia, etapa, etiqueta };
  }
  function tieneRacha5() {
    const sem = datosSemana();
    if (!sem || sem.dias.length < 5) return false;
    let racha = 0;
    for (const n of sem.dias) {
      if (n > 0) { racha++; if (racha >= 5) return true; }
      else racha = 0;
    }
    return false;
  }
  function propuestasActivas() {
    if (!Array.isArray(estado.propuestas)) return [];
    return estado.propuestas.filter((p) => typeof p === "string" && p.trim()).map((p) => p.trim()).slice(0, 4);
  }
  function hoyMesDia() {
    const d = new Date();
    return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function normalizarMesDia(v) {
    if (typeof v !== "string") return "";
    const m = v.trim().match(/^(\d{1,2})-(\d{1,2})$/);
    return m ? m[1].padStart(2, "0") + "-" + m[2].padStart(2, "0") : "";
  }
  function cumpleHoy() {
    if (!estado.cumple || typeof estado.cumple !== "object") return [];
    const hoy = hoyMesDia();
    const out = [];
    for (const [nombre, fecha] of Object.entries(estado.cumple)) {
      if (normalizarMesDia(fecha) === hoy) out.push(nombre);
    }
    return out;
  }

  // ---------------- Colores ----------------
  function mezcla(hex, f) { // f < 0 oscurece, f > 0 aclara
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, a = Math.abs(f);
    r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // ---------------- Sprites de personas (16x16) ----------------
  const N = (r) => (r + "................").slice(0, 16);
  const CUERPO = [
    N("...o" + "cccccccc" + "o..."),
    N("..o" + "cccCccCccc" + "o.."),
    N("..os" + "cccccccc" + "so.."),
    N("...o" + "pppppppp" + "o...")
  ];
  const ABAJO = [
    N("....oooooooo...."), N("...ohhhhhhhho..."), N("..ohhhhhhhhhho.."), N("..ohhhhhhhhhho.."),
    N("..ohhsssssshho.."), N("..ohssssssssho.."), N("..ohsessssesho.."), N("..ohsessssesho.."),
    N("...o" + "ssssssss" + "o..."), N("....oossssoo....")
  ].concat(CUERPO);
  const ARRIBA = [
    N("....oooooooo...."), N("...ohhhhhhhho..."), N("..ohhhhhhhhhho.."), N("..ohhhhhhhhhho.."),
    N("..o" + "hhhhhhhhhh" + "o.."), N("..o" + "hhhhhhhhhh" + "o.."), N("..o" + "hhHhhhhHhh" + "o.."), N("..o" + "hhhhhhhhhh" + "o.."),
    N("...o" + "hhhhhhhh" + "o..."), N("....oossssoo....")
  ].concat(CUERPO);
  const LADO = [
    N(".....ooooooo...."), N("....ohhhhhhho..."), N("...ohhhhhhhhho.."), N("...ohhhhhhhhho.."),
    N("..o" + "ssss" + "hhhhhh" + "o.."), N("..o" + "sssss" + "hhhhh" + "o.."), N("..o" + "esssss" + "hhhh" + "o.."), N("..o" + "esssss" + "hhhh" + "o.."),
    N("...o" + "sssss" + "hhh" + "o..."), N(".....ossso......"),
    N("....o" + "ccccc" + "o....."), N("....o" + "ccCcc" + "o....."), N("....o" + "csccc" + "o....."), N("....o" + "ppppp" + "o.....")
  ];
  const PIERNAS = {
    frente: [[N("...oppo..oppo..."), N("...obbo..obbo...")], [N("...oppo..oppo..."), N("...oooo..obbo...")], [N("...oppo..oppo..."), N("...obbo..oooo...")]],
    lado: [[N(".....oppo......."), N(".....obbo.......")], [N("....opo.opo....."), N("....obo.obo.....")], [N("....opo.opo....."), N("....obo.obo.....")]]
  };
  function ponerPx(filas, cambios) {
    const out = filas.slice();
    for (const [y, cols, ch] of cambios) {
      const arr = out[y].split("");
      for (const x of cols) arr[x] = ch;
      out[y] = arr.join("");
    }
    return out;
  }
  function hacerSprite(filas, pal, espejo) {
    const cv = document.createElement("canvas"); cv.width = 16; cv.height = 16;
    const g = cv.getContext("2d");
    const col = { o: "#2a1f24", h: pal.h, H: mezcla(pal.h, -0.28), s: pal.s, S: mezcla(pal.s, -0.18), e: "#1c1c28", c: pal.c, C: mezcla(pal.c, -0.25), p: pal.p, b: "#3a2a22", v: pal.v || mezcla(pal.h, -0.35), m: pal.m || "#9c5e2c", M: mezcla(pal.m || "#9c5e2c", -0.25), g: pal.g || "#f2c230" };
    filas.forEach((fila, y) => {
      for (let x = 0; x < 16; x++) {
        const k = fila[espejo ? 15 - x : x];
        if (col[k]) { g.fillStyle = col[k]; g.fillRect(x, y, 1, 1); }
      }
    });
    return cv;
  }
  function spritesDe(pal, extra) {
    let abajo = ABAJO, arriba = ARRIBA, lado = LADO;
    if (extra === "peloLargo") {
      const cambios = [[8, [3, 12], "h"], [9, [3, 12], "h"], [10, [3, 12], "h"], [11, [3, 12], "h"]];
      abajo = ponerPx(ABAJO, cambios);
      arriba = ponerPx(ARRIBA, cambios);
    } else if (extra === "peloLargoGafasCabeza") {
      const cambiosPelo = [[8, [3, 12], "h"], [9, [3, 12], "h"], [10, [3, 12], "h"], [11, [3, 12], "h"]];
      abajo = ponerPx(ABAJO, cambiosPelo.concat([[2, [5, 6, 9, 10], "e"]]));
      arriba = ponerPx(ARRIBA, cambiosPelo);
      lado = ponerPx(LADO, [[2, [4, 5], "e"]]);
    } else if (extra === "gafas") {
      abajo = ponerPx(ABAJO, [[5, [4, 5, 6, 7, 8, 9, 10, 11], "o"]]);
      lado = ponerPx(LADO, [[5, [3, 4, 5], "o"]]);
    } else if (extra === "cartero") {
      abajo = ponerPx(ABAJO, [
        [2, [7, 8], "g"],
        [3, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "v"],
        [10, [4], "M"], [11, [5, 11, 12], "m"], [12, [6, 11, 12], "m"], [12, [13], "o"], [13, [11, 12], "M"]
      ]);
      arriba = ponerPx(ARRIBA, [
        [3, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "v"],
        [10, [11], "M"], [11, [3, 4, 10], "m"], [12, [3, 4, 9], "m"], [13, [3, 4], "M"]
      ]);
      lado = ponerPx(LADO, [
        [2, [4], "g"],
        [3, [1, 2, 3, 4, 5, 6, 7], "v"],
        [10, [7], "M"], [11, [8, 9, 10], "m"], [12, [8, 9, 10], "m"], [12, [11], "o"], [13, [8, 9, 10], "M"]
      ]);
    } else if (extra === "repartidor") {
      abajo = ponerPx(ABAJO, [[2, [7, 8], "g"], [3, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "v"]]);
      arriba = ponerPx(ARRIBA, [[3, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "v"]]);
      lado = ponerPx(LADO, [[2, [4], "g"], [3, [1, 2, 3, 4, 5, 6, 7], "v"]]);
    }
    const s = { down: [], up: [], left: [], right: [] };
    for (let f = 0; f < 3; f++) {
      s.down.push(hacerSprite(abajo.concat(PIERNAS.frente[f]), pal));
      s.up.push(hacerSprite(arriba.concat(PIERNAS.frente[f]), pal));
      s.left.push(hacerSprite(lado.concat(PIERNAS.lado[f]), pal));
      s.right.push(hacerSprite(lado.concat(PIERNAS.lado[f]), pal, true));
    }
    return s;
  }

  // ---------------- Mapa (gran sala diáfana parametrizada 48 x ROWS) ----------------
  const PUESTO_CARMEN = PUESTO_POR_DUENIO.Carmen || null;
  const PUESTO_MARTA = PUESTO_POR_DUENIO.Marta || null;
  const PUESTO_LEO = PUESTO_POR_DUENIO.Leo || null;
  const PUESTO_LUCIA = PUESTO_POR_DUENIO.Lucía || null;
  const PUESTO_PABLO = PUESTO_POR_DUENIO.Pablo || null;
  const PUESTO_DANI = PUESTO_POR_DUENIO.Dani || null;
  const PUESTO_SERGIO = PUESTO_POR_DUENIO.Sergio || null;
  const PUESTO_INES = PUESTO_POR_DUENIO.Inés || null;
  const PUESTO_VERA = PUESTO_POR_DUENIO.Vera || null;
  const PUESTO_ROBER = PUESTO_POR_DUENIO.Rober || null;
  const RINCONES_TEMATICOS = new Set(["Carmen", "Marta", "Leo", "Lucía", "Pablo", "Dani", "Sergio", "Inés", "Vera", "Rober"]);

  const PIZARRA_POS = PUESTO_INES
    ? { x: PUESTO_INES.x0 + 3, y: PUESTO_INES.y0, w: 1 }
    : { x: SALA_PUESTOS.x1, y: SALA_PUESTOS.y0 + 2, w: 1 };
  const RECEP_CX = SALA_RECEPCION.x0 + Math.floor(SALA_RECEPCION.w / 2) - 1;
  const MOSTRADOR_RECEP = { x: RECEP_CX, y: SALA_RECEPCION.y0 + 3, w: 2 };
  const VITRINA_POS = { x: SALA_RECEPCION.x1 - 2, y: SALA_RECEPCION.y0 + 1 };
  const COCINA_POS = { x: SALA_COMEDOR.x0 + 10, y: SALA_COMEDOR.y0 + 1, w: 3 };
  const RADIO_POS = { tx: MOSTRADOR_RECEP.x, ty: MOSTRADOR_RECEP.y, x: MOSTRADOR_RECEP.x * TS + 8, y: MOSTRADOR_RECEP.y * TS + 2 };
  const PECERA_TX = SALA_DESCANSO.x0 + Math.floor(SALA_DESCANSO.w / 2) - 1;
  const PECERA_POS = {
    tx: PECERA_TX, ty: SALA_DESCANSO.y0 + 1, w: 2,
    x: PECERA_TX * TS + 2, y: (SALA_DESCANSO.y0 + 1) * TS - 8
  };
  const TARRO_POS = PUESTO_ROBER
    ? { x: (PUESTO_ROBER.x0 + 2) * TS + 6, y: PUESTO_ROBER.y0 * TS - 2, w: 6, h: 8 }
    : { x: (SALA_PUESTOS.x0 + 10) * TS + 6, y: (SALA_PUESTOS.y0 + 2) * TS - 2, w: 6, h: 8 };
  const TARRO_CAPTURA = PUESTO_ROBER
    ? { x: PUESTO_ROBER.x0 + 2, y: PUESTO_ROBER.y0 + 1, mira: "up" }
    : { x: SALA_PUESTOS.x0 + 10, y: SALA_PUESTOS.y0 + 3, mira: "up" };
  const RELOJ_PILAR = { x: RECEP_CX, y: SALA_RECEPCION.y0 + 1, w: 2 };
  const RELOJ_POS = { x: (RELOJ_PILAR.x + 1) * TS, y: (RELOJ_PILAR.y + 1) * TS - 14 };
  const CARTEL_INCIDENTES = { x: (SALA_SERVIDORES.x0 + 6) * TS + 4, y: 1 * TS + 1, w: 24, h: 12 };

  const PUERTA_CALLE = { x0: RECEP_CX, x1: RECEP_CX + 1, y: ROWS - 1 };
  const ENTRADA = { x: PUERTA_CALLE.x0, y: ROWS - 2 };
  const DIRS = ["down", "up", "left", "right"];
  const PLANTA_SEM_POS = { x: SALA_RECEPCION.x1 - 1, y: SALA_RECEPCION.y0 + 1 };
  const ROBOT_DOCK = { x: SALA_RECEPCION.x1, y: SALA_RECEPCION.y0 + 6 };

  // Servidores (RIGHT_X0..RIGHT_X1, SRV_Y0..SRV_Y1 = 14 x elástico): 2 o 3 hileras de 6 racks con pasillos fríos
  const SERVER_RACK_XS = [
    SALA_SERVIDORES.x0 + 2, SALA_SERVIDORES.x0 + 3,
    SALA_SERVIDORES.x0 + 6, SALA_SERVIDORES.x0 + 7,
    SALA_SERVIDORES.x0 + 10, SALA_SERVIDORES.x0 + 11
  ];
  const SRV_NUM_FILAS = Math.max(2, Math.floor((SALA_SERVIDORES.h + 2) / 4));
  const SERVER_RACK_YS = [];
  for (let rf = 0; rf < SRV_NUM_FILAS; rf++) {
    SERVER_RACK_YS.push(Math.round(SALA_SERVIDORES.y0 + (rf * (SALA_SERVIDORES.h - 2)) / (SRV_NUM_FILAS - 1)));
  }
  const SERVER_RACKS = [];
  for (let rf = 0; rf < SERVER_RACK_YS.length; rf++) {
    const ry = SERVER_RACK_YS[rf];
    for (let i = 0; i < SERVER_RACK_XS.length; i++) {
      SERVER_RACKS.push({
        x: SERVER_RACK_XS[i], y: ry, h: 2, fase: i * 1.13 + rf * 2.1,
        pantalla: rf === 0 && i === 0,
        alertaIncidente: (rf === 0 && i === 1) || (rf === SERVER_RACK_YS.length - 1 && i === 4)
      });
    }
  }
  const SERVER_RACK_PANTALLA = SERVER_RACKS.find((rk) => rk.pantalla) || SERVER_RACKS[0];
  const SERVER_VENTILADORES = [
    { x: SALA_SERVIDORES.x0, y: SALA_SERVIDORES.y0 },
    { x: SALA_SERVIDORES.x1, y: SALA_SERVIDORES.y0 }
  ];

  // Comedor del castillo (RIGHT_X0..RIGHT_X1, COM_Y0..COM_Y1 = 14x8): 3 mesas con bancos (10 plazas), barra-caldero, chimenea, 1 hueco al pasillo
  const COMEDOR_MURO_OESTE = SALA_COMEDOR.x0;
  const COMEDOR_MURO_NORTE = SALA_COMEDOR.y0 - 1;
  const COMEDOR_PUERTA_OESTE_Y = SALA_COMEDOR.y0 + 3;
  const COMEDOR_PUERTAS = [
    { x: COMEDOR_MURO_OESTE, y: COMEDOR_PUERTA_OESTE_Y },
    { x: COMEDOR_MURO_OESTE, y: COMEDOR_PUERTA_OESTE_Y + 1 }
  ];
  const COMEDOR_CHIMENEA = { x: SALA_COMEDOR.x0 + 1, y: SALA_COMEDOR.y0 + 1, w: 2 };
  const COMEDOR_BARRA = { x: SALA_COMEDOR.x0 + 5, y: SALA_COMEDOR.y0 + 1, w: 3 };
  const COMEDOR_MESAS = [
    { x: SALA_COMEDOR.x0 + 3, y: SALA_COMEDOR.y0 + 5, h: 3, asientosDy: [0, 2] },
    { x: SALA_COMEDOR.x0 + 7, y: SALA_COMEDOR.y0 + 5, h: 3, asientosDy: [1] },
    { x: SALA_COMEDOR.x0 + 11, y: SALA_COMEDOR.y0 + 5, h: 3, asientosDy: [0, 2] }
  ];
  const COMEDOR_BANCOS = [];
  COMEDOR_MESAS.forEach((ms, idx) => {
    COMEDOR_BANCOS.push({ x: ms.x - 1, y: ms.y, h: ms.h, mira: "right", mesa: idx });
    COMEDOR_BANCOS.push({ x: ms.x + 1, y: ms.y, h: ms.h, mira: "left", mesa: idx });
  });
  const COMEDOR_ARANAS = [5.0, 10.0].map((dx) => ({
    x: Math.round((SALA_COMEDOR.x0 + dx) * TS),
    y: (SALA_COMEDOR.y0 + 3) * TS + 10
  }));
  const COMEDOR_ESTANDARTES = [
    { x: SALA_COMEDOR.x0 + 1, y: COMEDOR_MURO_NORTE, tipo: "libro" },
    { x: SALA_COMEDOR.x0 + 3, y: COMEDOR_MURO_NORTE, tipo: "gato" },
    { x: SALA_COMEDOR.x0 + 11, y: COMEDOR_MURO_NORTE, tipo: "pluma" }
  ];
  const COMEDOR_CANDELABROS = COMEDOR_MESAS.map((ms) => ({
    x: ms.x * TS + 8, y: (ms.y + 1) * TS + 8
  }));
  const SITIOS_MESA = [];
  for (const b of COMEDOR_BANCOS) {
    const dys = COMEDOR_MESAS[b.mesa].asientosDy;
    for (let i = 0; i < dys.length; i++) {
      const y = b.y + dys[i];
      const fx = b.x * TS + 8 + (b.mira === "right" ? 2 : -2);
      const fy = y * TS + 14;
      SITIOS_MESA.push({ x: b.x, y, mira: b.mira, fx, fy, mesa: b.mesa });
    }
  }
  const SITIOS_BARRA = [0, 1, 2].map((dx) => ({ x: COMEDOR_BARRA.x + dx, y: COMEDOR_BARRA.y + 1, mira: "up" }));
  const SITIOS_CHIMENEA = [0, 1].map((dx) => ({ x: COMEDOR_CHIMENEA.x + dx, y: COMEDOR_CHIMENEA.y + 1, mira: "up" }));
  const CAFETERA = [
    { x: COCINA_POS.x, y: COCINA_POS.y + 1, mira: "up" },
    { x: COCINA_POS.x + 1, y: COCINA_POS.y + 1, mira: "up" }
  ];

  // Zona de descanso (14x8 con 10 personas; 19x8 con 18 personas): 3 sillones masaje + sofá(s), 2 vending, 2 recreativas, fuente, pecera
  const dxD = SALA_DESCANSO.x0, dyD = SALA_DESCANSO.y0, wD = SALA_DESCANSO.w;
  const DESC_AMPLIO = wD >= 18;
  const DESCANSO_ALFOMBRA = { x: dxD + 1, y: dyD + 4, w: DESC_AMPLIO ? 10 : 6, h: 4 };
  const FUENTE_MUEBLE_POS = { x: dxD + 4, y: dyD + 1 };
  const PUF_TX = dxD + (DESC_AMPLIO ? 9 : 6);
  const PUF_POS = {
    tx: PUF_TX, ty: dyD + 5,
    fx: PUF_TX * TS + 8, fy: (dyD + 5) * TS + 11
  };
  const PUF_SITIOS = [
    { x: PUF_POS.tx - 1, y: PUF_POS.ty, mira: "right" },
    { x: PUF_POS.tx, y: PUF_POS.ty - 1, mira: "down" }
  ];
  const SITIO_BEBIDAS = { x: dxD + 1, y: dyD + 2, mira: "up" };
  const SITIO_SNACKS = { x: dxD + 2, y: dyD + 2, mira: "up" };
  const VENDING = SITIO_BEBIDAS;
  const VENDING_COMPA = [SITIO_SNACKS];
  const FUENTE = { x: FUENTE_MUEBLE_POS.x, y: FUENTE_MUEBLE_POS.y + 1, mira: "up" };

  const REC1_X = dxD + wD - 4, REC2_X = dxD + wD - 3;
  const MASAJE_XS = [dxD + wD - 6, dxD + wD - 4, dxD + wD - 2];
  const DESCANSO_MUEBLES = [
    { t: "vendingBebidas", x: dxD + 1, y: dyD + 1 },
    { t: "vendingSnacks", x: dxD + 2, y: dyD + 1 },
    { t: "recreativa", x: REC1_X, y: dyD + 1 },
    { t: "recreativa2", x: REC2_X, y: dyD + 1 },
    { t: "lamparaPie", x: dxD + 1, y: dyD + 4 },
    { t: "sofa", x: dxD + 2, y: dyD + 4, w: 3 },
    { t: "mesita", x: dxD + 3, y: dyD + 6 },
    { t: "sillonMasaje", x: MASAJE_XS[0], y: dyD + 5, sillonIdx: 0 },
    { t: "sillonMasaje", x: MASAJE_XS[1], y: dyD + 5, sillonIdx: 1 },
    { t: "sillonMasaje", x: MASAJE_XS[2], y: dyD + 5, sillonIdx: 2 }
  ];
  if (DESC_AMPLIO) {
    DESCANSO_MUEBLES.push(
      { t: "sofa2", x: dxD + 6, y: dyD + 4, w: 2 },
      { t: "mesita", x: dxD + 6, y: dyD + 6 }
    );
  }
  const SITIOS_MASAJE = MASAJE_XS.map((x) => ({
    x, y: dyD + 5, mira: "down", fx: x * TS + 8, fy: (dyD + 5) * TS + 14
  }));
  const SITIOS_SOFA = [dxD + 2, dxD + 3, dxD + 4].map((x, i) => ({
    x, y: dyD + 4, mira: "down", fx: x * TS + 8 + (i === 0 ? 2 : i === 2 ? -2 : 0), fy: (dyD + 4) * TS + 14
  }));
  if (DESC_AMPLIO) {
    SITIOS_SOFA.push(
      { x: dxD + 6, y: dyD + 4, mira: "down", fx: (dxD + 6) * TS + 10, fy: (dyD + 4) * TS + 14 },
      { x: dxD + 7, y: dyD + 4, mira: "down", fx: (dxD + 7) * TS + 6, fy: (dyD + 4) * TS + 14 }
    );
  }
  const SITIO_RECREATIVA = { x: REC1_X, y: dyD + 2, mira: "up" };
  const SITIOS_RECREATIVA = [
    SITIO_RECREATIVA,
    { x: REC2_X, y: dyD + 2, mira: "up" }
  ];

  // Baños (RIGHT_X0..RIGHT_X1, BOTTOM_Y0..BOTTOM_Y1 = 14x8): dos cabinas de 7x8 (interior 5x6) con puerta al norte
  const BANOS_CABINAS = [
    {
      id: "bano1", nombre: "Baño 1",
      x0: SALA_BANOS.x0, x1: SALA_BANOS.x0 + 6, y0: SALA_BANOS.y0, y1: SALA_BANOS.y1,
      puerta: { x: SALA_BANOS.x0 + 3, y: SALA_BANOS.y0 },
      interior: { x: SALA_BANOS.x0 + 3, y: SALA_BANOS.y0 + 3, mira: "down" },
      lavabo: { x: SALA_BANOS.x0 + 1, y: SALA_BANOS.y0 + 1, w: 2 },
      secador: { x: SALA_BANOS.x0 + 5, y: SALA_BANOS.y0 + 1 },
      perchero: { x: SALA_BANOS.x0 + 1, y: SALA_BANOS.y0 + 3 },
      papelera: { x: SALA_BANOS.x0 + 1, y: SALA_BANOS.y0 + 4 },
      planta: { x: SALA_BANOS.x0 + 1, y: SALA_BANOS.y0 + 6 },
      inodoro: { x: SALA_BANOS.x0 + 5, y: SALA_BANOS.y0 + 6 },
      chaqueta: "#365f8a"
    },
    {
      id: "bano2", nombre: "Baño 2",
      x0: SALA_BANOS.x0 + 7, x1: SALA_BANOS.x0 + 13, y0: SALA_BANOS.y0, y1: SALA_BANOS.y1,
      puerta: { x: SALA_BANOS.x0 + 10, y: SALA_BANOS.y0 },
      interior: { x: SALA_BANOS.x0 + 10, y: SALA_BANOS.y0 + 3, mira: "down" },
      lavabo: { x: SALA_BANOS.x0 + 8, y: SALA_BANOS.y0 + 1, w: 2 },
      secador: { x: SALA_BANOS.x0 + 12, y: SALA_BANOS.y0 + 1 },
      perchero: { x: SALA_BANOS.x0 + 8, y: SALA_BANOS.y0 + 3 },
      papelera: { x: SALA_BANOS.x0 + 8, y: SALA_BANOS.y0 + 4 },
      planta: { x: SALA_BANOS.x0 + 8, y: SALA_BANOS.y0 + 6 },
      inodoro: { x: SALA_BANOS.x0 + 12, y: SALA_BANOS.y0 + 6 },
      chaqueta: "#b5523b"
    }
  ];
  const PUERTAS_BANO = BANOS_CABINAS.map((b) => ({ x: b.puerta.x, y: b.puerta.y }));
  const SITIOS_BANO = BANOS_CABINAS.map((b, idx) => ({
    banoIdx: idx, id: b.id, nombre: b.nombre,
    x: b.interior.x, y: b.interior.y, mira: b.interior.mira,
    puerta: { x: b.puerta.x, y: b.puerta.y }
  }));

  // Muebles generales (posiciones derivadas de PUESTOS y ZONAS)
  const MUEBLES = [
    // Pizarra de Inés dentro de su celda (mismo ancho de 5 casillas que el resto)
    { t: "pizarra", x: PIZARRA_POS.x, y: PIZARRA_POS.y, w: PIZARRA_POS.w },
    // Detalles alineados con las esquinas de la zona de puestos (ningún objeto flotando en el pasillo)
    { t: "plantaAlta", x: SALA_PUESTOS.x0, y: SALA_PUESTOS.y0 },
    { t: "plantaAlta", x: SALA_PUESTOS.x1, y: SALA_PUESTOS.y0 },
    { t: "plantaAlta", x: SALA_PUESTOS.x0, y: SALA_PUESTOS.y1 },
    { t: "estanteriaFriki", x: SALA_PUESTOS.x0 + 1, y: SALA_PUESTOS.y1 },
    { t: "impresora", x: SALA_PUESTOS.x1 - 2, y: SALA_PUESTOS.y1, w: 2 },
    { t: "plantaAlta", x: SALA_PUESTOS.x1, y: SALA_PUESTOS.y1 },
    // Servidores: ventiladores de esquina y carro de herramientas en la esquina inferior izquierda
    { t: "ventiladorSrv", x: SERVER_VENTILADORES[0].x, y: SERVER_VENTILADORES[0].y },
    { t: "ventiladorSrv", x: SERVER_VENTILADORES[1].x, y: SERVER_VENTILADORES[1].y },
    { t: "carroHerramientas", x: SALA_SERVIDORES.x0, y: SALA_SERVIDORES.y1 },
    // Comedor (cocina / cafetera de trabajo / pizza / tarta)
    { t: "cocina", x: COCINA_POS.x, y: COCINA_POS.y, w: COCINA_POS.w },
    // Descanso (fuente, pecera centrada, puf de Bit y 4 plantas simétricas en esquinas)
    { t: "fuente", x: FUENTE_MUEBLE_POS.x, y: FUENTE_MUEBLE_POS.y },
    { t: "peceraMueble", x: PECERA_POS.tx, y: PECERA_POS.ty, w: PECERA_POS.w },
    { t: "puf", x: PUF_POS.tx, y: PUF_POS.ty },
    { t: "plantaAlta", x: SALA_DESCANSO.x0, y: SALA_DESCANSO.y0 },
    { t: "plantaAlta", x: SALA_DESCANSO.x1, y: SALA_DESCANSO.y0 },
    { t: "planta", x: SALA_DESCANSO.x0, y: SALA_DESCANSO.y1 },
    { t: "planta", x: SALA_DESCANSO.x1, y: SALA_DESCANSO.y1 },
    // Recepción simétrica: mostrador, alfombra y puerta centrados; banco a la izquierda, buzón y base del robot a la derecha
    { t: "mapaLuminoso", x: SALA_RECEPCION.x0 + 1, y: SALA_RECEPCION.y0 + 1, w: 2 },
    { t: "pilarReloj", x: RELOJ_PILAR.x, y: RELOJ_PILAR.y, w: RELOJ_PILAR.w },
    { t: "vitrinaRecep", x: VITRINA_POS.x, y: VITRINA_POS.y },
    { t: "plantaAlta", x: MOSTRADOR_RECEP.x - 1, y: MOSTRADOR_RECEP.y },
    { t: "mostradorRecep", x: MOSTRADOR_RECEP.x, y: MOSTRADOR_RECEP.y, w: MOSTRADOR_RECEP.w },
    { t: "plantaAlta", x: MOSTRADOR_RECEP.x + MOSTRADOR_RECEP.w, y: MOSTRADOR_RECEP.y },
    { t: "bancoEsperaVert", x: SALA_RECEPCION.x0, y: SALA_RECEPCION.y0 + 6, h: 2 },
    { t: "buzon", x: SALA_RECEPCION.x1, y: SALA_RECEPCION.y0 + 5 }
  ];
  // Rincones temáticos (10 actuales por id) + rincón genérico neutro para cualquier persona nueva
  if (PUESTO_CARMEN) {
    MUEBLES.push(
      { t: "panelCarmen", x: PUESTO_CARMEN.x0, y: PUESTO_CARMEN.y0 - 1, w: 3 },
      { t: "propPlantaCapsula", x: PUESTO_CARMEN.x0 - 1, y: PUESTO_CARMEN.y0 },
      { t: "propDroide", x: PUESTO_CARMEN.x0 + 3, y: PUESTO_CARMEN.y0 }
    );
  }
  if (PUESTO_MARTA) {
    MUEBLES.push(
      { t: "panelMarta", x: PUESTO_MARTA.x0, y: PUESTO_MARTA.y0 - 1, w: 3 },
      { t: "propArmadura", x: PUESTO_MARTA.x0 - 1, y: PUESTO_MARTA.y0 },
      { t: "propCofre", x: PUESTO_MARTA.x0 + 3, y: PUESTO_MARTA.y0 }
    );
  }
  if (PUESTO_LEO) {
    MUEBLES.push(
      { t: "panelLeo", x: PUESTO_LEO.x0, y: PUESTO_LEO.y0 - 1, w: 3 },
      { t: "propBancoRampa", x: PUESTO_LEO.x0 - 1, y: PUESTO_LEO.y0 },
      { t: "propJardinFuente", x: PUESTO_LEO.x0 + 3, y: PUESTO_LEO.y0 }
    );
  }
  if (PUESTO_LUCIA) {
    MUEBLES.push(
      { t: "panelLucia", x: PUESTO_LUCIA.x0, y: PUESTO_LUCIA.y0 - 1, w: 3 },
      { t: "propPaleta", x: PUESTO_LUCIA.x0 - 1, y: PUESTO_LUCIA.y0 - 1 },
      { t: "propMatraces", x: PUESTO_LUCIA.x0 - 1, y: PUESTO_LUCIA.y0 },
      { t: "propCaballete", x: PUESTO_LUCIA.x0 + 3, y: PUESTO_LUCIA.y0 }
    );
  }
  if (PUESTO_PABLO) {
    MUEBLES.push(
      { t: "panelPablo", x: PUESTO_PABLO.x0, y: PUESTO_PABLO.y0 - 1, w: 3 },
      { t: "propDadosGigantes", x: PUESTO_PABLO.x0 - 1, y: PUESTO_PABLO.y0 - 1 },
      { t: "propCofreLecciones", x: PUESTO_PABLO.x0 - 1, y: PUESTO_PABLO.y0 },
      { t: "propMuneco", x: PUESTO_PABLO.x0 + 3, y: PUESTO_PABLO.y0 }
    );
  }
  if (PUESTO_DANI) {
    MUEBLES.push(
      { t: "panelDani", x: PUESTO_DANI.x0, y: PUESTO_DANI.y0 - 1, w: 3 },
      { t: "propCajaPiezas", x: PUESTO_DANI.x0 - 1, y: PUESTO_DANI.y0 },
      { t: "propAutomata", x: PUESTO_DANI.x0 + 3, y: PUESTO_DANI.y0 }
    );
  }
  if (PUESTO_SERGIO) {
    MUEBLES.push(
      { t: "panelSergio", x: PUESTO_SERGIO.x0, y: PUESTO_SERGIO.y0 - 1, w: 3 },
      { t: "propTuboCohete", x: PUESTO_SERGIO.x0 - 1, y: PUESTO_SERGIO.y0 - 1 },
      { t: "propCohetePad", x: PUESTO_SERGIO.x0 - 1, y: PUESTO_SERGIO.y0 },
      { t: "propSatelite", x: PUESTO_SERGIO.x0 + 3, y: PUESTO_SERGIO.y0 }
    );
  }
  if (PUESTO_INES) {
    MUEBLES.push(
      { t: "panelInes", x: PUESTO_INES.x0, y: PUESTO_INES.y0 - 1, w: 3 },
      { t: "propLuciernagas", x: PUESTO_INES.x0 - 1, y: PUESTO_INES.y0 - 1 },
      { t: "propSemillero", x: PUESTO_INES.x0 - 1, y: PUESTO_INES.y0 }
    );
  }
  if (PUESTO_VERA) {
    MUEBLES.push(
      { t: "panelVera", x: PUESTO_VERA.x0, y: PUESTO_VERA.y0 - 1, w: 3 },
      { t: "propCamara", x: PUESTO_VERA.x0 - 1, y: PUESTO_VERA.y0 - 1 },
      { t: "propArcilla", x: PUESTO_VERA.x0 - 1, y: PUESTO_VERA.y0 },
      { t: "propClaqueta", x: PUESTO_VERA.x0 + 3, y: PUESTO_VERA.y0 }
    );
  }
  if (PUESTO_ROBER) {
    MUEBLES.push(
      { t: "panelRober", x: PUESTO_ROBER.x0, y: PUESTO_ROBER.y0 - 1, w: 3 },
      { t: "propPerchero", x: PUESTO_ROBER.x0 - 1, y: PUESTO_ROBER.y0 },
      { t: "propLamparaVerde", x: PUESTO_ROBER.x0 + 3, y: PUESTO_ROBER.y0 }
    );
  }
  for (let i = 0; i < PUESTOS.length; i++) {
    const ps = PUESTOS[i];
    if (!ps.duenio || !RINCONES_TEMATICOS.has(ps.duenio)) {
      MUEBLES.push(
        { t: "panelGenerico", x: ps.x0, y: ps.y0 - 1, w: 3, duenio: ps.duenio },
        { t: "planta", x: ps.x0 - 1, y: ps.y0 },
        { t: "estanteriaPeq", x: ps.x0 + 3, y: ps.y0 }
      );
    }
    MUEBLES.push({ t: "mesaPuesto", x: ps.x0, y: ps.y0, w: 3, puesto: ps, duenio: ps.duenio });
  }

  const PUERTA_SET = new Set();
  for (let i = 0; i < COMEDOR_PUERTAS.length; i++) PUERTA_SET.add(COMEDOR_PUERTAS[i].x + "," + COMEDOR_PUERTAS[i].y);
  for (let i = 0; i < PUERTAS_BANO.length; i++) PUERTA_SET.add(PUERTAS_BANO[i].x + "," + PUERTAS_BANO[i].y);
  function esPuerta(tx, ty) { return PUERTA_SET.has(tx + "," + ty); }

  function esTabiqueComedor(tx, ty) {
    if (tx === COMEDOR_MURO_OESTE && ty >= COMEDOR_MURO_NORTE && ty <= SALA_COMEDOR.y1) return !esPuerta(tx, ty);
    if (ty === COMEDOR_MURO_NORTE && tx >= COMEDOR_MURO_OESTE && tx <= SALA_COMEDOR.x1) return !esPuerta(tx, ty);
    return false;
  }
  function esMuroBano(tx, ty) {
    for (let i = 0; i < BANOS_CABINAS.length; i++) {
      const b = BANOS_CABINAS[i];
      if (tx < b.x0 || tx > b.x1 || ty < b.y0 || ty > b.y1) continue;
      if (tx === b.x0 || tx === b.x1 || ty === b.y0 || ty === b.y1) return !esPuerta(tx, ty);
    }
    return false;
  }
  function esPuertaBano(tx, ty) {
    for (let i = 0; i < PUERTAS_BANO.length; i++) {
      if (PUERTAS_BANO[i].x === tx && PUERTAS_BANO[i].y === ty) return true;
    }
    return false;
  }
  function enInteriorBano(tx, ty) {
    for (let i = 0; i < BANOS_CABINAS.length; i++) {
      const b = BANOS_CABINAS[i];
      if (tx > b.x0 && tx < b.x1 && ty > b.y0 && ty < b.y1) return b;
    }
    return null;
  }
  function estaOcultoEnBano(a) {
    if (!a || reduce) return false;
    const tx = Math.floor(a.x / TS);
    const ty = Math.floor((a.y - 1) / TS);
    for (let i = 0; i < BANOS_CABINAS.length; i++) {
      const b = BANOS_CABINAS[i];
      if (tx > b.x0 && tx < b.x1 && ty > b.y0 && ty < b.y1) return true;
    }
    return false;
  }
  function enZona(s) {
    if (!s) return "";
    if (s.id === "comedor") return "En el comedor del castillo";
    if (s.id === "banos") return "En los baños";
    if (s.id === "descanso") return "En la zona de descanso";
    if (s.id === "recepcion") return "En recepción";
    if (s.id === "servidores") return "En la sala de servidores";
    if (s.id === "puestos") return "En la zona de puestos";
    return "En " + s.nombre;
  }
  function aZona(s) {
    if (!s) return "";
    if (s.id === "comedor") return "al comedor del castillo";
    if (s.id === "banos") return "a los baños";
    if (s.id === "descanso") return "a la zona de descanso";
    if (s.id === "recepcion") return "a recepción";
    if (s.id === "servidores") return "a la sala de servidores";
    if (s.id === "puestos") return "a la zona de puestos";
    return "a " + s.nombre;
  }
  function deZona(s) {
    if (!s) return "";
    if (s.id === "comedor") return "el comedor del castillo";
    if (s.id === "banos") return "los baños";
    if (s.id === "descanso") return "la zona de descanso";
    if (s.id === "recepcion") return "recepción";
    if (s.id === "servidores") return "la sala de servidores";
    if (s.id === "puestos") return "la zona de puestos";
    return s.nombre;
  }
  function delZona(s) {
    if (!s) return "";
    if (s.id === "comedor") return "del comedor del castillo";
    if (s.id === "banos") return "de los baños";
    if (s.id === "descanso") return "de la zona de descanso";
    if (s.id === "recepcion") return "de recepción";
    if (s.id === "servidores") return "de la sala de servidores";
    if (s.id === "puestos") return "de la zona de puestos";
    return "de " + s.nombre;
  }
  function salaEn(tx, ty) {
    for (let i = 0; i < SALAS.length; i++) {
      const s = SALAS[i];
      if (tx >= s.x && tx < s.x + s.w && ty >= s.y && ty < s.y + s.h) return s;
    }
    return null;
  }
  function esSuelo(tx, ty) {
    if (tx < 1 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1) return false;
    if (esTabiqueComedor(tx, ty)) return false;
    if (esMuroBano(tx, ty)) return false;
    return true;
  }
  function enPasillo(tx, ty) {
    if (!esSuelo(tx, ty) || esPuerta(tx, ty)) return false;
    return salaEn(tx, ty) === null;
  }

  const bloqueado = [];
  const SUELO_LISTA = [];
  for (let y = 0; y < ROWS; y++) {
    bloqueado.push([]);
    for (let x = 0; x < COLS; x++) {
      const ok = esSuelo(x, y);
      bloqueado[y].push(!ok);
      if (ok) SUELO_LISTA.push({ x, y });
    }
  }
  for (const m of MUEBLES) {
    const mw = m.w || 1, mh = m.h || 1;
    for (let dy = 0; dy < mh; dy++) {
      for (let dx = 0; dx < mw; dx++) bloqueado[m.y - dy][m.x + dx] = true;
    }
  }
  for (let i = 0; i < SERVER_RACKS.length; i++) {
    const rk = SERVER_RACKS[i];
    for (let dy = 0; dy < rk.h; dy++) bloqueado[rk.y + dy][rk.x] = true;
  }
  for (let i = 0; i < COMEDOR_CHIMENEA.w; i++) bloqueado[COMEDOR_CHIMENEA.y][COMEDOR_CHIMENEA.x + i] = true;
  for (let i = 0; i < COMEDOR_BARRA.w; i++) bloqueado[COMEDOR_BARRA.y][COMEDOR_BARRA.x + i] = true;
  for (const ms of COMEDOR_MESAS) for (let j = 0; j < ms.h; j++) bloqueado[ms.y + j][ms.x] = true;
  for (const bn of COMEDOR_BANCOS) for (let j = 0; j < bn.h; j++) bloqueado[bn.y + j][bn.x] = true;
  for (const m of DESCANSO_MUEBLES) for (let i = 0; i < (m.w || 1); i++) bloqueado[m.y][m.x + i] = true;
  for (let i = 0; i < BANOS_CABINAS.length; i++) {
    const b = BANOS_CABINAS[i];
    for (let dx = 0; dx < (b.lavabo.w || 1); dx++) bloqueado[b.lavabo.y][b.lavabo.x + dx] = true;
    bloqueado[b.perchero.y][b.perchero.x] = true;
    bloqueado[b.papelera.y][b.papelera.x] = true;
    bloqueado[b.planta.y][b.planta.x] = true;
    bloqueado[b.inodoro.y][b.inodoro.x] = true;
  }

  const ASIENTO_PUESTO_SET = new Set(PUESTOS.map((p) => p.asiento.x + "," + p.asiento.y));
  function esAsientoPuesto(x, y) { return ASIENTO_PUESTO_SET.has(x + "," + y); }

  function esDelantePuerta(x, y) {
    if (esPuerta(x, y) || esPuerta(x, y - 1) || esPuerta(x, y + 1) || esPuerta(x - 1, y) || esPuerta(x + 1, y)) return true;
    if ((x === PUERTA_CALLE.x0 || x === PUERTA_CALLE.x1) && y === ENTRADA.y) return true;
    return false;
  }
  function esSitioUsoSala(x, y) {
    if ((x === SITIO_BEBIDAS.x && y === SITIO_BEBIDAS.y) ||
        (x === SITIO_SNACKS.x && y === SITIO_SNACKS.y) ||
        (x === VENDING.x && y === VENDING.y) ||
        (x === FUENTE.x && y === FUENTE.y)) return true;
    for (let i = 0; i < VENDING_COMPA.length; i++) if (VENDING_COMPA[i].x === x && VENDING_COMPA[i].y === y) return true;
    for (let i = 0; i < SITIOS_RECREATIVA.length; i++) if (SITIOS_RECREATIVA[i].x === x && SITIOS_RECREATIVA[i].y === y) return true;
    for (let i = 0; i < CAFETERA.length; i++) if (CAFETERA[i].x === x && CAFETERA[i].y === y) return true;
    for (let i = 0; i < SITIOS_BARRA.length; i++) if (SITIOS_BARRA[i].x === x && SITIOS_BARRA[i].y === y) return true;
    for (let i = 0; i < SITIOS_CHIMENEA.length; i++) if (SITIOS_CHIMENEA[i].x === x && SITIOS_CHIMENEA[i].y === y) return true;
    for (let i = 0; i < PUF_SITIOS.length; i++) if (PUF_SITIOS[i].x === x && PUF_SITIOS[i].y === y) return true;
    if (esAsientoPuesto(x, y)) return true;
    return false;
  }

  // Ventanales panorámicos perimetrales (Bit y el equipo pueden asomarse o echar siesta junto al cristal)
  const VENTANAS = [];
  for (let x = 4; x <= COLS - 4; x += 4) VENTANAS.push({ x, y: 2, mira: "up" });
  for (let y = 5; y <= ROWS - 5; y += 5) VENTANAS.push({ x: 1, y, mira: "left" });
  for (let y = 5; y <= ROWS - 5; y += 5) VENTANAS.push({ x: COLS - 2, y, mira: "right" });
  for (let x = 11; x <= COLS - 5; x += 5) VENTANAS.push({ x, y: ROWS - 2, mira: "down" });
  const VENTANA_SITIOS = VENTANAS.filter((v) =>
    !bloqueado[v.y][v.x] && !esDelantePuerta(v.x, v.y) && !esSitioUsoSala(v.x, v.y) && !enInteriorBano(v.x, v.y)
  );

  const PASILLO = [];
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      if (bloqueado[y][x]) continue;
      if (x === PLANTA_SEM_POS.x && y === PLANTA_SEM_POS.y) continue;
      if (esDelantePuerta(x, y) || esSitioUsoSala(x, y) || enInteriorBano(x, y)) continue;
      if (enPasillo(x, y)) {
        PASILLO.push({ x, y });
        continue;
      }
      const s = salaEn(x, y);
      if (s && (s.id === "comedor" || s.id === "descanso" || s.id === "recepcion")) {
        if (s.id === "comedor" && (y === SALA_COMEDOR.y0 + 3 || y === SALA_COMEDOR.y0 + 4)) PASILLO.push({ x, y });
        else if (s.id === "descanso" && (y === SALA_DESCANSO.y0 || y === SALA_DESCANSO.y0 + 3)) PASILLO.push({ x, y });
        else if (s.id === "recepcion" && (y === SALA_RECEPCION.y0 + 2 || (y >= SALA_RECEPCION.y0 + 4 && y <= SALA_RECEPCION.y0 + 6))) PASILLO.push({ x, y });
      }
    }
  }
  function esZonaCharla(x, y) {
    if (x < 1 || x >= COLS - 1 || y < 2 || y >= ROWS - 1 || bloqueado[y][x]) return false;
    if (esPuerta(x, y) || esDelantePuerta(x, y) || esSitioUsoSala(x, y) || enInteriorBano(x, y)) return false;
    if (x === PLANTA_SEM_POS.x && y === PLANTA_SEM_POS.y) return false;
    if (enPasillo(x, y)) return true;
    const s = salaEn(x, y);
    if (!s) return false;
    return s.id === "comedor" || s.id === "descanso" || s.id === "recepcion";
  }
  const PARES_CHARLA = [];
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      if (!esZonaCharla(x, y)) continue;
      if (esZonaCharla(x + 1, y)) PARES_CHARLA.push({ a: { x, y, mira: "right" }, b: { x: x + 1, y, mira: "left" } });
      if (esZonaCharla(x, y + 1)) PARES_CHARLA.push({ a: { x, y, mira: "down" }, b: { x, y: y + 1, mira: "up" } });
    }
  }

  // Casillas libres por zona para visitas tranquilas (mirar la pecera, la chimenea, los racks, la pizarra...)
  const VISITA_DEF = {
    puestos: [[5, 5, "up"], [12, 5, "up"], [19, 5, "up"], [5, 10, "up"]],
    servidores: [[3, 2, "up"], [7, 2, "up"], [11, 3, "down"]],
    comedor: [[2, 3, "up"], [6, 3, "up"], [11, 3, "up"]],
    descanso: [[PECERA_POS.tx - SALA_DESCANSO.x0, 2, "up"], [PECERA_POS.tx - SALA_DESCANSO.x0 + 1, 2, "up"], [SALA_DESCANSO.w - 5, 3, "up"]],
    recepcion: [[2, 2, "up"], [SALA_RECEPCION.w - 3, 2, "up"], [MOSTRADOR_RECEP.x - SALA_RECEPCION.x0, 5, "up"]],
    banos: []
  };
  const SITIOS_VISITA_SALA = {};
  for (const s of SALAS) {
    const lista = [];
    const defs = VISITA_DEF[s.id] || [];
    for (let i = 0; i < defs.length; i++) {
      const tx = s.x + defs[i][0], ty = s.y + defs[i][1];
      if (tx >= 1 && tx < COLS - 1 && ty >= 2 && ty < ROWS - 1 && !bloqueado[ty][tx] && !esDelantePuerta(tx, ty) && !esSitioUsoSala(tx, ty) && !(tx === PLANTA_SEM_POS.x && ty === PLANTA_SEM_POS.y)) {
        lista.push({ x: tx, y: ty, mira: defs[i][2] });
      }
    }
    SITIOS_VISITA_SALA[s.id] = lista;
  }

  // ---------------- Dibujo del fondo (una gran sala diáfana parametrizada) ----------------
  function px(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); }

  // Silueta de ciudad futurista para el ventanal superior (constante, cero asignaciones por fotograma)
  const SKYLINE_LEJOS = [
    [6, 20, 18], [34, 16, 22], [60, 24, 15], [96, 18, 24], [126, 22, 17], [164, 16, 25],
    [194, 24, 16], [232, 18, 23], [272, 20, 19], [312, 16, 24], [344, 24, 17], [386, 18, 22],
    [426, 22, 16], [462, 18, 25], [500, 24, 18], [542, 16, 23], [576, 22, 17], [618, 18, 25],
    [658, 24, 18], [696, 16, 24], [734, 22, 16], [774, 18, 23], [812, 22, 17], [852, 18, 24],
    [892, 24, 18], [932, 16, 22]
  ];
  const SKYLINE_EDIFICIOS = [
    [12, 16, 14], [28, 10, 20], [42, 18, 12], [66, 14, 16], [84, 22, 10], [112, 12, 19],
    [130, 16, 15], [154, 10, 22], [170, 20, 13], [198, 14, 17], [220, 12, 21], [238, 18, 14],
    [264, 16, 18], [288, 10, 23], [306, 20, 12], [332, 14, 17], [352, 12, 20], [374, 18, 15],
    [400, 14, 19], [420, 24, 11], [450, 12, 22], [468, 16, 16], [492, 14, 20], [514, 18, 14],
    [540, 12, 21], [560, 16, 16], [584, 22, 12], [612, 14, 19], [634, 10, 23], [652, 18, 15],
    [678, 16, 18], [702, 12, 21], [722, 20, 13], [748, 14, 19], [770, 16, 16], [794, 12, 22],
    [814, 18, 14], [840, 14, 19], [862, 12, 21], [884, 18, 15], [910, 14, 18], [932, 16, 20]
  ];
  const SKYLINE_ESTRELLAS = [
    [22, 4], [58, 7], [96, 3], [144, 6], [188, 4], [250, 5], [296, 3], [346, 7],
    [392, 4], [438, 6], [484, 3], [532, 5], [578, 4], [626, 7], [670, 3], [718, 6],
    [762, 4], [806, 6], [854, 3], [902, 5], [944, 7],
    [40, 9], [122, 8], [212, 7], [318, 9], [464, 8], [602, 9], [744, 8], [832, 9]
  ];
  const SKYLINE_NUBES = [
    { x0: 42, y: 4, w: 28, vel: 4.2 },
    { x0: 190, y: 7, w: 22, vel: 3.1 },
    { x0: 340, y: 4, w: 30, vel: 4.8 },
    { x0: 510, y: 6, w: 24, vel: 3.6 },
    { x0: 660, y: 4, w: 28, vel: 4.4 },
    { x0: 810, y: 6, w: 24, vel: 3.9 }
  ];
  const HOLO_POSTERS_SUP = [
    { x: PUESTOS_COLS[1] * TS + 4, tipo: "escudo" },
    { x: PUESTOS_COLS[3] * TS + 4, tipo: "cohete" },
    { x: (SALA_PUESTOS.x1 + 1) * TS + 4, tipo: "dado" }
  ];
  if (PUESTOS_POR_FILA >= 5) HOLO_POSTERS_SUP.push({ x: PUESTOS_COLS[4] * TS + 4, tipo: "onda" });
  const HOLO_POSTERS_IZQ = [
    { y: 6 * TS + 2, tipo: "orbita" },
    { y: 14 * TS + 2, tipo: "arcilla" }
  ];
  if (NUM_FILAS_PUESTOS >= 4) HOLO_POSTERS_IZQ.push({ y: 21 * TS + 2, tipo: "prisma" });
  // Alfombras/acentos temáticos sutiles bajo todos los puestos (temáticos, genéricos y libres)
  const RINCON_SUELOS = [];
  const RINCON_TEMA_ESTILO = {
    Carmen: { w: 5, borde: "#4f7fa8", fill: "#b8cde0", acento: "#5cc8e6" },
    Marta: { w: 5, borde: "#6b7385", fill: "#c6c0b6", acento: "#d9a734" },
    Leo: { w: 5, borde: "#699c62", fill: "#c4d9b0", acento: "#e8d6a8" },
    Lucía: { w: 5, borde: "#9a6088", fill: "#d9ccdc", acento: "#e85da2" },
    Pablo: { w: 5, borde: "#8c6548", fill: "#ceb7a0", acento: "#f2c230" },
    Dani: { w: 5, borde: "#6b727d", fill: "#b6bec7", acento: "#cc833d" },
    Sergio: { w: 5, borde: "#5d6878", fill: "#c4c9d1", acento: "#e06d38" },
    Inés: { w: 5, borde: "#5d8c6a", fill: "#d6dbca", acento: "#ffe156" },
    Vera: { w: 5, borde: "#945a73", fill: "#d4b89c", acento: "#e86aa8" },
    Rober: { w: 5, borde: "#4b5563", fill: "#b2bac4", acento: "#35a866" }
  };
  for (let i = 0; i < PUESTOS.length; i++) {
    const ps = PUESTOS[i];
    const est = ps.duenio ? RINCON_TEMA_ESTILO[ps.duenio] : null;
    if (est) {
      RINCON_SUELOS.push({ x0: ps.x0 - 1, y0: ps.y0 - 1, w: est.w, h: 3, borde: est.borde, fill: est.fill, acento: est.acento });
    } else if (ps.duenio) {
      const per = PERSONA_POR_ID[ps.duenio];
      RINCON_SUELOS.push({ x0: ps.x0 - 1, y0: ps.y0 - 1, w: 5, h: 3, borde: "#6e7f96", fill: "#c8d3df", acento: (per && per.pal && per.pal.c) || "#5fa8e8" });
    } else {
      RINCON_SUELOS.push({ x0: ps.x0 - 1, y0: ps.y0 - 1, w: 5, h: 3, borde: "#7c8b9e", fill: "#ccd5df", acento: "#93a8bf" });
    }
  }

  function dibujarSueloPulido(g) {
    // Suelo interior pulido gris claro con rejilla fina (x=1..COLS-2, y=2..ROWS-2)
    for (let ty = 2; ty < ROWS - 1; ty++) {
      for (let tx = 1; tx < COLS - 1; tx++) {
        const x = tx * TS, y = ty * TS;
        const alt = (tx + ty) & 1;
        px(g, alt ? "#d7dee6" : "#dde4ec", x, y, TS, TS);
        px(g, "#e7edf3", x + 1, y + 1, TS - 2, 1);
        px(g, "#c4ced9", x, y + 15, TS, 1);
        px(g, "#c4ced9", x + 15, y, 1, TS);
      }
    }
    // Guías sutiles en los pasillos principales (2 casillas entre bloques, sin línea de puntos suelta)
    const pasX0 = (SALA_PUESTOS.x1 + 1) * TS;
    const pasX1 = (COMEDOR_MURO_OESTE - 1) * TS + 15;
    const pasH = (SALA_DESCANSO.y0 - 3) * TS;
    px(g, "#b7c4d3", pasX0, 2 * TS, 1, pasH);
    px(g, "#b7c4d3", pasX1, 2 * TS, 1, pasH);
    px(g, "#b7c4d3", TS, (SALA_DESCANSO.y0 - 1) * TS, (COLS - 2) * TS, 1);
  }

  function dibujarZonaPuestos(g, noche) {
    const s = SALA_PUESTOS;
    const ox = s.x * TS, oy = s.y * TS, rw = s.w * TS, rh = s.h * TS;
    // Suelo técnico claro satinado para la zona de puestos
    for (let ty = s.y; ty < s.y + s.h; ty++) {
      for (let tx = s.x; tx < s.x + s.w; tx++) {
        const x = tx * TS, y = ty * TS;
        const alt = ((tx >> 1) + (ty >> 1)) & 1;
        px(g, alt ? "#cfd8e3" : "#d6dfe9", x, y, TS, TS);
        px(g, "#e3eaf2", x + 1, y + 1, TS - 2, 1);
        px(g, "#bac5d4", x, y + 15, TS, 1);
        px(g, "#bac5d4", x + 15, y, 1, TS);
      }
    }
    // Borde sutil azulado-aluminio delimitando la zona de puestos
    px(g, "#8fa2b8", ox, oy, rw, 1);
    px(g, "#8fa2b8", ox, oy + rh - 1, rw, 1);
    px(g, "#8fa2b8", ox, oy, 1, rh);
    px(g, "#8fa2b8", ox + rw - 1, oy, 1, rh);
    px(g, "#7ec4e8", ox + 2, oy + 1, rw - 4, 1);
    // Tapetes/suelos temáticos discretos bajo los 10 rincones de departamento
    for (let i = 0; i < RINCON_SUELOS.length; i++) {
      const rs = RINCON_SUELOS[i];
      const rx = rs.x0 * TS + 1, ry = rs.y0 * TS + 1, rwR = rs.w * TS - 2, rhR = rs.h * TS - 2;
      px(g, rs.borde, rx, ry, rwR, rhR);
      px(g, rs.fill, rx + 1, ry + 1, rwR - 2, rhR - 2);
      px(g, rs.acento, rx + 2, ry + 1, rwR - 4, 1);
      px(g, rs.acento, rx + 2, ry + rhR - 2, rwR - 4, 1);
    }
    // Silla ergonómica futurista en cada puesto (base 5 ruedas, soporte lumbar, reposabrazos)
    for (let i = 0; i < PUESTOS.length; i++) {
      const a = PUESTOS[i].asiento;
      const sx = a.x * TS, sy = a.y * TS;
      px(g, "rgba(0,0,0,0.14)", sx + 2, sy + 13, 12, 2);
      // Base estrella con rueditas
      px(g, "#1f2430", sx + 3, sy + 12, 2, 2);
      px(g, "#1f2430", sx + 11, sy + 12, 2, 2);
      px(g, "#1f2430", sx + 7, sy + 13, 2, 2);
      px(g, "#384154", sx + 4, sy + 12, 8, 1);
      px(g, "#2a303d", sx + 7, sy + 10, 2, 3);
      // Reposabrazos laterales
      px(g, "#262d3b", sx + 2, sy + 6, 1, 5);
      px(g, "#262d3b", sx + 13, sy + 6, 1, 5);
      // Asiento y respaldo ergonómico con malla y ribete cian sutil
      px(g, "#2a3140", sx + 3, sy + 4, 10, 7);
      px(g, "#434d63", sx + 4, sy + 5, 8, 5);
      px(g, "#5d6b87", sx + 5, sy + 5, 6, 3);
      px(g, "#7ec4e8", sx + 5, sy + 4, 6, 1);
      px(g, "#343d4f", sx + 4, sy + 9, 8, 1);
    }
  }

  function dibujarZonaServidores(g, noche) {
    const s = SALA_SERVIDORES;
    const ox = s.x * TS, oy = s.y * TS, rw = s.w * TS, rh = s.h * TS;
    // Suelo técnico oscuro con rejillas y pasillo frío entre cada pareja de hileras de racks
    const esFilaRack = (ty) => {
      for (let i = 0; i < SERVER_RACK_YS.length; i++) {
        if (ty === SERVER_RACK_YS[i] || ty === SERVER_RACK_YS[i] + 1) return true;
      }
      return false;
    };
    const frioMinY = SERVER_RACK_YS[0] + 2;
    const frioMaxY = SERVER_RACK_YS[SERVER_RACK_YS.length - 1] - 1;
    for (let ty = s.y; ty < s.y + s.h; ty++) {
      const frio = ty >= frioMinY && ty <= frioMaxY && !esFilaRack(ty);
      for (let tx = s.x; tx < s.x + s.w; tx++) {
        const x = tx * TS, y = ty * TS;
        px(g, frio ? (((tx + ty) & 1) ? "#273347" : "#2d3b52") : (((tx + ty) & 1) ? "#1f2633" : "#252d3c"), x, y, TS, TS);
        px(g, "#151a24", x, y + 15, TS, 1);
        px(g, "#151a24", x + 15, y, 1, TS);
        if (frio) {
          // Rendijas de suelo técnico con brillo azul interior
          for (let ky = 3; ky <= 11; ky += 4) {
            px(g, "#141d2b", x + 2, y + ky, 12, 2);
            px(g, noche ? "#4cc8ff" : "#2d8ec4", x + 3, y + ky + 1, 10, 1);
          }
        } else {
          // Finas rendijas azules en juntas de losetas
          px(g, "#224a6e", x + 6, y + 15, 4, 1);
        }
      }
    }
    // Borde metálico y líneas azules delimitando cada pasillo frío
    px(g, "#4c5a70", ox, oy, rw, 1);
    px(g, "#4c5a70", ox, oy + rh - 1, rw, 1);
    px(g, "#4c5a70", ox, oy, 1, rh);
    px(g, "#4c5a70", ox + rw - 1, oy, 1, rh);
    for (let rf = 0; rf < SERVER_RACK_YS.length - 1; rf++) {
      const fy0 = SERVER_RACK_YS[rf] + 2;
      const fy1 = SERVER_RACK_YS[rf + 1] - 1;
      if (fy1 >= fy0) {
        px(g, "#4cc8ff", ox + 2, fy0 * TS, rw - 4, 1);
        px(g, "#4cc8ff", ox + 2, (fy1 + 1) * TS - 1, rw - 4, 1);
      }
    }

    // Bandejas superiores de cableado y cables de colores colgando entre parejas de racks
    const cableCols = ["#38bdf8", "#f2c230", "#ff6b6b", "#3ee07a", "#b67dff"];
    const bandejaX0 = SERVER_RACK_XS[0] * TS;
    const bandejaW = (SERVER_RACK_XS[SERVER_RACK_XS.length - 1] - SERVER_RACK_XS[0] + 1) * TS;
    const numParejas = Math.floor(SERVER_RACK_XS.length / 2);
    for (let rf = 0; rf < SERVER_RACK_YS.length; rf++) {
      const cyTop = SERVER_RACK_YS[rf] * TS + 1;
      px(g, "#2d3647", bandejaX0, cyTop - 1, bandejaW, 2);
      for (let p = 0; p < numParejas; p++) {
        const bx = SERVER_RACK_XS[p * 2] * TS;
        const c1 = cableCols[(p + rf) % cableCols.length];
        const c2 = cableCols[(p + rf + 2) % cableCols.length];
        // Cables colgando entre los dos racks de cada pareja y en sus costados
        px(g, c1, bx + 15, cyTop + 2, 2, 5);
        px(g, c2, bx + 14, cyTop + 6, 3, 1);
        px(g, c2, bx + 16, cyTop + 7, 1, 8);
        px(g, c1, bx + 15, cyTop + 14, 2, 7);
        px(g, cableCols[(p + 1) % cableCols.length], bx, cyTop + 4, 1, 9);
        px(g, cableCols[(p + 3) % cableCols.length], bx + 31, cyTop + 5, 1, 10);
      }
    }

    // Dos hileras de racks de servidores (1x2 casillas = 16x32 px cada uno)
    for (let i = 0; i < SERVER_RACKS.length; i++) {
      const rk = SERVER_RACKS[i];
      const rx = rk.x * TS, ry = rk.y * TS, rhPx = rk.h * TS;
      px(g, "rgba(0,0,0,0.32)", rx + 1, ry + rhPx - 1, 14, 2);
      px(g, "#0e121a", rx + 1, ry + 1, 14, rhPx - 2);
      px(g, "#1f2736", rx + 2, ry + 2, 12, rhPx - 4);
      px(g, "#44526b", rx + 2, ry + 2, 12, 1);
      if (rk.pantalla) {
        // Rack con pantalla de estado / telemetría en la mitad superior
        px(g, "#0f1724", rx + 3, ry + 4, 10, 11);
        px(g, "#18334d", rx + 4, ry + 5, 8, 9);
        px(g, "#5ce6ff", rx + 5, ry + 6, 4, 1);
        // 3 módulos blade debajo de la pantalla
        for (let u = 0; u < 3; u++) {
          const uy = ry + 17 + u * 4;
          px(g, "#2a3345", rx + 3, uy, 10, 3);
          px(g, "#141a24", rx + 4, uy + 1, 5, 1);
        }
      } else {
        // 7 módulos blade horizontales con rejilla de ventilación
        for (let u = 0; u < 7; u++) {
          const uy = ry + 4 + u * 4;
          px(g, "#2a3345", rx + 3, uy, 10, 3);
          px(g, "#141a24", rx + 4, uy + 1, 5, 1);
          px(g, "#39465e", rx + 3, uy, 10, 1);
        }
      }
    }
  }

  function dibujarZonaBanos(g, noche) {
    const s = SALA_BANOS;
    // Suelo limpio exterior alrededor de las cabinas
    for (let ty = s.y; ty < s.y + s.h; ty++) {
      for (let tx = s.x; tx < s.x + s.w; tx++) {
        const x = tx * TS, y = ty * TS;
        px(g, ((tx + ty) & 1) ? "#cfd8e2" : "#d6dfe8", x, y, TS, TS);
        px(g, "#bcc7d4", x, y + 15, TS, 1);
        px(g, "#bcc7d4", x + 15, y, 1, TS);
      }
    }
    for (let i = 0; i < BANOS_CABINAS.length; i++) {
      const b = BANOS_CABINAS[i];
      const bx0 = b.x0 * TS, by0 = b.y0 * TS;
      const bw = (b.x1 - b.x0 + 1) * TS, bh = (b.y1 - b.y0 + 1) * TS;

      // Interior con baldosas cerámicas ajedrezadas y cenefa celeste
      for (let ty = b.y0 + 1; ty < b.y1; ty++) {
        for (let tx = b.x0 + 1; tx < b.x1; tx++) {
          const x = tx * TS, y = ty * TS;
          for (let ix = 0; ix < 2; ix++) {
            for (let iy = 0; iy < 2; iy++) {
              px(g, ((ix + iy) & 1) ? "#eff5f9" : "#dce8f0", x + ix * 8, y + iy * 8, 8, 8);
            }
          }
          px(g, "#c1d3e0", x, y + 15, TS, 1);
          px(g, "#c1d3e0", x + 15, y, 1, TS);
        }
      }
      // Alfombrilla discreta delante del inodoro (no bloquea)
      px(g, "#6ea6bd", (b.inodoro.x - 1) * TS + 3, b.inodoro.y * TS + 3, 10, 10);
      px(g, "#9bc9db", (b.inodoro.x - 1) * TS + 4, b.inodoro.y * TS + 4, 8, 8);
      px(g, "#cfeaf5", (b.inodoro.x - 1) * TS + 5, b.inodoro.y * TS + 5, 6, 1);

      // Muros opacos claros limpios con rodapié
      for (let ty = b.y0; ty <= b.y1; ty++) {
        for (let tx = b.x0; tx <= b.x1; tx++) {
          if (tx > b.x0 && tx < b.x1 && ty > b.y0 && ty < b.y1) continue;
          const x = tx * TS, y = ty * TS;
          if (tx === b.puerta.x && ty === b.puerta.y) {
            // Umbral y puerta cerrada con marco de aluminio y luz de ocupado arriba
            px(g, "#e1ebf2", x, y, TS, TS);
            px(g, "#7b8899", x, y, 2, TS);
            px(g, "#7b8899", x + TS - 2, y, 2, TS);
            // Hoja de puerta moderna limpia con manilla
            px(g, "#b7c4d4", x + 2, y + 6, TS - 4, 8);
            px(g, "#d5e0eb", x + 3, y + 7, TS - 6, 5);
            px(g, "#616e80", x + TS - 4, y + 10, 2, 1);
            px(g, "#9aa8ba", x + 2, y + TS - 2, TS - 4, 2);
            // Caja del piloto de ocupado (LED verde/rojo en dibujarAnimZona)
            px(g, "#222834", x + 4, y + 1, 8, 4);
            continue;
          }
          // Muro opaco limpio
          px(g, "#d9e1ea", x, y, TS, TS);
          px(g, "#f2f6fa", x, y, TS, 2);
          px(g, "#c4cedb", x + 1, y + 2, TS - 2, TS - 6);
          // Rodapié limpio en base del muro
          px(g, "#7c899c", x, y + TS - 4, TS, 2);
          px(g, "#586475", x, y + TS - 2, TS, 2);
        }
      }
      // Pictograma simple en placa junto a la puerta (muro norte, lado derecho para dejar libre el espejo)
      const pxPl = (b.puerta.x + 1) * TS + 3, pyPl = b.y0 * TS + 1;
      px(g, "#263242", pxPl, pyPl, 10, 8);
      px(g, "#7fbce0", pxPl + 1, pyPl + 1, 8, 6);
      px(g, "#263242", pxPl + 2, pyPl + 2, 6, 4);
      px(g, "#ffffff", pxPl + 4, pyPl + 2, 2, 1);
      px(g, "#ffffff", pxPl + 3, pyPl + 3, 4, 2);
      px(g, "#ffffff", pxPl + 4, pyPl + 5, 1, 1);
      px(g, "#ffffff", pxPl + 5, pyPl + 5, 1, 1);

      // 1. Encimera doble (2 casillas) con 2 lavabos, grifos, jabonera central y espejo ancho encima
      const lx = b.lavabo.x * TS, ly = b.lavabo.y * TS;
      // Espejo ancho con marco y luz/reflejo sobre el muro norte
      px(g, "#4c5c73", lx + 1, ly - 6, 30, 6);
      px(g, "#bfe7f7", lx + 2, ly - 5, 28, 4);
      px(g, "#e8f8ff", lx + 2, ly - 5, 28, 1);
      px(g, "#ffffff", lx + 4, ly - 4, 3, 2);
      px(g, "#ffffff", lx + 19, ly - 4, 3, 2);
      // Encimera de mármol claro con mueble bajo
      px(g, "rgba(0,0,0,0.14)", lx + 1, ly + 14, 30, 2);
      px(g, "#58677a", lx + 1, ly + 1, 30, 14);
      px(g, "#eef3f7", lx + 2, ly + 2, 28, 10);
      px(g, "#94a6ba", lx + 2, ly + 12, 28, 2);
      px(g, "#788a9e", lx + 15, ly + 12, 2, 2);
      // 2 senos de lavabo con sus grifos metálicos
      for (let k = 0; k < 2; k++) {
        const sx = lx + 3 + k * 15;
        px(g, "#b4c5d6", sx, ly + 4, 11, 7);
        px(g, "#8fd1f0", sx + 1, ly + 5, 9, 5);
        px(g, "#d8f4ff", sx + 2, ly + 5, 3, 2);
        px(g, "#465363", sx + 5, ly + 2, 2, 3);
        px(g, "#94a6ba", sx + 5, ly + 2, 2, 1);
      }
      // Jabonera con dosificador entre ambos lavabos
      px(g, "#2b6e7d", lx + 15, ly + 3, 3, 4);
      px(g, "#4fd1e0", lx + 15, ly + 4, 3, 2);
      px(g, "#ffffff", lx + 16, ly + 2, 2, 1);

      // 2. Secador de manos colgado en la pared este (sin bloquear paso)
      const sxD = (b.x1) * TS, syD = b.secador.y * TS;
      px(g, "#394657", sxD - 4, syD + 3, 5, 8);
      px(g, "#f2f6fa", sxD - 3, syD + 4, 3, 6);
      px(g, "#ffffff", sxD - 3, syD + 5, 1, 4);
      px(g, "#38bdf8", sxD - 1, syD + 8, 1, 1);
      px(g, "#232a38", sxD - 3, syD + 10, 3, 1);

      // 3. Cuadro decorativo en la pared oeste (entre lavabo y perchero, no bloquea)
      const qx = b.x0 * TS + 12, qy = b.lavabo.y * TS + 4;
      px(g, "#5c3e26", qx, qy, 4, 8);
      px(g, "#f7f3e8", qx + 1, qy + 1, 2, 6);
      px(g, i === 0 ? "#52b89a" : "#e2a23b", qx + 1, qy + 2, 2, 4);

      // 4. Perchero de pie / pared con una chaqueta colgada (lado oeste)
      const pxC = b.perchero.x * TS, pyC = b.perchero.y * TS;
      px(g, "rgba(0,0,0,0.14)", pxC + 3, pyC + 14, 10, 2);
      px(g, "#5e3c24", pxC + 7, pyC + 1, 2, 13);
      px(g, "#422a19", pxC + 4, pyC + 13, 8, 2);
      px(g, "#d9a734", pxC + 5, pyC + 1, 6, 1);
      // Chaqueta colgada del perchero
      px(g, "#232a38", pxC + 3, pyC + 2, 10, 9);
      px(g, b.chaqueta, pxC + 4, pyC + 3, 8, 7);
      px(g, "#eef4fa", pxC + 7, pyC + 3, 2, 3);
      px(g, "#232a38", pxC + 7, pyC + 6, 1, 4);

      // 5. Papelera metálica propia bajo el perchero (pared oeste)
      const papX = b.papelera.x * TS, papY = b.papelera.y * TS;
      px(g, "rgba(0,0,0,0.14)", papX + 3, papY + 13, 10, 2);
      px(g, "#232a38", papX + 4, papY + 4, 8, 10);
      px(g, "#596a80", papX + 5, papY + 5, 6, 8);
      px(g, "#7d90a8", papX + 5, papY + 5, 2, 8);
      px(g, "#9eb0c4", papX + 4, papY + 4, 8, 2);
      px(g, "#232a38", papX + 5, papY + 4, 6, 1);

      // 6. Pequeña planta en maceta cerámica (esquina SO)
      const flX = b.planta.x * TS, flY = b.planta.y * TS;
      px(g, "rgba(0,0,0,0.14)", flX + 3, flY + 13, 10, 2);
      px(g, "#2a6936", flX + 3, flY + 2, 10, 6);
      px(g, "#4ba355", flX + 3, flY + 3, 10, 4);
      px(g, "#76d17d", flX + 5, flY + 1, 4, 2);
      px(g, "#526070", flX + 4, flY + 8, 8, 6);
      px(g, "#f2f6fa", flX + 5, flY + 9, 6, 4);

      // 7. Cubículo de privacidad + Inodoro con cisterna, pulsador, tapa y portarrollos (esquina SE)
      const ix = b.inodoro.x * TS, iy = b.inodoro.y * TS;
      // Mampara lateral ligera del cubículo (encima de la casilla del inodoro, sin tapar paso)
      px(g, "#69798c", ix, iy - 3, 15, 3);
      px(g, "#b3c3d4", ix + 1, iy - 2, 13, 1);
      // Inodoro
      px(g, "#6d7b8c", ix + 3, iy + 1, 10, 14);
      px(g, "#f7fafc", ix + 4, iy + 2, 8, 4); // cisterna
      px(g, "#a6b6c7", ix + 7, iy + 3, 2, 1); // pulsador doble
      px(g, "#eaf1f7", ix + 4, iy + 6, 8, 8); // asiento
      px(g, "#b3d7ea", ix + 6, iy + 8, 4, 4);
      // Portarrollos con papel higiénico
      px(g, "#526070", ix + 13, iy + 6, 2, 4);
      px(g, "#ffffff", ix + 13, iy + 7, 2, 2);

      // Sombra exterior ligera de la cabina
      px(g, "rgba(0,0,0,0.12)", bx0 + 1, by0 + bh, bw - 2, 2);
    }
  }

  function dibujarHoloPoster(g, x, y, w, h, tipo, noche) {
    px(g, noche ? "rgba(70,210,255,0.22)" : "rgba(56,168,232,0.22)", x, y, w, h);
    px(g, noche ? "#7ee5ff" : "#38bdf8", x, y, w, 1);
    px(g, noche ? "#7ee5ff" : "#38bdf8", x, y + h - 1, w, 1);
    if (tipo === "orbita") {
      px(g, "#ffe46b", x + (w >> 1) - 2, y + (h >> 1) - 2, 4, 4);
      px(g, "#7ee5ff", x + 3, y + (h >> 1), w - 6, 1);
      px(g, "#ff85c0", x + w - 5, y + 3, 2, 2);
    } else if (tipo === "prisma") {
      px(g, "#ff85c0", x + (w >> 1) - 1, y + 3, 2, 2);
      px(g, "#7ee5ff", x + (w >> 1) - 3, y + 5, 6, 2);
      px(g, "#ffe46b", x + (w >> 1) - 5, y + 7, 10, 2);
      px(g, "#5ce6a0", x + 4, y + 10, w - 8, 1);
    } else if (tipo === "cohete") {
      // Póster inventado de ciencia ficción con cohete triangular y planeta
      px(g, "#192440", x + 1, y + 1, w - 2, h - 2);
      px(g, "#ffe166", x + 3, y + 3, 2, 2);
      px(g, "#7ee5f0", x + w - 6, y + h - 5, 3, 3);
      px(g, "#ffffff", x + (w >> 1) - 2, y + 4, 5, 4);
      px(g, "#e06d42", x + (w >> 1) - 4, y + 6, 3, 2);
      px(g, "#ff8a47", x + 3, y + h - 4, 9, 1);
    } else if (tipo === "escudo") {
      // Póster inventado de aventura/fortaleza
      px(g, "#232a42", x + 1, y + 1, w - 2, h - 2);
      px(g, "#e2b646", x + (w >> 1) - 3, y + 3, 6, 7);
      px(g, "#24439a", x + (w >> 1) - 2, y + 4, 4, 5);
      px(g, "#fff2b2", x + (w >> 1) - 1, y + 5, 2, 3);
      px(g, "#5ce67a", x + 3, y + h - 3, w - 6, 1);
    } else if (tipo === "dado") {
      // Póster friki de d20 y estrellas
      px(g, "#241d38", x + 1, y + 1, w - 2, h - 2);
      px(g, "#ff5da2", x + (w >> 1) - 3, y + 3, 6, 7);
      px(g, "#ff99c2", x + (w >> 1) - 2, y + 4, 4, 3);
      px(g, "#fff6c4", x + (w >> 1) - 1, y + 6, 2, 2);
      px(g, "#47d1ff", x + 3, y + 4, 2, 2); px(g, "#ffe156", x + w - 5, y + 8, 2, 2);
    } else if (tipo === "arcilla") {
      // Póster de animación artesanal (muñeco menta)
      px(g, "#2e2445", x + 1, y + 1, w - 2, h - 2);
      px(g, "#ff8a5c", x + 1, y + h - 8, w - 2, 3);
      px(g, "#f2c230", x + 1, y + h - 5, w - 2, 3);
      px(g, "#66e0b8", x + 3, y + 7, 6, 8);
      px(g, "#ffffff", x + 4, y + 9, 1, 1); px(g, "#ffffff", x + 7, y + 9, 1, 1);
    } else {
      for (let k = 0; k < w - 6; k += 3) {
        const bh = 2 + ((k * 5) % Math.max(3, h - 6));
        px(g, (k & 1) ? "#7ee5ff" : "#c084fc", x + 3 + k, y + h - 2 - bh, 2, bh);
      }
    }
  }

  function dibujarCristalPerimetro(g, noche) {
    // 1. Banda superior de ventanal panorámico (y=0..1, 32 px de alto)
    const skyTop = noche ? "#081024" : "#58a8df";
    const skyMid = noche ? "#112042" : "#84c7ef";
    const skyLow = noche ? "#1c315e" : "#bce4fa";
    px(g, skyTop, 0, 0, W, 10);
    px(g, skyMid, 0, 10, W, 11);
    px(g, skyLow, 0, 21, W, 11);

    // Estrellas y luna de noche
    if (noche) {
      for (let i = 0; i < SKYLINE_ESTRELLAS.length; i++) {
        if (SKYLINE_ESTRELLAS[i][0] >= W - 2) continue;
        px(g, (i % 3 === 0) ? "#ffffff" : "#f5ecb0", SKYLINE_ESTRELLAS[i][0], SKYLINE_ESTRELLAS[i][1], 1, 1);
      }
      // Halo suave + luna creciente
      px(g, "rgba(255,245,194,0.16)", 87, 2, 12, 10);
      px(g, "#fff5c2", 90, 4, 6, 6);
      px(g, skyTop, 92, 4, 4, 4);
    }

    // Capa lejana de rascacielos futuristas (profundidad atmosférica)
    const cLejos = noche ? "#132242" : "#8eb4d4";
    for (let i = 0; i < SKYLINE_LEJOS.length; i++) {
      const ed = SKYLINE_LEJOS[i];
      if (ed[0] >= W) continue;
      const ewL = Math.min(ed[1], W - ed[0]);
      px(g, cLejos, ed[0], 31 - ed[2], ewL, ed[2]);
      if (i % 2 === 0 && ewL > 4) px(g, noche ? "#1f3763" : "#a8cde6", ed[0] + 2, 31 - ed[2] - 2, ewL - 4, 2);
    }

    // Horizonte de ciudad futurista en primer plano (siluetas, pasarelas, agujas y ventanas)
    const cSil1 = noche ? "#101a30" : "#6b8fb0";
    const cSil2 = noche ? "#182745" : "#587d9e";
    for (let i = 0; i < SKYLINE_EDIFICIOS.length; i++) {
      const ed = SKYLINE_EDIFICIOS[i];
      const ex = ed[0], eh = ed[2];
      if (ex >= W) continue;
      const ew = Math.min(ed[1], W - ex);
      const ey = 31 - eh;
      px(g, (i & 1) ? cSil1 : cSil2, ex, ey, ew, eh);
      // Agujas, techos inclinados y líneas neón de ciudad futurista
      if (i % 3 === 0) {
        px(g, noche ? "#4cc5d6" : "#a8d4eb", ex + (ew >> 1), ey - 4, 1, 4);
        if (noche) px(g, "#ff5c7a", ex + (ew >> 1), ey - 4, 1, 1);
      }
      if (i % 4 === 1) px(g, noche ? "#3a6294" : "#89adc9", ex + 2, ey - 1, ew - 4, 1);
      if (noche && i % 5 === 2) px(g, "#38bdf8", ex + 1, ey + 1, ew - 2, 1);
      // Ventanas: de noche se encienden en oro cálido y cian; de día reflejos claros
      const luzEd = noche ? ((i % 3 === 0) ? "#ffe47a" : ((i % 3 === 1) ? "#7ee5f0" : "#ffc0e0")) : "#b5d6ec";
      for (let ly = ey + 3; ly < 29; ly += 3) {
        for (let lx = ex + 2; lx < ex + ew - 2; lx += 3) {
          if (((lx + ly + i) % 3) !== 0) px(g, luzEd, lx, ly, 2, 1);
        }
      }
    }

    // Veladura azulada translúcida del cristal y reflejos diagonales continuos
    px(g, noche ? "rgba(85,145,220,0.16)" : "rgba(185,228,250,0.20)", 0, 0, W, 32);
    for (let gx = 12; gx < W - 16; gx += 48) {
      for (let d = 0; d < 22; d++) {
        px(g, noche ? "rgba(190,225,255,0.08)" : "rgba(255,255,255,0.22)", gx + d, 2 + d, 3, 1);
      }
    }
    // Pósters holográficos sobre el cristal superior (zona de puestos y pasillos)
    for (let i = 0; i < HOLO_POSTERS_SUP.length; i++) {
      dibujarHoloPoster(g, HOLO_POSTERS_SUP[i].x, 12, 24, 15, HOLO_POSTERS_SUP[i].tipo, noche);
    }
    // Mapa estelar holográfico sobre el cristal superior de Carmen
    if (PUESTO_CARMEN && PUESTO_CARMEN.y0 === PUESTOS_FILAS[0]) {
      const hx = PUESTO_CARMEN.x0 * TS + 2, hy = 12;
      px(g, noche ? "rgba(20,55,95,0.68)" : "rgba(25,70,120,0.52)", hx, hy, 44, 15);
      px(g, "#5ce6ff", hx, hy, 44, 1); px(g, "#5ce6ff", hx, hy + 14, 44, 1);
      // Planeta anillado turquesa y constelación con ruta de puntos
      px(g, "#4cc5d6", hx + 30, hy + 4, 7, 5); px(g, "#7ee5f0", hx + 31, hy + 3, 5, 2);
      px(g, "#ffe184", hx + 27, hy + 7, 13, 1);
      px(g, "#ffe45e", hx + 6, hy + 5, 2, 2); px(g, "#ffffff", hx + 14, hy + 9, 2, 2);
      px(g, "#7ee5f0", hx + 22, hy + 4, 2, 2);
      px(g, "#5cc8e6", hx + 8, hy + 6, 6, 1); px(g, "#5cc8e6", hx + 16, hy + 7, 6, 1);
    }
    // Letras grandes «A B C» en relieve en el cristal superior sobre Leo
    if (PUESTO_LEO && PUESTO_LEO.y0 === PUESTOS_FILAS[0]) {
      const lx = PUESTO_LEO.x0 * TS + 2, ly = 12;
      px(g, noche ? "rgba(25,45,65,0.70)" : "rgba(255,250,240,0.82)", lx, ly, 44, 15);
      px(g, "#5c8c62", lx, ly, 44, 1); px(g, "#5c8c62", lx, ly + 14, 44, 1);
      const cL = noche ? "#fff8dc" : "#1d3557";
      // A
      px(g, cL, lx + 5, ly + 4, 3, 1); px(g, cL, lx + 4, ly + 5, 1, 6); px(g, cL, lx + 8, ly + 5, 1, 6); px(g, cL, lx + 5, ly + 7, 3, 1);
      // B
      px(g, cL, lx + 19, ly + 4, 4, 1); px(g, cL, lx + 19, ly + 4, 1, 7); px(g, cL, lx + 19, ly + 7, 4, 1); px(g, cL, lx + 19, ly + 10, 4, 1);
      px(g, cL, lx + 23, ly + 5, 1, 2); px(g, cL, lx + 23, ly + 8, 1, 2);
      // C
      px(g, cL, lx + 34, ly + 4, 4, 1); px(g, cL, lx + 33, ly + 5, 1, 5); px(g, cL, lx + 34, ly + 10, 4, 1);
      // Puntos táctiles dorados en relieve
      px(g, "#e6a82e", lx + 11, ly + 5, 1, 1); px(g, "#e6a82e", lx + 11, ly + 7, 1, 1);
      px(g, "#e6a82e", lx + 26, ly + 5, 1, 1); px(g, "#e6a82e", lx + 28, ly + 5, 1, 1);
    }

    // Remates metálicos finos y montantes de aluminio cada 2 casillas
    px(g, "#384354", 0, 0, W, 2);
    px(g, "#8c9cb0", 0, 2, W, 1);
    px(g, "#59687d", 0, 15, W, 1);
    px(g, "#384354", 0, 30, W, 2);
    px(g, "#9eb0c4", 0, 29, W, 1);
    for (let tx = 0; tx <= COLS; tx += 2) {
      const mx = Math.min(W - 2, tx * TS);
      px(g, "#4c5a6e", mx, 0, 2, 32);
      px(g, "#94a6bc", mx, 1, 1, 30);
    }
    px(g, "rgba(0,0,0,0.12)", TS, 32, W - 2 * TS, 1);

    // 2. Muros laterales de cristal continuo (x=0 y x=63, y=2..38)
    for (const sx of [0, W - TS]) {
      px(g, noche ? "#142442" : "#8ec8e8", sx, 2 * TS, TS, H - 3 * TS);
      px(g, noche ? "#1e355c" : "#bce4f7", sx + 2, 2 * TS, TS - 4, H - 3 * TS);
      // Sutiles reflejos diagonales
      for (let ry = 2 * TS + 6; ry < H - 2 * TS; ry += 24) {
        for (let k = 0; k < 10; k++) {
          px(g, noche ? "rgba(180,220,255,0.16)" : "rgba(255,255,255,0.34)", sx + 2 + k, ry + k, 2, 1);
        }
      }
      // Montantes finos cada 2 casillas
      for (let ty = 2; ty <= ROWS - 1; ty += 2) {
        px(g, "#4c5a6e", sx, ty * TS, TS, 2);
        px(g, "#94a6bc", sx, ty * TS, TS, 1);
      }
      px(g, "#384354", sx, 2 * TS, 2, H - 3 * TS);
      px(g, "#384354", sx + TS - 2, 2 * TS, 2, H - 3 * TS);
      px(g, "#8c9cb0", sx + 2, 2 * TS, 1, H - 3 * TS);
    }
    // Pósters holográficos en el cristal izquierdo (zona de puestos)
    for (let i = 0; i < HOLO_POSTERS_IZQ.length; i++) {
      dibujarHoloPoster(g, 2, HOLO_POSTERS_IZQ[i].y, 12, 24, HOLO_POSTERS_IZQ[i].tipo, noche);
    }

    // 3. Muro inferior de cristal continuo (y=ROWS-1) con montantes finos cada 2 casillas
    const by = (ROWS - 1) * TS;
    px(g, noche ? "#142442" : "#8ec8e8", 0, by, W, TS);
    px(g, noche ? "#1e355c" : "#bce4f7", 2, by + 2, W - 4, TS - 4);
    for (let gx = 20; gx < W - 20; gx += 44) {
      for (let k = 0; k < 8; k++) {
        px(g, noche ? "rgba(180,220,255,0.14)" : "rgba(255,255,255,0.32)", gx + k, by + 3 + k, 3, 1);
      }
    }
    px(g, "#384354", 0, by, W, 2);
    px(g, "#94a6bc", 0, by + 2, W, 1);
    px(g, "#384354", 0, by + TS - 2, W, 2);
    for (let tx = 0; tx <= COLS; tx += 2) {
      const mx = Math.min(W - 2, tx * TS);
      px(g, "#4c5a6e", mx, by, 2, TS);
      px(g, "#8c9cb0", mx, by + 1, 1, TS - 2);
    }

    // 4. Marco de puerta doble de cristal automática en x=7..8, y=39 (las hojas se animan en vivo)
    const dxP = PUERTA_CALLE.x0 * TS, dwP = 2 * TS;
    px(g, "#2a3444", dxP - 3, by, dwP + 6, TS);
    px(g, "#8fa2b8", dxP - 3, by, 2, TS);
    px(g, "#8fa2b8", dxP + dwP + 1, by, 2, TS);
    // Riel metálico y suelo exterior del vano
    px(g, noche ? "#1a2233" : "#bfc9d6", dxP, by + 2, dwP, TS - 4);
    px(g, "#4c5a6e", dxP, by + 1, dwP, 1);
    px(g, "#4c5a6e", dxP, by + TS - 2, dwP, 1);
    // Felpudo de bienvenida en x=7..8, y=38
    const fxM = PUERTA_CALLE.x0 * TS + 2, fyM = ENTRADA.y * TS + 3;
    px(g, "#4a2c22", fxM, fyM, 28, 11);
    px(g, "#7d4937", fxM + 1, fyM + 1, 26, 9);
    px(g, "#e2b646", fxM + 2, fyM + 2, 24, 1);
    px(g, "#e2b646", fxM + 2, fyM + 8, 24, 1);
    for (let k = 4; k < 8; k += 2) px(g, "#945a46", fxM + 3, fyM + k, 22, 1);
  }
  function dibujarLosasComedor(g, x, y, w, h) {
    const tonos = ["#7e766e", "#746c65", "#867e75", "#6e6760"];
    for (let ry = 0; ry < h; ry += 8) {
      const fila = Math.floor((y + ry) / 8);
      const desp = (fila & 1) ? 8 : 0;
      for (let rx = -desp; rx < w; rx += 16) {
        const lx = Math.max(0, rx), rxFin = Math.min(w, rx + 16);
        const lw = rxFin - lx, lh = Math.min(8, h - ry);
        if (lw <= 0 || lh <= 0) continue;
        const idx = Math.abs((Math.floor((x + rx) / 16) * 7 + fila * 13)) % tonos.length;
        px(g, tonos[idx], x + lx, y + ry, lw, lh);
        px(g, "#928a81", x + lx, y + ry, lw, 1);
        px(g, "#544e48", x + lx, y + ry + lh - 1, lw, 1);
        if (rx >= 0) px(g, "#544e48", x + lx, y + ry, 1, lh);
      }
    }
  }
  function dibujarTarimaDescanso(g, x, y, w, h) {
    for (let ry = 0; ry < h; ry += 4) {
      const fila = Math.floor((y + ry) / 4);
      const jx = (fila * 7 + Math.floor(fila / 3) * 5) % 16;
      const py = y + ry, ph = Math.min(4, h - ry);
      for (let bx = 0; bx < w; bx += 16) {
        const tx = Math.floor((x + bx) / 16);
        const bw = Math.min(16, w - bx);
        const t0 = (tx + fila * 3) & 1, t1 = (tx + 1 + fila * 3) & 1;
        const c0 = t0 ? "#9b724c" : "#8f6642", h0 = t0 ? "#ad825a" : "#a1764f";
        const c1 = t1 ? "#9b724c" : "#8f6642", h1 = t1 ? "#ad825a" : "#a1764f";
        const w0 = Math.min(jx, bw);
        if (w0 > 0) {
          px(g, c0, x + bx, py, w0, ph);
          px(g, h0, x + bx, py, w0, 1);
          if (ph >= 4) px(g, "#6e4d32", x + bx, py + 3, w0, 1);
        }
        if (bw > jx) {
          px(g, c1, x + bx + jx, py, bw - jx, ph);
          px(g, h1, x + bx + jx, py, bw - jx, 1);
          if (ph >= 4) px(g, "#6e4d32", x + bx + jx, py + 3, bw - jx, 1);
          px(g, "#66462d", x + bx + jx, py, 1, ph);
        }
      }
    }
  }

  function dibujarComedor(g, noche) {
    const ox = (SALA_COMEDOR.x + 1) * TS, oy = SALA_COMEDOR.y * TS;
    const rw = (SALA_COMEDOR.w - 1) * TS, rh = SALA_COMEDOR.h * TS;
    const mO = COMEDOR_MURO_OESTE, mN = COMEDOR_MURO_NORTE;
    const pOy = COMEDOR_PUERTA_OESTE_Y;

    // 1. Suelo de losas de piedra del castillo y umbral del hueco al pasillo
    dibujarLosasComedor(g, ox, oy, rw, rh);
    dibujarLosasComedor(g, mO * TS, pOy * TS, TS, 2 * TS);

    // 2. Alfombra granate-oro desde el hueco del pasillo cruzando el pasillo interior del comedor
    {
      const hx = mO * TS + 2, hy = pOy * TS + 2, hw = SALA_COMEDOR.w * TS - 4, hh = 2 * TS - 4;
      px(g, "#47141f", hx, hy, hw, hh);
      px(g, "#7c2334", hx + 1, hy + 1, hw - 2, hh - 2);
      px(g, "#d9aa3c", hx + 1, hy + 2, hw - 2, 1);
      px(g, "#d9aa3c", hx + 1, hy + hh - 3, hw - 2, 1);
      for (let kx = hx + 12; kx < hx + hw - 12; kx += 18) {
        const cy = hy + (hh >> 1);
        px(g, "#942e40", kx, cy - 2, 4, 4);
        px(g, "#d9aa3c", kx + 1, cy - 1, 2, 2);
      }
    }

    // 3. Separación de cristal con marcos de metal oscuro en mN y mO (1 hueco de 2 casillas al pasillo)
    // Tramo norte continuo y=mN
    for (let tx = mO; tx <= SALA_COMEDOR.x1; tx++) {
      const x = tx * TS, y = mN * TS;
      px(g, "#262c38", x, y + 2, TS, 12);
      px(g, noche ? "#284366" : "#a8d8f0", x + 1, y + 4, TS - 2, 8);
      px(g, noche ? "rgba(180,220,255,0.22)" : "rgba(255,255,255,0.40)", x + 2, y + 5, 5, 2);
      px(g, "#4c5669", x, y + 2, TS, 2);
      px(g, "#1d222b", x, y + 12, TS, 2);
      if ((tx & 1) === 0) px(g, "#394252", x, y + 2, 2, 12);
    }

    // Tramo oeste x=mO con hueco de 2 casillas en pOy..pOy+1
    for (let ty = SALA_COMEDOR.y0; ty <= SALA_COMEDOR.y1; ty++) {
      if (ty === pOy || ty === pOy + 1) continue;
      const x = mO * TS, y = ty * TS;
      px(g, "#262c38", x + 3, y, 10, TS);
      px(g, noche ? "#284366" : "#a8d8f0", x + 5, y + 1, 6, TS - 2);
      px(g, noche ? "rgba(180,220,255,0.20)" : "rgba(255,255,255,0.36)", x + 6, y + 3, 2, 5);
      px(g, "#4c5669", x + 3, y, 2, TS);
      px(g, "#1d222b", x + 11, y, 2, TS);
      if ((ty & 1) === 0) px(g, "#394252", x + 3, y, 10, 2);
    }
    // Jambas del hueco oeste
    px(g, "#262c38", mO * TS + 2, pOy * TS - 2, 12, 3);
    px(g, "#9c948d", mO * TS + 3, pOy * TS - 1, 10, 1);
    px(g, "#262c38", mO * TS + 2, (pOy + 2) * TS - 1, 12, 3);
    px(g, "#9c948d", mO * TS + 3, (pOy + 2) * TS, 10, 1);

    // 3b. Arcos y muros bajos de piedra pegados al tabique de cristal + vidrieras de colores
    {
      const sx = ox, sw = rw;
      px(g, "#494340", sx, mN * TS + 13, sw, 4);
      px(g, "#78706a", sx, mN * TS + 14, sw, 2);
      for (let kx = sx; kx < sx + sw; kx += 12) px(g, "#494340", kx, mN * TS + 13, 1, 4);
    }
    const pilaresN = [SALA_COMEDOR.x0, SALA_COMEDOR.x0 + 4, SALA_COMEDOR.x0 + 9, SALA_COMEDOR.x1];
    for (const pxPil of pilaresN) {
      const x = pxPil * TS + 5, y = mN * TS + 3;
      px(g, "#3e3835", x, y, 6, 15);
      px(g, "#857d78", x + 1, y + 1, 4, 13);
      px(g, "#a39b94", x + 1, y + 1, 1, 12);
      px(g, "#544d49", x - 1, y, 8, 2);
      px(g, "#544d49", x - 1, y + 13, 8, 2);
    }
    for (const [pL, pR] of [[pilaresN[0], pilaresN[1]], [pilaresN[1], pilaresN[2]], [pilaresN[2], pilaresN[3]]]) {
      const lx = pL * TS + 11, rx = pR * TS + 5, yA = mN * TS + 4;
      px(g, "#494340", lx, yA, rx - lx, 2);
      px(g, "#78706a", lx + 2, yA + 1, Math.max(0, rx - lx - 4), 1);
      px(g, "#494340", lx, yA + 2, 5, 3);
      px(g, "#494340", rx - 5, yA + 2, 5, 3);
    }
    // Pilastras de piedra pegadas al tabique oeste (lado interior)
    for (const pyPil of [SALA_COMEDOR.y0, SALA_COMEDOR.y0 + 2, SALA_COMEDOR.y0 + 5, SALA_COMEDOR.y1]) {
      const x = mO * TS + 11, y = pyPil * TS + 4;
      px(g, "#3e3835", x, y, 5, 8);
      px(g, "#857d78", x + 1, y + 1, 3, 6);
      px(g, "#a39b94", x + 1, y + 1, 1, 6);
    }
    // Vidrieras apuntadas con cristales de colores en el tabique norte
    const vidrieras = [
      { tx: SALA_COMEDOR.x0 + 2, c1: "#3b82f6", c2: "#f2c230", c3: "#d6334a" },
      { tx: SALA_COMEDOR.x0 + 10, c1: "#2f8a46", c2: "#5ce6ff", c3: "#e2b646" }
    ];
    for (let i = 0; i < vidrieras.length; i++) {
      const vd = vidrieras[i];
      const vx = vd.tx * TS + 2, vy = mN * TS + 2;
      px(g, "#2a1f24", vx + 2, vy, 8, 2);
      px(g, "#2a1f24", vx, vy + 2, 12, 11);
      px(g, vd.c1, vx + 3, vy + 1, 6, 2);
      px(g, vd.c1, vx + 1, vy + 3, 4, 4);
      px(g, vd.c2, vx + 5, vy + 3, 2, 9);
      px(g, vd.c3, vx + 7, vy + 3, 4, 4);
      px(g, vd.c3, vx + 1, vy + 8, 4, 4);
      px(g, vd.c1, vx + 7, vy + 8, 4, 4);
      px(g, "#2a1f24", vx + 5, vy + 3, 1, 9);
      px(g, "#2a1f24", vx + 1, vy + 7, 10, 1);
      // Reflejo de color sutil de la vidriera sobre las losas de piedra
      px(g, noche ? "rgba(255,215,120,0.08)" : "rgba(110,185,255,0.12)", vx, SALA_COMEDOR.y0 * TS + 2, 5, 5);
      px(g, noche ? "rgba(215,110,180,0.08)" : "rgba(245,195,80,0.12)", vx + 6, SALA_COMEDOR.y0 * TS + 2, 5, 5);
    }
    // Soporte metálico del letrero «Comedor del castillo» centrado en el cristal norte
    {
      const lx0 = (SALA_COMEDOR.x0 + 4) * TS + 12, lw = 5 * TS - 8;
      px(g, "#2a1f24", lx0, mN * TS + 1, lw, 13);
      px(g, "#d9aa3c", lx0 + 1, mN * TS + 2, lw - 2, 11);
      px(g, "#38272c", lx0 + 2, mN * TS + 3, lw - 4, 9);
    }

    // 4. Estandartes colgantes en el muro norte (lejos de los bancos para no parecer asientos)
    for (const est of COMEDOR_ESTANDARTES) {
      const ex = est.x * TS + 3, ey = est.y * TS;
      px(g, "#2a1f24", ex - 1, ey, 12, 2);
      px(g, "#e2b646", ex - 1, ey, 1, 2); px(g, "#e2b646", ex + 10, ey, 1, 2);
      px(g, "#2a1f24", ex, ey + 2, 10, 12);
      px(g, "#7c2334", ex + 1, ey + 2, 8, 11);
      px(g, "#e2b646", ex + 1, ey + 2, 1, 11);
      px(g, "#e2b646", ex + 8, ey + 2, 1, 11);
      px(g, "#e2b646", ex + 1, ey + 12, 8, 1);
      px(g, "#7c2334", ex + 1, ey + 13, 3, 2); px(g, "#7c2334", ex + 6, ey + 13, 3, 2);
      if (est.tipo === "libro") {
        px(g, "#fff2b2", ex + 2, ey + 5, 3, 5); px(g, "#fff2b2", ex + 5, ey + 5, 3, 5);
        px(g, "#c9982c", ex + 4, ey + 5, 2, 5);
      } else if (est.tipo === "gato") {
        px(g, "#fff2b2", ex + 3, ey + 4, 1, 2); px(g, "#fff2b2", ex + 6, ey + 4, 1, 2);
        px(g, "#fff2b2", ex + 2, ey + 6, 6, 4);
        px(g, "#7c2334", ex + 3, ey + 7, 1, 1); px(g, "#7c2334", ex + 6, ey + 7, 1, 1);
      } else if (est.tipo === "pluma") {
        px(g, "#fff2b2", ex + 5, ey + 4, 2, 3); px(g, "#fff2b2", ex + 4, ey + 6, 3, 3);
        px(g, "#e2b646", ex + 3, ey + 9, 2, 2);
      } else {
        // Linterna dorada del mismo juego heráldico
        px(g, "#e2b646", ex + 4, ey + 3, 2, 1);
        px(g, "#e2b646", ex + 3, ey + 4, 4, 1);
        px(g, "#fff2b2", ex + 3, ey + 5, 4, 4);
        px(g, "#ffcf40", ex + 4, ey + 6, 2, 2);
        px(g, "#e2b646", ex + 3, ey + 9, 4, 2);
      }
    }

    // 5. Gran chimenea de piedra de 2 casillas
    const chX = COMEDOR_CHIMENEA.x * TS, chY = COMEDOR_CHIMENEA.y * TS;
    px(g, "#3e3835", chX + 4, chY - 16, 24, 6);
    px(g, "#78706a", chX + 5, chY - 15, 22, 4);
    px(g, "#3e3835", chX, chY - 10, 32, 4);
    px(g, "#8c847d", chX + 1, chY - 9, 30, 2);
    px(g, "rgba(0,0,0,0.16)", chX + 1, chY + TS - 1, 30, 2);
    px(g, "#2a1f24", chX, chY - 6, 32, 22);
    px(g, "#6e6762", chX + 1, chY - 5, 30, 20);
    px(g, "#877f78", chX + 1, chY - 5, 30, 2);
    px(g, "#544d49", chX + 1, chY - 1, 30, 1);
    px(g, "#7d756f", chX + 2, chY, 5, 14);
    px(g, "#7d756f", chX + 25, chY, 5, 14);
    px(g, "#4e4744", chX + 1, chY + 13, 30, 2);
    px(g, "#1a1316", chX + 7, chY, 18, 13);
    px(g, "#2c1e20", chX + 8, chY + 1, 16, 11);
    px(g, "#5c311b", chX + 9, chY + 9, 14, 3);
    px(g, "#b33c1b", chX + 11, chY + 10, 10, 2);
    px(g, "#d9a734", chX + 5, chY - 9, 2, 3); px(g, "#7c2334", chX + 12, chY - 9, 5, 3);
    px(g, "#f2c230", chX + 19, chY - 9, 3, 3);

    // 6. Barra con gran caldero de café humeante
    const barX = COMEDOR_BARRA.x * TS, barY = COMEDOR_BARRA.y * TS, barW = COMEDOR_BARRA.w * TS;
    px(g, "rgba(0,0,0,0.16)", barX, barY + TS - 1, barW, 2);
    px(g, "#2a1f24", barX, barY - 4, barW, 20);
    px(g, "#8c5c38", barX + 1, barY - 3, barW - 2, 5);
    px(g, "#a67148", barX + 1, barY - 3, barW - 2, 1);
    px(g, "#5c3b24", barX + 1, barY + 2, barW - 2, 13);
    px(g, "#472c1a", barX + 1, barY + 14, barW - 2, 1);
    for (let k = 12; k < barW - 4; k += 12) {
      px(g, "#472c1a", barX + k, barY + 3, 1, 11);
      px(g, "#734b2e", barX + k + 1, barY + 3, 1, 11);
    }
    const calX = (COMEDOR_BARRA.x + 1) * TS + 1, calY = barY - 7;
    px(g, "#8c2f18", calX + 3, calY + 12, 8, 2);
    px(g, "#d96523", calX + 5, calY + 12, 4, 1);
    px(g, "#2a1f24", calX + 1, calY + 1, 12, 11);
    px(g, "#2a1f24", calX, calY + 3, 14, 7);
    px(g, "#34323b", calX + 2, calY + 2, 10, 9);
    px(g, "#4a4754", calX + 3, calY + 4, 3, 5);
    px(g, "#5f5b6b", calX + 1, calY + 1, 12, 2);
    px(g, "#4a2411", calX + 2, calY + 2, 10, 2);
    px(g, "#824a24", calX + 4, calY + 2, 5, 1);
    px(g, "#2a1f24", barX + 3, barY - 8, 5, 6); px(g, "#c49a6c", barX + 4, barY - 7, 3, 4);
    px(g, "#2a1f24", barX + 39, barY - 8, 5, 6); px(g, "#b0885c", barX + 40, barY - 7, 3, 4);

    // 7. Cuatro lámparas de araña de hierro con velas sobre el pasillo central
    for (const ar of COMEDOR_ARANAS) {
      const ax = ar.x, ay = ar.y;
      px(g, "#2a1f24", ax - 6, ay, 13, 2);
      px(g, "#54505c", ax - 5, ay, 11, 1);
      px(g, "#2a1f24", ax - 1, ay - 2, 3, 5);
      px(g, "#54505c", ax, ay - 1, 1, 3);
      for (const dx of [-5, 0, 5]) {
        px(g, "#3d3945", ax + dx - 1, ay - 1, 3, 1);
        px(g, "#f4ebd0", ax + dx, ay - 3, 1, 2);
      }
    }

    // 8. Bancos bajos de madera clara (más bajos y claros que los tapices y las mesas)
    for (const bn of COMEDOR_BANCOS) {
      const bx = bn.x * TS + (bn.mira === "right" ? 5 : 3);
      const by = bn.y * TS + 3, bh = bn.h * TS - 6;
      px(g, "rgba(0,0,0,0.13)", bx - 1, by + 2, 10, bh - 1);
      // Patas bajas visibles en ambos extremos
      px(g, "#6e4e32", bx + 1, by + 2, 6, 2);
      px(g, "#6e4e32", bx + 1, by + bh - 4, 6, 2);
      // Tablón de roble claro
      px(g, "#5e432c", bx, by, 8, bh);
      px(g, "#cfa678", bx + 1, by + 1, 6, bh - 2);
      px(g, "#e6c399", bx + 1, by + 1, 2, bh - 2);
      px(g, "#b38759", bx + 6, by + 1, 1, bh - 2);
      for (let py = by + 14; py < by + bh - 4; py += 14) px(g, "#9e7348", bx + 1, py, 6, 1);
    }

    // 9. Tres mesas compactas de madera con mantel, banquete y candelabro (10 plazas en total)
    for (const ms of COMEDOR_MESAS) {
      const mx = ms.x * TS, my = ms.y * TS - 2, mh = ms.h * TS + 4;
      px(g, "rgba(0,0,0,0.18)", mx - 1, my + mh - 1, TS + 2, 3);
      px(g, "#2a1f24", mx, my, TS, mh);
      px(g, "#6e472b", mx + 1, my + 1, TS - 2, mh - 2);
      px(g, "#8c5c39", mx + 1, my + 1, TS - 2, 2);
      px(g, "#4f311c", mx + 1, my + mh - 3, TS - 2, 2);
      px(g, "#efe7d6", mx + 1, my + 3, TS - 2, mh - 7);
      px(g, "#7c2334", mx + 6, my + 4, 4, mh - 9);
      px(g, "#d9aa3c", mx + 6, my + 4, 1, mh - 9);
      px(g, "#d9aa3c", mx + 9, my + 4, 1, mh - 9);
      // Platos y copas alineados con los asientos reales de la mesa
      for (const dy of ms.asientosDy) {
        const py = (ms.y + dy) * TS + 6;
        px(g, "#c7c1b5", mx + 2, py, 4, 4); px(g, "#ffffff", mx + 3, py + 1, 2, 2);
        px(g, "#d9a734", mx + 2, py - 2, 2, 2);
        px(g, "#c7c1b5", mx + 10, py, 4, 4); px(g, "#ffffff", mx + 11, py + 1, 2, 2);
        px(g, "#d9a734", mx + 12, py - 2, 2, 2);
      }
      // Banquete: pan y frutero
      const panY = ms.y * TS + 12;
      px(g, "#a66a2e", mx + 5, panY, 6, 4); px(g, "#e3ad62", mx + 6, panY + 1, 4, 2);
      const frutY = (ms.y + 2) * TS + 2;
      px(g, "#9a7856", mx + 5, frutY, 6, 4);
      px(g, "#d13b40", mx + 6, frutY + 1, 2, 2); px(g, "#58b04c", mx + 8, frutY + 1, 2, 2);
      // Candelabro central de 3 velas
      const cx = mx + 8, cy = (ms.y + 1) * TS + 8;
      px(g, "#9e721c", cx - 2, cy + 2, 5, 2);
      px(g, "#e2b646", cx - 4, cy, 9, 1);
      px(g, "#c9982c", cx, cy, 1, 3);
      px(g, "#e2b646", cx - 4, cy - 1, 1, 2);
      px(g, "#e2b646", cx + 4, cy - 1, 1, 2);
      px(g, "#fff6d6", cx - 4, cy - 3, 1, 2);
      px(g, "#fff6d6", cx, cy - 4, 1, 3);
      px(g, "#fff6d6", cx + 4, cy - 3, 1, 2);
    }
  }

  function dibujarDescanso(g, noche) {
    const ox = SALA_DESCANSO.x * TS, oy = SALA_DESCANSO.y * TS;
    const rw = SALA_DESCANSO.w * TS, rh = SALA_DESCANSO.h * TS;

    // Suelo de tarima cálida oscura
    dibujarTarimaDescanso(g, ox, oy, rw, rh);
    px(g, "#614127", ox, oy, rw, 1);
    px(g, "#614127", ox, oy + rh - 1, rw, 1);
    px(g, "#614127", ox, oy, 1, rh);
    px(g, "#614127", ox + rw - 1, oy, 1, rh);

    // Alfombra acogedora bajo el sofá, la mesita y el puf de Bit
    const ax = DESCANSO_ALFOMBRA.x * TS, ay = DESCANSO_ALFOMBRA.y * TS;
    const aw = DESCANSO_ALFOMBRA.w * TS, ah = DESCANSO_ALFOMBRA.h * TS;
    px(g, "#8a4a42", ax + 1, ay, aw - 2, ah);
    px(g, "#b56b5e", ax + 2, ay + 1, aw - 4, ah - 2);
    px(g, "#eddcc4", ax + 4, ay + 3, aw - 8, ah - 6);
    px(g, "#44736f", ax + 5, ay + 4, aw - 10, ah - 8);
    px(g, "#b56b5e", ax + 7, ay + 6, aw - 14, ah - 12);
    for (let gy = ay + 8; gy < ay + ah - 8; gy += 6) {
      for (let gx = ax + 9; gx < ax + aw - 9; gx += 6) px(g, "#a65e52", gx, gy, 2, 2);
    }
    for (let fy = ay + 1; fy < ay + ah - 1; fy += 2) {
      px(g, "#eddcc4", ax, fy, 1, 1);
      px(g, "#eddcc4", ax + aw - 1, fy, 1, 1);
    }

    // Zócalo arquitectónico ligero bajo la pecera
    px(g, "#4a3322", PECERA_POS.tx * TS - 2, PECERA_POS.ty * TS + 11, PECERA_POS.w * TS + 4, 6);
    px(g, "#6e4d32", PECERA_POS.tx * TS - 1, PECERA_POS.ty * TS + 12, PECERA_POS.w * TS + 2, 4);
  }

  function dibujarRecepcion(ctx, noche) {
    const s = SALA_RECEPCION;
    const ox = s.x * TS, oy = s.y * TS, rw = s.w * TS, rh = s.h * TS;
    // Suelo de terrazo cálido marfil y arena
    for (let ry = 0; ry < s.h; ry++) {
      for (let rx = 0; rx < s.w; rx++) {
        const x = ox + rx * TS, y = oy + ry * TS;
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            px(ctx, ((i + j) & 1) ? "#e4d4b2" : "#d8c69f", x + i * 8, y + j * 8, 8, 8);
          }
        }
        px(ctx, "#bda982", x, y + 15, TS, 1);
        px(ctx, "#bda982", x + 15, y, 1, TS);
      }
    }
    px(ctx, "#a89268", ox, oy, rw, 1);
    px(ctx, "#a89268", ox, oy + rh - 1, rw, 1);
    px(ctx, "#a89268", ox, oy, 1, rh);
    px(ctx, "#a89268", ox + rw - 1, oy, 1, rh);

    // Alfombra de bienvenida granate y oro alineada en el eje de la puerta inferior y el mostrador
    {
      const alfX = PUERTA_CALLE.x0 * TS + 2;
      const alfY = (MOSTRADOR_RECEP.y + 1) * TS + 2;
      const alfH = (ENTRADA.y - MOSTRADOR_RECEP.y) * TS;
      px(ctx, "#7c2838", alfX, alfY, 2 * TS - 4, alfH);
      px(ctx, "#9c3648", alfX + 2, alfY + 2, 2 * TS - 8, alfH - 4);
      px(ctx, "#e2b646", alfX + 1, alfY + 1, 1, alfH - 2);
      px(ctx, "#e2b646", alfX + 2 * TS - 6, alfY + 1, 1, alfH - 2);
    }

    // Base de carga en la pared lateral derecha de recepción para el robot de limpieza (bajo el buzón, simétrica con el banco)
    {
      const dx = ROBOT_DOCK.x * TS + 2, dy = ROBOT_DOCK.y * TS + 9;
      px(ctx, "#3b4252", dx, dy, 12, 5);
      px(ctx, "#667385", dx + 1, dy + 1, 10, 3);
      px(ctx, "#3ee07a", dx + 5, dy + 1, 2, 1);
      px(ctx, "#c9b58c", dx + 2, dy - 2, 8, 2);
    }
  }

  function fondo(noche) {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    // Base interior pulida + cada zona con su suelo y arquitectura propia
    dibujarSueloPulido(g);
    for (let i = 0; i < SALAS.length; i++) SALAS[i].dibujar(g, noche);
    // Perímetro de cristal de suelo a techo, horizonte exterior y puerta de la calle
    dibujarCristalPerimetro(g, noche);
    return cv;
  }

  // ---------------- Muebles (sprites) ----------------
  function lienzo(w, h, f) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d")); return cv; }
  const MONITOR_RECTS = {
    2: [{ x: 9, y: 2, w: 13, h: 8 }, { x: 26, y: 2, w: 13, h: 8 }],
    3: [{ x: 4, y: 2, w: 11, h: 8 }, { x: 19, y: 1, w: 11, h: 8 }, { x: 34, y: 2, w: 11, h: 8 }]
  };
  function hacerMesaPuesto(estilo, monitores) {
    const blanco = estilo === "blanco";
    return lienzo(48, 24, (g) => {
      // Patas metálicas estilizadas y barra de refuerzo
      px(g, blanco ? "#5c6878" : "#181d26", 2, 18, 3, 6);
      px(g, blanco ? "#8f9dad" : "#303847", 3, 18, 1, 6);
      px(g, blanco ? "#5c6878" : "#181d26", 43, 18, 3, 6);
      px(g, blanco ? "#8f9dad" : "#303847", 44, 18, 1, 6);
      px(g, blanco ? "#a8b4c4" : "#252c38", 5, 19, 38, 2);
      // Tablero futurista de 3 casillas (48px)
      px(g, blanco ? "#ffffff" : "#525c70", 0, 9, 48, 1);
      px(g, blanco ? "#e8eef5" : "#3a4252", 0, 10, 48, 7);
      px(g, blanco ? "#cfd9e6" : "#2a303d", 0, 17, 48, 2);
      // Ribete frontal luminoso sutil
      px(g, blanco ? "#7ad8f5" : "#5fa8e8", 3, 17, 42, 1);
      // Soportes de monitor
      const rects = MONITOR_RECTS[monitores];
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        const cx = r.x + ((r.w / 2) | 0);
        px(g, "#394252", cx - 1, r.y + r.h + 1, 3, 2);
        px(g, "#59657a", cx - 3, r.y + r.h + 2, 7, 1);
        // Carcasa del monitor + pantalla apagada base
        px(g, "#1a1f29", r.x - 1, r.y - 1, r.w + 2, r.h + 2);
        px(g, "#2a3444", r.x, r.y, r.w, r.h);
        px(g, "#344459", r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        px(g, "#526982", r.x + 1, r.y + 1, 2, 1);
      }
      // Teclado centrado (encima del asiento x0 + 1) y ratón
      px(g, blanco ? "#cfd8e3" : "#1f242e", 18, 13, 12, 3);
      for (let k = 19; k < 29; k += 2) px(g, blanco ? "#9aa7b8" : "#4b5568", k, 14, 1, 1);
      px(g, blanco ? "#bcc8d6" : "#202633", 32, 13, 4, 3);
      px(g, blanco ? "#7c8b9e" : "#67748c", 33, 13, 2, 2);
      // Libreta a la izquierda y taza de café a la derecha
      px(g, "#f2f5f9", 3, 12, 5, 4);
      px(g, "#5b86c4", 3, 12, 1, 4);
      px(g, "#c9d2de", 5, 13, 2, 1);
      px(g, "#f4f6f9", 41, 12, 3, 3);
      px(g, "#f4f6f9", 44, 13, 1, 1);
      px(g, "#6b3e22", 41, 12, 3, 1);
    });
  }
  const SPR = {
    mesaBlanca2: hacerMesaPuesto("blanco", 2),
    mesaBlanca3: hacerMesaPuesto("blanco", 3),
    mesaGrafito2: hacerMesaPuesto("grafito", 2),
    mesaGrafito3: hacerMesaPuesto("grafito", 3),
    mesa: lienzo(32, 20, (g) => {
      px(g, "#c9915f", 0, 6, 32, 1); px(g, "#b07a4c", 0, 7, 32, 8); px(g, "#8a5a34", 0, 14, 32, 1);
      px(g, "#7c4f2e", 0, 15, 32, 5); px(g, "#5e3a20", 1, 15, 2, 5); px(g, "#5e3a20", 29, 15, 2, 5);
      px(g, "#3a3a46", 14, 8, 4, 3); px(g, "#2a1f24", 8, 0, 16, 10); px(g, "#3d3d4a", 9, 1, 14, 8); px(g, "#43566a", 10, 2, 12, 6);
      px(g, "#d8dbe2", 10, 11, 12, 2); for (let k = 11; k < 22; k += 2) px(g, "#b8bcc6", k, 11);
      px(g, "#f2f2f2", 26, 9, 3, 3); px(g, "#f2f2f2", 29, 10); px(g, "#6b3e22", 26, 9, 3, 1);
      px(g, "#f4f4f4", 2, 8, 5, 4); px(g, "#c9ccd4", 3, 9, 3, 1); px(g, "#c9ccd4", 3, 11, 2, 1);
    }),
    impresora: lienzo(32, 22, (g) => {
      // Impresora / fotocopiadora moderna de oficina
      px(g, "#2a3140", 2, 19, 3, 3); px(g, "#2a3140", 27, 19, 3, 3);
      px(g, "#cfd8e3", 1, 6, 30, 14);
      px(g, "#eef3f8", 2, 5, 28, 4);
      px(g, "#ffffff", 3, 5, 26, 1);
      // Tapa del escáner y panel táctil
      px(g, "#3a4559", 4, 3, 18, 3);
      px(g, "#54647d", 5, 4, 16, 1);
      px(g, "#202736", 23, 5, 6, 3);
      px(g, "#38bdf8", 24, 6, 3, 1);
      px(g, "#3ee07a", 28, 6, 1, 1);
      // Bandejas de papel y hoja saliendo
      px(g, "#8a99ad", 3, 10, 26, 1);
      px(g, "#3b4659", 5, 11, 16, 2);
      px(g, "#ffffff", 7, 11, 10, 2);
      px(g, "#9aa8ba", 3, 14, 26, 5);
      px(g, "#dfe6ef", 4, 15, 24, 3);
      px(g, "#6d7b8f", 13, 16, 6, 1);
    }),
    peceraMueble: lienzo(32, 26, (g) => {
      // Mueble base de madera oscura y acero
      px(g, "#1d2430", 1, 14, 30, 12);
      px(g, "#344154", 2, 15, 28, 10);
      px(g, "#4a5b73", 2, 15, 28, 1);
      px(g, "#232c3b", 15, 16, 2, 9);
      px(g, "#8fa4bd", 13, 19, 1, 3); px(g, "#8fa4bd", 18, 19, 1, 3);
      // Urna de cristal iluminada con barra LED superior
      px(g, "#1d2430", 1, 1, 30, 14);
      px(g, "#d8f6ff", 3, 2, 26, 1);
      px(g, "#0e4d66", 2, 3, 28, 11);
      px(g, "#156d8c", 3, 3, 26, 9);
      px(g, "#248ead", 3, 3, 26, 3);
      // Arena, piedrecitas y algas de fondo
      px(g, "#d4bd8a", 2, 12, 28, 2);
      px(g, "#b89f6d", 5, 12, 4, 1); px(g, "#b89f6d", 20, 13, 5, 1);
      px(g, "#2b8a58", 5, 7, 2, 5); px(g, "#44b874", 6, 8, 1, 4);
      px(g, "#2b8a58", 24, 6, 2, 6); px(g, "#44b874", 25, 7, 1, 5);
      px(g, "#6a7b8c", 13, 10, 5, 2); px(g, "#8a9cb0", 14, 10, 3, 1);
      // Reflejo diagonal del cristal
      px(g, "rgba(255,255,255,0.22)", 4, 4, 2, 7);
      px(g, "rgba(255,255,255,0.14)", 7, 4, 1, 6);
    }),
    mostradorRecep: lienzo(32, 22, (g) => {
      // Mostrador curvo futurista compacto de 2 casillas (32px), centrado con la entrada
      px(g, "#1d2533", 2, 20, 28, 2);
      px(g, "#263142", 1, 19, 30, 2);
      px(g, "#5ce6ff", 4, 19, 24, 1);
      px(g, "#232c3b", 0, 8, 32, 9);
      px(g, "#232c3b", 1, 17, 30, 2);
      px(g, "#dce5f0", 1, 9, 30, 8);
      px(g, "#eef4fa", 2, 9, 28, 6);
      px(g, "#c5d3e3", 1, 15, 30, 3);
      px(g, "#344257", 5, 11, 22, 5);
      px(g, "#445670", 6, 12, 20, 3);
      px(g, "#7ee0ff", 6, 11, 20, 1);
      // Encimera curva clara (hueco x=2..13 para la radio)
      px(g, "#c7d4e3", 1, 4, 30, 5);
      px(g, "#f7fafd", 2, 4, 28, 4);
      px(g, "#ffffff", 3, 4, 26, 1);
      px(g, "#a6b7cc", 0, 8, 32, 1);
      // Timbre dorado centrado y pantalla compacta de recepción a la derecha
      px(g, "#232c3b", 14, 6, 4, 2); px(g, "#f2c230", 15, 5, 2, 2); px(g, "#fff6c4", 15, 5, 1, 1);
      px(g, "#18202c", 19, 0, 11, 7); px(g, "#223d59", 20, 1, 9, 5);
      px(g, "#6ee7ff", 21, 2, 4, 1); px(g, "#b8f0ff", 21, 4, 6, 1);
      px(g, "#3ee07a", 26, 2, 2, 1);
      px(g, "#4a5970", 23, 7, 3, 1);
    }),
    vitrinaRecep: lienzo(16, 28, (g) => {
      // Expositor/vitrina iluminada con 4 figuras originales (gatito, mini cohete, dragoncito y d20)
      px(g, "#232c3b", 1, 18, 14, 10);
      px(g, "#46556b", 2, 19, 12, 8);
      px(g, "#647791", 2, 19, 12, 1);
      px(g, "#7ee0ff", 4, 21, 8, 1);
      // Urna de cristal transparente con marco de aluminio y foco superior
      px(g, "#232c3b", 1, 1, 14, 18);
      px(g, "#596a82", 2, 2, 12, 16);
      px(g, "#d8f2fc", 3, 3, 10, 14);
      px(g, "#eaf8ff", 3, 3, 10, 2); // foco superior
      px(g, "#647791", 3, 10, 10, 1); // balda intermedia de cristal
      // Balda superior: gatito pixel (izq) y mini cohete (der)
      px(g, "#24212a", 4, 6, 3, 4); px(g, "#d8e85a", 5, 7, 1, 1); // gatito negro
      px(g, "#eef4fa", 9, 5, 3, 4); px(g, "#e04a4a", 10, 4, 1, 1); px(g, "#38bdf8", 10, 6, 1, 1); px(g, "#ff9f26", 9, 9, 3, 1); // mini cohete
      // Balda inferior: dragoncito verde (izq) y dado d20 rosa-dorado (der)
      px(g, "#2f8a46", 4, 13, 3, 4); px(g, "#6fd88b", 5, 12, 2, 2); px(g, "#ffe156", 5, 13, 1, 1); // dragoncito
      px(g, "#e84a8a", 9, 13, 3, 4); px(g, "#ff99c2", 10, 13, 1, 2); px(g, "#fff6c4", 10, 14, 1, 1); // d20
      // Reflejo diagonal del cristal
      px(g, "rgba(255,255,255,0.45)", 3, 4, 2, 5);
      px(g, "rgba(255,255,255,0.30)", 11, 11, 1, 5);
    }),
    mapaLuminoso: lienzo(32, 24, (g) => {
      // Mapa luminoso futurista de la gran sala dimensionada (48 x ROWS) sobre pedestal metálico
      px(g, "#232c3b", 6, 19, 20, 5);
      px(g, "#4c5c73", 7, 20, 18, 3);
      px(g, "#7c8fa8", 8, 20, 16, 1);
      px(g, "#344154", 14, 15, 4, 5);
      // Pantalla panorámica inclinada con el plano de las 6 zonas
      px(g, "#18202c", 1, 1, 30, 16);
      px(g, "#112238", 2, 2, 28, 14);
      px(g, "#38bdf8", 2, 2, 28, 1);
      px(g, "#38bdf8", 2, 15, 28, 1);
      // Esquema luminoso de las 6 zonas apiladas sin huecos
      px(g, "#5fa8e8", 3, 4, 15, 5); // Puestos (arriba izq)
      px(g, "#3ee07a", 20, 4, 8, 2); // Servidores (arriba der)
      px(g, "#d97a4a", 20, 7, 8, 2); // Comedor (centro der)
      px(g, "#e6b84c", 3, 11, 5, 3); // Recepción (abajo izq)
      px(g, "#52b89a", 10, 11, 8, 3); // Descanso (abajo centro)
      px(g, "#94d4ed", 20, 11, 8, 3); // Baños (abajo der, mismo ancho)
      // Pasillos luminosos compactos
      px(g, "#284c73", 19, 4, 1, 10);
      px(g, "#284c73", 3, 10, 25, 1);
    }),
    buzon: lienzo(16, 22, (g) => {
      // Buzón de correo clásico de entrada sobre poste
      px(g, "#3b4252", 6, 12, 4, 10); px(g, "#606c82", 7, 12, 1, 10);
      px(g, "#2a1f24", 4, 20, 8, 2);
      px(g, "#2a1f24", 2, 2, 12, 11);
      px(g, "#c83e3b", 3, 3, 10, 9);
      px(g, "#e65c55", 4, 3, 8, 2);
      px(g, "#2a1f24", 4, 6, 8, 2);
      px(g, "#f2c230", 5, 9, 6, 2);
      // Banderín lateral
      px(g, "#f2c230", 13, 4, 2, 3);
    }),
    bancoEspera: lienzo(32, 16, (g) => {
      // Banco tapizado moderno de espera
      px(g, "#242a36", 2, 12, 2, 4); px(g, "#242a36", 28, 12, 2, 4);
      px(g, "#6b482e", 1, 10, 30, 3); px(g, "#8c613e", 2, 10, 28, 1);
      px(g, "#2b4d63", 1, 4, 30, 6);
      px(g, "#3d6a87", 2, 5, 28, 4);
      px(g, "#5489ab", 3, 5, 26, 1);
      px(g, "#223e52", 11, 5, 1, 5); px(g, "#223e52", 21, 5, 1, 5);
    }),
    bancoEsperaVert: lienzo(16, 32, (g) => {
      // Banco tapizado vertical pegado a la pared lateral izquierda de Recepción (mira hacia la derecha)
      px(g, "#242a36", 2, 2, 12, 28);
      px(g, "#6b482e", 2, 2, 4, 28); // respaldo de madera pegado a la pared izquierda
      px(g, "#8c613e", 3, 3, 2, 26);
      px(g, "#2b4d63", 5, 3, 8, 26); // cojín acolchado
      px(g, "#3d6a87", 6, 4, 6, 24);
      px(g, "#5489ab", 6, 4, 2, 24);
      px(g, "#223e52", 6, 12, 6, 1);
      px(g, "#223e52", 6, 20, 6, 1);
      px(g, "#6b482e", 2, 1, 12, 2); // reposabrazos superior
      px(g, "#6b482e", 2, 29, 12, 2); // reposabrazos inferior
      px(g, "#242a36", 4, 30, 3, 2); px(g, "#242a36", 10, 30, 3, 2);
    }),
    pilarReloj: lienzo(32, 28, (g) => {
      // Panel arquitectónico central de Recepción (2 casillas) con reloj grande centrado (7 toques -> discoteca)
      px(g, "#5c697a", 3, 1, 26, 26);
      px(g, "#cfd8e3", 4, 2, 24, 24);
      px(g, "#e8eff7", 5, 2, 6, 24);
      px(g, "#7ee0ff", 5, 3, 22, 1);
      px(g, "#8f9eb0", 3, 24, 26, 3);
      // Caja de péndulo inferior centrada en x=16
      px(g, "#2a3140", 13, 19, 6, 6);
      px(g, "#1c222e", 14, 19, 4, 5);
      // Marco circular grande del reloj centrado en (16, 14) -> mundo RELOJ_POS
      px(g, "#232a38", 11, 8, 10, 12);
      px(g, "#232a38", 10, 9, 12, 10);
      px(g, "#d9a734", 11, 9, 10, 10);
      px(g, "#f8fafc", 12, 9, 8, 10);
      px(g, "#ffffff", 11, 10, 10, 8);
      // Marcas de las 12, 3, 6, 9
      px(g, "#232a38", 15, 9, 2, 1); px(g, "#232a38", 15, 18, 2, 1);
      px(g, "#232a38", 11, 13, 1, 2); px(g, "#232a38", 20, 13, 1, 2);
      // Manecillas fijas (el segundero y el péndulo se animan en vivo)
      px(g, "#232a38", 15, 10, 1, 4);
      px(g, "#232a38", 16, 14, 3, 1);
      px(g, "#d63344", 15, 13, 2, 2);
    }),
    impresora3d: lienzo(16, 22, (g) => {
      // Impresora 3D futurista de cabina abierta sobre mesa compacta
      px(g, "#232a38", 2, 17, 2, 5); px(g, "#232a38", 12, 17, 2, 5);
      px(g, "#4c5a70", 1, 14, 14, 4); px(g, "#7687a1", 2, 14, 12, 1);
      // Cubo estructural con cámara transparente
      px(g, "#1d2430", 2, 2, 12, 12);
      px(g, "#344154", 3, 3, 10, 10);
      px(g, "#18293b", 4, 4, 8, 8);
      // Cama caliente y pieza en impresión
      px(g, "#596a82", 4, 11, 8, 1);
      px(g, "#ff7a3d", 6, 9, 4, 2); px(g, "#ffb36b", 7, 8, 2, 1);
      // Bobina de filamento cian arriba y pantalla frontal
      px(g, "#232a38", 5, 0, 6, 2); px(g, "#38bdf8", 6, 0, 4, 2);
      px(g, "#18202c", 4, 15, 5, 2); px(g, "#5ce6ff", 5, 15, 3, 1);
    }),
    estanteBajo: lienzo(32, 16, (g) => {
      // Estante bajo moderno blanco-grafito con archivadores, cajas y mini planta
      px(g, "#232a38", 1, 4, 30, 12);
      px(g, "#dce5f0", 2, 5, 28, 10);
      px(g, "#f4f8fc", 2, 5, 28, 2);
      px(g, "#2e384a", 3, 8, 26, 6);
      px(g, "#a6b5c7", 15, 8, 2, 6);
      // Archivadores y cajas de colores
      px(g, "#38bdf8", 4, 9, 2, 5); px(g, "#f2c230", 7, 9, 2, 5); px(g, "#e05a62", 10, 10, 4, 4);
      px(g, "#6fd88b", 18, 10, 5, 4); px(g, "#b67dff", 24, 9, 2, 5); px(g, "#eef4fa", 27, 9, 2, 5);
      // Mini maceta y cuaderno encima
      px(g, "#c97448", 5, 3, 4, 2); px(g, "#3f8f4a", 5, 1, 4, 2); px(g, "#6fd88b", 6, 0, 2, 2);
      px(g, "#5b86c4", 20, 4, 6, 2); px(g, "#ffffff", 21, 4, 4, 1);
    }),
    papelera: lienzo(16, 14, (g) => {
      // Papelera moderna metálica de oficina
      px(g, "#232a38", 4, 3, 8, 11);
      px(g, "#4c5a70", 5, 4, 6, 9);
      px(g, "#6d7f99", 5, 4, 2, 9);
      px(g, "#8fa2b8", 4, 3, 8, 2);
      px(g, "#232a38", 5, 3, 6, 1);
      px(g, "#38bdf8", 6, 7, 4, 1);
    }),
    lamparaPuesto: lienzo(16, 26, (g) => {
      // Lámpara de pie futurista estilizada de aluminio y halo LED
      px(g, "#232a38", 5, 23, 6, 3);
      px(g, "#7687a1", 6, 24, 4, 1);
      px(g, "#384457", 7, 7, 2, 17);
      px(g, "#94a6bd", 7, 7, 1, 16);
      // Cabezal LED curvo
      px(g, "#232a38", 3, 2, 10, 5);
      px(g, "#dce8f5", 4, 3, 8, 3);
      px(g, "#9be8ff", 4, 5, 8, 1);
      px(g, "#ffffff", 5, 3, 6, 1);
    }),
    plantaAlta: lienzo(16, 26, (g) => {
      // Planta frondosa en maceta alta moderna
      px(g, "#24592f", 3, 1, 10, 11);
      px(g, "#3a8748", 2, 3, 12, 8);
      px(g, "#57b362", 4, 0, 5, 4);
      px(g, "#57b362", 9, 4, 4, 4);
      px(g, "#7ed984", 5, 1, 3, 2);
      px(g, "#7ed984", 3, 6, 3, 2);
      px(g, "#24592f", 7, 11, 2, 3);
      // Maceta alta cerámica grafito-marfil
      px(g, "#232a38", 3, 14, 10, 12);
      px(g, "#e6edf5", 4, 15, 8, 10);
      px(g, "#ffffff", 5, 15, 2, 10);
      px(g, "#94a6bd", 4, 15, 8, 2);
      px(g, "#596a82", 4, 24, 8, 1);
    }),
    ventiladorSrv: lienzo(16, 22, (g) => {
      // Ventilador industrial de refrigeración para la sala de servidores
      px(g, "#161c26", 2, 19, 12, 3);
      px(g, "#384457", 3, 20, 10, 1);
      px(g, "#161c26", 1, 2, 14, 17);
      px(g, "#2e394a", 2, 3, 12, 15);
      px(g, "#4c5c73", 2, 3, 12, 1);
      // Cavidad circular de las aspas (se animan en vivo en dibujar)
      px(g, "#0e141f", 3, 5, 10, 11);
      px(g, "#192638", 4, 6, 8, 9);
      // Piloto azul de refrigeración
      px(g, "#38bdf8", 11, 4, 2, 1);
    }),
    carroHerramientas: lienzo(16, 18, (g) => {
      // Carro metálico rojo de herramientas con ruedas y asa
      px(g, "#232a38", 3, 15, 3, 3); px(g, "#232a38", 10, 15, 3, 3); // ruedas
      px(g, "#7687a1", 4, 16, 1, 1); px(g, "#7687a1", 11, 16, 1, 1);
      px(g, "#232a38", 1, 4, 13, 12);
      px(g, "#c4333b", 2, 5, 11, 10);
      px(g, "#e05a62", 2, 5, 11, 1);
      // 3 cajones con tiradores de acero
      for (const dy of [7, 10, 13]) {
        px(g, "#8c1f26", 3, dy, 9, 2);
        px(g, "#cfd8e3", 5, dy, 5, 1);
      }
      // Asa lateral y herramientas encima
      px(g, "#94a6bd", 14, 4, 2, 1); px(g, "#94a6bd", 15, 4, 1, 4);
      px(g, "#cfd8e3", 3, 2, 4, 2); px(g, "#f2c230", 8, 3, 4, 1); px(g, "#38bdf8", 10, 2, 2, 2);
    }),
    planta: lienzo(16, 20, (g) => {
      px(g, "#2c6b37", 3, 2, 10, 9); px(g, "#3f8f4a", 2, 3, 12, 7); px(g, "#57a85e", 4, 1, 4, 3); px(g, "#57a85e", 9, 4, 4, 3); px(g, "#57a85e", 3, 7, 3, 2); px(g, "#2c6b37", 7, 10, 2, 2);
      px(g, "#c97448", 3, 12, 10, 2); px(g, "#b4623a", 4, 14, 8, 6); px(g, "#8f4a2a", 4, 19, 8, 1);
    }),
    estanteria: lienzo(16, 24, (g) => {
      px(g, "#5e3a20", 1, 0, 14, 24); px(g, "#7a5232", 2, 1, 12, 22);
      const libros = ["#c2410c", "#24439a", "#2f8a46", "#e2b007", "#7c3aed", "#d6337a"];
      for (let s = 0; s < 3; s++) { const y = 2 + s * 7; px(g, "#5e3a20", 2, y + 5, 12, 2); for (let k = 0; k < 5; k++) px(g, libros[(k + s * 2) % 6], 3 + k * 2, y + (k % 2), 2, 5 - (k % 2)); }
    }),
    caja: lienzo(16, 18, (g) => {
      px(g, "#4b5160", 1, 2, 14, 16); px(g, "#6b7280", 2, 3, 12, 14); px(g, "#8a92a0", 2, 3, 12, 1);
      px(g, "#4b5160", 3, 5, 10, 10); px(g, "#9aa3b2", 7, 8, 3, 3); px(g, "#2a1f24", 8, 9); px(g, "#d7b23a", 12, 9, 1, 2);
    }),
    caballete: lienzo(16, 22, (g) => {
      px(g, "#8a5a34", 3, 8, 1, 14); px(g, "#8a5a34", 12, 8, 1, 14); px(g, "#8a5a34", 7, 4, 2, 18);
      px(g, "#fbfbfb", 2, 2, 12, 10); px(g, "#d6337a", 4, 4, 4, 3); px(g, "#5b86c4", 8, 6, 4, 3); px(g, "#e2b007", 5, 8, 3, 2); px(g, "#8a5a34", 1, 12, 14, 1);
    }),
    rack: lienzo(16, 26, (g) => {
      px(g, "#1b1e27", 1, 0, 14, 26); px(g, "#262a36", 2, 1, 12, 24);
      for (let k = 0; k < 6; k++) { px(g, "#3a4050", 3, 2 + k * 4, 10, 3); px(g, "#4a5266", 3, 2 + k * 4, 10, 1); }
    }),
    herramientas: lienzo(16, 12, (g) => {
      px(g, "#2a1f24", 1, 3, 14, 9); px(g, "#c0392b", 2, 4, 12, 7); px(g, "#e05a4a", 2, 4, 12, 1); px(g, "#2a1f24", 5, 1, 6, 1); px(g, "#2a1f24", 5, 1, 1, 3); px(g, "#2a1f24", 10, 1, 1, 3); px(g, "#9aa3b2", 7, 6, 2, 2);
    }),
    mostrador: lienzo(48, 20, (g) => {
      px(g, "#dfe5ec", 0, 4, 48, 4); px(g, "#c5ccd6", 0, 7, 48, 1); px(g, "#8e98a6", 0, 8, 48, 12); px(g, "#7a8492", 0, 19, 48, 1);
      for (let k = 6; k < 48; k += 12) px(g, "#7a8492", k, 10, 1, 8);
      px(g, "#2a1f24", 30, 0, 14, 8); px(g, "#3d3d4a", 31, 1, 12, 6);
      px(g, "#f2c230", 6, 1, 6, 3); px(g, "#2a1f24", 8, 4, 2, 1);
    }),
    cocina: lienzo(48, 22, (g) => {
      px(g, "#f1f5f8", 0, 6, 48, 5); px(g, "#d5dee6", 0, 10, 48, 1); px(g, "#9fb3c4", 0, 11, 48, 11); px(g, "#869cae", 0, 21, 48, 1);
      for (let k = 0; k < 48; k += 16) { px(g, "#869cae", k, 11, 1, 10); px(g, "#e9eef2", k + 7, 14, 3, 1); }
      px(g, "#2f2f37", 4, 0, 11, 11); px(g, "#45454f", 5, 1, 9, 4); px(g, "#1b1b22", 7, 6, 5, 3); px(g, "#f2f2f2", 8, 8, 3, 2);
      px(g, "#c7d2dc", 22, 7, 10, 3); px(g, "#9fb3c4", 26, 4, 1, 3);
      px(g, "#d6337a", 38, 6, 3, 3); px(g, "#5b86c4", 42, 6, 3, 3);
    }),
    fuente: lienzo(16, 24, (g) => {
      px(g, "#9ed6f2", 4, 0, 8, 9); px(g, "#c9ebfa", 5, 1, 2, 6); px(g, "#7fbfe0", 4, 8, 8, 1);
      px(g, "#e9edf1", 3, 9, 10, 15); px(g, "#c9d0d8", 3, 23, 10, 1); px(g, "#4a90c8", 6, 13, 2, 2); px(g, "#d14b4b", 9, 13, 2, 2);
    }),
    pizarra: lienzo(16, 24, (g) => {
      // Pizarra de ideas compacta de 1 casilla (encaja dentro de la celda de 5 casillas de Inés)
      px(g, "#8b939d", 2, 14, 2, 10); px(g, "#8b939d", 12, 14, 2, 10);
      px(g, "#a0a8b2", 1, 0, 14, 15); px(g, "#fbfbfb", 2, 1, 12, 13);
      px(g, "#5b86c4", 3, 3, 5, 1); px(g, "#d6337a", 9, 4, 4, 1);
      px(g, "#2f8a46", 3, 6, 4, 1);
      px(g, "#f7d84a", 9, 7, 4, 3); px(g, "#f39ab9", 3, 9, 4, 3);
      px(g, "#a0a8b2", 2, 14, 12, 1);
    }),
    puf: lienzo(16, 12, (g) => {
      px(g, "#a83a52", 2, 3, 12, 9); px(g, "#d9546e", 1, 4, 14, 6); px(g, "#d9546e", 3, 2, 10, 2); px(g, "#ef7a90", 4, 3, 5, 2);
    }),
    vending: lienzo(16, 26, (g) => {
      px(g, "#2a1f24", 1, 0, 14, 26);
      px(g, "#c4333b", 2, 1, 12, 23);
      px(g, "#e05a62", 2, 1, 12, 1);
      px(g, "#912128", 2, 23, 12, 1);
      px(g, "#2a1f24", 2, 2, 10, 16);
      px(g, "#233044", 3, 3, 8, 14);
      px(g, "#344864", 3, 3, 2, 13);
      // 3 filas de productos de colores en el cristal
      px(g, "#768499", 3, 7, 8, 1); px(g, "#768499", 3, 11, 8, 1); px(g, "#768499", 3, 15, 8, 1);
      px(g, "#f2c230", 3, 4, 2, 3); px(g, "#3ee07a", 6, 4, 2, 3); px(g, "#5b86c4", 9, 4, 2, 3);
      px(g, "#d6337a", 3, 8, 2, 3); px(g, "#ff8a3d", 6, 8, 2, 3); px(g, "#9ed6f2", 9, 8, 2, 3);
      px(g, "#e05a4a", 3, 12, 2, 3); px(g, "#a3c26a", 6, 12, 2, 3); px(g, "#f7d84a", 9, 12, 2, 3);
      // panel lateral: luz, ranura y botones
      px(g, "#2a1f24", 12, 3, 2, 11);
      px(g, "#1d5a33", 12, 4, 1, 1);
      px(g, "#f2c230", 12, 6, 1, 2);
      px(g, "#c8d0dc", 12, 9, 1, 1); px(g, "#c8d0dc", 12, 11, 1, 1);
      // bandeja de entrega
      px(g, "#2a1f24", 3, 19, 9, 4);
      px(g, "#3c4354", 4, 20, 7, 2);
      // patas
      px(g, "#2a1f24", 2, 24, 2, 2); px(g, "#2a1f24", 12, 24, 2, 2);
    }),
    moodboard: lienzo(16, 22, (g) => {
      // Caballete con tablero de muestras de color (moodboard) de Vera
      px(g, "#8a5a34", 3, 10, 1, 12); px(g, "#8a5a34", 12, 10, 1, 12); px(g, "#8a5a34", 7, 4, 2, 18);
      px(g, "#2a1f24", 1, 1, 14, 12);
      px(g, "#f7f3eb", 2, 2, 12, 10);
      // Muestras de color (paleta de marca)
      px(g, "#e86aa8", 3, 3, 3, 3); px(g, "#5cb8b2", 7, 3, 3, 3); px(g, "#f2c230", 11, 3, 2, 3);
      px(g, "#2b2b33", 3, 7, 3, 3); px(g, "#ff7a59", 7, 7, 3, 3); px(g, "#8c74c4", 11, 7, 2, 3);
      // Chinchetas blancas
      px(g, "#ffffff", 4, 3, 1, 1); px(g, "#ffffff", 8, 3, 1, 1); px(g, "#ffffff", 4, 7, 1, 1); px(g, "#ffffff", 8, 7, 1, 1);
      px(g, "#8a5a34", 1, 13, 14, 1);
    }),
    vendingBebidas: lienzo(16, 28, (g) => {
      // Máquina azul de bebidas con botellas y latas visibles (luz fría)
      px(g, "#2a1f24", 1, 0, 14, 28);
      px(g, "#2a5c9e", 2, 1, 12, 25);
      px(g, "#4c86cc", 2, 1, 12, 1);
      px(g, "#1c3e6e", 2, 25, 12, 1);
      // Cristal iluminado en frío
      px(g, "#2a1f24", 2, 2, 10, 18);
      px(g, "#1d354f", 3, 3, 8, 16);
      px(g, "#2d5378", 3, 3, 2, 15);
      px(g, "#7aa8cc", 3, 8, 8, 1); px(g, "#7aa8cc", 3, 13, 8, 1); px(g, "#7aa8cc", 3, 18, 8, 1);
      // Fila 1: botellas con cuello
      px(g, "#7ee0ff", 4, 4, 1, 4); px(g, "#38bdf8", 3, 5, 2, 3);
      px(g, "#a8f7c4", 7, 4, 1, 4); px(g, "#3ee07a", 6, 5, 2, 3);
      px(g, "#ffd48a", 10, 4, 1, 4); px(g, "#f2a007", 9, 5, 2, 3);
      // Fila 2: botellas y latas
      px(g, "#ff9aa8", 4, 9, 1, 4); px(g, "#e05a62", 3, 10, 2, 3);
      px(g, "#e2f4ff", 6, 10, 2, 3); px(g, "#38bdf8", 6, 11, 2, 1);
      px(g, "#c89eff", 9, 10, 2, 3); px(g, "#ffffff", 9, 10, 1, 1);
      // Fila 3: latas frías
      px(g, "#3b82f6", 3, 15, 2, 3); px(g, "#3ee07a", 6, 15, 2, 3); px(g, "#e05a4a", 9, 15, 2, 3);
      // Panel lateral frío
      px(g, "#2a1f24", 12, 3, 2, 13);
      px(g, "#38bdf8", 12, 4, 1, 2);
      px(g, "#cfd5df", 12, 8, 1, 1); px(g, "#cfd5df", 12, 10, 1, 1); px(g, "#cfd5df", 12, 12, 1, 1);
      // Bandeja de entrega y patas
      px(g, "#2a1f24", 3, 21, 9, 4);
      px(g, "#304259", 4, 22, 7, 2);
      px(g, "#2a1f24", 2, 26, 2, 2); px(g, "#2a1f24", 12, 26, 2, 2);
    }),
    vendingSnacks: lienzo(16, 28, (g) => {
      // Máquina naranja de snacks con bolsas y chocolatinas en espirales (luz cálida)
      px(g, "#2a1f24", 1, 0, 14, 28);
      px(g, "#d95b26", 2, 1, 12, 25);
      px(g, "#f28549", 2, 1, 12, 1);
      px(g, "#9c3c16", 2, 25, 12, 1);
      // Cristal iluminado en cálido
      px(g, "#2a1f24", 2, 2, 10, 18);
      px(g, "#3b2a24", 3, 3, 8, 16);
      px(g, "#543d32", 3, 3, 2, 15);
      px(g, "#9c8572", 3, 8, 8, 1); px(g, "#9c8572", 3, 13, 8, 1); px(g, "#9c8572", 3, 18, 8, 1);
      // Bolsas y chocolatinas con espirales metálicas
      px(g, "#f2c230", 3, 4, 2, 3); px(g, "#ff8a3d", 6, 4, 2, 3); px(g, "#d6337a", 9, 4, 2, 3);
      px(g, "#a3c26a", 3, 9, 2, 3); px(g, "#f7d84a", 6, 9, 2, 3); px(g, "#5b86c4", 9, 9, 2, 3);
      px(g, "#6b3e22", 3, 14, 2, 3); px(g, "#e05a4a", 6, 14, 2, 3); px(g, "#7c4ba8", 9, 14, 2, 3);
      for (const sy of [7, 12, 17]) {
        px(g, "#cfd5df", 4, sy, 1, 1); px(g, "#cfd5df", 7, sy, 1, 1); px(g, "#cfd5df", 10, sy, 1, 1);
      }
      // Panel lateral cálido
      px(g, "#2a1f24", 12, 3, 2, 13);
      px(g, "#ffe066", 12, 4, 1, 2);
      px(g, "#f2c230", 12, 8, 1, 2);
      px(g, "#cfd5df", 12, 11, 1, 1); px(g, "#cfd5df", 12, 13, 1, 1);
      // Bandeja de entrega y patas
      px(g, "#2a1f24", 3, 21, 9, 4);
      px(g, "#47352d", 4, 22, 7, 2);
      px(g, "#2a1f24", 2, 26, 2, 2); px(g, "#2a1f24", 12, 26, 2, 2);
    }),
    recreativa: lienzo(16, 28, (g) => {
      // Máquina recreativa retro con marquesina, pantalla y mandos
      px(g, "#2a1f24", 1, 0, 14, 28);
      px(g, "#34284f", 2, 1, 12, 26);
      px(g, "#4e3c75", 2, 1, 12, 1);
      // Marquesina luminosa
      px(g, "#2a1f24", 2, 2, 12, 3);
      px(g, "#ffe156", 3, 2, 3, 2); px(g, "#ff5da2", 6, 2, 4, 2); px(g, "#47d1ff", 10, 2, 3, 2);
      // Pantalla CRT (animada en vivo)
      px(g, "#181c28", 2, 6, 12, 9);
      px(g, "#111622", 3, 7, 10, 7);
      // Repisa de mandos: joystick y botones
      px(g, "#2a1f24", 1, 15, 14, 4);
      px(g, "#4a3b6b", 2, 16, 12, 2);
      px(g, "#cfd5df", 4, 15, 1, 2); px(g, "#e03e52", 4, 14, 1, 1);
      px(g, "#ffe156", 9, 16, 1, 1); px(g, "#47d1ff", 11, 16, 1, 1);
      // Puerta de monedas inferior
      px(g, "#241b38", 3, 20, 10, 6);
      px(g, "#181226", 5, 21, 6, 4);
      px(g, "#ff5d5d", 6, 22, 1, 2); px(g, "#ff5d5d", 9, 22, 1, 2);
    }),
    recreativa2: lienzo(16, 28, (g) => {
      // Segunda recreativa distinta: mueble verde bosque y madera con marquesina dorada y 2 botones
      px(g, "#2a1f24", 1, 0, 14, 28);
      px(g, "#245946", 2, 1, 12, 26);
      px(g, "#398067", 2, 1, 12, 1);
      px(g, "#8c5932", 2, 1, 1, 26);
      px(g, "#8c5932", 13, 1, 1, 26);
      // Marquesina cálida dorada-coral
      px(g, "#2a1f24", 2, 2, 12, 3);
      px(g, "#ff7a3d", 3, 2, 4, 2); px(g, "#fff066", 7, 2, 3, 2); px(g, "#5ce67a", 10, 2, 3, 2);
      // Pantalla CRT (animada en vivo con bloques de puzle)
      px(g, "#182420", 2, 6, 12, 9);
      px(g, "#0f1c18", 3, 7, 10, 7);
      // Repisa de mandos de madera con palanca amarilla y botones
      px(g, "#2a1f24", 1, 15, 14, 4);
      px(g, "#734625", 2, 16, 12, 2);
      px(g, "#cfd5df", 4, 15, 1, 2); px(g, "#ffe156", 4, 14, 1, 1);
      px(g, "#ff6b6b", 8, 16, 1, 1); px(g, "#5ce67a", 10, 16, 1, 1); px(g, "#47d1ff", 12, 16, 1, 1);
      // Panel inferior con rejilla de altavoz y ranura de monedas
      px(g, "#1b4234", 3, 20, 10, 6);
      px(g, "#122e24", 5, 21, 6, 4);
      px(g, "#f2c230", 6, 22, 1, 2); px(g, "#f2c230", 9, 22, 1, 2);
    }),
    sillonMasajeFondo: lienzo(18, 26, (g) => {
      // Capa trasera del sillón de masaje (respaldo alto, cabezal, asiento y reposapiés)
      px(g, "#2a1f24", 2, 0, 14, 18);
      px(g, "#2a1f24", 1, 4, 16, 22);
      px(g, "#3b4254", 3, 1, 12, 16);
      px(g, "#4d566b", 4, 2, 10, 14);
      // Cabezal acolchado y costuras de masaje
      px(g, "#5d6882", 5, 2, 8, 4);
      px(g, "#6e7a96", 6, 2, 6, 1);
      px(g, "#343a4a", 4, 6, 10, 1);
      px(g, "#343a4a", 4, 11, 10, 1);
      px(g, "#5a647a", 5, 7, 8, 3);
      px(g, "#5a647a", 5, 12, 8, 3);
      // Asiento y reposapiés frontal
      px(g, "#454e63", 3, 16, 12, 6);
      px(g, "#566078", 4, 17, 10, 3);
      px(g, "#323847", 3, 22, 12, 3);
      px(g, "#2a1f24", 3, 25, 12, 1);
    }),
    sillonMasajeFrente: lienzo(18, 26, (g) => {
      // Capa delantera del sillón de masaje: solo reposabrazos laterales y piloto verde (no tapa la cara)
      // Reposabrazos izquierdo
      px(g, "#2a1f24", 0, 14, 4, 11);
      px(g, "#4d566b", 1, 15, 2, 9);
      px(g, "#65708a", 1, 15, 2, 2);
      // Reposabrazos derecho con mando y piloto verde
      px(g, "#2a1f24", 14, 14, 4, 11);
      px(g, "#4d566b", 15, 15, 2, 9);
      px(g, "#65708a", 15, 15, 2, 2);
      px(g, "#2a1f24", 15, 18, 2, 3);
      px(g, "#3ee07a", 15, 18, 1, 1);
    }),
    sofaFondo: lienzo(48, 22, (g) => {
      // Capa trasera del sofá de 3 plazas (respaldo y cojines de asiento)
      px(g, "#2a1f24", 2, 0, 44, 14);
      px(g, "#2a1f24", 0, 8, 48, 13);
      px(g, "#386e6a", 3, 1, 42, 11);
      // 3 respaldos acolchados
      for (let i = 0; i < 3; i++) {
        const bx = 4 + i * 14;
        px(g, "#4b8c87", bx, 2, 12, 9);
        px(g, "#63a8a2", bx + 1, 2, 10, 2);
        px(g, "#2c5956", bx + 12, 2, 1, 9);
      }
      // 3 cojines de asiento
      for (let i = 0; i < 3; i++) {
        const bx = 4 + i * 14;
        px(g, "#42807b", bx, 12, 12, 6);
        px(g, "#599c96", bx + 1, 12, 10, 2);
        px(g, "#2c5956", bx + 12, 12, 1, 6);
      }
      // Base y patas de madera
      px(g, "#2f5e5a", 2, 18, 44, 2);
      px(g, "#5e3a20", 3, 20, 3, 2); px(g, "#5e3a20", 42, 20, 3, 2);
    }),
    sofaFrente: lienzo(48, 22, (g) => {
      // Capa delantera del sofá: reposabrazos laterales (sin tapar a quien se sienta)
      px(g, "#2a1f24", 0, 9, 5, 11);
      px(g, "#4b8c87", 1, 10, 3, 9);
      px(g, "#63a8a2", 1, 10, 3, 2);
      px(g, "#2a1f24", 43, 9, 5, 11);
      px(g, "#4b8c87", 44, 10, 3, 9);
      px(g, "#63a8a2", 44, 10, 3, 2);
    }),
    mesita: lienzo(18, 14, (g) => {
      // Mesita baja de madera delante del sofá con revista y taza
      px(g, "#2a1f24", 0, 2, 18, 9);
      px(g, "#b57f50", 1, 3, 16, 6);
      px(g, "#cc9868", 1, 3, 16, 1);
      px(g, "#8a5a34", 1, 8, 16, 2);
      px(g, "#5e3a20", 2, 10, 2, 4); px(g, "#5e3a20", 14, 10, 2, 4);
      // Revista y taza
      px(g, "#5b86c4", 3, 4, 5, 3); px(g, "#ffffff", 4, 5, 3, 1);
      px(g, "#f2f2f2", 12, 4, 3, 3); px(g, "#6b3e22", 12, 4, 3, 1);
    }),
    lamparaPie: lienzo(16, 28, (g) => {
      // Lámpara de pie cálida
      px(g, "#2a1f24", 4, 24, 8, 4);
      px(g, "#8a6838", 5, 25, 6, 2);
      px(g, "#b8904f", 6, 25, 4, 1);
      // Poste de latón
      px(g, "#2a1f24", 7, 10, 2, 15);
      px(g, "#c9a054", 7, 10, 1, 15);
      // Pantalla cálida
      px(g, "#2a1f24", 4, 2, 8, 1);
      px(g, "#2a1f24", 3, 3, 10, 7);
      px(g, "#2a1f24", 2, 8, 12, 3);
      px(g, "#f2d894", 4, 3, 8, 6);
      px(g, "#fff0bd", 5, 3, 4, 5);
      px(g, "#fff6c4", 3, 9, 10, 1);
    }),
    muralDescanso: lienzo(64, 28, (g) => {
      // Panel-mural artístico original (horizonte geométrico cálido-futurista) sobre soporte ligero
      px(g, "#3d2a1c", 4, 24, 3, 4); px(g, "#3d2a1c", 57, 24, 3, 4);
      px(g, "#2a1f24", 1, 2, 62, 23);
      px(g, "#7a5232", 2, 3, 60, 21);
      px(g, "#9c6b42", 2, 3, 60, 1);
      // Lienzo interior (56x17)
      px(g, "#1d2c4a", 4, 5, 56, 6);
      px(g, "#32527a", 4, 11, 56, 5);
      px(g, "#e88b5a", 4, 16, 56, 3);
      px(g, "#f2c252", 4, 19, 56, 3);
      // Sol geométrico y aros
      px(g, "#fff4b8", 27, 8, 10, 8);
      px(g, "#ffe066", 29, 7, 6, 10);
      px(g, "#ff9f4a", 29, 13, 6, 3);
      // Siluetas de colinas y arcos estilizados
      px(g, "#296960", 4, 17, 18, 5); px(g, "#3b8a7d", 8, 15, 10, 2);
      px(g, "#4c3b6e", 42, 16, 18, 6); px(g, "#6b5494", 46, 14, 10, 2);
      px(g, "#1b423c", 18, 19, 28, 3);
      // Estrellitas y ondas
      px(g, "#ffffff", 9, 7, 1, 1); px(g, "#7ee0ff", 17, 9, 2, 1);
      px(g, "#ffffff", 48, 7, 1, 1); px(g, "#ff99c2", 53, 10, 2, 1);
      // Dos foquitos de galería arriba
      px(g, "#2a1f24", 15, 0, 6, 3); px(g, "#fff2b2", 16, 2, 4, 1);
      px(g, "#2a1f24", 43, 0, 6, 3); px(g, "#fff2b2", 44, 2, 4, 1);
    }),
    sofa2Fondo: lienzo(32, 22, (g) => {
      // Segundo sofá de 2 plazas (terracota cálido) — capa trasera
      px(g, "#2a1f24", 2, 0, 28, 14);
      px(g, "#2a1f24", 0, 8, 32, 13);
      px(g, "#8c4338", 3, 1, 26, 11);
      for (let i = 0; i < 2; i++) {
        const bx = 4 + i * 12;
        px(g, "#b85c4c", bx, 2, 11, 9);
        px(g, "#d47563", bx + 1, 2, 9, 2);
        px(g, "#73352c", bx + 11, 2, 1, 9);
      }
      for (let i = 0; i < 2; i++) {
        const bx = 4 + i * 12;
        px(g, "#a65041", bx, 12, 11, 6);
        px(g, "#c46858", bx + 1, 12, 9, 2);
        px(g, "#73352c", bx + 11, 12, 1, 6);
      }
      px(g, "#73352c", 2, 18, 28, 2);
      px(g, "#5e3a20", 3, 20, 3, 2); px(g, "#5e3a20", 26, 20, 3, 2);
    }),
    sofa2Frente: lienzo(32, 22, (g) => {
      // Capa delantera del segundo sofá: solo reposabrazos laterales (no tapa personas)
      px(g, "#2a1f24", 0, 9, 4, 11);
      px(g, "#b85c4c", 1, 10, 2, 9);
      px(g, "#d47563", 1, 10, 2, 2);
      px(g, "#2a1f24", 28, 9, 4, 11);
      px(g, "#b85c4c", 29, 10, 2, 9);
      px(g, "#d47563", 29, 10, 2, 2);
    }),
    pufVerde: lienzo(16, 13, (g) => {
      // Puf acolchado verde salvia
      px(g, "#2a1f24", 2, 3, 12, 9);
      px(g, "#2a1f24", 1, 5, 14, 6);
      px(g, "#396e59", 2, 5, 12, 6);
      px(g, "#529478", 3, 4, 10, 5);
      px(g, "#75bd9e", 4, 4, 6, 2);
      px(g, "#2f5c4a", 7, 6, 2, 1);
    }),
    pufOcre: lienzo(16, 13, (g) => {
      // Puf acolchado mostaza-ocre
      px(g, "#2a1f24", 2, 3, 12, 9);
      px(g, "#2a1f24", 1, 5, 14, 6);
      px(g, "#a67628", 2, 5, 12, 6);
      px(g, "#d49b3d", 3, 4, 10, 5);
      px(g, "#f0c265", 4, 4, 6, 2);
      px(g, "#8a601e", 7, 6, 2, 1);
    }),
    mesitaJuego: lienzo(32, 15, (g) => {
      // Mesa baja de madera con juego de mesa (tablero + fichas) y revistas apiladas
      px(g, "#2a1f24", 1, 2, 30, 10);
      px(g, "#b57f50", 2, 3, 28, 7);
      px(g, "#cc9868", 2, 3, 28, 1);
      px(g, "#8a5a34", 2, 9, 28, 2);
      px(g, "#5e3a20", 3, 11, 2, 4); px(g, "#5e3a20", 27, 11, 2, 4);
      // Tablero de juego de mesa (izquierda-centro)
      px(g, "#2a1f24", 4, 4, 13, 5);
      px(g, "#efe7d6", 5, 5, 11, 3);
      px(g, "#38bdf8", 6, 5, 2, 1); px(g, "#f2c230", 9, 5, 2, 1); px(g, "#6fd88b", 12, 5, 2, 1);
      px(g, "#d6337a", 7, 7, 2, 1); px(g, "#ff7a3d", 11, 7, 2, 1);
      // Peones de colores sobre el tablero
      px(g, "#e03e52", 6, 4, 1, 2); px(g, "#2d62b0", 13, 4, 1, 2); px(g, "#f2c230", 10, 6, 1, 2);
      // Revistas apiladas a la derecha
      px(g, "#38527a", 20, 4, 7, 4); px(g, "#ffffff", 21, 5, 4, 1);
      px(g, "#d6337a", 22, 5, 6, 3); px(g, "#ffe156", 23, 6, 3, 1);
    }),
    recreativa3: lienzo(16, 28, (g) => {
      // Recreativa espacial-rol azul índigo y neón cian/rosa para pasillos y Recepción
      px(g, "#2a1f24", 1, 0, 14, 28);
      px(g, "#22345c", 2, 1, 12, 26);
      px(g, "#3a5694", 2, 1, 12, 1);
      px(g, "#ff5da2", 2, 1, 1, 26);
      px(g, "#47d1ff", 13, 1, 1, 26);
      // Marquesina neón
      px(g, "#161926", 2, 2, 12, 3);
      px(g, "#47d1ff", 3, 2, 4, 2); px(g, "#ffe156", 7, 2, 2, 2); px(g, "#ff5da2", 9, 2, 4, 2);
      // Pantalla CRT (animada en vivo)
      px(g, "#141824", 2, 6, 12, 9);
      px(g, "#0e1526", 3, 7, 10, 7);
      // Repisa con joystick rosa y botones brillantes
      px(g, "#2a1f24", 1, 15, 14, 4);
      px(g, "#34497a", 2, 16, 12, 2);
      px(g, "#cfd5df", 4, 15, 1, 2); px(g, "#ff5da2", 4, 14, 1, 1);
      px(g, "#5ce67a", 8, 16, 1, 1); px(g, "#ffe156", 10, 16, 1, 1); px(g, "#47d1ff", 12, 16, 1, 1);
      // Puerta de monedas
      px(g, "#192645", 3, 20, 10, 6);
      px(g, "#10182e", 5, 21, 6, 4);
      px(g, "#47d1ff", 6, 22, 1, 2); px(g, "#ff5da2", 9, 22, 1, 2);
    }),
    estanteriaFriki: lienzo(16, 24, (g) => {
      // Estantería friki de pasillo con manuales de rol, figuritas y dados poliédricos
      px(g, "#3d2518", 1, 0, 14, 24);
      px(g, "#6b4428", 2, 1, 12, 22);
      px(g, "#8c5c38", 2, 1, 12, 1);
      // Baldas
      px(g, "#3d2518", 2, 8, 12, 2);
      px(g, "#3d2518", 2, 16, 12, 2);
      // Balda 1: manuales de rol coloridos + mini dragoncito verde
      px(g, "#c4333b", 3, 2, 2, 6); px(g, "#2d62b0", 5, 3, 2, 5); px(g, "#f2c230", 7, 2, 2, 6);
      px(g, "#46a850", 10, 4, 3, 4); px(g, "#ffe156", 11, 4, 1, 1);
      // Balda 2: d20 rosa, navecita blanca y dado cian
      px(g, "#ff5da2", 3, 12, 3, 3); px(g, "#ffffff", 4, 13, 1, 1);
      px(g, "#f5f8fc", 7, 11, 3, 4); px(g, "#e06d42", 8, 10, 1, 2);
      px(g, "#47d1ff", 11, 12, 2, 3);
      // Balda 3: cajas de juegos de mesa apiladas
      px(g, "#7c3aed", 3, 18, 5, 4); px(g, "#ffe156", 4, 19, 3, 1);
      px(g, "#e06d38", 9, 19, 4, 3); px(g, "#fff6c4", 10, 20, 2, 1);
    }),
    mesaDados: lienzo(16, 18, (g) => {
      // Mesita/expositor de dados de rol poliédricos con tapete de fieltro
      px(g, "#3d2518", 1, 2, 14, 15);
      px(g, "#7a5232", 2, 3, 12, 13);
      px(g, "#9c6b42", 2, 3, 12, 2);
      // Tapete verde-azul de dados
      px(g, "#1d4a44", 3, 5, 10, 7);
      px(g, "#296960", 4, 6, 8, 5);
      // d20 coral, d12 dorado y d8 celeste
      px(g, "#ff5c6c", 4, 6, 3, 3); px(g, "#fff6c4", 5, 7, 1, 1);
      px(g, "#f2c230", 9, 6, 3, 3); px(g, "#2a1f24", 10, 7, 1, 1);
      px(g, "#4ce0ff", 6, 9, 3, 2); px(g, "#ffffff", 7, 9, 1, 1);
      // Patas
      px(g, "#3d2518", 2, 15, 2, 3); px(g, "#3d2518", 12, 15, 2, 3);
    }),

    // ---- Paneles traseros de cristal/tema y props de los 10 rincones de departamento ----
    // 1. Carmen (Puente de Mando)
    panelCarmen: lienzo(48, 18, (g) => {
      // Marco de cristal futurista con ribete cian
      px(g, "#24344d", 1, 1, 46, 16);
      px(g, "#162640", 2, 2, 44, 13);
      px(g, "#5cc8e6", 2, 2, 44, 1);
      px(g, "#3b5270", 22, 2, 2, 13);
      // Izquierda: mini tablero de misiones con nodos conectados
      px(g, "#5cc8e6", 4, 4, 6, 1);
      px(g, "#3ee07a", 12, 4, 2, 2); px(g, "#f2c230", 16, 5, 2, 2); px(g, "#ff7a59", 19, 4, 2, 2);
      px(g, "#3a5a85", 14, 5, 2, 1); px(g, "#3a5a85", 18, 5, 1, 1);
      px(g, "#3ee07a", 4, 8, 5, 2); px(g, "#f2c230", 10, 8, 4, 2); px(g, "#5cc8e6", 15, 8, 5, 2);
      px(g, "#8fa8c4", 4, 12, 15, 1);
      // Derecha: proyector de mapa estelar holográfico (animado en vivo)
      px(g, "#0e1d36", 25, 3, 20, 11);
      px(g, "#213f66", 26, 4, 18, 9);
      px(g, "#5cc8e6", 31, 13, 8, 1);
      px(g, "#384354", 4, 16, 4, 2); px(g, "#384354", 40, 16, 4, 2);
    }),
    propPlantaCapsula: lienzo(16, 20, (g) => {
      // Planta en cápsula hidropónica con LED violeta
      px(g, "#24344d", 2, 1, 12, 18);
      px(g, "#4b627d", 3, 2, 10, 2);
      px(g, "#d28cff", 4, 4, 8, 1);
      px(g, "#b8e6f5", 3, 5, 10, 9);
      px(g, "#dff6ff", 4, 6, 2, 7);
      px(g, "#2d8a4e", 6, 8, 4, 5);
      px(g, "#52cc72", 5, 7, 6, 4);
      px(g, "#8ef09c", 6, 6, 3, 2);
      px(g, "#5c3b24", 4, 13, 8, 2);
      px(g, "#667e99", 3, 15, 10, 3);
      px(g, "#8fa8c4", 4, 15, 8, 1);
    }),
    propDroide: lienzo(16, 18, (g) => {
      // Droide auxiliar pequeño de diseño propio (LED animado en vivo)
      px(g, "#3b5270", 2, 14, 12, 3);
      px(g, "#5cc8e6", 4, 15, 8, 1);
      px(g, "#8fa8c4", 7, 1, 2, 2);
      px(g, "#24344d", 4, 3, 8, 11);
      px(g, "#f5f8fc", 5, 4, 6, 4);
      px(g, "#e06d42", 5, 8, 6, 2);
      px(g, "#4cc5d6", 5, 10, 6, 3);
      px(g, "#24344d", 3, 10, 1, 4);
      px(g, "#24344d", 12, 10, 1, 4);
    }),

    // 2. Marta (Cámara Acorazada)
    panelMarta: lienzo(48, 18, (g) => {
      // Panel acorazado con candados, colgador de llaves, escudo con emblema propio y soporte de antorcha
      px(g, "#2a2d36", 1, 1, 46, 16);
      px(g, "#5c6473", 2, 2, 44, 13);
      px(g, "#788191", 2, 2, 44, 1);
      // Panel con 3 candados (izquierda)
      px(g, "#3d424f", 3, 3, 15, 11);
      px(g, "#cfd6e0", 5, 5, 3, 2); px(g, "#f2c230", 4, 7, 5, 4); px(g, "#2a1f24", 6, 9, 1, 1);
      px(g, "#cfd6e0", 12, 5, 3, 2); px(g, "#d48c46", 11, 7, 5, 4); px(g, "#2a1f24", 13, 9, 1, 1);
      // Colgador de llaves (centro)
      px(g, "#4a2f1c", 19, 4, 12, 2);
      px(g, "#f2c230", 20, 6, 2, 2); px(g, "#f2c230", 20, 8, 1, 4); px(g, "#f2c230", 21, 10, 1, 1);
      px(g, "#cfd6e0", 24, 6, 2, 2); px(g, "#cfd6e0", 24, 8, 1, 4); px(g, "#cfd6e0", 25, 11, 1, 1);
      px(g, "#d48c46", 28, 6, 2, 2); px(g, "#d48c46", 28, 8, 1, 4); px(g, "#d48c46", 29, 10, 1, 1);
      // Escudo con emblema propio (torre con cerradura)
      px(g, "#2a1f24", 32, 3, 9, 10);
      px(g, "#e2b646", 33, 4, 7, 7);
      px(g, "#24439a", 34, 5, 5, 5);
      px(g, "#fff2b2", 35, 6, 3, 3); px(g, "#24439a", 36, 7, 1, 2);
      px(g, "#e2b646", 35, 11, 3, 1);
      // Soporte de antorcha eléctrica a la derecha (llama animada en vivo en x+43, y+7)
      px(g, "#2a1f24", 42, 8, 3, 6);
      px(g, "#6b4428", 43, 9, 1, 4);
      px(g, "#cfd6e0", 42, 9, 3, 1);
      px(g, "#384354", 4, 16, 4, 2); px(g, "#384354", 40, 16, 4, 2);
    }),
    propArmadura: lienzo(16, 22, (g) => {
      // Mini-armadura decorativa con alabarda sobre peana
      px(g, "#5e3a20", 13, 1, 1, 19); px(g, "#cfd6e0", 12, 1, 3, 4);
      px(g, "#2a1f24", 4, 2, 8, 18);
      px(g, "#9aa3b2", 5, 3, 6, 5); px(g, "#cfd6e0", 6, 3, 2, 3); px(g, "#2a1f24", 6, 5, 4, 1);
      px(g, "#828c9c", 3, 8, 10, 6); px(g, "#b8c1cf", 5, 9, 6, 4); px(g, "#e2b646", 7, 10, 2, 2);
      px(g, "#788191", 5, 14, 2, 5); px(g, "#788191", 9, 14, 2, 5);
      px(g, "#5e3a20", 3, 19, 10, 2);
    }),
    propCofre: lienzo(16, 16, (g) => {
      // Cofre pequeño acorazado con cerradura dorada
      px(g, "#2a1f24", 1, 2, 14, 13);
      px(g, "#6b4428", 2, 3, 12, 11);
      px(g, "#8c5c38", 2, 3, 12, 3);
      px(g, "#4f5561", 4, 3, 2, 11); px(g, "#4f5561", 10, 3, 2, 11);
      px(g, "#2a1f24", 2, 7, 12, 2);
      px(g, "#f2c230", 6, 6, 4, 4); px(g, "#2a1f24", 7, 8, 2, 1);
      px(g, "#ffe45e", 4, 7, 2, 1); px(g, "#ffe45e", 10, 7, 2, 1);
    }),

    // 3. Leo (Jardín de los Cinco Sentidos)
    panelLeo: lienzo(48, 18, (g) => {
      // Panel de cristal y madera con letras grandes A B C en relieve y soporte de campanillas
      px(g, "#4c5e42", 1, 1, 46, 16);
      px(g, "#c8ebd4", 2, 2, 44, 13);
      px(g, "#8c5f3c", 2, 2, 44, 2); // barra superior para campanillas (animadas en vivo)
      // Placa A B C en relieve en el centro
      px(g, "#5c3b24", 10, 3, 28, 11);
      px(g, "#fffaf0", 11, 4, 26, 9);
      const cInk = "#1d3557";
      // A
      px(g, cInk, 13, 5, 3, 1); px(g, cInk, 12, 6, 1, 6); px(g, cInk, 16, 6, 1, 6); px(g, cInk, 13, 8, 3, 1);
      // B
      px(g, cInk, 21, 5, 4, 1); px(g, cInk, 21, 5, 1, 7); px(g, cInk, 21, 8, 4, 1); px(g, cInk, 21, 11, 4, 1);
      px(g, cInk, 25, 6, 1, 2); px(g, cInk, 25, 9, 1, 2);
      // C
      px(g, cInk, 31, 5, 4, 1); px(g, cInk, 30, 6, 1, 5); px(g, cInk, 31, 11, 4, 1);
      // Puntos táctiles dorados
      px(g, "#d98c2b", 18, 6, 1, 1); px(g, "#d98c2b", 18, 8, 1, 1);
      px(g, "#d98c2b", 27, 6, 1, 1); px(g, "#d98c2b", 27, 8, 1, 1);
      px(g, "#5c3b24", 4, 16, 4, 2); px(g, "#5c3b24", 40, 16, 4, 2);
    }),
    propBancoRampa: lienzo(16, 18, (g) => {
      // Banco de madera con rampa pequeña accesible (franja amarilla) y setitas luminosas
      px(g, "#5c3b24", 1, 2, 14, 7);
      px(g, "#b57b4c", 2, 3, 12, 3); px(g, "#d19866", 2, 3, 12, 1);
      px(g, "#9c663b", 2, 6, 12, 2);
      // Rampa pequeña con guías amarillas de alto contraste debajo
      px(g, "#5c3b24", 1, 10, 14, 7);
      px(g, "#c99862", 2, 11, 12, 5);
      px(g, "#f2c230", 2, 11, 12, 1); px(g, "#f2c230", 2, 15, 12, 1);
      for (let k = 4; k < 13; k += 3) px(g, "#a67644", k, 12, 1, 3);
      // Seta luminosa turquesa junto al banco
      px(g, "#f5eedc", 12, 6, 2, 3); px(g, "#5ce6c8", 11, 4, 4, 2); px(g, "#e8fff8", 12, 4, 1, 1);
    }),
    propJardinFuente: lienzo(16, 20, (g) => {
      // Planta luminosa + fuente serena en piedra + setas luminosas turquesa/ámbar
      // Planta luminosa arriba-izq
      px(g, "#2c6b37", 1, 2, 7, 7); px(g, "#5cc063", 2, 1, 5, 5); px(g, "#ffe45e", 3, 2, 2, 2);
      // Fuente de agua serena (chorrito animado en vivo)
      px(g, "#6e7780", 5, 6, 10, 9);
      px(g, "#c8d0d6", 6, 7, 8, 7);
      px(g, "#36a6c9", 7, 9, 6, 4);
      px(g, "#5cd4f0", 8, 10, 4, 2);
      px(g, "#aeb8c2", 9, 4, 2, 5);
      // Setas luminosas en la base (turquesa y ámbar)
      px(g, "#f5eedc", 3, 14, 2, 4); px(g, "#2b8a7e", 1, 12, 6, 3); px(g, "#5ce6c8", 2, 11, 4, 2);
      px(g, "#f5eedc", 11, 15, 2, 3); px(g, "#d98c2b", 9, 13, 5, 3); px(g, "#ffd166", 10, 12, 3, 2);
    }),

    // 4. Lucía (Laboratorio de Pociones de Píxeles)
    panelLucia: lienzo(48, 18, (g) => {
      // Muestrario de color + estantes de frascos
      px(g, "#3b2840", 1, 1, 46, 16);
      px(g, "#f7f0f5", 2, 2, 44, 13);
      // Muestrario de color (izquierda, 2 filas x 6 swatches)
      const sw1 = ["#e85d5d", "#f59b2a", "#f2d030", "#5cc063", "#42c4c4", "#e85da2"];
      const sw2 = ["#f5a6a6", "#ffd08a", "#fff099", "#a3e8a8", "#9eeef0", "#ffa8d4"];
      for (let i = 0; i < 6; i++) {
        px(g, "#3b2840", 4 + i * 4, 3, 3, 4); px(g, sw1[i], 4 + i * 4, 4, 2, 2);
        px(g, "#3b2840", 4 + i * 4, 9, 3, 4); px(g, sw2[i], 4 + i * 4, 10, 2, 2);
      }
      // Estantes de frascos de pociones (derecha)
      px(g, "#5c3b24", 29, 7, 16, 1); px(g, "#5c3b24", 29, 13, 16, 1);
      const fc = ["#ff5da2", "#4ce0ff", "#5ce67a", "#ffe156", "#b67dff"];
      for (let i = 0; i < 5; i++) {
        px(g, fc[i], 30 + i * 3, 4, 2, 3); px(g, "#ffffff", 30 + i * 3, 3, 2, 1);
        px(g, fc[(i + 2) % 5], 30 + i * 3, 10, 2, 3); px(g, "#ffffff", 30 + i * 3, 9, 2, 1);
      }
      px(g, "#46324d", 4, 16, 4, 2); px(g, "#46324d", 40, 16, 4, 2);
    }),
    propMatraces: lienzo(16, 18, (g) => {
      // Mesita de laboratorio con 3 matraces de colores (burbujas animadas en vivo)
      px(g, "#4a2f1c", 1, 9, 14, 8);
      px(g, "#8a5a34", 2, 10, 12, 6); px(g, "#a87449", 2, 10, 12, 2);
      const colP = ["#4ce0ff", "#ff5da2", "#5ce67a"];
      for (let i = 0; i < 3; i++) {
        const fx = 2 + i * 4;
        px(g, "#2a1f24", fx + 1, 3, 2, 2);
        px(g, "#2a1f24", fx, 5, 4, 5);
        px(g, "#e6f8ff", fx + 1, 5, 2, 4);
        px(g, colP[i], fx + 1, 7, 2, 2);
      }
    }),
    propCaballete: lienzo(16, 22, (g) => {
      px(g, "#8a5a34", 3, 8, 1, 14); px(g, "#8a5a34", 12, 8, 1, 14); px(g, "#8a5a34", 7, 4, 2, 18);
      px(g, "#2a1f24", 1, 1, 14, 11); px(g, "#fbfbfb", 2, 2, 12, 9);
      px(g, "#ff5da2", 3, 3, 4, 3); px(g, "#4ce0ff", 8, 4, 5, 3); px(g, "#f2c230", 4, 7, 4, 3);
      px(g, "#8a5a34", 1, 12, 14, 1);
    }),
    propPaleta: lienzo(16, 18, (g) => {
      // Paleta gigante de colores sobre soporte
      px(g, "#5c3b24", 6, 13, 4, 4);
      px(g, "#2a1f24", 2, 1, 12, 13);
      px(g, "#d49b62", 3, 2, 10, 11); px(g, "#e8b882", 4, 3, 8, 8);
      px(g, "#3d2518", 9, 9, 2, 2);
      px(g, "#e84a5f", 4, 3, 2, 2); px(g, "#f2c230", 7, 3, 2, 2); px(g, "#5ce67a", 10, 4, 2, 2);
      px(g, "#4ce0ff", 4, 6, 2, 2); px(g, "#8c5cd6", 4, 10, 2, 2); px(g, "#ff5da2", 7, 6, 2, 2);
    }),

    // 5. Pablo (Mazmorra de los Tropiezos)
    panelPablo: lienzo(48, 18, (g) => {
      // Panel de arenisca con soportes de 2 antorchas (animadas en vivo), pergaminos y mapa de mazmorra
      px(g, "#4a3b34", 1, 1, 46, 16);
      px(g, "#8f745a", 2, 2, 44, 13);
      px(g, "#a88d72", 2, 2, 44, 1);
      // Soportes de antorcha en x=5 y x=41
      px(g, "#2a1f24", 4, 8, 3, 6); px(g, "#784c2b", 5, 9, 1, 4);
      px(g, "#2a1f24", 41, 8, 3, 6); px(g, "#784c2b", 42, 9, 1, 4);
      // Pergamino colgado (izq-centro)
      px(g, "#5c3b24", 9, 3, 10, 2); px(g, "#f4e7c5", 10, 5, 8, 8);
      px(g, "#785c42", 11, 7, 6, 1); px(g, "#785c42", 11, 9, 5, 1); px(g, "#c94040", 11, 11, 2, 2);
      // Mapa de mazmorra con cruz roja X (der-centro)
      px(g, "#4a2f1c", 21, 3, 18, 11); px(g, "#f2e2bc", 22, 4, 16, 9);
      px(g, "#6b5038", 24, 6, 4, 3); px(g, "#6b5038", 28, 7, 3, 1); px(g, "#6b5038", 31, 6, 4, 4);
      px(g, "#c93b3b", 35, 6, 1, 1); px(g, "#c93b3b", 37, 6, 1, 1); px(g, "#c93b3b", 36, 7, 1, 1);
      px(g, "#c93b3b", 35, 8, 1, 1); px(g, "#c93b3b", 37, 8, 1, 1);
      px(g, "#4a3b34", 4, 16, 4, 2); px(g, "#4a3b34", 40, 16, 4, 2);
    }),
    propDadosGigantes: lienzo(16, 16, (g) => {
      // Dados de rol gigantes: d20 coral y d6 esmeralda
      px(g, "#2a1f24", 1, 2, 8, 10); px(g, "#d94848", 2, 3, 6, 8); px(g, "#f27979", 2, 3, 6, 3);
      px(g, "#fff6c4", 3, 6, 4, 1); px(g, "#fff6c4", 4, 7, 2, 2);
      px(g, "#2a1f24", 8, 6, 8, 9); px(g, "#5ea844", 9, 7, 6, 7); px(g, "#7ec963", 9, 7, 6, 2);
      px(g, "#fffdf5", 10, 8, 1, 1); px(g, "#fffdf5", 13, 8, 1, 1);
      px(g, "#fffdf5", 11, 10, 2, 1);
      px(g, "#fffdf5", 10, 12, 1, 1); px(g, "#fffdf5", 13, 12, 1, 1);
    }),
    propCofreLecciones: lienzo(16, 16, (g) => {
      // Cofre de lecciones con notas brillantes asomando
      px(g, "#2a1f24", 1, 2, 14, 13);
      px(g, "#8f5932", 2, 3, 12, 11); px(g, "#b07244", 2, 3, 12, 3);
      px(g, "#e6b83c", 2, 7, 12, 2);
      px(g, "#fff6b3", 5, 6, 6, 2);
      px(g, "#f2c230", 7, 8, 2, 3);
    }),
    propMuneco: lienzo(16, 20, (g) => {
      // Muñeco de pruebas (training dummy) con diana roja-blanca
      px(g, "#5c3b24", 4, 17, 8, 2); px(g, "#785032", 7, 12, 2, 6);
      px(g, "#785032", 1, 7, 14, 2);
      px(g, "#2a1f24", 4, 5, 8, 9); px(g, "#d9b574", 5, 6, 6, 7);
      px(g, "#c93b3b", 6, 7, 4, 4); px(g, "#ffffff", 7, 8, 2, 2); px(g, "#c93b3b", 7, 8, 1, 1);
      px(g, "#2a1f24", 5, 0, 6, 5); px(g, "#e3c588", 6, 1, 4, 4);
      px(g, "#2a1f24", 7, 2, 1, 1); px(g, "#2a1f24", 9, 2, 1, 1);
    }),

    // 6. Dani (Taller de los Engranajes)
    panelDani: lienzo(48, 18, (g) => {
      // Panel metálico industrial con tuberías de cobre, válvula roja, hueco de engranajes (animado), planos y manómetro
      px(g, "#232830", 1, 1, 46, 16);
      px(g, "#5c463d", 2, 2, 44, 13);
      // Tubería de cobre superior + válvula roja (vapor animado en x+7, y+2)
      px(g, "#784722", 2, 3, 44, 3); px(g, "#cc833d", 2, 4, 44, 1);
      px(g, "#c4333b", 5, 2, 5, 4); px(g, "#f06868", 6, 3, 3, 1);
      // Manómetro de latón (izquierda)
      px(g, "#2a1f24", 4, 7, 7, 7); px(g, "#d9a43c", 5, 8, 5, 5);
      px(g, "#fff9e8", 6, 9, 3, 3); px(g, "#c4333b", 7, 9, 2, 1);
      // Hueco oscuro central para engranajes giratorios (animado en vivo)
      px(g, "#1d222b", 13, 3, 19, 12); px(g, "#2c3340", 14, 4, 17, 10);
      // Planos técnicos (blueprints) a la derecha
      px(g, "#173257", 34, 6, 11, 8); px(g, "#24538a", 35, 7, 9, 6);
      px(g, "#dff0ff", 36, 8, 3, 3); px(g, "#24538a", 37, 9, 1, 1);
      px(g, "#dff0ff", 40, 8, 3, 1); px(g, "#dff0ff", 40, 10, 3, 1); px(g, "#dff0ff", 36, 12, 7, 1);
      px(g, "#384354", 4, 16, 4, 2); px(g, "#384354", 40, 16, 4, 2);
    }),
    propCajaPiezas: lienzo(16, 16, (g) => {
      // Caja roja de piezas y repuestos con engranajes asomando
      px(g, "#2a1f24", 1, 4, 14, 11);
      px(g, "#c0392b", 2, 5, 12, 9);
      px(g, "#232830", 3, 6, 10, 3);
      px(g, "#f2c230", 4, 5, 3, 3); px(g, "#cfd6e0", 8, 6, 4, 2); px(g, "#e39c59", 6, 7, 2, 2);
      px(g, "#cfd6e0", 6, 11, 4, 2);
    }),
    propAutomata: lienzo(16, 20, (g) => {
      // Autómata a medio montar de latón con visor celeste y cables sueltos
      px(g, "#5c3b24", 3, 16, 10, 3); px(g, "#4c535e", 7, 13, 2, 4);
      px(g, "#2a1f24", 3, 5, 10, 9); px(g, "#c99236", 4, 6, 8, 7); px(g, "#e8be5e", 5, 6, 3, 6);
      px(g, "#232830", 6, 8, 4, 4); px(g, "#f2c230", 7, 9, 2, 2);
      px(g, "#788191", 1, 7, 2, 5);
      px(g, "#e05a4a", 13, 8, 2, 1); px(g, "#5cc8e6", 13, 10, 2, 1);
      px(g, "#2a1f24", 4, 0, 8, 5); px(g, "#d4a24c", 5, 1, 6, 4); px(g, "#5cc8e6", 6, 2, 4, 2);
    }),

    // 7. Sergio (Plataforma de Despegue)
    panelSergio: lienzo(48, 18, (g) => {
      // Panel de cuenta atrás digital, bandera con emblema propio y mini radar
      px(g, "#232a36", 1, 1, 46, 16);
      px(g, "#4a5568", 2, 2, 44, 13);
      // Franja amarilla-negra aeroespacial
      for (let k = 2; k < 46; k += 4) px(g, (k & 4) ? "#f2c230" : "#232a36", k, 13, 4, 2);
      // Pantalla de cuenta atrás digital (izquierda; dígitos en vivo)
      px(g, "#161b24", 4, 3, 18, 9); px(g, "#0e131c", 5, 4, 16, 7);
      // Bandera con emblema propio (centro)
      px(g, "#1c6b78", 24, 3, 9, 9); px(g, "#f2c230", 24, 3, 9, 1); px(g, "#f2c230", 24, 11, 9, 1);
      px(g, "#fff2b2", 28, 5, 2, 3); px(g, "#fff2b2", 27, 6, 4, 1); px(g, "#7ee5f0", 25, 9, 7, 1);
      // Radar verde (derecha; barrido animado en vivo)
      px(g, "#1b202b", 35, 3, 9, 9); px(g, "#102b24", 36, 4, 7, 7);
      px(g, "#1d4f40", 39, 4, 1, 7); px(g, "#1d4f40", 36, 7, 7, 1);
      px(g, "#232a36", 4, 16, 4, 2); px(g, "#232a36", 40, 16, 4, 2);
    }),
    propTuboCohete: lienzo(16, 22, (g) => {
      // Panel/canal vertical de cristal por donde despega el cohetito de Sergio
      px(g, "#232a36", 2, 0, 12, 22);
      px(g, "#59687d", 3, 1, 10, 20);
      px(g, "#16263d", 4, 2, 8, 19);
      px(g, "rgba(170,230,255,0.22)", 5, 3, 2, 16);
      // Torre roja de guía a la izquierda + luz de baliza arriba (animada en vivo)
      px(g, "#c43b33", 2, 2, 2, 19);
      for (let ky = 4; ky < 20; ky += 4) px(g, "#e8edf2", 2, ky, 2, 1);
    }),
    propCohetePad: lienzo(16, 18, (g) => {
      // Mini rampa de lanzamiento (el cohetito se dibuja en vivo encima para despegar en iniciarFiesta)
      px(g, "#2a2d36", 1, 7, 14, 10);
      px(g, "#525b69", 2, 8, 12, 8);
      px(g, "#727c8c", 3, 8, 10, 2);
      px(g, "#1e222b", 4, 10, 8, 4);
      px(g, "#f2c230", 3, 9, 2, 2); px(g, "#f2c230", 11, 9, 2, 2);
      // Mini señalización de seguridad
      for (let k = 2; k < 14; k += 4) px(g, (k & 4) ? "#f2c230" : "#2a2d36", k, 15, 4, 2);
    }),
    propSatelite: lienzo(16, 18, (g) => {
      // Satélite con paneles solares azules y cuerpo dorado
      px(g, "#4b5566", 6, 11, 4, 6); px(g, "#2a2d36", 3, 15, 10, 2);
      px(g, "#1b3a6e", 0, 4, 4, 6); px(g, "#3b82f6", 1, 5, 2, 4);
      px(g, "#1b3a6e", 12, 4, 4, 6); px(g, "#3b82f6", 13, 5, 2, 4);
      px(g, "#2a1f24", 4, 3, 8, 8); px(g, "#d9a22b", 5, 4, 6, 6); px(g, "#ffe166", 6, 4, 3, 4);
      px(g, "#dfe5ec", 6, 0, 4, 2); px(g, "#9aa3b2", 7, 2, 2, 1);
    }),

    // 8. Inés (Invernadero de las Ocurrencias)
    panelInes: lienzo(48, 18, (g) => {
      // Panel de invernadero con arcos blancos, enredaderas y 2 macetas donde brotan bombillas (animadas)
      px(g, "#2d4a3a", 1, 1, 46, 16);
      px(g, "#cbe8f2", 2, 2, 44, 13);
      // Arcos de hierro blanco
      for (let gx = 2; gx < 46; gx += 11) {
        px(g, "#edf5f0", gx, 2, 2, 13);
        px(g, "#edf5f0", gx + 2, 3, 9, 1);
      }
      // Enredadera verde arriba
      px(g, "#2c6b37", 14, 2, 20, 3); px(g, "#49a854", 16, 3, 16, 2);
      px(g, "#ffe156", 19, 3, 2, 1); px(g, "#ff85b3", 28, 3, 2, 1);
      // 2 macetas de terracota a izq y der (tallo y bombillas brotan en vivo)
      for (const mx of [5, 35]) {
        px(g, "#2a1f24", mx, 9, 8, 6);
        px(g, "#d47644", mx + 1, 10, 6, 2); px(g, "#b85c32", mx + 1, 12, 6, 2);
        px(g, "#3f8f4a", mx + 1, 8, 2, 1); px(g, "#5cc063", mx + 5, 8, 2, 1);
      }
      // Póster botánico-bombilla en el centro
      px(g, "#5c3b24", 19, 5, 10, 9); px(g, "#fbf5e4", 20, 6, 8, 7);
      px(g, "#3f8f4a", 23, 10, 2, 2); px(g, "#ffe156", 22, 7, 4, 3); px(g, "#ffffff", 23, 8, 2, 1);
      px(g, "#2d4a3a", 4, 16, 4, 2); px(g, "#2d4a3a", 40, 16, 4, 2);
    }),
    propSemillero: lienzo(16, 16, (g) => {
      // Semillero con cubierta translúcida y brotes verdes
      px(g, "#5c3b24", 1, 7, 14, 8); px(g, "#8c5c38", 2, 8, 12, 6); px(g, "#4a3020", 3, 8, 10, 3);
      for (let k = 0; k < 3; k++) {
        px(g, "#5cc063", 4 + k * 3, 6, 2, 3); px(g, "#9be87a", 4 + k * 3, 5, 1, 1);
      }
      px(g, "rgba(220,245,255,0.48)", 2, 3, 12, 5); px(g, "#edf5f0", 2, 3, 12, 1);
    }),
    propLuciernagas: lienzo(16, 18, (g) => {
      // Tarro de luciérnagas sobre mesita de madera (luciérnagas animadas en vivo)
      px(g, "#5c3b24", 2, 10, 12, 7); px(g, "#9c663b", 3, 11, 10, 5);
      px(g, "#2a1f24", 4, 2, 8, 9); px(g, "#b87e48", 5, 2, 6, 2);
      px(g, "#273b4a", 5, 4, 6, 6); px(g, "rgba(200,240,255,0.35)", 5, 4, 2, 5);
    }),

    // 9. Vera (Cuarto de los Fotogramas)
    panelVera: lienzo(48, 18, (g) => {
      // Panel verde petróleo con tira de película perforada y viñetas de storyboard
      px(g, "#2c2738", 1, 1, 46, 16);
      px(g, "#355159", 2, 2, 44, 13);
      // Tira de película (izquierda)
      px(g, "#181820", 3, 3, 22, 11);
      for (let k = 4; k < 24; k += 3) { px(g, "#f2f5fa", k, 4, 2, 1); px(g, "#f2f5fa", k, 12, 2, 1); }
      const fCols = ["#ff8a47", "#4ce0ff", "#ffe156", "#e86aa8"];
      for (let i = 0; i < 4; i++) {
        px(g, fCols[i], 4 + i * 5, 6, 4, 5); px(g, "#ffffff", 5 + i * 5, 7, 2, 2);
      }
      // Mini storyboard (derecha, 3 viñetas)
      px(g, "#c79a62", 27, 3, 18, 11);
      for (let i = 0; i < 3; i++) {
        const vx = 28 + i * 6;
        px(g, "#fffaf0", vx, 4, 5, 9);
        px(g, "#8fd3e8", vx + 1, 5, 3, 3); px(g, "#5ea844", vx + 1, 8, 3, 2);
        px(g, "#e86aa8", vx + 1 + (i % 2), 7, 2, 2);
      }
      px(g, "#2c2738", 4, 16, 4, 2); px(g, "#2c2738", 40, 16, 4, 2);
    }),
    propCamara: lienzo(16, 18, (g) => {
      // Cámara de rodaje en trípode apuntando hacia el decorado (LED REC parpadea en vivo)
      px(g, "#2a2d36", 7, 9, 2, 8); px(g, "#2a2d36", 4, 12, 2, 5); px(g, "#2a2d36", 10, 12, 2, 5);
      px(g, "#1b1d26", 3, 3, 9, 7); px(g, "#3d4252", 4, 4, 7, 5);
      px(g, "#1b1d26", 5, 9, 5, 3); px(g, "#5cc8e6", 6, 11, 3, 1); // objetivo hacia el decorado
      px(g, "#6b7385", 6, 1, 4, 2); // visor
    }),
    propArcilla: lienzo(16, 20, (g) => {
      // Decorado en miniatura sobre mesa (muñecos de arcilla animados a saltos en vivo)
      px(g, "#2a1f24", 1, 10, 14, 9); px(g, "#6b4428", 2, 11, 12, 7);
      px(g, "#2a1f24", 1, 1, 14, 10); px(g, "#8fd6f2", 2, 2, 12, 6);
      px(g, "#ffe45e", 11, 3, 2, 2);
      px(g, "#5cc063", 2, 7, 12, 3); px(g, "#44964c", 3, 6, 5, 2);
    }),
    propClaqueta: lienzo(16, 18, (g) => {
      // Claqueta clásica blanco y negro sobre mesita + tarritos de plastilina
      px(g, "#5c3b24", 2, 11, 12, 6); px(g, "#8c5c38", 3, 12, 10, 4);
      px(g, "#e86aa8", 4, 13, 2, 2); px(g, "#ffe156", 7, 13, 2, 2); px(g, "#5ce6a0", 10, 13, 2, 2);
      px(g, "#181820", 2, 2, 12, 9);
      px(g, "#ffffff", 3, 3, 2, 2); px(g, "#ffffff", 7, 3, 2, 2); px(g, "#ffffff", 11, 3, 2, 2);
      px(g, "#2f3340", 3, 6, 10, 4);
      px(g, "#ffffff", 4, 7, 8, 1); px(g, "#e86aa8", 4, 9, 5, 1);
    }),

    // 10. Rober (Ronda de Medianoche)
    panelRober: lienzo(48, 18, (g) => {
      // Mini pared de 6 monitores CCTV (animados en vivo) + tablón de hilos rojos
      px(g, "#262830", 1, 1, 46, 16);
      px(g, "#4a4f48", 2, 2, 44, 13);
      // Izquierda: mini pared de 6 monitores CCTV (2x3)
      px(g, "#1b1e26", 3, 3, 20, 11); px(g, "#323745", 4, 4, 18, 9);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) px(g, "#101c1a", 5 + c * 6, 5 + r * 4, 5, 3);
      }
      // Derecha: tablón de investigación con hilos rojos (secreto ronda-tablon)
      px(g, "#3a2518", 25, 3, 20, 11); px(g, "#b88a58", 26, 4, 18, 9);
      px(g, "#fffaf0", 27, 5, 4, 3); px(g, "#4b6382", 28, 6, 2, 1);
      px(g, "#fffaf0", 35, 5, 4, 3); px(g, "#3fa832", 36, 6, 2, 1);
      px(g, "#fff6c4", 31, 9, 4, 3); px(g, "#fff6c4", 39, 9, 4, 3);
      for (let k = 0; k < 7; k++) px(g, "#d93232", 30 + k, 6 + Math.floor(k / 3), 1, 1);
      for (let k = 0; k < 6; k++) px(g, "#d93232", 33 + k, 10 - Math.floor(k / 2), 1, 1);
      px(g, "#ff4d4d", 28, 5, 1, 1); px(g, "#ffe156", 36, 5, 1, 1); px(g, "#ff4d4d", 32, 9, 1, 1);
      px(g, "#262830", 4, 16, 4, 2); px(g, "#262830", 40, 16, 4, 2);
    }),
    propPerchero: lienzo(16, 22, (g) => {
      // Perchero con gabardina beige y sombrero fedora
      px(g, "#4a2f1c", 7, 3, 2, 18); px(g, "#4a2f1c", 4, 19, 8, 2);
      px(g, "#2a1f24", 3, 7, 10, 10); px(g, "#c9a675", 4, 8, 8, 8);
      px(g, "#a88456", 7, 8, 2, 8); px(g, "#5c432b", 4, 12, 8, 1);
      px(g, "#2a1f24", 3, 5, 10, 2); px(g, "#453a32", 5, 2, 6, 3); px(g, "#c4333b", 5, 4, 6, 1);
    }),
    propLamparaVerde: lienzo(16, 18, (g) => {
      // Mesilla con lámpara verde de banquero + expediente y lupa
      px(g, "#2a1f24", 1, 6, 14, 11); px(g, "#6e472b", 2, 7, 12, 9); px(g, "#8c5c39", 3, 8, 10, 7);
      // Lámpara verde esmeralda
      px(g, "#b89038", 5, 7, 4, 2); px(g, "#d9b04c", 6, 4, 2, 3);
      px(g, "#1b4a33", 3, 1, 8, 3); px(g, "#35a866", 4, 2, 6, 2); px(g, "#fff6b3", 4, 4, 6, 1);
      // Expediente y lupa abajo-derecha
      px(g, "#f4ebd4", 3, 10, 5, 4); px(g, "#525866", 4, 11, 3, 1);
      px(g, "#d9a43c", 9, 10, 4, 4); px(g, "#a8e8f5", 10, 11, 2, 2); px(g, "#4a2f1c", 12, 13, 2, 2);
    }),
    // Rincón genérico neutro para nuevas personas sin rincón temático específico
    panelGenerico: lienzo(48, 18, (g) => {
      // Mampara de cristal satinado con 2 pósters neutros y pequeño corcho de notas
      px(g, "#38475c", 1, 1, 46, 16);
      px(g, "#d7e4f0", 2, 2, 44, 13);
      px(g, "#7ec4e8", 2, 2, 44, 1);
      // Póster neutro 1 (paisaje geométrico)
      px(g, "#2c384a", 4, 4, 11, 9);
      px(g, "#89c4e8", 5, 5, 9, 4); px(g, "#5ca87a", 5, 9, 9, 3);
      px(g, "#ffe46b", 11, 6, 2, 2);
      // Mini corcho central con notas neutras
      px(g, "#6b4c32", 18, 4, 12, 9); px(g, "#c79e6b", 19, 5, 10, 7);
      px(g, "#fff6b3", 20, 6, 3, 3); px(g, "#bde8ff", 25, 6, 3, 2); px(g, "#c8f0c0", 22, 9, 4, 2);
      // Póster neutro 2 (ondas minimalistas)
      px(g, "#2c384a", 33, 4, 11, 9);
      px(g, "#eef4fa", 34, 5, 9, 7);
      px(g, "#5b86c4", 35, 7, 7, 1); px(g, "#7ec4e8", 35, 9, 7, 1); px(g, "#f2c230", 36, 10, 5, 1);
      px(g, "#38475c", 4, 16, 4, 2); px(g, "#38475c", 40, 16, 4, 2);
    }),
    estanteriaPeq: lienzo(16, 20, (g) => {
      // Estantería pequeña neutra con libros, archivador y cajita
      px(g, "#3b4759", 1, 2, 14, 17);
      px(g, "#dfe6ef", 2, 3, 12, 15);
      px(g, "#f5f8fc", 2, 3, 12, 1);
      // Dos baldas
      px(g, "#6d7d94", 2, 9, 12, 2);
      px(g, "#6d7d94", 2, 16, 12, 2);
      // Libros arriba
      px(g, "#5b86c4", 3, 4, 2, 5); px(g, "#3fa86a", 5, 5, 2, 4); px(g, "#e6a82e", 7, 4, 2, 5);
      px(g, "#c97448", 10, 6, 3, 3);
      // Archivador y caja abajo
      px(g, "#4c5a70", 3, 11, 3, 5); px(g, "#7ec4e8", 4, 12, 1, 2);
      px(g, "#d6a45c", 7, 12, 6, 4); px(g, "#f5e8d0", 9, 13, 2, 1);
    })
  };

  // ---------------- Sprites de Bit (gato negro, 16x12) ----------------
  function hacerGato(filas, espejo) {
    const col = { o: "#6b6577", n: "#24212a", b: "#4a4655", e: "#d8e85a", p: "#e88aa8", w: "#8a8794" };
    return lienzo(16, 12, (g) => {
      filas.forEach((fila, y) => {
        for (let x = 0; x < 16; x++) {
          const k = fila[espejo ? 15 - x : x];
          if (col[k]) px(g, col[k], x, y);
        }
      });
    });
  }
  const GATO_LADO_0 = [
    ".............oo.", "..oo.oo.....onbo", ".onnonno.....ono", ".onnbbno.....obo",
    "woenennoo...ono.", ".opnnnnnnoooono.", ".woooonbbbbnnno.", "....onnnnnnnno..",
    "....onnnnnnnno..", "....onno..onno..", "....onno..onno..", "....oooo..oooo.."
  ];
  const GATO_LADO_1 = [
    "............oo..", "..oo.oo....onbo.", ".onnonno....ono.", ".onnbbno....obo.",
    "woenennoo...ono.", ".opnnnnnnoooono.", ".woooonbbbbnnno.", "....onnnnnnnno..",
    "....onnnnnnnno..", "...onno....onno.", "...onno....onno.", "...oooo....oooo."
  ];
  const GATO_ABAJO_0 = [
    "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..", "..onnnnnnnnnno..",
    "..onnennnnenno..", "..wonnnppnnnow..", "....oooooooo....", "...onbnnnnbno...",
    "...onnnnnnnno...", "...onnnnnnnno...", "...onno..onno...", "...oooo..oooo..."
  ];
  const GATO_ABAJO_1 = [
    "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..", "..onnnnnnnnnno..",
    "..onnennnnenno..", "..wonnnppnnnow..", "....oooooooo....", "...onbnnnnbno...",
    "...onnnnnnnno...", "...onnnnnnnno...", "...oooo..onno...", ".........oooo..."
  ];
  const GATO_ARRIBA_0 = [
    "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..", "..onnnnnnnnnno..",
    "..onnnnnnnnnno..", "...oonnnnnnoo...", "...onbbnnbbno...", "...onnooonnno...",
    "...ononbonnno...", "...oonnonnnno...", "...onno..onno...", "...oooo..oooo..."
  ];
  const GATO_ARRIBA_1 = [
    "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..", "..onnnnnnnnnno..",
    "..onnnnnnnnnno..", "...oonnnnnnoo...", "...onbbnnbbno...", "...onnnooonno...",
    "...onnnobnono...", "...onnnnonnoo...", "...oooo..onno...", ".........oooo..."
  ];
  const GATO_SENTADO = [
    "...oo....oo.....", "..onnoooonno....", "..onnbbbbnno....", "..onennnneno....",
    ".wonnnppnnnow...", "...oooopooo.....", "...onnnnnno.....", "..onbnnnnbnoo...",
    "..onnnnnnnnbno..", "..onnnnnnnnono..", "...onnonnnnooo..", "...oooooooooo..."
  ];
  const GATO_DORMIDO = [
    "................", "................", "................", "................",
    "...oo..oo.......", "..onnoonnooo....", "..onbnnnbbbbno..", "..ooononnnnnno..",
    ".wonpnnnnnbbnno.", "...oonnnnnnnno..", "....ooooooooo...", "................"
  ];
  const GATO_AGACHADO_LADO_0 = [
    "................", "................", "..oo.oo......oo.", ".onnonno....onbo",
    ".onnbbno.....obo", "woenennoo...ono.", ".opnnnnnnoooono.", ".woooonbbbbnnno.",
    "....onnnnnnnno..", "....onnnnnnnno..", "...onno....onno.", "...oooo....oooo."
  ];
  const GATO_AGACHADO_LADO_1 = [
    "................", "...........oo...", "..oo.oo...onbo..", ".onnonno...ono..",
    ".onnbbno....obo.", "woenennoo...ono.", ".opnnnnnnoooono.", ".woooonbbbbnnno.",
    "....onnnnnnnno..", "....onnnnnnnno..", "....onno..onno..", "....oooo..oooo.."
  ];
  const GATO_AGACHADO_ABAJO_0 = [
    "................", "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..",
    "..onnnnnnnnnno..", "..onnennnnenno..", "oowonnnppnnnow..", "onbooooooooo....",
    ".onoonbnnnbno...", "..oonnnnnnnno...", "..onno....onno..", "..oooo....oooo.."
  ];
  const GATO_AGACHADO_ARRIBA_0 = [
    "................", "...oo......oo...", "..onnoooooonno..", "..onnnbbbbnnno..",
    "..onnnnnnnnnno..", "..onnnnnnnnnno..", "oo.oonnnnnnoo...", "onbonbbnnbbno...",
    ".ononnooonnno...", "..oononbonnno...", "..onno....onno..", "..oooo....oooo.."
  ];
  const SPR_GATO = {
    left: [hacerGato(GATO_LADO_0), hacerGato(GATO_LADO_1)],
    right: [hacerGato(GATO_LADO_0, true), hacerGato(GATO_LADO_1, true)],
    down: [hacerGato(GATO_ABAJO_0), hacerGato(GATO_ABAJO_1)],
    up: [hacerGato(GATO_ARRIBA_0), hacerGato(GATO_ARRIBA_1)],
    agachado: {
      left: [hacerGato(GATO_AGACHADO_LADO_0), hacerGato(GATO_AGACHADO_LADO_1)],
      right: [hacerGato(GATO_AGACHADO_LADO_0, true), hacerGato(GATO_AGACHADO_LADO_1, true)],
      down: [hacerGato(GATO_AGACHADO_ABAJO_0), hacerGato(GATO_AGACHADO_ABAJO_0, true)],
      up: [hacerGato(GATO_AGACHADO_ARRIBA_0), hacerGato(GATO_AGACHADO_ARRIBA_0, true)]
    },
    sentado: hacerGato(GATO_SENTADO),
    dormido: hacerGato(GATO_DORMIDO)
  };

  // ---------------- Fuente pixel 3x5 y nuevos sprites ----------------
  const FUENTE_3X5 = {
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"],
    "7": ["111", "001", "001", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "111"],
    "¡": ["1", "0", "1", "1", "1"],
    "!": ["1", "1", "1", "0", "1"],
    "P": ["110", "101", "110", "100", "100"],
    "L": ["100", "100", "100", "100", "111"],
    "A": ["010", "101", "111", "101", "101"],
    "F": ["111", "100", "110", "100", "100"],
    "B": ["110", "101", "110", "101", "110"],
    "I": ["111", "010", "010", "010", "111"]
  };
  function anchoTexto3x5(txt) {
    let w = 0;
    for (let i = 0; i < txt.length; i++) {
      const gl = FUENTE_3X5[txt[i]];
      if (!gl) continue;
      if (w > 0) w += 1;
      w += gl[0].length;
    }
    return w;
  }
  function dibTexto3x5(ctx, txt, x, y, col) {
    let cx = x;
    for (let i = 0; i < txt.length; i++) {
      const gl = FUENTE_3X5[txt[i]];
      if (!gl) continue;
      for (let j = 0; j < gl.length; j++) {
        for (let k = 0; k < gl[j].length; k++) {
          if (gl[j][k] === "1") px(ctx, col, cx + k, y + j);
        }
      }
      cx += gl[0].length + 1;
    }
  }

  // Bicho del bug (10x8, verde con patitas, 2 fotogramas)
  function hacerBicho(filas) {
    const col = { o: "#2a1f24", G: "#7ef05c", g: "#3fa832", d: "#256e20", e: "#fff6c4" };
    return lienzo(10, 8, (ctx) => {
      filas.forEach((f, y) => {
        for (let x = 0; x < 10; x++) if (col[f[x]]) px(ctx, col[f[x]], x, y);
      });
    });
  }
  const SPR_BICHO = [
    hacerBicho([
      "..o....o..", "..oooooo..", ".oGggggGo.", "oGegddgeGo",
      "oggggggggo", ".oooooooo.", "o.o.oo.o.o", "o........o"
    ]),
    hacerBicho([
      ".o......o.", "..oooooo..", ".oGggggGo.", "oGegddgeGo",
      "oggggggggo", ".oooooooo.", ".o.o..o.o.", "..o....o.."
    ])
  ];

  // Planta de la semana en maceta grande (18x26)
  function hacerPlantaSem(etapa, mustia) {
    return lienzo(18, 26, (ctx) => {
      // Maceta grande de terracota
      px(ctx, "#2a1f24", 2, 16, 14, 3);
      px(ctx, "#d87d4a", 3, 17, 12, 2);
      px(ctx, "#ec9964", 3, 17, 12, 1);
      px(ctx, "#2a1f24", 3, 19, 12, 7);
      px(ctx, "#b95e33", 4, 19, 10, 6);
      px(ctx, "#994825", 4, 21, 10, 1);
      px(ctx, "#8c3f20", 4, 24, 10, 1);
      px(ctx, "#523524", 4, 16, 10, 1);
      if (mustia) {
        // Tallo caído y hojas marrones mustias + hojas caídas en el suelo
        px(ctx, "#6b4c2e", 8, 12, 2, 5);
        px(ctx, "#8c643c", 4, 13, 5, 2); px(ctx, "#6b4c2e", 3, 14, 3, 2);
        px(ctx, "#8c643c", 10, 12, 4, 2); px(ctx, "#6b4c2e", 13, 13, 2, 2);
        if (etapa !== "pequena") {
          px(ctx, "#a3784a", 5, 10, 4, 2); px(ctx, "#8c643c", 10, 9, 4, 2);
          px(ctx, "#6b4c2e", 6, 8, 5, 2);
        }
        // Hojas caídas junto a la maceta
        px(ctx, "#8c643c", 0, 24, 3, 2); px(ctx, "#a3784a", 1, 24, 1, 1);
        px(ctx, "#8c643c", 15, 23, 3, 2); px(ctx, "#6b4c2e", 16, 24, 2, 1);
        px(ctx, "#a3784a", 1, 21, 2, 1);
        return;
      }
      if (etapa === "brote") {
        px(ctx, "#3f8f4a", 8, 13, 2, 4);
        px(ctx, "#62c468", 6, 12, 3, 2); px(ctx, "#7ee078", 10, 12, 3, 2);
        return;
      }
      if (etapa === "pequena") {
        px(ctx, "#2c6b37", 8, 11, 2, 6);
        px(ctx, "#3f8f4a", 5, 10, 8, 4);
        px(ctx, "#5cc063", 6, 9, 6, 3);
        px(ctx, "#7ee078", 7, 8, 3, 2);
        return;
      }
      if (etapa === "mediana") {
        px(ctx, "#2c6b37", 4, 8, 10, 8);
        px(ctx, "#3f8f4a", 3, 9, 12, 6);
        px(ctx, "#5cc063", 5, 6, 8, 5);
        px(ctx, "#7ee078", 6, 7, 3, 2); px(ctx, "#7ee078", 10, 9, 3, 2);
        return;
      }
      if (etapa === "grande") {
        px(ctx, "#255e30", 3, 5, 12, 11);
        px(ctx, "#3f8f4a", 2, 6, 14, 9);
        px(ctx, "#5cc063", 4, 3, 10, 6);
        px(ctx, "#7ee078", 6, 4, 4, 2); px(ctx, "#7ee078", 11, 7, 3, 2);
        // Flores de colores
        px(ctx, "#ff85b3", 4, 6, 2, 2); px(ctx, "#fff6c4", 5, 6, 1, 1);
        px(ctx, "#ffe259", 11, 5, 2, 2); px(ctx, "#ffffff", 11, 5, 1, 1);
        px(ctx, "#ffffff", 7, 10, 2, 2); px(ctx, "#ffe259", 8, 10, 1, 1);
        px(ctx, "#ff85b3", 12, 11, 2, 2);
        return;
      }
      // Enorme con flores y frutos
      px(ctx, "#20542a", 2, 2, 14, 14);
      px(ctx, "#378542", 1, 4, 16, 11);
      px(ctx, "#57b85e", 3, 1, 12, 7);
      px(ctx, "#7ee078", 5, 2, 5, 2); px(ctx, "#7ee078", 11, 4, 4, 2); px(ctx, "#7ee078", 2, 8, 3, 2);
      // Flores
      px(ctx, "#ff85b3", 3, 4, 2, 2); px(ctx, "#fff6c4", 4, 4, 1, 1);
      px(ctx, "#ffe259", 12, 3, 2, 2); px(ctx, "#ffffff", 13, 3, 1, 1);
      px(ctx, "#ffffff", 8, 2, 2, 2); px(ctx, "#ffe259", 8, 2, 1, 1);
      // Frutos rojos y naranjas
      px(ctx, "#e03e36", 5, 9, 2, 2); px(ctx, "#ff998a", 5, 9, 1, 1);
      px(ctx, "#ff8a26", 11, 8, 2, 2); px(ctx, "#ffd48a", 11, 8, 1, 1);
      px(ctx, "#e03e36", 8, 12, 2, 2); px(ctx, "#ff998a", 8, 12, 1, 1);
      px(ctx, "#ff8a26", 14, 10, 2, 2); px(ctx, "#ffd48a", 14, 10, 1, 1);
    });
  }
  const SPR_PLANTA_SEM = {
    brote: hacerPlantaSem("brote", false),
    pequena: hacerPlantaSem("pequena", false),
    mediana: hacerPlantaSem("mediana", false),
    grande: hacerPlantaSem("grande", false),
    enorme: hacerPlantaSem("enorme", false),
    mustiaP: hacerPlantaSem("pequena", true),
    mustiaG: hacerPlantaSem("grande", true)
  };

  // Tarta de cumpleaños (12x10, velas sin llama: la llama parpadea en dibujar)
  const SPR_TARTA = lienzo(12, 10, (ctx) => {
    // 3 velas
    px(ctx, "#5ee8ff", 3, 2, 1, 3); px(ctx, "#ff85b3", 6, 2, 1, 3); px(ctx, "#ffe259", 9, 2, 1, 3);
    // Bizcocho y glaseado
    px(ctx, "#2a1f24", 1, 4, 10, 6);
    px(ctx, "#fff6e5", 2, 5, 8, 4);
    px(ctx, "#ff85b3", 2, 5, 8, 2);
    px(ctx, "#ff85b3", 3, 7, 1, 1); px(ctx, "#ff85b3", 6, 7, 2, 1); px(ctx, "#ff85b3", 9, 7, 1, 1);
    px(ctx, "#e6c9a8", 2, 8, 8, 1);
    px(ctx, "#dfe5ec", 0, 9, 12, 1);
  });

  // Caja de pizza (10x5)
  const SPR_PIZZA_CAJA = lienzo(10, 5, (ctx) => {
    px(ctx, "#2a1f24", 0, 0, 10, 5);
    px(ctx, "#e8c690", 1, 1, 8, 2);
    px(ctx, "#cfa76e", 1, 3, 8, 1);
    px(ctx, "#c4333b", 4, 1, 2, 1);
    px(ctx, "#2f8a46", 3, 2, 1, 1); px(ctx, "#f2c230", 6, 2, 1, 1);
  });

  // Caja de mudanza de Vera (10x8)
  const SPR_CAJA_MUDANZA = lienzo(10, 8, (ctx) => {
    px(ctx, "#2a1f24", 0, 0, 10, 8);
    px(ctx, "#d4a36a", 1, 1, 8, 6);
    px(ctx, "#e3b982", 1, 1, 8, 2);
    px(ctx, "#b8844c", 1, 6, 8, 1);
    px(ctx, "#f2e5c6", 4, 1, 2, 3);
    px(ctx, "#7a5232", 2, 4, 2, 1); px(ctx, "#7a5232", 6, 4, 2, 1);
  });

  // Radio retro pixel (10x9 con antena) sobre la estantería del taller
  const SPR_RADIO = lienzo(10, 9, (ctx) => {
    // Antena
    px(ctx, "#9aa3b2", 8, 0, 1, 3); px(ctx, "#dfe5ec", 8, 0, 1, 1);
    // Carcasa
    px(ctx, "#2a1f24", 0, 3, 10, 6);
    px(ctx, "#523a2c", 1, 4, 8, 4);
    px(ctx, "#785742", 1, 4, 8, 1);
    // Altavoz izquierda
    px(ctx, "#2a1f24", 2, 5, 3, 2);
    px(ctx, "#9aa3b2", 2, 5, 1, 1); px(ctx, "#9aa3b2", 4, 5, 1, 1); px(ctx, "#9aa3b2", 3, 6, 1, 1);
    // Dial derecha
    px(ctx, "#dce9f5", 6, 5, 2, 1);
    px(ctx, "#e05a4a", 7, 5, 1, 1);
    px(ctx, "#cfd5df", 6, 7, 1, 1); px(ctx, "#cfd5df", 8, 7, 1, 1);
  });

  // Sprites de visitantes (cartero y repartidor de pizza)
  const SPR_CARTERO = spritesDe({ h: "#2b59a2", c: "#3b72c4", p: "#25344d", s: "#ecc09b", v: "#1b3a6e", m: "#9c5e2c", g: "#f2c230" }, "cartero");
  const SPR_REPARTIDOR = spritesDe({ h: "#c4333b", c: "#d93b42", p: "#2b3040", s: "#f0c39e", v: "#8f1f26", g: "#fff6c4" }, "repartidor");

  // Robot de limpieza redondo de diseño propio (12x10, 2 fotogramas de cepillos)
  function hacerRobot(fase) {
    return lienzo(12, 10, (ctx) => {
      // Cepillitos laterales alternos
      if (fase === 0) {
        px(ctx, "#5cc8e6", 0, 5, 1, 2); px(ctx, "#5cc8e6", 11, 4, 1, 2);
      } else {
        px(ctx, "#5cc8e6", 0, 4, 1, 2); px(ctx, "#5cc8e6", 11, 5, 1, 2);
      }
      // Contorno redondo
      px(ctx, "#2a1f24", 3, 1, 6, 8);
      px(ctx, "#2a1f24", 2, 2, 8, 6);
      px(ctx, "#2a1f24", 1, 3, 10, 4);
      // Carcasa superior perlada y borde inferior turquesa
      px(ctx, "#eef4f8", 3, 2, 6, 4);
      px(ctx, "#eef4f8", 2, 3, 8, 3);
      px(ctx, "#ffffff", 4, 2, 3, 1);
      px(ctx, "#b8c7d6", 3, 5, 6, 1);
      // Paragolpes turquesa inferior
      px(ctx, "#2e96ab", 2, 6, 8, 2);
      px(ctx, "#4cc5d6", 3, 6, 6, 1);
      // Anillo superior y LED verde de estado
      px(ctx, "#788a9c", 4, 3, 4, 2);
      px(ctx, "#3ee07a", 5, 3, 2, 2);
      px(ctx, "#c2ffd8", 5, 3, 1, 1);
    });
  }
  const SPR_ROBOT = [hacerRobot(0), hacerRobot(1)];

  // ---------------- Insignias (catálogo y sprites 16x16) ----------------
  function aGris(hex) {
    const n = parseInt(hex.slice(1), 16);
    const l = Math.round(((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) * 0.78 + 38);
    const v = Math.max(46, Math.min(188, l));
    return "#" + ((1 << 24) | (v << 16) | (v << 8) | v).toString(16).slice(1);
  }
  const CANDADO_7X8 = [
    "..ooo..",
    ".o...o.",
    ".o...o.",
    "ooooooo",
    "oLLLLLo",
    "oLLoLLo",
    "oLLoLLo",
    "ooooooo"
  ];
  function hacerInsignia(filas, pal, bloqueada) {
    return lienzo(16, 16, (ctx) => {
      for (let y = 0; y < 16; y++) {
        const f = filas[y] || "";
        for (let x = 0; x < 16; x++) {
          const ch = f[x];
          if (!ch || ch === "." || !pal[ch]) continue;
          const c = bloqueada ? (ch === "o" ? "#454a56" : aGris(pal[ch])) : pal[ch];
          px(ctx, c, x, y);
        }
      }
      if (bloqueada) {
        for (let y = 0; y < CANDADO_7X8.length; y++) {
          for (let x = 0; x < 7; x++) {
            const ch = CANDADO_7X8[y][x];
            if (ch === "o") px(ctx, "#2a1f24", 9 + x, 8 + y);
            else if (ch === "L") px(ctx, "#cfd5df", 9 + x, 8 + y);
          }
        }
      }
    });
  }
  const CATALOGO_INSIGNIAS = [
    {
      id: "fusiones-10", nombre: "10 fusiones", como: "Alcanzar 10 fusiones en la oficina.",
      pal: { o: "#2a1f24", g: "#2f8a46", G: "#6fd88b", y: "#f2c230", w: "#ffffff", b: "#1d5a33" },
      filas: [
        "....oooooooo....", "..ooGGGGGGGGoo..", ".oGGggggggggGGo.", ".oGgwwggggwwgGo.",
        "oGggwygGGgywggGo", "oGggwwggggwwggGo", "oGgggwwggwwgggGo", "oGggggwwwwggggGo",
        "oGgggggwwgggggGo", "oGgggggwwgggggGo", "oGgggggwwgggggGo", ".oGggggwwggggGo.",
        ".oGggbggggbggGo.", "..oobbbbbbbboo..", "....oooooooo....", "................"
      ]
    },
    {
      id: "fusiones-100", nombre: "100 fusiones", como: "Alcanzar 100 fusiones en la oficina.",
      pal: { o: "#2a1f24", y: "#f2c230", Y: "#fff3a6", d: "#c48a10", r: "#e03e52" },
      filas: [
        "...oooooooooo...", "..oYYYYYYYYYYo..", ".oooyyyyyyyyooo.", "oYyooyyYryyyooy.",
        "oYyooyyrrryyooy.", ".ooyoyyyryyyoyo.", "..oooyyyyyydooo.", "...ooyyyyyddoo..",
        "....ooyyyddoo...", ".....ooyddoo....", "......ooydo.....", "......ooydo.....",
        "....ooyyyyyoo...", "...oYYYYYYYYYo..", "...ooooooooooo..", "................"
      ]
    },
    {
      id: "nocturna", nombre: "Nocturna", como: "Una fusión entre las 0:00 y las 6:00.",
      pal: { o: "#2a1f24", n: "#253166", N: "#3b4c94", y: "#ffd84d", w: "#fff6c4" },
      filas: [
        "....oooooooo....", "..ooNNNNNNNNoo..", ".oNNnnnnnnnnNNo.", ".oNnnyyynnnwnNo.",
        "oNnnnyyynnnnnnNo", "oNnnnyynnnnwnnNo", "oNnnnyynnnnnnnNo", "oNnnnyynnnnnnnNo",
        "oNnnnyyynnnwnnNo", "oNnnnnyyyynnnnNo", "oNnnnnnyyyyyynNo", ".oNnnnnnyyynnNo.",
        ".oNnnnnnnnnnnNo.", "..oonnnnnnnnoo..", "....oooooooo....", "................"
      ]
    },
    {
      id: "bit-feliz", nombre: "Bit feliz", como: "Acariciar a Bit 10 veces.",
      pal: { o: "#2a1f24", q: "#6b6577", n: "#24212a", b: "#4a4655", k: "#e88aa8", g: "#8a8794", p: "#e8437a", w: "#ff9bb8", e: "#d8e85a" },
      filas: [
        ".........oo.oo..", "..qq....opwpppo.", ".qnnq..oppppppo.", ".qnbnqq.oppppo..",
        ".qnnbbnqq.oopo..", ".qnnnnnnnnq.....", ".qnennnnnenq....", "gqnnnkknnnnqg...",
        "..qnnnnknnnq....", "..qqnnnnnnqq....", "...qnbnnbnq.....", "...qnnnnnnq.....",
        "....qqqqqq......", "................", "................", "................"
      ]
    },
    {
      id: "cafe-100", nombre: "100 cafés", como: "Servir 100 cafés en la oficina.",
      pal: { o: "#2a1f24", s: "#8ecae6", w: "#ffffff", g: "#d8e0e8", c: "#6b3e22", y: "#f2c230" },
      filas: [
        ".....s...s......", "....s...s.......", ".....s...s......", "................",
        "..oooooooooo....", ".ooccccccccoo...", ".owwwwwwwwwwwoo.", ".owwwwwwwwwwowwo",
        ".owwwwwwywwwowwo", ".owwwwwyyywwowwo", ".owwwwwwywwwwoo.", ".oggggggggggo...",
        "..oggggggggo....", "..oooooooooo....", ".oooooooooooo...", "................"
      ]
    },
    {
      id: "cumple", nombre: "Cumpleaños", como: "Celebrar un cumpleaños.",
      pal: { o: "#2a1f24", f: "#ffe047", r: "#ff6b35", b: "#5ee8ff", p: "#ff85b3", c: "#fff6e5", m: "#c97448" },
      filas: [
        "....f...f...f...", "....r...r...r...", "....b...p...b...", "....b...p...b...",
        "..oooooooooooo..", ".oppppppppppppo.", ".oppppppppppppo.", ".ocpccppccppcco.",
        ".occcccccccccco.", ".ommmmmmmmmmmmo.", ".occcccccccccco.", ".ommmmmmmmmmmmo.",
        ".oooooooooooooo.", "oooooooooooooooo", "................", "................"
      ]
    },
    {
      id: "racha-5", nombre: "Racha de 5", como: "5 días seguidos con alguna fusión.",
      pal: { o: "#2a1f24", r: "#e84a27", n: "#ff9429", y: "#fff066", w: "#ffffff" },
      filas: [
        ".......oo.......", "......orro......", ".....orrrro.....", ".....orrnro.....",
        "....orrrnnro....", "...orrrnnnrro...", "..orrrnnynnrro..", "..orrnnyyynrro..",
        "..orrnyywyynro..", "..orrnyywyynro..", "..orrnnyyynrro..", "...orrrnnnrro...",
        "....orrrrrro....", ".....oooooo.....", "................", "................"
      ]
    },
    {
      id: "bit-cazador", nombre: "Gato cazador", como: "Que Bit cace 10 bichos.",
      pal: { o: "#2a1f24", q: "#6b6577", n: "#24212a", b: "#4a4655", p: "#e88aa8", w: "#8a8794", g: "#3fa832", G: "#7ef05c", d: "#256e20", y: "#fff6c4", e: "#d8e85a" },
      filas: [
        "..qq....qq......", ".qnnqqqqnnq.....", ".qnnbbbbnnq.....", ".qnnnnnnnnq.....",
        ".qnennnnenq.....", "wqnnnppnnnqw....", "..qnnnnnnq......", "...qqqqqq.......",
        "........o...o...", ".......ooooooo..", "..qqq.oGggggGGo.", ".qnbqqoGygdgyGo.",
        ".qnnq.ogggggggo.", "..qq...ooooooo..", "......o.o.o.o.o.", "................"
      ]
    }
  ];
  const SPR_INSIGNIAS = {};
  for (const ins of CATALOGO_INSIGNIAS) {
    SPR_INSIGNIAS[ins.id] = {
      ganada: hacerInsignia(ins.filas, ins.pal, false),
      bloqueada: hacerInsignia(ins.filas, ins.pal, true)
    };
  }

  // ---------------- Personajes ----------------
  const mapa = $("juego");
  mapa.width = W;
  mapa.height = H;
  const g = mapa.getContext("2d");
  g.imageSmoothingEnabled = false;
  const actores = PERSONAS.map((p, idx) => {
    const ps = PUESTO_POR_DUENIO[p.id];
    const sitio = { x: ps.asiento.x, y: ps.asiento.y, mira: ps.asiento.mira, sentado: true, fx: ps.asiento.fx, fy: ps.asiento.fy };
    const sitioDestino = { tx: sitio.x, ty: sitio.y, mira: sitio.mira, clave: "sitio", sentarse: sitio.sentado, fx: sitio.fx, fy: sitio.fy };
    const esRober = p.id === "Rober";
    return {
      p, spr: spritesDe(p.pal, p.extra), sitio, sitioDestino,
      x: sitio.fx, y: sitio.fy, dir: sitio.mira,
      vel: 26 + (PERSONAS.length > 1 ? (idx / (PERSONAS.length - 1)) * 12 : 0) + Math.random() * 2,
      ruta: [],
      rutaDist: 0,
      actividad: esRober ? "sitio" : "pausaCorta",
      ultimaActividad: "sitio",
      metaDestino: null,
      espera: esRober ? 20 + Math.random() * 30 : 0.6 + Math.random() * 4,
      charla: null,
      picarPar: null,
      snack: null,
      comida: null,
      conCompra: null,
      sillonIdx: null,
      masajeCooldown: 0,
      banoIdx: null,
      enBanoVis: false,
      puestoLibreId: null,
      puestoLibreIdx: null,
      puestoLibreCooldown: 0,
      prisa: false,
      conTaza: 0,
      proxCafe: 60 + Math.random() * 60,
      giro: 8 + Math.random() * 7,
      salto: 0,
      proxSalto: 30 + Math.random() * 30,
      estira: 0,
      proxEstira: 45 + Math.random() * 45,
      subidaNivel: 0,
      persiguiendo: null,
      atrapandoBicho: null,
      metaCumple: null,
      metaDisco: null,
      conPizza: 0,
      pizzaCooldown: 0,
      reserva: null,
      reservaExtra: null,
      visitaSala: null,
      ultUbicacionClave: "",
      fase: Math.random() * 100,
      paso: 0,
      destino: sitioDestino
    };
  });
  const porId = Object.fromEntries(actores.map((a) => [a.p.id, a]));
  const centro = (tx, ty) => ({ x: tx * TS + 8, y: ty * TS + 15 });
  const casilla = (a) => ({ x: Math.max(0, Math.min(COLS - 1, Math.floor(a.x / TS))), y: Math.max(0, Math.min(ROWS - 1, Math.floor((a.y - 1) / TS))) });
  let seqDestino = 0;

  // Ronda nocturna de Rober con linterna (recorre puestos, servidores, comedor, baños, descanso, recepción y vuelve a su puesto)
  const ROBER_ASIENTO = PUESTO_ROBER ? PUESTO_ROBER.asiento : { x: SALA_PUESTOS.x0 + 1, y: SALA_PUESTOS.y0 + 3 };
  const ULTIMA_FILA_PASO = PUESTOS_FILAS[PUESTOS_FILAS.length - 1] + 2;
  const RUTA_RONDA = [
    { x: ROBER_ASIENTO.x, y: ROBER_ASIENTO.y + 1, pausa: 0, mira: "left" },
    { x: SALA_PUESTOS.x0 + 5, y: ROBER_ASIENTO.y + 1, pausa: 0.4, mira: "down" },
    { x: SALA_PUESTOS.x0 + 5, y: ULTIMA_FILA_PASO, pausa: 0.5, mira: "right" },
    { x: SALA_PUESTOS.x0 + 19, y: ULTIMA_FILA_PASO, pausa: 0.5, mira: "up" },
    { x: SALA_PUESTOS.x1 + 2, y: ULTIMA_FILA_PASO, pausa: 0, mira: "up" },
    { x: SALA_PUESTOS.x1 + 2, y: SALA_SERVIDORES.y0 + 2, pausa: 0, mira: "right" },
    { x: SALA_SERVIDORES.x0 + 4, y: SALA_SERVIDORES.y0 + 2, pausa: 0.6, mira: "up" },
    { x: SALA_SERVIDORES.x0 + 11, y: SALA_SERVIDORES.y0 + 3, pausa: 0.6, mira: "down" },
    { x: SALA_PUESTOS.x1 + 2, y: SALA_SERVIDORES.y0 + 3, pausa: 0, mira: "down" },
    { x: SALA_PUESTOS.x1 + 2, y: COMEDOR_PUERTA_OESTE_Y, pausa: 0, mira: "right" },
    { x: SALA_COMEDOR.x0 + 4, y: COMEDOR_PUERTA_OESTE_Y, pausa: 0.5, mira: "up" },
    { x: SALA_COMEDOR.x0 + 11, y: COMEDOR_PUERTA_OESTE_Y, pausa: 0.6, mira: "up" },
    { x: SALA_PUESTOS.x1 + 2, y: COMEDOR_PUERTA_OESTE_Y + 1, pausa: 0, mira: "down" },
    { x: SALA_PUESTOS.x1 + 2, y: SALA_DESCANSO.y0 - 1, pausa: 0.4, mira: "right" },
    { x: BANOS_CABINAS[0].puerta.x, y: BANOS_CABINAS[0].puerta.y - 1, pausa: 0.5, mira: "down" },
    { x: BANOS_CABINAS[1].puerta.x, y: BANOS_CABINAS[1].puerta.y - 1, pausa: 0.5, mira: "down" },
    { x: SALA_DESCANSO.x1 + 2, y: SALA_DESCANSO.y0 - 1, pausa: 0, mira: "down" },
    { x: SALA_DESCANSO.x0 + 11, y: SALA_DESCANSO.y0 + 3, pausa: 0.6, mira: "down" },
    { x: SALA_DESCANSO.x0 + 4, y: SALA_DESCANSO.y0 + 3, pausa: 0.6, mira: "up" },
    { x: SALA_RECEPCION.x1 + 2, y: SALA_DESCANSO.y0 + 3, pausa: 0, mira: "left" },
    { x: PUERTA_CALLE.x0, y: MOSTRADOR_RECEP.y + 2, pausa: 0.5, mira: "up" },
    { x: PUERTA_CALLE.x0, y: ENTRADA.y, pausa: 0.8, mira: "down" },
    { x: SALA_RECEPCION.x1 + 1, y: MOSTRADOR_RECEP.y + 2, pausa: 0, mira: "up" },
    { x: SALA_RECEPCION.x1 + 1, y: SALA_PUESTOS.y1 + 1, pausa: 0, mira: "left" },
    { x: ROBER_ASIENTO.x, y: ROBER_ASIENTO.y, pausa: 0, mira: "up" }
  ];
  const roberRonda = { activa: false, idx: 0, pausa: 0, prox: 10 + Math.random() * 10, meta: null };

  // Llegada de Vera el primer día con caja de mudanza
  const VERA_CLAVE = "alffer-vera-llego";
  let veraPrimeraVez = false;
  try {
    if (!localStorage.getItem(VERA_CLAVE)) {
      veraPrimeraVez = true;
      localStorage.setItem(VERA_CLAVE, "1");
    }
  } catch (e) { veraPrimeraVez = false; }
  const veraMudanza = { activa: veraPrimeraVez, fase: reduce ? "corazon" : "caminando", corazon: reduce ? 4.5 : 0, meta: null };
  if (veraMudanza.activa && porId.Vera && !reduce) {
    const v = porId.Vera;
    v.x = (PUERTA_CALLE.x0 + 1) * TS;
    v.y = (ROWS - 1) * TS + 10;
    v.dir = "up";
    v.actividad = "sitio";
    v.destino = null;
    veraMudanza.meta = { tx: v.sitio.x, ty: v.sitio.y, mira: v.sitio.mira, clave: "vera-mudanza", sentarse: v.sitio.sentado, fx: v.sitio.fx, fy: v.sitio.fy };
  } else if (veraMudanza.activa && reduce) {
    setTimeout(() => { veraMudanza.activa = false; veraMudanza.corazon = 0; dibujar(0); }, 4500);
  }

  // Registro de casillas reservadas como destino para no pisarse (permite reserva principal + reserva extra para el asiento del comedor)
  const reservas = new Map();
  const sillonCooldown = [0, 0, 0];
  const sillonOcupado = [false, false, false];
  const puestoLibreCooldown = SITIOS_PUESTO_LIBRE.map(() => 0);
  function claveCasilla(x, y) { return x + "," + y; }
  function estaReservada(x, y, porQuien) {
    const duenio = reservas.get(claveCasilla(x, y));
    return !!duenio && duenio !== porQuien;
  }
  function liberarSoloPrincipal(a) {
    if (!a.reserva) return;
    if (reservas.get(a.reserva) === a.p.id && a.reservaExtra !== a.reserva) reservas.delete(a.reserva);
    a.reserva = null;
  }
  function liberarReservaExtra(a) {
    if (!a.reservaExtra) return;
    if (reservas.get(a.reservaExtra) === a.p.id && a.reserva !== a.reservaExtra) reservas.delete(a.reservaExtra);
    a.reservaExtra = null;
  }
  function liberarReserva(a) {
    liberarSoloPrincipal(a);
    liberarReservaExtra(a);
  }
  function reservar(a, x, y, mantenerExtra) {
    const c = claveCasilla(x, y);
    if (!mantenerExtra && a.reservaExtra && a.reservaExtra !== c) liberarReservaExtra(a);
    if (a.reserva === c) return true;
    if (estaReservada(x, y, a.p.id)) return false;
    liberarSoloPrincipal(a);
    reservas.set(c, a.p.id);
    a.reserva = c;
    if (a.reservaExtra === c) a.reservaExtra = null;
    return true;
  }
  function reservarExtra(a, x, y) {
    const c = claveCasilla(x, y);
    if (a.reservaExtra === c) return true;
    if (estaReservada(x, y, a.p.id)) return false;
    liberarReservaExtra(a);
    reservas.set(c, a.p.id);
    a.reservaExtra = c;
    return true;
  }
  for (const a of actores) reservar(a, a.sitio.x, a.sitio.y);

  function elegirAlAzar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function barajar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  const TOTAL_CELDAS = COLS * ROWS;
  const bfsPrev = new Int32Array(TOTAL_CELDAS);
  const bfsCola = new Int32Array(TOTAL_CELDAS);
  const bfsVis = new Uint32Array(TOTAL_CELDAS);
  const bfsDist = new Int16Array(TOTAL_CELDAS);
  let bfsGen = 0;
  const REV_OFFSETS = [[1, "left"], [-1, "right"], [2, "left"], [-2, "right"]];
  const ADY_5 = [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]];

  function camino(desde, hasta) {
    if (desde.x < 0 || desde.y < 0 || desde.x >= COLS || desde.y >= ROWS) return null;
    if (hasta.x < 0 || hasta.y < 0 || hasta.x >= COLS || hasta.y >= ROWS) return null;
    const ini = desde.y * COLS + desde.x;
    const fin = hasta.y * COLS + hasta.x;
    if (ini === fin) return [{ x: desde.x, y: desde.y }];
    bfsGen += 1;
    if (bfsGen === 0xffffffff) { bfsVis.fill(0); bfsGen = 1; }
    const gen = bfsGen;
    bfsVis[ini] = gen;
    bfsPrev[ini] = -1;
    let head = 0, tail = 0;
    bfsCola[tail++] = ini;
    while (head < tail) {
      const idx = bfsCola[head++];
      if (idx === fin) break;
      const cx = idx % COLS, cy = (idx - cx) / COLS;
      const origBloq = bloqueado[cy][cx];
      if (cx + 1 < COLS) {
        const ni = idx + 1;
        if (bfsVis[ni] !== gen && (!bloqueado[cy][cx + 1] || (ni === fin && !origBloq))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cx > 0) {
        const ni = idx - 1;
        if (bfsVis[ni] !== gen && (!bloqueado[cy][cx - 1] || (ni === fin && !origBloq))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cy + 1 < ROWS) {
        const ni = idx + COLS;
        if (bfsVis[ni] !== gen && (!bloqueado[cy + 1][cx] || (ni === fin && !origBloq))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cy > 0) {
        const ni = idx - COLS;
        if (bfsVis[ni] !== gen && (!bloqueado[cy - 1][cx] || (ni === fin && !origBloq))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
    }
    if (bfsVis[fin] !== gen) return null;
    const out = [];
    for (let cur = fin; cur !== -1; cur = bfsPrev[cur]) {
      const x = cur % COLS;
      out.push({ x, y: (cur - x) / COLS });
    }
    out.reverse();
    return out;
  }

  function destinoDe(a) {
    if (!reduce) {
      if (a.p.id === "Vera" && veraMudanza.activa && veraMudanza.meta) {
        return veraMudanza.meta;
      }
      if (a.atrapandoBicho && a.atrapandoBicho.meta) return a.atrapandoBicho.meta;
      if (cumpleFiesta.activa && a.metaCumple) return a.metaCumple;
      if (disco.activa && a.metaDisco && estadoSoloDe(a.p.id) !== "trabajando") return a.metaDisco;
      if (a.p.id === "Rober" && roberRonda.activa && roberRonda.meta) return roberRonda.meta;
    }
    const e = estadoSoloDe(a.p.id);
    if (e === "revisando") {
      if (a.destino && a.destino.esRevision && a.destino.visita === a.p.visita &&
          !bloqueado[a.destino.ty][a.destino.tx] && !estaReservada(a.destino.tx, a.destino.ty, a.p.id)) {
        return a.destino;
      }
      const otro = porId[a.p.visita];
      if (otro && otro !== a) {
        const s = otro.sitio;
        for (let i = 0; i < REV_OFFSETS.length; i++) {
          const dx = REV_OFFSETS[i][0], mira = REV_OFFSETS[i][1];
          const x = s.x + dx, y = s.y;
          if (x > 0 && x < COLS - 1 && !bloqueado[y][x] && !estaReservada(x, y, a.p.id)) {
            return { tx: x, ty: y, mira, clave: "rev-" + x + "-" + y, sentarse: false, esRevision: true, visita: a.p.visita };
          }
        }
      }
    }
    if (!reduce) {
      if (e === "trabajando" && a.actividad === "cafeTrabajo" && a.metaDestino) return a.metaDestino;
      if (esVidaLibre(e)) {
        if (a.metaDestino) return a.metaDestino;
        if (a.actividad === "pausaCorta" && a.destino) return a.destino;
      }
    }
    return a.sitioDestino;
  }

  function calcularDistanciaRuta(x0, y0, ruta) {
    let total = 0, ax = x0, ay = y0;
    for (let i = 0; i < ruta.length; i++) {
      const pt = ruta[i];
      total += Math.hypot(pt.x - ax, pt.y - ay);
      ax = pt.x; ay = pt.y;
    }
    return total;
  }

  function irA(a, d) {
    if (!reservar(a, d.tx, d.ty, Boolean(d.mantenerExtra))) liberarSoloPrincipal(a);
    const cs = casilla(a);
    const ruta = camino(cs, { x: d.tx, y: d.ty }) || [];
    a.ruta = ruta.slice(1).map((c) => centro(c.x, c.y));
    const cIni = centro(cs.x, cs.y);
    const enInterior = cs.x >= 1 && cs.x < COLS - 1 && cs.y >= 2 && cs.y < ROWS - 1;
    if ((Math.abs(a.x - cIni.x) > 0.5 || Math.abs(a.y - cIni.y) > 0.5) && (!bloqueado[cs.y][cs.x] || enInterior)) {
      const sig = a.ruta[0];
      const mismaRecta = sig && (
        (Math.abs(sig.y - cIni.y) < 0.5 && Math.abs(a.y - cIni.y) <= 0.5) ||
        (Math.abs(sig.x - cIni.x) < 0.5 && Math.abs(a.x - cIni.x) <= 0.5)
      );
      if (!mismaRecta) a.ruta.unshift(cIni);
    }
    if (d.sentarse) {
      const fx = typeof d.fx === "number" ? d.fx : a.sitio.fx;
      const fy = typeof d.fy === "number" ? d.fy : a.sitio.fy;
      a.ruta.push({ x: fx, y: fy });
    }
    a.rutaDist = calcularDistanciaRuta(a.x, a.y, a.ruta);
    a.destino = d;
    if (reduce) {
      const fin = a.ruta[a.ruta.length - 1];
      if (fin) { a.x = fin.x; a.y = fin.y; }
      a.ruta = [];
      a.rutaDist = 0;
      a.dir = d.mira;
    } else if (!a.ruta.length) {
      a.dir = d.mira;
    }
    if (seleccion === a.p.id) pintarDialogo(false);
  }

  function ponerPausaCorta(a, detener) {
    a.actividad = "pausaCorta";
    a.visitaSala = null;
    a.espera = 0.5 + Math.random();
    if (detener && a.ruta.length) {
      a.ruta = [];
      a.rutaDist = 0;
      const cs = casilla(a);
      if (!bloqueado[cs.y][cs.x]) {
        if (!reservar(a, cs.x, cs.y)) liberarReserva(a);
        a.metaDestino = { tx: cs.x, ty: cs.y, mira: a.dir, clave: "pausa-" + (++seqDestino), sentarse: false };
        a.destino = a.metaDestino;
      } else {
        liberarReserva(a);
      }
    }
  }

  function esActividadSala(act) {
    return act === "comer" || act === "masaje" || act === "sofa" || act === "bebidas" || act === "snacks" || act === "recreativa" || act === "chimenea" || act === "bano" || act === "puestoLibre";
  }

  function casillaConGato(tx, ty) {
    if (!gato) return false;
    const cg = casilla(gato);
    if (cg.x === tx && cg.y === ty) return true;
    if (gato.ruta.length) {
      const ult = gato.ruta[gato.ruta.length - 1];
      if (Math.floor(ult.x / TS) === tx && Math.floor((ult.y - 1) / TS) === ty) return true;
    }
    return false;
  }

  function soltarActividad(a) {
    if (a.charla) terminarCharla(a);
    if (a.picarPar) terminarPicarPar(a, false);
    if (a.sillonIdx !== null) {
      sillonCooldown[a.sillonIdx] = 3;
      if (a.actividad === "masaje" && !a.ruta.length) a.masajeCooldown = Math.max(a.masajeCooldown, 45);
      a.sillonIdx = null;
    }
    if (a.puestoLibreIdx !== null) {
      puestoLibreCooldown[a.puestoLibreIdx] = 3;
      if (a.actividad === "puestoLibre" && !a.ruta.length) a.puestoLibreCooldown = Math.max(a.puestoLibreCooldown, 40);
      a.puestoLibreIdx = null;
      a.puestoLibreId = null;
    }
    a.banoIdx = null;
    a.comida = null;
    a.snack = null;
    a.conCompra = null;
    a.persiguiendo = null;
    a.visitaSala = null;
    liberarReserva(a);
    a.metaDestino = null;
  }

  function intentarCafe(a, actividad, duracion) {
    const libres = CAFETERA.filter((c) => !bloqueado[c.y][c.x] && !estaReservada(c.x, c.y, a.p.id));
    if (!libres.length) return false;
    const c = elegirAlAzar(libres);
    if (!reservar(a, c.x, c.y)) return false;
    a.actividad = actividad;
    a.ultimaActividad = "cafe";
    a.metaDestino = { tx: c.x, ty: c.y, mira: c.mira, clave: actividad + "-" + (++seqDestino), sentarse: false };
    a.espera = duracion;
    return true;
  }

  function intentarComer(a) {
    const asientos = SITIOS_MESA.filter((s) => !estaReservada(s.x, s.y, a.p.id));
    if (!asientos.length) return false;
    const barras = SITIOS_BARRA.filter((b) => !bloqueado[b.y][b.x] && !estaReservada(b.x, b.y, a.p.id));
    if (!barras.length) return false;
    const asiento = elegirAlAzar(asientos);
    const barra = elegirAlAzar(barras);
    if (!reservarExtra(a, asiento.x, asiento.y)) return false;
    if (!reservar(a, barra.x, barra.y, true)) { liberarReservaExtra(a); return false; }
    a.actividad = "comer";
    a.ultimaActividad = "comer";
    a.comida = { fase: "barra", asiento, duracion: 0, esCompra: false, tipoCompra: null };
    a.metaDestino = { tx: barra.x, ty: barra.y, mira: barra.mira, clave: "comer-barra-" + (++seqDestino), sentarse: false, mantenerExtra: true };
    a.espera = 2 + Math.random() * 2;
    return true;
  }

  function intentarMasaje(a) {
    if (a.masajeCooldown > 0) return false;
    const libres = [];
    for (let i = 0; i < SITIOS_MASAJE.length; i++) {
      const s = SITIOS_MASAJE[i];
      if (sillonCooldown[i] <= 0 && !estaReservada(s.x, s.y, a.p.id)) libres.push(i);
    }
    if (!libres.length) return false;
    const idx = elegirAlAzar(libres);
    const s = SITIOS_MASAJE[idx];
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "masaje";
    a.ultimaActividad = "masaje";
    a.sillonIdx = idx;
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, fx: s.fx, fy: s.fy, sentarse: true, tipoAsiento: "masaje", clave: "masaje-" + (++seqDestino) };
    a.espera = 60 + Math.random() * 120;
    return true;
  }

  function intentarSofa(a, tipoCompra) {
    const libres = SITIOS_SOFA.filter((s) => !estaReservada(s.x, s.y, a.p.id) && !casillaConGato(s.x, s.y));
    if (!libres.length) return false;
    const s = elegirAlAzar(libres);
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "sofa";
    a.ultimaActividad = "sofa";
    a.conCompra = tipoCompra ? { tipo: tipoCompra } : null;
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, fx: s.fx, fy: s.fy, sentarse: true, tipoAsiento: "sofa", clave: "sofa-" + (++seqDestino) };
    a.espera = 45 + Math.random() * 75;
    return true;
  }

  function intentarVendingSala(a, tipo) {
    const s = tipo === "bebidas" ? SITIO_BEBIDAS : SITIO_SNACKS;
    if (bloqueado[s.y][s.x] || !reservar(a, s.x, s.y)) return false;
    a.actividad = tipo;
    a.ultimaActividad = tipo;
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, clave: tipo + "-" + (++seqDestino), sentarse: false };
    a.espera = 3.5 + Math.random() * 2.5;
    a.snack = { tipo: tipo === "bebidas" ? "lata" : "galleta", pedido: false, listo: 1.05, maquina: tipo };
    return true;
  }

  function intentarRecreativa(a) {
    const libres = SITIOS_RECREATIVA.filter((s) => !bloqueado[s.y][s.x] && !estaReservada(s.x, s.y, a.p.id));
    if (!libres.length) return false;
    const s = elegirAlAzar(libres);
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "recreativa";
    a.ultimaActividad = "recreativa";
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, clave: "recreativa-" + (++seqDestino), sentarse: false };
    a.espera = 45 + Math.random() * 75;
    return true;
  }

  function intentarChimenea(a) {
    const libres = SITIOS_CHIMENEA.filter((s) => !bloqueado[s.y][s.x] && !estaReservada(s.x, s.y, a.p.id));
    if (!libres.length) return false;
    const s = elegirAlAzar(libres);
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "chimenea";
    a.ultimaActividad = "chimenea";
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, clave: "chimenea-" + (++seqDestino), sentarse: false };
    a.espera = 30 + Math.random() * 60;
    return true;
  }

  function banoOcupadoPorOtro(banoIdx, a) {
    const s = SITIOS_BANO[banoIdx];
    const cab = BANOS_CABINAS[banoIdx];
    if (!s || !cab) return true;
    if (estaReservada(s.x, s.y, a.p.id)) return true;
    for (let i = 0; i < actores.length; i++) {
      const o = actores[i];
      if (o === a) continue;
      if (o.banoIdx === banoIdx) return true;
      const tx = Math.floor(o.x / TS), ty = Math.floor((o.y - 1) / TS);
      if (tx > cab.x0 && tx < cab.x1 && ty > cab.y0 && ty < cab.y1) return true;
    }
    return false;
  }

  function intentarBano(a) {
    if (reduce) return false;
    const libres = [];
    for (let i = 0; i < SITIOS_BANO.length; i++) {
      const s = SITIOS_BANO[i];
      if (!bloqueado[s.y][s.x] && !banoOcupadoPorOtro(i, a)) libres.push(i);
    }
    if (!libres.length) return false;
    const idx = elegirAlAzar(libres);
    const s = SITIOS_BANO[idx];
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "bano";
    a.ultimaActividad = "bano";
    a.banoIdx = idx;
    a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, clave: "bano-" + idx + "-" + (++seqDestino), sentarse: false, banoIdx: idx };
    a.espera = 10 + Math.random() * 15;
    return true;
  }

  function intentarPuestoLibre(a) {
    if (reduce || a.puestoLibreCooldown > 0) return false;
    let ocupados = 0;
    for (let i = 0; i < actores.length; i++) {
      if (actores[i] !== a && actores[i].actividad === "puestoLibre") ocupados += 1;
    }
    if (ocupados >= SITIOS_PUESTO_LIBRE.length) return false;
    const libres = [];
    for (let i = 0; i < SITIOS_PUESTO_LIBRE.length; i++) {
      const s = SITIOS_PUESTO_LIBRE[i];
      if (puestoLibreCooldown[i] <= 0 && !bloqueado[s.y][s.x] && !estaReservada(s.x, s.y, a.p.id) && !casillaConGato(s.x, s.y)) {
        libres.push(i);
      }
    }
    if (!libres.length) return false;
    const idx = elegirAlAzar(libres);
    const s = SITIOS_PUESTO_LIBRE[idx];
    if (!reservar(a, s.x, s.y)) return false;
    a.actividad = "puestoLibre";
    a.ultimaActividad = "puestoLibre";
    a.puestoLibreId = s.puestoId;
    a.puestoLibreIdx = idx;
    a.metaDestino = {
      tx: s.x, ty: s.y, mira: s.mira, fx: s.fx, fy: s.fy,
      sentarse: true, tipoAsiento: "puestoLibre", puestoId: s.puestoId,
      clave: "puestoLibre-" + s.puestoId + "-" + (++seqDestino)
    };
    a.espera = 45 + Math.random() * 75;
    return true;
  }

  function llevarCompraASiento(a, tipoCompra) {
    const primeroSofa = Math.random() < 0.5;
    const probarMesa = () => {
      const libres = SITIOS_MESA.filter((s) => !estaReservada(s.x, s.y, a.p.id));
      if (!libres.length) return false;
      const s = elegirAlAzar(libres);
      if (!reservar(a, s.x, s.y)) return false;
      const dur = 45 + Math.random() * 75;
      a.actividad = "comer";
      a.ultimaActividad = "comer";
      a.conCompra = { tipo: tipoCompra };
      a.comida = { fase: "mesa", asiento: s, duracion: dur, esCompra: true, tipoCompra };
      a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, fx: s.fx, fy: s.fy, sentarse: true, tipoAsiento: "mesa", clave: "comer-mesa-" + (++seqDestino) };
      a.espera = dur;
      return true;
    };
    if (primeroSofa) return intentarSofa(a, tipoCompra) || probarMesa();
    return probarMesa() || intentarSofa(a, tipoCompra);
  }

  const ROBER_SALAS = ["comer", "comer", "masaje", "masaje", "sofa", "chimenea", "bebidas", "snacks", "recreativa", "bano"];
  function elegirDescansoRober(a) {
    const orden = barajar(ROBER_SALAS);
    for (let i = 0; i < orden.length; i++) {
      const tipo = orden[i];
      if (tipo === "comer" && intentarComer(a)) return true;
      if (tipo === "masaje" && intentarMasaje(a)) return true;
      if (tipo === "sofa" && intentarSofa(a, null)) return true;
      if (tipo === "chimenea" && intentarChimenea(a)) return true;
      if (tipo === "bebidas" && intentarVendingSala(a, "bebidas")) return true;
      if (tipo === "snacks" && intentarVendingSala(a, "snacks")) return true;
      if (tipo === "recreativa" && intentarRecreativa(a)) return true;
      if (tipo === "bano" && intentarBano(a)) return true;
    }
    return false;
  }

  function terminarActividadSala(a, esRober) {
    if (a.actividad === "comer") {
      if (a.comida && a.comida.fase === "barra") {
        const asiento = a.comida.asiento;
        const dur = 60 + Math.random() * 120;
        a.comida.fase = "mesa";
        a.comida.duracion = dur;
        a.metaDestino = { tx: asiento.x, ty: asiento.y, mira: asiento.mira, fx: asiento.fx, fy: asiento.fy, sentarse: true, tipoAsiento: "mesa", clave: "comer-mesa-" + (++seqDestino) };
        a.espera = dur;
        if (seleccion === a.p.id) pintarDialogo(false);
        return true;
      }
      a.comida = null;
      a.conCompra = null;
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "masaje") {
      if (a.sillonIdx !== null) {
        sillonCooldown[a.sillonIdx] = 3;
        a.sillonIdx = null;
      }
      a.masajeCooldown = 45;
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "sofa") {
      a.conCompra = null;
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "bebidas" || a.actividad === "snacks") {
      const tipoCompra = a.snack ? a.snack.tipo : (a.actividad === "bebidas" ? "lata" : "galleta");
      a.snack = null;
      if (llevarCompraASiento(a, tipoCompra)) {
        if (seleccion === a.p.id) pintarDialogo(false);
        return true;
      }
      a.actividad = "consumirPie";
      a.conCompra = { tipo: tipoCompra };
      a.espera = 15 + Math.random() * 15;
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "bano") {
      a.banoIdx = null;
      liberarReserva(a);
      a.metaDestino = null;
      if (esRober) {
        a.actividad = "sitio"; a.espera = 35 + Math.random() * 45;
      } else {
        elegirActividadLibre(a);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "puestoLibre") {
      if (a.puestoLibreIdx !== null) {
        puestoLibreCooldown[a.puestoLibreIdx] = 3;
        a.puestoLibreIdx = null;
      }
      a.puestoLibreId = null;
      a.puestoLibreCooldown = 40;
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "recreativa" || a.actividad === "chimenea") {
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    if (a.actividad === "consumirPie") {
      a.conCompra = null;
      if (esRober) {
        a.actividad = "sitio"; a.metaDestino = null; a.espera = 35 + Math.random() * 45;
      } else {
        ponerPausaCorta(a, false);
      }
      if (seleccion === a.p.id) pintarDialogo(false);
      return true;
    }
    return false;
  }

  function terminarCharla(a) {
    const ch = a.charla;
    if (!ch) return;
    for (const p of [ch.a, ch.b]) {
      p.charla = null;
      if (p.actividad === "charla") {
        ponerPausaCorta(p, true);
      }
    }
  }

  const VENDING_ANIMS = {
    oficina: { activa: false, t: 0, dur: 1.15, tipo: "lata", color: "#d6334a" },
    bebidas: { activa: false, t: 0, dur: 1.15, tipo: "lata", color: "#38bdf8" },
    snacks: { activa: false, t: 0, dur: 1.15, tipo: "bolsa", color: "#f2a007" }
  };
  const VENDING_ANIM_LIST = [VENDING_ANIMS.oficina, VENDING_ANIMS.bebidas, VENDING_ANIMS.snacks];
  const vendingAnim = VENDING_ANIMS.oficina;
  function activarVending(tipo, clave) {
    const anim = VENDING_ANIMS[clave || "oficina"] || VENDING_ANIMS.oficina;
    anim.activa = true;
    anim.t = 0;
    anim.tipo = tipo || (clave === "snacks" ? "bolsa" : "lata");
    if (clave === "bebidas") anim.color = elegirAlAzar(["#38bdf8", "#3b82f6", "#3ee07a", "#e05a62"]);
    else if (clave === "snacks") anim.color = elegirAlAzar(["#f2c230", "#ff8a3d", "#d6337a", "#a3c26a"]);
    else anim.color = anim.tipo === "lata" ? elegirAlAzar(["#d6334a", "#3b82f6", "#2f8a46", "#f2a007"]) : "#d99b52";
  }

  function terminarPicarPar(a, completado) {
    const vp = a.picarPar;
    if (!vp) return;
    for (const p of [vp.a, vp.b]) {
      p.picarPar = null;
      p.snack = null;
      if (p.actividad === "picar") {
        if (completado && esVidaLibre(estadoSoloDe(p.p.id))) {
          if (!llevarCompraASiento(p, "lata")) {
            p.actividad = "consumirPie";
            p.conCompra = { tipo: "lata" };
            p.espera = 15 + Math.random() * 15;
          }
          if (seleccion === p.p.id) pintarDialogo(false);
        } else {
          ponerPausaCorta(p, true);
        }
      }
    }
  }

  function iniciarPicarPar(a) {
    if (a.charla || a.picarPar || a.p.id === "Rober") return false;
    if (!estado.hoy || !(estado.hoy.fusionados > 0)) return false;
    if (bloqueado[VENDING.y][VENDING.x] || estaReservada(VENDING.x, VENDING.y, a.p.id)) return false;
    const candidatos = barajar(actores.filter((b) =>
      b !== a && b.p.id !== "Rober" && !b.charla && !b.picarPar && !b.atrapandoBicho &&
      esVidaLibre(estadoSoloDe(b.p.id)) && b.actividad !== "cafe" && b.actividad !== "picar" &&
      b.actividad !== "consumirPie" && b.actividad !== "perseguirBicho" && b.actividad !== "visitarSala" && !esActividadSala(b.actividad)
    ));
    if (!candidatos.length) return false;
    const b = candidatos[0];
    const compas = VENDING_COMPA.filter((s) => {
      if (bloqueado[s.y][s.x]) return false;
      const d = reservas.get(claveCasilla(s.x, s.y));
      return !d || d === a.p.id || d === b.p.id;
    });
    if (!compas.length) return false;
    const compa = elegirAlAzar(compas);
    liberarReserva(a);
    liberarReserva(b);
    reservar(a, VENDING.x, VENDING.y);
    reservar(b, compa.x, compa.y);
    const vp = { a, b, duracion: 5 + Math.random() * 3, tiempo: 0, activa: false, esperaLlegada: 75, despachadoA: false, despachadoB: false, saltoHecho: false };
    const idP = "picarPar-" + (++seqDestino);
    a.picarPar = vp; b.picarPar = vp;
    a.actividad = "picar"; b.actividad = "picar";
    a.ultimaActividad = "picar"; b.ultimaActividad = "picar";
    a.snack = { tipo: "lata", pedido: false, listo: 1.0 };
    b.snack = { tipo: "lata", pedido: false, listo: 1.0 };
    a.metaDestino = { tx: VENDING.x, ty: VENDING.y, mira: VENDING.mira, clave: idP + "-a", sentarse: false };
    b.metaDestino = { tx: compa.x, ty: compa.y, mira: compa.mira, clave: idP + "-b", sentarse: false };
    irA(a, a.metaDestino);
    irA(b, b.metaDestino);
    vp.esperaLlegada = Math.max(45, Math.ceil((Math.max(a.ruta.length, b.ruta.length) * TS) / 28) + 15);
    return true;
  }

  function intentarPicar(a) {
    if (estado.hoy && estado.hoy.fusionados > 0 && Math.random() < 0.45) {
      if (iniciarPicarPar(a)) return true;
    }
    if (bloqueado[VENDING.y][VENDING.x] || !reservar(a, VENDING.x, VENDING.y)) return false;
    a.actividad = "picar";
    a.ultimaActividad = "picar";
    a.metaDestino = { tx: VENDING.x, ty: VENDING.y, mira: VENDING.mira, clave: "picar-" + (++seqDestino), sentarse: false };
    a.espera = 3.5 + Math.random() * 2.5;
    a.snack = { tipo: Math.random() < 0.55 ? "lata" : "galleta", pedido: false, listo: 1.05 };
    return true;
  }

  function iniciarCharla(a) {
    if (a.charla || a.picarPar || a.p.id === "Rober") return false;
    const candidatos = barajar(actores.filter((b) =>
      b !== a && b.p.id !== "Rober" && !b.charla && !b.picarPar && !b.atrapandoBicho &&
      esVidaLibre(estadoSoloDe(b.p.id)) && b.actividad !== "cafe" && b.actividad !== "picar" &&
      b.actividad !== "consumirPie" && b.actividad !== "perseguirBicho" && b.actividad !== "visitarSala" && !esActividadSala(b.actividad)
    ));
    if (!candidatos.length) return false;
    const b = candidatos[0];
    const paresLibres = PARES_CHARLA.filter((par) => {
      const da = reservas.get(claveCasilla(par.a.x, par.a.y));
      const db = reservas.get(claveCasilla(par.b.x, par.b.y));
      return (!da || da === a.p.id || da === b.p.id) && (!db || db === a.p.id || db === b.p.id);
    });
    if (!paresLibres.length) return false;
    const par = elegirAlAzar(paresLibres);
    liberarReserva(a);
    liberarReserva(b);
    reservar(a, par.a.x, par.a.y);
    reservar(b, par.b.x, par.b.y);
    const iconos = Math.random() < 0.5 ? ["corazon", "nota"] : ["nota", "corazon"];
    const ch = { a, b, duracion: 15 + Math.random() * 15, tiempo: 0, activa: false, esperaLlegada: 75, iconos, saltoTurno: -1 };
    const idCharla = "charla-" + (++seqDestino);
    a.charla = ch; b.charla = ch;
    a.actividad = "charla"; b.actividad = "charla";
    a.ultimaActividad = "charla"; b.ultimaActividad = "charla";
    a.metaDestino = { tx: par.a.x, ty: par.a.y, mira: par.a.mira, clave: idCharla + "-a", sentarse: false };
    b.metaDestino = { tx: par.b.x, ty: par.b.y, mira: par.b.mira, clave: idCharla + "-b", sentarse: false };
    irA(a, a.metaDestino);
    irA(b, b.metaDestino);
    ch.esperaLlegada = Math.max(45, Math.ceil((Math.max(a.ruta.length, b.ruta.length) * TS) / 28) + 15);
    return true;
  }

  function intentarVisitarSala(a) {
    const salasCand = barajar(SALAS.filter((s) => {
      if (s.duenio === a.p.id) return false;
      const lista = SITIOS_VISITA_SALA[s.id];
      if (!lista || !lista.length) return false;
      for (let i = 0; i < actores.length; i++) {
        const o = actores[i];
        if (o !== a && o.actividad === "visitarSala" && o.visitaSala && o.visitaSala.id === s.id) return false;
      }
      return true;
    }));
    for (let i = 0; i < salasCand.length; i++) {
      const s = salasCand[i];
      const libres = SITIOS_VISITA_SALA[s.id].filter((c) => !bloqueado[c.y][c.x] && !estaReservada(c.x, c.y, a.p.id));
      if (!libres.length) continue;
      const c = elegirAlAzar(libres);
      if (!reservar(a, c.x, c.y)) continue;
      a.actividad = "visitarSala";
      a.ultimaActividad = "visitarSala";
      a.visitaSala = s;
      a.metaDestino = { tx: c.x, ty: c.y, mira: c.mira, clave: "visita-" + s.id + "-" + (++seqDestino), sentarse: false };
      a.espera = 30 + Math.random() * 30;
      return true;
    }
    return false;
  }

  const OPCIONES_LIBRE = [
    { tipo: "comer", peso: 20 },
    { tipo: "masaje", peso: 16 },
    { tipo: "sofa", peso: 14 },
    { tipo: "recreativa", peso: 8 },
    { tipo: "cafe", peso: 8 },
    { tipo: "charla", peso: 6 },
    { tipo: "chimenea", peso: 4 },
    { tipo: "bano", peso: 5 },
    { tipo: "puestoLibre", peso: 6 },
    { tipo: "visitarSala", peso: 3 },
    { tipo: "bebidas", peso: 3 },
    { tipo: "snacks", peso: 3 },
    { tipo: "puf", peso: 2 },
    { tipo: "ventana", peso: 2 },
    { tipo: "agua", peso: 1 },
    { tipo: "sitio", peso: 2 },
    { tipo: "paseo", peso: 1 },
    { tipo: "picar", peso: 2 }
  ];

  function elegirActividadLibre(a) {
    const restantes = OPCIONES_LIBRE.filter((o) => o.tipo !== a.ultimaActividad);
    const orden = [];
    while (restantes.length) {
      const total = restantes.reduce((s, o) => s + o.peso, 0);
      let r = Math.random() * total, idx = 0;
      for (let i = 0; i < restantes.length; i++) {
        r -= restantes[i].peso;
        if (r <= 0) { idx = i; break; }
      }
      orden.push(restantes.splice(idx, 1)[0].tipo);
    }
    if (!orden.includes("sitio")) orden.push("sitio");

    for (const tipo of orden) {
      if (tipo === "comer") {
        if (intentarComer(a)) return;
      } else if (tipo === "masaje") {
        if (intentarMasaje(a)) return;
      } else if (tipo === "sofa") {
        if (intentarSofa(a, null)) return;
      } else if (tipo === "bebidas" || tipo === "snacks") {
        if (intentarVendingSala(a, tipo)) return;
      } else if (tipo === "recreativa") {
        if (intentarRecreativa(a)) return;
      } else if (tipo === "chimenea") {
        if (intentarChimenea(a)) return;
      } else if (tipo === "bano") {
        if (intentarBano(a)) return;
      } else if (tipo === "puestoLibre") {
        if (intentarPuestoLibre(a)) return;
      } else if (tipo === "visitarSala") {
        if (intentarVisitarSala(a)) return;
      } else if (tipo === "cafe") {
        if (intentarCafe(a, "cafe", 3.5 + Math.random() * 2.5)) return;
      } else if (tipo === "picar") {
        if (intentarPicar(a)) return;
      } else if (tipo === "agua") {
        if (!bloqueado[FUENTE.y][FUENTE.x] && reservar(a, FUENTE.x, FUENTE.y)) {
          a.actividad = "agua"; a.ultimaActividad = "agua";
          a.metaDestino = { tx: FUENTE.x, ty: FUENTE.y, mira: FUENTE.mira, clave: "agua-" + (++seqDestino), sentarse: false };
          a.espera = 6 + Math.random() * 4;
          return;
        }
      } else if (tipo === "charla") {
        if (iniciarCharla(a)) return;
      } else if (tipo === "ventana") {
        const libres = VENTANA_SITIOS.filter((v) => !estaReservada(v.x, v.y, a.p.id));
        if (libres.length) {
          const v = elegirAlAzar(libres);
          if (reservar(a, v.x, v.y)) {
            a.actividad = "ventana"; a.ultimaActividad = "ventana";
            a.metaDestino = { tx: v.x, ty: v.y, mira: v.mira, clave: "ventana-" + (++seqDestino), sentarse: false };
            a.espera = 30 + Math.random() * 30;
            return;
          }
        }
      } else if (tipo === "puf") {
        const libres = PUF_SITIOS.filter((s) => !bloqueado[s.y][s.x] && !estaReservada(s.x, s.y, a.p.id));
        if (libres.length) {
          const s = libres[0];
          if (reservar(a, s.x, s.y)) {
            a.actividad = "puf"; a.ultimaActividad = "puf";
            a.metaDestino = { tx: s.x, ty: s.y, mira: s.mira, clave: "puf-" + (++seqDestino), sentarse: false };
            a.espera = 30 + Math.random() * 30;
            return;
          }
        }
      } else if (tipo === "paseo") {
        const actual = casilla(a);
        let libres = PASILLO.filter((c) => !estaReservada(c.x, c.y, a.p.id) && (c.x !== actual.x || c.y !== actual.y));
        if (!libres.length) libres = PASILLO.filter((c) => !estaReservada(c.x, c.y, a.p.id));
        if (libres.length) {
          const c = elegirAlAzar(libres);
          if (reservar(a, c.x, c.y)) {
            a.actividad = "paseo"; a.ultimaActividad = "paseo";
            a.metaDestino = { tx: c.x, ty: c.y, mira: elegirAlAzar(DIRS), clave: "paseo-" + (++seqDestino), sentarse: false };
            a.espera = 15 + Math.random() * 15;
            return;
          }
        }
      } else if (tipo === "sitio") {
        if (reservar(a, a.sitio.x, a.sitio.y)) {
          a.actividad = "sitio"; a.ultimaActividad = "sitio";
          a.metaDestino = null;
          a.espera = 30 + Math.random() * 30;
          return;
        }
      }
    }
    a.actividad = "pausaCorta";
    a.espera = 20 + Math.random() * 20;
  }

  function actualizar(a, dt) {
    const e = estadoSoloDe(a.p.id);
    if (reduce) {
      const d = destinoDe(a);
      if (!a.destino || a.destino.clave !== d.clave || a.destino.tx !== d.tx || a.destino.ty !== d.ty) irA(a, d);
      a.dir = d.mira; a.paso = 0;
      return;
    }

    if (a.conTaza > 0) a.conTaza = Math.max(0, a.conTaza - dt);
    if (a.salto > 0) a.salto = Math.max(0, a.salto - dt);
    if (a.estira > 0) a.estira = Math.max(0, a.estira - dt);
    if (a.subidaNivel > 0) a.subidaNivel = Math.max(0, a.subidaNivel - dt);
    if (a.conPizza > 0) a.conPizza = Math.max(0, a.conPizza - dt);
    if (a.pizzaCooldown > 0) a.pizzaCooldown = Math.max(0, a.pizzaCooldown - dt);
    if (a.masajeCooldown > 0) a.masajeCooldown = Math.max(0, a.masajeCooldown - dt);
    if (a.puestoLibreCooldown > 0) a.puestoLibreCooldown = Math.max(0, a.puestoLibreCooldown - dt);
    const enBanoAhora = estaOcultoEnBano(a);
    if (enBanoAhora !== a.enBanoVis) {
      a.enBanoVis = enBanoAhora;
      pintarEquipo();
      if (seleccion === a.p.id) pintarDialogo(false);
    }

    if (pizzaEnCocina && a.pizzaCooldown <= 0) {
      const cs = casilla(a);
      const s = salaEn(cs.x, cs.y);
      if (s && s.id === "comedor") {
        a.conPizza = 6.5;
        a.pizzaCooldown = 35;
      }
    }

    // Marta pillando un bicho (del tarro de Rober o suelto) cuando baja el número de fallos abiertos
    if (a.atrapandoBicho) {
      const cap = a.atrapandoBicho;
      const b = cap.bicho;
      if (cap.tipo === "tarro") {
        if (!tarroBichos.includes(b)) {
          a.atrapandoBicho = null;
        } else {
          cap.restante -= dt;
          const pt = centro(cap.meta.tx, cap.meta.ty);
          if ((!a.ruta.length && Math.hypot(a.x - pt.x, a.y - pt.y) <= 10) || Math.hypot(a.x - pt.x, a.y - pt.y) <= 12 || cap.restante <= 0) {
            completarCapturaBichoTarro(a, b);
          }
        }
      } else if (!bichos.includes(b)) {
        a.atrapandoBicho = null;
      } else {
        cap.restante -= dt;
        cap.recalculo -= dt;
        if (Math.hypot(a.x - b.x, a.y - b.y) <= 19 || cap.restante <= 0) {
          completarCapturaBicho(a, b);
        } else if (cap.recalculo <= 0) {
          cap.recalculo = 1.0;
          const cb = casilla(b);
          const metaAct = cap.meta;
          const cercaActual = metaAct && !bloqueado[metaAct.ty][metaAct.tx] &&
            (Math.abs(metaAct.tx - cb.x) + Math.abs(metaAct.ty - cb.y) <= 1);
          if (!cercaActual || (!a.ruta.length && (metaAct.tx !== cb.x || metaAct.ty !== cb.y))) {
            let mejorTx = -1, mejorTy = -1, mejorD = 1e9;
            if (!a.ruta.length && cb.x > 0 && cb.x < COLS - 1 && cb.y >= 2 && cb.y < ROWS - 1 && !bloqueado[cb.y][cb.x]) {
              mejorTx = cb.x; mejorTy = cb.y;
            } else {
              for (let i = 0; i < ADY_5.length; i++) {
                const tx = cb.x + ADY_5[i][0], ty = cb.y + ADY_5[i][1];
                if (tx <= 0 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1 || bloqueado[ty][tx] || enInteriorBano(tx, ty) || esPuertaBano(tx, ty)) continue;
                const dd = Math.hypot(tx * TS + 8 - a.x, ty * TS + 15 - a.y);
                if (dd < mejorD) { mejorD = dd; mejorTx = tx; mejorTy = ty; }
              }
            }
            if (mejorTx >= 0 && (!metaAct || metaAct.tx !== mejorTx || metaAct.ty !== mejorTy)) {
              cap.meta = { tx: mejorTx, ty: mejorTy, mira: b.x >= a.x ? "right" : "left", clave: "atrapar-" + (++seqDestino), sentarse: false };
            }
          }
        }
      }
    }

    if (!esVidaLibre(e)) {
      const enEventoEspecial = Boolean(a.atrapandoBicho || (cumpleFiesta.activa && a.metaCumple) || (a.p.id === "Rober" && roberRonda.activa));
      if (a.p.id === "Rober" && e === "revisando" && roberRonda.activa) {
        roberRonda.activa = false;
        roberRonda.meta = null;
      }
      if (e === "trabajando") {
        if (a.actividad !== "sitio" && a.actividad !== "cafeTrabajo") {
          soltarActividad(a);
          a.actividad = "sitio";
          if (!enEventoEspecial) a.prisa = true;
          if (seleccion === a.p.id) pintarDialogo(false);
        }
      } else {
        if (a.actividad !== "sitio" || a.metaDestino || a.comida || a.snack || a.conCompra || a.sillonIdx !== null || a.banoIdx !== null || a.puestoLibreIdx !== null || a.persiguiendo || a.charla || a.picarPar) {
          soltarActividad(a);
          a.actividad = "sitio";
          if (!enEventoEspecial) a.prisa = true;
          if (seleccion === a.p.id) pintarDialogo(false);
        }
      }
    } else {
      a.prisa = false;
      if (a.actividad === "cafeTrabajo") a.actividad = "cafe";
    }

    // Perseguir un bicho de vez en cuando sin llegar a pillarlo
    if (a.actividad === "perseguirBicho" && a.persiguiendo && !a.atrapandoBicho && !cumpleFiesta.activa) {
      const per = a.persiguiendo;
      const b = per.bicho;
      per.restante -= dt;
      per.recalculo -= dt;
      if (!bichos.includes(b) || b.siendoAtrapado || per.restante <= 0) {
        a.persiguiendo = null;
        ponerPausaCorta(a, true);
      } else if (per.recalculo <= 0) {
        per.recalculo = 1.0;
        const cb = casilla(b);
        const metaAct = a.metaDestino;
        const sigueCerca = metaAct && !bloqueado[metaAct.ty][metaAct.tx] &&
          (Math.abs(metaAct.tx - cb.x) + Math.abs(metaAct.ty - cb.y) <= 1);
        if (!sigueCerca) {
          let mejorTx = -1, mejorTy = -1, mejorD = 1e9;
          for (let i = 0; i < ADY_5.length; i++) {
            const tx = cb.x + ADY_5[i][0], ty = cb.y + ADY_5[i][1];
            if (tx <= 0 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1 || bloqueado[ty][tx] || enInteriorBano(tx, ty) || esPuertaBano(tx, ty) || estaReservada(tx, ty, a.p.id)) continue;
            const dd = Math.hypot(tx * TS + 8 - a.x, ty * TS + 15 - a.y);
            if (dd < mejorD) { mejorD = dd; mejorTx = tx; mejorTy = ty; }
          }
          if (mejorTx >= 0 && (!metaAct || metaAct.tx !== mejorTx || metaAct.ty !== mejorTy)) {
            if (reservar(a, mejorTx, mejorTy)) {
              a.metaDestino = { tx: mejorTx, ty: mejorTy, mira: b.x >= a.x ? "right" : "left", clave: "pers-" + (++seqDestino), sentarse: false };
            }
          }
        }
      }
    }

    const d = destinoDe(a);
    if (!a.destino || a.destino.clave !== d.clave || a.destino.tx !== d.tx || a.destino.ty !== d.ty) {
      irA(a, d);
      if (!esVidaLibre(e) && a.actividad !== "cafeTrabajo" && a.ruta.length &&
          !a.atrapandoBicho && !(cumpleFiesta.activa && a.metaCumple) && !(a.p.id === "Rober" && roberRonda.activa)) {
        a.prisa = true;
      }
    }
    if (a.ruta.length) {
      const csVel = casilla(a);
      const multPasillo = enPasillo(csVel.x, csVel.y) ? 1.5 : 1;
      let velPxSeg;
      if (a.prisa) {
        velPxSeg = Math.max(a.vel * 2 * multPasillo, (a.rutaDist || 0) / 8);
      } else {
        const multBase = a.atrapandoBicho ? 1.6 : ((cumpleFiesta.activa && a.metaCumple) ? 1.6 : ((disco.activa && a.metaDisco) ? 1.5 : (a.actividad === "perseguirBicho" ? 1.25 : 1)));
        velPxSeg = a.vel * multBase * multPasillo;
      }
      const sig = a.ruta[0], vel = velPxSeg * dt;
      const dx = sig.x - a.x, dy = sig.y - a.y, dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > Math.abs(dy)) a.dir = dx > 0 ? "right" : "left"; else if (dy !== 0) a.dir = dy > 0 ? "down" : "up";
      if (dist <= vel) { a.x = sig.x; a.y = sig.y; a.ruta.shift(); } else { a.x += dx / dist * vel; a.y += dy / dist * vel; }
      a.paso += dt * (velPxSeg / 4.2);
      if (!a.ruta.length) {
        a.dir = d.mira;
        a.giro = 8 + Math.random() * 7;
        a.prisa = false;
        a.rutaDist = 0;
        if (seleccion === a.p.id) pintarDialogo(false);
      } else if (seleccion === a.p.id) {
        const sNow = salaEn(csVel.x, csVel.y);
        const uClave = sNow ? sNow.id : (enPasillo(csVel.x, csVel.y) ? "pasillo" : "");
        if (uClave !== a.ultUbicacionClave) {
          a.ultUbicacionClave = uClave;
          pintarDialogo(false);
        }
      }
      return;
    }

    a.paso = 0;
    a.prisa = false;
    // Llegada de Vera el primer día: al llegar a su mesa suelta el bocadillo con corazón
    if (a.p.id === "Vera" && veraMudanza.activa) {
      a.dir = a.sitio.mira;
      if (veraMudanza.fase === "caminando") {
        veraMudanza.fase = "corazon";
        veraMudanza.corazon = 4.5;
        a.salto = 0.28;
      } else {
        veraMudanza.corazon -= dt;
        if (veraMudanza.corazon <= 0) {
          veraMudanza.activa = false;
          a.actividad = esVidaLibre(e) ? "pausaCorta" : "sitio";
          a.espera = 2;
        }
      }
      return;
    }
    if (a.atrapandoBicho || (cumpleFiesta.activa && a.metaCumple)) { a.dir = d.mira; return; }
    if (disco.activa && a.metaDisco && e !== "trabajando") { return; }
    // Ronda nocturna de Rober por el pasillo y las salas con linterna
    if (a.p.id === "Rober" && roberRonda.activa) {
      roberRonda.pausa -= dt;
      if (roberRonda.pausa > 0) return;
      roberRonda.idx += 1;
      if (roberRonda.idx >= RUTA_RONDA.length) {
        roberRonda.activa = false;
        roberRonda.meta = null;
        roberRonda.prox = 32 + Math.random() * 20;
        a.actividad = "sitio";
        a.metaDestino = null;
        a.dir = a.sitio.mira;
      } else {
        const pt = RUTA_RONDA[roberRonda.idx];
        roberRonda.pausa = pt.pausa;
        roberRonda.meta = { tx: pt.x, ty: pt.y, mira: pt.mira || "down", clave: "ronda-" + roberRonda.idx + "-" + (++seqDestino), sentarse: false };
      }
      return;
    }
    if (a.actividad === "perseguirBicho") { a.dir = d.mira; return; }
    // Iniciar ronda nocturna de Rober si es de noche y está en su garita
    if (a.p.id === "Rober" && esNoche() && !disco.activa && !cumpleFiesta.activa && e !== "revisando" && a.actividad === "sitio" && roberReaccion.t <= 0) {
      roberRonda.prox -= dt;
      if (roberRonda.prox <= 0) {
        roberRonda.activa = true;
        roberRonda.idx = 0;
        const pt = RUTA_RONDA[0];
        roberRonda.pausa = pt.pausa;
        roberRonda.meta = { tx: pt.x, ty: pt.y, mira: pt.mira || "up", clave: "ronda-0-" + (++seqDestino), sentarse: false };
        return;
      }
    }
    const sentado = !!(a.destino && a.destino.sentarse);
    const roberReaccionando = a.p.id === "Rober" && roberReaccion.t > 0;
    const puedeGirar = !sentado && e !== "revisando" && !a.charla && !a.picarPar && !roberReaccionando &&
      a.actividad !== "cafe" && a.actividad !== "cafeTrabajo" && a.actividad !== "agua" && a.actividad !== "picar" &&
      a.actividad !== "visitarSala" && !esActividadSala(a.actividad);
    if (puedeGirar) {
      a.giro -= dt;
      if (a.giro <= 0) {
        if (a.actividad === "ventana") {
          a.dir = a.dir === "up" ? (Math.random() < 0.5 ? "left" : "right") : "up";
          a.giro = 8 + Math.random() * 7;
        } else {
          a.dir = elegirAlAzar(DIRS.filter((dir) => dir !== a.dir));
          a.giro = 8 + Math.random() * 7;
        }
      }
    } else {
      a.dir = (roberReaccionando && !sentado) ? roberReaccion.mira : d.mira;
    }

    if (!sentado && e !== "trabajando" && e !== "revisando" && !a.charla) {
      a.proxSalto -= dt;
      if (a.proxSalto <= 0) { a.salto = 0.28; a.proxSalto = 30 + Math.random() * 30; }
    }
    if (!sentado && esVidaLibre(e) && !a.charla && !a.picarPar && !esActividadSala(a.actividad) && a.salto <= 0 && a.estira <= 0) {
      a.proxEstira -= dt;
      if (a.proxEstira <= 0) { a.estira = 1.0 + Math.random() * 0.25; a.proxEstira = 45 + Math.random() * 45; }
    }

    // Quien trabaja se levanta cada 1-2 minutos a por un café y vuelve a su mesa
    if (e === "trabajando") {
      if (a.actividad === "cafeTrabajo") {
        a.espera -= dt;
        if (a.espera <= 0) {
          registrarCafe();
          if (Math.random() < 0.7) a.conTaza = 20;
          a.actividad = "sitio"; a.metaDestino = null;
          a.proxCafe = 60 + Math.random() * 60;
        }
      } else {
        a.proxCafe -= dt;
        if (a.proxCafe <= 0) {
          if (!intentarCafe(a, "cafeTrabajo", 4 + Math.random() * 4)) a.proxCafe = 8 + Math.random() * 8;
        }
      }
      return;
    }

    if (!esVidaLibre(e)) return;

    // Máquinas de bebidas y snacks de la sala de descanso (tanto para el equipo como para Rober)
    if ((a.actividad === "bebidas" || a.actividad === "snacks") && a.snack) {
      if (!a.snack.pedido) {
        a.snack.pedido = true;
        activarVending(a.snack.maquina === "snacks" ? "bolsa" : "lata", a.snack.maquina);
      }
      if (a.snack.listo > 0) a.snack.listo = Math.max(0, a.snack.listo - dt);
    }

    // Rober sigue sobre todo en su garita, pero sale a por café o (~1 de cada 3) a comer o descansar y vuelve
    if (a.p.id === "Rober") {
      if (a.charla) terminarCharla(a);
      if (roberReaccion.t > 0) return;
      a.espera -= dt;
      if (a.espera > 0) return;
      if (terminarActividadSala(a, true)) return;
      if (a.actividad === "cafe") {
        registrarCafe();
        if (Math.random() < 0.65) a.conTaza = 20;
        a.actividad = "sitio"; a.metaDestino = null;
        a.espera = 35 + Math.random() * 45;
      } else {
        const vaASala = Math.random() < 0.34;
        if (vaASala && elegirDescansoRober(a)) {
          if (seleccion === a.p.id) pintarDialogo(false);
        } else if (!intentarCafe(a, "cafe", 4 + Math.random() * 4)) {
          a.espera = 10 + Math.random() * 10;
        }
      }
      return;
    }

    // Charla entre dos personas libres
    if (a.charla) {
      const ch = a.charla;
      const otro = ch.a === a ? ch.b : ch.a;
      if (otro.charla !== ch || !esVidaLibre(estadoSoloDe(otro.p.id))) { terminarCharla(a); return; }
      if (ch.a === a) {
        if (!ch.a.ruta.length && !ch.b.ruta.length) {
          ch.activa = true;
          ch.tiempo += dt;
          const turno = Math.floor(ch.tiempo / 1.8);
          if (turno !== ch.saltoTurno) {
            ch.saltoTurno = turno;
            const icono = ["...", ch.iconos[0], ch.iconos[1]][turno % 3];
            if (icono !== "...") (turno % 2 === 0 ? ch.a : ch.b).salto = 0.28;
          }
          if (ch.tiempo >= ch.duracion) terminarCharla(a);
        } else {
          ch.esperaLlegada -= dt;
          if (ch.esperaLlegada <= 0) terminarCharla(a);
        }
      }
      return;
    }

    // Celebrar en pareja con un refresco en la máquina de vending
    if (a.picarPar) {
      const vp = a.picarPar;
      const otro = vp.a === a ? vp.b : vp.a;
      if (otro.picarPar !== vp || !esVidaLibre(estadoSoloDe(otro.p.id))) { terminarPicarPar(a, false); return; }
      if (vp.a === a) {
        if (!vp.despachadoA && !vp.a.ruta.length) {
          vp.despachadoA = true;
          activarVending("lata", "bebidas");
        }
        if (!vp.a.ruta.length && !vp.b.ruta.length) {
          vp.activa = true;
          vp.tiempo += dt;
          if (vp.a.snack && vp.a.snack.listo > 0) vp.a.snack.listo = Math.max(0, vp.a.snack.listo - dt);
          if (!vp.despachadoB && vp.tiempo >= 1.25) {
            vp.despachadoB = true;
            activarVending("bolsa", "snacks");
          }
          if (vp.despachadoB && vp.b.snack && vp.b.snack.listo > 0) vp.b.snack.listo = Math.max(0, vp.b.snack.listo - dt);
          if (!vp.saltoHecho && vp.tiempo >= 2.2) {
            vp.saltoHecho = true;
            vp.a.salto = 0.28; vp.b.salto = 0.28;
          }
          if (vp.tiempo >= 2.2) {
            const dirA = vp.b.x > vp.a.x ? "right" : "left";
            const dirB = vp.a.x > vp.b.x ? "right" : "left";
            if (vp.a.metaDestino) vp.a.metaDestino.mira = dirA;
            if (vp.b.metaDestino) vp.b.metaDestino.mira = dirB;
            if (vp.a.destino) vp.a.destino.mira = dirA;
            if (vp.b.destino) vp.b.destino.mira = dirB;
            vp.a.dir = dirA;
            vp.b.dir = dirB;
          }
          if (vp.tiempo >= vp.duracion) terminarPicarPar(a, true);
        } else {
          vp.esperaLlegada -= dt;
          if (vp.esperaLlegada <= 0) terminarPicarPar(a, false);
        }
      }
      return;
    }

    // Picar algo en solitario en la máquina de vending
    if (a.actividad === "picar" && a.snack) {
      if (!a.snack.pedido) {
        a.snack.pedido = true;
        activarVending(a.snack.tipo, "bebidas");
      }
      if (a.snack.listo > 0) a.snack.listo = Math.max(0, a.snack.listo - dt);
    }

    // Vida libre: encadena actividades al azar con pausas cortas entre ellas
    a.espera -= dt;
    if (a.espera > 0) return;
    if (terminarActividadSala(a, false)) return;
    if (a.actividad === "cafe") {
      registrarCafe();
      if (llevarCompraASiento(a, "cafe")) {
        if (seleccion === a.p.id) pintarDialogo(false);
        return;
      }
      a.conTaza = 30;
      a.actividad = "consumirPie";
      a.espera = 15 + Math.random() * 15;
      if (seleccion === a.p.id) pintarDialogo(false);
      return;
    }
    if (a.actividad === "picar") {
      const tipoCompra = a.snack ? a.snack.tipo : "lata";
      a.snack = null;
      if (llevarCompraASiento(a, tipoCompra)) {
        if (seleccion === a.p.id) pintarDialogo(false);
        return;
      }
      a.actividad = "consumirPie";
      a.conCompra = { tipo: tipoCompra };
      a.espera = 15 + Math.random() * 15;
      if (seleccion === a.p.id) pintarDialogo(false);
      return;
    }
    if (a.actividad !== "pausaCorta") {
      ponerPausaCorta(a, false);
      if (seleccion === a.p.id) pintarDialogo(false);
      return;
    }
    elegirActividadLibre(a);
    if (seleccion === a.p.id) pintarDialogo(false);
  }

  // ---------------- Bit, el gato de la oficina ----------------
  const SUELO_GATO = [];
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      if (x === PLANTA_SEM_POS.x && y === PLANTA_SEM_POS.y) continue;
      if (enInteriorBano(x, y) || esPuertaBano(x, y)) continue;
      if (!bloqueado[y][x]) SUELO_GATO.push({ x, y });
    }
  }
  const FUENTE_GATO = [
    { x: FUENTE.x, y: FUENTE.y, mira: "up" },
    { x: FUENTE.x - 1, y: FUENTE.y - 1, mira: "right" },
    { x: FUENTE.x + 1, y: FUENTE.y - 1, mira: "left" }
  ];
  const CHIMENEA_GATO = [
    { x: COMEDOR_CHIMENEA.x + 2, y: COMEDOR_CHIMENEA.y + 1 },
    { x: COMEDOR_CHIMENEA.x + 0, y: COMEDOR_CHIMENEA.y + 2 },
    { x: COMEDOR_CHIMENEA.x + 1, y: COMEDOR_CHIMENEA.y + 2 },
    { x: COMEDOR_CHIMENEA.x + 1, y: COMEDOR_CHIMENEA.y + 1 },
    { x: COMEDOR_CHIMENEA.x + 0, y: COMEDOR_CHIMENEA.y + 1 }
  ];
  const ALFOMBRA_GATO = [];
  for (const alf of [DESCANSO_ALFOMBRA]) {
    for (let y = alf.y; y < alf.y + alf.h; y++) {
      for (let x = alf.x; x < alf.x + alf.w; x++) {
        if (!bloqueado[y][x] && !esDelantePuerta(x, y)) ALFOMBRA_GATO.push({ x, y });
      }
    }
  }

  const tieneRaton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const punteroMapa = { dentro: false, x: 0, y: 0, activo: false };
  const objetosCaidos = [];

  const GARITA_ENTREGA = (() => {
    const rx = ROBER_ASIENTO.x, ry = ROBER_ASIENTO.y;
    const cands = [
      { x: rx + 1, y: ry, mira: "left" },
      { x: rx - 1, y: ry, mira: "right" },
      { x: rx, y: ry + 1, mira: "up" }
    ];
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      if (!bloqueado[c.y][c.x]) return c;
    }
    return { x: rx + 1, y: ry, mira: "left" };
  })();
  const gato = {
    x: reduce ? PUF_POS.fx : (SALA_DESCANSO.x0 + 7) * TS + 8,
    y: reduce ? PUF_POS.fy : (SALA_DESCANSO.y0 + 3) * TS + 15,
    dir: "down",
    vel: 32,
    ruta: [],
    rutaDist: 0,
    actividad: reduce ? "dormirPuf" : "paseo",
    ultimaActividad: reduce ? "dormirPuf" : "",
    espera: reduce ? 999 : 1.2,
    paso: 0,
    salto: 0,
    ronroneo: 0,
    objetivoMesa: null,
    objetivoSeguir: null,
    visitaSala: null,
    ultUbicacionClave: "",
    enSofa: false,
    tiradoHecho: false,
    punteroCooldown: 3,
    recalculo: 0,
    caza: null,
    proxCaza: 60 + Math.random() * 30,
    fase: Math.random() * 100
  };

  function casillaConPersona(tx, ty) {
    if (reservas.has(claveCasilla(tx, ty))) return true;
    const cx = tx * TS + 8, cy = ty * TS + 15;
    return actores.some((a) => Math.hypot(a.x - cx, a.y - cy) < 14);
  }

  function irAGato(tx, ty, puntoFinal) {
    const cs = casilla(gato);
    const ruta = camino(cs, { x: tx, y: ty }) || [];
    gato.ruta = ruta.slice(1).map((c) => centro(c.x, c.y));
    const cIni = centro(cs.x, cs.y);
    const enInterior = cs.x >= 1 && cs.x < COLS - 1 && cs.y >= 2 && cs.y < ROWS - 1;
    if ((Math.abs(gato.x - cIni.x) > 0.5 || Math.abs(gato.y - cIni.y) > 0.5) && (!bloqueado[cs.y][cs.x] || enInterior)) {
      const sig = gato.ruta[0];
      const mismaRecta = sig && (
        (Math.abs(sig.y - cIni.y) < 0.5 && Math.abs(gato.y - cIni.y) <= 0.5) ||
        (Math.abs(sig.x - cIni.x) < 0.5 && Math.abs(gato.x - cIni.x) <= 0.5)
      );
      if (!mismaRecta) gato.ruta.unshift(cIni);
    }
    if (puntoFinal) gato.ruta.push(puntoFinal);
    gato.rutaDist = calcularDistanciaRuta(gato.x, gato.y, gato.ruta);
  }

  function lineaRectaLibre(x0, y0, x1, y1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const pasos = Math.max(1, Math.ceil(dist / 4));
    for (let i = 0; i <= pasos; i++) {
      const f = i / pasos;
      const xx = x0 + (x1 - x0) * f;
      const yy = y0 + (y1 - y0) * f;
      const tx = Math.floor(xx / TS);
      const ty = Math.floor((yy - 1) / TS);
      if (tx < 1 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1 || bloqueado[ty][tx] || enInteriorBano(tx, ty) || esPuertaBano(tx, ty)) return false;
    }
    return true;
  }

  function casillasEnRangoAndando(desde, minD, maxD, exigirLinea) {
    const iniX = Math.max(1, Math.min(COLS - 2, desde.x));
    const iniY = Math.max(2, Math.min(ROWS - 2, desde.y));
    const ini = iniY * COLS + iniX;
    bfsGen += 1;
    if (bfsGen === 0xffffffff) { bfsVis.fill(0); bfsGen = 1; }
    const gen = bfsGen;
    bfsVis[ini] = gen;
    bfsDist[ini] = 0;
    let head = 0, tail = 0;
    bfsCola[tail++] = ini;
    const cands = [];
    const gx0 = gato.x, gy0 = gato.y;
    while (head < tail) {
      const idx = bfsCola[head++];
      const distPasos = bfsDist[idx];
      const cx = idx % COLS, cy = (idx - cx) / COLS;
      if (distPasos >= minD && distPasos <= maxD && !bloqueado[cy][cx] && !esPuerta(cx, cy) && !enInteriorBano(cx, cy) && !(cx === PLANTA_SEM_POS.x && cy === PLANTA_SEM_POS.y)) {
        if (!exigirLinea || lineaRectaLibre(gx0, gy0, cx * TS + 8, cy * TS + 15)) {
          cands.push({ x: cx, y: cy });
        }
      }
      if (distPasos >= maxD) continue;
      if (cx + 1 < COLS - 1) {
        const ni = idx + 1;
        if (bfsVis[ni] !== gen && !bloqueado[cy][cx + 1]) { bfsVis[ni] = gen; bfsDist[ni] = distPasos + 1; bfsCola[tail++] = ni; }
      }
      if (cx > 1) {
        const ni = idx - 1;
        if (bfsVis[ni] !== gen && !bloqueado[cy][cx - 1]) { bfsVis[ni] = gen; bfsDist[ni] = distPasos + 1; bfsCola[tail++] = ni; }
      }
      if (cy + 1 < ROWS - 1) {
        const ni = idx + COLS;
        if (bfsVis[ni] !== gen && !bloqueado[cy + 1][cx]) { bfsVis[ni] = gen; bfsDist[ni] = distPasos + 1; bfsCola[tail++] = ni; }
      }
      if (cy > 2) {
        const ni = idx - COLS;
        if (bfsVis[ni] !== gen && !bloqueado[cy - 1][cx]) { bfsVis[ni] = gen; bfsDist[ni] = distPasos + 1; bfsCola[tail++] = ni; }
      }
    }
    return cands;
  }

  function crearBichoAmbienteCercaDeBit() {
    for (let i = 0; i < bichos.length; i++) {
      if (bichos[i].ambiente && !bichos[i].siendoAtrapado) return bichos[i];
    }
    if (gato.caza && gato.caza.bichoLlevado && gato.caza.bichoLlevado.ambiente) return null;
    const cg = casilla(gato);
    let cands = casillasEnRangoAndando(cg, 4, 9, false);
    if (!cands.length) cands = casillasEnRangoAndando(cg, 2, 12, false);
    const c = cands.length ? elegirAlAzar(cands) : (SUELO_GATO.length ? elegirAlAzar(SUELO_GATO) : { x: SALA_PUESTOS.x1 + 2, y: Math.floor(ROWS / 2) });
    const pt = centro(c.x, c.y);
    const b = {
      id: ++seqBicho, x: pt.x, y: pt.y, ruta: [],
      vel: 30 + Math.random() * 6, paso: Math.random() * 4,
      espera: 0.9 + Math.random() * 1.1, siendoAtrapado: false, asustado: 0,
      ambiente: true, presaOx: c.x, presaOy: c.y
    };
    bichos.push(b);
    return b;
  }

  function acercarPresaABit(b) {
    const cg = casilla(gato);
    let cands = casillasEnRangoAndando(cg, 2, 4, true);
    if (!cands.length) cands = casillasEnRangoAndando(cg, 1, 5, false);
    if (!cands.length) return;
    const c = elegirAlAzar(cands);
    const pt = centro(c.x, c.y);
    b.x = pt.x; b.y = pt.y;
    b.ruta = [];
    b.presaOx = c.x; b.presaOy = c.y;
    b.espera = 2.0;
  }

  function esPresaDeBit(b) {
    return !!(gato.actividad === "cazarBicho" && gato.caza && gato.caza.bicho === b &&
      (gato.caza.fase === "acechar" || gato.caza.fase === "saltar" || gato.caza.fase === "fallo"));
  }

  function enPufGato() { return gato.actividad === "dormirPuf" && !gato.ruta.length; }
  function enSofaGato() { return gato.actividad === "dormirDescanso" && gato.enSofa && !gato.ruta.length; }
  function enMesaGato() { return (gato.actividad === "mesa" || gato.actividad === "tirarCosa") && !gato.ruta.length && !!gato.objetivoMesa; }
  function enTecladoGato() { return gato.actividad === "dormirTeclado" && !gato.ruta.length && !!gato.objetivoMesa; }
  function durmiendoGato() {
    return !gato.ruta.length && (
      gato.actividad === "dormirPuf" || gato.actividad === "dormirVentana" ||
      gato.actividad === "dormirTeclado" || gato.actividad === "dormirChimenea" ||
      gato.actividad === "dormirDescanso"
    );
  }

  function soltarObjetoDeMesa(duenio) {
    const a = porId[duenio];
    if (!a || !a.p.mesa || objetosCaidos.length >= 3) return;
    const [mx, my] = a.p.mesa;
    const tipo = Math.random() < 0.5 ? "lapiz" : "vaso";
    const sx = (mx + 2) * TS + 12, sy = (my + 1) * TS - 6;
    const sueloY = (my + 1) * TS + 12 + Math.floor(Math.random() * 3);
    objetosCaidos.push({
      tipo, x: sx, y: sy, vx: 10 + Math.random() * 5, vy: -14,
      sueloY, rebotado: false, fase: "cayendo"
    });
  }

  function actualizarObjetosCaidos(dt) {
    if (reduce) return;
    for (let i = objetosCaidos.length - 1; i >= 0; i--) {
      const o = objetosCaidos[i];
      if (o.fase === "cayendo") {
        o.vy += 170 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        if (o.y >= o.sueloY) {
          o.y = o.sueloY;
          if (!o.rebotado) {
            o.rebotado = true;
            o.vy = -34;
            o.vx *= 0.45;
          } else {
            o.fase = "suelo";
            o.vx = 0; o.vy = 0;
          }
        }
      } else {
        // Si alguien pasa por al lado, lo recoge
        const recogedor = actores.find((a) => Math.hypot(a.x - o.x, a.y - o.y) < 22 && a.ruta.length > 0);
        if (recogedor) {
          recogedor.salto = 0.22;
          objetosCaidos.splice(i, 1);
        }
      }
    }
  }

  let relojRonroneo = null;
  function acariciarGato() {
    gato.ronroneo = 2.8;
    registrarCaricia();
    if (reduce) {
      clearTimeout(relojRonroneo);
      relojRonroneo = setTimeout(() => {
        gato.ronroneo = 0;
        pintarGatoUI();
        dibujar(0);
      }, 2800);
    } else if (!(gato.caza && gato.caza.fase === "saltar")) {
      gato.salto = 0.3;
    }
  }

  function cancelarCazaBit(devolverAlSuelo) {
    if (!gato.caza) return;
    if (devolverAlSuelo && gato.caza.bichoLlevado && !gato.caza.bichoLlevado.ambiente) {
      const b = gato.caza.bichoLlevado;
      const c = casillaLibreCercana(gato.x, gato.y);
      const pt = centro(c.x, c.y);
      b.x = pt.x; b.y = pt.y; b.ruta = []; b.siendoAtrapado = false; b.espera = 0.4;
      bichos.push(b);
    }
    if (gato.caza.bicho && gato.caza.bicho.ambiente) {
      const bAmb = gato.caza.bicho;
      bichos = bichos.filter((x) => x !== bAmb);
      if (seleccion === "BichoAmbiente") { seleccion = null; pintarDialogo(true); }
    }
    gato.caza = null;
    gato.proxCaza = 60 + Math.random() * 30;
    if (gato.actividad === "cazarBicho") {
      gato.actividad = "paseo";
      gato.ruta = [];
      gato.rutaDist = 0;
      gato.espera = 1.2;
      pintarGatoUI();
    }
  }

  function iniciarSaltoCaza(caza, b, forzarExito) {
    caza.fase = "saltar";
    caza.sx = gato.x; caza.sy = gato.y;
    caza.tx = b.x; caza.ty = b.y;
    const dxS = b.x - gato.x, dyS = b.y - gato.y;
    if (Math.abs(dxS) >= Math.abs(dyS)) gato.dir = dxS >= 0 ? "right" : "left";
    else gato.dir = dyS >= 0 ? "down" : "up";
    const distSalto = Math.hypot(dxS, dyS);
    caza.saltoT = 0;
    caza.saltoDur = Math.max(0.28, Math.min(0.65, distSalto / 95));
    caza.intentos += 1;
    caza.exito = (forzarExito || caza.intentos >= 2) ? true : (Math.random() < 0.85);
    caza.espantado = false;
    if (caza.exito) { b.ruta = []; b.espera = 2; }
    gato.ruta = [];
    gato.paso = 0;
    pintarGatoUI();
  }

  function iniciarCazaBit(b) {
    gato.actividad = "cazarBicho";
    gato.objetivoMesa = null;
    gato.objetivoSeguir = null;
    gato.visitaSala = null;
    gato.enSofa = false;
    gato.tiradoHecho = false;
    const cb = casilla(b);
    b.presaOx = cb.x;
    b.presaOy = cb.y;
    b.ruta = [];
    b.espera = 0.8 + Math.random() * 1.0;
    gato.caza = {
      fase: "acechar",
      bicho: b,
      bichoLlevado: null,
      tiempo: 0,
      acechoPausa: 0,
      recalculo: 0,
      destTx: cb.x, destTy: cb.y,
      agachado: Math.hypot(b.x - gato.x, b.y - gato.y) <= 60,
      intentos: 0,
      sx: gato.x, sy: gato.y, tx: b.x, ty: b.y,
      saltoT: 0, saltoDur: 0.28,
      exito: true, espantado: false,
      entregado: false, espera: 0
    };
    irAGato(cb.x, cb.y);
    pintarGatoUI();
  }

  function textoGato() {
    if (gato.actividad === "cazarBicho" && gato.caza) {
      if (gato.caza.fase === "acechar" || gato.caza.fase === "saltar") {
        return gato.caza.bicho && gato.caza.bicho.ambiente
          ? "Bit se agacha en silencio y acecha un bicho curioso de la oficina."
          : "Bit se agacha en silencio y acecha un bicho del bug.";
      }
      if (gato.caza.fase === "llevar") return "¡Bit ha cazado un bicho! Se lo lleva a Rober a su puesto.";
      if (gato.caza.fase === "entregar") return "Bit le entrega el bicho a Rober para que lo apunte.";
      if (gato.caza.fase === "fallo") return "El bicho se ha escapado del salto de Bit, ¡pero vuelve a intentarlo!";
    }
    if (gato.actividad === "disco") return "¡Bit está bailando en medio de la pista!";
    if (gato.actividad === "puntero") return "Bit está persiguiendo el puntero del ratón.";
    if (gato.actividad === "dormirTeclado" && gato.objetivoMesa) {
      return gato.ruta.length ? "Bit va hacia el teclado de " + gato.objetivoMesa + "." : "Bit se ha dormido sobre el teclado de " + gato.objetivoMesa + " y escribe «zzzz».";
    }
    if (gato.actividad === "tirarCosa" && gato.objetivoMesa) {
      return gato.ruta.length ? "Bit sube a la mesa de " + gato.objetivoMesa + " con mirada traviesa." : "Bit acaba de tirar algo de la mesa de " + gato.objetivoMesa + ".";
    }
    if (gato.actividad === "dormirPuf") {
      return gato.ruta.length ? "Bit va hacia su puf en la zona de descanso." : "Bit está durmiendo la siesta en el puf.";
    }
    if (gato.actividad === "dormirVentana") {
      if (gato.ruta.length) return "Bit se acerca a la cristalera buscando un hueco tranquilo.";
      return esNoche() ? "Bit está durmiendo la siesta junto a la cristalera." : "Bit está durmiendo la siesta al sol junto a la cristalera.";
    }
    if (gato.actividad === "dormirChimenea") {
      return gato.ruta.length ? "Bit va a acurrucarse junto a la chimenea del comedor." : "Bit está durmiendo la siesta al calor de la chimenea.";
    }
    if (gato.actividad === "dormirDescanso") {
      if (gato.enSofa) return gato.ruta.length ? "Bit va a echarse una siesta en el sofá de descanso." : "Bit está durmiendo la siesta en el sofá.";
      return gato.ruta.length ? "Bit va a tumbarse sobre la alfombra de descanso." : "Bit está durmiendo la siesta sobre la alfombra de descanso.";
    }
    if (gato.actividad === "mesa" && gato.objetivoMesa) {
      return gato.ruta.length ? "Bit va a subirse a la mesa de " + gato.objetivoMesa + "." : "Bit se ha subido a la mesa de " + gato.objetivoMesa + " y vigila junto al teclado.";
    }
    if (gato.actividad === "seguir" && gato.objetivoSeguir) {
      return "Bit está siguiendo a " + gato.objetivoSeguir + " por la oficina.";
    }
    if (gato.actividad === "agua") {
      return gato.ruta.length ? "Bit va hacia la fuente a beber agua." : "Bit está bebiendo agua junto a la fuente.";
    }
    if (gato.actividad === "visitarSala" && gato.visitaSala) {
      return gato.ruta.length ? "Bit va de visita " + aZona(gato.visitaSala) + "." : "Bit está cotilleando por " + deZona(gato.visitaSala) + ".";
    }
    const cg = casilla(gato), sg = salaEn(cg.x, cg.y);
    if (sg) return gato.ruta.length ? "Bit está paseando por " + deZona(sg) + "." : "Bit está cotilleando por " + deZona(sg) + ".";
    return gato.ruta.length ? "Bit está paseando por la oficina." : "Bit está cotilleando por los pasillos.";
  }

  function cortoGato() {
    if (gato.ronroneo > 0) return "Mimos";
    if (gato.actividad === "cazarBicho") return "Caza";
    if (gato.actividad === "disco") return "Baila";
    if (gato.actividad === "puntero") return "Caza";
    if (gato.actividad === "tirarCosa") return "Trasto";
    if (gato.actividad === "dormirPuf" || gato.actividad === "dormirVentana" || gato.actividad === "dormirTeclado" || gato.actividad === "dormirChimenea" || gato.actividad === "dormirDescanso") return "Siesta";
    if (gato.actividad === "mesa") return "Mesa";
    if (gato.actividad === "seguir") return "Sigue";
    if (gato.actividad === "agua") return "Agua";
    if (gato.actividad === "visitarSala") return "Visita";
    return "Paseo";
  }

  function metaGato() {
    const pref = gato.ronroneo > 0 ? "Ronroneando · " : "";
    const suf = " · Bichos cazados: " + bichosCazados;
    if (gato.actividad === "cazarBicho" && gato.caza) {
      if (gato.caza.fase === "llevar" || gato.caza.fase === "entregar") return pref + "Llevando un bicho a Rober" + suf;
      return pref + "Cazando un bicho" + suf;
    }
    if (gato.actividad === "disco") return pref + "Modo discoteca" + suf;
    if (gato.actividad === "puntero") return pref + "Persiguiendo el ratón" + suf;
    if (gato.actividad === "dormirTeclado" && gato.objetivoMesa) return pref + "Teclado de " + gato.objetivoMesa + suf;
    if (gato.actividad === "tirarCosa" && gato.objetivoMesa) return pref + "Mesa de " + gato.objetivoMesa + suf;
    if (gato.actividad === "dormirPuf") return pref + "Puf de descanso" + suf;
    if (gato.actividad === "dormirVentana") return pref + "Junto a la cristalera" + suf;
    if (gato.actividad === "dormirChimenea") return pref + "Junto a la chimenea" + suf;
    if (gato.actividad === "dormirDescanso") return pref + (gato.enSofa ? "Sofá de descanso" : "Alfombra de descanso") + suf;
    if (gato.actividad === "mesa" && gato.objetivoMesa) return pref + "Mesa de " + gato.objetivoMesa + suf;
    if (gato.actividad === "seguir" && gato.objetivoSeguir) return pref + "Siguiendo a " + gato.objetivoSeguir + suf;
    if (gato.actividad === "agua") return pref + "Fuente de agua" + suf;
    const cg = casilla(gato), sg = salaEn(cg.x, cg.y);
    if (sg) return pref + enZona(sg) + suf;
    if (enPasillo(cg.x, cg.y)) return pref + "Paseando por el pasillo" + suf;
    if (gato.actividad === "visitarSala" && gato.visitaSala) return pref + enZona(gato.visitaSala) + suf;
    return pref + "Paseando por el pasillo" + suf;
  }

  const OPCIONES_GATO = [
    { tipo: "paseo", peso: 16 },
    { tipo: "visitarSala", peso: 14 },
    { tipo: "dormirPuf", peso: 11 },
    { tipo: "dormirVentana", peso: 10 },
    { tipo: "dormirChimenea", peso: 13 },
    { tipo: "dormirDescanso", peso: 13 },
    { tipo: "dormirTeclado", peso: 14 },
    { tipo: "tirarCosa", peso: 14 },
    { tipo: "mesa", peso: 9 },
    { tipo: "seguir", peso: 11 },
    { tipo: "agua", peso: 8 }
  ];

  function elegirActividadGato() {
    gato.objetivoMesa = null;
    gato.objetivoSeguir = null;
    gato.visitaSala = null;
    gato.enSofa = false;
    gato.tiradoHecho = false;
    const restantes = OPCIONES_GATO.filter((o) => o.tipo === "paseo" || o.tipo !== gato.ultimaActividad);
    const orden = [];
    while (restantes.length) {
      const total = restantes.reduce((s, o) => s + o.peso, 0);
      let r = Math.random() * total, idx = 0;
      for (let i = 0; i < restantes.length; i++) {
        r -= restantes[i].peso;
        if (r <= 0) { idx = i; break; }
      }
      orden.push(restantes.splice(idx, 1)[0].tipo);
    }
    if (!orden.includes("paseo")) orden.push("paseo");

    for (const tipo of orden) {
      if (tipo === "dormirTeclado") {
        const trabajando = actores.filter((a) =>
          a.p.mesa && estadoDe(a.p.id).estado === "trabajando" && !a.ruta.length && a.actividad === "sitio"
        );
        if (trabajando.length) {
          const a = elegirAlAzar(trabajando);
          const [mx, my] = a.p.mesa;
          gato.actividad = "dormirTeclado"; gato.ultimaActividad = "dormirTeclado";
          gato.objetivoMesa = a.p.id;
          irAGato(mx + 1, my + 1, { x: (mx + 1) * TS + 8, y: (my + 1) * TS - 3 });
          gato.espera = 9 + Math.random() * 7;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "tirarCosa" && objetosCaidos.length < 3) {
        const mesas = actores.filter((a) => a.p.mesa);
        if (mesas.length) {
          const a = elegirAlAzar(mesas);
          const [mx, my] = a.p.mesa;
          gato.actividad = "tirarCosa"; gato.ultimaActividad = "tirarCosa";
          gato.objetivoMesa = a.p.id;
          gato.tiradoHecho = false;
          irAGato(mx + 2, my + 1, { x: (mx + 2) * TS + 8, y: (my + 1) * TS - 6 });
          gato.espera = 2.6;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "dormirPuf") {
        gato.actividad = "dormirPuf"; gato.ultimaActividad = "dormirPuf";
        irAGato(PUF_POS.tx, PUF_POS.ty, { x: PUF_POS.fx, y: PUF_POS.fy });
        gato.espera = 10 + Math.random() * 8;
        pintarGatoUI();
        return;
      }
      if (tipo === "dormirVentana") {
        const libres = VENTANA_SITIOS.filter((v) => !casillaConPersona(v.x, v.y));
        if (libres.length) {
          const v = elegirAlAzar(libres);
          gato.actividad = "dormirVentana"; gato.ultimaActividad = "dormirVentana";
          irAGato(v.x, v.y);
          gato.espera = 10 + Math.random() * 8;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "dormirChimenea") {
        const libres = CHIMENEA_GATO.filter((c) => !bloqueado[c.y][c.x] && !casillaConPersona(c.x, c.y));
        if (libres.length) {
          const c = libres[0];
          gato.actividad = "dormirChimenea"; gato.ultimaActividad = "dormirChimenea";
          irAGato(c.x, c.y);
          gato.espera = 10 + Math.random() * 8;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "dormirDescanso") {
        const sofaLibres = SITIOS_SOFA.filter((s) => !casillaConPersona(s.x, s.y));
        const alfLibres = ALFOMBRA_GATO.filter((c) => !casillaConPersona(c.x, c.y));
        if (sofaLibres.length && (Math.random() < 0.55 || !alfLibres.length)) {
          const s = elegirAlAzar(sofaLibres);
          gato.actividad = "dormirDescanso"; gato.ultimaActividad = "dormirDescanso";
          gato.enSofa = true;
          irAGato(s.x, s.y, { x: s.fx, y: s.fy - 2 });
          gato.espera = 10 + Math.random() * 8;
          pintarGatoUI();
          return;
        }
        if (alfLibres.length) {
          const c = elegirAlAzar(alfLibres);
          gato.actividad = "dormirDescanso"; gato.ultimaActividad = "dormirDescanso";
          gato.enSofa = false;
          irAGato(c.x, c.y);
          gato.espera = 10 + Math.random() * 8;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "mesa") {
        const trabajando = actores.filter((a) =>
          a.p.mesa && estadoDe(a.p.id).estado === "trabajando" && !a.ruta.length && a.actividad === "sitio"
        );
        if (trabajando.length) {
          const a = elegirAlAzar(trabajando);
          const [mx, my] = a.p.mesa;
          gato.actividad = "mesa"; gato.ultimaActividad = "mesa";
          gato.objetivoMesa = a.p.id;
          irAGato(mx + 2, my + 1, { x: (mx + 2) * TS + 8, y: (my + 1) * TS - 6 });
          gato.espera = 9 + Math.random() * 7;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "seguir") {
        const paseando = actores.filter((a) => !estaOcultoEnBano(a) && a.actividad !== "bano" && (a.ruta.length > 0 || a.actividad === "paseo"));
        if (paseando.length) {
          const a = elegirAlAzar(paseando);
          gato.actividad = "seguir"; gato.ultimaActividad = "seguir";
          gato.objetivoSeguir = a.p.id;
          gato.espera = 8 + Math.random() * 6;
          gato.recalculo = 0;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "agua") {
        const libres = FUENTE_GATO.filter((s) => !bloqueado[s.y][s.x] && !casillaConPersona(s.x, s.y));
        if (libres.length) {
          const s = libres[0];
          gato.actividad = "agua"; gato.ultimaActividad = "agua";
          gato.dirAgua = s.mira;
          irAGato(s.x, s.y);
          gato.espera = 5 + Math.random() * 4;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "visitarSala") {
        const actual = casilla(gato);
        const sAct = salaEn(actual.x, actual.y);
        const salasOrden = barajar(SALAS);
        let elegida = null, destinoC = null;
        for (let pass = 0; pass < 2 && !destinoC; pass++) {
          for (let i = 0; i < salasOrden.length; i++) {
            const s = salasOrden[i];
            if (pass === 0 && sAct && s.id === sAct.id) continue;
            const cands = (SITIOS_VISITA_SALA[s.id] || []).filter((c) => !bloqueado[c.y][c.x] && !casillaConPersona(c.x, c.y));
            if (cands.length) {
              elegida = s;
              destinoC = elegirAlAzar(cands);
              break;
            }
          }
        }
        if (elegida && destinoC) {
          gato.actividad = "visitarSala"; gato.ultimaActividad = "visitarSala";
          gato.visitaSala = elegida;
          gato.dirAgua = destinoC.mira;
          irAGato(destinoC.x, destinoC.y);
          gato.espera = 7 + Math.random() * 7;
          pintarGatoUI();
          return;
        }
      }
      if (tipo === "paseo") {
        const actual = casilla(gato);
        const libres = SUELO_GATO.filter((c) =>
          !esPuerta(c.x, c.y) &&
          !casillaConPersona(c.x, c.y) && (c.x !== actual.x || c.y !== actual.y)
        );
        if (libres.length) {
          const c = elegirAlAzar(libres);
          gato.actividad = "paseo"; gato.ultimaActividad = "paseo";
          irAGato(c.x, c.y);
          gato.espera = 2.5 + Math.random() * 3.5;
          pintarGatoUI();
          return;
        }
      }
    }
    gato.actividad = "paseo";
    gato.espera = 2;
    pintarGatoUI();
  }

  function casillaLibreCercana(px, py) {
    const tx = Math.max(1, Math.min(COLS - 2, Math.floor(px / TS)));
    const ty = Math.max(2, Math.min(ROWS - 2, Math.floor(py / TS)));
    if (!bloqueado[ty][tx] && !enInteriorBano(tx, ty) && !esPuertaBano(tx, ty)) return { x: tx, y: ty };
    let mejor = null, mejorD = 1e9;
    for (const c of SUELO_GATO) {
      const d = Math.hypot(c.x * TS + 8 - px, c.y * TS + 8 - py);
      if (d < mejorD) { mejorD = d; mejor = c; }
    }
    return mejor || { x: SALA_PUESTOS.x1 + 2, y: Math.floor(ROWS / 2) };
  }

  function actualizarGato(dt) {
    if (gato.ronroneo > 0) {
      gato.ronroneo = Math.max(0, gato.ronroneo - dt);
      if (gato.ronroneo === 0) pintarGatoUI();
    }
    if (gato.salto > 0) gato.salto = Math.max(0, gato.salto - dt);
    if (gato.punteroCooldown > 0) gato.punteroCooldown = Math.max(0, gato.punteroCooldown - dt);
    if (reduce) return;

    // En modo discoteca, Bit baila en el centro
    if (gato.actividad === "disco") {
      if (!disco.activa) { elegirActividadGato(); return; }
      if (gato.ruta.length) {
        const cgD = casilla(gato);
        const multP = enPasillo(cgD.x, cgD.y) ? 1.5 : 1;
        const sig = gato.ruta[0], vel = gato.vel * 1.35 * multP * dt;
        const dx = sig.x - gato.x, dy = sig.y - gato.y, dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > Math.abs(dy)) gato.dir = dx > 0 ? "right" : "left"; else if (dy !== 0) gato.dir = dy > 0 ? "down" : "up";
        if (dist <= vel) { gato.x = sig.x; gato.y = sig.y; gato.ruta.shift(); } else { gato.x += dx / dist * vel; gato.y += dy / dist * vel; }
        gato.paso += dt * 8 * multP;
      } else {
        gato.paso = 0;
      }
      return;
    }

    // Modo caza de bichos: acechar agachado, saltar, llevar a la garita y entregar a Rober
    if (gato.actividad === "cazarBicho" && gato.caza) {
      const caza = gato.caza;
      if (caza.fase === "acechar") {
        let b = caza.bicho;
        if (!b || !bichos.includes(b) || b.siendoAtrapado) {
          b = crearBichoAmbienteCercaDeBit();
          if (!b) {
            gato.caza = null;
            gato.proxCaza = 60 + Math.random() * 30;
            elegirActividadGato();
            return;
          }
          caza.bicho = b;
          caza.destTx = -1;
          caza.recalculo = 0;
        }
        caza.tiempo += dt;
        const dxB = b.x - gato.x, dyB = b.y - gato.y, distB = Math.hypot(dxB, dyB);
        if (distB <= 26 && lineaRectaLibre(gato.x, gato.y, b.x, b.y)) {
          caza.agachado = true;
          gato.ruta = [];
          gato.paso = 0;
          if (Math.abs(dxB) >= Math.abs(dyB)) gato.dir = dxB >= 0 ? "right" : "left";
          else gato.dir = dyB >= 0 ? "down" : "up";
          caza.acechoPausa += dt;
          if (caza.acechoPausa >= 0.6) {
            iniciarSaltoCaza(caza, b, false);
          }
          return;
        }
        if (caza.tiempo >= 25) {
          if (lineaRectaLibre(gato.x, gato.y, b.x, b.y)) {
            iniciarSaltoCaza(caza, b, true);
          } else {
            acercarPresaABit(b);
            caza.tiempo = 18;
            caza.destTx = -1;
            caza.recalculo = 0;
          }
          return;
        }
        caza.acechoPausa = 0;
        caza.recalculo -= dt;
        const cb = casilla(b);
        if (!gato.ruta.length || (caza.recalculo <= 0 && (cb.x !== caza.destTx || cb.y !== caza.destTy))) {
          caza.recalculo = 0.6;
          caza.destTx = cb.x;
          caza.destTy = cb.y;
          irAGato(cb.x, cb.y);
        }
        if (gato.ruta.length) {
          const agachado = distB <= 60;
          caza.agachado = agachado;
          const cgA = casilla(gato);
          const multP = (!agachado && enPasillo(cgA.x, cgA.y)) ? 1.5 : 1;
          const velPx = (agachado ? 18 : 40) * multP;
          const sig = gato.ruta[0], vel = velPx * dt;
          const dx = sig.x - gato.x, dy = sig.y - gato.y, dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > Math.abs(dy)) gato.dir = dx > 0 ? "right" : "left"; else if (dy !== 0) gato.dir = dy > 0 ? "down" : "up";
          if (dist <= vel) { gato.x = sig.x; gato.y = sig.y; gato.ruta.shift(); } else { gato.x += dx / dist * vel; gato.y += dy / dist * vel; }
          gato.paso += dt * (agachado ? 4.5 : 8 * multP);
        }
        return;
      }
      if (caza.fase === "saltar") {
        const b = caza.bicho;
        caza.saltoT += dt;
        const p = Math.min(1, caza.saltoT / caza.saltoDur);
        gato.x = caza.sx + (caza.tx - caza.sx) * p;
        gato.y = caza.sy + (caza.ty - caza.sy) * p;
        if (!caza.exito && !caza.espantado && p >= 0.4) {
          caza.espantado = true;
          if (b && bichos.includes(b) && !b.siendoAtrapado) {
            b.asustado = 1.2;
            moverBichoPresa(b, gato, 3);
            b.espera = 0.5;
          }
        }
        if (p >= 1) {
          if (caza.exito && b && bichos.includes(b) && !b.siendoAtrapado) {
            bichos = bichos.filter((x) => x !== b);
            if (seleccion === "BichoAmbiente" && b.ambiente) { seleccion = null; pintarDialogo(true); }
            caza.bichoLlevado = b;
            caza.bicho = null;
            caza.fase = "llevar";
            encolarAviso("Bit ha cazado un bicho", 4);
            irAGato(GARITA_ENTREGA.x, GARITA_ENTREGA.y);
            pintarGatoUI();
          } else {
            caza.fase = "fallo";
            caza.espera = 1.1;
            gato.ruta = [];
            gato.paso = 0;
            pintarGatoUI();
          }
        }
        return;
      }
      if (caza.fase === "llevar") {
        if (!caza.bichoLlevado) {
          gato.caza = null;
          gato.proxCaza = 60 + Math.random() * 30;
          elegirActividadGato();
          return;
        }
        if (gato.ruta.length) {
          const cgL = casilla(gato);
          const multP = enPasillo(cgL.x, cgL.y) ? 1.5 : 1;
          const velLlevar = Math.max(36 * multP, (gato.rutaDist || 0) / 20);
          const sig = gato.ruta[0], vel = velLlevar * dt;
          const dx = sig.x - gato.x, dy = sig.y - gato.y, dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > Math.abs(dy)) gato.dir = dx > 0 ? "right" : "left"; else if (dy !== 0) gato.dir = dy > 0 ? "down" : "up";
          if (dist <= vel) { gato.x = sig.x; gato.y = sig.y; gato.ruta.shift(); } else { gato.x += dx / dist * vel; gato.y += dy / dist * vel; }
          gato.paso += dt * (velLlevar / 4.5);
          return;
        }
        gato.paso = 0;
        gato.rutaDist = 0;
        gato.dir = GARITA_ENTREGA.mira;
        caza.fase = "entregar";
        caza.tiempo = 0;
        caza.entregado = false;
        iniciarReaccionEntregaRober();
        pintarGatoUI();
        return;
      }
      if (caza.fase === "entregar") {
        gato.dir = GARITA_ENTREGA.mira;
        gato.paso = 0;
        caza.tiempo += dt;
        if (!caza.entregado && caza.tiempo >= 0.9) {
          caza.entregado = true;
          completarEntregaBichoARober();
        }
        if (caza.tiempo >= 2.2) {
          gato.caza = null;
          gato.proxCaza = 60 + Math.random() * 30;
          elegirActividadGato();
        }
        return;
      }
      if (caza.fase === "fallo") {
        gato.paso = 0;
        caza.espera -= dt;
        if (caza.espera <= 0) {
          let b = caza.bicho;
          if (!b || !bichos.includes(b) || b.siendoAtrapado) {
            b = crearBichoAmbienteCercaDeBit();
          }
          if (b) {
            const cb = casilla(b);
            b.presaOx = cb.x; b.presaOy = cb.y;
            caza.bicho = b;
            caza.fase = "acechar";
            caza.acechoPausa = 0;
            caza.recalculo = 0;
            caza.destTx = -1;
            pintarGatoUI();
          } else {
            gato.caza = null;
            gato.proxCaza = 60 + Math.random() * 30;
            elegirActividadGato();
          }
        }
        return;
      }
    }

    // Cada 60-90 s desde que terminó la caza anterior, aunque esté dormido (solo se aplaza en discoteca o cumpleaños)
    if (!disco.activa && !cumpleFiesta.activa) {
      gato.proxCaza -= dt;
      if (gato.proxCaza <= 0) {
        let objetivo = null, mejorD = 1e9;
        for (let i = 0; i < bichos.length; i++) {
          const b = bichos[i];
          if (b.siendoAtrapado) continue;
          const db = Math.hypot(b.x - gato.x, b.y - gato.y);
          if (db < mejorD) { mejorD = db; objetivo = b; }
        }
        if (!objetivo || mejorD > 10 * TS) {
          const amb = crearBichoAmbienteCercaDeBit();
          if (amb) objetivo = amb;
        }
        if (objetivo) {
          iniciarCazaBit(objetivo);
          return;
        }
      }
    }

    // Perseguir el puntero del ratón unos segundos y luego aburrirse (solo en escritorio y sin movimiento reducido)
    if (tieneRaton && punteroMapa.dentro && punteroMapa.activo && gato.actividad !== "puntero" && gato.actividad !== "cazarBicho" && gato.punteroCooldown <= 0 && !disco.activa) {
      gato.actividad = "puntero";
      gato.objetivoMesa = null;
      gato.objetivoSeguir = null;
      gato.visitaSala = null;
      gato.enSofa = false;
      gato.espera = 4.5 + Math.random() * 2.5;
      gato.recalculo = 0;
      punteroMapa.activo = false;
      pintarGatoUI();
    }
    if (gato.actividad === "puntero") {
      gato.espera -= dt;
      if (!punteroMapa.dentro || gato.espera <= 0 || disco.activa) {
        gato.punteroCooldown = 14 + Math.random() * 10;
        elegirActividadGato();
        return;
      }
      gato.recalculo -= dt;
      if (gato.recalculo <= 0) {
        gato.recalculo = 0.25;
        const dest = casillaLibreCercana(punteroMapa.x, punteroMapa.y);
        const cg = casilla(gato);
        if (dest.x !== cg.x || dest.y !== cg.y) irAGato(dest.x, dest.y);
      }
    }

    // Si está siguiendo a alguien, persigue una casilla libre adyacente sin pisarle (sin entrar en los baños)
    if (gato.actividad === "seguir") {
      const a = gato.objetivoSeguir && porId[gato.objetivoSeguir];
      gato.espera -= dt;
      if (!a || gato.espera <= 0 || estaOcultoEnBano(a) || a.actividad === "bano") { elegirActividadGato(); return; }
      gato.recalculo -= dt;
      if (gato.recalculo <= 0) {
        gato.recalculo = 0.45;
        const ca = casilla(a);
        const cg = casilla(gato);
        const ady = [[0, 1], [0, -1], [1, 0], [-1, 0]]
          .map(([dx, dy]) => ({ x: ca.x + dx, y: ca.y + dy }))
          .filter((c) => c.x > 0 && c.x < COLS - 1 && c.y >= 2 && c.y < ROWS - 1 && !bloqueado[c.y][c.x] && !enInteriorBano(c.x, c.y) && !esPuertaBano(c.x, c.y) && !casillaConPersona(c.x, c.y));
        if (ady.length) {
          ady.sort((p, q) => (Math.abs(p.x - cg.x) + Math.abs(p.y - cg.y)) - (Math.abs(q.x - cg.x) + Math.abs(q.y - cg.y)));
          const meta = ady[0];
          if (meta.x !== cg.x || meta.y !== cg.y) irAGato(meta.x, meta.y);
        }
      }
    }

    // Si está en una mesa o teclado pero la persona deja de trabajar o se levanta, baja
    if (gato.actividad === "mesa" || gato.actividad === "dormirTeclado") {
      const a = gato.objetivoMesa && porId[gato.objetivoMesa];
      if (!a || estadoDe(a.p.id).estado !== "trabajando" || a.actividad !== "sitio" || a.ruta.length) {
        elegirActividadGato();
        return;
      }
    }

    if (gato.ruta.length) {
      const cgN = casilla(gato);
      const multP = enPasillo(cgN.x, cgN.y) ? 1.5 : 1;
      const sig = gato.ruta[0], vel = (gato.actividad === "puntero" ? 48 : gato.vel) * multP * dt;
      const dx = sig.x - gato.x, dy = sig.y - gato.y, dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > Math.abs(dy)) gato.dir = dx > 0 ? "right" : "left"; else if (dy !== 0) gato.dir = dy > 0 ? "down" : "up";
      if (dist <= vel) { gato.x = sig.x; gato.y = sig.y; gato.ruta.shift(); } else { gato.x += dx / dist * vel; gato.y += dy / dist * vel; }
      gato.paso += dt * (gato.actividad === "puntero" ? 9 : 7) * multP;
      if (!gato.ruta.length) {
        if ((gato.actividad === "agua" || gato.actividad === "visitarSala") && gato.dirAgua) gato.dir = gato.dirAgua;
        else if (gato.actividad === "mesa" || gato.actividad === "tirarCosa") gato.dir = "down";
        pintarGatoUI();
      } else if (seleccion === "Bit") {
        const sgNow = salaEn(cgN.x, cgN.y);
        const uClaveG = sgNow ? sgNow.id : (enPasillo(cgN.x, cgN.y) ? "pasillo" : "");
        if (uClaveG !== gato.ultUbicacionClave) {
          gato.ultUbicacionClave = uClaveG;
          pintarDialogo(false);
        }
      }
      return;
    }

    gato.paso = 0;

    // Al llegar al borde de la mesa en "tirarCosa", empuja algo al suelo
    if (gato.actividad === "tirarCosa" && !gato.tiradoHecho && gato.espera <= 1.8) {
      gato.tiradoHecho = true;
      gato.salto = 0.24;
      soltarObjetoDeMesa(gato.objetivoMesa);
      pintarGatoUI();
    }

    // Nunca quedarse encima de nadie (salvo en el puf, mesa o teclado, donde no pisan personas)
    if (!enPufGato() && !enMesaGato() && !enTecladoGato()) {
      const gx = Math.max(0, Math.min(COLS - 1, Math.floor(gato.x / TS)));
      const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((gato.y - 1) / TS)));
      let ocupada = reservas.has(claveCasilla(gx, gy));
      if (!ocupada) {
        for (let i = 0; i < actores.length; i++) {
          const a = actores[i];
          if (Math.hypot(a.x - gato.x, a.y - gato.y) < 13) { ocupada = true; break; }
        }
      }
      if (ocupada) { elegirActividadGato(); return; }
    }

    if (gato.actividad === "seguir" || gato.actividad === "puntero") return;

    gato.espera -= dt;
    if (gato.espera <= 0) elegirActividadGato();
  }

  // ---------------- Robot de limpieza (BFS, brillo breve, esquiva personas sin bloquear) ----------------
  const SUELO_ROBOT = [];
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      if (bloqueado[y][x]) continue;
      if (esPuerta(x, y) || enInteriorBano(x, y)) continue;
      if (x === PLANTA_SEM_POS.x && y === PLANTA_SEM_POS.y) continue;
      SUELO_ROBOT.push({ x, y });
    }
  }
  const ROBOT_BRILLOS = [];
  for (let i = 0; i < 24; i++) ROBOT_BRILLOS.push({ activo: false, x: 0, y: 0, t: 0, dur: 0.9 });
  const robot = {
    x: ROBOT_DOCK.x * TS + 8,
    y: ROBOT_DOCK.y * TS + 11,
    dir: "down",
    vel: 22,
    ruta: [],
    destTx: ROBOT_DOCK.x,
    destTy: ROBOT_DOCK.y,
    espera: reduce ? 999 : 1.0,
    esquivaCd: 0,
    atascos: 0,
    paso: 0,
    pitido: 0,
    salto: 0,
    proxBrillo: 0.3,
    brilloIdx: 0,
    ultUbicacionClave: "",
    relojPitidoReduce: null
  };

  function personaEnCasillaRobot(tx, ty) {
    for (let i = 0; i < actores.length; i++) {
      const a = actores[i];
      if (estaOcultoEnBano(a)) continue;
      if (Math.floor(a.x / TS) === tx && Math.floor((a.y - 1) / TS) === ty) return true;
    }
    return false;
  }

  function caminoRobot(desde, hasta, evitarPersonas) {
    if (desde.x < 1 || desde.y < 2 || desde.x >= COLS - 1 || desde.y >= ROWS - 1) return null;
    if (hasta.x < 1 || hasta.y < 2 || hasta.x >= COLS - 1 || hasta.y >= ROWS - 1) return null;
    const ini = desde.y * COLS + desde.x;
    const fin = hasta.y * COLS + hasta.x;
    if (ini === fin) return [{ x: desde.x, y: desde.y }];
    bfsGen += 1;
    if (bfsGen === 0xffffffff) { bfsVis.fill(0); bfsGen = 1; }
    const gen = bfsGen;
    bfsVis[ini] = gen;
    bfsPrev[ini] = -1;
    let head = 0, tail = 0;
    bfsCola[tail++] = ini;
    while (head < tail) {
      const idx = bfsCola[head++];
      if (idx === fin) break;
      const cx = idx % COLS, cy = (idx - cx) / COLS;
      if (cx + 1 < COLS - 1) {
        const ni = idx + 1;
        if (bfsVis[ni] !== gen && !bloqueado[cy][cx + 1] && (!evitarPersonas || !personaEnCasillaRobot(cx + 1, cy))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cx > 1) {
        const ni = idx - 1;
        if (bfsVis[ni] !== gen && !bloqueado[cy][cx - 1] && (!evitarPersonas || !personaEnCasillaRobot(cx - 1, cy))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cy + 1 < ROWS - 1) {
        const ni = idx + COLS;
        if (bfsVis[ni] !== gen && !bloqueado[cy + 1][cx] && (!evitarPersonas || !personaEnCasillaRobot(cx, cy + 1))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
      if (cy > 2) {
        const ni = idx - COLS;
        if (bfsVis[ni] !== gen && !bloqueado[cy - 1][cx] && (!evitarPersonas || !personaEnCasillaRobot(cx, cy - 1))) {
          bfsVis[ni] = gen; bfsPrev[ni] = idx; bfsCola[tail++] = ni;
        }
      }
    }
    if (bfsVis[fin] !== gen) return null;
    const out = [];
    for (let cur = fin; cur !== -1; cur = bfsPrev[cur]) {
      const x = cur % COLS;
      out.push({ x, y: (cur - x) / COLS });
    }
    out.reverse();
    return out;
  }

  function fijarRutaRobot(tx, ty, evitarPersonas) {
    const cr = casilla(robot);
    const ruta = caminoRobot(cr, { x: tx, y: ty }, evitarPersonas);
    if (!ruta || ruta.length < 2) return false;
    robot.ruta = ruta.slice(1).map((c) => centro(c.x, c.y));
    const cIni = centro(cr.x, cr.y);
    if ((Math.abs(robot.x - cIni.x) > 0.5 || Math.abs(robot.y - cIni.y) > 0.5) && !bloqueado[cr.y][cr.x]) {
      const sig = robot.ruta[0];
      const mismaRecta = sig && (
        (Math.abs(sig.y - cIni.y) < 0.5 && Math.abs(robot.y - cIni.y) <= 0.5) ||
        (Math.abs(sig.x - cIni.x) < 0.5 && Math.abs(robot.x - cIni.x) <= 0.5)
      );
      if (!mismaRecta) robot.ruta.unshift(cIni);
    }
    robot.destTx = tx;
    robot.destTy = ty;
    return true;
  }

  function elegirDestinoRobot() {
    const cr = casilla(robot);
    for (let intento = 0; intento < 12; intento++) {
      let c;
      if (intento < 4 && Math.random() < 0.45 && PASILLO.length) {
        c = elegirAlAzar(PASILLO);
      } else {
        c = elegirAlAzar(SUELO_ROBOT);
      }
      if (!c || (c.x === cr.x && c.y === cr.y)) continue;
      if (bloqueado[c.y][c.x] || personaEnCasillaRobot(c.x, c.y)) continue;
      if (fijarRutaRobot(c.x, c.y, true)) {
        robot.atascos = 0;
        return;
      }
    }
    robot.ruta = [];
    robot.espera = 1.2;
  }

  function tocarRobot() {
    robot.pitido = 1.8;
    clearTimeout(robot.relojPitidoReduce);
    if (reduce) {
      dibujar(0);
      robot.relojPitidoReduce = setTimeout(() => {
        robot.pitido = 0;
        dibujar(0);
      }, 1800);
    } else {
      robot.salto = 0.24;
    }
  }

  function textoRobot() {
    if (reduce) return "¡Bip! Aparcado en su base de recepción, listo para dejar la oficina reluciente.";
    const cr = casilla(robot), sr = salaEn(cr.x, cr.y);
    if (sr) return "¡Bip! Repasando el suelo " + delZona(sr) + " con mimo y esquivando zapatos.";
    return "¡Bip! Limpiando los pasillos de la oficina sin molestar a nadie.";
  }

  function metaRobot() {
    if (reduce) return "Aparcado · En recepción";
    const cr = casilla(robot), sr = salaEn(cr.x, cr.y);
    if (sr) return "Limpiando · " + enZona(sr);
    return "Limpiando el pasillo";
  }

  function actualizarRobot(dt) {
    if (robot.pitido > 0 && !reduce) robot.pitido = Math.max(0, robot.pitido - dt);
    if (robot.salto > 0 && !reduce) robot.salto = Math.max(0, robot.salto - dt);
    if (robot.esquivaCd > 0) robot.esquivaCd = Math.max(0, robot.esquivaCd - dt);
    for (let i = 0; i < ROBOT_BRILLOS.length; i++) {
      const br = ROBOT_BRILLOS[i];
      if (!br.activo) continue;
      br.t += dt;
      if (br.t >= br.dur) br.activo = false;
    }
    if (reduce) return;

    if (robot.ruta.length) {
      const sig = robot.ruta[0];
      const dx = sig.x - robot.x, dy = sig.y - robot.y, dist = Math.hypot(dx, dy);
      const nx = dist > 0.01 ? dx / dist : 0, ny = dist > 0.01 ? dy / dist : 0;
      // Comprobar si hay alguna persona justo delante para esquivarla sin bloquear
      let choca = false;
      const fx = robot.x + nx * 11, fy = robot.y + ny * 11;
      for (let i = 0; i < actores.length; i++) {
        const a = actores[i];
        if (estaOcultoEnBano(a)) continue;
        if (Math.hypot(a.x - fx, a.y - fy) < 13 || Math.hypot(a.x - sig.x, a.y - sig.y) < 11) {
          choca = true;
          break;
        }
      }
      if (choca) {
        if (robot.esquivaCd <= 0) {
          robot.esquivaCd = 0.7;
          robot.atascos += 1;
          if (robot.atascos <= 2 && fijarRutaRobot(robot.destTx, robot.destTy, true)) {
            return;
          }
          // Buscar un paso lateral libre si el destino actual está tapado
          const cr = casilla(robot);
          let pasoLateral = false;
          for (let i = 0; i < ADY_5.length - 1; i++) {
            const tx = cr.x + ADY_5[i][0], ty = cr.y + ADY_5[i][1];
            if (tx <= 0 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1) continue;
            if (bloqueado[ty][tx] || enInteriorBano(tx, ty) || esPuertaBano(tx, ty) || personaEnCasillaRobot(tx, ty)) continue;
            robot.ruta = [centro(tx, ty)];
            pasoLateral = true;
            break;
          }
          if (!pasoLateral) {
            robot.ruta = [];
            robot.espera = 0.6;
          }
          if (robot.atascos >= 3) {
            robot.atascos = 0;
            elegirDestinoRobot();
          }
        }
        return;
      }
      const rtx = Math.max(0, Math.min(COLS - 1, Math.floor(robot.x / TS)));
      const rty = Math.max(0, Math.min(ROWS - 1, Math.floor((robot.y - 1) / TS)));
      const multP = enPasillo(rtx, rty) ? 1.25 : 1;
      const vel = robot.vel * multP * dt;
      if (Math.abs(dx) > Math.abs(dy)) robot.dir = dx > 0 ? "right" : "left";
      else if (dy !== 0) robot.dir = dy > 0 ? "down" : "up";
      if (dist <= vel) { robot.x = sig.x; robot.y = sig.y; robot.ruta.shift(); }
      else { robot.x += nx * vel; robot.y += ny * vel; }
      robot.paso += dt * 7;
      robot.proxBrillo -= dt;
      if (robot.proxBrillo <= 0) {
        robot.proxBrillo = 0.34;
        const br = ROBOT_BRILLOS[robot.brilloIdx];
        robot.brilloIdx = (robot.brilloIdx + 1) % ROBOT_BRILLOS.length;
        br.activo = true;
        br.x = Math.round(robot.x - nx * 4);
        br.y = Math.round(robot.y - 2 - ny * 4);
        br.t = 0;
        br.dur = 0.85;
      }
      if (!robot.ruta.length) {
        robot.espera = 0.8 + Math.random() * 1.4;
        robot.atascos = 0;
        if (seleccion === "Robot") pintarDialogo(false);
      } else if (seleccion === "Robot") {
        const srNow = salaEn(rtx, rty);
        const uClaveR = srNow ? srNow.id : (enPasillo(rtx, rty) ? "pasillo" : "");
        if (uClaveR !== robot.ultUbicacionClave) {
          robot.ultUbicacionClave = uClaveR;
          pintarDialogo(false);
        }
      }
      return;
    }

    robot.espera -= dt;
    if (robot.espera <= 0) {
      elegirDestinoRobot();
      if (seleccion === "Robot") pintarDialogo(false);
    }
  }

  // ---------------- Rincones secretos (14 objetos interactivos, 1 por sala) ----------------
  const SECRETOS_CLAVE = "alffer-secretos";
  const secretosEncontrados = new Set();
  try {
    const rawS = JSON.parse(localStorage.getItem(SECRETOS_CLAVE) || "[]");
    if (Array.isArray(rawS)) {
      for (let i = 0; i < rawS.length; i++) {
        if (typeof rawS[i] === "string" && rawS[i]) secretosEncontrados.add(rawS[i]);
      }
    }
  } catch (e) { /* sin almacenamiento */ }

  function guardarSecretos() {
    try { localStorage.setItem(SECRETOS_CLAVE, JSON.stringify(Array.from(secretosEncontrados))); }
    catch (e) { /* sin almacenamiento */ }
  }

  function hacerSecreto(id, salaId, nombre, fx, rx, ry, rw, rh, padTop, texto) {
    const s = SALA_POR_ID[salaId];
    const x0 = (s.x + rx) * TS;
    const y0 = (s.y + ry) * TS - (padTop || 0);
    const x1 = x0 + (rw || 1) * TS;
    const y1 = (s.y + ry + (rh || 1)) * TS;
    return {
      id, salaId, nombre, fx, texto,
      x0, y0, x1, y1,
      cx: Math.round((x0 + x1) / 2),
      cy: Math.round((y0 + y1) / 2),
      anim: 0,
      relojReduce: null
    };
  }

  const SECRETOS = [];
  if (PUESTO_CARMEN) SECRETOS.push(hacerSecreto("puente-holo", "puestos", "Mapa estelar holográfico", "holograma",
    PUESTO_CARMEN.x0 - SALA_PUESTOS.x0 + 1.5, PUESTO_CARMEN.y0 - SALA_PUESTOS.y0 - 1, 1.5, 1, 3,
    "Proyecta la ruta hacia el próximo hito. Hay una estrella marcada con una chincheta que pone «café»."));
  if (PUESTO_MARTA) SECRETOS.push(hacerSecreto("camara-cofre", "puestos", "Cofre acorazado", "monedas",
    PUESTO_MARTA.x0 - SALA_PUESTOS.x0 + 3, PUESTO_MARTA.y0 - SALA_PUESTOS.y0, 1, 1, 2,
    "Aquí guarda Marta las contraseñas de mentira para pillar despistados. Las de verdad ni existen en papel."));
  if (PUESTO_LEO) SECRETOS.push(hacerSecreto("jardin-fuente", "puestos", "Fuente de agua serena", "agua",
    PUESTO_LEO.x0 - SALA_PUESTOS.x0 + 3, PUESTO_LEO.y0 - SALA_PUESTOS.y0, 1, 1, 4,
    "Su murmullo está afinado para que cualquiera pueda pensar en paz, con pantalla, teclado o lector de voz."));
  if (PUESTO_LUCIA) SECRETOS.push(hacerSecreto("pociones-matraces", "puestos", "Matraces de píxeles", "burbujas",
    PUESTO_LUCIA.x0 - SALA_PUESTOS.x0 - 1, PUESTO_LUCIA.y0 - SALA_PUESTOS.y0, 1, 1, 4,
    "Tres gotas de contraste, una pizca de aire entre botones y cero ventanas emergentes traicioneras."));
  if (PUESTO_PABLO) SECRETOS.push(hacerSecreto("mazmorra-muneco", "puestos", "Muñeco de pruebas", "golpe",
    PUESTO_PABLO.x0 - SALA_PUESTOS.x0 + 3, PUESTO_PABLO.y0 - SALA_PUESTOS.y0, 1, 1, 5,
    "Ha sobrevivido a mil casos límite y todavía sonríe. Pablo le tiene preparado un casco de repuesto."));
  if (PUESTO_DANI) SECRETOS.push(hacerSecreto("taller-automata", "puestos", "Autómata a medio montar", "chispas",
    PUESTO_DANI.x0 - SALA_PUESTOS.x0 + 3, PUESTO_DANI.y0 - SALA_PUESTOS.y0, 1, 1, 5,
    "Todavía le falta el brazo derecho, pero ya sabe saludar y compilar en menos de un segundo."));
  if (PUESTO_SERGIO) SECRETOS.push(hacerSecreto("despegue-satelite", "puestos", "Satélite solar", "onda",
    PUESTO_SERGIO.x0 - SALA_PUESTOS.x0 + 3, PUESTO_SERGIO.y0 - SALA_PUESTOS.y0, 1, 1, 4,
    "Emite señales de prueba cada mañana para comprobar que el botón de publicar sigue bien atornillado."));
  if (PUESTO_INES) SECRETOS.push(hacerSecreto("invernadero-luciernagas", "puestos", "Tarro de luciérnagas", "luciernagas",
    PUESTO_INES.x0 - SALA_PUESTOS.x0 - 1, PUESTO_INES.y0 - SALA_PUESTOS.y0 - 1, 1, 1, 3,
    "Cada luciérnaga es una ocurrencia que todavía busca su momento. Inés las deja respirar."));
  if (PUESTO_VERA) SECRETOS.push(hacerSecreto("fotogramas-claqueta", "puestos", "Claqueta de rodaje", "flash",
    PUESTO_VERA.x0 - SALA_PUESTOS.x0 + 3, PUESTO_VERA.y0 - SALA_PUESTOS.y0, 1, 1, 3,
    "«Toma 42, ¡acción!» Vera la chasquea hasta para anunciar que ha salido una paleta nueva."));
  if (PUESTO_ROBER) SECRETOS.push(hacerSecreto("ronda-tablon", "puestos", "Tablón de hilos rojos", "lupa",
    PUESTO_ROBER.x0 - SALA_PUESTOS.x0 + 1.5, PUESTO_ROBER.y0 - SALA_PUESTOS.y0 - 1, 1.5, 0.8125, 3,
    "Todos los hilos rojos acaban señalando al mismo sospechoso: un punto y coma olvidado a las tres de la mañana."));
  SECRETOS.push(
    hacerSecreto("comedor-caldero", "comedor", "Caldero de café", "vapor",
      COMEDOR_BARRA.x - SALA_COMEDOR.x0, COMEDOR_BARRA.y - SALA_COMEDOR.y0, COMEDOR_BARRA.w, 1, 8,
      "Lleva a fuego lento desde el primer día de la oficina. Nadie conoce la receta, pero despeja al instante."),
    hacerSecreto("granero-gallina", "servidores", "Gallina Clotilde", "plumas",
      SERVER_RACK_PANTALLA.x - SALA_SERVIDORES.x0, SERVER_RACK_PANTALLA.y - SALA_SERVIDORES.y0, 1, 2, 6,
      "Vigila que nadie se salte el descanso y picotea cualquier reunión que pase de diez minutos."),
    hacerSecreto("abisal-escafandra", "descanso", "Pecera abisal", "marino",
      PECERA_POS.tx - SALA_DESCANSO.x0, PECERA_POS.ty - SALA_DESCANSO.y0, PECERA_POS.w, 1, 10,
      "Si pegas la oreja al cristal de la pecera se oye el rumor de las profundidades… y un eco lejano de teclas."),
    hacerSecreto("recepcion-vitrina", "recepcion", "Vitrina de figuras", "vitrina",
      VITRINA_POS.x - SALA_RECEPCION.x0, VITRINA_POS.y - SALA_RECEPCION.y0, 1, 1, 12,
      "Colección oficial de la casa: un gatito de píxeles, un mini cohete, un dragoncito verde y un d20 que siempre saca 20.")
  );
  const SECRETO_POR_ID = Object.fromEntries(SECRETOS.map((s) => [s.id, s]));
  const SECRETOS_POR_SALA = {};
  for (const sc of SECRETOS) {
    if (!SECRETOS_POR_SALA[sc.salaId]) SECRETOS_POR_SALA[sc.salaId] = [];
    SECRETOS_POR_SALA[sc.salaId].push(sc);
  }
  // Limpiar posibles claves antiguas que no correspondan a secretos actuales
  for (const id of Array.from(secretosEncontrados)) {
    if (!SECRETO_POR_ID[id]) secretosEncontrados.delete(id);
  }

  function actualizarSecretos(dt) {
    if (reduce) return;
    for (let i = 0; i < SECRETOS.length; i++) {
      if (SECRETOS[i].anim > 0) SECRETOS[i].anim = Math.max(0, SECRETOS[i].anim - dt);
    }
  }

  function dibujarAnimSecretos(t) {
    for (let i = 0; i < SECRETOS.length; i++) {
      const sc = SECRETOS[i];
      if (sc.anim <= 0) continue;
      const p = reduce ? 0.45 : (1 - sc.anim / 1.8);
      const cx = sc.cx, cy = sc.cy;
      if (sc.fx === "holograma") {
        for (let k = 0; k < 6; k++) {
          const ang = (reduce ? 0 : t * 5) + k * (Math.PI / 3);
          const r = 4 + p * 8;
          px(g, k & 1 ? "#ffe156" : "#7ee5f0", Math.round(cx + Math.cos(ang) * r), Math.round(cy - 3 + Math.sin(ang) * r * 0.65), 2, 1);
        }
      } else if (sc.fx === "monedas") {
        for (let k = 0; k < 5; k++) {
          const dx = (k - 2) * 5;
          const dy = Math.round(Math.sin(Math.min(1, p * 1.3) * Math.PI) * (7 + (k % 2) * 3));
          px(g, k & 1 ? "#fff6b3" : "#f2c230", cx + dx, cy - 3 - dy, 2, 2);
        }
      } else if (sc.fx === "agua") {
        for (let k = 0; k < 5; k++) {
          const dx = Math.round((k - 2) * (2 + p * 3));
          const dy = Math.round(Math.sin(p * Math.PI) * 9);
          px(g, k & 1 ? "#ffffff" : "#5ce6ff", cx + dx, cy - 2 - dy, 2, 1);
        }
      } else if (sc.fx === "burbujas") {
        for (let k = 0; k < 6; k++) {
          const colB = k % 3 === 0 ? "#4ce0ff" : (k % 3 === 1 ? "#ff7aa8" : "#6fd88b");
          const bx = cx - 10 + k * 4 + (reduce ? 0 : Math.round(Math.sin(t * 6 + k) * 1.5));
          const by = Math.round(cy - 2 - p * (10 + (k % 3) * 3));
          px(g, colB, bx, by, 2, 2);
          px(g, "#ffffff", bx, by, 1, 1);
        }
      } else if (sc.fx === "golpe") {
        for (let k = 0; k < 5; k++) {
          const ang = k * 1.25 + (reduce ? 0 : t * 4);
          const r = 4 + p * 7;
          px(g, k & 1 ? "#ffffff" : "#ffe156", Math.round(cx + Math.cos(ang) * r), Math.round(cy - 2 + Math.sin(ang) * r), 2, 1);
        }
      } else if (sc.fx === "chispas") {
        for (let k = 0; k < 6; k++) {
          const ang = k * 1.05 + (reduce ? 0 : t * 5);
          const r = 3 + p * 8;
          px(g, k & 1 ? "#5ce6ff" : "#f2c230", Math.round(cx + Math.cos(ang) * r), Math.round(cy - 4 + Math.sin(ang) * r * 0.8), 2, 1);
        }
      } else if (sc.fx === "onda") {
        const r1 = 3 + Math.round(p * 8);
        px(g, "#7ee5f0", cx - r1, cy - 6 - Math.round(p * 4), r1 * 2, 1);
        px(g, "#ffe156", cx - Math.max(1, r1 - 3), cy - 9 - Math.round(p * 4), Math.max(2, (r1 - 3) * 2), 1);
      } else if (sc.fx === "luciernagas") {
        for (let k = 0; k < 6; k++) {
          const ang = (reduce ? 0 : t * 4.5) + k * 1.05;
          const r = 4 + Math.sin(p * Math.PI) * 6;
          px(g, "#fff699", Math.round(cx + Math.cos(ang) * r), Math.round(cy - 2 + Math.sin(ang) * r * 0.7), 2, 2);
        }
      } else if (sc.fx === "flash") {
        const rad = 2 + Math.round(Math.sin(p * Math.PI) * 7);
        px(g, "#ffffff", cx - rad, cy - 2, rad * 2 + 1, 1);
        px(g, "#ffffff", cx, cy - 2 - rad, 1, rad * 2 + 1);
        px(g, "#ffe156", cx - 2, cy - 4, 5, 5);
      } else if (sc.fx === "lupa") {
        const sx = sc.x0 + 4 + Math.round(p * (sc.x1 - sc.x0 - 8));
        px(g, "#ff4d4d", cx - 1, cy - 1, 3, 3);
        px(g, "#a6f6ff", sx, cy - 3, 3, 6);
        px(g, "#ffffff", sx + 1, cy - 2, 1, 4);
      } else if (sc.fx === "vapor") {
        for (let k = 0; k < 5; k++) {
          const sx = cx - 8 + k * 4;
          const sy = Math.round(cy - 6 - p * (8 + (k % 2) * 4));
          px(g, k & 1 ? "#ffe156" : "#fff6dc", sx, sy, 2, 2);
        }
      } else if (sc.fx === "plumas") {
        for (let k = 0; k < 4; k++) {
          const sx = cx - 5 + k * 3 + (reduce ? 0 : Math.round(Math.sin(t * 5 + k) * 2));
          const sy = Math.round(cy - 3 - Math.sin(p * Math.PI) * (7 + (k % 2) * 3));
          px(g, k === 2 ? "#ffe156" : "#fffaf0", sx, sy, 2, 2);
        }
      } else if (sc.fx === "marino") {
        for (let k = 0; k < 5; k++) {
          const sx = cx - 4 + k * 2 + (reduce ? 0 : Math.round(Math.sin(t * 5 + k) * 1.5));
          const sy = Math.round(cy - 3 - p * (9 + (k % 3) * 3));
          px(g, k & 1 ? "#ffffff" : "#7ee5f0", sx, sy, 2, 2);
        }
      } else {
        for (let k = 0; k < 6; k++) {
          const ang = (reduce ? 0 : t * 4.5) + k * 1.05;
          const r = 4 + p * 6;
          const cV = k % 3 === 0 ? "#ff7aa8" : (k % 3 === 1 ? "#ffe156" : "#7ee5f0");
          px(g, cV, Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r), 2, 1);
        }
      }
    }
  }

  // ---------------- Fiesta al fusionar ----------------
  let fusionadosVistos = null;
  try {
    const guardado = localStorage.getItem("alffer-fusionados");
    if (guardado !== null && guardado !== "") {
      const n = Number(guardado);
      if (Number.isFinite(n)) fusionadosVistos = n;
    }
  } catch (e) { fusionadosVistos = null; }

  const COLORES_CONFETI = [
    ["#f2c230", "#fff3a6"], ["#d6337a", "#ff94be"], ["#3ee07a", "#a8f7c4"],
    ["#5b86c4", "#a8cbff"], ["#e05a4a", "#ffa496"], ["#9b6bff", "#d6c2ff"]
  ];
  const fiesta = { activa: false, restante: 0, protagonista: null, confeti: [], fuegos: [], relojReduce: null };

  function ultimoQuien() {
    const ult = Array.isArray(estado.ultimos) ? estado.ultimos : [];
    let mejor = null, mejorT = -Infinity;
    for (let i = 0; i < ult.length; i++) {
      const u = ult[i];
      if (!u || typeof u.quien !== "string" || !porId[u.quien]) continue;
      const t = u.hora ? new Date(u.hora).getTime() : NaN;
      if (isFinite(t)) {
        if (t > mejorT) { mejorT = t; mejor = u.quien; }
      } else if (mejor === null) {
        mejor = u.quien;
      }
    }
    return mejor;
  }

  function crearFuegos() {
    const colores = ["#f2c230", "#ff77a8", "#5ee8ff", "#6fd88b", "#ff9a52", "#c89eff"];
    const lista = [];
    // Dos tandas de 6 fuegos artificiales repartidos por la oficina durante los 8 segundos
    const tiempos = [-0.1, -0.7, -1.3, -1.9, -2.5, -3.1, -3.9, -4.5, -5.1, -5.6, -6.1, -6.5];
    const bandasY = [4 * TS, Math.round(ROWS * 0.46) * TS, (ROWS - 6) * TS];
    for (let i = 0; i < tiempos.length; i++) {
      const tramo = (W - 96) / 6;
      const x = 48 + (i % 6) * tramo + Math.random() * Math.max(8, tramo - 24);
      const y = bandasY[i % bandasY.length] + Math.random() * 14;
      lista.push({ x, y, edad: tiempos[i], dur: 1.45, color: colores[i % colores.length], n: 10 + (i % 2) * 2 });
    }
    return lista;
  }

  const cohete = { fase: "listo", t: 0, luzReduce: false, relojReduce: null };
  function iniciarDespegueCohete() {
    clearTimeout(cohete.relojReduce);
    if (reduce) {
      cohete.luzReduce = true;
      cohete.fase = "listo";
      cohete.t = 0;
      dibujar(0);
      cohete.relojReduce = setTimeout(() => {
        cohete.luzReduce = false;
        dibujar(0);
      }, 5000);
      return;
    }
    cohete.fase = "despegue";
    cohete.t = 0;
  }
  function actualizarCohete(dt) {
    if (reduce || cohete.fase === "listo") return;
    cohete.t += dt;
    if (cohete.t >= 8.0) {
      cohete.fase = "listo";
      cohete.t = 0;
    }
  }

  function iniciarFiesta() {
    clearTimeout(fiesta.relojReduce);
    fiesta.activa = true;
    fiesta.protagonista = ultimoQuien();
    iniciarDespegueCohete();
    const letrero = $("letrero-fiesta");
    if (letrero) letrero.hidden = false;
    setTimeout(() => { $("dlg-sr").textContent = T("¡Se ha fusionado un cambio!"); }, 20);

    if (reduce) {
      fiesta.restante = 5;
      fiesta.confeti = [];
      fiesta.fuegos = [];
      fiesta.relojReduce = setTimeout(() => {
        fiesta.activa = false;
        fiesta.restante = 0;
        fiesta.protagonista = null;
        if (letrero) letrero.hidden = true;
      }, 5000);
      return;
    }

    fiesta.restante = 8;
    fiesta.confeti = [];
    for (let i = 0; i < 160; i++) {
      const par = COLORES_CONFETI[i % COLORES_CONFETI.length];
      fiesta.confeti.push({
        x: 16 + Math.random() * (W - 32),
        y: -Math.random() * 120,
        vy: 34 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 16,
        fase: Math.random() * Math.PI * 2,
        freq: 4 + Math.random() * 4,
        w: Math.random() < 0.55 ? 2 : 1,
        c1: par[0], c2: par[1]
      });
    }
    fiesta.fuegos = crearFuegos();
  }

  function actualizarFiesta(dt) {
    if (!fiesta.activa || reduce) return;
    fiesta.restante -= dt;
    for (const c of fiesta.confeti) {
      c.y += c.vy * dt;
      c.x += c.vx * dt;
      if (c.y > H - 12 && fiesta.restante > 1.6) {
        c.y = -2 - Math.random() * 14;
        c.x = 16 + Math.random() * (W - 32);
      }
    }
    for (const f of fiesta.fuegos) f.edad += dt;
    if (fiesta.restante <= 0) {
      fiesta.activa = false;
      fiesta.restante = 0;
      fiesta.protagonista = null;
      fiesta.confeti = [];
      fiesta.fuegos = [];
      const letrero = $("letrero-fiesta");
      if (letrero) letrero.hidden = true;
    }
  }

  function dibujarFiesta(t) {
    if (!fiesta.activa || reduce) return;
    // Fuegos artificiales pixel repartidos por el campus
    for (const f of fiesta.fuegos) {
      if (f.edad < 0 || f.edad > f.dur) continue;
      const p = f.edad / f.dur;
      const radio = 2 + p * 22;
      const caida = p * p * 4.5;
      for (let k = 0; k < f.n; k++) {
        if (p > 0.72 && ((k + Math.floor(t * 14)) % 2 === 0)) continue;
        const ang = (k / f.n) * Math.PI * 2;
        const fx = Math.round(f.x + Math.cos(ang) * radio);
        const fy = Math.round(f.y + Math.sin(ang) * radio * 0.65 + caida);
        if (fx >= 2 && fx < W - 2 && fy >= 1 && fy < H - 2) {
          px(g, p < 0.28 ? "#ffffff" : f.color, fx, fy, 1, 1);
        }
        if (p > 0.15 && p < 0.75 && k % 2 === 0) {
          const ix = Math.round(f.x + Math.cos(ang + 0.3) * radio * 0.55);
          const iy = Math.round(f.y + Math.sin(ang + 0.3) * radio * 0.36 + caida * 0.5);
          if (ix >= 2 && ix < W - 2 && iy >= 1 && iy < H - 2) px(g, "#fff6c4", ix, iy, 1, 1);
        }
      }
    }
    // Confeti pixel girando entre dos colores
    for (const c of fiesta.confeti) {
      if (c.y < 0 || c.y >= H - 10) continue;
      const cx = Math.round(c.x + Math.sin(t * 3 + c.fase) * 2.5);
      const cy = Math.round(c.y);
      if (cx < 4 || cx >= W - 4) continue;
      const col = (Math.floor(t * c.freq + c.fase) % 2) ? c.c1 : c.c2;
      px(g, col, cx, cy, c.w, 1);
    }
  }

  // ---------------- Carteles de aviso (subidas de nivel y cumpleaños) ----------------
  const colaAvisos = [];
  let avisoActual = null, relojAvisoReduce = null;
  function anunciarSR(msg) {
    setTimeout(() => { const sr = $("dlg-sr"); if (sr) sr.textContent = msg; }, 30);
  }
  function mostrarSiguienteAviso() {
    const el = $("letrero-aviso");
    if (!el) return;
    if (!colaAvisos.length) {
      avisoActual = null;
      el.hidden = true;
      el.classList.remove("abajo");
      return;
    }
    const sig = colaAvisos.shift();
    avisoActual = { texto: sig.texto, restante: sig.dur || 5 };
    el.textContent = sig.texto;
    el.classList.toggle("abajo", fiesta.activa);
    el.hidden = false;
    anunciarSR(sig.texto);
    if (reduce) {
      clearTimeout(relojAvisoReduce);
      relojAvisoReduce = setTimeout(() => { mostrarSiguienteAviso(); }, (avisoActual.restante) * 1000);
    }
  }
  function encolarAviso(texto, dur) {
    texto = T(texto);
    colaAvisos.push({ texto, dur: dur || 5 });
    if (!avisoActual) mostrarSiguienteAviso();
  }
  function actualizarAvisos(dt) {
    const el = $("letrero-aviso");
    if (el && avisoActual) el.classList.toggle("abajo", fiesta.activa);
    if (!avisoActual || reduce) return;
    avisoActual.restante -= dt;
    if (avisoActual.restante <= 0) mostrarSiguienteAviso();
  }

  // ---------------- Niveles y experiencia ----------------
  let nivelesVistos = {};
  try {
    const gNiv = JSON.parse(localStorage.getItem("alffer-niveles") || "{}");
    if (gNiv && typeof gNiv === "object") nivelesVistos = gNiv;
  } catch (e) { nivelesVistos = {}; }

  function revisarNiveles() {
    if (!estado.xp || typeof estado.xp !== "object") return;
    let cambio = false;
    for (const p of PERSONAS) {
      const info = xpDe(p.id);
      if (!info) continue;
      const prev = nivelesVistos[p.id];
      if (typeof prev === "number" && Number.isFinite(prev) && info.nivel > prev) {
        const a = porId[p.id];
        if (a && !reduce) { a.subidaNivel = 3.2; a.salto = 0.28; }
        encolarAviso("¡" + p.id + " sube al nivel " + info.nivel + "!", 5);
      }
      if (nivelesVistos[p.id] !== info.nivel) {
        nivelesVistos[p.id] = info.nivel;
        cambio = true;
      }
    }
    if (cambio) {
      try { localStorage.setItem("alffer-niveles", JSON.stringify(nivelesVistos)); } catch (err) { /* sin almacenamiento */ }
    }
  }

  // ---------------- El bicho del bug ----------------
  let incidentesVistos = null;
  let bichos = [];
  let tarroBichos = [];
  let plafs = [];
  let seqBicho = 0;
  let proxPersecucion = 150 + Math.random() * 90;
  const roberReaccion = { tipo: null, t: 0, siguiente: null, durSiguiente: 0, mira: "down", relojReduce: null };
  let roberNotaEntrega = false;

  function crearBicho() {
    const libres = SUELO_GATO.filter((c) => !bloqueado[c.y][c.x]);
    const c = libres.length ? elegirAlAzar(libres) : { x: SALA_PUESTOS.x1 + 2, y: Math.floor(ROWS / 2) };
    const pt = centro(c.x, c.y);
    return { id: ++seqBicho, x: pt.x, y: pt.y, ruta: [], vel: 38 + Math.random() * 8, paso: Math.random() * 4, espera: 0.4 + Math.random() * 0.9, siendoAtrapado: false, asustado: 0, ambiente: false };
  }
  function crearBichoTarro() {
    return { id: ++seqBicho, fase: Math.random() * 20, siendoAtrapado: false };
  }
  function iniciarReaccionEntregaRober() {
    clearTimeout(roberReaccion.relojReduce);
    const rb = porId.Rober;
    let miraR = "right";
    if (rb) {
      const dx = gato.x - rb.x, dy = gato.y - rb.y;
      miraR = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "right" : "left") : (dy >= 0 ? "down" : "up");
      if (!rb.ruta.length) rb.dir = miraR;
    }
    roberReaccion.tipo = "!";
    roberReaccion.t = 0.9;
    roberReaccion.siguiente = "corazon";
    roberReaccion.durSiguiente = 1.8;
    roberReaccion.mira = miraR;
  }
  function completarEntregaBichoARober() {
    if (!gato.caza || !gato.caza.bichoLlevado) return;
    const b = gato.caza.bichoLlevado;
    gato.caza.bichoLlevado = null;
    if (!b.ambiente) {
      tarroBichos.push(crearBichoTarro());
    }
    registrarBichoCazado();
    if (porId.Rober && !reduce) porId.Rober.salto = 0.28;
    if (seleccion === "Rober") {
      roberNotaEntrega = true;
      pintarDialogo(false);
    } else if (seleccion === "Tarro") {
      pintarDialogo(false);
    }
  }
  function activarEstrellaRober() {
    clearTimeout(roberReaccion.relojReduce);
    roberReaccion.tipo = "estrella";
    roberReaccion.t = 2.8;
    roberReaccion.siguiente = null;
    roberReaccion.durSiguiente = 0;
    roberReaccion.mira = "down";
    if (porId.Rober && !reduce) porId.Rober.salto = 0.28;
    if (reduce) {
      roberReaccion.relojReduce = setTimeout(() => {
        roberReaccion.tipo = null;
        roberReaccion.t = 0;
        dibujar(0);
      }, 2800);
    }
  }
  function moverBichoAlAzar(b, evitar) {
    const actual = casilla(b);
    let cand = SUELO_GATO.filter((c) => !bloqueado[c.y][c.x] && (c.x !== actual.x || c.y !== actual.y));
    if (evitar && cand.length > 4) {
      const ec = casilla(evitar);
      const lejos = cand.filter((c) => Math.abs(c.x - ec.x) + Math.abs(c.y - ec.y) >= 4);
      if (lejos.length) cand = lejos;
    }
    if (!cand.length) return;
    const dest = elegirAlAzar(cand);
    const ruta = camino(actual, dest) || [];
    b.ruta = ruta.slice(1).map((c) => centro(c.x, c.y));
  }
  function moverBichoPresa(b, evitar, maxDist) {
    const actual = casilla(b);
    const ox = typeof b.presaOx === "number" ? b.presaOx : actual.x;
    const oy = typeof b.presaOy === "number" ? b.presaOy : actual.y;
    const radio = maxDist || 3;
    const cands = [];
    const lejos = [];
    const ec = evitar ? casilla(evitar) : null;
    for (let dy = -radio; dy <= radio; dy++) {
      for (let dx = -radio; dx <= radio; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > radio) continue;
        const tx = ox + dx, ty = oy + dy;
        if (tx <= 0 || tx >= COLS - 1 || ty < 2 || ty >= ROWS - 1 || bloqueado[ty][tx] || enInteriorBano(tx, ty) || esPuertaBano(tx, ty)) continue;
        if (tx === actual.x && ty === actual.y) continue;
        const pt = { x: tx, y: ty };
        cands.push(pt);
        if (ec && Math.abs(tx - ec.x) + Math.abs(ty - ec.y) >= 2) lejos.push(pt);
      }
    }
    const lista = lejos.length ? lejos : cands;
    if (!lista.length) return;
    const dest = elegirAlAzar(lista);
    const ruta = camino(actual, dest) || [];
    if (ruta.length > 0 && ruta.length <= radio + 3) {
      b.ruta = ruta.slice(1).map((c) => centro(c.x, c.y));
    }
  }
  function completarCapturaBicho(a, b) {
    plafs.push({ x: b.x, y: b.y, t: 0, dur: 1.9 });
    bichos = bichos.filter((x) => x !== b);
    activarEstrellaRober();
    if (a) {
      a.atrapandoBicho = null;
      if (!reduce) a.salto = 0.28;
      const e = estadoSoloDe(a.p.id);
      if (esVidaLibre(e)) {
        ponerPausaCorta(a, true);
      } else {
        a.actividad = "sitio";
        a.metaDestino = null;
      }
    }
    for (const act of actores) {
      if (act.persiguiendo && act.persiguiendo.bicho === b) {
        act.persiguiendo = null;
        if (act.actividad === "perseguirBicho") ponerPausaCorta(act, true);
      }
    }
    if (reduce) {
      dibujar(0);
      setTimeout(() => { plafs = []; dibujar(0); }, 1900);
    }
  }
  function completarCapturaBichoTarro(a, b) {
    plafs.push({ x: TARRO_POS.x + 3, y: TARRO_POS.y + 4, t: 0, dur: 1.9 });
    tarroBichos = tarroBichos.filter((x) => x !== b);
    activarEstrellaRober();
    if (a) {
      a.atrapandoBicho = null;
      if (!reduce) a.salto = 0.28;
      const e = estadoSoloDe(a.p.id);
      if (esVidaLibre(e)) {
        ponerPausaCorta(a, true);
      } else {
        a.actividad = "sitio";
        a.metaDestino = null;
      }
    }
    if (seleccion === "Tarro") pintarDialogo(false);
    if (reduce) {
      dibujar(0);
      setTimeout(() => { plafs = []; dibujar(0); }, 1900);
    }
  }
  function sincronizarBichos(esSnapshot) {
    const ab = incidentesAbiertos();
    if (ab === null) {
      bichos = bichos.filter((b) => b.ambiente);
      tarroBichos = [];
      const cazaAmbiente = !!(gato.caza && ((gato.caza.bicho && gato.caza.bicho.ambiente) || (gato.caza.bichoLlevado && gato.caza.bichoLlevado.ambiente)));
      if (!cazaAmbiente) cancelarCazaBit(false);
      incidentesVistos = null;
      if (porId.Marta) porId.Marta.atrapandoBicho = null;
      if (seleccion === "Tarro") pintarDialogo(false);
      return;
    }
    const objetivo = Math.min(3, ab);
    if (esSnapshot && incidentesVistos !== null && ab < incidentesVistos) {
      const marta = porId.Marta;
      if (marta && marta.atrapandoBicho) {
        if (marta.atrapandoBicho.tipo === "tarro") completarCapturaBichoTarro(marta, marta.atrapandoBicho.bicho);
        else completarCapturaBicho(marta, marta.atrapandoBicho.bicho);
      }
      const vivosTarro = tarroBichos.filter((b) => !b.siendoAtrapado);
      if (vivosTarro.length) {
        const victima = vivosTarro[0];
        if (reduce || !marta) {
          completarCapturaBichoTarro(marta, victima);
        } else {
          victima.siendoAtrapado = true;
          soltarActividad(marta);
          marta.actividad = "pausaCorta";
          marta.atrapandoBicho = {
            tipo: "tarro", bicho: victima, restante: 45, recalculo: 0,
            meta: { tx: TARRO_CAPTURA.x, ty: TARRO_CAPTURA.y, mira: TARRO_CAPTURA.mira, clave: "atrapar-tarro-" + (++seqDestino), sentarse: false }
          };
          if (seleccion === "Marta") pintarDialogo(false);
        }
      } else {
        if (!bichos.some((b) => !b.siendoAtrapado && !b.ambiente) && gato.caza && gato.caza.bichoLlevado && !gato.caza.bichoLlevado.ambiente) {
          cancelarCazaBit(true);
        }
        const vivos = bichos.filter((b) => !b.siendoAtrapado && !b.ambiente);
        const victima = vivos[0] || null;
        if (victima) {
          if (reduce || !marta) {
            completarCapturaBicho(marta, victima);
          } else {
            victima.siendoAtrapado = true;
            victima.ruta = [];
            soltarActividad(marta);
            marta.actividad = "pausaCorta";
            const cb = casilla(victima);
            marta.atrapandoBicho = {
              tipo: "suelto", bicho: victima, restante: 35, recalculo: 0,
              meta: { tx: cb.x, ty: cb.y, mira: victima.x >= marta.x ? "right" : "left", clave: "atrapar-" + (++seqDestino), sentarse: false }
            };
            if (seleccion === "Marta") pintarDialogo(false);
          }
        }
      }
    }
    // Ajustar el número total de bichos de incidentes visibles (excluyendo ambientales y los que Marta está pillando)
    let vivosSueltos = bichos.filter((b) => !b.siendoAtrapado && !b.ambiente);
    let vivosTarro = tarroBichos.filter((b) => !b.siendoAtrapado);
    const totalVivos = () => vivosSueltos.length + vivosTarro.length + (gato.caza && gato.caza.bichoLlevado && !gato.caza.bichoLlevado.ambiente ? 1 : 0);
    while (totalVivos() > objetivo) {
      if (vivosTarro.length) {
        const quitar = vivosTarro.pop();
        tarroBichos = tarroBichos.filter((b) => b !== quitar);
      } else if (vivosSueltos.length) {
        const quitar = vivosSueltos.pop();
        bichos = bichos.filter((b) => b !== quitar);
      } else if (gato.caza && gato.caza.bichoLlevado && !gato.caza.bichoLlevado.ambiente) {
        cancelarCazaBit(false);
      } else {
        break;
      }
    }
    while (totalVivos() < objetivo) {
      if (reduce) {
        const nt = crearBichoTarro();
        tarroBichos.push(nt);
        vivosTarro.push(nt);
      } else {
        const nb = crearBicho();
        bichos.push(nb);
        vivosSueltos.push(nb);
      }
    }
    incidentesVistos = ab;
    if (seleccion === "Tarro") pintarDialogo(false);
  }
  function actualizarBichos(dt) {
    for (let i = plafs.length - 1; i >= 0; i--) {
      plafs[i].t += dt;
      if (plafs[i].t >= plafs[i].dur) plafs.splice(i, 1);
    }
    if (reduce) return;
    if (roberReaccion.t > 0) {
      roberReaccion.t -= dt;
      if (roberReaccion.t <= 0) {
        if (roberReaccion.siguiente) {
          roberReaccion.tipo = roberReaccion.siguiente;
          roberReaccion.t = roberReaccion.durSiguiente;
          roberReaccion.siguiente = null;
          roberReaccion.durSiguiente = 0;
        } else {
          roberReaccion.tipo = null;
          roberReaccion.t = 0;
        }
      }
    }
    let perseguidor = null;
    for (let i = 0; i < actores.length; i++) {
      const act = actores[i];
      if (act.actividad === "perseguirBicho" && act.persiguiendo) { perseguidor = act; break; }
    }
    let hayIncidenteLibre = false;
    for (let i = 0; i < bichos.length; i++) {
      const b = bichos[i];
      if (b.asustado > 0) b.asustado = Math.max(0, b.asustado - dt);
      if (b.siendoAtrapado) {
        b.paso += dt * 14;
        continue;
      }
      if (!b.ambiente) hayIncidenteLibre = true;
      const esPresa = esPresaDeBit(b);
      // Si el perseguidor se acerca demasiado, el bicho huye una sola vez hasta terminar el susto
      if (!b.ambiente && !esPresa && perseguidor && perseguidor.persiguiendo.bicho === b && b.asustado <= 0 &&
          Math.hypot(b.x - perseguidor.x, b.y - perseguidor.y) < 28) {
        b.asustado = 3.2;
        moverBichoAlAzar(b, perseguidor);
        b.espera = 0;
      }
      if (b.ruta.length) {
        const cbB = casilla(b);
        const multP = (!esPresa && enPasillo(cbB.x, cbB.y)) ? 1.5 : 1;
        const factorVelB = esPresa ? (b.asustado > 0 ? 1.2 : 0.65) : (b.asustado > 0 ? 1.85 : 1);
        const sig = b.ruta[0], vel = b.vel * factorVelB * multP * dt;
        const dx = sig.x - b.x, dy = sig.y - b.y, dist = Math.hypot(dx, dy);
        if (dist <= vel) { b.x = sig.x; b.y = sig.y; b.ruta.shift(); }
        else { b.x += dx / dist * vel; b.y += dy / dist * vel; }
        b.paso += dt * (b.asustado > 0 ? 18 : 11);
      } else if (b.asustado <= 0) {
        b.espera -= dt;
        if (b.espera <= 0) {
          if (esPresa || b.ambiente) {
            if (!(gato.caza && gato.caza.fase === "saltar" && gato.caza.bicho === b && gato.caza.exito)) {
              moverBichoPresa(b, null, 3);
            }
            b.espera = 1.2 + Math.random() * 1.8;
          } else {
            moverBichoAlAzar(b, perseguidor && perseguidor.persiguiendo.bicho === b ? perseguidor : null);
            b.espera = 0.4 + Math.random() * 1.1;
          }
        }
      }
    }
    // Marta (o Dani si Marta trabaja) persigue un bicho de incidentes cada 150-240 s sin interrumpir descanso sentado ni recreativa
    if (!hayIncidenteLibre || cumpleFiesta.activa || perseguidor) return;
    proxPersecucion -= dt;
    if (proxPersecucion <= 0) {
      proxPersecucion = 150 + Math.random() * 90;
      const marta = porId.Marta, dani = porId.Dani;
      const martaTrabaja = marta && !esVidaLibre(estadoSoloDe("Marta"));
      const elegido = !martaTrabaja ? marta : dani;
      const actEl = elegido ? elegido.actividad : "";
      const descansoProtegido = actEl === "comer" || actEl === "masaje" || actEl === "sofa" || actEl === "recreativa" || actEl === "cafe" || actEl === "consumirPie" || actEl === "bano" || actEl === "puestoLibre";
      if (elegido && esVidaLibre(estadoSoloDe(elegido.p.id)) && !elegido.charla && !elegido.picarPar && !elegido.atrapandoBicho && !descansoProtegido) {
        const vivos = bichos.filter((b) => !b.siendoAtrapado && !b.ambiente);
        if (vivos.length) {
          soltarActividad(elegido);
          elegido.actividad = "perseguirBicho";
          elegido.persiguiendo = { bicho: elegirAlAzar(vivos), restante: 14 + Math.random() * 8, recalculo: 0 };
          if (seleccion === elegido.p.id) pintarDialogo(false);
        }
      }
    }
  }

  // ---------------- Visitas (cartero y repartidor de pizza) ----------------
  const visitas = [];
  let cartaEnMesa = 0;
  let pizzaEnCocina = false;
  let pizzaRepartida = false;
  let ultimaClaveCartero = null;
  let seqSnap = 0;

  const CARTERO_DESTINO = PUESTO_CARMEN
    ? { x: PUESTO_CARMEN.x0 + 2, y: PUESTO_CARMEN.y0 + 1, mira: "up" }
    : { x: PUESTOS[0].x0 + 2, y: PUESTOS[0].y0 + 1, mira: "up" };
  const PIZZA_DESTINO = { x: COCINA_POS.x + 1, y: COCINA_POS.y + 1, mira: "up" };

  function crearVisita(tipo, spr, metaTile, miraMeta) {
    const entrada = ENTRADA;
    const ptIni = { x: (PUERTA_CALLE.x0 + 1) * TS, y: (ROWS - 1) * TS + 12 };
    const rutaIda = (camino(entrada, metaTile) || [entrada]).map((c) => centro(c.x, c.y));
    const rutaVuelta = (camino(metaTile, entrada) || [entrada]).slice(1).map((c) => centro(c.x, c.y));
    rutaVuelta.push({ x: ptIni.x, y: ptIni.y });
    const vel = 36;
    const maxEdad = Math.max(40, Math.ceil(((rutaIda.length + rutaVuelta.length) * TS) / vel * 1.4) + 12);
    return {
      tipo, spr, x: ptIni.x, y: ptIni.y, dir: "up", vel, paso: 0,
      fase: "ida", ruta: rutaIda, rutaVuelta, miraMeta, pausa: 1.6, edad: 0, maxEdad,
      llevaCaja: tipo === "pizza"
    };
  }
  function lanzarCartero() {
    if (visitas.some((v) => v.tipo === "cartero")) return;
    if (reduce) {
      cartaEnMesa = 8;
      dibujar(0);
      setTimeout(() => { cartaEnMesa = 0; dibujar(0); }, 8000);
      return;
    }
    visitas.push(crearVisita("cartero", SPR_CARTERO, CARTERO_DESTINO, CARTERO_DESTINO.mira));
  }
  function esHoraPizza() {
    const h = new Date().getHours();
    return h >= 21 || h < 6;
  }
  function intentarPizza() {
    if (pizzaRepartida) return;
    if (estado.rober !== "trabajando" || !esHoraPizza()) return;
    pizzaRepartida = true;
    if (reduce) {
      pizzaEnCocina = true;
      dibujar(0);
      return;
    }
    visitas.push(crearVisita("pizza", SPR_REPARTIDOR, PIZZA_DESTINO, PIZZA_DESTINO.mira));
  }
  function actualizarVisitas(dt) {
    if (cartaEnMesa > 0 && !reduce) cartaEnMesa = Math.max(0, cartaEnMesa - dt);
    if (reduce) return;
    for (let i = visitas.length - 1; i >= 0; i--) {
      const v = visitas[i];
      v.edad += dt;
      if (v.edad >= v.maxEdad) {
        if (v.tipo === "pizza" && v.llevaCaja) pizzaEnCocina = true;
        if (v.tipo === "cartero" && v.fase === "ida") cartaEnMesa = 8;
        visitas.splice(i, 1);
        continue;
      }
      if (v.ruta.length) {
        const cv = casilla(v);
        const multP = enPasillo(cv.x, cv.y) ? 1.5 : 1;
        const sig = v.ruta[0], vel = v.vel * multP * dt;
        const dx = sig.x - v.x, dy = sig.y - v.y, dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > Math.abs(dy)) v.dir = dx > 0 ? "right" : "left";
        else if (dy !== 0) v.dir = dy > 0 ? "down" : "up";
        if (dist <= vel) { v.x = sig.x; v.y = sig.y; v.ruta.shift(); }
        else { v.x += dx / dist * vel; v.y += dy / dist * vel; }
        v.paso += dt * 8.5 * multP;
        continue;
      }
      v.paso = 0;
      if (v.fase === "ida") {
        v.dir = v.miraMeta;
        v.fase = "entrega";
      } else if (v.fase === "entrega") {
        v.pausa -= dt;
        if (v.pausa <= 0) {
          if (v.tipo === "cartero") cartaEnMesa = 8;
          if (v.tipo === "pizza") { v.llevaCaja = false; pizzaEnCocina = true; }
          v.fase = "vuelta";
          v.ruta = v.rutaVuelta.slice();
        }
      } else {
        visitas.splice(i, 1);
      }
    }
  }

  // ---------------- Cumpleaños ----------------
  // Hasta 22 plazas libres dentro del comedor delante de la tarta (caben holgadamente de 10 a 18 personas)
  const SITIOS_CUMPLE = (() => {
    const out = [];
    const filas = [
      { dy: 2, dxs: [11, 10, 12, 9, 13, 8, 7, 6] },
      { dy: 3, dxs: [11, 10, 12, 9, 13, 8, 7, 6, 5] },
      { dy: 4, dxs: [11, 10, 12, 9, 13] }
    ];
    for (let i = 0; i < filas.length; i++) {
      const ty = SALA_COMEDOR.y0 + filas[i].dy;
      const dxs = filas[i].dxs;
      for (let j = 0; j < dxs.length; j++) {
        const tx = SALA_COMEDOR.x0 + dxs[j];
        if (!bloqueado[ty][tx]) {
          const mira = tx < COCINA_POS.x ? "right" : (tx > COCINA_POS.x + 2 ? "left" : "up");
          out.push({ tx, ty, mira: filas[i].dy === 2 ? mira : "up" });
        }
      }
    }
    return out;
  })();
  const cumpleFiesta = { activa: false, restante: 0, confeti: [] };
  let cumpleCelebradoClave = "";

  function iniciarCumple(proyectos) {
    const texto = "¡Feliz cumpleaños, " + proyectos.join(" y ") + "!";
    encolarAviso(texto, 6);
    marcarCumpleGanado();
    if (reduce) {
      dibujar(0);
      return;
    }
    cumpleFiesta.activa = true;
    cumpleFiesta.restante = 38;
    cumpleFiesta.confeti = [];
    for (let i = 0; i < 110; i++) {
      const par = COLORES_CONFETI[i % COLORES_CONFETI.length];
      cumpleFiesta.confeti.push({
        x: 16 + Math.random() * (W - 32), y: -Math.random() * 120,
        vy: 30 + Math.random() * 25, vx: (Math.random() - 0.5) * 14,
        fase: Math.random() * Math.PI * 2, freq: 4 + Math.random() * 4,
        w: Math.random() < 0.55 ? 2 : 1, c1: par[0], c2: par[1]
      });
    }
    if (roberRonda.activa) {
      roberRonda.activa = false;
      roberRonda.meta = null;
    }
    actores.forEach((a, idx) => {
      soltarActividad(a);
      const e = estadoDe(a.p.id).estado;
      a.actividad = esVidaLibre(e) ? "pausaCorta" : "sitio";
      const s = SITIOS_CUMPLE[idx % SITIOS_CUMPLE.length];
      a.metaCumple = { tx: s.tx, ty: s.ty, mira: s.mira, clave: "cumple-" + idx + "-" + (++seqDestino), sentarse: false };
    });
    if (seleccion && porId[seleccion]) pintarDialogo(false);
  }
  function revisarCumple() {
    const proys = cumpleHoy();
    if (!proys.length) return;
    const clave = hoyMesDia() + ":" + proys.join(",");
    if (clave === cumpleCelebradoClave) return;
    cumpleCelebradoClave = clave;
    iniciarCumple(proys);
  }
  function actualizarCumple(dt) {
    if (!cumpleFiesta.activa || reduce) return;
    cumpleFiesta.restante -= dt;
    for (const c of cumpleFiesta.confeti) {
      c.y += c.vy * dt; c.x += c.vx * dt;
      if (c.y > H - 12 && cumpleFiesta.restante > 1.8) {
        c.y = -2 - Math.random() * 14;
        c.x = 16 + Math.random() * (W - 32);
      }
    }
    if (cumpleFiesta.restante <= 0) {
      cumpleFiesta.activa = false;
      cumpleFiesta.restante = 0;
      cumpleFiesta.confeti = [];
      for (const a of actores) {
        a.metaCumple = null;
        const e = estadoSoloDe(a.p.id);
        liberarReserva(a);
        a.metaDestino = null;
        if (esVidaLibre(e)) {
          ponerPausaCorta(a, true);
        } else {
          a.actividad = "sitio";
        }
      }
    }
  }

  // ---------------- Radio chiptune (Web Audio API, melodía original de 8 compases) ----------------
  const RADIO_CLAVE = "alffer-radio";
  try { localStorage.getItem(RADIO_CLAVE); } catch (e) { /* sin almacenamiento */ }
  let radioActiva = false; // Nunca arranca sola al cargar la página
  let audioCtx = null, audioMaster = null, audioTimer = null, audioPaso = 0, audioProxTiempo = 0;
  let audioEnMarcha = false;
  const notasRadio = [];
  let proxNotaRadio = 0;
  const NOTAS_COLORES = ["#ff77a8", "#5ee8ff", "#ffe259", "#8bf080"];

  const PASO_SEG = 0.21; // 8 compases x 8 corcheas = 64 pasos (~13,4 s)
  const MELODIA_RADIO = [
    493.88, 0, 587.33, 659.25, 783.99, 0, 739.99, 587.33,
    659.25, 0, 493.88, 392.00, 440.00, 493.88, 587.33, 0,
    659.25, 0, 783.99, 659.25, 587.33, 523.25, 493.88, 392.00,
    440.00, 493.88, 523.25, 587.33, 440.00, 0, 369.99, 0,
    587.33, 0, 739.99, 587.33, 493.88, 0, 587.33, 659.25,
    783.99, 0, 659.25, 587.33, 493.88, 440.00, 392.00, 0,
    523.25, 0, 659.25, 523.25, 493.88, 440.00, 392.00, 440.00,
    493.88, 440.00, 392.00, 440.00, 587.33, 0, 0, 0
  ];
  const BAJO_RADIO = [
    98.00, 0, 146.83, 0, 98.00, 0, 146.83, 123.47,
    82.41, 0, 123.47, 0, 82.41, 0, 123.47, 98.00,
    130.81, 0, 98.00, 0, 130.81, 0, 98.00, 123.47,
    146.83, 0, 110.00, 0, 146.83, 110.00, 92.50, 110.00,
    123.47, 0, 92.50, 0, 123.47, 0, 146.83, 92.50,
    82.41, 0, 123.47, 0, 82.41, 0, 98.00, 123.47,
    110.00, 0, 164.81, 0, 110.00, 0, 130.81, 164.81,
    146.83, 0, 110.00, 0, 130.81, 0, 110.00, 92.50
  ];

  function tocarNotaChip(freq, cuando, dur, tipo, pico) {
    if (!audioCtx || !audioMaster || !freq) return;
    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, cuando);
    env.gain.setValueAtTime(0.0001, cuando);
    env.gain.linearRampToValueAtTime(pico, cuando + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, cuando + dur);
    osc.connect(env);
    env.connect(audioMaster);
    osc.start(cuando);
    osc.stop(cuando + dur + 0.02);
  }
  function programarPasosAudio() {
    if (!audioCtx || !audioEnMarcha) return;
    while (audioProxTiempo < audioCtx.currentTime + 0.18) {
      const m = MELODIA_RADIO[audioPaso];
      const b = BAJO_RADIO[audioPaso];
      if (m) tocarNotaChip(m, audioProxTiempo, PASO_SEG * 0.85, "square", 0.45);
      if (b) tocarNotaChip(b, audioProxTiempo, PASO_SEG * 0.92, "triangle", 0.85);
      audioPaso = (audioPaso + 1) % MELODIA_RADIO.length;
      audioProxTiempo += PASO_SEG;
    }
  }
  function iniciarAudio() {
    if (audioEnMarcha) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) {
        audioCtx = new AC();
        audioMaster = audioCtx.createGain();
        audioMaster.gain.setValueAtTime(0.06, audioCtx.currentTime);
        audioMaster.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      audioMaster.gain.cancelScheduledValues(audioCtx.currentTime);
      audioMaster.gain.setValueAtTime(0.06, audioCtx.currentTime);
      audioEnMarcha = true;
      audioPaso = 0;
      audioProxTiempo = audioCtx.currentTime + 0.04;
      programarPasosAudio();
      clearInterval(audioTimer);
      audioTimer = setInterval(programarPasosAudio, 75);
    } catch (e) { /* audio bloqueado */ }
  }
  function pararAudio() {
    audioEnMarcha = false;
    clearInterval(audioTimer);
    audioTimer = null;
    if (audioCtx && audioMaster) {
      try {
        const ahora = audioCtx.currentTime;
        audioMaster.gain.cancelScheduledValues(ahora);
        audioMaster.gain.setTargetAtTime(0.0001, ahora, 0.02);
      } catch (e) { /* ignorar */ }
    }
  }
  function musicaSonando() { return radioActiva || (disco.activa && disco.radioTemporal); }
  function pintarBotonRadio() {
    const btn = $("btn-radio");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(radioActiva));
    btn.setAttribute("aria-label", T(radioActiva ? "Radio encendida, pulsar para apagar" : "Radio apagada, pulsar para encender"));
  }
  function alternarRadio() {
    radioActiva = !radioActiva;
    try { localStorage.setItem(RADIO_CLAVE, radioActiva ? "on" : "off"); } catch (e) { /* sin almacenamiento */ }
    if (radioActiva) {
      disco.radioTemporal = false;
      iniciarAudio();
      anunciarSR("Radio encendida");
    } else {
      disco.radioTemporal = false;
      pararAudio();
      notasRadio.length = 0;
      anunciarSR("Radio apagada");
    }
    pintarBotonRadio();
    if (reduce) dibujar(0);
  }
  if ($("btn-radio")) $("btn-radio").addEventListener("click", alternarRadio);
  pintarBotonRadio();

  function actualizarNotasRadio(dt) {
    if (reduce) { notasRadio.length = 0; return; }
    for (let i = notasRadio.length - 1; i >= 0; i--) {
      const n = notasRadio[i];
      n.t += dt;
      n.y -= n.vy * dt;
      if (n.t >= n.dur) notasRadio.splice(i, 1);
    }
    if (!musicaSonando()) return;
    proxNotaRadio -= dt;
    if (proxNotaRadio <= 0) {
      proxNotaRadio = 0.52 + Math.random() * 0.28;
      notasRadio.push({
        x: RADIO_POS.x + (Math.random() - 0.5) * 6,
        y: RADIO_POS.y - 14,
        vy: 10 + Math.random() * 4,
        fase: Math.random() * Math.PI * 2,
        t: 0, dur: 1.5,
        color: elegirAlAzar(NOTAS_COLORES)
      });
    }
  }

  // ---------------- Modo discoteca (código Konami o 7 toques al reloj) ----------------
  // 21 plazas en el pasillo central (2 columnas x 11 filas menos el centro de Bit), suficiente para 10-18 personas
  const DISCO_X0 = SALA_PUESTOS.x1 + 1;
  const DISCO_Y0 = Math.max(4, Math.floor((3 + TOP_Y1) / 2) - 5);
  const DISCO_GATO = { x: DISCO_X0, y: DISCO_Y0 + 5 };
  const SITIOS_DISCO = (() => {
    const out = [];
    const ordenDy = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0, 10];
    for (let i = 0; i < ordenDy.length; i++) {
      const ty = DISCO_Y0 + ordenDy[i];
      for (let dx = 0; dx < 2; dx++) {
        const tx = DISCO_X0 + dx;
        if (tx === DISCO_GATO.x && ty === DISCO_GATO.y) continue;
        if (ty >= 2 && ty < ROWS - 1 && !bloqueado[ty][tx]) out.push({ tx, ty });
      }
    }
    return out;
  })();
  const DISCO_BOLA = { x: (DISCO_X0 + 1) * TS, yTecho: Math.max(2 * TS, (DISCO_Y0 - 2) * TS), yFin: DISCO_Y0 * TS + 6 };
  const DISCO_COLORES = ["#ff5da2", "#47d1ff", "#ffe156", "#8aff6b", "#b67dff"];
  const disco = { activa: false, restante: 0, radioTemporal: false, pasoColor: 0, acumColor: 0, relojReduce: null, finReduce: null };

  function terminarDiscoteca() {
    clearInterval(disco.relojReduce);
    clearTimeout(disco.finReduce);
    disco.relojReduce = null;
    disco.finReduce = null;
    disco.activa = false;
    disco.restante = 0;
    if (disco.radioTemporal && !radioActiva) pararAudio();
    disco.radioTemporal = false;
    for (const a of actores) {
      a.metaDisco = null;
      const e = estadoSoloDe(a.p.id);
      if (esVidaLibre(e)) {
        liberarReserva(a);
        a.metaDestino = null;
        ponerPausaCorta(a, true);
      }
    }
    if (!reduce && gato.actividad === "disco") elegirActividadGato();
    if (reduce) dibujar(0);
  }

  function iniciarDiscoteca() {
    clearInterval(disco.relojReduce);
    clearTimeout(disco.finReduce);
    disco.activa = true;
    disco.restante = 32;
    disco.acumColor = 0;
    anunciarSR("¡Modo discoteca activado!");
    if (!radioActiva) {
      disco.radioTemporal = true;
      iniciarAudio();
    }
    if (reduce) {
      // Con movimiento reducido: solo cambian los colores del suelo, máximo 1 vez por segundo
      disco.pasoColor = (disco.pasoColor + 1) % DISCO_COLORES.length;
      dibujar(0);
      disco.relojReduce = setInterval(() => {
        if (!disco.activa) return;
        disco.pasoColor = (disco.pasoColor + 1) % DISCO_COLORES.length;
        dibujar(0);
      }, 1150);
      disco.finReduce = setTimeout(terminarDiscoteca, 32000);
      return;
    }
    const libres = actores.filter((a) => estadoSoloDe(a.p.id) !== "trabajando" && !(a.p.id === "Vera" && veraMudanza.activa));
    for (const a of libres) {
      soltarActividad(a);
      a.actividad = esVidaLibre(estadoSoloDe(a.p.id)) ? "pausaCorta" : "sitio";
    }
    if (roberRonda.activa && libres.some((a) => a.p.id === "Rober")) {
      roberRonda.activa = false;
      roberRonda.meta = null;
    }
    libres.forEach((a, idx) => {
      const s = SITIOS_DISCO[idx % SITIOS_DISCO.length];
      a.metaDisco = { tx: s.tx, ty: s.ty, mira: "down", clave: "disco-" + idx + "-" + (++seqDestino), sentarse: false };
    });
    if (seleccion && porId[seleccion]) pintarDialogo(false);
    cancelarCazaBit(true);
    gato.actividad = "disco";
    gato.objetivoMesa = null;
    gato.objetivoSeguir = null;
    gato.visitaSala = null;
    gato.enSofa = false;
    irAGato(DISCO_GATO.x, DISCO_GATO.y);
    pintarGatoUI();
  }

  function actualizarDiscoteca(dt) {
    if (!disco.activa || reduce) return;
    disco.restante -= dt;
    disco.acumColor += dt;
    // Máximo ~1,8 cambios por segundo (muy por debajo del límite seguro de 3/s)
    if (disco.acumColor >= 0.55) {
      disco.acumColor -= 0.55;
      disco.pasoColor = (disco.pasoColor + 1) % DISCO_COLORES.length;
    }
    // Si alguien deja de trabajar en mitad de la discoteca, se suma al baile
    for (const a of actores) {
      if (estadoSoloDe(a.p.id) === "trabajando") a.metaDisco = null;
    }
    if (disco.restante <= 0) terminarDiscoteca();
  }

  // Código secreto Konami: ↑ ↑ ↓ ↓ ← → ← → B A
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIdx = 0;
  addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === KONAMI[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        iniciarDiscoteca();
      }
    } else if (k === KONAMI[0]) {
      konamiIdx = konamiIdx >= 2 && k === "ArrowUp" ? 2 : 1;
    } else {
      konamiIdx = 0;
    }
  });
  let toquesReloj = 0, ultimoToqueReloj = 0;

  // ---------------- Insignias (locales + datos) ----------------
  function leerNumLocal(clave) {
    try { const n = Number(localStorage.getItem(clave)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }
    catch (e) { return 0; }
  }
  function guardarLocal(clave, val) {
    try { localStorage.setItem(clave, String(val)); } catch (e) { /* sin almacenamiento */ }
  }
  let cariciasBit = leerNumLocal("alffer-bit-caricias");
  let cafesServidos = leerNumLocal("alffer-cafes");
  let cumpleGanadoLocal = leerNumLocal("alffer-cumple-ganado") > 0;
  let bichosCazados = leerNumLocal("alffer-bichos-cazados");
  let insigniaSel = null;

  function registrarCaricia() {
    cariciasBit += 1;
    guardarLocal("alffer-bit-caricias", cariciasBit);
    pintarInsignias();
  }
  function registrarBichoCazado() {
    bichosCazados += 1;
    guardarLocal("alffer-bichos-cazados", bichosCazados);
    pintarInsignias();
    pintarGatoUI();
  }
  function registrarCafe() {
    cafesServidos += 1;
    guardarLocal("alffer-cafes", cafesServidos);
    pintarInsignias();
  }
  function marcarCumpleGanado() {
    if (!cumpleGanadoLocal) {
      cumpleGanadoLocal = true;
      guardarLocal("alffer-cumple-ganado", 1);
      pintarInsignias();
    }
  }
  function estadoInsignias() {
    const docMap = new Map();
    if (Array.isArray(estado.insignias)) {
      for (const item of estado.insignias) {
        if (typeof item === "string") docMap.set(item, "");
        else if (item && typeof item.id === "string") docMap.set(item.id, typeof item.fecha === "string" ? item.fecha : "");
      }
    }
    const res = {};
    for (const ins of CATALOGO_INSIGNIAS) {
      let ganada = docMap.has(ins.id);
      const fecha = docMap.get(ins.id) || "";
      let progreso = "";
      if (ins.id === "bit-feliz") {
        if (cariciasBit >= 10) ganada = true;
        progreso = Math.min(10, cariciasBit) + "/10 caricias";
      } else if (ins.id === "bit-cazador") {
        if (bichosCazados >= 10) ganada = true;
        progreso = Math.min(10, bichosCazados) + "/10 bichos";
      } else if (ins.id === "cafe-100") {
        if (cafesServidos >= 100) ganada = true;
        progreso = Math.min(100, cafesServidos) + "/100 cafés";
      } else if (ins.id === "cumple") {
        if (cumpleGanadoLocal || cumpleHoy().length > 0) ganada = true;
      } else if (ins.id === "racha-5") {
        if (tieneRacha5()) ganada = true;
      }
      res[ins.id] = { ganada, fecha, progreso };
    }
    return res;
  }

  const listaInsignias = $("insignias");
  const botonesInsignias = {};
  if (listaInsignias) {
    for (const ins of CATALOGO_INSIGNIAS) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "insignia-btn bloqueada";
      const cv = document.createElement("canvas");
      cv.width = 16; cv.height = 16; cv.setAttribute("aria-hidden", "true");
      btn.append(cv);
      btn.addEventListener("click", () => {
        insigniaSel = insigniaSel === ins.id ? null : ins.id;
        pintarInsignias();
      });
      li.append(btn); listaInsignias.append(li);
      botonesInsignias[ins.id] = { btn, cv, ctx: cv.getContext("2d") };
    }
  }
  function pintarInsignias() {
    if (!listaInsignias) return;
    const est = estadoInsignias();
    for (const ins of CATALOGO_INSIGNIAS) {
      const ref = botonesInsignias[ins.id];
      const info = est[ins.id];
      ref.btn.className = "insignia-btn " + (info.ganada ? "ganada" : "bloqueada");
      ref.btn.setAttribute("aria-pressed", String(insigniaSel === ins.id));
      ref.btn.setAttribute("aria-label", T(ins.nombre) + " (" + T(info.ganada ? "ganada" : "bloqueada") + "): " + T(ins.como));
      ref.ctx.clearRect(0, 0, 16, 16);
      ref.ctx.drawImage(info.ganada ? SPR_INSIGNIAS[ins.id].ganada : SPR_INSIGNIAS[ins.id].bloqueada, 0, 0);
    }
    const det = $("insignia-detalle");
    if (!det) return;
    if (!insigniaSel) {
      const totalG = CATALOGO_INSIGNIAS.filter((i) => est[i.id].ganada).length;
      det.textContent = T(totalG + " de " + CATALOGO_INSIGNIAS.length + " ganadas. Toca una insignia para ver cómo se gana.");
      return;
    }
    const ins = CATALOGO_INSIGNIAS.find((i) => i.id === insigniaSel);
    const info = est[insigniaSel];
    det.replaceChildren();
    const b = document.createElement("b");
    b.textContent = T(ins.nombre + (info.ganada ? " · Ganada" : " · Pendiente"));
    const extra = info.fecha ? " (" + info.fecha + ")" : (info.progreso ? " (" + T(info.progreso) + ")" : "");
    det.append(b, document.createTextNode(extra + ": " + T(ins.como)));
  }

  // ---------------- Bocadillos de emoción ----------------
  const GLIFOS = {
    "!": ["1", "1", "1", "0", "1"],
    "z": ["111", "001", "010", "100", "111"],
    "?": ["111", "001", "011", "000", "010"],
    "corazon": ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
    "nota": ["0111111", "0100001", "0100001", "1100011", "1100011"],
    "estrella": ["0001000", "0011100", "1111111", "0111110", "0011100", "0110110", "1100011"]
  };
  function emote(x, y, tipo, t) {
    const bx = Math.round(x) - 6, by = Math.round(y) - 12;
    px(g, "#2a1f24", bx, by, 13, 10); px(g, "#ffffff", bx + 1, by + 1, 11, 8); px(g, "#ffffff", bx + 6, by + 9, 1, 1); px(g, "#2a1f24", bx + 5, by + 10); px(g, "#ffffff", bx + 6, by + 10); px(g, "#2a1f24", bx + 7, by + 10); px(g, "#2a1f24", bx + 6, by + 11, 1, 1);
    if (tipo === "...") { const n = Math.floor(t * 3) % 4; for (let k = 0; k < n; k++) px(g, "#2a1f24", bx + 3 + k * 3, by + 6, 2, 2); return; }
    if (tipo === "zz") { dibGlifo(GLIFOS.z, bx + 2, by + 3, "#2d62b0"); dibGlifo(GLIFOS.z, bx + 7, by + 2, "#2d62b0"); return; }
    if (tipo === "cafe") {
      const mov = reduce ? 0 : Math.floor(t * 2) % 2;
      px(g, "#8c96a8", bx + 4 + mov, by + 1, 1, 1);
      px(g, "#8c96a8", bx + 6 - mov, by + 2, 1, 1);
      px(g, "#2a1f24", bx + 2, by + 3, 7, 4);
      px(g, "#2a1f24", bx + 3, by + 7, 5, 1);
      px(g, "#6b3e22", bx + 3, by + 3, 5, 1);
      px(g, "#ffffff", bx + 3, by + 4, 5, 2);
      px(g, "#dfe5ec", bx + 3, by + 6, 5, 1);
      px(g, "#2a1f24", bx + 9, by + 4, 1, 1);
      px(g, "#2a1f24", bx + 10, by + 5, 1, 1);
      px(g, "#2a1f24", bx + 9, by + 6, 1, 1);
      return;
    }
    if (tipo === "lata") {
      px(g, "#2a1f24", bx + 4, by + 1, 5, 7);
      px(g, "#c8d0dc", bx + 5, by + 2, 3, 1);
      px(g, "#8c96a8", bx + 6, by + 1, 1, 1);
      px(g, "#d6334a", bx + 5, by + 3, 3, 3);
      px(g, "#ffffff", bx + 5, by + 4, 3, 1);
      px(g, "#ff9aa8", bx + 5, by + 3, 1, 1);
      px(g, "#c8d0dc", bx + 5, by + 6, 3, 1);
      return;
    }
    if (tipo === "galleta") {
      px(g, "#2a1f24", bx + 4, by + 1, 5, 7);
      px(g, "#2a1f24", bx + 3, by + 2, 7, 5);
      px(g, "#d99b52", bx + 4, by + 2, 5, 5);
      px(g, "#eab873", bx + 5, by + 2, 3, 2);
      px(g, "#4a2a18", bx + 4, by + 3, 1, 1);
      px(g, "#4a2a18", bx + 7, by + 3, 1, 1);
      px(g, "#4a2a18", bx + 6, by + 5, 1, 1);
      px(g, "#4a2a18", bx + 4, by + 5, 1, 1);
      return;
    }
    if (tipo === "estrella") {
      dibGlifo(GLIFOS.estrella, bx + 3, by + 1, "#d99000");
      px(g, "#ffea66", bx + 6, by + 2, 1, 3);
      px(g, "#ffea66", bx + 5, by + 3, 3, 1);
      return;
    }
    if (tipo === "sobre") {
      px(g, "#2a1f24", bx + 2, by + 2, 9, 6);
      px(g, "#fffdf5", bx + 3, by + 3, 7, 4);
      px(g, "#7d8ea6", bx + 3, by + 3, 1, 1); px(g, "#7d8ea6", bx + 9, by + 3, 1, 1);
      px(g, "#7d8ea6", bx + 4, by + 4, 1, 1); px(g, "#7d8ea6", bx + 8, by + 4, 1, 1);
      px(g, "#7d8ea6", bx + 5, by + 5, 3, 1);
      px(g, "#c4333b", bx + 6, by + 5, 1, 1);
      return;
    }
    if (tipo === "pizza") {
      px(g, "#2a1f24", bx + 2, by + 1, 9, 2);
      px(g, "#d99b52", bx + 3, by + 2, 7, 1);
      px(g, "#2a1f24", bx + 3, by + 3, 7, 1);
      px(g, "#ffd84d", bx + 4, by + 3, 5, 1);
      px(g, "#2a1f24", bx + 4, by + 4, 5, 2);
      px(g, "#ffd84d", bx + 4, by + 4, 5, 1);
      px(g, "#c4333b", bx + 5, by + 4, 1, 1);
      px(g, "#ffd84d", bx + 5, by + 5, 3, 1);
      px(g, "#c4333b", bx + 7, by + 5, 1, 1);
      px(g, "#2a1f24", bx + 5, by + 6, 3, 1);
      px(g, "#ffd84d", bx + 6, by + 6, 1, 1);
      px(g, "#2a1f24", bx + 6, by + 7, 1, 1);
      return;
    }
    if (tipo === "corazon") { dibGlifo(GLIFOS.corazon, bx + 3, by + 2, "#d6336c"); px(g, "#ff9bb8", bx + 4, by + 3, 1, 1); return; }
    if (tipo === "nota") { dibGlifo(GLIFOS.nota, bx + 3, by + 2, "#5b46c4"); return; }
    dibGlifo(GLIFOS[tipo], bx + (tipo === "?" ? 5 : 6), by + 2, tipo === "!" ? "#c0392b" : "#2a1f24");
  }
  function dibGlifo(gl, x, y, c) { gl.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === "1") px(g, c, x + i, y + j); }); }

  let vistos = {};
  try {
    const vGuardados = JSON.parse(localStorage.getItem("alffer-vistos") || "{}");
    if (vGuardados && typeof vGuardados === "object" && !Array.isArray(vGuardados)) vistos = vGuardados;
  } catch (e) { vistos = {}; }
  function marcarVisto(id) {
    const e = estadoDe(id); if (!e.hora) return;
    vistos[id] = { hora: e.hora, texto: e.bocadillo };
    try { localStorage.setItem("alffer-vistos", JSON.stringify(vistos)); } catch (err) { /* sin almacenamiento */ }
  }
  function tieneNuevo(id) {
    const e = estadoDe(id);
    if (!e.bocadillo || !e.hora) return false;
    const t = new Date(e.hora).getTime();
    if (!isFinite(t) || Date.now() - t >= 3 * 3600e3) return false;
    const v = vistos[id];
    if (!v) return true;
    if (typeof v === "string") return v !== e.hora;
    if (typeof v === "object") {
      if (typeof v.texto === "string") return v.texto !== e.bocadillo;
      return v.hora !== e.hora;
    }
    return true;
  }

  // ---------------- Bucle ----------------
  let fondoDia = fondo(false), fondoNoche = fondo(true);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const esNoche = () => document.documentElement.dataset.theme === "dark" || (document.documentElement.dataset.theme !== "light" && mq.matches);

  const Z_PAT = ["...111...111", "111.1.111.1.", ".1.111.1.111", "111...111..."];
  const TARRO_SLOTS = [[0, 3], [2, 2], [1, 0]];
  const PIZARRA_NOTAS = [
    { dx: 3, dy: 2, c: "#7ed6f7", s: "#52b2d9" },
    { dx: 9, dy: 2, c: "#ffb35c", s: "#de8831" },
    { dx: 3, dy: 8, c: "#c8a6ff", s: "#9e7ad9" },
    { dx: 9, dy: 8, c: "#b5f078", s: "#84c44a" }
  ];
  const DISCO_PALETA_BOLA = ["#ffffff", "#cfe6ff", "#93acc9", "#ffd0eb", "#fff2a6"];
  const PANTALLA_COLOR = {};
  for (let i = 0; i < PERSONAS.length; i++) {
    const p = PERSONAS[i];
    const pantC = p.id === "Vera" ? "#ff9ec6" : mezcla(p.pal.c, 0.58);
    const linC = p.id === "Vera" ? "#c93b7c" : mezcla(p.pal.c, 0.16);
    const nHex = parseInt(pantC.slice(1), 16);
    const rr = nHex >> 16, gg = (nHex >> 8) & 255, bb = nHex & 255;
    PANTALLA_COLOR[p.id] = {
      pantC, linC,
      deskGlow: "rgba(" + rr + "," + gg + "," + bb + ",0.16)",
      glowA: "rgba(" + rr + "," + gg + "," + bb + ",0.16)",
      glowB: "rgba(" + rr + "," + gg + "," + bb + ",0.10)"
    };
  }
  let puertaCalleApertura = 0;
  function actualizarPuertaCalle(dt) {
    const cx = (PUERTA_CALLE.x0 + 1) * TS;
    const minY = (ROWS - 4) * TS;
    let alguien = false;
    for (let i = 0; i < visitas.length; i++) {
      if (Math.abs(visitas[i].x - cx) <= 28 && visitas[i].y >= minY) { alguien = true; break; }
    }
    if (!alguien) {
      for (let i = 0; i < actores.length; i++) {
        if (Math.abs(actores[i].x - cx) <= 28 && actores[i].y >= minY) { alguien = true; break; }
      }
    }
    if (!alguien && Math.abs(gato.x - cx) <= 24 && gato.y >= minY) alguien = true;
    if (!alguien && Math.abs(robot.x - cx) <= 24 && robot.y >= minY) alguien = true;
    const obj = alguien ? 1 : 0;
    if (reduce) {
      puertaCalleApertura = alguien ? 0.75 : 0;
    } else {
      puertaCalleApertura += (obj - puertaCalleApertura) * Math.min(1, dt * 6);
      if (Math.abs(obj - puertaCalleApertura) < 0.01) puertaCalleApertura = obj;
    }
  }

  function dibujarCristalYCartel(noche, t) {
    const hayFallos = hayFallosAbiertos();
    const despLuz = reduce ? 0 : Math.round(Math.sin(t * (Math.PI * 2 / 60)));

    // Cristalera panorámica superior (y=0..1): lluvia con gotas si hay fallos, nubes + sol + haces de día, estrellas + halo azul de noche
    if (hayFallos) {
      g.fillStyle = noche ? "rgba(18,26,48,0.42)" : "rgba(110,126,144,0.44)";
      g.fillRect(TS, 2, W - 2 * TS, 2 * TS - 5);
      // Rayitas de lluvia cayendo y gotas resbalando por el cristal superior
      const colLluvia = noche ? "#8ca8d4" : "#e2f0fa";
      const colGota = noche ? "#b8d6f5" : "#ffffff";
      for (let tx = 2; tx < COLS - 2; tx += 2) {
        const bx = tx * TS;
        for (let k = 0; k < 3; k++) {
          const ry = reduce ? ((k * 7 + tx) % 22) : Math.floor((t * 18 + k * 7.3 + tx * 2.1) % 23);
          const rx = bx + 3 + ((k * 9 + tx) % 24);
          px(g, colLluvia, rx, 3 + ry, 1, ry < 20 ? 3 : 2);
        }
        // Gota lenta resbalando en el cristal
        const gy = reduce ? (6 + (tx * 5) % 18) : (4 + Math.floor((t * 3.5 + tx * 3.7) % 22));
        const gx = bx + 6 + ((tx * 7) % 16);
        px(g, colGota, gx, gy, 1, 2);
        px(g, colLluvia, gx, gy - 1, 1, 1);
      }
      // Gotas en los cristales laterales (x=0 y x=63)
      for (let i = 0; i < 8; i++) {
        const gyL = reduce ? (44 + i * 68) : (40 + Math.floor((t * 4.2 + i * 71) % (H - 72)));
        const gyR = reduce ? (64 + i * 68) : (40 + Math.floor((t * 3.8 + i * 83 + 29) % (H - 72)));
        px(g, colGota, 4 + (i % 3) * 3, gyL, 1, 2);
        px(g, colGota, W - TS + 4 + ((i + 1) % 3) * 3, gyR, 1, 2);
      }
    } else if (!noche) {
      // Nubes ligeras pasando despacio por el cielo exterior de día (quietas con reduce)
      const nubeRango = W - 2 * TS + 40;
      for (let i = 0; i < SKYLINE_NUBES.length; i++) {
        const nb = SKYLINE_NUBES[i];
        const nx = Math.round(TS - 24 + ((nb.x0 + (reduce ? 0 : t * nb.vel)) % nubeRango));
        const xIni = Math.max(TS, nx), xFin = Math.min(W - TS, nx + nb.w);
        if (xFin > xIni) {
          px(g, "rgba(255,255,255,0.42)", xIni, nb.y + 1, xFin - xIni, 3);
          const tx0 = Math.max(TS, nx + 4), tx1 = Math.min(W - TS, nx + nb.w - 4);
          if (tx1 > tx0) px(g, "rgba(255,255,255,0.52)", tx0, nb.y, tx1 - tx0, 2);
        }
      }
      // Destellos del sol en la cristalera superior
      const solX = 8 * TS + 6, solY = 6;
      const brillo = reduce ? 0 : (Math.floor(t * 2.2) % 2);
      px(g, "#ffe45e", solX, solY, 4, 4);
      px(g, "#fff6c4", solX + 1, solY + 1, 2, 2);
      if (brillo === 0) {
        px(g, "#ffffff", solX - 1, solY + 1, 1, 1); px(g, "#ffffff", solX + 4, solY + 2, 1, 1);
      } else {
        px(g, "#fff6c4", solX + 1, solY - 1, 1, 1); px(g, "#ffffff", solX + 2, solY + 4, 1, 1);
      }
      // Haces de sol suaves diagonales desde el cristal superior hacia el suelo de los puestos (debajo de muebles y personas)
      g.save();
      g.globalAlpha = 0.055;
      g.fillStyle = "#fff6c4";
      for (let tx = 4; tx < COLS - 4; tx += 7) {
        const wx = tx * TS + 2;
        const largo = tx <= SALA_PUESTOS.x1 ? 52 : 24;
        for (let dy = 0; dy < largo; dy += 4) {
          const rx = wx + Math.floor(dy * 0.45) + despLuz;
          const rw = Math.min(22, W - TS - rx);
          if (rw > 0) g.fillRect(rx, 2 * TS + dy, rw, 4);
        }
      }
      g.restore();
      // Motas de polvo flotando en la luz solar (solo de día y sin reduce)
      if (!reduce) {
        g.save();
        g.globalAlpha = 0.35;
        g.fillStyle = "#fff6c4";
        for (let k = 0; k < 10; k++) {
          const wx = (4 + k * 6) * TS + 6;
          const my = Math.round(2 * TS + 10 + Math.sin(t * (0.3 + (k % 4) * 0.06) + k * 1.9) * 8);
          const mx = Math.round(wx + (my - 2 * TS) * 0.45 + Math.sin(t * (0.35 + (k % 3) * 0.08) + k * 2.3) * 4);
          if (mx >= TS && mx < W - TS) g.fillRect(mx, my, 1, 1);
        }
        g.restore();
      }
    } else {
      // Estrellas titilando suavemente en el cielo nocturno + brillo azulado sutil hacia dentro
      if (!reduce) {
        for (let tx = 4; tx < COLS - 4; tx += 7) {
          if ((Math.floor(t * 1.4 + tx) % 3) === 0) {
            px(g, "#fff7c2", tx * TS + 6, 5 + (tx % 8), 1, 1);
          }
        }
      }
      g.save();
      g.globalAlpha = 0.045;
      g.fillStyle = "#6f94ff";
      for (let tx = 4; tx < COLS - 4; tx += 8) {
        const wx = tx * TS + 2;
        const largo = tx <= SALA_PUESTOS.x1 ? 36 : 20;
        for (let dy = 0; dy < largo; dy += 4) {
          const rx = wx + Math.floor(dy * 0.3);
          const rw = Math.min(22, W - TS - rx);
          if (rw > 0) g.fillRect(rx, 2 * TS + dy, rw, 4);
        }
      }
      g.restore();
    }

    // Cartel digital: días sin incidentes sobre la cristalera de Servidores
    const dias = diasSinIncidentes();
    if (dias !== null) {
      const sx = CARTEL_INCIDENTES.x, sy = CARTEL_INCIDENTES.y, sw = CARTEL_INCIDENTES.w, sh = CARTEL_INCIDENTES.h;
      px(g, "#2a1f24", sx, sy, sw, sh);
      for (let k = 0; k < sw - 2; k++) {
        px(g, Math.floor(k / 2) % 2 === 0 ? "#f2c230" : "#2a1f24", sx + 1 + k, sy + 1, 1, 2);
      }
      px(g, "#eef0e8", sx + 1, sy + 3, sw - 2, 8);
      px(g, "#1c2029", sx + 2, sy + 4, sw - 4, 7);
      const txt = String(Math.min(9999, dias));
      const tw = anchoTexto3x5(txt);
      const tx = sx + Math.floor((sw - tw) / 2);
      dibTexto3x5(g, txt, tx, sy + 5, dias === 0 ? "#ff4d4d" : "#5ce674");
    }
  }

  function dibujarAnimComedor(t) {
    // Fuego animado de 4 fotogramas en la gran chimenea (quieto con reduce)
    const chX = COMEDOR_CHIMENEA.x * TS, chY = COMEDOR_CHIMENEA.y * TS;
    const frFuego = reduce ? 0 : (Math.floor(t * 6.5) % 4);
    const fx0 = chX + 10, fy0 = chY + 9;
    px(g, "#c93818", fx0, fy0 - 3, 12, 4);
    px(g, "#e8631c", fx0 + 1, fy0 - 4 - (frFuego & 1), 10, 4);
    px(g, "#ff9f26", fx0 + 2 + (frFuego === 1 ? 1 : 0), fy0 - 5 - ((frFuego + 1) & 1), 7, 4);
    px(g, "#ffe666", fx0 + 4 + (frFuego === 2 ? 1 : 0), fy0 - 4 - (frFuego === 3 ? 1 : 0), 4, 3);
    px(g, "#fff7c2", fx0 + 5, fy0 - 2, 2, 2);
    if (frFuego === 0 || frFuego === 2) px(g, "#ff9f26", fx0 + 3, fy0 - 6, 2, 1);
    else px(g, "#ffe666", fx0 + 7, fy0 - 6, 2, 1);

    // Vapor con chispas pequeñas subiendo del gran caldero de café
    const calCx = (COMEDOR_BARRA.x + 1) * TS + 8, calTop = COMEDOR_BARRA.y * TS - 7;
    g.save();
    for (let k = 0; k < 3; k++) {
      const f = reduce ? (0.2 + k * 0.28) : ((t * 0.55 + k * 0.33) % 1);
      const sy = Math.round(calTop - 1 - f * 9);
      const sx = Math.round(calCx - 3 + k * 3 + (reduce ? 0 : Math.sin(t * 2.6 + k * 2.1) * 1.5));
      g.globalAlpha = (1 - f) * 0.55;
      g.fillStyle = "#e8e4dc";
      g.fillRect(sx, sy, 2, 1);
    }
    g.restore();
    // 3 chispas amarillas y naranjas entre el vapor (estáticas con reduce)
    for (let k = 0; k < 3; k++) {
      const f = reduce ? (0.25 + k * 0.25) : ((t * 0.85 + k * 0.37) % 1);
      const sx = Math.round(calCx - 3 + ((k * 3 + (reduce ? 0 : Math.floor(t * 2 + k))) % 7));
      const sy = Math.round(calTop - 2 - f * 10);
      px(g, k === 1 ? "#ff8c24" : "#ffe45e", sx, sy, 1, 1);
    }

    // Llamas animadas (1-2 px) en las 2 lámparas de araña colgadas de cadenas
    for (let i = 0; i < COMEDOR_ARANAS.length; i++) {
      const ar = COMEDOR_ARANAS[i];
      for (let k = 0; k < 3; k++) {
        const dx = (k - 1) * 5;
        const fl = reduce ? 0 : (Math.floor(t * 7 + i * 2 + k * 1.7) % 2);
        px(g, fl ? "#ff9b26" : "#ffe45e", ar.x + dx, ar.y - 5, 1, 1);
        px(g, fl ? "#fff6c4" : "#ff9b26", ar.x + dx, ar.y - 4, 1, 1);
      }
    }

    // Llamas animadas (1-2 px) en los candelabros de 3 velas de las mesas (antes de personas: no tapan caras)
    for (let i = 0; i < COMEDOR_CANDELABROS.length; i++) {
      const cd = COMEDOR_CANDELABROS[i];
      for (let k = 0; k < 3; k++) {
        const dx = (k - 1) * 4;
        const baseVy = k === 1 ? cd.y - 5 : cd.y - 4;
        const fl = reduce ? 0 : (Math.floor(t * 6.5 + i * 1.9 + k * 2.3) % 2);
        px(g, fl ? "#ff9b26" : "#ffe45e", cd.x + dx, baseVy - 1, 1, 1);
        px(g, fl ? "#fff6c4" : "#ff9b26", cd.x + dx, baseVy, 1, 1);
      }
    }
  }

  // ---------------- Animaciones en vivo de las zonas (sin asignaciones por fotograma) ----------------
  function dibujarAnimZona(t, noche) {
    const tt = reduce ? 0 : t;
    const hayAlerta = hayFallosAbiertos();

    // 1. Sala de servidores: LEDs verdes, ámbar y azules desfasados (3 frecuencias), pantalla de estado y alerta ámbar/rojo en 2 racks
    for (let i = 0; i < SERVER_RACKS.length; i++) {
      const rk = SERVER_RACKS[i];
      const rx = rk.x * TS, ry = rk.y * TS;
      if (rk.alertaIncidente && hayAlerta) {
        // Rack en alerta por incidente abierto: parpadea en ámbar/rojo (quieto con reduce)
        const faseAl = reduce ? 0 : (Math.floor(tt * 3.4 + rk.fase) % 2);
        px(g, faseAl === 0 ? "#ff4d4d" : "#f2a007", rx + 3, ry + 2, 10, 1);
        for (let u = 0; u < 6; u++) {
          const ly = ry + 5 + u * 4;
          const par = ((u + faseAl) & 1) === 0;
          px(g, par ? "#ff4d4d" : "#7a1d1d", rx + 11, ly, 1, 1);
          px(g, par ? "#f2a007" : "#ff6b4a", rx + 9, ly, 1, 1);
          if (par) px(g, "#ffd24d", rx + 7, ly, 1, 1);
        }
        continue;
      }
      if (rk.pantalla) {
        // Pantalla de estado / telemetría animada en el rack monitor (quieta con reduce)
        px(g, "#102338", rx + 4, ry + 5, 8, 9);
        px(g, hayAlerta ? "#ff6b4a" : "#3ee07a", rx + 5, ry + 6, 3, 1);
        px(g, "#5ce6ff", rx + 9, ry + 6, 2, 1);
        for (let b = 0; b < 4; b++) {
          const bh = 2 + (reduce ? ((b * 2) % 4) : (Math.floor(tt * (2.2 + b * 0.5) + b * 1.9) % 5));
          px(g, b === 3 && hayAlerta ? "#f2a007" : (b & 1 ? "#38bdf8" : "#5ce69a"), rx + 5 + b * 2, ry + 13 - bh, 1, bh);
        }
        // 3 módulos blade debajo de la pantalla
        for (let u = 0; u < 3; u++) {
          const ly = ry + 18 + u * 4;
          const onG = reduce ? (u % 2 === 0) : ((Math.floor(tt * 2.8 + rk.fase + u * 1.7) % 3) !== 0);
          const onB = reduce ? (u === 1) : ((Math.floor(tt * 4.2 + u * 2.1) % 4) === 0);
          px(g, onG ? "#3ee07a" : "#154228", rx + 11, ly, 1, 1);
          px(g, onB ? "#5ce6ff" : "#183b4d", rx + 9, ly, 1, 1);
        }
        continue;
      }
      for (let u = 0; u < 6; u++) {
        const ly = ry + 5 + u * 4;
        const onG = reduce ? ((u + i) % 2 === 0) : ((Math.floor(tt * 2.4 + rk.fase + u * 1.7) % 3) !== 0);
        const onA = reduce ? ((u + i) % 3 === 0) : ((Math.floor(tt * 1.5 + rk.fase * 1.4 + u * 2.3) % 4) === 0);
        const onB = reduce ? (u === 1 || u === 4) : ((Math.floor(tt * 3.8 + rk.fase * 0.9 + u) % 5) === 0);
        px(g, onG ? "#3ee07a" : "#154228", rx + 11, ly, 1, 1);
        px(g, onA ? "#f2c230" : "#4a3c12", rx + 9, ly, 1, 1);
        if (onB) px(g, "#5ce6ff", rx + 7, ly, 1, 1);
      }
    }

    // 2. Baños: piloto de ocupación sobre cada puerta (verde libre, rojo ocupado)
    for (let i = 0; i < BANOS_CABINAS.length; i++) {
      const b = BANOS_CABINAS[i];
      let ocupado = false;
      for (let j = 0; j < actores.length; j++) {
        const a = actores[j];
        const tx = Math.floor(a.x / TS), ty = Math.floor((a.y - 1) / TS);
        if (tx > b.x0 && tx < b.x1 && ty > b.y0 && ty < b.y1) { ocupado = true; break; }
      }
      const lx = b.puerta.x * TS + 6, ly = b.puerta.y * TS + 1;
      px(g, "#1d222b", lx - 1, ly, 5, 3);
      px(g, ocupado ? "#ff4d4d" : "#3ee07a", lx, ly + 1, 3, 1);
    }

    // 3. Puerta doble de cristal automática en Recepción (se entreabre al pasar alguien)
    {
      const dxP = PUERTA_CALLE.x0 * TS, dyP = PUERTA_CALLE.y * TS;
      const ap = Math.round(puertaCalleApertura * 11);
      const anchoHoja = Math.max(4, 16 - ap);
      const cCristal = noche ? "#2a4e78" : "#9bd4f0";
      const cBrillo = noche ? "rgba(180,225,255,0.22)" : "rgba(255,255,255,0.45)";
      // Hoja izquierda
      px(g, "#384457", dxP, dyP + 2, anchoHoja, 12);
      px(g, cCristal, dxP + 1, dyP + 4, Math.max(1, anchoHoja - 3), 8);
      if (anchoHoja > 6) px(g, cBrillo, dxP + 2, dyP + 5, anchoHoja - 6, 2);
      px(g, "#8fa2b8", dxP + anchoHoja - 2, dyP + 3, 2, 10);
      // Hoja derecha
      const rxD = dxP + 32 - anchoHoja;
      px(g, "#384457", rxD, dyP + 2, anchoHoja, 12);
      px(g, cCristal, rxD + 2, dyP + 4, Math.max(1, anchoHoja - 3), 8);
      if (anchoHoja > 6) px(g, cBrillo, rxD + 4, dyP + 5, anchoHoja - 6, 2);
      px(g, "#8fa2b8", rxD, dyP + 3, 2, 10);
      // Sensor superior de apertura automática
      px(g, "#1d2430", dxP + 13, dyP, 6, 2);
      px(g, puertaCalleApertura > 0.08 ? "#5ce6ff" : "#3ee07a", dxP + 15, dyP, 2, 1);
    }

    // 4. Recepción: halo nocturno suave junto al mostrador y la puerta
    if (noche) {
      g.fillStyle = "rgba(150,220,255,0.08)";
      g.fillRect(MOSTRADOR_RECEP.x * TS - 2, MOSTRADOR_RECEP.y * TS - 2, MOSTRADOR_RECEP.w * TS + 4, 24);
    }

    // 5. Servidores: gallina Clotilde vigilando y picoteando sobre el rack de telemetría
    {
      const gx = SERVER_RACK_PANTALLA.x * TS + 3, gy = SERVER_RACK_PANTALLA.y * TS - 5;
      const faseG = reduce ? 0 : (Math.floor(tt * 3.2) % 6);
      const picando = faseG === 1 || faseG === 3;
      px(g, "#e88a24", gx + 3, gy + 7, 1, 2); px(g, "#e88a24", gx + 6, gy + 7, 1, 2);
      px(g, "#2a1f24", gx + 1, gy + 2, 8, 6);
      px(g, "#fff7e0", gx + 2, gy + 3, 6, 4);
      px(g, "#e6d2a8", gx + 4, gy + 4, 3, 2);
      px(g, "#c95a38", gx + 8, gy + 1, 2, 3);
      if (picando) {
        px(g, "#fff7e0", gx, gy + 4, 3, 3);
        px(g, "#d6333b", gx + 1, gy + 3, 2, 1);
        px(g, "#f2a007", gx - 2, gy + 7, 2, 1);
        px(g, "#2a1f24", gx + 1, gy + 5, 1, 1);
      } else {
        px(g, "#fff7e0", gx + 1, gy, 3, 3);
        px(g, "#d6333b", gx + 2, gy - 1, 2, 1);
        px(g, "#f2a007", gx - 1, gy + 1, 2, 1);
        px(g, "#2a1f24", gx + 2, gy + 1, 1, 1);
      }
    }

    // 6. Efectos de suelo de rincones (SIEMPRE debajo de muebles y personas)
    // Franjas de luz tenue tipo persiana en el rincón de Rober
    if (PUESTO_ROBER) {
      g.fillStyle = noche ? "rgba(135,175,245,0.12)" : (hayAlerta ? "rgba(190,205,220,0.10)" : "rgba(255,242,188,0.18)");
      const rx0 = (PUESTO_ROBER.x0 - 1) * TS + 4, ry0 = (PUESTO_ROBER.y0 - 1) * TS + 3;
      for (let k = 0; k < 6; k++) {
        g.fillRect(rx0 + k * 2, ry0 + k * 6, 26, 2);
      }
    }
    // Resplandor suave bajo las setas luminosas y planta luminosa del rincón de Leo
    if (PUESTO_LEO) {
      g.save();
      g.globalAlpha = (noche ? 0.20 : 0.10) + (reduce ? 0 : Math.sin(tt * 2.0) * 0.04);
      g.fillStyle = "#5cf0d2";
      g.fillRect((PUESTO_LEO.x0 - 1) * TS + 1, PUESTO_LEO.y0 * TS + 1, 14, 14);
      g.fillRect((PUESTO_LEO.x0 + 3) * TS + 1, PUESTO_LEO.y0 * TS + 1, 14, 14);
      g.restore();
    }
  }

  // Tablas constantes para animaciones de los 10 rincones (cero asignaciones por fotograma)
  const TALLER_DIENTES_G = [
    [[0, -5], [3, -3], [5, 0], [3, 3], [0, 5], [-3, 3], [-5, 0], [-3, -3]],
    [[2, -5], [4, -2], [5, 2], [2, 4], [-2, 5], [-4, 2], [-5, -2], [-2, -4]],
    [[3, -4], [5, -1], [4, 3], [1, 5], [-3, 4], [-5, 1], [-4, -3], [-1, -5]],
    [[-2, -5], [2, -4], [5, -2], [4, 2], [2, 5], [-2, 4], [-5, 2], [-4, -2]]
  ];
  const TALLER_DIENTES_P = [
    [[0, -3], [3, 0], [0, 3], [-3, 0]],
    [[2, -2], [2, 2], [-2, 2], [-2, -2]]
  ];
  const DESPEGUE_RADAR_V = [[2, 0], [2, 1], [0, 2], [-2, 1], [-2, 0], [-2, -1], [0, -2], [2, -1]];
  const COHETE_HUMO = [
    [-4, 1, 4, 0.0], [-1, 2, 4, 0.25], [2, 2, 4, 0.5], [4, 1, 3, 0.75],
    [-3, 0, 3, 0.4], [3, 0, 3, 0.85]
  ];
  const COHETE_HUMO_A = ["rgba(235,240,248,0.16)", "rgba(235,240,248,0.34)", "rgba(235,240,248,0.54)", "rgba(235,240,248,0.74)"];
  const COHETE_HUMO_B = ["rgba(195,205,218,0.14)", "rgba(195,205,218,0.30)", "rgba(195,205,218,0.48)", "rgba(195,205,218,0.66)"];
  const INVERNADERO_LUC_JAR = [[0, 0, 1.8, 0.3], [2, 2, 2.3, 1.9], [4, 1, 1.5, 3.7]];
  const RONDA_MON_COLS = ["#3ee07a", "#5cc8e6", "#ffe156", "#ff7a6b", "#9be87a", "#7ee5f0"];
  const POCIONES_MATRAZ_COLS = ["#a6f4ff", "#ffb3d9", "#b3ffc4"];
  const LIBRE_DETALLES = [
    { taza: "#f2c230", dado: "#ff5da2", fig: "#3ee07a", fig2: "#ffe156" },
    { taza: "#5cc8e6", dado: "#f2c230", fig: "#ff7a59", fig2: "#ffffff" },
    { taza: "#ff85b3", dado: "#4ce0ff", fig: "#9b6bff", fig2: "#fff6c4" },
    { taza: "#6fd88b", dado: "#ff7a3d", fig: "#4cc5d6", fig2: "#ffe156" },
    { taza: "#e8a830", dado: "#6fd88b", fig: "#e86aa8", fig2: "#ffffff" },
    { taza: "#a8c8f0", dado: "#b67dff", fig: "#f2c230", fig2: "#2a1f24" }
  ];

  function dibujarLlamaAntorcha(cx, cy, t, fase, noche) {
    const fl = reduce ? 0 : (Math.floor(t * 7 + fase) % 4);
    const dy = fl & 1;
    const dx = fl === 1 ? -1 : (fl === 3 ? 1 : 0);
    g.fillStyle = noche ? "rgba(255,180,75,0.22)" : "rgba(255,190,90,0.12)";
    g.fillRect(cx - 4, cy - 5, 9, 8);
    px(g, "#e8631c", cx - 1, cy - 3 - dy, 3, 4 + dy);
    px(g, "#ffab26", cx - 1 + (dx > 0 ? 1 : 0), cy - 4 - dy, 2, 3);
    px(g, "#fff6b3", cx, cy - 2, 1, 2);
    if (fl === 0 || fl === 2) px(g, "#ffe45e", cx + dx, cy - 5, 1, 1);
  }

  function dibujarCoheteMini(cx, cy, llamaOn, tt) {
    // Maqueta de cohete original para el rincón de Sergio (ojiva coral, fuselaje blanco, banda turquesa)
    px(g, "#2a1f24", cx - 1, cy - 12, 2, 2);
    px(g, "#e04f3d", cx - 2, cy - 10, 4, 3);
    px(g, "#2a1f24", cx - 3, cy - 7, 6, 9);
    px(g, "#f2f5fa", cx - 2, cy - 7, 4, 8);
    px(g, "#1c6b78", cx - 2, cy - 2, 4, 1);
    px(g, "#5cc8e6", cx - 1, cy - 5, 2, 2);
    px(g, "#e04f3d", cx - 4, cy - 2, 2, 4);
    px(g, "#c43b33", cx + 2, cy - 2, 2, 4);
    px(g, "#4b5566", cx - 1, cy + 1, 2, 2);
    if (llamaOn) {
      const fl = Math.floor(tt * 16) % 3;
      px(g, "#e8631c", cx - 2, cy + 3, 4, 3 + fl);
      px(g, "#ffe666", cx - 1, cy + 3, 2, 4 + (fl & 1));
      px(g, "#ffffff", cx - 1, cy + 3, 2, 1);
    }
  }

  function posYDeSeleccion() {
    if (!seleccion) return 0;
    if (seleccion === "Bit") return gato.y;
    if (seleccion === "Bicho" || seleccion === "BichoAmbiente") {
      const buscaAmb = seleccion === "BichoAmbiente";
      for (let i = 0; i < bichos.length; i++) {
        if (Boolean(bichos[i].ambiente) === buscaAmb) return bichos[i].y;
      }
      return bichos.length ? bichos[0].y : H * 0.5;
    }
    if (seleccion === "Tarro") return TARRO_POS.y;
    if (seleccion === "Planta") return (PLANTA_SEM_POS.y + 1) * TS;
    if (seleccion === "Pizarra") return (PIZARRA_POS.y + 1) * TS;
    if (seleccion === "Robot") return robot.y;
    if (seleccion.startsWith("Secreto:")) {
      const sc = SECRETO_POR_ID[seleccion.slice(8)];
      return sc ? sc.cy : H * 0.5;
    }
    return porId[seleccion] ? porId[seleccion].y : 0;
  }

  function dibujar(t) {
    const noche = esNoche();
    g.drawImage(noche ? fondoNoche : fondoDia, 0, 0);
    if (disco.activa) {
      g.save();
      g.globalAlpha = 0.34;
      for (let i = 0; i < SUELO_LISTA.length; i++) {
        const c = SUELO_LISTA[i];
        px(g, DISCO_COLORES[(c.x + c.y + disco.pasoColor) % DISCO_COLORES.length], c.x * TS, c.y * TS, TS, TS);
      }
      g.restore();
    }
    dibujarCristalYCartel(noche, t);
    dibujarAnimComedor(t);
    dibujarAnimZona(t, noche);
    // Brillo breve que deja el robot de limpieza en el suelo (sin asignar objetos)
    if (!reduce) {
      for (let i = 0; i < ROBOT_BRILLOS.length; i++) {
        const br = ROBOT_BRILLOS[i];
        if (!br.activo) continue;
        const p = br.t / br.dur;
        const colB = p < 0.45 ? "#ffffff" : "#a6f6ff";
        g.save();
        g.globalAlpha = Math.max(0, (1 - p) * 0.85);
        px(g, colB, br.x, br.y, 1, 1);
        if (p < 0.65) {
          px(g, colB, br.x - 1, br.y, 1, 1);
          px(g, colB, br.x + 1, br.y, 1, 1);
          px(g, colB, br.x, br.y - 1, 1, 1);
          px(g, colB, br.x, br.y + 1, 1, 1);
        }
        g.restore();
      }
    }
    const cosas = [];
    const props = propuestasActivas();
    const hayCumple = cumpleHoy().length > 0;
    const sonando = musicaSonando();
    for (const m of MUEBLES) {
      const s = m.t === "mesaPuesto"
        ? SPR["mesa" + (m.puesto.estilo === "blanco" ? "Blanca" : "Grafito") + m.puesto.monitores]
        : SPR[m.t];
      if (!s) continue;
      const base = (m.y + 1) * TS;
      cosas.push({ base, f: () => {
        const x = m.x * TS, y = base - s.height;
        const shL = Math.max(16, x - 1), shR = Math.min(W - 16, x + s.width + 1);
        g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(shL, base - 1, shR - shL, 2);
        if (m.t === "planta") {
          const sw = reduce ? 0 : (Math.floor(t * 0.5 + m.x * 0.7 + m.y * 0.3) % 2);
          g.drawImage(s, 0, 12, 16, 8, x, y + 12, 16, 8);
          g.drawImage(s, 0, 0, 16, 12, x + sw, y, 16, 12);
        } else if (m.t === "plantaAlta") {
          const sw = reduce ? 0 : (Math.floor(t * 0.45 + m.x * 0.6 + m.y * 0.4) % 2);
          g.drawImage(s, 0, 14, 16, 12, x, y + 14, 16, 12);
          g.drawImage(s, 0, 0, 16, 14, x + sw, y, 16, 14);
        } else {
          g.drawImage(s, x, y);
        }
        if (m.t === "impresora3d") {
          // Cabezal extrusor en movimiento suave + LED de progreso (quieto con reduce)
          const hx = x + 5 + (reduce ? 2 : Math.round((Math.sin(t * 2.2) + 1) * 2.5));
          px(g, "#7687a1", x + 4, y + 6, 8, 1);
          px(g, "#e6edf5", hx, y + 6, 2, 2);
          px(g, "#ffe156", hx, y + 8, 1, 1);
          px(g, (reduce || Math.floor(t * 2.5) % 2 === 0) ? "#3ee07a" : "#1f7a3f", x + 11, y + 15, 1, 1);
        }
        if (m.t === "ventiladorSrv") {
          // Aspas giratorias del ventilador de servidores (quietas con reduce)
          const frV = reduce ? 0 : (Math.floor(t * 8 + m.x) % 2);
          if (frV === 0) {
            px(g, "#5ce6ff", x + 7, y + 6, 2, 9);
            px(g, "#5ce6ff", x + 4, y + 10, 8, 1);
          } else {
            px(g, "#5ce6ff", x + 5, y + 7, 2, 2); px(g, "#5ce6ff", x + 9, y + 7, 2, 2);
            px(g, "#5ce6ff", x + 5, y + 12, 2, 2); px(g, "#5ce6ff", x + 9, y + 12, 2, 2);
          }
          px(g, "#cfd8e3", x + 7, y + 10, 2, 1);
        }
        if (m.t === "mapaLuminoso") {
          // Punto parpadeante "Estás aquí" en Recepción del mapa luminoso
          const onM = reduce ? true : (Math.floor(t * 2.4) % 2 === 0);
          px(g, onM ? "#ff5da2" : "#fff6c4", x + 5, y + 12, 2, 2);
        }
        if (m.t === "lamparaPuesto" && noche) {
          px(g, "#d8f6ff", x + 4, y + 3, 8, 3);
          px(g, "#ffffff", x + 5, y + 3, 6, 1);
        }
        if (m.t === "peceraMueble") {
          // Dos peces tropicales nadando + burbujas en la pecera de descanso
          const fx0 = x + 3, fy0 = y + 3;
          const f1 = reduce ? 0.45 : ((t * 0.32) % 2);
          const der1 = f1 < 1;
          const p1x = fx0 + 2 + Math.round((der1 ? f1 : 2 - f1) * 18);
          const p1y = fy0 + 2 + (reduce ? 0 : (Math.floor(t * 1.4) % 2));
          if (der1) {
            px(g, "#ffb347", p1x, p1y, 1, 2); px(g, "#ff6e1a", p1x + 1, p1y, 3, 2); px(g, "#ffffff", p1x + 2, p1y, 1, 2); px(g, "#1d2430", p1x + 3, p1y, 1, 1);
          } else {
            px(g, "#ff6e1a", p1x, p1y, 3, 2); px(g, "#ffffff", p1x + 1, p1y, 1, 2); px(g, "#ffb347", p1x + 3, p1y, 1, 2); px(g, "#1d2430", p1x, p1y, 1, 1);
          }
          const f2 = reduce ? 1.3 : ((t * 0.24 + 1.1) % 2);
          const der2 = f2 < 1;
          const p2x = fx0 + 3 + Math.round((der2 ? f2 : 2 - f2) * 16);
          const p2y = fy0 + 5 + (reduce ? 0 : (Math.floor(t * 1.7 + 1) % 2));
          px(g, "#ffe45e", p2x + (der2 ? 1 : 0), p2y, 3, 2);
          px(g, "#7ee5f0", p2x + (der2 ? 0 : 3), p2y, 1, 2);
          if (!reduce) {
            const b1 = Math.floor(t * 2.2) % 6;
            const b2 = Math.floor(t * 1.7 + 3) % 6;
            const b3 = Math.floor(t * 2.5 + 1) % 6;
            px(g, "#dff6ff", fx0 + 4, fy0 + 6 - b1, 1, 1);
            px(g, "#ffffff", fx0 + 14, fy0 + 6 - b2, 1, 1);
            px(g, "#c9f4ff", fx0 + 22, fy0 + 6 - b3, 1, 1);
          }
        }
        if (m.t === "mostradorRecep") {
          // Pantalla animada de Recepción + Radio retro sobre el mostrador compacto
          if (!reduce && Math.floor(t * 2.2) % 2 === 0) {
            px(g, "#7ee0ff", x + 21, y + 3, 4, 1);
            px(g, "#5ce69a", x + 26, y + 4, 2, 1);
          }
          const rx = RADIO_POS.tx * TS + 3, ry = y - 4;
          g.drawImage(SPR_RADIO, rx, ry);
          if (sonando) {
            px(g, "#3ee07a", rx + 7, ry + 5, 1, 1);
            if (!reduce && Math.floor(t * 4) % 2 === 0) px(g, "#ffe259", rx + 3, ry + 6, 1, 1);
          }
        }
        if (m.t === "pilarReloj") {
          // Péndulo dorado y segundero rojo del reloj de pared (7 toques -> discoteca)
          const rx = RELOJ_POS.x, ry = RELOJ_POS.y;
          const pOff = reduce ? 0 : Math.round(Math.sin(t * 3.1));
          px(g, "#f2c230", rx + pOff, ry + 5, 1, 3);
          px(g, "#ffe680", rx + pOff, ry + 7, 2, 1);
          const sPos = reduce ? 0 : (Math.floor(t) % 4);
          const sdx = sPos === 1 ? 2 : (sPos === 3 ? -2 : 0);
          const sdy = sPos === 0 ? -2 : (sPos === 2 ? 2 : 0);
          px(g, "#c4333b", rx + sdx, ry + sdy, 1, 1);
        }
        // ---- Animaciones en vivo de los 10 rincones temáticos + recreativa de pasillo ----
        if (m.t === "panelCarmen") {
          // Mapa estelar holográfico animado en el cristal del panel
          const tt = reduce ? 0 : t;
          const hx = x + 35, hy = y + 8;
          const pulH = reduce ? 0 : (Math.floor(tt * 3) % 2);
          g.fillStyle = noche ? "rgba(92,220,255,0.22)" : "rgba(92,220,255,0.16)";
          g.fillRect(hx - 8, hy - 4, 16, 8);
          px(g, "#5ce6ff", hx - 6, hy, 12, 1);
          px(g, "#a6f6ff", hx - 3, hy - 2, 6, 1);
          px(g, "#a6f6ff", hx - 3, hy + 2, 6, 1);
          px(g, pulH ? "#ffffff" : "#ffe166", hx - 1, hy - 1, 2, 2);
          const orbX = reduce ? 5 : Math.round(Math.cos(tt * 2.1) * 6);
          const orbY = reduce ? -1 : Math.round(Math.sin(tt * 2.1) * 2);
          px(g, "#ffffff", hx + orbX, hy + orbY, 1, 1);
          px(g, "#ff7aa8", hx - orbX, hy - orbY, 1, 1);
        }
        if (m.t === "propDroide") {
          // Ojo LED cian y antena naranja del droide auxiliar de Carmen
          const tt = reduce ? 0 : t;
          const ojoOn = reduce ? true : ((Math.floor(tt * 1.8) % 5) !== 0);
          px(g, ojoOn ? "#5ce6ff" : "#1f4759", x + 7, y + 5, 2, 2);
          px(g, (reduce || Math.floor(tt * 2.5) % 2 === 0) ? "#ff8a47" : "#6e3418", x + 7, y + 1, 2, 1);
        }
        if (m.t === "panelMarta") {
          // Antorcha eléctrica con llama animada en el panel de Marta
          dibujarLlamaAntorcha(x + 43, y + 8, reduce ? 0 : t, 1.3, noche);
        }
        if (m.t === "panelLeo") {
          // Campanillas de viento balanceándose a izquierda y derecha del panel de Leo
          const tt = reduce ? 0 : t;
          const sw1 = reduce ? 0 : Math.round(Math.sin(tt * 2.2));
          const sw2 = reduce ? 0 : Math.round(Math.sin(tt * 2.2 + 1.6));
          px(g, "#f2c230", x + 3 + sw1, y + 4, 1, 5);
          px(g, "#5cc8e6", x + 5 + sw1, y + 4, 2, 7);
          px(g, "#f06c9b", x + 8 + sw1, y + 4, 1, 5);
          px(g, "#f2c230", x + 39 + sw2, y + 4, 1, 5);
          px(g, "#5cc8e6", x + 41 + sw2, y + 4, 2, 7);
          px(g, "#f06c9b", x + 44 + sw2, y + 4, 1, 5);
        }
        if (m.t === "propJardinFuente") {
          // Chorrito brillante en la fuente de agua serena de Leo
          const fFase = reduce ? 0 : (Math.floor(t * 5) % 2);
          px(g, "#dff9ff", x + 9, y + 3 - fFase, 2, 3);
          px(g, "#ffffff", x + 8 + fFase, y + 9, 1, 1);
          px(g, "#ffffff", x + 11 - fFase, y + 10, 1, 1);
        }
        if (m.t === "propMatraces") {
          // Burbujas subiendo de los 3 matraces de Lucía
          const tt = reduce ? 0 : t;
          for (let i = 0; i < 3; i++) {
            const fx = x + 3 + i * 4;
            const p1 = reduce ? 0.35 : ((tt * 0.95 + i * 0.37) % 1);
            const p2 = reduce ? 0.72 : ((tt * 1.25 + i * 0.61) % 1);
            px(g, POCIONES_MATRAZ_COLS[i], fx, Math.round(y + 4 - p1 * 7), 2, 1);
            px(g, "#ffffff", fx + 1, Math.round(y + 3 - p2 * 6), 1, 1);
          }
        }
        if (m.t === "panelPablo") {
          // Dos antorchas encendidas en el panel de Pablo
          const tt = reduce ? 0 : t;
          dibujarLlamaAntorcha(x + 5, y + 8, tt, 0.4, noche);
          dibujarLlamaAntorcha(x + 42, y + 8, tt, 2.5, noche);
        }
        if (m.t === "panelDani") {
          // Engranaje grande + pequeño girando SOLO cuando Dani trabaja + vapor de tubería
          const tt = reduce ? 0 : t;
          const daniTrabaja = estadoDe("Dani").estado === "trabajando";
          const faseEng = (!reduce && daniTrabaja) ? (Math.floor(tt * 5) % 4) : 0;
          const gx1 = x + 19, gy1 = y + 9;
          const dG = TALLER_DIENTES_G[faseEng];
          for (let i = 0; i < dG.length; i++) px(g, "#e8be5e", gx1 + dG[i][0] - 1, gy1 + dG[i][1] - 1, 2, 2);
          px(g, "#a67824", gx1 - 4, gy1 - 3, 8, 6);
          px(g, "#a67824", gx1 - 3, gy1 - 4, 6, 8);
          px(g, "#d9a43c", gx1 - 3, gy1 - 3, 6, 6);
          px(g, "#232830", gx1 - 2, gy1 - 2, 4, 4);
          if ((faseEng & 1) === 0) {
            px(g, "#f2cf66", gx1 - 2, gy1, 5, 1); px(g, "#f2cf66", gx1, gy1 - 2, 1, 5);
          } else {
            px(g, "#f2cf66", gx1 - 2, gy1 - 2, 2, 2); px(g, "#f2cf66", gx1 + 1, gy1 + 1, 2, 2);
          }
          px(g, "#cfd6e0", gx1 - 1, gy1 - 1, 2, 2);
          // Engranaje pequeño acoplado de cobre
          const gx2 = x + 28, gy2 = y + 9;
          const dP = TALLER_DIENTES_P[faseEng & 1];
          for (let i = 0; i < dP.length; i++) px(g, "#e8aa66", gx2 + dP[i][0] - 1, gy2 + dP[i][1] - 1, 2, 2);
          px(g, "#cc833d", gx2 - 2, gy2 - 2, 4, 4);
          px(g, "#232830", gx2 - 1, gy2 - 1, 2, 2);
          // Vapor saliendo de la válvula roja
          const velVap = daniTrabaja ? 0.95 : 0.45;
          g.save();
          g.fillStyle = "#ebf2f8";
          for (let k = 0; k < 3; k++) {
            const f = reduce ? (0.2 + k * 0.28) : ((tt * velVap + k * 0.33) % 1);
            const syV = Math.round(y + 1 - f * 5);
            const sxV = Math.round(x + 7 + (reduce ? (k - 1) : Math.sin(tt * 3 + k * 2.1) * 1.5));
            g.globalAlpha = (1 - f) * 0.65;
            g.fillRect(sxV, syV, 2, 1);
          }
          g.restore();
        }
        if (m.t === "panelSergio") {
          // Cuenta atrás digital + radar giratorio en el panel de Sergio
          const tt = reduce ? 0 : t;
          const despegando = !reduce && cohete.fase === "despegue";
          const ct = cohete.t;
          let txtCd = "05", colCd = "#5ce674";
          if (cohete.luzReduce) { txtCd = "00"; colCd = "#52ff91"; }
          else if (despegando) {
            if (ct < 0.9) { txtCd = "0" + Math.max(1, 3 - Math.floor(ct * 3.3)); colCd = "#ffe156"; }
            else if (ct < 6.4) { txtCd = "00"; colCd = "#ff5c5c"; }
            else { txtCd = "05"; colCd = "#5cc8e6"; }
          }
          dibTexto3x5(g, txtCd, x + 11, y + 5, colCd);
          if (reduce || Math.floor(tt * 2) % 2 === 0) px(g, colCd, x + 7, y + 6, 2, 1);
          const rCx = x + 39, rCy = y + 7;
          const rIdx = reduce ? 0 : (Math.floor(tt * 4) % 8);
          px(g, "#3ee07a", rCx, rCy, 1, 1);
          px(g, "#3ee07a", rCx + DESPEGUE_RADAR_V[rIdx][0], rCy + DESPEGUE_RADAR_V[rIdx][1], 1, 1);
        }
        if (m.t === "propTuboCohete") {
          // Luz de baliza en el panel de cristal de lanzamiento (con reduce, solo se enciende verde al fusionar)
          const tt = reduce ? 0 : t;
          const despegando = !reduce && cohete.fase === "despegue";
          const luzActiva = cohete.luzReduce || despegando;
          const luzParp = reduce ? false : (Math.floor(tt * (despegando ? 6 : 1.8)) % 2 === 0);
          px(g, luzActiva ? "#52ff91" : (luzParp ? "#ff6b4a" : "#6e2a20"), x + 2, y, 3, 2);
          if (luzActiva) {
            g.fillStyle = "rgba(82,255,145,0.32)";
            g.fillRect(x, y - 2, 8, 6);
          }
        }
        if (m.t === "propCohetePad") {
          // Maqueta de cohete que DESPEGA por el panel de cristal en iniciarFiesta y reaparece (quieta con reduce)
          const tt = reduce ? 0 : t;
          const padCx = x + 8, padCy = y + 7;
          const despegando = !reduce && cohete.fase === "despegue";
          const ct = cohete.t;
          g.save();
          g.beginPath();
          g.rect(x + 1, (m.y - 1) * TS - 6, 14, 2 * TS + 6);
          g.clip();
          if (!despegando) {
            dibujarCoheteMini(padCx, padCy, false, tt);
            if (!reduce) {
              g.fillStyle = "rgba(235,245,255,0.45)";
              const fV = (tt * 0.7) % 1;
              g.fillRect(padCx - 5 - Math.round(fV * 2), padCy - 2 - Math.round(fV * 4), 2, 1);
            }
          } else {
            if (ct < 0.9) {
              const vib = (Math.floor(ct * 24) & 1) ? 1 : -1;
              dibujarCoheteMini(padCx + vib, padCy, true, tt);
            } else if (ct < 4.2) {
              const p = (ct - 0.9) / 3.3;
              dibujarCoheteMini(padCx, padCy - Math.round(p * p * 54), true, tt);
            } else if (ct >= 6.4) {
              const p = Math.min(1, (ct - 6.4) / 1.6);
              dibujarCoheteMini(padCx, padCy - Math.round((1 - p) * (1 - p) * 34), p < 0.85, tt);
            }
            if (ct < 5.6) {
              const inten = ct < 0.5 ? ct / 0.5 : (ct > 3.6 ? Math.max(0, 1 - (ct - 3.6) / 2.0) : 1);
              for (let i = 0; i < COHETE_HUMO.length; i++) {
                const hm = COHETE_HUMO[i];
                const f = (ct * 1.1 + hm[3]) % 1;
                const hx = padCx + hm[0] + Math.round((hm[0] < 0 ? -1 : 1) * f * 4);
                const hy = padCy + 2 + hm[1] - Math.round(f * 4);
                const tam = Math.max(2, Math.round(hm[2] * (0.6 + f * 0.6)));
                const cIdx = Math.max(0, Math.min(3, Math.floor(inten * (1 - f * 0.65) * 3.9)));
                g.fillStyle = (i & 1) ? COHETE_HUMO_A[cIdx] : COHETE_HUMO_B[cIdx];
                g.fillRect(hx - (tam >> 1), hy - (tam >> 1), tam, tam);
              }
            }
          }
          g.restore();
        }
        if (m.t === "panelInes") {
          // Bombillas que brotan de las 2 macetas del panel de Inés
          const tt = reduce ? 0 : t;
          for (let i = 0; i < 2; i++) {
            const mx = x + (i === 0 ? 8 : 38), my = y + 9;
            const ciclo = reduce ? 0.72 : ((tt * 0.24 + i * 0.45) % 1);
            const hTallo = ciclo < 0.55 ? Math.max(2, Math.round((ciclo / 0.55) * 7)) : (ciclo < 0.88 ? 7 : Math.max(2, Math.round((1 - (ciclo - 0.88) / 0.12) * 7)));
            px(g, "#3f964d", mx, my - hTallo, 2, hTallo);
            const by = my - hTallo - 4;
            const encendida = reduce || (ciclo >= 0.48 && ciclo <= 0.88);
            if (encendida) {
              g.fillStyle = noche ? "rgba(255,232,102,0.30)" : "rgba(255,232,102,0.18)";
              g.fillRect(mx - 3, by - 1, 8, 7);
            }
            px(g, "#727b85", mx, by + 3, 2, 1);
            px(g, "#2a1f24", mx - 1, by, 4, 3);
            px(g, encendida ? "#ffe45e" : "#cfd9a3", mx, by, 2, 3);
            if (encendida) px(g, "#ffffff", mx, by + 1, 1, 1);
          }
        }
        if (m.t === "propLuciernagas") {
          // Luciérnagas animadas dentro del tarro de Inés
          const tt = reduce ? 0 : t;
          const jx = x + 5, jy = y + 4;
          for (let k = 0; k < INVERNADERO_LUC_JAR.length; k++) {
            const lf = INVERNADERO_LUC_JAR[k];
            const lx = jx + Math.max(0, Math.min(4, lf[0] + (reduce ? 0 : Math.round(Math.sin(tt * lf[2] + lf[3]) * 1.6))));
            const ly = jy + Math.max(0, Math.min(4, lf[1] + (reduce ? 0 : Math.round(Math.cos(tt * lf[2] * 0.9 + lf[3]) * 1.4))));
            px(g, "#fff699", lx, ly, 1, 1);
          }
        }
        if (m.t === "propCamara") {
          // LED REC parpadeante en la cámara en trípode de Vera
          const recOn = reduce ? true : (Math.floor(t * 2) % 2 === 0);
          px(g, recOn ? "#ff4040" : "#5e1c1c", x + 9, y + 4, 2, 1);
        }
        if (m.t === "propArcilla") {
          // Dos muñecos de arcilla que cambian de pose a saltos (stop-motion) en el decorado de Vera
          const pose = reduce ? 0 : (Math.floor(t * 1.8) % 4);
          const m1x = x + 3 + (pose === 2 ? 1 : 0), m1y = y + 5 - (pose === 1 ? 2 : 0);
          px(g, "#2a1f24", m1x, m1y, 4, 5); px(g, "#5ce6b8", m1x + 1, m1y + 1, 2, 3);
          px(g, "#ffffff", m1x + 1, m1y + 2, 1, 1);
          px(g, "#5ce6b8", m1x - 1, m1y + (pose & 1 ? 1 : 3), 1, 2);
          px(g, "#5ce6b8", m1x + 4, m1y + (pose & 1 ? 1 : 3), 1, 2);
          const m2x = x + 9 - (pose === 3 ? 1 : 0), m2y = y + 5 - (pose === 2 ? 2 : 0);
          px(g, "#ffe156", m2x + 1, m2y - 1, 2, 1);
          px(g, "#2a1f24", m2x, m2y, 4, 5); px(g, "#ff7a6b", m2x + 1, m2y + 1, 2, 3);
          px(g, "#ff7a6b", m2x - 1, m2y + (pose === 1 || pose === 3 ? 1 : 3), 1, 2);
          px(g, "#ff7a6b", m2x + 4, m2y + (pose === 1 || pose === 3 ? 3 : 1), 1, 2);
        }
        if (m.t === "panelRober") {
          // Mini pared de 6 monitores CCTV que cambian de señal en el rincón de Rober
          const tt = reduce ? 0 : t;
          for (let i = 0; i < 6; i++) {
            const sx = x + 5 + (i % 3) * 6, sy = y + 5 + Math.floor(i / 3) * 4;
            const modo = reduce ? (i % 3) : (Math.floor(tt * 0.7 + i * 1.4) % 4);
            const colM = RONDA_MON_COLS[(i + modo) % RONDA_MON_COLS.length];
            if (modo === 0) {
              const bar = reduce ? 1 : (Math.floor(tt * 5 + i) % 3);
              px(g, colM, sx + 1, sy + bar, 3, 1);
            } else if (modo === 1) {
              px(g, colM, sx + 1, sy + 1, 2, 2); px(g, "#ffffff", sx + 3, sy, 1, 1);
            } else if (modo === 2) {
              px(g, colM, sx, sy, 4, 1); px(g, colM, sx + 1, sy + 2, 3, 1);
            } else {
              const bx = reduce ? 2 : (Math.floor(tt * 3 + i) % 4);
              px(g, colM, sx + bx, sy + 1, 2, 1);
            }
          }
        }
        if (m.t === "recreativa3") {
          // Pantalla CRT animada de la recreativa de pasillo (quieta con reduce)
          const sx = x + 3, sy = y + 7;
          const fase = reduce ? 2 : (Math.floor(t * 4) % 6);
          const nx = sx + 2 + (fase < 4 ? fase : 6 - fase);
          px(g, "#0e1526", sx, sy, 10, 7);
          px(g, "#47d1ff", sx + 1 + (fase % 2), sy + 1, 2, 1);
          px(g, "#ff5da2", sx + 6 - (fase % 2), sy + 2, 2, 1);
          px(g, "#ffe156", nx, sy + 5, 2, 1);
          px(g, "#ffffff", nx, sy + 4 - (reduce ? 1 : (Math.floor(t * 8) % 3)), 1, 1);
        }
        if (m.t === "mesaPuesto") {
          const ps = m.puesto;
          const rects = MONITOR_RECTS[ps.monitores];
          if (m.duenio === "Carmen") {
            // Maqueta de nave espacial sobre la mesa de Carmen
            px(g, "#4cc5d6", x + 5, y + 13, 2, 2);
            px(g, "#24344d", x + 2, y + 9, 8, 4);
            px(g, "#f5f8fc", x + 3, y + 10, 6, 2);
            px(g, "#e06d42", x + 3, y + 9, 2, 1); px(g, "#e06d42", x + 3, y + 12, 2, 1);
            px(g, "#5cc8e6", x + 7, y + 10, 2, 1);
          }
          if (m.duenio === "Sergio") {
            // Casco espacial con visera dorada sobre la mesa de Sergio
            px(g, "#232a36", x + 39, y + 9, 6, 6);
            px(g, "#f2f5fa", x + 40, y + 10, 4, 4);
            px(g, "#f2a007", x + 41, y + 11, 3, 2);
            px(g, "#ffe45e", x + 41, y + 11, 1, 1);
          }
          if (m.duenio === "Vera") {
            // Tableta de dibujo con pantalla rosa en la mesa de Vera
            px(g, "#2a1f24", x + 2, y + 11, 8, 5);
            px(g, "#f48fb1", x + 3, y + 12, 6, 3);
            px(g, "#ffc1db", x + 4, y + 12, 3, 1);
            px(g, "#e86aa8", x + 5, y + 13, 3, 1);
            px(g, "#eef1f7", x + 10, y + 12, 1, 3);
          }
          if (m.duenio === "Rober") {
            // Tarro de cristal con bichos cazados y etiqueta amarilla de PRUEBA en la mesa de Rober
            const tx = TARRO_POS.x, ty = TARRO_POS.y;
            px(g, "#2a1f24", tx + 1, ty, 4, 1);
            px(g, "#2a1f24", tx, ty + 1, 6, 1);
            px(g, "#b87e48", tx + 1, ty + 1, 4, 1);
            px(g, "#e3b37a", tx + 1, ty + 1, 2, 1);
            px(g, "#2a1f24", tx, ty + 2, 1, 5);
            px(g, "#2a1f24", tx + 5, ty + 2, 1, 5);
            px(g, "#2a1f24", tx + 1, ty + 7, 4, 1);
            px(g, "rgba(190, 232, 248, 0.72)", tx + 1, ty + 2, 4, 5);
            px(g, "rgba(155, 206, 230, 0.65)", tx + 1, ty + 6, 4, 1);
            for (let i = 0; i < Math.min(3, tarroBichos.length); i++) {
              const tb = tarroBichos[i];
              const sl = TARRO_SLOTS[i];
              const ox = reduce ? 0 : Math.round(Math.sin(t * (2.6 + i * 0.7) + tb.fase));
              const oy = reduce ? 0 : Math.round(Math.cos(t * (2.2 + i * 0.6) + tb.fase));
              const bx = tx + 1 + Math.max(0, Math.min(2, sl[0] + ox));
              const by = ty + 2 + Math.max(0, Math.min(3, sl[1] + oy));
              px(g, "#256e20", bx, by, 2, 2);
              px(g, "#7ef05c", bx, by, 1, 1);
              px(g, "#3fa832", bx + 1, by + 1, 1, 1);
            }
            px(g, "rgba(255, 255, 255, 0.72)", tx + 1, ty + 2, 1, 3);
            px(g, "#d93232", tx + 5, ty + 2, 1, 1);
            px(g, "#f2d04e", tx + 6, ty + 2, 3, 4);
            px(g, "#c4333b", tx + 7, ty + 3, 1, 1);
            px(g, "#2a1f24", tx + 7, ty + 5, 1, 1);
          }
          if (m.duenio && !RINCONES_TEMATICOS.has(m.duenio)) {
            // Detalle neutro en mesa de persona nueva sin rincón temático (mini planta + taza de su color)
            const perN = PERSONA_POR_ID[m.duenio];
            px(g, "#c97448", x + 2, y + 13, 3, 2);
            px(g, "#3f8f4a", x + 2, y + 11, 3, 2); px(g, "#6fd88b", x + 3, y + 10, 2, 1);
            px(g, (perN && perN.pal && perN.pal.c) || "#5cc8e6", x + 41, y + 13, 3, 2);
          }
          if (m.duenio) {
            const a = porId[m.duenio];
            const e = estadoDe(m.duenio).estado;
            const sentado = a && !a.ruta.length && a.destino && a.destino.clave === "sitio";
            if (enTecladoGato() && gato.objetivoMesa === m.duenio) {
              // Bit dormido sobre el teclado: la pantalla principal muestra «zzzz»
              const rM = rects[rects.length === 3 ? 1 : 0];
              px(g, "#1d2a42", x + rM.x, y + rM.y, rM.w, rM.h);
              const dz = reduce ? 0 : (Math.floor(t * 2) % 2);
              const maxC = Math.min(12, rM.w);
              for (let r = 0; r < Z_PAT.length; r++) {
                for (let c = 0; c < maxC; c++) {
                  if (Z_PAT[r][c] === "1") px(g, "#9be8ff", x + rM.x + c, y + rM.y + 2 + r + dz - 1, 1, 1);
                }
              }
            } else if (sentado && (e === "trabajando" || e === "revisando")) {
              const colP = PANTALLA_COLOR[m.duenio];
              const pantC = colP.pantC, linC = colP.linC;
              const ttP = reduce ? 0 : t;
              for (let mi = 0; mi < rects.length; mi++) {
                const r = rects[mi];
                // Brillo propio de cada monitor sobre el borde del tablero
                px(g, colP.deskGlow, x + r.x, y + r.y + r.h + 1, r.w, 2);
                px(g, pantC, x + r.x, y + r.y, r.w, r.h);
                if (e === "revisando") {
                  // Revisión de código: líneas tipo diff (verde/rojo/acento)
                  px(g, "#2f8a46", x + r.x + 1, y + r.y + 1, Math.max(3, r.w - 4), 1);
                  px(g, "#d6334a", x + r.x + 1, y + r.y + 3, Math.max(2, r.w - 5), 1);
                  px(g, linC, x + r.x + 1, y + r.y + 5, Math.max(3, r.w - 3), 1);
                } else if (mi === 1 && rects.length === 3) {
                  // Monitor central con barras de actividad animadas
                  for (let k = 0; k < 4; k++) {
                    const bh = 2 + ((Math.floor(ttP * 3.5 + a.fase + k * 2) + k) % 5);
                    px(g, k & 1 ? "#ffffff" : linC, x + r.x + 1 + k * 2, y + r.y + r.h - 1 - bh, 1, bh);
                  }
                } else {
                  for (let k = 0; k < 3; k++) {
                    const lw = Math.min(r.w - 2, 3 + ((Math.floor(ttP * 4 + mi * 2) + k * 3) % Math.max(2, r.w - 4)));
                    px(g, linC, x + r.x + 1, y + r.y + 1 + k * 2, lw, 1);
                  }
                }
                if (e === "trabajando" && (reduce || Math.floor((ttP + a.fase + mi) / 3) % 2 === 0)) {
                  px(g, noche ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.32)", x + r.x, y + r.y, r.w, 1);
                  px(g, "#ffffff", x + r.x + r.w - 2, y + r.y, 1, 1);
                }
              }
            } else if (sentado && e === "esperando") {
              // Salvapantallas tenue ámbar al esperar cuota
              for (let mi = 0; mi < rects.length; mi++) {
                const r = rects[mi];
                px(g, "#263245", x + r.x, y + r.y, r.w, r.h);
                const bx = reduce ? 2 : (Math.floor(t * 2 + mi * 2) % Math.max(2, r.w - 4));
                px(g, "#f2c230", x + r.x + 1 + bx, y + r.y + 3, 3, 2);
              }
            }
          } else {
            // Puestos libres de reserva: detalles neutros (mini planta, taza de color, un dado de rol y una figurita)
            const idxL = (parseInt(ps.id.slice(1), 10) || 0) % LIBRE_DETALLES.length;
            const det = LIBRE_DETALLES[idxL];
            // Mini planta en maceta a la izquierda
            px(g, "#c97448", x + 2, y + 13, 3, 2);
            px(g, "#3f8f4a", x + 2, y + 11, 3, 2); px(g, "#6fd88b", x + 3, y + 10, 2, 1);
            // Dado de rol junto a la libreta
            px(g, "#2a1f24", x + 9, y + 12, 3, 3); px(g, det.dado, x + 10, y + 13, 2, 2); px(g, "#ffffff", x + 10, y + 13, 1, 1);
            // Figurita original en el centro-derecha
            px(g, "#2a1f24", x + 36, y + 11, 3, 4); px(g, det.fig, x + 36, y + 12, 3, 3); px(g, det.fig2, x + 37, y + 11, 1, 1);
            // Taza coloreada en la esquina derecha
            px(g, det.taza, x + 41, y + 13, 3, 2);
            // Si hay alguien sentado en este puesto libre, enciende sus monitores en marcha
            let ocLibre = null;
            for (let ai = 0; ai < actores.length; ai++) {
              const act = actores[ai];
              if (!act.ruta.length && act.destino && act.destino.tipoAsiento === "puestoLibre" && act.destino.puestoId === ps.id) {
                ocLibre = act;
                break;
              }
            }
            if (ocLibre) {
              const colP = PANTALLA_COLOR[ocLibre.p.id];
              const pantC = colP.pantC, linC = colP.linC;
              const ttP = reduce ? 0 : t;
              for (let mi = 0; mi < rects.length; mi++) {
                const r = rects[mi];
                px(g, colP.deskGlow, x + r.x, y + r.y + r.h + 1, r.w, 2);
                px(g, pantC, x + r.x, y + r.y, r.w, r.h);
                if (mi === 1 && rects.length === 3) {
                  for (let k = 0; k < 4; k++) {
                    const bh = 2 + ((Math.floor(ttP * 3.5 + ocLibre.fase + k * 2) + k) % 5);
                    px(g, k & 1 ? "#ffffff" : linC, x + r.x + 1 + k * 2, y + r.y + r.h - 1 - bh, 1, bh);
                  }
                } else {
                  for (let k = 0; k < 3; k++) {
                    const lw = Math.min(r.w - 2, 3 + ((Math.floor(ttP * 4 + mi * 2) + k * 3) % Math.max(2, r.w - 4)));
                    px(g, linC, x + r.x + 1, y + r.y + 1 + k * 2, lw, 1);
                  }
                }
                if (reduce || Math.floor((ttP + ocLibre.fase + mi) / 3) % 2 === 0) {
                  px(g, noche ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.32)", x + r.x, y + r.y, r.w, 1);
                  px(g, "#ffffff", x + r.x + r.w - 2, y + r.y, 1, 1);
                }
              }
            }
          }
        }
        if (m.t === "cocina") {
          px(g, noche ? "#ff9b52" : "#e05a4a", x + 12, y + 2, 1, 1);
          g.save();
          g.fillStyle = "#ffffff";
          for (let k = 0; k < 2; k++) {
            const fase = reduce ? (k === 0 ? 0.25 : 0.65) : ((t * 0.5 + k * 0.5) % 1);
            const fy = Math.round(fase * 7);
            const fx = x + 8 + k * 2 + (reduce ? 0 : Math.round(Math.sin(t * 3 + k * 3.1)));
            g.globalAlpha = (1 - fase) * 0.65;
            g.fillRect(fx, y - 1 - fy, 1, 1);
          }
          g.restore();
          if (pizzaEnCocina) g.drawImage(SPR_PIZZA_CAJA, x + 15, y + 5);
          if (hayCumple) {
            g.drawImage(SPR_TARTA, x + 33, y + 1);
            const fl = reduce ? 0 : (Math.floor(t * 7) % 2);
            for (const cx of [36, 39, 42]) {
              px(g, fl ? "#ff8a3d" : "#ffe047", x + cx, y + 1, 1, 1);
              px(g, fl ? "#fff6c4" : "#ff8a3d", x + cx, y + 2, 1, 1);
            }
          }
        }
        if (m.t === "pizarra" && props.length) {
          for (let i = 0; i < Math.min(4, props.length); i++) {
            const n = PIZARRA_NOTAS[i];
            px(g, n.c, x + n.dx, y + n.dy, 4, 3);
            px(g, n.s, x + n.dx, y + n.dy + 2, 4, 1);
            px(g, "#2a1f24", x + n.dx + 1, y + n.dy + 1, 2, 1);
          }
        }
        if (m.t === "vending") {
          const ledOn = reduce ? true : (Math.floor(t * 1.6) % 3 !== 0);
          px(g, vendingAnim.activa && vendingAnim.t < 0.4 ? "#fff6b3" : (ledOn ? "#3ee07a" : "#1d5a33"), x + 12, y + 4, 1, 1);
          if (vendingAnim.activa && !reduce) {
            if (vendingAnim.t < 0.36) {
              px(g, "rgba(255,250,205,0.45)", x + 3, y + 3, 8, 14);
            }
            if (vendingAnim.t >= 0.28) {
              const pasoCaida = vendingAnim.t < 0.56 ? 0 : vendingAnim.t < 0.84 ? 1 : 2;
              const iy = y + 19 + pasoCaida;
              px(g, "#2a1f24", x + 5, iy, 5, 2);
              px(g, vendingAnim.color, x + 6, iy, 3, 2);
              if (pasoCaida === 2) px(g, "#ffffff", x + 6, iy, 1, 1);
            }
          }
        }
      } });
    }
    // Muebles de la sala de descanso (con dos capas en sillones y sofá para que los reposabrazos queden delante)
    sillonOcupado[0] = false; sillonOcupado[1] = false; sillonOcupado[2] = false;
    for (let i = 0; i < actores.length; i++) {
      const act = actores[i];
      if (!act.ruta.length && act.destino && act.destino.tipoAsiento === "masaje" && act.sillonIdx !== null) {
        sillonOcupado[act.sillonIdx] = true;
      }
    }
    for (let i = 0; i < DESCANSO_MUEBLES.length; i++) {
      const m = DESCANSO_MUEBLES[i];
      if (m.t === "sillonMasaje") {
        const sIdx = m.sillonIdx;
        const ocupado = sillonOcupado[sIdx];
        const vib = (!reduce && ocupado && (Math.floor(t * 5 + sIdx * 3) % 2)) ? 1 : 0;
        const x = m.x * TS - 1, base = (m.y + 1) * TS, y = base - SPR.sillonMasajeFondo.height;
        cosas.push({ base: m.y * TS + 10, f: () => {
          g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x + 1, base - 1, 16, 2);
          g.drawImage(SPR.sillonMasajeFondo, x + vib, y);
        } });
        cosas.push({ base: base + 1, f: () => {
          g.drawImage(SPR.sillonMasajeFrente, x + vib, y);
          const led = reduce || ocupado ? true : (Math.floor(t * 1.4 + m.x) % 4 !== 0);
          px(g, led ? "#52ff91" : "#1f7a3f", x + 15 + vib, y + 18, 1, 1);
          if (ocupado && !reduce) {
            const parpV = Math.floor(t * 5 + sIdx) % 2;
            const vxL = x - 2 - parpV;
            const vxR = x + 19 + parpV;
            px(g, "#fff6c4", vxL, y + 8, 1, 3);
            px(g, "#cfd5df", vxL - 1, y + 13, 1, 3);
            px(g, "#fff6c4", vxR, y + 8, 1, 3);
            px(g, "#cfd5df", vxR + 1, y + 13, 1, 3);
          }
        } });
        continue;
      }
      if (m.t === "sofa") {
        const x = m.x * TS, base = (m.y + 1) * TS, y = base - SPR.sofaFondo.height;
        cosas.push({ base: m.y * TS + 10, f: () => {
          g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x, base - 1, 48, 2);
          g.drawImage(SPR.sofaFondo, x, y);
        } });
        cosas.push({ base: base + 1, f: () => {
          g.drawImage(SPR.sofaFrente, x, y);
        } });
        continue;
      }
      if (m.t === "sofa2") {
        const x = m.x * TS, base = (m.y + 1) * TS, y = base - SPR.sofa2Fondo.height;
        cosas.push({ base: m.y * TS + 10, f: () => {
          g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x, base - 1, 32, 2);
          g.drawImage(SPR.sofa2Fondo, x, y);
        } });
        cosas.push({ base: base + 1, f: () => {
          g.drawImage(SPR.sofa2Frente, x, y);
        } });
        continue;
      }
      const s = SPR[m.t]; if (!s) continue;
      const base = (m.y + 1) * TS;
      cosas.push({ base, f: () => {
        const x = m.x * TS - (m.t === "mesita" ? 1 : 0), y = base - s.height;
        const shL = Math.max(SALA_DESCANSO.x * TS, x - 1);
        const shR = Math.min((SALA_DESCANSO.x + SALA_DESCANSO.w) * TS, x + s.width + 1);
        g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(shL, base - 1, shR - shL, 2);
        if (m.t === "planta") {
          const sw = reduce ? 0 : (Math.floor(t * 0.5 + m.x * 0.7 + m.y * 0.3) % 2);
          g.drawImage(s, 0, 12, 16, 8, x, y + 12, 16, 8);
          g.drawImage(s, 0, 0, 16, 12, x + sw, y, 16, 12);
        } else if (m.t === "plantaAlta") {
          const sw = reduce ? 0 : (Math.floor(t * 0.45 + m.x * 0.6 + m.y * 0.4) % 2);
          g.drawImage(s, 0, 14, 16, 12, x, y + 14, 16, 12);
          g.drawImage(s, 0, 0, 16, 14, x + sw, y, 16, 14);
        } else {
          g.drawImage(s, x, y);
        }
        if (m.t === "vendingBebidas" || m.t === "vendingSnacks") {
          const esBeb = m.t === "vendingBebidas";
          const va = esBeb ? VENDING_ANIMS.bebidas : VENDING_ANIMS.snacks;
          const ledOn = reduce ? true : (Math.floor(t * 1.6 + (esBeb ? 0 : 1.5)) % 3 !== 0);
          px(g, va.activa && va.t < 0.4 ? "#ffffff" : (ledOn ? (esBeb ? "#7ee0ff" : "#ffe066") : (esBeb ? "#1c4a6b" : "#78531a")), x + 12, y + 4, 1, 2);
          if (va.activa && !reduce) {
            if (va.t < 0.36) {
              px(g, esBeb ? "rgba(140,225,255,0.42)" : "rgba(255,225,140,0.42)", x + 3, y + 3, 8, 16);
            }
            if (va.t >= 0.28) {
              const paso = va.t < 0.56 ? 0 : va.t < 0.84 ? 1 : 2;
              const iy = y + 21 + paso;
              px(g, "#2a1f24", x + 5, iy, 5, 2);
              px(g, va.color, x + 6, iy, 3, 2);
              if (paso === 2) px(g, "#ffffff", x + 6, iy, 1, 1);
            }
          }
        } else if (m.t === "recreativa") {
          // Mini juego animado en la pantalla de la recreativa (quieto con reduce)
          const sx = x + 3, sy = y + 7;
          const fase = reduce ? 2 : (Math.floor(t * 4) % 6);
          const naveX = sx + 2 + (fase < 4 ? fase : 6 - fase);
          px(g, "#162038", sx, sy, 10, 7);
          px(g, "#ff5da2", sx + 1 + (fase % 2), sy + 1, 2, 1);
          px(g, "#ffe156", sx + 5 + (fase % 2), sy + 1, 2, 1);
          px(g, "#47d1ff", sx + 3 - (fase % 2), sy + 3, 2, 1);
          px(g, "#8aff6b", naveX, sy + 5, 2, 1);
          px(g, "#ffffff", naveX, sy + 4 - (reduce ? 1 : (Math.floor(t * 8) % 3)), 1, 1);
        } else if (m.t === "recreativa2") {
          // Mini juego de bloques que caen en la segunda recreativa (distinta a la primera; quieto con reduce)
          const sx = x + 3, sy = y + 7;
          const caida = reduce ? 2 : (Math.floor(t * 3.5) % 4);
          px(g, "#10211c", sx, sy, 10, 7);
          px(g, "#ff7a3d", sx + 1, sy + 5, 3, 2);
          px(g, "#47d1ff", sx + 4, sy + 6, 3, 1);
          px(g, "#ffe156", sx + 7, sy + 5, 2, 2);
          px(g, "#5ce67a", sx + 4, sy + 1 + caida, 2, 2);
          px(g, "#ff5da2", sx + 1, sy + 3, 2, 1);
        } else if (m.t === "lamparaPie" && noche) {
          px(g, "#fff8cf", x + 4, y + 3, 8, 6);
          px(g, "#ffffff", x + 5, y + 4, 4, 4);
        }
      } });
    }
    // Planta de la semana
    const sem = datosSemana();
    if (sem) {
      const pBase = (PLANTA_SEM_POS.y + 1) * TS;
      const sprP = sem.mustia ? (sem.etapa === "pequena" ? SPR_PLANTA_SEM.mustiaP : SPR_PLANTA_SEM.mustiaG) : SPR_PLANTA_SEM[sem.etapa];
      cosas.push({ base: pBase, f: () => {
        const px0 = PLANTA_SEM_POS.x * TS, py0 = pBase - sprP.height;
        g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(Math.max(16, px0 - 1), pBase - 1, 19, 2);
        const swP = (reduce || sem.mustia) ? 0 : (Math.floor(t * 0.5 + 1.1) % 2);
        g.drawImage(sprP, 0, 16, 18, 10, px0, py0 + 16, 18, 10);
        g.drawImage(sprP, 0, 0, 18, 16, px0 + swP, py0, 18, 16);
      } });
    }
    // Bichos del bug (10x8, 2 fotogramas)
    for (const b of bichos) {
      cosas.push({ base: b.y, f: () => {
        const fr = reduce ? 0 : (Math.floor(b.paso) % 2);
        const bx = Math.round(b.x) - 5, by = Math.round(b.y) - 8;
        g.fillStyle = "rgba(0,0,0,0.20)"; g.fillRect(bx + 1, Math.round(b.y) - 1, 8, 2);
        g.drawImage(SPR_BICHO[fr], bx, by);
      } });
    }
    // Robot de limpieza redondo (con pitido visual al tocarlo)
    cosas.push({ base: robot.y, f: () => {
      const fr = (reduce || !robot.ruta.length) ? 0 : (Math.floor(robot.paso) % 2);
      const oy = (!reduce && robot.salto > 0) ? -Math.round(Math.sin((robot.salto / 0.24) * Math.PI) * 2) : 0;
      const rx = Math.round(robot.x) - 6, ry = Math.round(robot.y) - 9 + oy;
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(rx + 2, Math.round(robot.y) - 1, 8, 2);
      g.drawImage(SPR_ROBOT[fr], rx, ry);
      if (robot.pitido > 0) {
        px(g, "#ffe156", rx + 5, ry + 3, 2, 2);
        // Ondas visuales del pitido
        const p = reduce ? 0.5 : ((1.8 - robot.pitido) * 2.5) % 1;
        const rad = 5 + Math.round(p * 6);
        px(g, "#5ce6ff", Math.round(robot.x) - rad, ry + 2, 1, 3);
        px(g, "#5ce6ff", Math.round(robot.x) + rad, ry + 2, 1, 3);
        // Mini bocadillo ¡BIP!
        const bw = 21, bh = 11;
        const bx = Math.max(4, Math.min(W - bw - 4, Math.round(robot.x - bw / 2)));
        const by = Math.max(16, ry - 14);
        px(g, "#2a1f24", bx, by, bw, bh);
        px(g, "#ffffff", bx + 1, by + 1, bw - 2, bh - 2);
        px(g, "#2a1f24", Math.round(robot.x), by + bh, 1, 2);
        dibTexto3x5(g, "¡BIP!", bx + 3, by + 3, "#1f6f8a");
      }
      if (seleccion === "Robot") {
        const ay = ry - (robot.pitido > 0 ? 17 : 3) - (reduce ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 2));
        const ax = Math.round(robot.x);
        px(g, "#2a1f24", ax - 4, ay - 4, 9, 1); px(g, "#2a1f24", ax - 3, ay - 3, 7, 1); px(g, "#2a1f24", ax - 2, ay - 2, 5, 1); px(g, "#2a1f24", ax - 1, ay - 1, 3, 1);
        px(g, "#ffffff", ax - 3, ay - 4, 7, 1); px(g, "#ffffff", ax - 2, ay - 3, 5, 1); px(g, "#ffffff", ax - 1, ay - 2, 3, 1);
      }
    } });
    // Visitas (cartero y repartidor de pizza)
    for (const v of visitas) {
      cosas.push({ base: v.y, f: () => {
        const fr = v.ruta.length ? [0, 1, 0, 2][Math.floor(v.paso) % 4] : 0;
        const vx = Math.round(v.x) - 8, vy = Math.round(v.y) - 16;
        g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(vx + 3, Math.round(v.y), 10, 2);
        g.drawImage(v.spr[v.dir][fr], vx, vy);
        if (v.llevaCaja) {
          const cx = v.dir === "left" ? vx - 2 : v.dir === "right" ? vx + 8 : vx + 3;
          const cy = vy + 8;
          g.drawImage(SPR_PIZZA_CAJA, cx, cy);
        }
        if (v.tipo === "cartero" && v.fase !== "vuelta") emote(v.x, Math.round(v.y) - 17, "sobre", t);
      } });
    }
    // Objetos tirados por Bit (2x3 px, lápiz o vaso)
    for (const o of objetosCaidos) {
      cosas.push({ base: o.sueloY, f: () => {
        const ox = Math.round(o.x), oy = Math.round(o.y) - 3;
        g.fillStyle = "rgba(0,0,0,0.20)"; g.fillRect(ox, Math.round(o.sueloY) - 1, 2, 1);
        if (o.tipo === "lapiz") {
          px(g, "#f29ca8", ox, oy, 2, 1);
          px(g, "#f2c230", ox, oy + 1, 2, 1);
          px(g, "#2a1f24", ox, oy + 2, 2, 1);
        } else {
          px(g, "#5b86c4", ox, oy, 2, 1);
          px(g, "#eef4fa", ox, oy + 1, 2, 1);
          px(g, "#8f9eb3", ox, oy + 2, 2, 1);
        }
      } });
    }
    // Caja de mudanza junto a la mesa de Vera al llegar
    if (veraMudanza.activa && veraMudanza.fase === "corazon" && porId.Vera && porId.Vera.p.mesa) {
      const [vmx, vmy] = porId.Vera.p.mesa;
      cosas.push({ base: (vmy + 1) * TS + 14, f: () => {
        g.fillStyle = "rgba(0,0,0,0.20)"; g.fillRect((vmx + 2) * TS + 5, (vmy + 1) * TS + 13, 8, 2);
        g.drawImage(SPR_CAJA_MUDANZA, (vmx + 2) * TS + 4, (vmy + 1) * TS + 6);
      } });
    }
    const enFiesta = fiesta.activa && !reduce;
    const enCumple = cumpleFiesta.activa && !reduce;
    const enDisco = disco.activa && !reduce;
    for (const a of actores) {
      if (estaOcultoEnBano(a)) continue;
      cosas.push({ base: a.y, f: () => {
        const info = estadoDe(a.p.id);
        const e = info.estado;
        const quieto = !a.ruta.length;
        const sentado = Boolean(quieto && a.destino && a.destino.sentarse);
        const enSuMesa = Boolean(sentado && a.destino.clave === "sitio");
        const enPuestoLibre = Boolean(sentado && a.destino.tipoAsiento === "puestoLibre");
        const enSillaPuesto = enSuMesa || enPuestoLibre;
        const enMesaComedor = Boolean(sentado && a.destino.tipoAsiento === "mesa");
        const enMasaje = Boolean(sentado && a.destino.tipoAsiento === "masaje");
        const enSofa = Boolean(sentado && a.destino.tipoAsiento === "sofa");
        const bailaDisco = enDisco && a.metaDisco && e !== "trabajando" && quieto;
        let dirDib = enFiesta && quieto ? "down" : a.dir;
        if (bailaDisco) dirDib = ["left", "down", "right", "down"][Math.floor(t * 2.2 + a.fase) % 4];
        let fr = 0;
        if (!quieto) fr = [0, 1, 0, 2][Math.floor(a.paso) % 4];
        const estirando = !reduce && quieto && !sentado && a.estira > 0 && a.subidaNivel <= 0 && a.salto <= 0 && !bailaDisco && !enFiesta && !(enCumple && a.metaCumple);
        const tecleando = !reduce && ((enSuMesa && e === "trabajando") || enPuestoLibre) && a.subidaNivel <= 0 && !enFiesta && !(enCumple && a.metaCumple);
        let ox = 0, oy = 0;
        if (enMasaje) {
          ox = (!reduce && a.sillonIdx !== null && sillonOcupado[a.sillonIdx] && (Math.floor(t * 5 + a.sillonIdx * 3) % 2)) ? 1 : 0;
          oy = -2;
        } else if (enSofa) {
          oy = -2;
        }
        if (a.subidaNivel > 0 && !reduce) {
          oy += -Math.round(Math.abs(Math.sin(t * 11 + a.fase)) * 4);
        } else if (bailaDisco) {
          oy = -Math.round(Math.abs(Math.sin(t * 8 + a.fase)) * 3);
        } else if ((enFiesta || (enCumple && a.metaCumple)) && quieto && !enMasaje) {
          oy += -Math.round(Math.abs(Math.sin(t * 9 + a.fase)) * 3);
        } else if (!sentado && !reduce) {
          if (a.salto > 0) oy = -Math.round(Math.sin((a.salto / 0.28) * Math.PI) * 2);
          else if (estirando) oy = -1;
          else if (quieto && Math.floor(t + a.fase) % 2) oy = -1;
        }
        const tecDy = tecleando ? -(Math.floor(t / 0.15 + a.fase) % 2) : 0;
        const x = Math.round(a.x) - 8 + ox, baseY = Math.round(a.y) - 16, y = baseY + oy;
        // sombra (sin sombra en el suelo dentro del sillón o sofá)
        if (!enMasaje && !enSofa) {
          g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x + 3, Math.round(a.y), 10, 2);
        }
        if (enSillaPuesto && dirDib === "down") { px(g, "#343d4f", x + 3, baseY + 11, 10, 6); px(g, "#7ec4e8", x + 4, baseY + 11, 8, 1); }
        // Quien está libre cerca de la radio mueve la cabeza al ritmo
        const mueveCabeza = sonando && !reduce && !disco.activa && esVidaLibre(e) && quieto && !sentado && !estirando && Math.hypot(a.x - RADIO_POS.x, a.y - RADIO_POS.y) < 76;
        const sprA = a.spr[dirDib][fr];
        if (estirando) {
          g.drawImage(sprA, 0, 13, 16, 3, x, baseY + 13, 16, 3);
          g.drawImage(sprA, 0, 0, 16, 14, x, y, 16, 14);
          if (dirDib === "down" || dirDib === "up") {
            px(g, a.p.pal.s, x + 1, y + 8, 1, 1); px(g, a.p.pal.c, x + 1, y + 9, 1, 1);
            px(g, a.p.pal.s, x + 14, y + 8, 1, 1); px(g, a.p.pal.c, x + 14, y + 9, 1, 1);
          }
        } else if (mueveCabeza) {
          const cabDy = Math.floor(t * 4.6 + a.fase) % 2;
          g.drawImage(sprA, 0, 10, 16, 6, x, y + 10, 16, 6);
          g.drawImage(sprA, 0, 0, 16, 10, x, y + cabDy, 16, 10);
        } else {
          g.drawImage(sprA, x, y + tecDy);
        }
        if (enSillaPuesto && dirDib !== "down") { px(g, "#343d4f", x + 3, baseY + 11, 10, 6); px(g, "#7ec4e8", x + 4, baseY + 11, 8, 1); }
        // Cara de gusto en el sillón de masaje: ojos cerrados y sonrisa sobre el sprite mirando abajo
        if (enMasaje && dirDib === "down" && !enFiesta) {
          px(g, a.p.pal.s, x + 4, y + 6, 1, 1);
          px(g, a.p.pal.s, x + 11, y + 6, 1, 1);
          px(g, "#2a1f24", x + 4, y + 7, 2, 1);
          px(g, "#2a1f24", x + 10, y + 7, 2, 1);
          px(g, "#2a1f24", x + 7, y + 8, 2, 1);
          px(g, "#d97c8a", x + 6, y + 8, 1, 1);
          px(g, "#d97c8a", x + 9, y + 8, 1, 1);
        }
        // Plato con comida que se va vaciando y gesto de comer en la mesa del comedor
        if (enMesaComedor && a.comida) {
          const miraDer = a.destino.mira === "right";
          const pxP = (miraDer ? a.destino.tx + 1 : a.destino.tx - 1) * TS + (miraDer ? 2 : 10);
          const pyP = a.destino.ty * TS + 6;
          const prog = a.comida.duracion > 0 ? Math.max(0, Math.min(1, 1 - a.espera / a.comida.duracion)) : 0;
          if (a.comida.esCompra && a.comida.tipoCompra === "lata") {
            px(g, "#2a1f24", pxP + 1, pyP - 1, 3, 4);
            px(g, "#38bdf8", pxP + 2, pyP, 1, 2);
            px(g, "#ffffff", pxP + 2, pyP, 1, 1);
          } else if (a.comida.esCompra && a.comida.tipoCompra === "cafe") {
            px(g, "#2a1f24", pxP + 1, pyP, 3, 3);
            px(g, "#ffffff", pxP + 1, pyP, 2, 2);
            px(g, "#6b3e22", pxP + 1, pyP, 2, 1);
          } else if (a.comida.esCompra && a.comida.tipoCompra === "galleta") {
            if (prog < 0.45) {
              px(g, "#d99b52", pxP + 1, pyP + 1, 3, 2);
              px(g, "#4a2a18", pxP + 2, pyP + 1, 1, 1);
            } else if (prog < 0.82) {
              px(g, "#d99b52", pxP + 1, pyP + 1, 2, 2);
            } else if (prog < 0.95) {
              px(g, "#c98a52", pxP + 2, pyP + 2, 1, 1);
            }
          } else {
            if (prog < 0.25) {
              px(g, "#b85428", pxP + 1, pyP + 1, 3, 2);
              px(g, "#e08a3c", pxP + 1, pyP + 1, 2, 1);
              px(g, "#58b04c", pxP + 3, pyP + 1, 1, 1);
              px(g, "#f2c230", pxP + 2, pyP + 2, 1, 1);
            } else if (prog < 0.55) {
              px(g, "#b85428", pxP + 1, pyP + 1, 2, 2);
              px(g, "#e08a3c", pxP + 1, pyP + 1, 1, 1);
              px(g, "#58b04c", pxP + 3, pyP + 2, 1, 1);
            } else if (prog < 0.82) {
              px(g, "#b85428", pxP + 1, pyP + 1, 2, 1);
              px(g, "#e08a3c", pxP + 2, pyP + 2, 1, 1);
            } else if (prog < 0.94) {
              px(g, "#c98a52", pxP + 2, pyP + 2, 1, 1);
            }
          }
          if (!reduce && !enFiesta && (dirDib === "right" || dirDib === "left")) {
            const ciclo = (t + a.fase) % 1.05;
            if (ciclo < 0.36) {
              const arriba = ciclo >= 0.16;
              if (dirDib === "right") {
                px(g, a.p.pal.s, x + 12, y + (arriba ? 8 : 9), 1, 1);
                px(g, "#cfd5df", x + 13, y + (arriba ? 7 : 8), 1, 1);
                if (!arriba) px(g, "#e08a3c", x + 14, y + 8, 1, 1);
              } else {
                px(g, a.p.pal.s, x + 3, y + (arriba ? 8 : 9), 1, 1);
                px(g, "#cfd5df", x + 2, y + (arriba ? 7 : 8), 1, 1);
                if (!arriba) px(g, "#e08a3c", x + 1, y + 8, 1, 1);
              }
            }
          }
        }
        // Plato o taza en la mano al caminar desde la barra a la mesa del comedor
        if (!reduce && !quieto && a.actividad === "comer" && a.comida && a.comida.fase === "mesa" && !a.comida.esCompra) {
          const cx = dirDib === "left" ? x + 1 : dirDib === "right" ? x + 11 : x + 6;
          const cy = y + 10;
          px(g, "#dfe5ec", cx, cy + 1, 4, 1);
          px(g, "#b85428", cx + 1, cy, 2, 1);
        }
        // Refresco, café o galleta en la mano (andando, de pie o en el sofá)
        if (!reduce && a.conCompra && !enMesaComedor) {
          const hx = dirDib === "left" ? x + 3 : dirDib === "right" ? x + 11 : x + 11;
          const hy = y + 10;
          if (a.conCompra.tipo === "lata") {
            px(g, "#2a1f24", hx, hy, 2, 3);
            px(g, "#38bdf8", hx, hy + 1, 2, 1);
          } else if (a.conCompra.tipo === "cafe") {
            px(g, "#2a1f24", hx, hy + 2, 2, 1);
            px(g, "#ffffff", hx, hy, 2, 2);
            px(g, "#6b3e22", hx, hy, 2, 1);
          } else {
            px(g, "#d99b52", hx, hy + 1, 2, 2);
            px(g, "#4a2a18", hx, hy + 1, 1, 1);
          }
        }
        // Caja de mudanza en las manos de Vera al entrar por primera vez
        if (a.p.id === "Vera" && veraMudanza.activa && veraMudanza.fase === "caminando") {
          const cx = dirDib === "left" ? x - 2 : dirDib === "right" ? x + 8 : x + 3;
          g.drawImage(SPR_CAJA_MUDANZA, cx, y + 6);
        }
        // Linterna en la mano de Rober durante la ronda nocturna
        if (a.p.id === "Rober" && roberRonda.activa && noche) {
          const lx = dirDib === "left" ? x + 1 : dirDib === "right" ? x + 12 : x + 11;
          const ly = y + 10;
          px(g, "#2a1f24", lx, ly, 3, 2);
          px(g, "#ffe45e", dirDib === "left" ? lx : lx + 2, ly, 1, 2);
        }
        // destellos de subida de nivel
        if (a.subidaNivel > 0 && !reduce) {
          const cols = ["#fff6c4", "#f2c230", "#ffffff", "#ffe259"];
          for (let k = 0; k < 6; k++) {
            const ang = t * 4 + k * (Math.PI / 3);
            const rad = 7 + Math.sin(t * 8 + k) * 2;
            const sx = Math.round(a.x + Math.cos(ang) * rad);
            const sy = Math.round(a.y - 9 + Math.sin(ang) * 5 - ((t * 12 + k * 3) % 6));
            px(g, cols[(k + Math.floor(t * 10)) % cols.length], sx, sy, 1, 1);
          }
        }
        // taza de café en la mano y vapor oscilando (en la cafetera o con taza)
        const enCafetera = quieto && (a.actividad === "cafe" || a.actividad === "cafeTrabajo");
        if (!reduce && (a.conTaza > 0 || enCafetera)) {
          const sv = Math.floor(t * 3 + a.fase) % 2;
          if (!sentado) {
            const tx = dirDib === "left" ? x + 3 : dirDib === "right" ? x + 11 : x + 12;
            const ty = y + 11;
            px(g, "#2a1f24", tx, ty + 2, 2, 1);
            px(g, "#ffffff", tx, ty, 2, 2);
            g.fillStyle = "rgba(255,255,255,0.5)";
            g.fillRect(tx + sv, ty - 2, 1, 1);
            g.fillRect(tx + 1 - sv, ty - 3, 1, 1);
          } else if (enSuMesa && a.conTaza > 0 && a.p.mesa) {
            const tx = (a.p.mesa[0] + 2) * TS + 10;
            const ty = a.p.mesa[1] * TS + 2;
            g.fillStyle = "rgba(255,255,255,0.5)";
            g.fillRect(tx + sv, ty, 1, 1);
            g.fillRect(tx + 1 - sv, ty - 1, 1, 1);
          }
        }
        // emoción
        const cabeza = Math.round(a.y) - 17 + Math.min(0, oy);
        let tipo = null;
        if (a.p.id === "Vera" && veraMudanza.activa && veraMudanza.fase === "corazon") tipo = "corazon";
        else if (a.p.id === "Rober" && roberReaccion.t > 0 && roberReaccion.tipo) tipo = roberReaccion.tipo;
        else if (a.subidaNivel > 0 && !reduce) tipo = "estrella";
        else if (bailaDisco && Math.floor(t * 1.4 + a.fase) % 2 === 0) tipo = "nota";
        else if (enFiesta && fiesta.protagonista === a.p.id) tipo = "estrella";
        else if (enCumple && a.metaCumple && quieto) tipo = Math.floor(t * 1.4 + a.fase) % 2 ? "corazon" : "estrella";
        else if (a.conPizza > 0 && !reduce) tipo = "pizza";
        else if (tieneNuevo(a.p.id)) tipo = "!";
        else if (reduce && (info.visible === "esperando" || info.visible === "pausa")) tipo = quieto ? "zz" : null;
        else if (!reduce && quieto && (a.actividad === "cafe" || a.actividad === "cafeTrabajo")) tipo = "cafe";
        else if (!reduce && quieto && a.actividad === "picar" && a.snack && a.snack.listo <= 0 && (!a.picarPar || a.picarPar.activa)) tipo = a.snack.tipo;
        else if (!reduce && quieto && (a.actividad === "bebidas" || a.actividad === "snacks") && a.snack && a.snack.listo <= 0) tipo = a.snack.tipo;
        else if (!reduce && quieto && a.actividad === "comer") {
          if (a.comida && a.comida.fase === "barra") tipo = "cafe";
          else if (enMesaComedor) {
            const slotC = Math.floor((t + a.fase) / 2.6) % 5;
            if (a.comida && a.comida.esCompra) tipo = slotC === 1 ? a.comida.tipoCompra : (slotC === 3 ? "corazon" : null);
            else tipo = slotC === 1 ? "cafe" : (slotC === 3 ? "corazon" : null);
          }
        } else if (!reduce && enMasaje) {
          const slotM = Math.floor((t + a.fase) / 2.6) % 5;
          tipo = slotM === 1 ? "corazon" : (slotM === 3 ? "nota" : null);
        } else if (!reduce && enSofa) {
          const slotS = Math.floor((t + a.fase) / 2.8) % 5;
          if (a.conCompra) tipo = slotS === 1 ? a.conCompra.tipo : (slotS === 3 ? "nota" : null);
          else tipo = slotS === 1 ? "zz" : (slotS === 3 ? "nota" : null);
        } else if (!reduce && quieto && a.actividad === "recreativa") {
          const slotR = Math.floor((t + a.fase) / 2.4) % 5;
          tipo = slotR === 1 ? "estrella" : (slotR === 3 ? "nota" : null);
        } else if (!reduce && enPuestoLibre) {
          const slotP = Math.floor((t + a.fase) / 3.0) % 5;
          tipo = slotP === 1 ? "..." : null;
        } else if (!reduce && quieto && a.charla && a.charla.activa) {
          const ch = a.charla;
          const turno = Math.floor(ch.tiempo / 1.8);
          const leToca = turno % 2 === 0 ? a === ch.a : a === ch.b;
          if (leToca) tipo = ["...", ch.iconos[0], ch.iconos[1]][turno % 3];
        } else if (e === "trabajando" && quieto && (reduce || a.actividad === "sitio") && Math.floor((t + a.fase) / 3) % 2 === 0) tipo = "...";
        else if (e === "revisando" && quieto) tipo = "?";
        if (tipo) emote(a.x + ox, cabeza - (tipo === "!" && !reduce ? Math.abs(Math.sin(t * 4)) * 2 : 0), tipo, t + a.fase);
        if (seleccion === a.p.id) {
          const ay = cabeza - (tipo ? 15 : 3) - (reduce ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 2));
          const ax = Math.round(a.x) + ox;
          px(g, "#2a1f24", ax - 4, ay - 4, 9, 1); px(g, "#2a1f24", ax - 3, ay - 3, 7, 1); px(g, "#2a1f24", ax - 2, ay - 2, 5, 1); px(g, "#2a1f24", ax - 1, ay - 1, 3, 1);
          px(g, "#ffffff", ax - 3, ay - 4, 7, 1); px(g, "#ffffff", ax - 2, ay - 3, 5, 1); px(g, "#ffffff", ax - 1, ay - 2, 3, 1);
        }
      } });
    }
    // Bit, el gato
    const baseGato = enPufGato() ? (PUF_POS.ty + 1) * TS + 0.5
      : ((enMesaGato() || enTecladoGato()) && porId[gato.objetivoMesa] ? (porId[gato.objetivoMesa].p.mesa[1] + 1) * TS + 0.5 : gato.y);
    cosas.push({ base: baseGato, f: () => {
      const quieto = !gato.ruta.length;
      const dormido = durmiendoGato();
      const gatoBaila = enDisco && gato.actividad === "disco" && quieto;
      const caza = gato.actividad === "cazarBicho" ? gato.caza : null;
      let oy = 0;
      if (!reduce) {
        if (caza && caza.fase === "saltar") {
          const p = Math.min(1, caza.saltoT / caza.saltoDur);
          oy = -Math.round(Math.sin(p * Math.PI) * 7);
        } else if (gato.salto > 0) oy = -Math.round(Math.sin((gato.salto / 0.3) * Math.PI) * 3);
        else if (gatoBaila) oy = -Math.round(Math.abs(Math.sin(t * 8.5 + gato.fase)) * 3);
        else if (enFiesta && quieto && !dormido) oy = -Math.round(Math.abs(Math.sin(t * 9 + gato.fase)) * 2);
      }
      let img;
      if (caza && caza.fase === "acechar") {
        if (caza.agachado || caza.acechoPausa > 0) {
          const freqCola = caza.acechoPausa > 0 ? 7 : 5;
          img = SPR_GATO.agachado[gato.dir][reduce ? 0 : (Math.floor(t * freqCola) % 2)];
        } else {
          img = SPR_GATO[gato.dir][Math.floor(gato.paso) % 2];
        }
      } else if (caza && caza.fase === "saltar") {
        img = SPR_GATO[gato.dir][1];
      } else if (caza && caza.fase === "entregar") {
        img = SPR_GATO[gato.dir][0];
      } else if (caza && caza.fase === "fallo") {
        img = SPR_GATO.sentado;
      } else if (!quieto) {
        img = SPR_GATO[gato.dir][Math.floor(gato.paso) % 2];
      } else if (gatoBaila) {
        img = (Math.floor(t * 2.2) % 2 === 0 ? SPR_GATO.left : SPR_GATO.right)[0];
      } else if (dormido) {
        img = SPR_GATO.dormido;
      } else if (enMesaGato() || (enFiesta && quieto)) {
        img = SPR_GATO.sentado;
      } else if (gato.actividad === "agua") {
        img = SPR_GATO[gato.dir][reduce ? 0 : (Math.floor(t * 2) % 2)];
      } else {
        img = SPR_GATO.sentado;
      }
      const x = Math.round(gato.x) - 8, y = Math.round(gato.y) - 12 + oy;
      if (!enPufGato() && !enSofaGato() && !enMesaGato() && !enTecladoGato()) {
        g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x + 3, Math.round(gato.y) - (dormido ? 1 : 0), 10, 2);
      }
      const llevaBicho = !!(caza && caza.bichoLlevado);
      const frBicho = reduce ? 0 : (Math.floor(t * 10) % 2);
      if (llevaBicho && gato.dir === "up") {
        g.drawImage(SPR_BICHO[frBicho], x + 3, y - 5);
      }
      g.drawImage(img, x, y);
      if (llevaBicho && gato.dir !== "up") {
        const bx = gato.dir === "left" ? x - 6 : gato.dir === "right" ? x + 12 : x + 3;
        const by = gato.dir === "down" ? y + 4 : y + 2;
        g.drawImage(SPR_BICHO[frBicho], bx, by);
      }
      const cabeza = Math.round(gato.y) - (dormido ? 9 : 13) + Math.min(0, oy);
      let tipo = null;
      if (gato.ronroneo > 0) tipo = "corazon";
      else if (caza && caza.fase === "fallo") tipo = "?";
      else if (gatoBaila) tipo = "nota";
      else if (dormido) tipo = "zz";
      if (tipo) emote(gato.x, cabeza, tipo, t + gato.fase);
      if (seleccion === "Bit") {
        const ay = cabeza - (tipo ? 15 : 3) - (reduce ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 2));
        const ax = Math.round(gato.x);
        px(g, "#2a1f24", ax - 4, ay - 4, 9, 1); px(g, "#2a1f24", ax - 3, ay - 3, 7, 1); px(g, "#2a1f24", ax - 2, ay - 2, 5, 1); px(g, "#2a1f24", ax - 1, ay - 1, 3, 1);
        px(g, "#ffffff", ax - 3, ay - 4, 7, 1); px(g, "#ffffff", ax - 2, ay - 3, 5, 1); px(g, "#ffffff", ax - 1, ay - 2, 3, 1);
      }
    } });
    cosas.sort((p, q) => p.base - q.base);
    for (const c of cosas) c.f();
    dibujarAnimSecretos(t);
    // Notas musicales pixel saliendo de la radio
    if (!reduce && notasRadio.length) {
      for (const n of notasRadio) {
        const nx = Math.round(n.x + Math.sin(n.t * 4 + n.fase) * 3);
        const ny = Math.round(n.y);
        px(g, "#2a1f24", nx, ny + 2, 2, 2);
        px(g, n.color, nx, ny + 2, 2, 1);
        px(g, n.color, nx + 1, ny, 1, 3);
        px(g, n.color, nx + 2, ny, 1, 1);
      }
    }
    // Bola de espejos pixel sobre la pista del pasillo central durante el modo discoteca
    if (enDisco) {
      const trans = 32 - disco.restante;
      const factor = trans < 1.2 ? trans / 1.2 : (disco.restante < 1.0 ? disco.restante : 1);
      const bx = DISCO_BOLA.x;
      const by = Math.round(DISCO_BOLA.yTecho + Math.max(0, Math.min(1, factor)) * (DISCO_BOLA.yFin - DISCO_BOLA.yTecho));
      if (by > DISCO_BOLA.yTecho) px(g, "#cfd5df", bx, DISCO_BOLA.yTecho, 1, by - DISCO_BOLA.yTecho);
      const r = 7;
      const giro = Math.floor(t * 2) % 4; // 2 cambios/s, seguro
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r + 2) continue;
          if (d2 >= r * r - 4) px(g, "#2a1f24", bx + dx, by + dy, 1, 1);
          else {
            const idxC = Math.abs(Math.floor((dx + r + giro) / 2) + Math.floor((dy + r) / 2)) % DISCO_PALETA_BOLA.length;
            px(g, DISCO_PALETA_BOLA[idxC], bx + dx, by + dy, 1, 1);
          }
        }
      }
      px(g, "#ffffff", bx - 2, by - 2, 2, 2);
    }
    if (cartaEnMesa > 0 && porId.Carmen && porId.Carmen.p.mesa) {
      const [cmx, cmy] = porId.Carmen.p.mesa;
      emote((cmx + 1) * TS + 8, cmy * TS - 2 - (reduce ? 0 : Math.round(Math.abs(Math.sin(t * 3)) * 1.5)), "sobre", t);
    }
    // Golpes con estrellitas y bocadillo ¡PLAF! al pillar un bicho
    for (const pl of plafs) {
      if (!reduce && pl.t < 0.85) {
        const p = pl.t / 0.85;
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + 0.4;
          const sx = Math.round(pl.x + Math.cos(ang) * (2 + p * 11));
          const sy = Math.round(pl.y - 4 + Math.sin(ang) * (2 + p * 8));
          px(g, k % 2 ? "#ffe047" : "#ffffff", sx, sy, 2, 1);
          px(g, "#ff8a3d", sx, sy + 1, 1, 1);
        }
      }
      const bw = 25, bh = 11;
      const bx = Math.max(4, Math.min(W - bw - 4, Math.round(pl.x - bw / 2)));
      const by = Math.max(18, Math.min(H - bh - 6, Math.round(pl.y - 22)));
      const colaX = Math.max(bx + 3, Math.min(bx + bw - 4, Math.round(pl.x)));
      px(g, "#2a1f24", bx, by, bw, bh);
      px(g, "#ffffff", bx + 1, by + 1, bw - 2, bh - 2);
      px(g, "#ffffff", colaX, by + bh - 1, 1, 2);
      px(g, "#2a1f24", colaX - 1, by + bh, 1, 1);
      px(g, "#2a1f24", colaX + 1, by + bh, 1, 1);
      px(g, "#2a1f24", colaX, by + bh + 1, 1, 1);
      dibTexto3x5(g, "¡PLAF!", bx + 3, by + 3, "#c0392b");
    }
    if (noche) {
      g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "#7f87b8"; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.globalCompositeOperation = "lighter";
      for (const m of MUEBLES) if (m.t === "mesaPuesto") {
        if (m.duenio) {
          const a = porId[m.duenio]; const e = estadoDe(m.duenio).estado;
          const sentado = a && !a.ruta.length && a.destino && a.destino.clave === "sitio";
          if (sentado && (e === "trabajando" || e === "revisando")) {
            const rects = MONITOR_RECTS[m.puesto.monitores];
            const colP = PANTALLA_COLOR[m.duenio];
            const mx0 = m.x * TS, my0 = (m.y + 1) * TS - 24;
            for (let mi = 0; mi < rects.length; mi++) {
              const r = rects[mi];
              const pulso = e === "trabajando" && (reduce || Math.floor((t + a.fase + mi) / 3) % 2 === 0);
              g.fillStyle = pulso ? colP.glowA : colP.glowB;
              g.fillRect(mx0 + r.x - 2, my0 + r.y - 2, r.w + 4, r.h + 6);
            }
          } else if (sentado && e === "esperando") {
            g.fillStyle = "rgba(242,194,48,0.08)";
            g.fillRect(m.x * TS + 4, m.y * TS - 6, 40, 12);
          }
        } else {
          let ocLibre = null;
          for (let ai = 0; ai < actores.length; ai++) {
            const act = actores[ai];
            if (!act.ruta.length && act.destino && act.destino.tipoAsiento === "puestoLibre" && act.destino.puestoId === m.puesto.id) {
              ocLibre = act;
              break;
            }
          }
          if (ocLibre) {
            const rects = MONITOR_RECTS[m.puesto.monitores];
            const colP = PANTALLA_COLOR[ocLibre.p.id];
            const mx0 = m.x * TS, my0 = (m.y + 1) * TS - 24;
            for (let mi = 0; mi < rects.length; mi++) {
              const r = rects[mi];
              const pulso = reduce || Math.floor((t + ocLibre.fase + mi) / 3) % 2 === 0;
              g.fillStyle = pulso ? colP.glowA : colP.glowB;
              g.fillRect(mx0 + r.x - 2, my0 + r.y - 2, r.w + 4, r.h + 6);
            }
          }
        }
      } else if (m.t === "impresora3d") {
        g.fillStyle = "rgba(100,210,255,0.13)"; g.fillRect(m.x * TS + 2, (m.y + 1) * TS - 19, 12, 12);
      } else if (m.t === "lamparaPuesto") {
        g.fillStyle = "rgba(170,232,255,0.18)"; g.fillRect(m.x * TS - 4, (m.y + 1) * TS - 26, 24, 14);
        g.fillStyle = "rgba(150,215,255,0.08)"; g.fillRect(m.x * TS - 10, (m.y + 1) * TS - 14, 36, 20);
      } else if (m.t === "vitrinaRecep") {
        g.fillStyle = "rgba(175,235,255,0.16)"; g.fillRect(m.x * TS + 1, (m.y + 1) * TS - 26, 14, 17);
      } else if (m.t === "mapaLuminoso") {
        g.fillStyle = "rgba(95,210,255,0.18)"; g.fillRect(m.x * TS + 1, (m.y + 1) * TS - 23, 30, 16);
      } else if (m.t === "vending") {
        g.fillStyle = "rgba(255,220,150,0.09)"; g.fillRect(m.x * TS + 2, (m.y + 1) * TS - 24, 12, 16);
      } else if (m.t === "cocina") {
        g.fillStyle = "rgba(255,205,130,0.11)"; g.fillRect(m.x * TS + 3, (m.y + 1) * TS - 22, 13, 12);
        if (hayCumple) { g.fillStyle = "rgba(255,220,130,0.16)"; g.fillRect(m.x * TS + 32, (m.y + 1) * TS - 24, 14, 10); }
      } else if (m.t === "mostradorRecep") {
        g.fillStyle = "rgba(125,220,255,0.13)"; g.fillRect(m.x * TS + 2, m.y * TS - 4, m.w * TS - 4, 22);
      } else if (m.t === "panelCarmen") {
        g.fillStyle = "rgba(92,220,255,0.16)"; g.fillRect(m.x * TS + 24, m.y * TS, 22, 14);
      } else if (m.t === "propPlantaCapsula") {
        g.fillStyle = "rgba(210,140,255,0.16)"; g.fillRect(m.x * TS + 2, m.y * TS - 2, 12, 14);
      } else if (m.t === "panelMarta") {
        g.fillStyle = "rgba(255,180,75,0.22)"; g.fillRect(m.x * TS + 37, m.y * TS - 2, 12, 12);
      } else if (m.t === "propJardinFuente") {
        g.fillStyle = "rgba(92,240,210,0.18)"; g.fillRect(m.x * TS, m.y * TS - 2, 16, 18);
      } else if (m.t === "propMatraces") {
        g.fillStyle = "rgba(165,215,255,0.16)"; g.fillRect(m.x * TS + 1, m.y * TS, 14, 12);
      } else if (m.t === "panelPablo") {
        g.fillStyle = "rgba(255,175,70,0.22)"; g.fillRect(m.x * TS, m.y * TS - 2, 12, 12);
        g.fillRect(m.x * TS + 36, m.y * TS - 2, 12, 12);
      } else if (m.t === "panelSergio") {
        g.fillStyle = "rgba(92,230,116,0.14)"; g.fillRect(m.x * TS + 4, m.y * TS, 18, 12);
      } else if (m.t === "panelInes") {
        g.fillStyle = "rgba(255,232,102,0.20)"; g.fillRect(m.x * TS + 3, m.y * TS - 6, 12, 14);
        g.fillRect(m.x * TS + 33, m.y * TS - 6, 12, 14);
      } else if (m.t === "propLuciernagas") {
        g.fillStyle = "rgba(255,240,120,0.22)"; g.fillRect(m.x * TS + 3, m.y * TS, 10, 10);
      } else if (m.t === "panelRober") {
        g.fillStyle = "rgba(92,200,230,0.14)"; g.fillRect(m.x * TS + 3, m.y * TS, 20, 12);
      } else if (m.t === "propLamparaVerde") {
        g.fillStyle = "rgba(100,235,155,0.22)"; g.fillRect(m.x * TS, m.y * TS - 2, 16, 16);
      } else if (m.t === "panelGenerico") {
        g.fillStyle = "rgba(140,210,255,0.11)"; g.fillRect(m.x * TS + 2, m.y * TS + 1, 44, 12);
      } else if (m.t === "recreativa3") {
        g.fillStyle = "rgba(120,190,255,0.18)"; g.fillRect(m.x * TS + 1, (m.y + 1) * TS - 25, 14, 16);
      }
      // Brillo frío LED de los racks de Servidores (y brillo ámbar/rojo en los 2 racks de alerta si hay incidentes)
      {
        const hayAlSrv = hayFallosAbiertos();
        for (let i = 0; i < SERVER_RACKS.length; i++) {
          const rk = SERVER_RACKS[i];
          if (rk.alertaIncidente && hayAlSrv) {
            const pAl = reduce ? 0 : (Math.floor(t * 3.4 + rk.fase) % 2);
            g.fillStyle = pAl === 0 ? "rgba(255,85,65,0.22)" : "rgba(245,170,40,0.18)";
          } else if (rk.pantalla) {
            g.fillStyle = "rgba(95,225,255,0.16)";
          } else {
            g.fillStyle = "rgba(75,215,180,0.09)";
          }
          g.fillRect(rk.x * TS + 1, rk.y * TS + 1, 14, rk.h * TS - 2);
        }
      }
      // Halo suave en pilotos de Baños y puerta automática de Recepción
      for (let i = 0; i < BANOS_CABINAS.length; i++) {
        const b = BANOS_CABINAS[i];
        let ocB = false;
        for (let j = 0; j < actores.length; j++) {
          const a = actores[j];
          const tx = Math.floor(a.x / TS), ty = Math.floor((a.y - 1) / TS);
          if (tx > b.x0 && tx < b.x1 && ty > b.y0 && ty < b.y1) { ocB = true; break; }
        }
        g.fillStyle = ocB ? "rgba(255,85,85,0.22)" : "rgba(75,235,135,0.20)";
        g.fillRect(b.puerta.x * TS + 4, b.puerta.y * TS, 8, 5);
      }
      g.fillStyle = "rgba(120,215,255,0.12)";
      g.fillRect(PUERTA_CALLE.x0 * TS, (PUERTA_CALLE.y - 1) * TS + 8, 2 * TS, 20);
      // Brillo suave azul de la pecera de descanso
      g.fillStyle = "rgba(80,215,255,0.18)";
      g.fillRect(PECERA_POS.tx * TS + 1, PECERA_POS.ty * TS - 10, 30, 16);
      // Luces cálidas del comedor del castillo (chimenea, arañas, candelabros, caldero)
      {
        const parp = reduce ? 0 : (Math.floor(t * 5) % 2) * 0.03;
        const chX = COMEDOR_CHIMENEA.x * TS, chY = COMEDOR_CHIMENEA.y * TS;
        g.fillStyle = "rgba(255,155,65," + (0.20 + parp) + ")";
        g.fillRect(chX + 3, chY - 2, 26, 18);
        g.fillStyle = "rgba(255,125,45," + (0.10 + parp * 0.5) + ")";
        g.fillRect(chX - 2, chY - 6, 38, 30);
        for (let i = 0; i < COMEDOR_ARANAS.length; i++) {
          const ar = COMEDOR_ARANAS[i];
          g.fillStyle = "rgba(255,215,125,0.16)";
          g.fillRect(ar.x - 10, ar.y - 9, 20, 14);
        }
        for (let i = 0; i < COMEDOR_CANDELABROS.length; i++) {
          const cd = COMEDOR_CANDELABROS[i];
          g.fillStyle = "rgba(255,210,120,0.14)";
          g.fillRect(cd.x - 11, cd.y - 11, 22, 16);
        }
        const calX = (COMEDOR_BARRA.x + 1) * TS, calY = COMEDOR_BARRA.y * TS;
        g.fillStyle = "rgba(255,175,85,0.15)";
        g.fillRect(calX - 4, calY - 11, 24, 20);
      }
      // Luces propias de la sala de descanso (vending bebidas/snacks, recreativa, lámpara y pilotos)
      for (let i = 0; i < DESCANSO_MUEBLES.length; i++) {
        const m = DESCANSO_MUEBLES[i];
        const mx = m.x * TS, base = (m.y + 1) * TS;
        if (m.t === "vendingBebidas") {
          g.fillStyle = "rgba(95,200,255,0.16)";
          g.fillRect(mx + 1, base - 26, 14, 20);
        } else if (m.t === "vendingSnacks") {
          g.fillStyle = "rgba(255,190,100,0.15)";
          g.fillRect(mx + 1, base - 26, 14, 20);
        } else if (m.t === "recreativa") {
          g.fillStyle = "rgba(110,210,255,0.17)";
          g.fillRect(mx + 1, base - 25, 14, 16);
        } else if (m.t === "recreativa2") {
          g.fillStyle = "rgba(120,245,165,0.17)";
          g.fillRect(mx + 1, base - 25, 14, 16);
        } else if (m.t === "lamparaPie") {
          g.fillStyle = "rgba(255,220,130,0.22)";
          g.fillRect(mx - 4, base - 28, 24, 16);
          g.fillStyle = "rgba(255,205,115,0.10)";
          g.fillRect(mx - 14, base - 16, 44, 24);
        } else if (m.t === "sillonMasaje") {
          g.fillStyle = "rgba(70,245,130,0.18)";
          g.fillRect(mx + 13, base - 9, 4, 4);
        } else if (m.t === "muralDescanso") {
          g.fillStyle = "rgba(255,232,165,0.14)";
          g.fillRect(mx + 4, base - 25, 56, 18);
        }
      }
      // Cono de luz amarilla suave de la linterna de Rober durante la ronda nocturna
      if (roberRonda.activa && porId.Rober) {
        const rb = porId.Rober;
        const ox = Math.round(rb.x) + (rb.dir === "left" ? -6 : rb.dir === "right" ? 6 : 3);
        const oy = Math.round(rb.y) - 6;
        const largo = 38, ancho = 16;
        let x1 = ox, y1 = oy, x2 = ox, y2 = oy;
        if (rb.dir === "right") { x1 = ox + largo; y1 = oy - ancho; x2 = ox + largo; y2 = oy + ancho; }
        else if (rb.dir === "left") { x1 = ox - largo; y1 = oy - ancho; x2 = ox - largo; y2 = oy + ancho; }
        else if (rb.dir === "up") { x1 = ox - ancho; y1 = oy - largo; x2 = ox + ancho; y2 = oy - largo; }
        else { x1 = ox - ancho; y1 = oy + largo; x2 = ox + ancho; y2 = oy + largo; }
        const grad = g.createRadialGradient(ox, oy, 2, ox, oy, largo);
        grad.addColorStop(0, "rgba(255, 245, 165, 0.36)");
        grad.addColorStop(0.55, "rgba(255, 236, 130, 0.18)");
        grad.addColorStop(1, "rgba(255, 230, 110, 0)");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(ox, oy);
        g.lineTo(x1, y1);
        g.lineTo(x2, y2);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
    dibujarFiesta(t);
    if (cumpleFiesta.activa && !reduce) {
      for (const c of cumpleFiesta.confeti) {
        if (c.y < 0 || c.y >= H - 10) continue;
        const cx = Math.round(c.x + Math.sin(t * 3 + c.fase) * 2.5);
        const cy = Math.round(c.y);
        if (cx < 4 || cx >= W - 4) continue;
        px(g, (Math.floor(t * c.freq + c.fase) % 2) ? c.c1 : c.c2, cx, cy, c.w, 1);
      }
    }
    if (seleccion) {
      actualizarPosicionDialogo();
    }
    colocarNombres();
  }

  // ---------------- Rótulos de salas, nombres y cámara ----------------
  const visor = $("lienzo");
  const mundo = $("mundo");
  const capa = $("capa");
  const navSalasWrap = $("nav-salas-wrap");
  const navSalas = $("nav-salas");
  const btnTodo = $("btn-todo");
  const btnSeguir = $("btn-seguir");
  const btnSeguirBit = $("btn-seguir-bit");
  const btnMoverMapa = $("btn-mover-mapa");

  const cam = {
    cx: W / 2, cy: H / 2, zoom: 1,
    objCx: W / 2, objCy: H / 2, objZoom: 1,
    modo: "todo",
    salaActiva: null,
    siguiendo: false,
    siguiendoBit: false,
    arrastrando: false
  };
  let moverMapaActivo = false;
  let ultCamFirma = "";
  let rotulosCortos = null;

  const ROTULOS = SALAS.map((s) => {
    const el = document.createElement("span");
    el.className = "rotulo";
    el.textContent = T(s.nombre);
    el.setAttribute("aria-hidden", "true");
    el.style.left = ((typeof s.rotuloX === "number" ? s.rotuloX : (s.x + s.w / 2)) * TS / W * 100) + "%";
    el.style.top = ((typeof s.rotuloY === "number" ? s.rotuloY : (s.y - 0.5)) * TS / H * 100) + "%";
    el.style.maxWidth = (s.w / COLS * 100 - 0.6) + "%";
    capa.append(el);
    return { el, nombre: s.nombre, corto: s.corto };
  });
  // Rótulos «Baño 1» y «Baño 2» más grandes y legibles, centrados sobre la puerta de cada cabina
  const SVG_NS = "http://www.w3.org/2000/svg";
  for (let i = 0; i < BANOS_CABINAS.length; i++) {
    const b = BANOS_CABINAS[i];
    const rb = document.createElement("span");
    rb.className = "rotulo-bano";
    rb.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 8 8");
    svg.setAttribute("aria-hidden", "true");
    const pth = document.createElementNS(SVG_NS, "path");
    pth.setAttribute("fill", "currentColor");
    pth.setAttribute("d", "M3 0h2v2H3V0zM2 3h4v3H5v2H3V6H2V3z");
    svg.append(pth);
    rb.append(svg, document.createTextNode(T(b.nombre)));
    rb.style.left = ((b.puerta.x + 0.5) * TS / W * 100) + "%";
    rb.style.top = ((b.puerta.y - 0.32) * TS / H * 100) + "%";
    capa.append(rb);
  }
  const ROTULOS_PUESTOS = PUESTOS.map((ps) => {
    const el = document.createElement("span");
    el.className = "rotulo-puesto" + (ps.duenio ? "" : " libre");
    if (ps.duenio) {
      const per = porId[ps.duenio] ? porId[ps.duenio].p : null;
      const nm = document.createElement("span");
      nm.textContent = ps.duenio;
      el.append(nm);
      if (per && per.depto) {
        const dp = document.createElement("span");
        dp.className = "dep-p";
        dp.textContent = T(per.depto);
        el.append(dp);
      }
    } else {
      el.textContent = T("Libre");
    }
    el.setAttribute("aria-hidden", "true");
    el.style.left = ((ps.x0 + 1.5) * TS / W * 100) + "%";
    el.style.top = ((ps.y0 * TS - 24) / H * 100) + "%";
    capa.append(el);
    return el;
  });
  const nombres = {};
  const NOM_ELS = [];
  const NOM_LEN = [];
  for (const a of actores) {
    const n = document.createElement("span");
    n.className = "nombre";
    n.textContent = a.p.id;
    n.setAttribute("aria-hidden", "true");
    capa.append(n);
    nombres[a.p.id] = n;
    NOM_ELS.push(n);
    NOM_LEN.push(a.p.id.length);
  }
  {
    const n = document.createElement("span");
    n.className = "nombre";
    n.textContent = "Bit";
    n.setAttribute("aria-hidden", "true");
    capa.append(n);
    nombres.Bit = n;
    NOM_ELS.push(n);
    NOM_LEN.push(3);
  }
  // Buffers reutilizados por fotograma para repulsión vertical de etiquetas (cero asignaciones)
  const NOM_N = NOM_ELS.length;
  const nomX = new Float64Array(NOM_N);
  const nomY = new Float64Array(NOM_N);
  const nomHalfW = new Float64Array(NOM_N);
  const nomOrden = new Int32Array(NOM_N);

  function actualizarRotulos() {
    const corto = cam.zoom < 1.4;
    if (rotulosCortos === corto) return;
    rotulosCortos = corto;
    for (const r of ROTULOS) r.el.textContent = T(corto ? r.corto : r.nombre);
  }
  function cercaDeRotulo(pxX, pxY) {
    if (pxY > H - 24) return true;
    const ty = Math.floor((pxY - 1) / TS);
    return ty === SALA_PUESTOS.y0 || ty === SALA_SERVIDORES.y0 || ty === SALA_COMEDOR.y0 || ty === SALA_DESCANSO.y0 || ty === SALA_BANOS.y0 || ty === SALA_BANOS.y0 - 1;
  }
  function colocarNombres() {
    const cerca = cam.zoom >= 1.4;
    capa.classList.toggle("zoom-cerca", cerca);
    const invZoom = 1 / Math.max(0.85, cam.zoom);
    const pasoY = Math.max(12, Math.round(15 * invZoom));
    let visCount = 0;

    for (let i = 0; i < actores.length; i++) {
      const a = actores[i];
      const n = NOM_ELS[i];
      const selA = seleccion === a.p.id;
      const enSuPuesto = !a.ruta.length && a.destino && a.destino.clave === "sitio" && a.destino.sentarse;
      const ver = !estaOcultoEnBano(a) && (selA || (cerca && !enSuPuesto));
      n.hidden = !ver;
      if (!ver) continue;
      n.classList.toggle("sel", selA);
      nomX[i] = a.x;
      // Quien está sentado fuera de su puesto (comedor, descanso, puesto libre): el nombre va encima de la cabeza para no tapar mesa ni asiento
      const sentadoFuera = !a.ruta.length && a.destino && a.destino.sentarse && !enSuPuesto;
      nomY[i] = (sentadoFuera || cercaDeRotulo(a.x, a.y)) ? a.y - 32 : a.y + 9;
      nomHalfW[i] = (NOM_LEN[i] * 6.5 + 14) * 0.5 * invZoom;
      nomOrden[visCount++] = i;
    }

    const idxBit = actores.length;
    const ng = NOM_ELS[idxBit];
    const selG = seleccion === "Bit";
    const verG = cerca || selG;
    ng.hidden = !verG;
    if (verG) {
      ng.classList.toggle("sel", selG);
      nomX[idxBit] = gato.x;
      nomY[idxBit] = cercaDeRotulo(gato.x, gato.y) ? gato.y - 26 : gato.y + 7;
      nomHalfW[idxBit] = (NOM_LEN[idxBit] * 6.5 + 14) * 0.5 * invZoom;
      nomOrden[visCount++] = idxBit;
    }

    // Ordenación por inserción in-place (sin asignar arrays) por Y ascendente y X ascendente
    for (let k = 1; k < visCount; k++) {
      const idx = nomOrden[k];
      const yk = nomY[idx], xk = nomX[idx];
      let j = k - 1;
      while (j >= 0) {
        const oj = nomOrden[j];
        if (nomY[oj] > yk || (nomY[oj] === yk && nomX[oj] > xk)) {
          nomOrden[j + 1] = oj;
          j--;
        } else {
          break;
        }
      }
      nomOrden[j + 1] = idx;
    }

    // Repulsión vertical simple hacia abajo (~12 px lógicos) cuando dos etiquetas se solapan
    const maxY = H - 14;
    for (let k = 1; k < visCount; k++) {
      const idx = nomOrden[k];
      let yActual = nomY[idx];
      const xActual = nomX[idx];
      const hwActual = nomHalfW[idx];
      for (let pas = 0; pas < 6; pas++) {
        let movido = false;
        for (let m = 0; m < k; m++) {
          const prev = nomOrden[m];
          if (Math.abs(xActual - nomX[prev]) < hwActual + nomHalfW[prev] &&
              Math.abs(yActual - nomY[prev]) < pasoY) {
            yActual = nomY[prev] + pasoY;
            movido = true;
          }
        }
        if (!movido) break;
      }
      if (yActual < 8) yActual = 8;
      else if (yActual > maxY) yActual = maxY;
      nomY[idx] = yActual;
    }

    for (let k = 0; k < visCount; k++) {
      const idx = nomOrden[k];
      const el = NOM_ELS[idx];
      const left = (nomX[idx] / W * 100) + "%";
      const top = (nomY[idx] / H * 100) + "%";
      if (el._l !== left) { el.style.left = left; el._l = left; }
      if (el._t !== top) { el.style.top = top; el._t = top; }
    }
  }
  function actualizarPosicionDialogo() {
    const caja = $("dialogo");
    if (!caja || !seleccion) return;
    const vh = visor.clientHeight || 1;
    const ty = vh / 2 - cam.cy * cam.zoom;
    const pantallaY = ty + posYDeSeleccion() * cam.zoom;
    caja.classList.toggle("arriba", pantallaY > vh * 0.5);
  }

  function esMovil() {
    return window.matchMedia("(max-width: 900px)").matches;
  }
  function tamVentana() {
    return {
      vw: Math.max(1, visor.clientWidth || 800),
      vh: Math.max(1, visor.clientHeight || 500)
    };
  }
  function zoomTodo() {
    const { vw, vh } = tamVentana();
    return Math.max(0.2, Math.min(vw / W, vh / H));
  }
  function encuadreSala(sala) {
    const { vw, vh } = tamVentana();
    if (!sala) {
      const z = esMovil()
        ? Math.max(1.4, Math.min(vw / 240, Math.max(1.4, vh / 224)))
        : Math.max(1.4, Math.min(3, Math.floor(Math.min(vw / (14 * TS), vh / (11 * TS))) || 1.4));
      return { cx: W / 2, cy: H / 2, zoom: z };
    }
    if (esMovil()) {
      if (sala.id === "puestos") {
        // Encuadra la zona entera en ancho con zoom >= 0.85 y 1 casilla de margen; si no cabe, prioriza un número entero de columnas
        const zFull = vw / ((sala.w + 2) * TS);
        let z, cx;
        if (zFull >= 0.85) {
          z = Math.min(zFull, Math.max(0.85, vh / ((sala.h + 2) * TS)));
          cx = (sala.x + sala.w / 2) * TS;
        } else {
          let colsVis = 1;
          for (let k = PUESTOS_POR_FILA; k >= 1; k--) {
            if (vw / ((k * 7) * TS) >= 0.85) { colsVis = k; break; }
          }
          const wTiles = colsVis * 7 - 2;
          z = Math.max(0.85, vw / ((wTiles + 2) * TS));
          cx = (sala.x + wTiles / 2) * TS;
        }
        const altoTotal = (sala.h + 2) * TS;
        const cy = altoTotal * z <= vh
          ? (sala.y + sala.h / 2) * TS
          : (sala.y - 1) * TS + (vh / 2) / z;
        return { cx, cy, zoom: z };
      }
      const margenSup = sala.id === "banos" ? 1.5 : 1;
      const zW = vw / ((sala.w + 2) * TS);
      const zH = vh / ((sala.h + margenSup + 1) * TS);
      const z = Math.max(0.85, Math.min(zW, zH));
      const cx = (sala.x + sala.w / 2) * TS;
      const cy = (sala.y - margenSup + (sala.h + margenSup + 1) / 2) * TS;
      return { cx, cy, zoom: z };
    }
    const tilesW = sala.w + 2;
    const tilesH = sala.h + (sala.id === "banos" ? 2.5 : 2);
    const maxFit = Math.min(vw / (tilesW * TS), vh / (tilesH * TS));
    const entero = Math.floor(maxFit);
    const z = entero >= 2 ? Math.min(3, entero) : Math.max(1.4, maxFit);
    return { cx: (sala.x + sala.w / 2) * TS, cy: (sala.y + sala.h / 2) * TS, zoom: z };
  }
  function zoomSala(sala) {
    return encuadreSala(sala).zoom;
  }
  function limitarCentro(cx, cy, zoom) {
    const { vw, vh } = tamVentana();
    const mw = W * zoom, mh = H * zoom;
    let nx, ny;
    if (mw <= vw) nx = W / 2;
    else {
      const halfW = (vw / 2) / zoom;
      nx = Math.max(halfW, Math.min(W - halfW, cx));
    }
    if (mh <= vh) ny = H / 2;
    else {
      const halfH = (vh / 2) / zoom;
      ny = Math.max(halfH, Math.min(H - halfH, cy));
    }
    return { cx: nx, cy: ny };
  }
  function aplicarCamara(forzar) {
    const { vw, vh } = tamVentana();
    const z = cam.zoom;
    const lim = limitarCentro(cam.cx, cam.cy, z);
    cam.cx = lim.cx;
    cam.cy = lim.cy;
    const mw = Math.round(W * z);
    const mh = Math.round(H * z);
    const tx = Math.round(vw / 2 - cam.cx * z);
    const ty = Math.round(vh / 2 - cam.cy * z);
    const firma = mw + "," + mh + "," + tx + "," + ty + "," + (z < 1.4 ? "0" : "1");
    if (forzar || firma !== ultCamFirma) {
      ultCamFirma = firma;
      mundo.style.width = mw + "px";
      mundo.style.height = mh + "px";
      mundo.style.transform = "translate(" + tx + "px, " + ty + "px)";
      actualizarRotulos();
      colocarNombres();
      actualizarPosicionDialogo();
      pintarPanelSecretos();
    }
  }
  function irACamara(cx, cy, zoom, inmediato) {
    const lim = limitarCentro(cx, cy, zoom);
    cam.objZoom = zoom;
    cam.objCx = lim.cx;
    cam.objCy = lim.cy;
    if (inmediato || reduce) {
      cam.zoom = cam.objZoom;
      cam.cx = cam.objCx;
      cam.cy = cam.objCy;
      aplicarCamara(true);
    }
  }
  function objetivoSeguible() {
    if (!seleccion) return null;
    if (seleccion === "Bit") return gato;
    if (seleccion === "Robot") return robot;
    return porId[seleccion] || null;
  }

  const botonesSalas = {};
  if (navSalas) {
    for (const s of SALAS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-nav btn-sala";
      btn.textContent = T(s.corto);
      btn.title = T(s.nombre);
      btn.setAttribute("aria-label", s.corto === s.nombre ? T(s.nombre) : T(s.corto) + ": " + T(s.nombre));
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => irASala(s.id, reduce));
      navSalas.append(btn);
      botonesSalas[s.id] = btn;
    }
  }
  function actualizarIndicadorNavSalas() {
    if (!navSalas || !navSalasWrap) return;
    const maxScroll = navSalas.scrollWidth - navSalas.clientWidth;
    const hayScroll = maxScroll > 2;
    navSalasWrap.classList.toggle("hay-mas-izq", hayScroll && navSalas.scrollLeft > 4);
    navSalasWrap.classList.toggle("hay-mas-der", hayScroll && navSalas.scrollLeft < maxScroll - 4);
  }
  if (navSalas) {
    navSalas.addEventListener("scroll", actualizarIndicadorNavSalas, { passive: true });
  }
  function asegurarBotonSalaVisible(btn) {
    if (!btn || !navSalas) return;
    actualizarIndicadorNavSalas();
    if (navSalas.scrollWidth <= navSalas.clientWidth + 1) return;
    const left = btn.offsetLeft;
    const right = left + btn.offsetWidth;
    const viewL = navSalas.scrollLeft;
    const viewR = viewL + navSalas.clientWidth;
    let destino = null;
    if (left < viewL + 12) destino = Math.max(0, left - 14);
    else if (right > viewR - 32) destino = Math.max(0, right - navSalas.clientWidth + 32);
    if (destino !== null) {
      if (reduce || typeof navSalas.scrollTo !== "function") {
        navSalas.scrollLeft = destino;
        actualizarIndicadorNavSalas();
      } else {
        navSalas.scrollTo({ left: destino, behavior: "smooth" });
      }
    }
  }
  function pintarBarraSalas() {
    for (const s of SALAS) {
      const btn = botonesSalas[s.id];
      if (btn) btn.setAttribute("aria-pressed", String(cam.salaActiva === s.id));
    }
    if (btnTodo) {
      btnTodo.setAttribute("aria-pressed", String(cam.modo === "todo"));
    }
    if (btnSeguir) {
      const obj = objetivoSeguible();
      if (!obj) {
        cam.siguiendo = false;
        btnSeguir.setAttribute("aria-pressed", "false");
        btnSeguir.setAttribute("aria-label", T("Seguir: elige primero a alguien del equipo o a Bit"));
        btnSeguir.title = T("Elige primero a alguien del equipo o a Bit");
      } else {
        btnSeguir.setAttribute("aria-pressed", String(cam.siguiendo));
        btnSeguir.setAttribute("aria-label", T(cam.siguiendo ? "Siguiendo a " + seleccion + ", pulsar para dejar de seguir" : "Seguir a " + seleccion));
        btnSeguir.title = T(cam.siguiendo ? "Siguiendo a " + seleccion : "Seguir a " + seleccion);
      }
    }
    if (btnSeguirBit) {
      btnSeguirBit.setAttribute("aria-pressed", String(cam.siguiendoBit));
      btnSeguirBit.setAttribute("aria-label", T(cam.siguiendoBit ? "Siguiendo a Bit, pulsar para dejar de seguir" : "Seguir a Bit"));
    }
    if (btnMoverMapa) {
      btnMoverMapa.setAttribute("aria-pressed", String(moverMapaActivo));
      btnMoverMapa.setAttribute("aria-label", T(moverMapaActivo
        ? "Mover mapa activado: arrastra en cualquier dirección"
        : "Mover mapa desactivado: activar para arrastrar en todas direcciones"));
    }
    actualizarIndicadorNavSalas();
    pintarPanelSecretos();
  }
  function verTodo(inmediato) {
    cam.siguiendo = false;
    cam.siguiendoBit = false;
    cam.modo = "todo";
    cam.salaActiva = null;
    irACamara(W / 2, H / 2, zoomTodo(), inmediato);
    pintarBarraSalas();
  }
  function irASala(salaId, inmediato) {
    const s = SALA_POR_ID[salaId];
    if (!s) return;
    cam.siguiendo = false;
    cam.siguiendoBit = false;
    cam.modo = "sala";
    cam.salaActiva = s.id;
    const enc = encuadreSala(s);
    irACamara(enc.cx, enc.cy, enc.zoom, inmediato);
    pintarBarraSalas();
    asegurarBotonSalaVisible(botonesSalas[s.id]);
  }
  function centrarEnObjetivo(obj, inmediato) {
    if (!obj) return;
    const c = casilla(obj);
    const s = salaEn(c.x, c.y);
    cam.modo = "libre";
    cam.salaActiva = s ? s.id : null;
    irACamara(obj.x, obj.y, zoomSala(), inmediato);
    pintarBarraSalas();
    if (cam.salaActiva) asegurarBotonSalaVisible(botonesSalas[cam.salaActiva]);
  }
  function actualizarCamara(dt) {
    const obj = cam.siguiendoBit ? gato : (cam.siguiendo ? objetivoSeguible() : null);
    if (cam.siguiendo && !cam.siguiendoBit && !obj) {
      cam.siguiendo = false;
      pintarBarraSalas();
    }
    if (obj && !cam.arrastrando) {
      const lim = limitarCentro(obj.x, obj.y, cam.objZoom);
      cam.objCx = lim.cx;
      cam.objCy = lim.cy;
    }
    if (cam.arrastrando) return;
    if (reduce) {
      const lim = limitarCentro(cam.objCx, cam.objCy, cam.objZoom);
      cam.cx = lim.cx; cam.cy = lim.cy; cam.zoom = cam.objZoom;
      aplicarCamara(false);
      return;
    }
    const dZoom = cam.objZoom - cam.zoom;
    const dCx = cam.objCx - cam.cx;
    const dCy = cam.objCy - cam.cy;
    if (Math.abs(dZoom) < 0.0015 && Math.abs(dCx) < 0.2 && Math.abs(dCy) < 0.2) {
      cam.zoom = cam.objZoom;
      const lim = limitarCentro(cam.objCx, cam.objCy, cam.zoom);
      cam.cx = lim.cx; cam.cy = lim.cy;
    } else {
      const k = 1 - Math.exp(-dt * (obj ? 8 : 10));
      cam.zoom += dZoom * k;
      cam.cx += dCx * k;
      cam.cy += dCy * k;
      const lim = limitarCentro(cam.cx, cam.cy, cam.zoom);
      cam.cx = lim.cx; cam.cy = lim.cy;
    }
    aplicarCamara(false);
  }
  function alRedimensionar() {
    if (cam.modo === "todo") {
      verTodo(true);
    } else if (cam.modo === "sala" && cam.salaActiva) {
      irASala(cam.salaActiva, true);
    } else {
      const limObj = limitarCentro(cam.objCx, cam.objCy, cam.objZoom);
      cam.objCx = limObj.cx; cam.objCy = limObj.cy;
      const lim = limitarCentro(cam.cx, cam.cy, cam.zoom);
      cam.cx = lim.cx; cam.cy = lim.cy;
      aplicarCamara(true);
    }
    actualizarIndicadorNavSalas();
  }
  function vistaInicial() {
    if (esMovil()) {
      if (seleccion && objetivoSeguible()) centrarEnObjetivo(objetivoSeguible(), true);
      else irASala("puestos", true);
    } else {
      verTodo(true);
    }
    actualizarIndicadorNavSalas();
  }

  if (btnTodo) btnTodo.addEventListener("click", () => verTodo(reduce));
  if (btnSeguir) {
    btnSeguir.addEventListener("click", () => {
      const obj = objetivoSeguible();
      if (!obj) {
        cam.siguiendo = false;
        pintarBarraSalas();
        anunciarSR("Elige primero a alguien del equipo o a Bit para seguirlo.");
        return;
      }
      cam.siguiendo = !cam.siguiendo;
      if (cam.siguiendo) {
        cam.siguiendoBit = false;
        cam.modo = "libre";
        cam.salaActiva = null;
        irACamara(obj.x, obj.y, zoomSala(), reduce);
        anunciarSR("Siguiendo a " + seleccion);
      } else {
        anunciarSR("Has dejado de seguir a " + seleccion);
      }
      pintarBarraSalas();
    });
  }
  if (btnSeguirBit) {
    btnSeguirBit.addEventListener("click", () => {
      cam.siguiendoBit = !cam.siguiendoBit;
      if (cam.siguiendoBit) {
        cam.siguiendo = false;
        cam.modo = "libre";
        cam.salaActiva = null;
        irACamara(gato.x, gato.y, zoomSala(), reduce);
        anunciarSR("Siguiendo a Bit");
      } else {
        anunciarSR("Has dejado de seguir a Bit");
      }
      pintarBarraSalas();
    });
  }
  if (btnMoverMapa) {
    btnMoverMapa.addEventListener("click", () => {
      moverMapaActivo = !moverMapaActivo;
      visor.classList.toggle("mover-mapa", moverMapaActivo);
      pintarBarraSalas();
      anunciarSR(moverMapaActivo ? "Mover mapa activado" : "Mover mapa desactivado");
    });
  }

  // Arrastrar sobre la ventana (Pointer Events, umbral 6 px, sin captura obligatoria)
  let arrastre = null;
  let suprimirClicHasta = 0;
  function terminarArrastre(ev) {
    if (!arrastre) return;
    if (ev && ev.pointerId !== undefined && ev.pointerId !== arrastre.id) return;
    if (arrastre.movido) suprimirClicHasta = performance.now() + 400;
    arrastre = null;
    cam.arrastrando = false;
    visor.classList.remove("arrastrando");
  }
  visor.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (arrastre) return;
    arrastre = {
      id: ev.pointerId,
      tipo: ev.pointerType || "mouse",
      iniX: ev.clientX, iniY: ev.clientY,
      ultX: ev.clientX, ultY: ev.clientY,
      movido: false
    };
  });
  addEventListener("pointermove", (ev) => {
    if (!arrastre) return;
    if (ev.pointerId !== undefined && ev.pointerId !== arrastre.id) return;
    const soloHoriz = arrastre.tipo === "touch" && !moverMapaActivo;
    const distTotal = soloHoriz
      ? Math.abs(ev.clientX - arrastre.iniX)
      : Math.hypot(ev.clientX - arrastre.iniX, ev.clientY - arrastre.iniY);
    if (!arrastre.movido) {
      if (distTotal <= 6) return;
      arrastre.movido = true;
      cam.arrastrando = true;
      cam.siguiendo = false;
      cam.siguiendoBit = false;
      cam.modo = "libre";
      cam.salaActiva = null;
      visor.classList.add("arrastrando");
      pintarBarraSalas();
    }
    const dx = ev.clientX - arrastre.ultX;
    const dy = soloHoriz ? 0 : (ev.clientY - arrastre.ultY);
    arrastre.ultX = ev.clientX;
    arrastre.ultY = ev.clientY;
    const lim = limitarCentro(cam.cx - dx / cam.zoom, cam.cy - dy / cam.zoom, cam.zoom);
    cam.cx = lim.cx;
    cam.cy = lim.cy;
    cam.objCx = lim.cx;
    cam.objCy = lim.cy;
    cam.objZoom = cam.zoom;
    aplicarCamara(false);
  });
  addEventListener("pointerup", terminarArrastre);
  addEventListener("pointercancel", terminarArrastre);
  addEventListener("blur", () => terminarArrastre(null));

  // Teclado: con la ventana del mapa enfocada, flechas mueven la cámara sin hacer scroll ni romper Konami
  visor.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let dx = 0, dy = 0;
    if (e.key === "ArrowLeft") dx = -1;
    else if (e.key === "ArrowRight") dx = 1;
    else if (e.key === "ArrowUp") dy = -1;
    else if (e.key === "ArrowDown") dy = 1;
    else return;
    e.preventDefault();
    const paso = Math.max(24, Math.round(96 / cam.zoom));
    cam.siguiendo = false;
    cam.siguiendoBit = false;
    cam.modo = "libre";
    cam.salaActiva = null;
    irACamara(cam.objCx + dx * paso, cam.objCy + dy * paso, cam.objZoom, reduce);
    pintarBarraSalas();
  });

  addEventListener("resize", alRedimensionar);
  let ultTamVentana = "";
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      const { vw, vh } = tamVentana();
      const clave = vw + "x" + vh;
      if (clave === ultTamVentana) return;
      ultTamVentana = clave;
      alRedimensionar();
    }).observe(visor);
  }

  // ---------------- Interfaz: equipo, diálogo, panel ----------------
  const lista = $("equipo");
  const filas = {};
  for (const a of actores) {
    const li = document.createElement("li");
    const b = document.createElement("button"); b.type = "button"; b.className = "miembro";
    const cara = document.createElement("canvas"); cara.width = 16; cara.height = 16; cara.setAttribute("aria-hidden", "true");
    const cg = cara.getContext("2d"); cg.drawImage(a.spr.down[0], 0, 0);
    const nw = document.createElement("span"); nw.className = "nom-wrap";
    const nb = document.createElement("span"); nb.className = "nom"; nb.textContent = a.p.id;
    const sub = document.createElement("span"); sub.className = "sub-est"; sub.hidden = true;
    nw.append(nb, sub);
    const est = document.createElement("span"); est.className = "est"; est.setAttribute("aria-hidden", "true");
    b.append(cara, nw, est);
    b.addEventListener("click", () => elegir(a.p.id, false));
    li.append(b); lista.append(li); filas[a.p.id] = { b, est, sub };
  }
  {
    const li = document.createElement("li");
    const b = document.createElement("button"); b.type = "button"; b.className = "miembro";
    const cara = document.createElement("canvas"); cara.width = 16; cara.height = 16; cara.setAttribute("aria-hidden", "true");
    const cg = cara.getContext("2d"); cg.drawImage(SPR_GATO.sentado, 0, 2);
    const nb = document.createElement("span"); nb.className = "nom"; nb.textContent = "Bit";
    const est = document.createElement("span"); est.className = "est"; est.setAttribute("aria-hidden", "true");
    b.append(cara, nb, est);
    b.addEventListener("click", () => { acariciarGato(); elegir("Bit", false); });
    li.append(b); lista.append(li); filas.Bit = { b, est };
  }

  let firmaDialogo = "", ultimoTexto = "", escribiendo = null, eleccionDesdeLienzo = false;
  let ultFirmaSecretos = "";
  const botonesSecretos = {};

  const TODAS_SALAS_IDS = SALAS.map((s) => s.id);
  function salasVisiblesCamara() {
    if (cam.salaActiva && SALA_POR_ID[cam.salaActiva]) return [cam.salaActiva];
    if (cam.modo === "todo") return TODAS_SALAS_IDS;
    const { vw, vh } = tamVentana();
    const z = Math.max(0.1, cam.zoom);
    const halfW = (vw / 2) / z, halfH = (vh / 2) / z;
    const vx0 = cam.cx - halfW, vx1 = cam.cx + halfW;
    const vy0 = cam.cy - halfH, vy1 = cam.cy + halfH;
    const vis = [];
    for (let i = 0; i < SALAS.length; i++) {
      const s = SALAS[i];
      const sx0 = s.x * TS, sx1 = (s.x + s.w) * TS;
      const sy0 = s.y * TS, sy1 = (s.y + s.h) * TS;
      if (sx1 >= vx0 && sx0 <= vx1 && sy1 >= vy0 && sy0 <= vy1) vis.push(s.id);
    }
    if (vis.length) return vis;
    let mejorId = SALAS[0].id, mejorD = 1e9;
    for (let i = 0; i < SALAS.length; i++) {
      const s = SALAS[i];
      const d = Math.hypot((s.x + s.w / 2) * TS - cam.cx, (s.y + s.h / 2) * TS - cam.cy);
      if (d < mejorD) { mejorD = d; mejorId = s.id; }
    }
    return [mejorId];
  }

  function pintarPanelSecretos() {
    const cuenta = $("secretos-cuenta");
    const cont = $("secretos-lista");
    if (!cuenta || !cont) return;
    cuenta.textContent = T("Secretos encontrados: " + secretosEncontrados.size + " de " + SECRETOS.length);
    const visIds = salasVisiblesCamara();
    const firma = visIds.join(",") + "|" + secretosEncontrados.size + "|" + (seleccion || "");
    if (firma === ultFirmaSecretos) return;
    ultFirmaSecretos = firma;
    cont.replaceChildren();
    for (const k in botonesSecretos) delete botonesSecretos[k];
    for (let i = 0; i < visIds.length; i++) {
      const listaS = SECRETOS_POR_SALA[visIds[i]];
      if (!listaS) continue;
      const sala = SALA_POR_ID[visIds[i]];
      for (let j = 0; j < listaS.length; j++) {
        const sc = listaS[j];
        const btn = document.createElement("button");
        const enc = secretosEncontrados.has(sc.id);
        const sel = seleccion === "Secreto:" + sc.id;
        btn.type = "button";
        btn.className = "secreto-btn" + (enc ? " encontrado" : "");
        btn.textContent = T(sc.nombre);
        btn.title = T(sala ? sala.nombre : sc.nombre);
        btn.setAttribute("aria-pressed", String(sel));
        btn.setAttribute("aria-label", T(sc.nombre) + (sala ? ", " + T(sala.nombre) : "") + (enc ? " (" + T("encontrado") + ")" : ""));
        btn.addEventListener("click", () => activarSecreto(sc, false));
        cont.append(btn);
        botonesSecretos[sc.id] = btn;
      }
    }
  }

  function activarSecreto(sc, desdeLienzo) {
    if (!sc) return;
    if (!secretosEncontrados.has(sc.id)) {
      secretosEncontrados.add(sc.id);
      guardarSecretos();
    }
    clearTimeout(sc.relojReduce);
    sc.anim = 1.8;
    if (reduce) {
      sc.relojReduce = setTimeout(() => {
        sc.anim = 0;
        dibujar(0);
      }, 1800);
    }
    seleccion = "Secreto:" + sc.id;
    eleccionDesdeLienzo = Boolean(desdeLienzo);
    roberNotaEntrega = false;
    cam.siguiendo = false;
    ultimoTexto = "";
    if (!desdeLienzo) {
      cam.siguiendoBit = false;
      cam.modo = "libre";
      cam.salaActiva = sc.salaId;
      irACamara(sc.cx, sc.cy, zoomSala(SALA_POR_ID[sc.salaId]), reduce);
      if (botonesSalas[sc.salaId]) asegurarBotonSalaVisible(botonesSalas[sc.salaId]);
    }
    pintarEquipo(); pintarBarraSalas(); pintarPanelSecretos(); pintarDialogo(true);
    if (reduce) dibujar(0);
  }

  function elegir(id, desdeLienzo) {
    seleccion = seleccion === id ? null : id;
    eleccionDesdeLienzo = seleccion ? Boolean(desdeLienzo) : false;
    if (seleccion !== "Rober") roberNotaEntrega = false;
    if (seleccion && porId[seleccion]) marcarVisto(seleccion);
    const obj = objetivoSeguible();
    if (!obj) cam.siguiendo = false;
    if (seleccion && !desdeLienzo && obj) {
      if (seleccion !== "Bit") cam.siguiendoBit = false;
      centrarEnObjetivo(obj, reduce);
    }
    pintarEquipo(); pintarBarraSalas(); pintarPanelSecretos(); pintarDialogo(true);
    if (reduce) dibujar(0);
  }
  $("dlg-cerrar").addEventListener("click", () => {
    const id = seleccion;
    const desdeLienzo = eleccionDesdeLienzo;
    seleccion = null;
    eleccionDesdeLienzo = false;
    roberNotaEntrega = false;
    cam.siguiendo = false;
    pintarEquipo(); pintarBarraSalas(); pintarPanelSecretos(); pintarDialogo(true);
    if (desdeLienzo) {
      if (visor) visor.focus({ preventScroll: true });
    } else if (id && id.startsWith("Secreto:") && botonesSecretos[id.slice(8)]) {
      botonesSecretos[id.slice(8)].focus({ preventScroll: true });
    } else if (id && filas[id]) {
      filas[id].b.focus({ preventScroll: true });
    }
    if (reduce) dibujar(0);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && seleccion) $("dlg-cerrar").click(); });

  function pintarGatoUI() {
    if (!filas.Bit) return;
    const f = filas.Bit;
    f.est.className = "est libre";
    f.est.textContent = "";
    f.est.title = T(cortoGato());
    f.b.setAttribute("aria-pressed", String(seleccion === "Bit"));
    f.b.setAttribute("aria-label", T("Bit, el gato") + ": " + T(textoGato()));
    if (seleccion === "Bit") pintarDialogo(false);
  }
  function pintarEquipo() {
    for (const a of actores) {
      const e = estadoDe(a.p.id), f = filas[a.p.id];
      const xp = xpDe(a.p.id);
      const enBano = !reduce && estaOcultoEnBano(a);
      f.est.className = "est " + e.visible;
      f.est.textContent = "";
      f.est.title = T(enBano ? "En el baño" : ESTADOS[e.visible]);
      if (f.sub) {
        f.sub.textContent = enBano ? T("En el baño") : "";
        f.sub.hidden = !enBano;
      }
      f.b.setAttribute("aria-pressed", String(seleccion === a.p.id));
      f.b.setAttribute("aria-label", a.p.id + ", " + T(a.p.depto) + ": " + T(enBano ? "En el baño" : ESTADOS[e.visible]));
    }
    pintarGatoUI();
  }
  function etiquetaActividadSala(a, estadoVis) {
    if (estaOcultoEnBano(a)) return "En los baños";
    const andando = a.ruta.length > 0;
    const cs = casilla(a);
    const sAct = salaEn(cs.x, cs.y);
    const enPas = enPasillo(cs.x, cs.y);
    if (!reduce && a.p.id === "Rober" && roberRonda.activa) {
      return sAct ? "De ronda · " + enZona(sAct) : "De ronda por la oficina";
    }
    if (!reduce && esVidaLibre(estadoVis)) {
      if (a.actividad === "bano") {
        return andando ? "De camino a los baños" : "En los baños";
      }
      if (a.actividad === "puestoLibre") {
        return andando ? "De camino al puesto libre" : "En el puesto libre";
      }
      if (a.actividad === "comer") {
        if (a.comida && a.comida.esCompra && a.comida.tipoCompra === "cafe") {
          return andando ? "De camino al comedor del castillo" : "Tomando un café · En el comedor del castillo";
        }
        return andando ? "De camino al comedor del castillo" : "En el comedor del castillo";
      }
      if (a.actividad === "masaje") return andando ? "De camino al sillón de masaje" : "En el sillón de masaje · En la zona de descanso";
      if (a.actividad === "sofa") return andando ? "De camino al sofá" : "En el sofá · En la zona de descanso";
      if (a.actividad === "bebidas") return andando ? "De camino a la máquina de bebidas" : "Comprando un refresco · En la zona de descanso";
      if (a.actividad === "snacks") return andando ? "De camino a la máquina de snacks" : "Comprando un tentempié · En la zona de descanso";
      if (a.actividad === "recreativa") return andando ? "De camino a la recreativa" : "Jugando a la recreativa · En la zona de descanso";
      if (a.actividad === "chimenea") return andando ? "De camino a la chimenea" : "Al calor de la chimenea · En el comedor del castillo";
      if (a.actividad === "visitarSala" && a.visitaSala) {
        if (andando) return "De camino " + aZona(a.visitaSala);
        return enZona(a.visitaSala);
      }
      if (a.actividad === "charla") {
        if (andando) {
          const sDest = a.destino ? salaEn(a.destino.tx, a.destino.ty) : null;
          return sDest ? "De camino " + aZona(sDest) : "De camino a charlar";
        }
        return sAct ? "Charlando · " + enZona(sAct) : "Charlando en el pasillo";
      }
      if (a.actividad === "paseo") {
        if (enPas) return "Paseando por el pasillo";
        if (sAct) return enZona(sAct);
        return "Paseando por el pasillo";
      }
      if (a.actividad === "cafe") return andando ? "De camino a la cafetera" : "En el comedor del castillo";
      if (a.actividad === "agua") return andando ? "De camino a la fuente" : "En la zona de descanso";
      if (a.actividad === "puf") return andando ? "De camino al puf" : "En la zona de descanso";
      if (a.actividad === "picar") return andando ? "De camino al vending" : "En la zona de descanso";
      if (a.actividad === "ventana") {
        if (andando) return "De camino a la cristalera";
        return sAct ? "Mirando por la cristalera · " + enZona(sAct) : "Mirando por la cristalera";
      }
      if (a.actividad === "sitio") {
        return andando ? "De camino a su puesto" : "En la zona de puestos";
      }
    }
    if (!reduce && a.actividad === "cafeTrabajo") return andando ? "De camino a la cafetera" : "En el comedor del castillo";
    if (!reduce && andando && a.destino) {
      if (a.destino.clave === "sitio") return "De camino a su puesto";
      const sDest = salaEn(a.destino.tx, a.destino.ty);
      if (sDest) return "De camino " + aZona(sDest);
    }
    if (sAct) return enZona(sAct);
    if (enPas) return esVidaLibre(estadoVis) ? "Paseando por el pasillo" : "Por el pasillo";
    return "";
  }
  function pintarDialogo(forzar) {
    const caja = $("dialogo");
    if (!seleccion) {
      clearInterval(escribiendo);
      caja.hidden = true;
      caja.classList.remove("arriba");
      firmaDialogo = "";
      ultimoTexto = "";
      $("dlg-sr").textContent = "";
      return;
    }
    let quien, texto, meta, srQuien;
    if (seleccion === "Bit") {
      quien = "Bit, el gato";
      srQuien = "Bit, el gato";
      texto = textoGato();
      meta = metaGato();
    } else if (seleccion === "Bicho") {
      const ab = incidentesAbiertos();
      quien = "Bicho del bug";
      srQuien = "Bicho del bug";
      texto = "Un fallo abierto. Rober ya lo tiene apuntado";
      meta = ab !== null ? (ab === 1 ? "1 fallo abierto" : ab + " fallos abiertos") : "Incidencia abierta";
    } else if (seleccion === "BichoAmbiente") {
      quien = "Bicho de la oficina";
      srQuien = "Bicho de la oficina";
      texto = "Un bicho curioso de la oficina. No cuenta como fallo.";
      meta = "Visitante de la oficina";
    } else if (seleccion === "Tarro") {
      const ab = incidentesAbiertos();
      quien = porId.Rober ? porId.Rober.p.id + " · " + porId.Rober.p.depto : "Rober · Vigilancia";
      srQuien = "Rober";
      texto = "El tarro donde Rober guarda los bichos que le trae Bit.";
      meta = ab !== null ? (ab === 1 ? "1 fallo abierto en total" : ab + " fallos abiertos en total") : "Tarro de bichos";
    } else if (seleccion === "Planta") {
      const sem = datosSemana();
      if (!sem) { seleccion = null; pintarDialogo(true); return; }
      quien = "Planta de la semana";
      srQuien = "Planta de la semana";
      texto = "Esta semana se han fusionado " + sem.total + " cambios";
      meta = sem.etiqueta;
    } else if (seleccion === "Pizarra") {
      const props = propuestasActivas();
      if (!props.length) { seleccion = null; pintarDialogo(true); return; }
      quien = "Pizarra de Inés";
      srQuien = "Pizarra de Inés";
      texto = "Ideas en la pizarra:\n" + props.map((p) => "· " + p).join("\n");
      meta = props.length + (props.length === 1 ? " propuesta abierta" : " propuestas abiertas");
    } else if (seleccion === "Robot") {
      quien = "Robot de limpieza";
      srQuien = "Robot de limpieza";
      texto = textoRobot();
      meta = metaRobot();
    } else if (seleccion.startsWith("Secreto:")) {
      const sc = SECRETO_POR_ID[seleccion.slice(8)];
      if (!sc) { seleccion = null; pintarDialogo(true); return; }
      const sSec = SALA_POR_ID[sc.salaId];
      quien = sc.nombre;
      srQuien = sc.nombre;
      texto = sc.texto;
      meta = (sSec ? sSec.nombre + " · " : "") + "Secretos encontrados: " + secretosEncontrados.size + " de " + SECRETOS.length;
    } else {
      const a = porId[seleccion], e = estadoDe(seleccion);
      if (!a) { seleccion = null; pintarDialogo(true); return; }
      quien = a.p.id + " · " + a.p.depto;
      srQuien = a.p.id;
      const propsInes = a.p.id === "Inés" && !e.bocadillo ? propuestasActivas() : [];
      if (propsInes.length) {
        texto = "Ideas en la pizarra:\n" + propsInes.map((p) => "· " + p).join("\n");
      } else {
        texto = e.estado === "trabajando" ? TRABAJANDO : PRESENTACION[a.p.id];
      }
      if (a.p.id === "Rober" && roberNotaEntrega) {
        texto += "\nBit me ha traído un bicho. Ya lo tengo apuntado";
      }
      const actSala = !(disco.activa && a.metaDisco) && !(cumpleFiesta.activa && a.metaCumple) ? etiquetaActividadSala(a, e.estado) : "";
      meta = ESTADOS[e.visible]
        + (e.tarea && (e.bocadillo || propsInes.length) ? " · " + e.tarea : "")
        + (e.bocadillo && e.hora ? " · " + hace(e.hora) : "")
        + (actSala ? " · " + actSala : "");
    }
    quien = T(quien); srQuien = T(srQuien); texto = T(texto); meta = T(meta);
    actualizarPosicionDialogo();
    const firma = JSON.stringify([seleccion, texto, meta]);
    if (!forzar && firma === firmaDialogo) return;
    firmaDialogo = firma;
    caja.hidden = false;
    $("dlg-quien").textContent = quien;
    $("dlg-meta").textContent = meta;
    const claveTexto = seleccion + "\0" + texto;
    if (claveTexto === ultimoTexto) return;
    ultimoTexto = claveTexto;
    $("dlg-sr").textContent = srQuien + ": " + texto.replace(/\n/g, " ");
    const p = $("dlg-texto");
    clearInterval(escribiendo);
    if (reduce) { p.textContent = texto; return; }
    let i = 0; p.textContent = "";
    escribiendo = setInterval(() => { i += 2; p.textContent = texto.slice(0, i); if (i >= texto.length) clearInterval(escribiendo); }, 22);
  }

  function objetoEn(x, y) {
    let mejor = null, d = 1e9;
    if (x >= gato.x - 10 && x <= gato.x + 10 && y >= gato.y - 16 && y <= gato.y + 4) {
      d = Math.abs(gato.y - 6 - y) + Math.abs(gato.x - x);
      mejor = "Bit";
    }
    if (!mejor && x >= TARRO_POS.x - 2 && x <= TARRO_POS.x + TARRO_POS.w + 1 && y >= TARRO_POS.y - 1 && y <= TARRO_POS.y + TARRO_POS.h + 2) {
      return "Tarro";
    }
    for (const a of actores) {
      if (estaOcultoEnBano(a)) continue;
      if (x < a.x - 12 || x > a.x + 12 || y < a.y - 22 || y > a.y + 4) continue;
      const dd = Math.abs(a.y - 8 - y) + Math.abs(a.x - x);
      if (dd < d) { d = dd; mejor = a.p.id; }
    }
    if (mejor) return mejor;
    if (x >= robot.x - 8 && x <= robot.x + 8 && y >= robot.y - 12 && y <= robot.y + 3) {
      return "Robot";
    }
    for (const b of bichos) {
      if (x >= b.x - 8 && x <= b.x + 8 && y >= b.y - 11 && y <= b.y + 3) return b.ambiente ? "BichoAmbiente" : "Bicho";
    }
    if (datosSemana()) {
      const px0 = PLANTA_SEM_POS.x * TS, pBase = (PLANTA_SEM_POS.y + 1) * TS;
      if (x >= px0 && x <= px0 + 18 && y >= pBase - 26 && y <= pBase + 2) return "Planta";
    }
    if (propuestasActivas().length) {
      const pizX0 = PIZARRA_POS.x * TS, pizX1 = (PIZARRA_POS.x + PIZARRA_POS.w) * TS;
      const pizY1 = (PIZARRA_POS.y + 1) * TS, pizY0 = pizY1 - SPR.pizarra.height;
      if (x >= pizX0 && x <= pizX1 && y >= pizY0 && y <= pizY1 - 2) return "Pizarra";
    }
    if (x >= RADIO_POS.x - 8 && x <= RADIO_POS.x + 8 && y >= RADIO_POS.y - 15 && y <= RADIO_POS.y) {
      return "Radio";
    }
    for (let i = 0; i < SECRETOS.length; i++) {
      const sc = SECRETOS[i];
      if (x >= sc.x0 && x <= sc.x1 && y >= sc.y0 && y <= sc.y1) return "Secreto:" + sc.id;
    }
    return null;
  }
  function clic(ev) {
    if (performance.now() < suprimirClicHasta) {
      suprimirClicHasta = 0;
      return;
    }
    const r = mapa.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H;
    // Tocar 7 veces seguidas el reloj de la pared activa el modo discoteca (útil en móvil)
    if (x >= RELOJ_POS.x - 10 && x <= RELOJ_POS.x + 10 && y >= RELOJ_POS.y - 9 && y <= RELOJ_POS.y + 9) {
      const ahora = performance.now();
      toquesReloj = ahora - ultimoToqueReloj <= 1800 ? toquesReloj + 1 : 1;
      ultimoToqueReloj = ahora;
      if (toquesReloj >= 7) {
        toquesReloj = 0;
        iniciarDiscoteca();
      }
      return;
    }
    toquesReloj = 0;
    const mejor = objetoEn(x, y);
    if (mejor === "Radio") alternarRadio();
    else if (mejor === "Bit") { acariciarGato(); elegir("Bit", true); }
    else if (mejor === "Robot") { tocarRobot(); elegir("Robot", true); }
    else if (mejor && mejor.startsWith("Secreto:")) {
      activarSecreto(SECRETO_POR_ID[mejor.slice(8)], true);
    }
    else if (mejor) elegir(mejor, true);
  }
  mapa.addEventListener("click", clic);
  mapa.addEventListener("mousemove", (ev) => {
    if (cam.arrastrando) return;
    const r = mapa.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H;
    if (tieneRaton && !reduce) {
      punteroMapa.dentro = true;
      punteroMapa.x = x;
      punteroMapa.y = y;
      punteroMapa.activo = true;
    }
    mapa.style.cursor = objetoEn(x, y) ? "pointer" : "";
  });
  mapa.addEventListener("mouseleave", () => {
    punteroMapa.dentro = false;
    punteroMapa.activo = false;
  });

  function pintarPanel() {
    if (parteLeido) $("actualizado").textContent = T(estado.actualizado ? "Último parte de Rober: " + hace(estado.actualizado) : "Hoy no ha llegado el parte de Rober, así que el equipo va por libre.");
    const gen = estado.rober === "trabajando" || Object.keys(estado.personas).length ? ["trabajando", "El equipo trabaja"] : estado.rober === "pausa" ? ["pausa", "En pausa"] : ["esperando", "El equipo descansa"];
    $("led-general").className = "led " + gen[0];
    $("texto-general").textContent = T(gen[1]);
    const n = estado.hoy.fusionados, sem = datosSemana();
    const deHoy = estado.actualizado && new Date(estado.actualizado).toDateString() === new Date().toDateString();
    $("c-fusionados").textContent = typeof n === "number" ? n : "—";
    $("l-fusionados").textContent = T(deHoy || !estado.actualizado ? "hoy" : "el último día");
    $("c-semana").textContent = sem ? sem.total : "—";
    pintarEquipo(); pintarInsignias(); pintarPanelSecretos(); pintarDialogo(false);
  }

  function procesarDatosNuevos(esSnapshot) {
    bloqueado[PLANTA_SEM_POS.y][PLANTA_SEM_POS.x] = !!datosSemana();
    sincronizarBichos(esSnapshot);
    if (esSnapshot) {
      revisarNiveles();
      const nIss = typeof estado.issuesNuevas === "number" && Number.isFinite(estado.issuesNuevas) ? estado.issuesNuevas : 0;
      const claveCart = (estado.actualizado || "snap-" + (++seqSnap)) + ":" + nIss;
      if (nIss > 0 && claveCart !== ultimaClaveCartero) {
        ultimaClaveCartero = claveCart;
        lanzarCartero();
      }
    }
    intentarPizza();
    revisarCumple();
    pintarInsignias();
  }

  // ---------------- Arranque ----------------
  let antes = performance.now(), idBucle = 0, aLaVista = true, pausada = false;
  function arrancar() {
    if (reduce || pausada || !aLaVista || idBucle) return;
    antes = performance.now();
    idBucle = requestAnimationFrame(bucle);
  }
  function parar() { cancelAnimationFrame(idBucle); idBucle = 0; }
  function bucle(ahora) {
    const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000)); // el primer fotograma puede llegar con hora anterior
    antes = ahora;
    for (let i = 0; i < VENDING_ANIM_LIST.length; i++) {
      const va = VENDING_ANIM_LIST[i];
      if (va.activa) {
        va.t += dt;
        if (va.t >= va.dur) va.activa = false;
      }
    }
    for (let i = 0; i < sillonCooldown.length; i++) {
      if (sillonCooldown[i] > 0) sillonCooldown[i] = Math.max(0, sillonCooldown[i] - dt);
    }
    for (let i = 0; i < puestoLibreCooldown.length; i++) {
      if (puestoLibreCooldown[i] > 0) puestoLibreCooldown[i] = Math.max(0, puestoLibreCooldown[i] - dt);
    }
    for (const a of actores) actualizar(a, dt);
    actualizarGato(dt);
    actualizarRobot(dt);
    actualizarSecretos(dt);
    actualizarObjetosCaidos(dt);
    actualizarNotasRadio(dt);
    actualizarDiscoteca(dt);
    actualizarFiesta(dt);
    actualizarCohete(dt);
    actualizarAvisos(dt);
    actualizarBichos(dt);
    actualizarVisitas(dt);
    actualizarPuertaCalle(dt);
    actualizarCumple(dt);
    actualizarCamara(dt);
    dibujar(ahora / 1000);
    idBucle = requestAnimationFrame(bucle);
  }
  if (reduce) {
    for (const a of actores) actualizar(a, 0);
    actualizarPuertaCalle(0);
    vistaInicial();
    dibujar(0);
  } else {
    vistaInicial();
    arrancar();
    new IntersectionObserver((es) => {
      aLaVista = es[es.length - 1].isIntersecting;
      if (aLaVista) arrancar(); else parar();
    }).observe($("lienzo"));
  }
  const btnPausa = $("btn-pausa");
  btnPausa.hidden = reduce; // con movimiento reducido la oficina ya está quieta
  btnPausa.addEventListener("click", () => {
    pausada = !pausada;
    btnPausa.setAttribute("aria-pressed", String(pausada));
    if (pausada) parar(); else arrancar();
  });

  const alCambiarTema = () => { if (reduce) dibujar(0); };
  if (mq.addEventListener) mq.addEventListener("change", alCambiarTema);
  new MutationObserver(alCambiarTema).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  let parteLeido = false;
  pintarPanel();
  setInterval(() => { intentarPizza(); revisarCumple(); pintarPanel(); }, 60000);

  // El parte: un JSON público que Rober deja en la rama oficina-datos al final de cada ronda
  async function pedirParte() {
    let d = null;
    try {
      const r = await fetch(DATOS, { cache: "no-cache" });
      if (r.ok) d = await r.json();
    } catch (e) { /* sin conexión: se queda el último parte */ }
    if (!d && parteLeido) return;
    parteLeido = true;
    const nuevo = leerParte(d);
    if (nuevo.actualizado && nuevo.actualizado === estado.actualizado) return;
    estado = nuevo;
    procesarDatosNuevos(true);
    pintarPanel();
    const n = estado.hoy.fusionados;
    if (typeof n === "number") {
      if (fusionadosVistos !== null && n > fusionadosVistos) iniciarFiesta();
      fusionadosVistos = n;
      try { localStorage.setItem("alffer-fusionados", String(n)); } catch (err) { /* sin almacenamiento */ }
    }
    if (reduce) { for (const a of actores) actualizar(a, 0); actualizarCamara(0); dibujar(0); }
  }
  pedirParte();
  setInterval(() => { if (!document.hidden) pedirParte(); }, 5 * 60000);
})();
