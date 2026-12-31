# Modelo de ameaças: Pix Automático Vivo

## Ativos
Integridade das âncoras e dos derivados; números do simulador informados pela pessoa; arquivo CSV importado.

## Superfície
Site estático, sem servidor e sem rede em runtime (CSP `connect-src 'none'`). Entradas: filtros, formulário do simulador e CSV importado.

## Ameaças e controles
- **XSS por CSV ou busca:** só createElement e textContent, nenhum innerHTML com dado externo, CSP fechada.
- **CSV malformado ou gigante:** limite de 200 mil caracteres, cabeçalho e linhas validados, fail-closed, importado nunca mistura com âncora oficial.
- **Número inventado:** mês sem âncora é null declarado; derivado rotulado; frescor até 31/01/2027 com teste que falha ao vencer.
- **Simulador lido como previsão:** distribuição rotulada como faixa de planejamento determinística.
- **Framing:** frame-buster em JS, limite do Pages sem header.
- **Canário:** URL abaixo nunca acessada pelo projeto.

- **Canary token (A49) plantado em 31/12/2026:** https://mk0s6acqvnijjxdpl68gieq66.canarytokens.com/

## Baseline A57 a A64
A57 entrada validada, A58 saída codificada, A59 segredo fora do código, A60 dependência auditada, A61 log sem dado pessoal, A62 erro sem vazamento, A63 limite de tamanho e taxa, A64 recuperação e rollback documentados.

## Fora de escopo
Série oficial completa do Banco Central, quebra geográfica não publicada no recorte e qualquer cobrança real.
