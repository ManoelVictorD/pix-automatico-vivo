// estados.mjs - vazio, carregando e erro como DOM, sem innerHTML.
function el(doc, tag, classe, texto) { const n = doc.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; return n; }
export function montarVazio(doc, mensagem) { const d = el(doc, "div", "estado-vazio"); d.dataset.estado = "vazio"; d.append(el(doc, "p", "", mensagem || "Nada neste recorte. Ajuste os filtros ou importe o arquivo de consultas.")); return d; }
export function montarCarregando(doc, mensagem) { const d = el(doc, "div", "estado-carregando"); d.dataset.estado = "carregando"; d.append(el(doc, "span", "girando")); d.append(el(doc, "p", "", mensagem || "Carregando o painel…")); return d; }
export function montarErro(doc, mensagem) { const d = el(doc, "div", "estado-erro"); d.dataset.estado = "erro"; d.setAttribute("role", "alert"); d.append(el(doc, "p", "", mensagem)); return d; }
