// export-data.mjs - gera data/ a partir das ancoras versionadas.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ANCORAS, MESES_RECORTE, FRESCOR, MARCOS } from "../src/data.mjs";
import { gerarCsvMeses, gerarResumoTexto } from "../src/analytics.mjs";
const raiz = process.cwd();
mkdirSync(join(raiz, "data"), { recursive: true });
writeFileSync(join(raiz, "data", "contexto-oficial.json"), JSON.stringify({ frescor: FRESCOR, ancoras: ANCORAS, marcos: MARCOS }, null, 2) + "\n");
writeFileSync(join(raiz, "data", "meses.csv"), gerarCsvMeses(MESES_RECORTE));
writeFileSync(join(raiz, "data", "resumo-recorte.txt"), gerarResumoTexto(ANCORAS, FRESCOR) + "\n");
writeFileSync(join(raiz, "data", "modelo-consultas.csv"), "mes;pagamentos\n2026-11;11980000\n");
console.log("data/contexto-oficial.json, data/meses.csv, data/resumo-recorte.txt e data/modelo-consultas.csv gerados.");
