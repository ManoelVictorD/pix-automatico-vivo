import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// DOM minimo para os estados, sem dependencia nova.
function docFalso() {
  const criar = (tag) => ({ tag, children: [], dataset: {}, className: "", textContent: "",
    append(...n) { this.children.push(...n); }, setAttribute() {} });
  return { createElement: criar };
}
import { montarVazio, montarCarregando, montarErro } from "../src/estados.mjs";
test("estados vazio, carregando e erro", () => {
  const doc = docFalso();
  assert.equal(montarVazio(doc).dataset.estado, "vazio");
  const carregando = montarCarregando(doc);
  assert.equal(carregando.dataset.estado, "carregando");
  assert.match(carregando.children[1].textContent, /Carregando/);
  assert.equal(montarErro(doc, "falhou").dataset.estado, "erro");
  const html = readFileSync("index.html", "utf8");
  assert.match(html, /id="filtro-erro" class="erro" role="alert"/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /data-aba="simulador"/);
  assert.match(html, /id="tabela-meses"/);
});
