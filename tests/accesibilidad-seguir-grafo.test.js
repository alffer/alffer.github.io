'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function extractFunctionSource(src, signature, label) {
  const start = src.indexOf(signature);
  assert.notEqual(start, -1, `No se encontró ${label}`);

  const openBrace = src.indexOf('{', start);
  assert.notEqual(openBrace, -1, `No se encontró el cuerpo de ${label}`);

  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;

  for (let i = openBrace; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];

    if (lineComment) {
      if (ch === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (ch === '*' && next === '/') {
        blockComment = false;
        i++;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      lineComment = true;
      i++;
    } else if (ch === '/' && next === '*') {
      blockComment = true;
      i++;
    } else if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return src.slice(start, i + 1);
      }
    }
  }

  throw new Error(`No se encontró el cierre de ${label}`);
}

function createFakeElement(tag, initialAttrs) {
  const attrs = Object.create(null);
  const classes = new Set();
  const listeners = Object.create(null);
  const children = [];
  const styleProps = Object.create(null);

  const style = {
    display: '',
    setProperty(name, value) {
      styleProps[name] = String(value);
    },
    getPropertyValue(name) {
      return styleProps[name] || '';
    },
  };

  const classList = {
    add(...tokens) {
      for (const token of tokens) {
        if (token) classes.add(token);
      }
      attrs.class = Array.from(classes).join(' ');
    },
    remove(...tokens) {
      for (const token of tokens) {
        classes.delete(token);
      }
      attrs.class = Array.from(classes).join(' ');
    },
    contains(token) {
      return classes.has(token);
    },
    toggle(token, force) {
      const shouldAdd = force === undefined ? !classes.has(token) : Boolean(force);
      if (shouldAdd) classes.add(token);
      else classes.delete(token);
      attrs.class = Array.from(classes).join(' ');
      return shouldAdd;
    },
  };

  const el = {
    tagName: tag,
    children,
    style,
    classList,
    textContent: '',
    innerHTML: '',
    title: '',
    setAttribute(name, value) {
      const str = String(value);
      attrs[name] = str;
      if (name === 'class') {
        classes.clear();
        for (const token of str.split(/\s+/)) {
          if (token) classes.add(token);
        }
      }
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name);
    },
    appendChild(child) {
      const idx = children.indexOf(child);
      if (idx !== -1) children.splice(idx, 1);
      children.push(child);
      return child;
    },
    addEventListener(type, fn) {
      if (!listeners[type]) listeners[type] = [];
      listeners[type].push(fn);
    },
    dispatchEvent(type, event = {}) {
      const ev = Object.assign({ type, target: el, preventDefault() {} }, event);
      const list = listeners[type] || [];
      for (const fn of list) fn.call(el, ev);
      return ev;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getBoundingClientRect() {
      return { width: 1000, height: 700, left: 0, top: 0 };
    },
    getBBox() {
      const len = el.textContent ? el.textContent.length : 1;
      return { width: len * 7, height: 14 };
    },
    focus() {
      el.dispatchEvent('focus');
    },
  };

  if (initialAttrs) {
    for (const [k, v] of Object.entries(initialAttrs)) {
      el.setAttribute(k, v);
    }
  }

  return el;
}

const oficinaSrc = fs.readFileSync(path.join(__dirname, '..', 'oficina-viva.js'), 'utf8');
const pintarBarraSalasSource = extractFunctionSource(
  oficinaSrc,
  'function pintarBarraSalas(',
  'function pintarBarraSalas en oficina-viva.js'
);

function loadPintarBarraSalas(initialState = {}) {
  const btnSeguir = createFakeElement('button', { id: 'btn-seguir', 'aria-pressed': 'false' });
  const btnSeguirBit = createFakeElement('button', { id: 'btn-seguir-bit', 'aria-pressed': 'false' });

  const ctx = {
    SALAS: [],
    botonesSalas: {},
    cam: Object.assign(
      { salaActiva: null, modo: 'todo', siguiendo: false, siguiendoBit: false },
      initialState.cam
    ),
    btnTodo: null,
    btnSeguir,
    btnSeguirBit,
    btnMoverMapa: null,
    moverMapaActivo: false,
    seleccion: initialState.seleccion ?? null,
    objetivoSeguible() {
      return ctx.seleccion ? { x: 0, y: 0 } : null;
    },
    T: (s) => s,
    actualizarIndicadorNavSalas() {},
  };

  const pintarBarraSalas = vm.runInNewContext(`(${pintarBarraSalasSource})`, ctx);
  return { pintarBarraSalas, ctx, btnSeguir, btnSeguirBit };
}

const cerebroSrc = fs.readFileSync(path.join(__dirname, '..', 'cerebro.js'), 'utf8');

function loadCerebro() {
  const svg = createFakeElement('svg');
  const wrap = createFakeElement('div', { id: 'cb-grafo' });
  wrap.querySelector = (sel) => (sel === ':scope > svg' ? svg : null);

  const panel = createFakeElement('aside', {
    id: 'cb-panel',
    'data-vacio': '<p>Sin selección</p>',
  });

  const filterButtons = {
    comun: createFakeElement('button', { 'data-cb-grupo': 'comun', 'aria-pressed': 'true' }),
    proy: createFakeElement('button', { 'data-cb-grupo': 'proy', 'aria-pressed': 'true' }),
    dep: createFakeElement('button', { 'data-cb-grupo': 'dep', 'aria-pressed': 'true' }),
  };
  const allFilterButtons = [filterButtons.comun, filterButtons.proy, filterButtons.dep];

  const document = {
    getElementById(id) {
      if (id === 'cb-grafo') return wrap;
      if (id === 'cb-panel') return panel;
      return null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll(sel) {
      if (sel === '[data-cb-grupo]') return allFilterButtons;
      return [];
    },
    createElementNS(_ns, tag) {
      return createFakeElement(tag);
    },
  };

  const windowObj = {
    AF_EN: false,
    matchMedia() {
      return {
        matches: true,
        addEventListener() {},
      };
    },
    addEventListener() {},
  };

  const parsed = new URL('https://alba.example/cerebro.html');
  const fakeLocation = {
    href: parsed.href,
    protocol: parsed.protocol,
    host: parsed.host,
    search: parsed.search,
  };

  vm.runInNewContext(cerebroSrc, {
    window: windowObj,
    document,
    location: fakeLocation,
    URL,
    URLSearchParams,
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    setTimeout,
    clearTimeout,
  });

  const gN = svg.children.find((child) => child.getAttribute('class') === 'cb-nodes');
  assert.ok(gN, 'No se encontró el grupo .cb-nodes en el SVG de cerebro.js');
  assert.ok(
    windowObj.CB_DEBUG && Array.isArray(windowObj.CB_DEBUG.nodes),
    'No se inicializó CB_DEBUG.nodes en cerebro.js'
  );

  return {
    nodes: windowObj.CB_DEBUG.nodes,
    gN,
    filterButtons,
  };
}

describe('Accesibilidad de botones de seguimiento (oficina-viva.js)', () => {
  it('btnSeguirBit no recibe aria-label ni en ejecución ni en el código fuente', () => {
    assert.doesNotMatch(oficinaSrc, /\bbtnSeguirBit\b[^;\n]*aria-label/);
    assert.doesNotMatch(oficinaSrc, /\bbtnSeguirBit\b\s*\.\s*ariaLabel\b/);

    const { pintarBarraSalas, ctx, btnSeguirBit } = loadPintarBarraSalas();

    ctx.cam.siguiendoBit = false;
    pintarBarraSalas();
    assert.equal(btnSeguirBit.getAttribute('aria-pressed'), 'false');
    assert.equal(btnSeguirBit.hasAttribute('aria-label'), false);

    ctx.cam.siguiendoBit = true;
    pintarBarraSalas();
    assert.equal(btnSeguirBit.getAttribute('aria-pressed'), 'true');
    assert.equal(btnSeguirBit.hasAttribute('aria-label'), false);
  });

  it('el aria-label de btnSeguir empieza por "Seguir a" con una persona o Bit seleccionados', () => {
    const { pintarBarraSalas, ctx, btnSeguir } = loadPintarBarraSalas({ seleccion: 'Carmen' });

    ctx.cam.siguiendo = false;
    pintarBarraSalas();
    assert.equal(btnSeguir.getAttribute('aria-pressed'), 'false');
    assert.match(btnSeguir.getAttribute('aria-label'), /^Seguir a /);
    assert.equal(btnSeguir.getAttribute('aria-label'), 'Seguir a Carmen');

    ctx.cam.siguiendo = true;
    pintarBarraSalas();
    assert.equal(btnSeguir.getAttribute('aria-pressed'), 'true');
    assert.match(btnSeguir.getAttribute('aria-label'), /^Seguir a /);
    assert.equal(btnSeguir.getAttribute('aria-label'), 'Seguir a Carmen');

    ctx.seleccion = 'Bit';
    pintarBarraSalas();
    assert.match(btnSeguir.getAttribute('aria-label'), /^Seguir a /);
    assert.equal(btnSeguir.getAttribute('aria-label'), 'Seguir a Bit');
  });
});

describe('Accesibilidad de teclado al filtrar ramas (cerebro.js)', () => {
  it('al ocultar la rama del nodo con tabindex 0, algún nodo visible pasa a tener tabindex 0', () => {
    const { nodes, gN, filterButtons } = loadCerebro();

    const inicial = nodes.find((n) => n.el.getAttribute('tabindex') === '0');
    assert.ok(inicial, 'Debe haber un nodo inicial con tabindex 0');
    assert.equal(inicial.id, 'alba');

    // Movemos el roving tabindex a la rama "comun" (primer hijo: "metodo")
    gN.dispatchEvent('keydown', { key: 'ArrowRight' });
    const activo = nodes.find((n) => n.el.getAttribute('tabindex') === '0');
    assert.ok(activo, 'Debe haber un nodo con tabindex 0 tras pulsar ArrowRight');
    assert.equal(activo.rama, 'comun');

    // Ocultamos la rama "comun" con el botón de filtro
    filterButtons.comun.dispatchEvent('click');

    assert.equal(filterButtons.comun.getAttribute('aria-pressed'), 'false');
    assert.equal(activo.el.style.display, 'none');
    assert.equal(activo.el.getAttribute('tabindex'), '-1');

    const visiblesConTab0 = nodes.filter(
      (n) => n.el.style.display !== 'none' && n.el.getAttribute('tabindex') === '0'
    );
    const ocultosConTab0 = nodes.filter(
      (n) => n.el.style.display === 'none' && n.el.getAttribute('tabindex') === '0'
    );

    assert.equal(visiblesConTab0.length, 1, 'Algún nodo visible debe recibir tabindex 0');
    assert.equal(ocultosConTab0.length, 0, 'Ningún nodo oculto debe mantener tabindex 0');
  });

  it('mantiene un nodo visible con tabindex 0 al ocultar otra rama con selección activa y permite seguir navegando', () => {
    const { nodes, gN, filterButtons } = loadCerebro();

    // Avanzamos con ArrowRight hasta caer en un nodo de la rama "proy"
    let activo = null;
    for (let i = 0; i < nodes.length; i++) {
      gN.dispatchEvent('keydown', { key: 'ArrowRight' });
      activo = nodes.find((n) => n.el.getAttribute('tabindex') === '0');
      if (activo && activo.rama === 'proy') break;
    }
    assert.ok(activo && activo.rama === 'proy', 'No se pudo llevar tabindex 0 a la rama proy');

    // Seleccionamos el nodo y después ocultamos su rama
    activo.el.dispatchEvent('keydown', { key: 'Enter' });
    assert.equal(activo.el.getAttribute('aria-pressed'), 'true');

    filterButtons.proy.dispatchEvent('click');

    assert.equal(activo.el.style.display, 'none');
    assert.equal(activo.el.getAttribute('tabindex'), '-1');
    assert.equal(activo.el.getAttribute('aria-pressed'), 'false');

    const visiblesConTab0 = nodes.filter(
      (n) => n.el.style.display !== 'none' && n.el.getAttribute('tabindex') === '0'
    );
    assert.equal(visiblesConTab0.length, 1, 'Debe haber exactamente un nodo visible con tabindex 0');

    // Al pulsar ArrowRight de nuevo, el foco sigue moviéndose entre nodos visibles
    gN.dispatchEvent('keydown', { key: 'ArrowRight' });
    const siguiente = nodes.find((n) => n.el.getAttribute('tabindex') === '0');
    assert.ok(siguiente, 'Debe existir un nodo con tabindex 0 tras volver a navegar');
    assert.notEqual(siguiente.el.style.display, 'none');
    assert.notEqual(siguiente.rama, 'proy');
  });
});
