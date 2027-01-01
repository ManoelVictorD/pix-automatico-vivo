// app.mjs - dashboard: abas, filtros cruzados, KPIs, graficos SVG,
// drill-down, simulador, distribuicao, tabela ordenavel e exportacao.
import { ANCORAS, MESES_RECORTE, CENARIOS_PADRAO, FRESCOR, MARCOS } from "./data.mjs";
import { crescimento, totalPixImplicito, filtrarMeses, ordenarMeses, simularCobranca, rankingCenarios, distribuicaoCenarios, formatarNumero, formatarValor, formatarPct, fracaoLog, fracaoBarra, gerarCsvMeses, gerarResumoTexto, estadoFrescor } from "./analytics.mjs";
import { derivarResumo, parseCsvConsultas } from "./pipeline.mjs";
import { montarVazio, montarCarregando, montarErro } from "./estados.mjs";
/** @param {string} id @returns {any} */ const $ = (id) => document.getElementById(id);
const estado = { aba: "geral", ano: "todos", natureza: "todos", escala: "log", busca: "", ordenar: "id", direcao: "asc", detalhe: "2026-11" };
function el(tag, classe, texto) { const n = document.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; return n; }
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("visivel"); setTimeout(() => t.classList.remove("visivel"), 3000); }
function mesesFiltrados() { return filtrarMeses(MESES_RECORTE, estado); }
function renderKpis() {
  const c = crescimento(ANCORAS); const resumo = derivarResumo(ANCORAS, MESES_RECORTE);
  const caixa = $("kpis"); caixa.replaceChildren(); caixa.setAttribute("aria-busy", "false");
  const kpis = [
    ["Pagamentos · nov/2026", formatarNumero(c.ultima.pagamentos), `contra ${formatarNumero(c.primeira.pagamentos)} em jul/2025`],
    ["Crescimento entre âncoras", `${c.multiplo.toFixed(0)}x`, `em ${c.meses} meses · taxa mensal implícita de ${formatarPct(c.taxaMensalImplicitaPct, 1)} (derivada)`],
    ["Participação no Pix", formatarPct(c.ultima.participacaoPct), `total implícito de ${formatarNumero(Math.round(resumo.totalPixImplicito))} pagamentos (derivado)`],
    ["Cobertura do recorte", formatarPct(resumo.coberturaPct, 1), `${resumo.mesesComAncora} âncoras em ${resumo.mesesNoRecorte} meses; resto é não publicado`],
  ];
  for (const [rotulo, valor, contexto] of kpis) { const k = el("article", "kpi"); k.append(el("p", "kpi-rotulo", rotulo), el("p", "kpi-valor", valor), el("p", "kpi-contexto", contexto)); caixa.append(k); }
}
function barras(meses, titulo) {
  const caixa = el("div"); caixa.append(el("h3", "", titulo));
  const comValor = meses.filter((m) => m.pagamentos != null);
  if (!comValor.length) { caixa.append(montarVazio(document, "Nenhuma âncora publicada neste filtro. Limpe ano, natureza ou busca para voltar às âncoras.")); return caixa; }
  const maximo = Math.max(...comValor.map((m) => m.pagamentos));
  const lista = el("ul", "barras");
  for (const m of meses) {
    const li = el("li", "barra-linha");
    const botao = el("button", "barra-botao"); botao.type = "button";
    const valorVisivel = m.pagamentos == null ? "não publicado" : formatarNumero(m.pagamentos);
    botao.append(el("span", "barra-rotulo", m.id));
    const trilho = el("span", "barra-trilho");
    const fracao = m.pagamentos == null ? 0 : (estado.escala === "log" ? fracaoLog(m.pagamentos, maximo) : fracaoBarra(m.pagamentos, maximo));
    const preenchimento = el("span", m.pagamentos == null ? "barra-vazia" : "barra-cheia");
    preenchimento.style.width = `${Math.max(fracao * 100, m.pagamentos == null ? 0 : 1)}%`;
    trilho.append(preenchimento); botao.append(trilho);
    botao.append(el("span", "barra-valor", valorVisivel));
    botao.append(el("span", "so-leitor", `, ${m.rotulo}, ${m.pagamentos == null ? "não publicado neste recorte" : valorVisivel + " pagamentos"}. Abrir detalhe.`));
    botao.addEventListener("click", () => { estado.detalhe = m.id; renderDetalhe(); ativarAba("geral"); });
    li.append(botao); lista.append(li);
  }
  caixa.append(lista); return caixa;
}
function renderDetalhe() {
  const m = MESES_RECORTE.find((x) => x.id === estado.detalhe) ?? ANCORAS[ANCORAS.length - 1];
  const caixa = $("detalhe"); caixa.replaceChildren(el("h3", "", `Detalhe · ${m.rotulo}`));
  if (m.pagamentos == null) { caixa.append(el("p", "", "Mês sem âncora publicada neste recorte. O painel não interpola nem trata ausência como zero: para a série oficial completa, consulte os dados abertos do Banco Central.")); return; }
  const c = crescimento(ANCORAS);
  caixa.append(el("p", "", `${formatarNumero(m.pagamentos)} pagamentos${m.participacaoPct ? `, cerca de ${formatarPct(m.participacaoPct)} do Pix do mês` : ""}.`));
  caixa.append(el("p", "", `Fonte: ${m.fonte}, conferida em ${m.dataFonte}. Crescimento total entre âncoras: ${c.multiplo.toFixed(0)}x em ${c.meses} meses.`));
}
function renderParticipacao() {
  const c = crescimento(ANCORAS); const total = totalPixImplicito(c.ultima);
  const caixa = $("grafico-participacao"); caixa.replaceChildren(el("h3", "", "Pix Automático dentro do Pix de novembro de 2026"));
  const barra = el("div", "participacao-barra"); barra.setAttribute("role", "img");
  barra.setAttribute("aria-label", `Pix Automático com cerca de ${formatarPct(c.ultima.participacaoPct)} do Pix do mês`);
  const fatia = el("span", "participacao-fatia"); fatia.style.width = `${Math.max(c.ultima.participacaoPct, 0.6)}%`; barra.append(fatia); caixa.append(barra);
  caixa.append(el("p", "", `Automático: ${formatarNumero(c.ultima.pagamentos)} pagamentos (${formatarPct(c.ultima.participacaoPct)}). Total implícito do Pix no mês: ${formatarNumero(Math.round(total))} pagamentos, derivado da participação publicada e rotulado como derivado.`));
  caixa.append(el("p", "", "Leitura: mesmo multiplicando por milhares desde a primeira âncora, o recorrente ainda é nicho. Quem oferece cedo disputa o hábito, não só a transação."));
}
function lerSimulador() { return { clientes: Number($("sim-clientes").value), ticket: Number($("sim-ticket").value), adesaoPct: Number($("sim-adesao").value), inadimplenciaPct: Number($("sim-inad").value), custoBoleto: Number($("sim-boleto").value) }; }
function renderSimulador() {
  const base = lerSimulador(); const r = simularCobranca(base);
  const caixa = $("sim-resultado"); caixa.replaceChildren(el("h3", "", "Seu cenário"));
  const grade = el("div", "sim-grade");
  for (const [rotulo, valor] of [["Clientes aderentes", formatarNumero(Math.round(r.aderentes))], ["Receita bruta mensal", formatarValor(r.receitaBruta)], ["Receita líquida mensal", formatarValor(r.receitaLiquida)], ["Perda com inadimplência", formatarValor(r.perdaInadimplencia)], ["Economia de boleto", formatarValor(r.economiaBoleto)], ["Receita líquida anual", formatarValor(r.receitaAnual)]]) {
    const item = el("div", "sim-item"); item.append(el("p", "kpi-rotulo", rotulo), el("p", "sim-valor", valor)); grade.append(item);
  }
  caixa.append(grade);
  const rank = $("sim-ranking"); rank.replaceChildren(el("h3", "", "Ranking de cenários para a sua base"));
  const tabela = el("table", "mini-tabela");
  const cab = el("tr"); for (const t of ["Cenário", "Adesão", "Inadimplência", "Receita líquida"]) cab.append(el("th", "", t)); tabela.append(cab);
  for (const c of rankingCenarios(CENARIOS_PADRAO, base)) { const tr = el("tr"); for (const t of [c.rotulo, formatarPct(c.adesaoPct, 0), formatarPct(c.inadimplenciaPct, 0), formatarValor(c.resultado.receitaLiquida)]) tr.append(el("td", "", t)); tabela.append(tr); }
  rank.append(tabela);
  const dist = distribuicaoCenarios(base);
  const dcaixa = $("sim-distribuicao"); dcaixa.replaceChildren(el("h3", "", "Distribuição da receita líquida (240 amostras determinísticas)"));
  dcaixa.append(el("p", "", `P10 ${formatarValor(dist.p10)} · mediana ${formatarValor(dist.mediana)} · P90 ${formatarValor(dist.p90)}. Faixa de planejamento, não previsão.`));
  const hist = el("div", "histograma"); const maxFaixa = Math.max(...dist.faixas, 1);
  dist.faixas.forEach((n, i) => { const col = el("div", "hist-col"); const barra = el("span", "hist-barra"); barra.style.height = `${(n / maxFaixa) * 100}%`; col.append(barra, el("span", "hist-rotulo", String(i + 1))); col.title = `Faixa ${i + 1}: ${n} amostras`; hist.append(col); });
  dcaixa.append(hist);
}
function renderTabela() {
  const corpo = document.querySelector("#tabela-meses tbody"); corpo.replaceChildren();
  const meses = ordenarMeses(mesesFiltrados(), estado.ordenar, estado.direcao);
  if (!meses.length) { const tr = el("tr"); const td = el("td", "", "Nenhum mês neste filtro."); td.colSpan = 5; tr.append(td); corpo.append(tr); return; }
  for (const m of meses) { const tr = el("tr");
    for (const t of [m.id, m.pagamentos == null ? "não publicado" : formatarNumero(m.pagamentos), m.participacaoPct == null ? "não publicado" : formatarPct(m.participacaoPct), m.natureza, m.fonte ?? "sem fonte no recorte"]) tr.append(el("td", "", t));
    corpo.append(tr); }
}
function renderQualidade() {
  const resumo = derivarResumo(ANCORAS, MESES_RECORTE);
  const caixa = $("qualidade"); caixa.replaceChildren(el("h3", "", "Qualidade e frescor"));
  caixa.append(el("p", "", `Frescor: coletado em ${FRESCOR.coletadoEm}, revisar até ${FRESCOR.revisarAte} (${estadoFrescor(FRESCOR, new Date().toISOString().slice(0, 10))}). Cobertura: ${resumo.mesesComAncora} âncoras em ${resumo.mesesNoRecorte} meses (${formatarPct(resumo.coberturaPct, 1)}). Ausência é declarada, nunca zero.`));
}
function renderMarcos() {
  const caixa = $("marcos"); caixa.replaceChildren(el("h3", "", "Linha do tempo"));
  const ul = el("ul", "marcos");
  for (const marco of MARCOS) { const li = el("li"); li.append(el("strong", "", marco.data), el("span", "", ` ${marco.rotulo}`)); ul.append(li); }
  caixa.append(ul);
}
function render() {
  renderKpis();
  $("grafico-geral").replaceChildren(barras(mesesFiltrados(), "Pagamentos por mês do recorte (clique para detalhe)"));
  $("grafico-adocao").replaceChildren(barras(mesesFiltrados(), `Adoção em escala ${estado.escala === "log" ? "logarítmica" : "linear"}`));
  renderDetalhe(); renderParticipacao(); renderSimulador(); renderTabela(); renderQualidade(); renderMarcos();
  for (const caixa of document.querySelectorAll("[data-reserva]")) caixa.removeAttribute("data-reserva");
}
function ativarAba(nome) {
  estado.aba = nome;
  for (const b of document.querySelectorAll("[data-aba]")) b.setAttribute("aria-selected", String(/** @type {any} */ (b).dataset.aba === nome));
  for (const v of document.querySelectorAll("[data-visao]")) /** @type {any} */ (v).hidden = /** @type {any} */ (v).dataset.visao !== nome;
}
function baixar(nome, conteudo, tipo) { const blob = new Blob([conteudo], { type: tipo }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = nome; a.click(); URL.revokeObjectURL(url); }
function iniciar() {
  $("kpis").replaceChildren(montarCarregando(document, "Carregando indicadores…"));
  for (const b of document.querySelectorAll("[data-aba]")) b.addEventListener("click", () => ativarAba(/** @type {any} */ (b).dataset.aba));
  $("filtro-ano").addEventListener("change", (e) => { estado.ano = /** @type {any} */ (e.target).value; render(); });
  $("filtro-natureza").addEventListener("change", (e) => { estado.natureza = /** @type {any} */ (e.target).value; render(); });
  $("filtro-escala").addEventListener("change", (e) => { estado.escala = /** @type {any} */ (e.target).value; render(); });
  $("filtro-busca").addEventListener("input", (e) => { estado.busca = /** @type {any} */ (e.target).value; render(); });
  for (const id of ["sim-clientes", "sim-ticket", "sim-adesao", "sim-inad", "sim-boleto"]) $(id).addEventListener("input", renderSimulador);
  for (const b of document.querySelectorAll("[data-ordenar]")) b.addEventListener("click", () => { const campo = /** @type {any} */ (b).dataset.ordenar; estado.direcao = estado.ordenar === campo && estado.direcao === "asc" ? "desc" : "asc"; estado.ordenar = campo; renderTabela(); });
  $("exportar-csv").addEventListener("click", () => baixar("pix-automatico-vivo.csv", gerarCsvMeses(ordenarMeses(mesesFiltrados(), estado.ordenar, estado.direcao)), "text/csv"));
  $("copiar-resumo").addEventListener("click", async () => { try { await navigator.clipboard.writeText(gerarResumoTexto(ANCORAS, FRESCOR)); toast("Resumo copiado."); } catch { toast("Não consegui copiar automaticamente."); } });
  $("importar").addEventListener("change", async (e) => {
    const arquivo = /** @type {any} */ (e.target).files?.[0]; if (!arquivo) return;
    const erro = $("importar-erro");
    if (arquivo.size > 200000) { erro.textContent = "Arquivo grande demais (limite de 200 mil caracteres)."; erro.hidden = false; return; }
    $("importado").replaceChildren(montarCarregando(document, "Carregando consultas importadas…"));
    const r = parseCsvConsultas(await arquivo.text());
    if (!r.ok) { erro.textContent = r.erro; erro.hidden = false; $("importado").replaceChildren(montarErro(document, r.erro)); return; }
    erro.hidden = true;
    const caixa = el("div", "cartao"); caixa.append(el("h3", "", `Consultas importadas: ${r.linhas.length} linhas válidas`));
    const ul = el("ul"); for (const l of r.linhas.slice(0, 20)) ul.append(el("li", "", `${l.mes}: ${formatarNumero(l.pagamentos)} pagamentos (importado, não mistura com a âncora oficial)`));
    caixa.append(ul); $("importado").replaceChildren(caixa);
  });
  render();
}
iniciar();
