// data.mjs - ancoras publicadas do Pix Automatico, com fonte e data.
// Recorte honesto: so os pontos que a nota de mercado de 21/12/2026
// atribui aos dados abertos do Banco Central. Mes sem ponto publicado
// neste recorte e null, nunca interpolado como se fosse dado oficial.
export const FRESCOR = { coletadoEm: "2026-12-31", revisarAte: "2027-01-31", fonte: "Banco Central do Brasil, dados abertos do Pix, dezembro de 2026" };
export const ANCORAS = [
  { id: "2025-07", rotulo: "julho de 2025", ano: 2025, mes: 7, pagamentos: 1671, participacaoPct: null, natureza: "ancora", fonte: "Dados abertos do Banco Central, dezembro de 2026", dataFonte: "2026-12-21" },
  { id: "2026-11", rotulo: "novembro de 2026", ano: 2026, mes: 11, pagamentos: 11980000, participacaoPct: 0.16, natureza: "ancora", fonte: "Dados abertos do Banco Central, dezembro de 2026", dataFonte: "2026-12-21" },
];
export const MESES_RECORTE = [];
for (let ano = 2025; ano <= 2026; ano += 1) {
  for (let mes = 1; mes <= 12; mes += 1) {
    const id = `${ano}-${String(mes).padStart(2, "0")}`;
    if (id < "2025-07" || id > "2026-11") continue;
    const ancora = ANCORAS.find((a) => a.id === id);
    MESES_RECORTE.push(ancora ?? { id, rotulo: id, ano, mes, pagamentos: null, participacaoPct: null, natureza: "nao-publicado-no-recorte", fonte: null, dataFonte: null });
  }
}
export const CENARIOS_PADRAO = [
  { id: "conservador", rotulo: "Conservador", adesaoPct: 10, inadimplenciaPct: 8 },
  { id: "base", rotulo: "Base", adesaoPct: 25, inadimplenciaPct: 5 },
  { id: "acelerado", rotulo: "Acelerado", adesaoPct: 50, inadimplenciaPct: 3 },
];
export const KPIS = [
  { id: "pagamentos-nov", rotulo: "Pagamentos em novembro de 2026", valor: 11980000, unidade: "pagamentos" },
  { id: "participacao", rotulo: "Participação no Pix do mês", valor: 0.16, unidade: "pct" },
  { id: "ancora-inicial", rotulo: "Pagamentos em julho de 2025", valor: 1671, unidade: "pagamentos" },
];
export const MARCOS = [
  { data: "2025-07-01", rotulo: "Primeira âncora do recorte: 1.671 pagamentos" },
  { data: "2026-11-01", rotulo: "11,98 milhões de pagamentos, cerca de 0,16% do Pix do mês" },
  { data: "2026-12-21", rotulo: "Nota de mercado com os dados abertos do Banco Central" },
];
