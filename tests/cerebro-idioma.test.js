'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function extractWithLangSource() {
  const filePath = path.join(__dirname, '..', 'cerebro.js');
  const src = fs.readFileSync(filePath, 'utf8');
  const start = src.indexOf('function withLang(');
  assert.notEqual(start, -1, 'No se encontró function withLang en cerebro.js');

  const openBrace = src.indexOf('{', start);
  assert.notEqual(openBrace, -1, 'No se encontró el cuerpo de withLang en cerebro.js');

  let depth = 0;
  let quote = null;
  for (let i = openBrace; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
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

  throw new Error('No se encontró el cierre de withLang en cerebro.js');
}

const withLangSource = extractWithLangSource();

function loadWithLang(locationUrl) {
  const parsed = new URL(locationUrl);
  const fakeLocation = {
    href: parsed.href,
    protocol: parsed.protocol,
    host: parsed.host,
    search: parsed.search,
  };
  return vm.runInNewContext(`(${withLangSource})`, {
    location: fakeLocation,
    URL,
    URLSearchParams,
  });
}

describe('withLang (cerebro.js)', () => {
  it('sin ?lang no modifica el enlace', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html');

    assert.equal(withLang('index.html'), 'index.html');
    assert.equal(withLang('index.html#sobre-mi'), 'index.html#sobre-mi');
    assert.equal(withLang('belladonna.html'), 'belladonna.html');
  });

  it('con ?lang no soportado u otros parámetros sin lang no modifica el enlace', () => {
    const withUnsupported = loadWithLang('https://alba.example/cerebro.html?lang=fr');
    assert.equal(withUnsupported('index.html#proyectos'), 'index.html#proyectos');

    const withOtherQuery = loadWithLang('https://alba.example/cerebro.html?foo=1');
    assert.equal(withOtherQuery('index.html#proyectos'), 'index.html#proyectos');
  });

  it('con ?lang=en añade ?lang=en antes del #', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=en');

    assert.equal(withLang('index.html#sobre-mi'), '/index.html?lang=en#sobre-mi');
    assert.equal(withLang('index.html#proyectos'), '/index.html?lang=en#proyectos');
    assert.equal(withLang('belladonna.html'), '/belladonna.html?lang=en');
    assert.equal(
      withLang('index.html?ref=grafo#sobre-mi'),
      '/index.html?ref=grafo&lang=en#sobre-mi'
    );
    assert.equal(
      withLang('index.html?lang=es#sobre-mi'),
      '/index.html?lang=en#sobre-mi'
    );
    assert.equal(withLang('/#sobre-mi'), '/?lang=en#sobre-mi');
  });

  it('con ?lang=es también propaga el parámetro antes del #', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=es');

    assert.equal(withLang('index.html#sobre-mi'), '/index.html?lang=es#sobre-mi');
  });

  it('en protocolo file: conserva el esquema y añade ?lang=en antes del #', () => {
    const withLang = loadWithLang('file:///tmp/cerebro.html?lang=en');

    assert.equal(
      withLang('index.html#sobre-mi'),
      'file:///tmp/index.html?lang=en#sobre-mi'
    );
  });

  it('no toca enlaces externos', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=en');

    assert.equal(
      withLang('https://ejemplo.com/index.html#seccion'),
      'https://ejemplo.com/index.html#seccion'
    );
    assert.equal(
      withLang('http://ejemplo.com/pagina.html'),
      'http://ejemplo.com/pagina.html'
    );
    assert.equal(
      withLang('//ejemplo.com/index.html#seccion'),
      '//ejemplo.com/index.html#seccion'
    );
  });

  it('no toca enlaces mailto ni otros esquemas', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=en');

    assert.equal(withLang('mailto:alba@example.com'), 'mailto:alba@example.com');
    assert.equal(withLang('MAILTO:alba@example.com'), 'MAILTO:alba@example.com');
    assert.equal(withLang('tel:+34600000000'), 'tel:+34600000000');
  });

  it('no toca anclas', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=en');

    assert.equal(withLang('#sobre-mi'), '#sobre-mi');
    assert.equal(withLang('#'), '#');
  });

  it('no toca recursos no HTML ni valores vacíos', () => {
    const withLang = loadWithLang('https://alba.example/cerebro.html?lang=en');

    assert.equal(withLang('cv.pdf'), 'cv.pdf');
    assert.equal(withLang(''), '');
    assert.equal(withLang(null), null);
  });
});
