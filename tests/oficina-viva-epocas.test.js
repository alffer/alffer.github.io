const test = require("node:test");
const assert = require("node:assert/strict");
const { EPOCAS, epocaDe, enRango, parsearFecha, fechaDeUrl } = require("../oficina-viva-epocas.js");

test("epocaDe: primer y último día de Navidad", () => {
  assert.deepEqual(epocaDe("2026-12-01"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 1)), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe("2027-01-06"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2027, 0, 6)), { estacion: null, fiesta: "navidad" });
});

test("epocaDe: el día de antes y el de después de Navidad", () => {
  assert.deepEqual(epocaDe("2026-11-30"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(new Date(2026, 10, 30)), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe("2027-01-07"), { estacion: null, fiesta: null });
  assert.deepEqual(epocaDe(new Date(2027, 0, 7)), { estacion: null, fiesta: null });
});

test("epocaDe: cruce de año y día de Navidad", () => {
  assert.deepEqual(epocaDe("2026-12-25"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe("2026-12-31"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe("2027-01-01"), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2026, 11, 31)), { estacion: null, fiesta: "navidad" });
  assert.deepEqual(epocaDe(new Date(2027, 0, 1)), { estacion: null, fiesta: "navidad" });
});

test("epocaDe: fecha fuera de Navidad sin decorado implementado", () => {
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
  assert.deepEqual(epocaDe(nav), { estacion: null, fiesta: "navidad" });

  const nov = fechaDeUrl("?lang=en&fecha=2027-11-15");
  assert.ok(nov instanceof Date);
  assert.deepEqual(epocaDe(nov), { estacion: null, fiesta: null });

  assert.equal(fechaDeUrl("?fecha=2026-02-30"), null);
  assert.equal(fechaDeUrl("?fecha=invalida"), null);
  assert.equal(fechaDeUrl("?lang=en"), null);
  assert.equal(fechaDeUrl(""), null);
});

test("enRango y tabla EPOCAS: admite rangos dentro del año y que cruzan el año", () => {
  assert.equal(enRango("02-10", "02-10", "02-14"), true);
  assert.equal(enRango("02-15", "02-10", "02-14"), false);
  assert.equal(enRango("12-31", "12-01", "01-06"), true);
  assert.equal(enRango("01-01", "12-01", "01-06"), true);
  assert.equal(enRango("11-30", "12-01", "01-06"), false);
  assert.equal(parsearFecha("2028-02-29") instanceof Date, true);
  assert.ok(EPOCAS.some((e) => e.id === "navidad" && e.capa === "fiesta" && e.inicio === "12-01" && e.fin === "01-06"));
});
