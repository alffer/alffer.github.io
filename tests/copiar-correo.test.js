const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { correoDeHref, copiarTexto, iniciarCopiarCorreo } = require("../nav.js");

function crearElemento(tag) {
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    type: "",
    children: [],
    parentNode: null,
    textContent: "",
    get className() {
      return attrs.get("class") || "";
    },
    set className(v) {
      attrs.set("class", String(v));
    },
    classList: {
      add(c) {
        const set = new Set((attrs.get("class") || "").split(/\s+/).filter(Boolean));
        set.add(c);
        attrs.set("class", Array.from(set).join(" "));
      },
      remove(c) {
        const set = new Set((attrs.get("class") || "").split(/\s+/).filter(Boolean));
        set.delete(c);
        attrs.set("class", Array.from(set).join(" "));
      },
      contains(c) {
        return (attrs.get("class") || "").split(/\s+/).includes(c);
      }
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    appendChild(child) {
      child.parentNode = el;
      el.children.push(child);
      return child;
    },
    insertBefore(child, ref) {
      child.parentNode = el;
      const idx = ref ? el.children.indexOf(ref) : -1;
      if (idx === -1) el.children.push(child);
      else el.children.splice(idx, 0, child);
      return child;
    },
    get nextSibling() {
      if (!el.parentNode) return null;
      const idx = el.parentNode.children.indexOf(el);
      return idx >= 0 && idx + 1 < el.parentNode.children.length ? el.parentNode.children[idx + 1] : null;
    },
    get nextElementSibling() {
      return el.nextSibling;
    },
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    click() {
      for (const fn of listeners.get("click") || []) fn();
    }
  };
  return el;
}

function crearDocContacto(enlacesSpec) {
  const cta = crearElemento("div");
  cta.className = "contact-cta";
  const enlaces = enlacesSpec.map(({ href, text }) => {
    const a = crearElemento("a");
    a.className = "btn";
    a.setAttribute("href", href);
    a.textContent = text;
    cta.appendChild(a);
    return a;
  });
  const doc = {
    createElement: crearElemento,
    querySelectorAll(sel) {
      if (sel === ".contact a[href]") return enlaces;
      return [];
    }
  };
  return { doc, cta, enlaces };
}

test("correoDeHref: extrae la dirección de enlaces mailto válidos e ignora el resto", () => {
  assert.equal(correoDeHref("mailto:persona@ejemplo.test"), "persona@ejemplo.test");
  assert.equal(correoDeHref("  MAILTO:Persona@Ejemplo.test?subject=Hola  "), "Persona@Ejemplo.test");
  assert.equal(correoDeHref("mailto:persona%2Bweb@ejemplo.test#pie"), "persona+web@ejemplo.test");
  assert.equal(correoDeHref("mailto:"), "");
  assert.equal(correoDeHref("mailto:?subject=Hola"), "");
  assert.equal(correoDeHref("https://ejemplo.test"), "");
  assert.equal(correoDeHref("#contacto"), "");
  assert.equal(correoDeHref(null), "");
});

test("copiarTexto: devuelve true al copiar y false si el portapapeles falla o no existe", async () => {
  let copiado = null;
  const okNav = { clipboard: { writeText: async (t) => { copiado = t; } } };
  assert.equal(await copiarTexto("persona@ejemplo.test", okNav), true);
  assert.equal(copiado, "persona@ejemplo.test");

  const failNav = { clipboard: { writeText: async () => { throw new Error("denegado"); } } };
  assert.equal(await copiarTexto("persona@ejemplo.test", failNav), false);

  const syncThrowNav = { clipboard: { writeText: () => { throw new Error("bloqueado"); } } };
  assert.equal(await copiarTexto("persona@ejemplo.test", syncThrowNav), false);

  assert.equal(await copiarTexto("persona@ejemplo.test", {}), false);
  assert.equal(await copiarTexto("persona@ejemplo.test", null), false);
  assert.equal(await copiarTexto("", okNav), false);
});

test("iniciarCopiarCorreo: inyecta botón discreto junto al mailto, copia y anuncia con aria-live", async () => {
  const { doc, cta } = crearDocContacto([
    { href: "mailto:persona@ejemplo.test", text: "Escríbeme un email" },
    { href: "https://ejemplo.test/perfil", text: "Perfil" }
  ]);
  let escrito = null;
  const botones = iniciarCopiarCorreo(doc, {
    duracion: 50,
    navigator: { clipboard: { writeText: async (t) => { escrito = t; } } }
  });

  assert.equal(botones.length, 1);
  const btn = botones[0];
  assert.equal(btn.tagName, "BUTTON");
  assert.equal(btn.type, "button");
  assert.equal(btn.classList.contains("btn"), true);
  assert.equal(btn.classList.contains("ghost"), true);
  assert.equal(btn.classList.contains("alt"), true);
  assert.equal(btn.classList.contains("btn-copiar"), true);

  // Colocado justo después del enlace mailto y antes del siguiente enlace
  assert.equal(cta.children[1], btn);
  const live = cta.children[2];
  assert.equal(live.getAttribute("aria-live"), "polite");
  assert.equal(live.textContent, "");

  // Tres etiquetas apiladas en el mismo contenedor para no cambiar de tamaño
  const caja = btn.children[0];
  assert.equal(caja.children[0].textContent, "Copiar correo");
  assert.equal(caja.children[1].textContent, "Copiado");
  assert.equal(caja.children[1].getAttribute("aria-hidden"), "true");
  assert.equal(caja.children[2].textContent, "No se pudo copiar");
  assert.equal(caja.children[2].getAttribute("aria-hidden"), "true");

  // No duplica el botón si se llama de nuevo
  assert.equal(iniciarCopiarCorreo(doc).length, 0);

  btn.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(escrito, "persona@ejemplo.test");
  assert.equal(btn.classList.contains("is-copiado"), true);
  assert.equal(btn.classList.contains("is-error"), false);
  assert.equal(live.textContent, "Copiado");

  // Tras el momento de aviso, vuelve al estado inicial
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(btn.classList.contains("is-copiado"), false);
  assert.equal(btn.classList.contains("is-error"), false);
  assert.equal(live.textContent, "");
});

test("iniciarCopiarCorreo: si copiarTexto falla muestra y anuncia «No se pudo copiar» y luego vuelve a su estado", async () => {
  const { doc, cta } = crearDocContacto([
    { href: "mailto:persona@ejemplo.test", text: "Escríbeme un email" }
  ]);
  const botones = iniciarCopiarCorreo(doc, {
    duracion: 40,
    navigator: {}
  });

  const btn = botones[0];
  const live = cta.children[2];
  assert.equal(btn.children[0].children[2].textContent, "No se pudo copiar");

  btn.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(btn.classList.contains("is-copiado"), false);
  assert.equal(btn.classList.contains("is-error"), true);
  assert.equal(live.textContent, "No se pudo copiar");

  await new Promise((r) => setTimeout(r, 80));
  assert.equal(btn.classList.contains("is-error"), false);
  assert.equal(btn.classList.contains("is-copiado"), false);
  assert.equal(live.textContent, "");
});

test("iniciarCopiarCorreo: en inglés usa las traducciones y si falla muestra y anuncia Could not copy", async () => {
  const { doc, cta } = crearDocContacto([
    { href: "mailto:persona@ejemplo.test", text: "Send me an email" }
  ]);
  const dict = {
    "Copiar correo": "Copy email",
    "Copiado": "Copied",
    "No se pudo copiar": "Could not copy"
  };
  const botones = iniciarCopiarCorreo(doc, {
    T: (s) => dict[s] || s,
    duracion: 40,
    navigator: { clipboard: { writeText: async () => { throw new Error("sin permiso"); } } }
  });

  const btn = botones[0];
  const live = cta.children[2];
  assert.equal(btn.children[0].children[0].textContent, "Copy email");
  assert.equal(btn.children[0].children[1].textContent, "Copied");
  assert.equal(btn.children[0].children[2].textContent, "Could not copy");

  btn.click();
  await new Promise((r) => setImmediate(r));
  assert.equal(btn.classList.contains("is-copiado"), false);
  assert.equal(btn.classList.contains("is-error"), true);
  assert.equal(live.textContent, "Could not copy");

  await new Promise((r) => setTimeout(r, 80));
  assert.equal(btn.classList.contains("is-error"), false);
  assert.equal(btn.classList.contains("is-copiado"), false);
  assert.equal(live.textContent, "");
});

test("integración: traducciones en i18n.js, sin correo escrito en nav.js y páginas con los recursos", () => {
  const raiz = path.resolve(__dirname, "..");
  const navSrc = fs.readFileSync(path.join(raiz, "nav.js"), "utf8");
  assert.equal(/@gmail\.com/i.test(navSrc), false);

  const i18nSrc = fs.readFileSync(path.join(raiz, "i18n.js"), "utf8");
  assert.match(i18nSrc, /"Copiar correo"\s*:\s*"Copy email"/);
  assert.match(i18nSrc, /"Copiado"\s*:\s*"Copied"/);
  assert.match(i18nSrc, /"No se pudo copiar"\s*:\s*"Could not copy"/);

  const pieCss = fs.readFileSync(path.join(raiz, "pie.css"), "utf8");
  assert.match(pieCss, /\.btn-copiar-txt\{[^}]*display:inline-grid/);
  assert.match(pieCss, /\.btn-copiar-lbl,\.btn-copiar-ok,\.btn-copiar-err\{[^}]*grid-area:1\/1/);
  assert.match(pieCss, /\.btn-copiar\.is-error \.btn-copiar-err\{[^}]*opacity:1/);
  assert.match(pieCss, /prefers-reduced-motion:reduce\)\{[^}]*\.btn-copiar-err/);

  for (const pag of ["index.html", "belladonna.html", "sandow.html", "zephyra.html", "molorramo.html"]) {
    const html = fs.readFileSync(path.join(raiz, pag), "utf8");
    assert.match(html, /href="mailto:/, pag + " mantiene su enlace mailto");
    assert.match(html, /src="i18n\.js"/, pag + " carga i18n.js");
    assert.match(html, /src="nav\.js"/, pag + " carga nav.js");
    assert.match(html, /href="pie\.css"/, pag + " carga pie.css");
    assert.equal(html.includes("Copiar correo"), false, pag + " no lleva el botón sin JS");
  }
});
