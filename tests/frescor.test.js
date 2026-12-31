import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FRESCOR, ANCORAS } from "../src/data.mjs";
test("frescor vigente e fonte em toda ancora", () => {
  const hoje = new Date().toISOString().slice(0, 10);
  assert.ok(hoje <= FRESCOR.revisarAte, `recorte vencido em ${FRESCOR.revisarAte}: reconferir dados abertos do Banco Central`);
  for (const a of ANCORAS) { assert.ok(a.fonte.length > 10); assert.match(a.dataFonte, /^\d{4}-\d{2}-\d{2}$/); }
  const csv = readFileSync("data/meses.csv", "utf8");
  assert.match(csv, /^mes;rotulo;/); assert.ok(csv.includes("2026-11"));
});
