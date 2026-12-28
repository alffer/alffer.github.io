'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const TEXTO = 'Elige primero a alguien del equipo o a Bit para seguirlo.';

function leerOficina() {
  return fs.readFileSync(path.join(__dirname, '..', 'oficina-viva.js'), 'utf8');
}

// Devuelve el cuerpo del manejador de btnSeguir (el click que no tiene objetivo).
function manejadorSeguir(src) {
  const inicio = src.indexOf('btnSeguir.addEventListener("click"');
  assert.notEqual(inicio, -1, 'No se encontró el manejador de btnSeguir');
  const fin = src.indexOf('cam.siguiendo = !cam.siguiendo;', inicio);
  assert.notEqual(fin, -1, 'No se encontró el final del bloque sin objetivo');
  return src.slice(inicio, fin);
}

describe('Seguir sin selección', () => {
  it('el aviso sin objetivo se encola para que se vea en el cartel', () => {
    const bloque = manejadorSeguir(leerOficina());
    assert.ok(
      bloque.includes(`encolarAviso("${TEXTO}")`),
      'El aviso debe pasar por encolarAviso con el texto visible'
    );
  });

  it('el mismo texto ya no se envía solo a anunciarSR en ese bloque', () => {
    const bloque = manejadorSeguir(leerOficina());
    assert.equal(
      bloque.includes(`anunciarSR("${TEXTO}")`),
      false,
      'anunciarSR no debe ser el único canal del aviso'
    );
  });

  it('encolarAviso está definido en oficina-viva.js', () => {
    assert.match(leerOficina(), /function encolarAviso\(/);
  });
});
