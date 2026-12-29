const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const codigoEn = fs.readFileSync(path.join(__dirname, "..", "oficina-viva-en.js"), "utf8");
const codigo = fs.readFileSync(path.join(__dirname, "..", "oficina-viva.js"), "utf8");

function cargarOficina({ en = false, reduce = false } = {}) {
  const porId = Object.create(null);
  const timeouts = [];

  const ctx2d = new Proxy(
    { imageSmoothingEnabled: true, fillStyle: "", globalAlpha: 1, globalCompositeOperation: "source-over" },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (prop === "createRadialGradient") return () => ({ addColorStop() {} });
        return () => {};
      }
    }
  );

  function registrarId(el) {
    if (el && el.id) porId[el.id] = el;
  }

  function crearEl(tag, id = "") {
    const clases = new Set();
    const attrs = Object.create(null);
    const listeners = Object.create(null);
    let _id = id;
    let _className = "";

    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      parentNode: null,
      children: [],
      textContent: "",
      hidden: false,
      title: "",
      type: "",
      width: 0,
      height: 0,
      clientWidth: 900,
      clientHeight: 600,
      scrollWidth: 900,
      scrollLeft: 0,
      offsetLeft: 0,
      offsetWidth: 80,
      style: {},
      get id() { return _id; },
      set id(v) { _id = String(v); registrarId(el); },
      get className() { return _className; },
      set className(v) {
        _className = String(v);
        clases.clear();
        for (const c of _className.split(/\s+/).filter(Boolean)) clases.add(c);
      },
      get nextSibling() {
        if (!el.parentNode) return null;
        const i = el.parentNode.children.indexOf(el);
        return i >= 0 && i + 1 < el.parentNode.children.length ? el.parentNode.children[i + 1] : null;
      },
      classList: {
        add(c) { clases.add(c); },
        remove(c) { clases.delete(c); },
        contains(c) { return clases.has(c); },
        toggle(c, force) {
          if (force === undefined) {
            if (clases.has(c)) { clases.delete(c); return false; }
            clases.add(c); return true;
          }
          if (force) clases.add(c); else clases.delete(c);
          return Boolean(force);
        }
      },
      setAttribute(k, v) {
        attrs[k] = String(v);
        if (k === "id") el.id = v;
        if (k === "class") el.className = v;
      },
      getAttribute(k) {
        return Object.hasOwn(attrs, k) ? attrs[k] : null;
      },
      hasAttribute(k) {
        return Object.hasOwn(attrs, k);
      },
      append(...nodos) {
        for (const n of nodos) {
          if (typeof n === "string") {
            el.children.push({ nodeType: 3, textContent: n, parentNode: el });
            continue;
          }
          if (n.parentNode) {
            const idx = n.parentNode.children.indexOf(n);
            if (idx >= 0) n.parentNode.children.splice(idx, 1);
          }
          n.parentNode = el;
          el.children.push(n);
          registrarId(n);
        }
      },
      insertBefore(nuevo, ref) {
        if (nuevo.parentNode) {
          const prev = nuevo.parentNode.children.indexOf(nuevo);
          if (prev >= 0) nuevo.parentNode.children.splice(prev, 1);
        }
        nuevo.parentNode = el;
        const idx = ref ? el.children.indexOf(ref) : -1;
        if (idx >= 0) el.children.splice(idx, 0, nuevo);
        else el.children.push(nuevo);
        registrarId(nuevo);
        return nuevo;
      },
      contains(nodo) {
        let cur = nodo;
        while (cur) {
          if (cur === el) return true;
          cur = cur.parentNode;
        }
        return false;
      },
      addEventListener(ev, fn) {
        (listeners[ev] ||= []).push(fn);
      },
      click() {
        for (const fn of listeners.click || []) fn({ target: el, preventDefault() {} });
      },
      focus() {
        doc.activeElement = el;
      },
      scrollTo() {},
      getContext() { return ctx2d; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 900, height: 600 }; }
    };
    if (id) registrarId(el);
    return el;
  }

  const doc = {
    hidden: false,
    activeElement: null,
    documentElement: { dataset: {} },
    getElementById(id) { return porId[id] || null; },
    createElement(tag) { return crearEl(tag); },
    createElementNS(_ns, tag) { return crearEl(tag); },
    createTextNode(txt) { return { nodeType: 3, textContent: String(txt), parentNode: null }; },
    addEventListener() {}
  };

  // Marcado de #en-vivo tal y como está en oficina.html
  crearEl("canvas", "juego");
  crearEl("div", "lienzo");
  crearEl("div", "mundo");
  crearEl("div", "capa");
  crearEl("div", "nav-salas-wrap");
  crearEl("div", "nav-salas");
  for (const id of ["btn-todo", "btn-seguir", "btn-seguir-bit", "btn-mover-mapa", "btn-pausa", "btn-radio"]) {
    crearEl("button", id);
  }
  crearEl("ul", "equipo");
  crearEl("p", "actualizado");
  crearEl("span", "led-general");
  crearEl("span", "texto-general");
  crearEl("p", "nadie");
  crearEl("div", "letrero-fiesta");
  crearEl("div", "letrero-aviso");

  const dialogo = crearEl("div", "dialogo");
  dialogo.hidden = true;
  const dlgQuien = crearEl("span", "dlg-quien");
  const dlgCerrar = crearEl("button", "dlg-cerrar");
  const dlgTexto = crearEl("p", "dlg-texto");
  dlgTexto.setAttribute("aria-hidden", "true");
  const dlgMeta = crearEl("p", "dlg-meta");
  dialogo.append(dlgQuien, dlgCerrar, dlgTexto, dlgMeta);
  const dlgSr = crearEl("p", "dlg-sr");

  const sandbox = {
    document: doc,
    location: { search: "" },
    localStorage: {
      getItem(k) { return k === "alffer-vera-llego" ? "1" : null; },
      setItem() {}
    },
    performance: { now: () => 0 },
    Math,
    Date,
    Number,
    String,
    Object,
    Array,
    Boolean,
    JSON,
    RegExp,
    Set,
    Map,
    Int32Array,
    Uint32Array,
    Int16Array,
    Float64Array,
    Promise,
    parseInt,
    isFinite,
    AF_EN: Boolean(en),
    OV_EPOCAS: null,
    matchMedia: (q) => ({
      matches: /prefers-reduced-motion/.test(q) ? Boolean(reduce) : false,
      addEventListener() {}
    }),
    addEventListener() {},
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: (fn) => { timeouts.push(fn); return timeouts.length; },
    clearTimeout: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    fetch: () => Promise.resolve({ ok: false }),
    MutationObserver: class { observe() {} },
    IntersectionObserver: class { observe() {} }
  };
  sandbox.window = sandbox;

  if (en) vm.runInNewContext(codigoEn, sandbox);
  vm.runInNewContext(codigo, sandbox);

  function botonDe(nombre) {
    const equipo = porId.equipo;
    for (const li of equipo.children) {
      const btn = li.children[0];
      const nomWrap = btn && btn.children[1];
      const nom = nomWrap && nomWrap.children[0];
      if (nom && nom.textContent === nombre) return btn;
    }
    return null;
  }

  return { porId, dialogo, dlgTexto, dlgSr, timeouts, botonDe };
}

test("Oficina en vivo: #dialogo expone rol, nombre y texto accesible incluso mientras se teclea y si #dlg-sr cambia", () => {
  const { porId, dialogo, dlgTexto, dlgSr, timeouts, botonDe } = cargarOficina({ reduce: false });

  assert.equal(dialogo.getAttribute("role"), "region");
  assert.equal(dialogo.getAttribute("aria-labelledby"), "dlg-quien");

  const dlgTextoSr = porId["dlg-texto-sr"];
  assert.ok(dlgTextoSr);
  assert.equal(dlgTextoSr.parentNode, dialogo);
  assert.equal(dlgTextoSr.className, "sr");
  assert.equal(dlgTextoSr.getAttribute("aria-hidden"), null);
  assert.equal(dlgTexto.nextSibling, dlgTextoSr);

  const btnCarmen = botonDe("Carmen");
  assert.ok(btnCarmen);
  btnCarmen.click();

  // #dlg-texto sigue aria-hidden y aún vacío porque la animación no ha avanzado,
  // pero #dlg-texto-sr ya contiene el mensaje completo dentro de #dialogo.
  assert.equal(dialogo.hidden, false);
  assert.equal(dlgTexto.getAttribute("aria-hidden"), "true");
  assert.equal(dlgTexto.textContent, "");
  assert.match(dlgTextoSr.textContent, /Llevo esta oficina como un reloj/);

  // Un anuncio posterior (p. ej. la radio) sobrescribe #dlg-sr, pero el texto del diálogo sigue accesible.
  porId["btn-radio"].click();
  while (timeouts.length) timeouts.shift()();
  assert.equal(dlgSr.textContent, "Radio encendida");
  assert.match(dlgTextoSr.textContent, /Llevo esta oficina como un reloj/);

  // Al cerrar el diálogo, el texto accesible se vacía.
  porId["dlg-cerrar"].click();
  assert.equal(dialogo.hidden, true);
  assert.equal(dlgTextoSr.textContent, "");
});

test("Oficina en vivo (EN): #dlg-texto-sr expone el mensaje traducido al inglés", () => {
  const { porId, botonDe } = cargarOficina({ en: true, reduce: true });
  const btnCarmen = botonDe("Carmen");
  assert.ok(btnCarmen);
  btnCarmen.click();

  assert.match(porId["dlg-texto-sr"].textContent, /I run this office like clockwork/);
});
