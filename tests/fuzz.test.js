import { test } from "node:test";
import assert from "node:assert/strict";
import { simularCobranca, distribuicaoCenarios, filtrarMeses } from "../src/analytics.mjs";
import { MESES_RECORTE } from "../src/data.mjs";
import { parseCsvConsultas } from "../src/pipeline.mjs";
test("fuzz deterministico do simulador e filtros", () => {
  let seed = 42; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2000; i += 1) {
    const r = simularCobranca({ clientes: rnd() * 1e6 - 100, ticket: rnd() * 500, adesaoPct: rnd() * 200 - 50, inadimplenciaPct: rnd() * 200 - 50, custoBoleto: rnd() * 10 });
    assert.ok(Number.isFinite(r.receitaLiquida) && r.receitaLiquida >= 0);
    assert.ok(r.receitaLiquida <= r.receitaBruta + 1e-9);
  }
  assert.ok(distribuicaoCenarios({ clientes: 0, ticket: 0, adesaoPct: 0, inadimplenciaPct: 0 }).max === 0);
  assert.ok(Array.isArray(filtrarMeses(MESES_RECORTE, { ano: "x", busca: "<script>" })));
  assert.equal(parseCsvConsultas("mes;pagamentos\n" + "2026-01;1\n".repeat(3000)).linhas.length, 2000);
});
