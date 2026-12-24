/* Decorados por época para la oficina en vivo (oficina.html).
   Se carga justo antes de oficina-viva.js. Dos capas: estación y fiesta (la fiesta va encima).
   Cada decorado vive aquí; oficina-viva.js solo llama a estos puntos. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.OV_EPOCAS = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Tabla de épocas del calendario (inicio y fin en MM-DD; admite rangos que cruzan el año).
  const EPOCAS = [
    { id: "navidad", capa: "fiesta", inicio: "12-01", fin: "01-06" },
    { id: "invierno", capa: "estacion", inicio: "12-21", fin: "03-19" },
    { id: "san-valentin", capa: "fiesta", inicio: "02-10", fin: "02-14" },
    { id: "primavera", capa: "estacion", inicio: "03-20", fin: "06-20" },
    { id: "dia-del-libro", capa: "fiesta", inicio: "04-19", fin: "04-23" },
    { id: "verano", capa: "estacion", inicio: "06-21", fin: "09-22" },
    { id: "otono", capa: "estacion", inicio: "09-23", fin: "12-20" },
    { id: "halloween", capa: "fiesta", inicio: "10-24", fin: "11-02" }
  ];

  // ---------------- Fechas y consulta pura de época ----------------
  function parsearFecha(entrada) {
    if (entrada instanceof Date) {
      return Number.isFinite(entrada.getTime()) ? entrada : null;
    }
    if (typeof entrada !== "string") return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(entrada.trim());
    if (!m) return null;
    const anio = Number(m[1]);
    const mes = Number(m[2]);
    const dia = Number(m[3]);
    if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
    const dt = new Date(anio, mes - 1, dia);
    if (dt.getFullYear() !== anio || dt.getMonth() !== mes - 1 || dt.getDate() !== dia) return null;
    return dt;
  }

  function aMesDia(dt) {
    return String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  }

  function enRango(mmdd, inicio, fin) {
    if (inicio <= fin) return mmdd >= inicio && mmdd <= fin;
    return mmdd >= inicio || mmdd <= fin;
  }

  function fechaDeUrl(search) {
    const q = typeof search === "string"
      ? search
      : (typeof location !== "undefined" && typeof location.search === "string" ? location.search : "");
    if (!q) return null;
    let raw = null;
    try {
      raw = new URLSearchParams(q).get("fecha");
    } catch (e) {
      return null;
    }
    return raw ? parsearFecha(raw) : null;
  }

  function claveDe(epoca) {
    if (!epoca) return "|";
    return (epoca.estacion || "") + "|" + (epoca.fiesta || "");
  }

  // ---------------- Utilidades de dibujo pixel art ----------------
  function px(g, c, x, y, w, h) {
    g.fillStyle = c;
    g.fillRect(x, y, w || 1, h || 1);
  }

  function lienzo(w, h, fn) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    fn(cv.getContext("2d"));
    return cv;
  }

  // ---------------- Decorado: Navidad (1 dic – 6 ene) ----------------
  const ABETO_FILAS = [
    ".......YY.......",
    "......yYYy......",
    ".......yy.......",
    "......oGgo......",
    ".....oG1ggo.....",
    "....oGgg2ggo....",
    ".....oGgggo.....",
    "...oG3ggggggo...",
    "..oGgggggg4ggo..",
    "....oGgggggo....",
    "..oG5ggggggggo..",
    ".oGgggg6ggg7ggo.",
    "..oooggggggooo..",
    ".......Tt......."
  ];

  const CORONA_FILAS = [
    "...oRrrRo...",
    "..ogryyrgo..",
    ".oGgRooRggo.",
    "oGgo....oGgo",
    "ogro....oggo",
    "oggo....orgo",
    "oggo....oggo",
    "oygo....ogyo",
    ".oggooooggo.",
    "..oggrgggo..",
    "...oooooo..."
  ];

  // Perfil de caída suave de la guirnalda (32 px por vano de cristalera, y=27..29: siempre por debajo de los pósters)
  const GUIRNALDA_Y = [
    27, 27, 27, 28, 28, 28, 28, 29,
    29, 29, 29, 29, 29, 29, 29, 29,
    29, 29, 29, 29, 29, 29, 29, 29,
    29, 28, 28, 28, 28, 27, 27, 27
  ];
  const GUIRNALDA_DX = [6, 16, 26];
  const GUIRNALDA_COLS = [
    { on: "#ffe47a", off: "#9e7d2c", glow: "rgba(255,228,122,0.22)" },
    { on: "#ff5c66", off: "#8f2934", glow: "rgba(255,110,120,0.20)" },
    { on: "#fff6d6", off: "#8c96a6", glow: "rgba(255,246,214,0.20)" }
  ];

  let sprAbetos = null;
  let sprCorona = null;

  function hacerSpriteAbeto(modo) {
    // modo: "quieto" (todas encendidas para reduce), "a" o "b" (alternancia <= 2 cambios/s)
    const onA = modo === "quieto" || modo === "a";
    const onB = modo === "quieto" || modo === "b";
    const pal = {
      o: "#14331d",
      g: "#215930",
      G: "#3b8a4b",
      Y: "#fff8dc",
      y: "#f2c230",
      T: "#7a5232",
      t: "#52341e",
      "1": onA ? "#ffe46b" : "#a88428",
      "2": onB ? "#ff5964" : "#942934",
      "3": onA ? "#fff8dc" : "#8b9ea3",
      "4": onB ? "#ffe46b" : "#a88428",
      "5": onA ? "#ff5964" : "#942934",
      "6": onB ? "#fff8dc" : "#8b9ea3",
      "7": onA ? "#ffe46b" : "#a88428"
    };
    return lienzo(16, 26, (g) => {
      for (let y = 0; y < ABETO_FILAS.length; y++) {
        const fila = ABETO_FILAS[y];
        for (let x = 0; x < 16; x++) {
          const c = pal[fila[x]];
          if (c) px(g, c, x, y);
        }
      }
      // Mismo macetero alto cerámica grafito-marfil que plantaAlta
      px(g, "#232a38", 3, 14, 10, 12);
      px(g, "#e6edf5", 4, 15, 8, 10);
      px(g, "#ffffff", 5, 15, 2, 10);
      px(g, "#94a6bd", 4, 15, 8, 2);
      px(g, "#596a82", 4, 24, 8, 1);
    });
  }

  function obtenerSpritesAbeto() {
    if (!sprAbetos) {
      sprAbetos = {
        quieto: hacerSpriteAbeto("quieto"),
        a: hacerSpriteAbeto("a"),
        b: hacerSpriteAbeto("b")
      };
    }
    return sprAbetos;
  }

  function obtenerSpriteCorona() {
    if (!sprCorona) {
      const pal = {
        o: "#163820",
        g: "#235c32",
        G: "#3b8c4c",
        r: "#c92a3e",
        R: "#f04d5e",
        y: "#ffe46b"
      };
      sprCorona = lienzo(12, 11, (g) => {
        for (let y = 0; y < CORONA_FILAS.length; y++) {
          const fila = CORONA_FILAS[y];
          for (let x = 0; x < 12; x++) {
            const c = pal[fila[x]];
            if (c) px(g, c, x, y);
          }
        }
      });
    }
    return sprCorona;
  }

  function esPlantaAbeto(m, mapa) {
    if (!m || !mapa) return false;
    const r = mapa.MOSTRADOR_RECEP;
    if (r && m.y === r.y && (m.x === r.x - 1 || m.x === r.x + r.w)) return true;
    const d = mapa.SALA_DESCANSO;
    if (d && m.y === d.y0 && (m.x === d.x0 || m.x === d.x1)) return true;
    return false;
  }

  function spritePlantaNavidad(m, mapa, t, reduce) {
    if (!esPlantaAbeto(m, mapa)) return null;
    const sprs = obtenerSpritesAbeto();
    if (reduce) return sprs.quieto;
    // Máximo 1,5 cambios por segundo (<= 2/s)
    const fase = Math.floor(t * 1.5 + (m.x + m.y) * 0.5) & 1;
    return fase === 0 ? sprs.a : sprs.b;
  }

  function dibujarFondoNavidad(g, mapa) {
    // 3 calcetines colgados en el dintel de la chimenea del comedor (por encima de las llamas)
    const ch = mapa && mapa.COMEDOR_CHIMENEA;
    if (!ch) return;
    const TS = mapa.TS;
    const chX = ch.x * TS;
    const chY = ch.y * TS;
    const calcetines = [
      { dx: 4, cuerpo: "#b8293d", luz: "#d94356", detalle: "#f2c230" },
      { dx: 13, cuerpo: "#236339", luz: "#36854f", detalle: "#d94356" },
      { dx: 22, cuerpo: "#b8293d", luz: "#d94356", detalle: "#f2c230" }
    ];
    for (let i = 0; i < calcetines.length; i++) {
      const c = calcetines[i];
      const sx = chX + c.dx;
      const sy = chY - 7;
      px(g, "#2a1f24", sx + 1, sy, 4, 1);
      px(g, "#2a1f24", sx, sy + 1, 1, 4);
      px(g, "#2a1f24", sx + 4, sy + 1, 1, 3);
      px(g, "#2a1f24", sx + 5, sy + 4, 1, 2);
      px(g, "#2a1f24", sx + 1, sy + 5, 1, 1);
      px(g, "#2a1f24", sx + 2, sy + 6, 3, 1);
      // Puño crema
      px(g, "#f5efe0", sx + 1, sy + 1, 2, 1);
      px(g, "#d9cfc0", sx + 3, sy + 1, 1, 1);
      // Caña y pie
      px(g, c.cuerpo, sx + 1, sy + 2, 3, 2);
      px(g, c.luz, sx + 1, sy + 2, 1, 2);
      px(g, c.detalle, sx + 2, sy + 3, 1, 1);
      px(g, c.cuerpo, sx + 1, sy + 4, 4, 1);
      px(g, c.cuerpo, sx + 2, sy + 5, 3, 1);
      px(g, c.detalle, sx + 4, sy + 4, 1, 2);
    }
  }

  function dibujarCristalNavidad(g, mapa, noche, t, reduce) {
    // Guirnalda de luces por el borde inferior de la cristalera superior (y=27..31), sin tapar los pósters (y=12..26)
    const TS = mapa.TS;
    const W = mapa.W;
    const paso = reduce ? 0 : (Math.floor(t * 1.5) & 1);
    const xMin = TS;
    const xMax = W - TS;

    for (let bx = 0; bx < W; bx += 32) {
      for (let dx = 0; dx < 32; dx++) {
        const wx = bx + dx;
        if (wx < xMin || wx >= xMax) continue;
        const wy = GUIRNALDA_Y[dx];
        px(g, "#1d3b28", wx, wy, 1, 1);
        if ((dx & 3) === 1) px(g, "#2b5c38", wx, wy + 1, 1, 1);
      }
    }

    let idx = 0;
    for (let bx = 0; bx < W; bx += 32) {
      for (let k = 0; k < GUIRNALDA_DX.length; k++) {
        const dx = GUIRNALDA_DX[k];
        const wx = bx + dx;
        idx++;
        if (wx < xMin + 1 || wx > xMax - 3) continue;
        const wy = GUIRNALDA_Y[dx] + 1;
        const col = GUIRNALDA_COLS[idx % GUIRNALDA_COLS.length];
        const encendida = reduce ? true : (((idx + paso) & 1) === 0);
        px(g, encendida ? col.on : col.off, wx, wy, 2, 2);
        if (encendida) px(g, "#ffffff", wx, wy, 1, 1);
      }
    }
  }

  function dibujarPuertaNavidad(g, mapa) {
    // Corona centrada en la puerta de la calle (PUERTA_CALLE)
    const p = mapa && mapa.PUERTA_CALLE;
    if (!p) return;
    const TS = mapa.TS;
    g.drawImage(obtenerSpriteCorona(), p.x0 * TS + 10, p.y * TS + 2);
  }

  function dibujarLuzNocheNavidad(g, mapa, t, reduce) {
    // Resplandor cálido suave en la guirnalda y los 4 abetos en modo oscuro
    const TS = mapa.TS;
    const W = mapa.W;
    const paso = reduce ? 0 : (Math.floor(t * 1.5) & 1);
    const xMin = TS;
    const xMax = W - TS;
    let idx = 0;
    for (let bx = 0; bx < W; bx += 32) {
      for (let k = 0; k < GUIRNALDA_DX.length; k++) {
        const dx = GUIRNALDA_DX[k];
        const wx = bx + dx;
        idx++;
        if (wx < xMin + 1 || wx > xMax - 3) continue;
        const encendida = reduce ? true : (((idx + paso) & 1) === 0);
        if (!encendida) continue;
        const wy = GUIRNALDA_Y[dx] + 1;
        const col = GUIRNALDA_COLS[idx % GUIRNALDA_COLS.length];
        g.fillStyle = col.glow;
        g.fillRect(wx - 1, Math.max(28, wy - 1), 4, 4);
      }
    }

    const r = mapa.MOSTRADOR_RECEP;
    const d = mapa.SALA_DESCANSO;
    const abetos = [];
    if (r) abetos.push([r.x - 1, r.y], [r.x + r.w, r.y]);
    if (d) abetos.push([d.x0, d.y0], [d.x1, d.y0]);
    g.fillStyle = "rgba(255,224,128,0.16)";
    for (let i = 0; i < abetos.length; i++) {
      const ax = abetos[i][0] * TS;
      const ay = (abetos[i][1] + 1) * TS - 26;
      g.fillRect(ax + 1, ay, 14, 14);
    }
  }

  // Registro de decorados con dibujo implementado (lo que no está aquí devuelve null en epocaDe)
  const DECORADOS = {
    navidad: {
      fondo: dibujarFondoNavidad,
      cristal: dibujarCristalNavidad,
      puerta: dibujarPuertaNavidad,
      plantaAlta: spritePlantaNavidad,
      luzNoche: dibujarLuzNocheNavidad
    }
  };

  function epocaDe(fecha) {
    const res = { estacion: null, fiesta: null };
    const dt = parsearFecha(fecha);
    if (!dt) return res;
    const mmdd = aMesDia(dt);
    for (let i = 0; i < EPOCAS.length; i++) {
      const ep = EPOCAS[i];
      if (res[ep.capa] !== null) continue;
      if (!Object.prototype.hasOwnProperty.call(DECORADOS, ep.id)) continue;
      if (enRango(mmdd, ep.inicio, ep.fin)) res[ep.capa] = ep.id;
    }
    return res;
  }

  function capasDe(epoca) {
    const out = [];
    if (!epoca) return out;
    if (epoca.estacion && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.estacion)) {
      out.push(DECORADOS[epoca.estacion]);
    }
    if (epoca.fiesta && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.fiesta)) {
      out.push(DECORADOS[epoca.fiesta]);
    }
    return out;
  }

  function dibujarFondo(g, epoca, mapa, noche) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].fondo) capas[i].fondo(g, mapa, noche);
    }
  }

  function dibujarCristal(g, epoca, mapa, noche, t, reduce) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].cristal) capas[i].cristal(g, mapa, noche, t, reduce);
    }
  }

  function dibujarPuerta(g, epoca, mapa, noche, apertura) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].puerta) capas[i].puerta(g, mapa, noche, apertura);
    }
  }

  function plantaAltaSprite(epoca, m, mapa, t, reduce) {
    if (!epoca) return null;
    // La fiesta va encima de la estación
    if (epoca.fiesta && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.fiesta) && DECORADOS[epoca.fiesta].plantaAlta) {
      const spr = DECORADOS[epoca.fiesta].plantaAlta(m, mapa, t, reduce);
      if (spr) return spr;
    }
    if (epoca.estacion && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.estacion) && DECORADOS[epoca.estacion].plantaAlta) {
      const spr = DECORADOS[epoca.estacion].plantaAlta(m, mapa, t, reduce);
      if (spr) return spr;
    }
    return null;
  }

  function dibujarLuzNoche(g, epoca, mapa, t, reduce) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].luzNoche) capas[i].luzNoche(g, mapa, t, reduce);
    }
  }

  return {
    EPOCAS,
    parsearFecha,
    enRango,
    epocaDe,
    fechaDeUrl,
    claveDe,
    dibujarFondo,
    dibujarCristal,
    dibujarPuerta,
    plantaAltaSprite,
    dibujarLuzNoche
  };
});
