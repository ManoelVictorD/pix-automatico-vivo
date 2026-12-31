// pipeline.mjs - validacao e derivacao do recorte, fail-closed.
import { validarAncoras, crescimento, totalPixImplicito } from "./analytics.mjs";
export function validarRecorte(ancoras, meses) {
  const erros = validarAncoras(ancoras);
  const ids = new Set();
  for (const m of meses) { if (ids.has(m.id)) erros.push(`mes duplicado: ${m.id}`); ids.add(m.id);
    if (m.natureza === "nao-publicado-no-recorte" && m.pagamentos != null) erros.push(`mes nao publicado com valor: ${m.id}`); }
  return erros;
}
export function derivarResumo(ancoras, meses) {
  const c = crescimento(ancoras);
  return { crescimento: c, totalPixImplicito: totalPixImplicito(c?.ultima),
    mesesNoRecorte: meses.length, mesesComAncora: meses.filter((m) => m.pagamentos != null).length,
    coberturaPct: meses.length ? (meses.filter((m) => m.pagamentos != null).length / meses.length) * 100 : 0 };
}
export function parseCsvConsultas(texto) {
  if (typeof texto !== "string" || texto.length > 200000) return { ok: false, erro: "Arquivo grande demais ou invalido.", linhas: [] };
  const linhas = texto.trim().split(/\r?\n/).filter(Boolean);
  if (!linhas.length) return { ok: false, erro: "Arquivo vazio.", linhas: [] };
  const cab = linhas[0].split(";").map((s) => s.trim());
  if (cab[0] !== "mes") return { ok: false, erro: "Cabecalho esperado: mes;pagamentos", linhas: [] };
  const saida = [];
  for (const linha of linhas.slice(1, 2001)) {
    const [mes, pagamentos] = linha.split(";").map((s) => s?.trim());
    if (!/^\d{4}-\d{2}$/.test(mes ?? "") || !/^\d+$/.test(pagamentos ?? "")) return { ok: false, erro: `Linha invalida: ${linha.slice(0, 60)}`, linhas: [] };
    saida.push({ mes, pagamentos: Number(pagamentos) });
  }
  return { ok: true, erro: "", linhas: saida };
}
