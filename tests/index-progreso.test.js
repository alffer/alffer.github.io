const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("index.html tiene una única barra de progreso de scroll (.scroll-prog) sin #progress duplicado", () => {
  const barras = html.match(/<div\b[^>]*class="scroll-prog"[^>]*>/g) || [];
  assert.equal(barras.length, 1);
  assert.equal(/\bid="progress"\b/.test(html), false);
  assert.equal(/#progress\b/.test(html), false);
  assert.equal(/getElementById\(['"]progress['"]\)/.test(html), false);
});

test("index.html oculta .scroll-prog con prefers-reduced-motion: reduce", () => {
  const bloques = html.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\n\}/g) || [];
  assert.ok(bloques.some((b) => /\.scroll-prog\s*\{[^}]*display\s*:\s*none/.test(b)));
});

test("index.html actualiza --p en una sola rutina de scroll", () => {
  const actualizaciones = html.match(/setProperty\(\s*['"]--p['"]/g) || [];
  assert.equal(actualizaciones.length, 1);
});
