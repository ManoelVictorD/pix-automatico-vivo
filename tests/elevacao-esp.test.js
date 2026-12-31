import { test } from "node:test";
import assert from "node:assert/strict";
import * as analytics from "../src/analytics.mjs";
test("superficie exportada do nucleo analitico", () => {
  for (const nome of ["normalizarTexto", "formatarNumero", "formatarValor", "formatarPct", "crescimento", "totalPixImplicito", "fracaoLog", "fracaoBarra", "filtrarMeses", "ordenarMeses", "simularCobranca", "rankingCenarios", "distribuicaoCenarios", "estadoFrescor", "validarAncoras", "gerarCsvMeses", "gerarResumoTexto"]) {
    assert.equal(typeof analytics[nome], "function", nome);
  }
});
