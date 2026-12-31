// analytics.mjs - nucleo puro do dashboard: crescimento entre ancoras,
// participacao derivada, simulador de cobranca recorrente, distribuicao
// deterministica de cenarios, filtros, ordenacao e exportacao.
export function normalizarTexto(v) { return String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
export function formatarNumero(v) { if (v == null || !Number.isFinite(v)) return "não publicado"; return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(v); }
export function formatarValor(v) { if (v == null || !Number.isFinite(v)) return "não publicado"; return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
export function formatarPct(v, casas = 2) { if (v == null || !Number.isFinite(v)) return "não publicado"; return `${v.toFixed(casas).replace(".", ",")}%`; }
export function crescimento(ancoras) {
  const validas = ancoras.filter((a) => a.pagamentos != null);
  if (validas.length < 2) return null;
  const primeira = validas[0]; const ultima = validas[validas.length - 1];
  const meses = (ultima.ano - primeira.ano) * 12 + (ultima.mes - primeira.mes);
  const multiplo = ultima.pagamentos / primeira.pagamentos;
  return { primeira, ultima, meses, multiplo, variacaoPct: (multiplo - 1) * 100,
    taxaMensalImplicitaPct: meses > 0 ? (Math.pow(multiplo, 1 / meses) - 1) * 100 : null };
}
export function totalPixImplicito(ancora) {
  if (!ancora || ancora.pagamentos == null || !ancora.participacaoPct) return null;
  return ancora.pagamentos / (ancora.participacaoPct / 100);
}
export function fracaoLog(valor, maximo) {
  if (!valor || !maximo || valor <= 0 || maximo <= 0) return 0;
  return Math.min(1, Math.log10(valor + 1) / Math.log10(maximo + 1));
}
export function fracaoBarra(valor, maximo) { if (!valor || !maximo) return 0; return Math.min(1, valor / maximo); }
export function filtrarMeses(meses, filtros = {}) {
  return meses.filter((m) => {
    if (filtros.ano && filtros.ano !== "todos" && m.ano !== Number(filtros.ano)) return false;
    if (filtros.natureza && filtros.natureza !== "todos" && m.natureza !== filtros.natureza) return false;
    if (filtros.busca && !normalizarTexto(`${m.id} ${m.rotulo}`).includes(normalizarTexto(filtros.busca))) return false;
    return true;
  });
}
export function ordenarMeses(meses, campo = "id", direcao = "asc") {
  const sinal = direcao === "desc" ? -1 : 1;
  return [...meses].sort((a, b) => {
    const va = a[campo]; const vb = b[campo];
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb))) * sinal;
  });
}
export function simularCobranca({ clientes, ticket, adesaoPct, inadimplenciaPct, custoBoleto = 0 }) {
  const c = Math.max(0, Number(clientes) || 0); const t = Math.max(0, Number(ticket) || 0);
  const adesao = Math.min(100, Math.max(0, Number(adesaoPct) || 0)) / 100;
  const inad = Math.min(100, Math.max(0, Number(inadimplenciaPct) || 0)) / 100;
  const aderentes = c * adesao;
  const receitaBruta = aderentes * t;
  const receitaLiquida = receitaBruta * (1 - inad);
  const economiaBoleto = aderentes * Math.max(0, Number(custoBoleto) || 0);
  return { clientes: c, ticket: t, aderentes, receitaBruta, receitaLiquida, perdaInadimplencia: receitaBruta - receitaLiquida, economiaBoleto, receitaAnual: receitaLiquida * 12 };
}
export function rankingCenarios(cenarios, base) {
  return cenarios.map((c) => ({ ...c, resultado: simularCobranca({ ...base, adesaoPct: c.adesaoPct, inadimplenciaPct: c.inadimplenciaPct }) }))
    .sort((a, b) => b.resultado.receitaLiquida - a.resultado.receitaLiquida);
}
export function distribuicaoCenarios(base, amostras = 240) {
  // Monte Carlo deterministico (seed fixa): adesao e inadimplencia
  // variam em torno do cenario; serve para ver dispersao, nao previsao.
  let seed = 20261231;
  const aleatorio = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const valores = [];
  for (let i = 0; i < amostras; i += 1) {
    const adesaoPct = Math.min(100, Math.max(0, base.adesaoPct * (0.5 + aleatorio())));
    const inadimplenciaPct = Math.min(60, Math.max(0, base.inadimplenciaPct * (0.4 + aleatorio() * 1.6)));
    valores.push(simularCobranca({ ...base, adesaoPct, inadimplenciaPct }).receitaLiquida);
  }
  valores.sort((a, b) => a - b);
  const percentil = (p) => valores[Math.min(valores.length - 1, Math.floor(p * valores.length))];
  const faixas = new Array(8).fill(0);
  const min = valores[0]; const max = valores[valores.length - 1];
  for (const v of valores) { const idx = max === min ? 0 : Math.min(7, Math.floor(((v - min) / (max - min)) * 8)); faixas[idx] += 1; }
  return { amostras, min, max, p10: percentil(0.1), mediana: percentil(0.5), p90: percentil(0.9), faixas };
}
export function estadoFrescor(frescor, hojeISO) { return hojeISO <= frescor.revisarAte ? "vigente" : "vencido"; }
export function validarAncoras(ancoras) {
  const erros = [];
  for (const a of ancoras) {
    if (!a.id || !a.fonte || !a.dataFonte) erros.push(`ancora sem fonte: ${a.id}`);
    if (a.pagamentos != null && (!Number.isFinite(a.pagamentos) || a.pagamentos < 0)) erros.push(`pagamentos invalidos: ${a.id}`);
  }
  return erros;
}
export function gerarCsvMeses(meses) {
  const linhas = ["mes;rotulo;pagamentos;participacao_pct;natureza;fonte;data_fonte"];
  for (const m of meses) linhas.push([m.id, m.rotulo, m.pagamentos ?? "", m.participacaoPct ?? "", m.natureza, m.fonte ?? "", m.dataFonte ?? ""].join(";"));
  return linhas.join("\n") + "\n";
}
export function gerarResumoTexto(ancoras, frescor) {
  const c = crescimento(ancoras);
  if (!c) return "Sem ancoras suficientes no recorte.";
  return `Pix Automatico: de ${formatarNumero(c.primeira.pagamentos)} pagamentos em ${c.primeira.rotulo} para ${formatarNumero(c.ultima.pagamentos)} em ${c.ultima.rotulo} (${c.multiplo.toFixed(0)}x em ${c.meses} meses). Participacao de cerca de ${formatarPct(c.ultima.participacaoPct)} do Pix do mes. Fonte: ${frescor.fonte}. Mes sem ancora publicada neste recorte nao e interpolado.`;
}
