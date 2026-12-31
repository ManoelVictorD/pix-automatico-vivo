import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { request } from "node:http";
import test from "node:test";
import { filtrarMeses } from "../src/analytics.mjs";
import { MESES_RECORTE } from "../src/data.mjs";
import { criarServidor } from "../scripts/serve.mjs";
test("ESP-14 pares dos filtros do dashboard", () => {
  for (const ano of ["todos", "2025", "2026"]) for (const natureza of ["todos", "ancora", "nao-publicado-no-recorte"])
    for (const busca of ["", "2026", "2025-07"]) {
      const recorte = filtrarMeses(MESES_RECORTE, { ano, natureza, busca });
      for (const m of recorte) {
        if (ano !== "todos") assert.equal(m.ano, Number(ano));
        if (natureza !== "todos") assert.equal(m.natureza, natureza);
      }
    }
});
test("ESP-10 queima multijanela", () => {
  const rodar = (e, t) => spawnSync(process.execPath, ["scripts/taxa-de-queima.mjs", String(e), String(t), "0.01"], { encoding: "utf8" });
  assert.equal(rodar(15, 250).status, 1);
  assert.equal(JSON.parse(rodar(15, 250).stdout).taxaDeQueima, 6);
  assert.equal(rodar(1, 1000).status, 0);
});
test("ESP-11 metodo adulterado recebe 405", async () => {
  const porta = 45114; const servidor = criarServidor(undefined, porta);
  await new Promise((r) => servidor.listen(porta, "127.0.0.1", r));
  const pedir = (metodo) => new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port: porta, path: "/index.html", method: metodo }, (res) => { let c = ""; res.on("data", (d) => { c += d; }); res.on("end", () => resolve({ status: res.statusCode, corpo: c })); });
    req.on("error", reject); req.end();
  });
  try {
    assert.equal((await pedir("GET")).status, 200);
    for (const m of ["POST", "PUT", "DELETE"]) assert.equal((await pedir(m)).status, 405, m);
  } finally { await new Promise((r) => servidor.close(r)); }
});
