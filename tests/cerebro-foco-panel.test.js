const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const codigo = fs.readFileSync(path.join(__dirname, "..", "cerebro.js"), "utf8");

function cargarCerebro(en = false) {
  const doc = {
    body: null,
    activeElement: null,
    fonts: null,
    getElementById(id) {
      return porId[id] || null;
    },
    createElementNS(_ns, tag) {
      return crearEl(tag);
    },
    querySelector(sel) {
      return sel === "[data-cb-foco]" ? focoEl : null;
    },
    querySelectorAll() {
      return [];
    }
  };

  function crearEl(tag, id = "") {
    const clases = new Set();
    const attrs = Object.create(null);
    const listeners = Object.create(null);
    const el = {
      tagName: tag.toUpperCase(),
      id,
      parentNode: null,
      children: [],
      textContent: "",
      style: { display: "", setProperty() {} },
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
        if (k === "class") {
          clases.clear();
          for (const c of String(v).split(/\s+/).filter(Boolean)) clases.add(c);
        }
      },
      getAttribute(k) {
        return Object.hasOwn(attrs, k) ? attrs[k] : null;
      },
      hasAttribute(k) {
        return Object.hasOwn(attrs, k);
      },
      appendChild(hijo) {
        if (hijo.parentNode) {
          const i = hijo.parentNode.children.indexOf(hijo);
          if (i >= 0) hijo.parentNode.children.splice(i, 1);
        }
        hijo.parentNode = el;
        el.children.push(hijo);
        return hijo;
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
      focus(opts) {
        el.lastFocusOpts = opts;
        doc.activeElement = el;
      },
      getBoundingClientRect() {
        return { width: 1000, height: 700, left: 0, top: 0 };
      },
      getBBox() {
        return { width: 60, height: 14 };
      }
    };
    return el;
  }

  doc.body = crearEl("body");
  doc.activeElement = doc.body;

  const svg = crearEl("svg");
  const wrap = crearEl("div", "cb-grafo");
  wrap.appendChild(svg);
  wrap.querySelector = (sel) => (sel === ":scope > svg" ? svg : null);

  const panel = crearEl("aside", "cb-panel");
  panel.setAttribute("data-vacio", '<p class="hx-eyebrow">Sin selección</p>');
  let htmlPanel = "";
  Object.defineProperty(panel, "innerHTML", {
    get() { return htmlPanel; },
    set(val) {
      const perdioFoco = doc.activeElement && doc.activeElement !== panel && panel.contains(doc.activeElement);
      for (const h of panel.children) h.parentNode = null;
      panel.children = [];
      // Como en un navegador real: destruir el elemento con foco lo devuelve al body.
      if (perdioFoco) doc.activeElement = doc.body;
      htmlPanel = String(val);

      const mH3 = /<h3([^>]*)>([\s\S]*?)<\/h3>/.exec(htmlPanel);
      if (mH3) {
        const h3 = crearEl("h3");
        const mTab = /tabindex="([^"]*)"/.exec(mH3[1]);
        if (mTab) h3.setAttribute("tabindex", mTab[1]);
        h3.textContent = mH3[2].replace(/<[^>]*>/g, "");
        panel.appendChild(h3);
      }
      const reBtn = /<button([^>]*)>([\s\S]*?)<\/button>/g;
      let m;
      while ((m = reBtn.exec(htmlPanel))) {
        const b = crearEl("button");
        const mId = /data-id="([^"]*)"/.exec(m[1]);
        if (mId) b.setAttribute("data-id", mId[1]);
        b.textContent = m[2].replace(/<[^>]*>/g, "");
        panel.appendChild(b);
      }
    }
  });
  panel.querySelector = (sel) => (sel === "h3" ? panel.children.find((c) => c.tagName === "H3") || null : null);
  panel.querySelectorAll = (sel) =>
    sel === "button[data-id]"
      ? panel.children.filter((c) => c.tagName === "BUTTON" && c.getAttribute("data-id") !== null)
      : [];

  const lista = crearEl("div", "cb-lista");
  const focoEl = crearEl("b");
  const porId = { "cb-grafo": wrap, "cb-panel": panel, "cb-lista": lista };

  const sandbox = {
    document: doc,
    location: { search: "", href: "https://alffer.github.io/cerebro.html", protocol: "https:", host: "alffer.github.io" },
    URL,
    URLSearchParams,
    Math,
    Number,
    String,
    Object,
    Array,
    Boolean,
    JSON,
    RegExp,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    performance: { now: () => 0 },
    setTimeout: () => 0,
    clearTimeout: () => {},
    AF_EN: Boolean(en),
    matchMedia: (q) => ({ matches: /prefers-reduced-motion/.test(q), addEventListener() {} }),
    addEventListener() {}
  };
  sandbox.window = sandbox;

  vm.runInNewContext(codigo, sandbox);
  return { sandbox, doc, panel };
}

test("Mi cerebro: activar un botón conectado en #cb-panel conserva el foco en el nuevo título", () => {
  const { sandbox, doc, panel } = cargarCerebro();
  const alba = sandbox.CB_DEBUG.nodes.find((n) => n.id === "alba");
  sandbox.CB_DEBUG.pick(alba);

  const btnProy = panel.querySelectorAll("button[data-id]").find((b) => b.getAttribute("data-id") === "proyectos");
  assert.ok(btnProy);
  btnProy.focus();
  assert.equal(doc.activeElement, btnProy);

  btnProy.click();

  const h3 = panel.querySelector("h3");
  assert.ok(h3);
  assert.equal(h3.textContent, "Proyectos");
  assert.equal(h3.getAttribute("tabindex"), "-1");
  assert.equal(doc.activeElement, h3);
  assert.notEqual(doc.activeElement, doc.body);
});

test("Mi cerebro: seleccionar un nodo desde el grafo no roba el foco hacia #cb-panel", () => {
  const { sandbox, doc } = cargarCerebro();
  const alba = sandbox.CB_DEBUG.nodes.find((n) => n.id === "alba");
  alba.el.focus();

  sandbox.CB_DEBUG.pick(alba);

  assert.equal(doc.activeElement, alba.el);
});

test("Mi cerebro: deseleccionar mientras el foco está en #cb-panel evita que el foco caiga al body", () => {
  const { sandbox, doc, panel } = cargarCerebro();
  const alba = sandbox.CB_DEBUG.nodes.find((n) => n.id === "alba");
  sandbox.CB_DEBUG.pick(alba);

  const primerBtn = panel.querySelectorAll("button[data-id]")[0];
  assert.ok(primerBtn);
  primerBtn.focus();

  sandbox.CB_DEBUG.pick(alba);

  assert.equal(doc.activeElement, panel);
  assert.equal(panel.getAttribute("tabindex"), "-1");
});
