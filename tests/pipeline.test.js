import { test } from "node:test";
import assert from "node:assert/strict";
import { ANCORAS, MESES_RECORTE } from "../src/data.mjs";
import { validarRecorte, derivarResumo, parseCsvConsultas } from "../src/pipeline.mjs";
test("recorte valido e resumo derivado", () => {
  assert.deepEqual(validarRecorte(ANCORAS, MESES_RECORTE), []);
  const r = derivarResumo(ANCORAS, MESES_RECORTE);
  assert.equal(r.mesesComAncora, 2); assert.ok(r.coberturaPct < 20);
  assert.ok(validarRecorte(ANCORAS, [...MESES_RECORTE, MESES_RECORTE[0]]).length > 0);
});
test("csv de consultas fail-closed", () => {
  assert.equal(parseCsvConsultas("mes;pagamentos\n2026-11;100").linhas.length, 1);
  assert.equal(parseCsvConsultas("lixo").ok, false);
  assert.equal(parseCsvConsultas("mes;pagamentos\n2026-13;100").ok, true);
  assert.equal(parseCsvConsultas("mes;pagamentos\nruim;100").ok, false);
  assert.equal(parseCsvConsultas(null).ok, false);
  assert.equal(parseCsvConsultas("").ok, false);
});
