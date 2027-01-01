const $ = (selector) => document.querySelector(selector);
function metrics(items) {
  $("#metrics").innerHTML = items
    .map(
      ([name, value]) =>
        `<div class='metric'><small>${name}</small><b>${value}</b></div>`,
    )
    .join("");
}
const money = (cents) =>
  "S/ " +
  (cents / 100).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const sum = (list) => list.reduce((n, o) => n + o.amount, 0);
function render() {
  const year = $("#year").value,
    channel = $("#channel").value;
  const selected = orders.filter(
    (o) =>
      activeClients.includes(o.buyer) &&
      o.date.startsWith(year) &&
      (!channel || channel === o.channel),
  );
  const confirmed = selected.filter((o) => o.state === "CONFIRMADO");
  const groups = activeClients.map((id) => {
    const items = confirmed.filter((o) => o.buyer === id);
    return { id, items, total: sum(items) };
  });
  const max = Math.max(1, ...groups.map((g) => g.total));
  if (!$("#sort").selectedIndex) groups.sort((a, b) => b.total - a.total);
  metrics([
    ["Importe confirmado", money(sum(confirmed))],
    ["Pedidos", confirmed.length],
    [
      "Clientes con compras",
      groups.filter((g) => g.items.length).length + " / " + groups.length,
    ],
  ]);
  $("#clients").innerHTML = groups
    .map(
      (g) =>
        `<details id="client-${g.id}"><summary><b><svg class="icon i-ChevronRight" aria-hidden="true" focusable="false"><use href="#fa-ChevronRight"/></svg>Cliente ${g.id}</b><progress aria-label="Importe frente al máximo" value="${g.total}" max="${max}"></progress><span>${g.items.length} pedidos</span><b>${money(g.total)}</b></summary><div class="detail">${
          g.items
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(
              (o) =>
                `<div class="row between line"><div>Pedido #${o.id} · ${o.date}<small>${o.channel} · ${o.lines} líneas</small></div><strong>${money(o.amount)}</strong></div>`,
            )
            .join("") || "Sin pedidos confirmados en esta selección."
        }</div></details>`,
    )
    .join("");
  $("#excluded").textContent =
    "Excluidos del cálculo · " +
    selected.filter((o) => o.state === "PENDIENTE").length +
    " pendientes y " +
    selected.filter((o) => o.state === "ANULADO").length +
    " anulados.";
}
document.querySelectorAll("select").forEach((s) => (s.onchange = render));
render();
