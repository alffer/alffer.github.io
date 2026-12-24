const test = require("node:test");
const assert = require("node:assert/strict");
const { EPOCAS, epocaDe, enRango, parsearFecha, fechaDeUrl, cielo, casillas, objetos, llevaGorro } = require("../oficina-viva-epocas.js");

test("epocaDe: primer y último día de Navidad", () => {
  assert.deepEqual(epocaDe("2026-12-01"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 1)), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe("2027-01-06"), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2027, 0, 6)), { estacion: "invierno", fiesta: "navidad" });
});

test("epocaDe: el día de antes y el de después de Navidad", () => {
  assert.deepEqual(epocaDe("2026-11-30"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(new Date(2026, 10, 30)), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2027-01-07"), { estacion: "invierno", fiesta: null });
  assert.deepEqual(epocaDe(new Date(2027, 0, 7)), { estacion: "invierno", fiesta: null });
});

test("epocaDe: primer y último día de invierno, y sus bordes", () => {
  assert.deepEqual(epocaDe("2026-12-20"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe("2026-12-21"), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 21)), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe("2027-01-20"), { estacion: "invierno", fiesta: null });
  assert.deepEqual(epocaDe("2028-02-29"), { estacion: "invierno", fiesta: null });
  assert.deepEqual(epocaDe("2027-03-19"), { estacion: "invierno", fiesta: null });
  assert.deepEqual(epocaDe(new Date(2027, 2, 19)), { estacion: "invierno", fiesta: null });
  assert.deepEqual(epocaDe("2027-03-20"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(new Date(2027, 2, 20)), { estacion: null, fiesta: null });
});

test("epocaDe: cruce de año y 25 de diciembre con invierno y Navidad a la vez", () => {
  assert.deepEqual(epocaDe("2026-12-25"), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 25)), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe("2026-12-31"), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe("2027-01-01"), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 31)), { estacion: "invierno", fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2027, 0, 1)), { estacion: "invierno", fiesta: "navidad" });
});

test("epocaDe: fechas sin decorado implementado", () => {
  assert.deepEqual(epocaDe("2027-11-15"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2027-07-10"), { estacion: null, fiesta: null });
});

test("epocaDe: fechas no válidas devuelven null en ambas capas", () => {
  assert.deepEqual(epocaDe("no-es-fecha"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2026-13-01"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2026-02-30"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2026-02-29"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2026-00-10"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(new Date("invalid")), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(null), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(undefined), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(""), { estacion: null, fiesta: null });
});

test("fechaDeUrl: lee ?fecha=AAAA-MM-DD válida e ignora fechas no válidas", () => {
  const nav = fechaDeUrl("?fecha=2026-12-25");
  assert.ok(nav instanceof Date);
  assert.deepEqual(epocaDe(nav), { estacion: "invierno", fiesta: "navidad" });

  const inv = fechaDeUrl("?fecha=2027-01-20");
  assert.ok(inv instanceof Date);
  assert.deepEqual(epocaDe(inv), { estacion: "invierno", fiesta: null });

  const nov = fechaDeUrl("?lang=en&fecha=2027-11-15");
  assert.ok(nov instanceof Date);
  assert.deepEqual(epocaDe(nov), { estacion: null, fiesta: null });

  assert.equal(fechaDeUrl("?fecha=2026-02-30"), null);
  assert.equal(fechaDeUrl("?fecha=invalida"), null);
  assert.equal(fechaDeUrl("?lang=en"), null);
  assert.equal(fechaDeUrl(""), null);
});

test("cielo: más pálido solo de día en invierno", () => {
  const epInv = epocaDe("2027-01-20");
  const epNavInv = epocaDe("2026-12-25");
  const epVer = epocaDe("2027-07-10");
  const dia = cielo(epInv, false);
  assert.ok(dia && typeof dia.top === "string" && typeof dia.mid === "string" && typeof dia.low === "string");
  assert.deepEqual(cielo(epNavInv, false), dia);
  assert.equal(cielo(epInv, true), null);
  assert.equal(cielo(epVer, false), null);
});

test("enRango y tabla EPOCAS: admite rangos dentro del año y que cruzan el año", () => {
  assert.equal(enRango("02-10", "02-10", "02-14"), true);
  assert.equal(enRango("02-15", "02-10", "02-14"), false);
  assert.equal(enRango("12-31", "12-01", "01-06"), true);
  assert.equal(enRango("01-01", "12-01", "01-06"), true);
  assert.equal(enRango("11-30", "12-01", "01-06"), false);
  assert.equal(enRango("12-21", "12-21", "03-19"), true);
  assert.equal(enRango("03-19", "12-21", "03-19"), true);
  assert.equal(enRango("03-20", "12-21", "03-19"), false);
  assert.equal(parsearFecha("2028-02-29") instanceof Date, true);
  assert.ok(EPOCAS.some((e) => e.id === "navidad" && e.capa === "fiesta" && e.inicio === "12-01" && e.fin === "01-06"));
  assert.ok(EPOCAS.some((e) => e.id === "invierno" && e.capa === "estacion" && e.inicio === "12-21" && e.fin === "03-19"));
});

test("Navidad: árbol y gorros solo del 1 de diciembre al 6 de enero", () => {
  const mapa = { TS: 16, SALA_RECEPCION: { x0: 2, y1: 27 } };
  for (const f of ["2026-12-01", "2026-12-25", "2027-01-06", "2027-12-24"]) {
    assert.deepEqual(casillas(epocaDe(f), mapa), [{ x: 4, y: 27 }, { x: 5, y: 27 }]);
    assert.equal(objetos(epocaDe(f), mapa).length, 1);
    assert.equal(llevaGorro(epocaDe(f)), true);
  }
  for (const f of ["2026-11-30", "2027-01-07"]) {
    assert.deepEqual(casillas(epocaDe(f), mapa), []);
    assert.deepEqual(objetos(epocaDe(f), mapa), []);
    assert.equal(llevaGorro(epocaDe(f)), false);
  }
});
