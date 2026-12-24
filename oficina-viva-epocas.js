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

  // Gorro (16x8): las dos últimas filas caen sobre el pelo; la punta y el pompón, hacia un lado.
  const GORRO_ALTO = 4; // píxeles que sobresale por encima de la cabeza
  const GORRO_FRENTE = [
    "......oooo......",
    "....ooRRrroo....",
    "...oRRrrrrrroo..",
    "...oRrrrrrrdoWo.",
    "..oRrrrrrrrdWWWo",
    "..orrrrrrrrdoWo.",
    ".oWWWWWWWWWWWWo.",
    ".owwwwwwwwwwwwo."
  ];
  const GORRO_LADO = [
    "......ooooo.....",
    ".....oRRrrroo...",
    "....oRrrrrrrroo.",
    "...oRrrrrrrddoWo",
    "...oRrrrrrrrdWWW",
    "...orrrrrrrrdoWo",
    "..oWWWWWWWWWWWo.",
    "..owwwwwwwwwwwo."
  ];
  const GORRO_PAL = { o: "#2a1f24", R: "#ee5561", r: "#cf2f40", d: "#9c2030", W: "#ffffff", w: "#d8dfe8" };

  // Árbol grande de recepción (44x62), con la base en dos casillas
  const ARBOL_W = 44;
  const ARBOL_H = 62;
  // Pisos: fila de inicio, fila de fin, medio ancho arriba y abajo
  const ARBOL_PISOS = [[7, 19, 1, 9], [15, 30, 4, 13], [25, 42, 6, 17], [36, 53, 9, 20]];
  const ARBOL_LUCES = [
    [21, 12], [18, 17], [25, 18], [16, 24], [22, 22], [28, 25], [12, 31], [19, 30], [26, 32], [32, 34],
    [9, 41], [16, 38], [23, 40], [30, 42], [35, 46], [6, 50], [13, 47], [20, 49], [27, 50], [33, 52]
  ];
  const ARBOL_BOLAS = [[22, 15, 0], [14, 27, 1], [26, 28, 2], [21, 35, 0], [30, 38, 1], [11, 37, 2], [18, 44, 1], [27, 46, 0], [9, 46, 0], [35, 50, 2], [15, 51, 2]];

  let sprGorros = null;
  let sprArbol = null;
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

  function pintarFilas(g, filas, pal, espejo) {
    for (let y = 0; y < filas.length; y++) {
      for (let x = 0; x < 16; x++) {
        const c = pal[filas[y][espejo ? 15 - x : x]];
        if (c) px(g, c, x, y);
      }
    }
  }

  function dibujarGorroNavidad(g, x, y, dir) {
    if (!sprGorros) {
      const hacer = (filas, espejo) => lienzo(16, 8, (c) => pintarFilas(c, filas, GORRO_PAL, espejo));
      sprGorros = {
        down: hacer(GORRO_FRENTE, false),
        up: hacer(GORRO_FRENTE, true),
        left: hacer(GORRO_LADO, false),
        right: hacer(GORRO_LADO, true)
      };
    }
    g.drawImage(sprGorros[dir] || sprGorros.down, x, y - GORRO_ALTO);
  }

  function hacerSpriteArbol(modo) {
    // modo: "quieto" (todas encendidas para reduce), "a" o "b"
    return lienzo(ARBOL_W, ARBOL_H, (g) => {
      const cx = ARBOL_W / 2;
      // Tronco y base
      px(g, "#3d2616", cx - 3, 52, 6, 8);
      px(g, "#6b4527", cx - 2, 52, 2, 7);
      px(g, "#2a1f24", cx - 8, 56, 16, 6);
      px(g, "#a32638", cx - 7, 57, 14, 4);
      px(g, "#cf3b4c", cx - 7, 57, 14, 1);
      px(g, "#f2c230", cx - 1, 57, 2, 4);
      // Ramas, de abajo arriba para que cada piso tape al siguiente
      for (let i = ARBOL_PISOS.length - 1; i >= 0; i--) {
        const [y0, y1, a0, a1] = ARBOL_PISOS[i];
        for (let y = y0; y <= y1; y++) {
          const m = Math.round(a0 + (a1 - a0) * (y - y0) / (y1 - y0));
          px(g, "#14331d", cx - m - 1, y, m * 2 + 2, 1);
          px(g, "#215930", cx - m, y, m * 2, 1);
          px(g, "#2f7440", cx - m, y, Math.max(1, m - 1), 1);
          if ((y - y0) % 4 === 1 && m > 3) px(g, "#46995a", cx - m + 1, y, Math.max(1, m >> 1), 1);
        }
        // Borde inferior en picos
        for (let x = -a1; x < a1; x++) {
          const pico = Math.abs(x) % 5;
          if (pico < 3) px(g, "#1a4526", cx + x, y1 + 1, 1, 1);
          if (pico === 1) px(g, "#14331d", cx + x, y1 + 2, 1, 1);
        }
      }
      // Espumillón: una curva dorada por piso
      const curvas = [[17, 7], [28, 11], [40, 15], [51, 18]];
      for (const [cy, m] of curvas) {
        for (let x = -m; x <= m; x++) {
          const cae = Math.round(3 * (1 - (x * x) / (m * m)));
          px(g, (x & 1) ? "#f2c230" : "#ffe88a", cx + x, cy - 3 + cae, 1, 1);
        }
      }
      const bolas = [["#d93b4c", "#ff9aa3"], ["#4f8fdc", "#b9dcff"], ["#e9e4f5", "#ffffff"]];
      for (const [x, y, c] of ARBOL_BOLAS) {
        px(g, bolas[c][0], x, y, 3, 3);
        px(g, bolas[c][1], x, y, 1, 1);
      }
      const luces = [["#ffe46b", "#a88428"], ["#ff7580", "#942934"], ["#ffffff", "#8b9ea3"]];
      ARBOL_LUCES.forEach(([x, y], i) => {
        const on = modo === "quieto" || (i & 1) === (modo === "a" ? 0 : 1);
        px(g, luces[i % 3][on ? 0 : 1], x, y, 2, 2);
        if (on) px(g, "#ffffff", x, y, 1, 1);
      });
      // Estrella
      px(g, "#b8860f", cx - 1, 0, 2, 9);
      px(g, "#b8860f", cx - 5, 3, 10, 2);
      px(g, "#ffd84a", cx - 4, 3, 8, 2);
      px(g, "#ffd84a", cx - 1, 1, 2, 7);
      px(g, "#ffd84a", cx - 3, 5, 6, 2);
      px(g, "#fff8dc", cx - 1, 3, 2, 2);
    });
  }

  function dibujarRegalo(g, x, y, w, h, papel, luz, lazo) {
    px(g, "#2a1f24", x, y, w, h);
    px(g, papel, x + 1, y + 1, w - 2, h - 2);
    px(g, luz, x + 1, y + 1, w - 2, 1);
    const c = x + (w >> 1) - 1;
    px(g, lazo, c, y + 1, 2, h - 2);
    px(g, lazo, c - 2, y - 2, 2, 2);
    px(g, lazo, c + 2, y - 2, 2, 2);
    px(g, lazo, c, y - 1, 2, 1);
  }

  // Casillas que ocupa el árbol: rincón libre de recepción, a la izquierda de la alfombra
  function casillasArbolNavidad(mapa) {
    const r = mapa && mapa.SALA_RECEPCION;
    if (!r) return [];
    return [{ x: r.x0 + 2, y: r.y1 }, { x: r.x0 + 3, y: r.y1 }];
  }

  function objetosNavidad(mapa) {
    const cas = casillasArbolNavidad(mapa);
    if (!cas.length) return [];
    const TS = mapa.TS;
    const cx = cas[1].x * TS;
    const base = (cas[0].y + 1) * TS;
    return [{
      base,
      dibujar(g, noche, t, reduce) {
        if (!sprArbol) sprArbol = { quieto: hacerSpriteArbol("quieto"), a: hacerSpriteArbol("a"), b: hacerSpriteArbol("b") };
        const spr = reduce ? sprArbol.quieto : ((Math.floor(t * 1.5) & 1) ? sprArbol.b : sprArbol.a);
        g.fillStyle = "rgba(0,0,0,0.20)";
        g.fillRect(cx - 18, base - 2, 36, 2);
        g.drawImage(spr, cx - ARBOL_W / 2, base - ARBOL_H - 1);
        dibujarRegalo(g, cx - 19, base - 9, 10, 8, "#3f77c2", "#79aeea", "#ffffff");
        dibujarRegalo(g, cx + 8, base - 11, 9, 10, "#5e3f9e", "#9474d4", "#f2c230");
        dibujarRegalo(g, cx - 8, base - 7, 8, 6, "#e9e4d8", "#ffffff", "#cf2f40");
      }
    }];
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
    const arbol = casillasArbolNavidad(mapa);
    if (arbol.length) {
      const ax = arbol[1].x * TS, ay = (arbol[0].y + 1) * TS;
      g.fillStyle = "rgba(255,224,128,0.07)";
      g.fillRect(ax - 24, ay - 34, 48, 36);
      g.fillRect(ax - 16, ay - 60, 32, 60);
    }
    g.fillStyle = "rgba(255,224,128,0.16)";
    for (let i = 0; i < abetos.length; i++) {
      const ax = abetos[i][0] * TS;
      const ay = (abetos[i][1] + 1) * TS - 26;
      g.fillRect(ax + 1, ay, 14, 14);
    }
  }

  // ---------------- Decorado: Invierno (21 dic – 19 mar) ----------------
  const CIELO_INVIERNO_DIA = {
    top: "#7faec9",
    mid: "#a6cbe0",
    low: "#d2e4f0"
  };

  // Manta doblada en dos capas con rayas crema y flecos (12x7 px) para el sofá de descanso
  const MANTA_FILAS = [
    ".ooooooooo..",
    "oBHHHHHHHbo.",
    "oCcCcCcCcCof",
    "obBBBBBBBdo.",
    "ooooooooooo.",
    "oBBCBBCBBdof",
    ".ooooooooo.."
  ];

  let sprManta = null;

  function obtenerSpriteManta() {
    if (!sprManta) {
      const pal = {
        o: "#2a1f24",
        H: "#a63d55",
        B: "#80293e",
        b: "#661f30",
        d: "#4f1624",
        C: "#ebe2d3",
        c: "#cfc2b0",
        f: "#dfd4c2"
      };
      sprManta = lienzo(12, 7, (g) => {
        for (let y = 0; y < MANTA_FILAS.length; y++) {
          const fila = MANTA_FILAS[y];
          for (let x = 0; x < 12; x++) {
            const c = pal[fila[x]];
            if (c) px(g, c, x, y);
          }
        }
      });
    }
    return sprManta;
  }

  function cieloInvierno(noche) {
    return noche ? null : CIELO_INVIERNO_DIA;
  }

  function dibujarHorizonteInvierno(g, mapa, noche) {
    // Capa fina de nieve en los tejados de SKYLINE_EDIFICIOS (tras el cristal, los pósters y los montantes)
    const eds = mapa && mapa.SKYLINE_EDIFICIOS;
    if (!eds) return;
    const W = mapa.W;
    const cNieve = noche ? "#e4f0fc" : "#f5faff";
    const cBorde = noche ? "#a6c2de" : "#d4e6f5";
    for (let i = 0; i < eds.length; i++) {
      const ed = eds[i];
      const ex = ed[0], eh = ed[2];
      if (ex >= W) continue;
      const ew = Math.min(ed[1], W - ex);
      if (ew <= 0) continue;
      const ey = 31 - eh;
      if (i % 4 === 1 && ew > 4) {
        px(g, cNieve, ex + 2, ey - 1, ew - 4, 1);
        px(g, cNieve, ex, ey, 2, 1);
        px(g, cNieve, ex + ew - 2, ey, 2, 1);
        px(g, cBorde, ex + 3, ey, Math.max(1, ew - 6), 1);
      } else {
        px(g, cNieve, ex, ey, ew, 1);
        if (!(noche && i % 5 === 2) && ew >= 8) {
          const dx = (i & 1) ? 1 : (ew - 4);
          px(g, cBorde, ex + dx, ey + 1, 3, 1);
        }
      }
    }
  }

  function dibujarEsquinaEscarcha(g, cx, cy, dx, dy, cFuerte, cSuave) {
    px(g, cFuerte, cx, cy);
    px(g, cFuerte, cx + dx, cy);
    px(g, cFuerte, cx + dx * 2, cy);
    px(g, cSuave, cx + dx * 3, cy);
    px(g, cFuerte, cx, cy + dy);
    px(g, cFuerte, cx + dx, cy + dy);
    px(g, cSuave, cx + dx * 2, cy + dy);
    px(g, cFuerte, cx, cy + dy * 2);
    px(g, cSuave, cx + dx, cy + dy * 2);
    px(g, cSuave, cx, cy + dy * 3);
  }

  function tocaPosterLateral(y0, y1, posters) {
    if (!posters) return false;
    for (let i = 0; i < posters.length; i++) {
      const py = posters[i].y;
      if (y1 >= py && y0 < py + 24) return true;
    }
    return false;
  }

  function dibujarFondoInvierno(g, mapa, noche) {
    // Escarcha fina en las esquinas de los cristales laterales (sin pisar los pósters laterales)
    if (!mapa) return;
    const TS = mapa.TS;
    const W = mapa.W;
    const ROWS = mapa.ROWS;
    const postersIzq = mapa.HOLO_POSTERS_IZQ;
    const cFuerte = noche ? "#e0f2ff" : "#ffffff";
    const cSuave = noche ? "rgba(186,226,255,0.48)" : "rgba(255,255,255,0.62)";
    const lados = [0, W - TS];

    for (let l = 0; l < lados.length; l++) {
      const sx = lados[l];
      const xL = sx + 3;
      const xR = sx + TS - 3;
      for (let ty = 2; ty < ROWS - 1; ty += 2) {
        const yT = ty * TS + 2;
        const yB = Math.min((ty + 2) * TS, (ROWS - 1) * TS) - 1;
        if (yB - yT < 8) continue;
        if (sx !== 0 || !tocaPosterLateral(yT, yT + 3, postersIzq)) {
          dibujarEsquinaEscarcha(g, xL, yT, 1, 1, cFuerte, cSuave);
          dibujarEsquinaEscarcha(g, xR, yT, -1, 1, cFuerte, cSuave);
        }
        if (sx !== 0 || !tocaPosterLateral(yB - 3, yB, postersIzq)) {
          dibujarEsquinaEscarcha(g, xL, yB, 1, -1, cFuerte, cSuave);
          dibujarEsquinaEscarcha(g, xR, yB, -1, -1, cFuerte, cSuave);
        }
      }
    }
  }

  function enPosterCristalSup(x, y, mapa) {
    if (!mapa) return false;
    const posters = mapa.POSTERS_CRISTAL_SUP;
    if (posters) {
      for (let i = 0; i < posters.length; i++) {
        const p = posters[i];
        if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return true;
      }
      return false;
    }
    const holo = mapa.HOLO_POSTERS_SUP;
    if (holo) {
      for (let i = 0; i < holo.length; i++) {
        const p = holo[i];
        if (x >= p.x && x < p.x + 24 && y >= 12 && y < 27) return true;
      }
    }
    return false;
  }

  function dibujarCristalInvierno(g, mapa, noche, t, reduce) {
    // Copos de nieve de 1 px cayendo despacio tras la cristalera superior (quietos con reduce)
    if (!mapa) return;
    const TS = mapa.TS;
    const W = mapa.W;
    const xMin = TS + 2;
    const xMax = W - TS - 2;
    const yMin = 3;
    const spanY = 26;
    const tt = reduce ? 0 : t;
    const c1 = "#ffffff";
    const c2 = noche ? "#cfe4ff" : "#eaf5ff";

    for (let i = 0, baseX = xMin + 4; baseX < xMax; i++, baseX += 16) {
      const vel = 4.2 + ((i * 7) % 5) * 0.85;
      const faseY = (i * 11) % spanY;
      const pasoY = reduce ? faseY : (((faseY + tt * vel) % spanY) + spanY) % spanY;
      const fy = yMin + Math.floor(pasoY);
      const vaiven = reduce ? 0 : Math.round(Math.sin(tt * (0.65 + (i % 4) * 0.15) + i * 1.73) * 2);
      const fx = baseX + ((i * 5) % 9) - 4 + vaiven;
      if (fx < xMin || fx >= xMax) continue;
      if ((fx & 31) < 2 || fy === 15) continue;
      if (enPosterCristalSup(fx, fy, mapa)) continue;
      px(g, (i % 3 === 0) ? c2 : c1, fx, fy, 1, 1);
    }
  }

  function dibujarSofaFondoInvierno(g, x, y) {
    // Manta doblada en la capa trasera del sofá de descanso (siempre detrás de quien se siente)
    g.drawImage(obtenerSpriteManta(), x + 4, y + 10);
  }

  // Registro de decorados con dibujo implementado (lo que no está aquí devuelve null en epocaDe)
  const DECORADOS = {
    invierno: {
      cielo: cieloInvierno,
      horizonte: dibujarHorizonteInvierno,
      fondo: dibujarFondoInvierno,
      cristal: dibujarCristalInvierno,
      sofaFondo: dibujarSofaFondoInvierno
    },
    navidad: {
      fondo: dibujarFondoNavidad,
      cristal: dibujarCristalNavidad,
      puerta: dibujarPuertaNavidad,
      plantaAlta: spritePlantaNavidad,
      luzNoche: dibujarLuzNocheNavidad,
      gorro: dibujarGorroNavidad,
      objetos: objetosNavidad,
      casillas: casillasArbolNavidad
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

  function cielo(epoca, noche) {
    if (!epoca) return null;
    if (epoca.fiesta && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.fiesta) && DECORADOS[epoca.fiesta].cielo) {
      const c = DECORADOS[epoca.fiesta].cielo(noche);
      if (c) return c;
    }
    if (epoca.estacion && Object.prototype.hasOwnProperty.call(DECORADOS, epoca.estacion) && DECORADOS[epoca.estacion].cielo) {
      const c = DECORADOS[epoca.estacion].cielo(noche);
      if (c) return c;
    }
    return null;
  }

  function dibujarHorizonte(g, epoca, mapa, noche) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].horizonte) capas[i].horizonte(g, mapa, noche);
    }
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

  function dibujarSofaFondo(g, epoca, x, y, noche) {
    const capas = capasDe(epoca);
    for (let i = 0; i < capas.length; i++) {
      if (capas[i].sofaFondo) capas[i].sofaFondo(g, x, y, noche);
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

  function llevaGorro(epoca) {
    return capasDe(epoca).some((c) => c.gorro);
  }

  // Gorro sobre la cabeza de cada persona, si la época lo lleva
  function dibujarGorro(g, epoca, x, y, dir) {
    for (const c of capasDe(epoca)) if (c.gorro) c.gorro(g, x, y, dir);
  }

  // Objetos con volumen: { base, dibujar }. La base ordena quién queda delante.
  function objetos(epoca, mapa) {
    return capasDe(epoca).flatMap((c) => (c.objetos ? c.objetos(mapa) : []));
  }

  // Casillas que esos objetos ocupan, para que nadie las pise
  function casillas(epoca, mapa) {
    return capasDe(epoca).flatMap((c) => (c.casillas ? c.casillas(mapa) : []));
  }

  return {
    EPOCAS,
    parsearFecha,
    enRango,
    epocaDe,
    fechaDeUrl,
    claveDe,
    cielo,
    dibujarHorizonte,
    dibujarFondo,
    dibujarCristal,
    dibujarPuerta,
    dibujarSofaFondo,
    plantaAltaSprite,
    dibujarLuzNoche,
    llevaGorro,
    dibujarGorro,
    objetos,
    casillas
  };
});
