const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const RAIZ = path.resolve(__dirname, "..");
const CODIGO = fs.readFileSync(path.join(RAIZ, "placa.js"), "utf8");
const AHORA = Date.parse("2026-12-30T12:00:00Z");
const DIA = 864e5;

function fecha(offsetDias) {
  return new Date(AHORA + offsetDias * DIA).toISOString().slice(0, 10);
}

// Ejecuta placa.js real con reloj fijo y devuelve cuántas notas se pintan.
async function notasPintadas(fechaCarbono) {
  const hijos = [];
  const pie = { appendChild: (h) => hijos.push(h) };
  const elemento = () => ({
    children: [],
    appendChild(h) { this.children.push(h); },
    insertAdjacentHTML() {},
    setAttribute() {}
  });
  class DateFija extends Date {
    constructor(...a) { a.length ? super(...a) : super(AHORA); }
    static now() { return AHORA; }
  }
  const contexto = {
    Date: DateFija,
    Promise,
    window: { fetch: true },
    document: {
      querySelector: (s) => (s === ".foot-legal" ? pie : null),
      createElement: elemento,
      createTextNode: () => ({})
    },
    fetch: (url) => Promise.resolve({
      ok: true,
      json: () => Promise.resolve(url === "notas.json" ? { carbono: { nota: "A", fecha: fechaCarbono } } : null)
    })
  };
  contexto.window.fetch = contexto.fetch;
  vm.runInNewContext(CODIGO, contexto);
  await new Promise((r) => setTimeout(r, 20));
  return hijos.length;
}

test("placa: una nota con fecha futura de más de un día se rechaza", async () => {
  assert.equal(await notasPintadas(fecha(5)), 0);
});

test("placa: una nota de hace 74 días se acepta", async () => {
  assert.equal(await notasPintadas(fecha(-74)), 1);
});

test("placa: una nota de hace más de 75 días se rechaza", async () => {
  assert.equal(await notasPintadas(fecha(-80)), 0);
});
