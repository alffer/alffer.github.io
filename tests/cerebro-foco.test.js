'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { ordenarNodos, ajustarFocoFiltro } = require('../cerebro.js');

function crearDoc() {
  const doc = { activeElement: null };

  function crearEl(id, attrs = {}) {
    const map = {};
    for (const [k, v] of Object.entries(attrs)) map[k] = String(v);
    const el = {
      id,
      parentNode: null,
      children: [],
      style: { display: '' },
      focusCalls: [],
      movidos: [],
      get nextSibling() {
        if (!this.parentNode) return null;
        const i = this.parentNode.children.indexOf(this);
        return i >= 0 && i + 1 < this.parentNode.children.length
          ? this.parentNode.children[i + 1]
          : null;
      },
      getAttribute(k) {
        return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
      },
      setAttribute(k, v) {
        map[k] = String(v);
      },
      contains(target) {
        let cur = target;
        while (cur) {
          if (cur === this) return true;
          cur = cur.parentNode;
        }
        return false;
      },
      appendChild(child) {
        if (child.parentNode) {
          const prev = child.parentNode.children.indexOf(child);
          if (prev >= 0) child.parentNode.children.splice(prev, 1);
        }
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      insertBefore(node, ref) {
        this.movidos.push(node);
        // En navegadores reales, mover un nodo enfocado con insertBefore hace perder el foco
        if (doc.activeElement && node.contains(doc.activeElement)) {
          doc.activeElement = null;
        }
        const cur = this.children.indexOf(node);
        if (cur >= 0) this.children.splice(cur, 1);
        node.parentNode = this;
        if (!ref) {
          this.children.push(node);
        } else {
          const idx = this.children.indexOf(ref);
          assert.ok(idx >= 0, 'referencia no encontrada en insertBefore');
          this.children.splice(idx, 0, node);
        }
        return node;
      },
      focus(opts) {
        this.focusCalls.push(opts);
        const enfocable = this.getAttribute('tabindex') !== null;
        const visible = this.style.display !== 'none';
        if (enfocable && visible) {
          doc.activeElement = this;
        }
      }
    };
    return el;
  }

  return { doc, crearEl };
}

test('ordenarNodos: reordena los visibles sin mover el nodo enfocado y conserva el foco', () => {
  const { doc, crearEl } = crearDoc();
  const gN = crearEl('gN');
  const a = crearEl('a', { tabindex: '-1' });
  const b = crearEl('b', { tabindex: '0' });
  const c = crearEl('c', { tabindex: '-1' });
  const d = crearEl('d', { tabindex: '-1' });
  [a, b, c, d].forEach((n) => gN.appendChild(n));

  b.focus();
  assert.equal(doc.activeElement, b);

  ordenarNodos(gN, [d, c, b, a], doc.activeElement);

  assert.deepEqual(gN.children, [d, c, b, a]);
  assert.equal(gN.movidos.includes(b), false);
  assert.equal(doc.activeElement, b);
});

test('ordenarNodos: conserva el foco en un descendiente aunque haya nodos ocultos intercalados', () => {
  const { doc, crearEl } = crearDoc();
  const gN = crearEl('gN');
  const a = crearEl('a', { tabindex: '-1' });
  const oculto = crearEl('oculto', { tabindex: '-1' });
  oculto.style.display = 'none';
  const b = crearEl('b', { tabindex: '0' });
  const hijo = crearEl('hijo', { tabindex: '0' });
  b.appendChild(hijo);
  const c = crearEl('c', { tabindex: '-1' });
  [a, oculto, b, c].forEach((n) => gN.appendChild(n));

  hijo.focus();
  assert.equal(doc.activeElement, hijo);

  ordenarNodos(gN, [c, b, a], doc.activeElement);

  const visiblesEnDom = gN.children.filter((n) => n !== oculto);
  assert.deepEqual(visiblesEnDom, [c, b, a]);
  assert.equal(gN.movidos.includes(b), false);
  assert.equal(doc.activeElement, hijo);
});

test('ordenarNodos: sin nodo enfocado ordena todos los visibles', () => {
  const { crearEl } = crearDoc();
  const gN = crearEl('gN');
  const a = crearEl('a');
  const b = crearEl('b');
  const c = crearEl('c');
  [a, b, c].forEach((n) => gN.appendChild(n));

  ordenarNodos(gN, [c, a, b], null);

  assert.deepEqual(gN.children, [c, a, b]);
});

test('ajustarFocoFiltro: si el nodo enfocado queda oculto, mueve el foco con preventScroll a un nodo visible', () => {
  const { doc, crearEl } = crearDoc();
  const contenedor = crearEl('svg');
  const alba = { id: 'alba', rama: null, el: crearEl('alba', { tabindex: '-1' }) };
  const metodo = { id: 'metodo', rama: 'comun', el: crearEl('metodo', { tabindex: '-1' }) };
  const belladonna = { id: 'belladonna', rama: 'proy', el: crearEl('belladonna', { tabindex: '0' }) };
  const orden = [alba, metodo, belladonna];

  belladonna.el.focus();
  assert.equal(doc.activeElement, belladonna.el);

  const tabi = ajustarFocoFiltro(
    orden,
    2,
    (n) => n.rama === 'proy',
    doc.activeElement,
    contenedor
  );

  assert.equal(tabi, 0);
  assert.equal(belladonna.el.getAttribute('tabindex'), '-1');
  assert.equal(alba.el.getAttribute('tabindex'), '0');
  assert.equal(doc.activeElement, alba.el);
  assert.deepEqual(alba.el.focusCalls, [{ preventScroll: true }]);
  assert.equal(contenedor.focusCalls.length, 0);
});

test('ajustarFocoFiltro: si no queda ningun nodo visible, enfoca el contenedor del grafo con preventScroll', () => {
  const { doc, crearEl } = crearDoc();
  const contenedor = crearEl('svg');
  const metodo = { id: 'metodo', rama: 'comun', el: crearEl('metodo', { tabindex: '-1' }) };
  const belladonna = { id: 'belladonna', rama: 'proy', el: crearEl('belladonna', { tabindex: '0' }) };
  const orden = [metodo, belladonna];

  belladonna.el.focus();
  assert.equal(doc.activeElement, belladonna.el);

  ajustarFocoFiltro(orden, 1, () => true, doc.activeElement, contenedor);

  assert.equal(belladonna.el.getAttribute('tabindex'), '-1');
  assert.equal(contenedor.getAttribute('tabindex'), '-1');
  assert.equal(doc.activeElement, contenedor);
  assert.deepEqual(contenedor.focusCalls, [{ preventScroll: true }]);
});

test('ajustarFocoFiltro: no mueve el foco si el nodo activo sigue visible o el foco esta fuera del grafo', () => {
  const { doc, crearEl } = crearDoc();
  const contenedor = crearEl('svg');
  const botonFiltro = crearEl('btn', { tabindex: '0' });
  const alba = { id: 'alba', rama: null, el: crearEl('alba', { tabindex: '-1' }) };
  const metodo = { id: 'metodo', rama: 'comun', el: crearEl('metodo', { tabindex: '-1' }) };
  const belladonna = { id: 'belladonna', rama: 'proy', el: crearEl('belladonna', { tabindex: '0' }) };
  const orden = [alba, metodo, belladonna];

  // Foco en nodo que permanece visible al ocultar otra rama
  belladonna.el.focus();
  const tabi1 = ajustarFocoFiltro(orden, 2, (n) => n.rama === 'comun', doc.activeElement, contenedor);
  assert.equal(tabi1, 2);
  assert.equal(doc.activeElement, belladonna.el);
  assert.equal(alba.el.focusCalls.length, 0);
  assert.equal(contenedor.focusCalls.length, 0);

  // Foco en el boton de filtro al ocultar la rama del nodo con tabindex=0
  botonFiltro.focus();
  const tabi2 = ajustarFocoFiltro(orden, 2, (n) => n.rama === 'proy', doc.activeElement, contenedor);
  assert.equal(tabi2, 0);
  assert.equal(belladonna.el.getAttribute('tabindex'), '-1');
  assert.equal(alba.el.getAttribute('tabindex'), '0');
  assert.equal(doc.activeElement, botonFiltro);
  assert.equal(alba.el.focusCalls.length, 0);
  assert.equal(contenedor.focusCalls.length, 0);
});

test('ajustarFocoFiltro: restaura tabindex=0 cuando vuelve a haber nodos visibles tras ocultarlos todos', () => {
  const { doc, crearEl } = crearDoc();
  const contenedor = crearEl('svg');
  const metodo = { id: 'metodo', rama: 'comun', el: crearEl('metodo', { tabindex: '0' }) };
  const orden = [metodo];

  metodo.el.focus();
  const tabi1 = ajustarFocoFiltro(orden, 0, () => true, doc.activeElement, contenedor);
  assert.equal(metodo.el.getAttribute('tabindex'), '-1');
  assert.equal(doc.activeElement, contenedor);

  const tabi2 = ajustarFocoFiltro(orden, tabi1, () => false, doc.activeElement, contenedor);
  assert.equal(tabi2, 0);
  assert.equal(metodo.el.getAttribute('tabindex'), '0');
});
