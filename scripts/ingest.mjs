// ingest.mjs - valida CSV de consultas contra o recorte, sem misturar.
import { readFileSync } from "node:fs";
import { parseCsvConsultas } from "../src/pipeline.mjs";
const caminho = process.argv[2] ?? "data/modelo-consultas.csv";
const r = parseCsvConsultas(readFileSync(caminho, "utf8"));
if (!r.ok) { console.error(r.erro); process.exit(1); }
console.log(`ingest OK: ${r.linhas.length} linhas validas em ${caminho} (importado nao mistura com ancora oficial)`);
