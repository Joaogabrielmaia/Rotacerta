const $ = (sel) => document.querySelector(sel);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

async function api(caminho, opcoes = {}) {
  const resposta = await fetch(caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.detalhes?.join("; ") || dados.mensagem);
  return dados;
}

async function carregarResumo() {
  const r = await api("/api/relatorios/resumo");
  const cards = [
    ["Pedidos", r.totalPedidos],
    ["Pendentes", r.porStatus.PENDENTE],
    ["Em rota", r.porStatus.EM_ROTA],
    ["Entregues", r.porStatus.ENTREGUE],
    ["Faturamento", moeda.format(r.faturamentoEntregue)],
  ];
  $("#resumo").innerHTML = cards.map(([t, v]) => `<div class="card"><span>${t}</span><strong>${v}</strong></div>`).join("");
}

async function carregarClientes() {
  const clientes = await api("/api/clientes");
  $("select[name=clienteId]").innerHTML = clientes.map((c) => `<option value="${c.id}">${esc(c.nome)}</option>`).join("");
}

function acoes(p, entregadores) {
  if (p.status === "PENDENTE") {
    const opcoes = entregadores.map((e) => `<option value="${e.id}">${esc(e.nome)} (${e.veiculo})</option>`).join("");
    return `<select data-entregador="${p.id}">${opcoes}</select>
      <button class="secundario" data-acao="atribuir" data-id="${p.id}">Atribuir</button>
      <button class="secundario" data-acao="cancelar" data-id="${p.id}">Cancelar</button>`;
  }
  if (p.status === "ATRIBUIDO") return `<button class="secundario" data-acao="iniciar-rota" data-id="${p.id}">Iniciar rota</button>`;
  if (p.status === "EM_ROTA") return `<button class="secundario" data-acao="concluir" data-id="${p.id}">Concluir</button>`;
  return "";
}

async function carregarPedidos() {
  const status = $("#filtro-status").value;
  const [pedidos, entregadores] = await Promise.all([
    api(`/api/pedidos${status ? `?status=${status}` : ""}`),
    api("/api/entregadores?ativos=true"),
  ]);
  $("#pedidos").innerHTML = pedidos
    .map((p) => `<tr>
      <td>${esc(p.descricao)}<br><small>${p.id} · ${p.prioridade}</small></td>
      <td>${p.pesoKg} kg</td>
      <td>${moeda.format(p.valorFrete)}</td>
      <td><span class="status ${p.status}">${p.status}</span></td>
      <td>${acoes(p, entregadores)}</td>
    </tr>`)
    .join("");
}

async function atualizar() {
  await Promise.all([carregarResumo(), carregarPedidos()]);
}

function mostrar(texto, erro = false) {
  const el = $("#mensagem");
  el.textContent = texto;
  el.className = erro ? "erro" : "";
}

function dadosFormulario() {
  const f = new FormData($("#form-pedido"));
  return {
    clienteId: f.get("clienteId"),
    descricao: f.get("descricao"),
    pesoKg: Number(f.get("pesoKg")),
    distanciaKm: Number(f.get("distanciaKm")),
    prioridade: f.get("prioridade"),
  };
}

async function simular() {
  const { pesoKg, distanciaKm, prioridade } = dadosFormulario();
  if (!(pesoKg > 0 && distanciaKm > 0)) return ($("#simulacao").textContent = "");
  const s = await api("/api/pedidos/simular-frete", { method: "POST", body: { pesoKg, distanciaKm, prioridade } });
  $("#simulacao").textContent = `Frete estimado: ${moeda.format(s.valorFrete)} · prazo ~${s.prazoHoras}h`;
}

$("#form-pedido").addEventListener("input", () => simular().catch(() => {}));

$("#form-pedido").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const pedido = await api("/api/pedidos", { method: "POST", body: dadosFormulario() });
    mostrar(`Pedido ${pedido.id} criado.`);
    e.target.reset();
    $("#simulacao").textContent = "";
    await carregarClientes();
    await atualizar();
  } catch (err) {
    mostrar(err.message, true);
  }
});

$("#pedidos").addEventListener("click", async (e) => {
  const { acao, id } = e.target.dataset;
  if (!acao) return;
  try {
    const body =
      acao === "atribuir" ? { entregadorId: document.querySelector(`[data-entregador="${id}"]`).value }
      : acao === "cancelar" ? { motivo: "cancelado pelo painel" }
      : undefined;
    await api(`/api/pedidos/${id}/${acao}`, { method: "POST", body });
    mostrar("");
    await atualizar();
  } catch (err) {
    mostrar(err.message, true);
  }
});

$("#filtro-status").addEventListener("change", carregarPedidos);

api("/health").then((h) => ($("#versao").textContent = `v${h.versao}`)).catch(() => {});
carregarClientes().then(atualizar);
