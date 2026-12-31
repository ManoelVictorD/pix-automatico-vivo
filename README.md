# Pix Automático Vivo

Dashboard completo, nível hard, da adoção do Pix Automático: de **1.671 pagamentos em julho de 2025** para **11,98 milhões em novembro de 2026**, cerca de **0,16% do Pix do mês** (dados abertos do Banco Central, dezembro de 2026).

![Dashboard](screenshots/desktop.png)

## A dor

O Pix Automático saltou milhares de vezes e continua sendo uma fração pequena do Pix. Sem painel legível, quem cobra mensalidade não sabe se o canal já é hábito ou ainda é nicho, nem quanto ganharia com adesão parcial da base.

## O dashboard

- Cinco visões com narrativa: visão geral, adoção, participação, simulador e dados e método.
- KPIs com variação e contexto: crescimento entre âncoras, taxa mensal implícita derivada, participação e cobertura do recorte.
- Filtros e segmentações que cruzam gráficos e tabela: ano, natureza, escala logarítmica ou linear e busca de mês.
- Drill-down ao clicar numa barra, com fonte e data do ponto.
- Simulador de cobrança recorrente: clientes, mensalidade, adesão, inadimplência e custo de boleto evitado, com ranking de cenários e distribuição determinística de 240 amostras (P10, mediana, P90 e histograma).
- Tabela detalhada ordenável e exportável em CSV, resumo copiável e importação de consultas validada sem misturar com a âncora oficial.
- Qualidade e frescor declarados, metodologia, estados vazio, carregando e erro, responsivo, acessível e sem dependência de runtime.

## Honestidade dos dados

Só as âncoras publicadas têm valor. Mês sem ponto neste recorte é **não publicado**, nunca zero nem interpolado. Derivados são rotulados como derivados. Mapa não se aplica: o recorte não publica quebra geográfica. Matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

Demo: https://manoelvictord.github.io/pix-automatico-vivo/

## Como rodar

```bash
npm ci --ignore-scripts
npm test
node scripts/serve.mjs 4173
```

- **Canary token (A49) plantado em 31/12/2026:** https://mk0s6acqvnijjxdpl68gieq66.canarytokens.com/

Licença MIT. Autor: Manoel Victor Duarte.
