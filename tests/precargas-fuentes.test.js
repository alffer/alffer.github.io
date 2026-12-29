const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const RAIZ = path.resolve(__dirname, "..");
const PAGINAS = [
  "index.html",
  "belladonna.html",
  "sandow.html",
  "zephyra.html",
  "molorramo.html",
  "oficina.html",
  "cerebro.html"
];
const CASOS = ["belladonna.html", "sandow.html", "zephyra.html", "molorramo.html"];

function precargasFuentes(html) {
  const res = [];
  const re = /<link\b[^>]*\brel="preload"[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    if (!/\bas="font"/i.test(tag)) continue;
    const href = /\bhref="([^"]+)"/i.exec(tag);
    if (href) res.push(href[1]);
  }
  return res;
}

test("precargas de fuentes: todas apuntan a archivos existentes y declarados en fuentes.css", () => {
  const fuentesCss = fs.readFileSync(path.join(RAIZ, "fuentes.css"), "utf8");
  for (const pagina of PAGINAS) {
    const html = fs.readFileSync(path.join(RAIZ, pagina), "utf8");
    const precargas = precargasFuentes(html);
    assert.ok(precargas.length > 0, `${pagina} debería precargar al menos una fuente`);
    for (const href of precargas) {
      assert.equal(
        fs.existsSync(path.join(RAIZ, href)),
        true,
        `${pagina}: no existe la fuente precargada ${href}`
      );
      assert.equal(
        fuentesCss.includes(`url(${href})`),
        true,
        `${pagina}: ${href} no está declarada en fuentes.css`
      );
    }
  }
});

test("casos de estudio: precargan ibm-plex-mono-400 (usado en .ficha) y no ibm-plex-mono-500 (sin uso)", () => {
  for (const caso of CASOS) {
    const html = fs.readFileSync(path.join(RAIZ, caso), "utf8");
    const precargas = precargasFuentes(html);
    assert.equal(
      precargas.includes("fuentes/ibm-plex-mono-500.woff2"),
      false,
      `${caso}: no debe precargar fuentes/ibm-plex-mono-500.woff2 (peso 500 sin uso)`
    );
    assert.equal(
      precargas.includes("fuentes/ibm-plex-mono-400.woff2"),
      true,
      `${caso}: debe precargar fuentes/ibm-plex-mono-400.woff2 (usado en .ficha)`
    );
  }
});
