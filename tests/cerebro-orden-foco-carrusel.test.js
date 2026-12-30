'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const codigo = fs.readFileSync(path.join(raiz, 'cerebro.js'), 'utf8');

function cargar() {
  const doc = { activeElement: null };
  function el(tag) {
    const attrs = Object.create(null);
    const clases = new Set();
    const ls = Object.create(null);
    const e = {
      tagName: tag,
      parentNode: null,
      children: [],
      moves: 0,
      textContent: '',
      style: { display: '', setProperty() {} },
      classList: {
        add(c) { clases.add(c); },
        remove(c) { clases.delete(c); },
        contains(c) { return clases.has(c); },
        toggle(c, f) { if (f === undefined ? !clases.has(c) : f) clases.add(c); else clases.delete(c); return clases.has(c); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      contains(n) { for (let c = n; c; c = c.parentNode) if (c === e) return true; return false; },
      addEventListener(t, fn) { (ls[t] ||= []).push(fn); },
      dispatch(t, ev = {}) { for (const fn of ls[t] || []) fn({ type: t, target: e, preventDefault() {}, ...ev }); },
      focus() { doc.activeElement = e; },
      getBoundingClientRect() { return { width: 1000, height: 700, left: 0, top: 0 }; },
      getBBox() { return { width: 60, height: 14 }; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      get nextSibling() {
        const p = e.parentNode;
        if (!p) return null;
        return p.children[p.children.indexOf(e) + 1] || null;
      },
      appendChild(h) { return e.insertBefore(h, null); },
      insertBefore(h, ref) {
        if (h.parentNode) h.parentNode.children.splice(h.parentNode.children.indexOf(h), 1);
        h.parentNode = e;
        h.moves++;
        const i = ref ? e.children.indexOf(ref) : -1;
        if (i < 0) e.children.push(h); else e.children.splice(i, 0, h);
        return h;
      }
    };
    return e;
  }
  const svg = el('svg');
  const wrap = el('div');
  wrap.appendChild(svg);
  wrap.querySelector = (s) => (s === ':scope > svg' ? svg : null);
  const panel = el('aside');
  panel.setAttribute('data-vacio', '');
  const botones = ['comun', 'proy', 'dep'].map((g) => {
    const b = el('button');
    b.setAttribute('data-cb-grupo', g);
    b.setAttribute('aria-pressed', 'true');
    return b;
  });
  doc.body = el('body');
  doc.activeElement = doc.body;
  doc.getElementById = (id) => (id === 'cb-grafo' ? wrap : id === 'cb-panel' ? panel : null);
  doc.querySelector = () => null;
  doc.querySelectorAll = (s) => (s === '[data-cb-grupo]' ? botones : []);
  doc.createElementNS = (_n, t) => el(t);
  const win = { AF_EN: false, matchMedia: () => ({ matches: true, addEventListener() {} }), addEventListener() {} };
  vm.runInNewContext(codigo, {
    window: win, document: doc, URL, URLSearchParams, performance: { now: () => 0 },
    requestAnimationFrame: () => 0, setTimeout, clearTimeout,
    location: { search: '', href: 'https://x.example/cerebro.html', protocol: 'https:', host: 'x.example' }
  });
  const gN = svg.children.find((c) => c.getAttribute('class') === 'cb-nodes');
  return { nodes: win.CB_DEBUG.nodes, win, gN, botones, doc };
}

test('orden de nodos: sin cambios no se reinsertan y el nodo con foco no se mueve', () => {
  const { nodes, win, gN, doc } = cargar();
  const alba = nodes.find((n) => n.id === 'alba');
  alba.el.focus();
  win.CB_DEBUG.cam(-0.28, 0.22); // mismo punto de vista: mismo orden
  const antes = nodes.map((n) => n.el.moves);
  win.CB_DEBUG.cam(-0.28, 0.22);
  assert.deepEqual(nodes.map((n) => n.el.moves), antes, 'no debe reinsertar si el orden no cambia');
  const movs = alba.el.moves;
  win.CB_DEBUG.cam(1.2, 0.5);
  win.CB_DEBUG.cam(-2, -0.4);
  assert.equal(alba.el.moves, movs, 'el nodo enfocado no se mueve');
  assert.equal(doc.activeElement, alba.el);
  assert.equal(gN.children.length, nodes.length);
});

test('filtrar la rama del nodo con foco lleva el foco al botón del filtro, no al body', () => {
  const { nodes, botones, doc } = cargar();
  const metodo = nodes.find((n) => n.id === 'metodo');
  metodo.el.focus();
  botones[0].dispatch('click');
  assert.equal(metodo.el.style.display, 'none');
  assert.equal(doc.activeElement, botones[0]);
  assert.notEqual(doc.activeElement, doc.body);
});

test('carrusel: .c-play solo cambia aria-label, sin aria-pressed, y se oculta con movimiento reducido', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const btn = /<button[^>]*class="[^"]*c-play[^"]*"[^>]*>/.exec(html);
  assert.ok(btn);
  assert.doesNotMatch(btn[0], /aria-pressed/);
  assert.match(btn[0], /aria-label=/);
  assert.doesNotMatch(html, /play\.setAttribute\(\s*['"]aria-pressed/);
  assert.match(html, /@media \(prefers-reduced-motion:reduce\)\{.*\.c-play\{display:none\}/);
});

test('cerebro.html con movimiento reducido sigue la regla de las demás páginas', () => {
  const html = fs.readFileSync(path.join(raiz, 'cerebro.html'), 'utf8');
  assert.match(html, /\*,\*::before,\*::after\{animation:none!important;transition:none!important\}/);
  assert.match(html, /\.btn:hover\{transform:none!important;translate:none!important\}/);
});
