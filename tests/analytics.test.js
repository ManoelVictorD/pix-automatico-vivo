import { test } from "node:test";
import assert from "node:assert/strict";
import { ANCORAS, MESES_RECORTE, CENARIOS_PADRAO, FRESCOR } from "../src/data.mjs";
import * as a from "../src/analytics.mjs";
test("ancoras publicadas e crescimento derivado", () => {
  assert.equal(ANCORAS[0].pagamentos, 1671);
  assert.equal(ANCORAS[1].pagamentos, 11980000);
  const c = a.crescimento(ANCORAS);
  assert.equal(c.meses, 16); assert.ok(c.multiplo > 7000 && c.multiplo < 7300);
  assert.ok(c.taxaMensalImplicitaPct > 70);
  assert.equal(a.crescimento([]), null);
  assert.ok(Math.abs(a.totalPixImplicito(ANCORAS[1]) - 7487500000) < 1000);
  assert.equal(a.totalPixImplicito(ANCORAS[0]), null);
});
test("mes sem ancora e null, nunca zero", () => {
  const sem = MESES_RECORTE.filter((m) => m.pagamentos == null);
  assert.ok(sem.length > 10);
  assert.ok(sem.every((m) => m.natureza === "nao-publicado-no-recorte"));
  assert.equal(a.formatarNumero(null), "não publicado");
  assert.equal(a.formatarPct(null), "não publicado");
  assert.equal(a.formatarValor(null), "não publicado");
});
test("filtros cruzados e ordenacao com null por ultimo", () => {
  assert.equal(a.filtrarMeses(MESES_RECORTE, { ano: "2026", natureza: "ancora" }).length, 1);
  assert.equal(a.filtrarMeses(MESES_RECORTE, { busca: "2025-07" }).length, 1);
  assert.equal(a.filtrarMeses(MESES_RECORTE, {}).length, MESES_RECORTE.length);
  const ord = a.ordenarMeses(MESES_RECORTE, "pagamentos", "desc");
  assert.equal(ord[0].pagamentos, 11980000); assert.equal(ord[ord.length - 1].pagamentos, null);
  assert.equal(a.ordenarMeses(MESES_RECORTE, "id", "asc")[0].id, "2025-07");
});
test("simulador, ranking e distribuicao deterministica", () => {
  const base = { clientes: 500, ticket: 80, adesaoPct: 25, inadimplenciaPct: 5, custoBoleto: 3.5 };
  const r = a.simularCobranca(base);
  assert.equal(r.aderentes, 125); assert.equal(r.receitaBruta, 10000); assert.equal(r.receitaLiquida, 9500);
  assert.equal(a.simularCobranca({ clientes: -1, ticket: "x", adesaoPct: 999, inadimplenciaPct: -5 }).receitaLiquida, 0);
  const rank = a.rankingCenarios(CENARIOS_PADRAO, base);
  assert.equal(rank[0].id, "acelerado"); assert.equal(rank[2].id, "conservador");
  const d1 = a.distribuicaoCenarios(base); const d2 = a.distribuicaoCenarios(base);
  assert.deepEqual(d1, d2); assert.equal(d1.faixas.reduce((s, n) => s + n, 0), 240);
  assert.ok(d1.p10 <= d1.mediana && d1.mediana <= d1.p90);
});
test("formatos, fracoes, frescor, csv e resumo", () => {
  assert.equal(a.formatarNumero(11980000), "11.980.000");
  assert.equal(a.formatarPct(0.16), "0,16%");
  assert.ok(a.fracaoLog(1671, 11980000) > 0.3); assert.equal(a.fracaoLog(0, 10), 0);
  assert.equal(a.fracaoBarra(5, 10), 0.5); assert.equal(a.fracaoBarra(0, 0), 0);
  assert.equal(a.estadoFrescor(FRESCOR, "2027-01-31"), "vigente");
  assert.equal(a.estadoFrescor(FRESCOR, "2027-02-01"), "vencido");
  assert.deepEqual(a.validarAncoras(ANCORAS), []);
  assert.ok(a.validarAncoras([{ id: "x", pagamentos: -1 }]).length >= 2);
  const csv = a.gerarCsvMeses(MESES_RECORTE);
  assert.ok(csv.startsWith("mes;rotulo;")); assert.ok(csv.includes("2026-11"));
  assert.ok(a.gerarResumoTexto(ANCORAS, FRESCOR).includes("11.980.000"));
  assert.equal(a.gerarResumoTexto([], FRESCOR), "Sem ancoras suficientes no recorte.");
  assert.equal(a.normalizarTexto(" Automático "), "automatico");
});
