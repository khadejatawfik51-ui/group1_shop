// MODULE A1 · Admin dashboard  ·  Owner: Ghazlan
// Admin · Dashboard
requireAdmin();

const message = $("#message");
const statCards = $("#stat-cards");
const statusChart = $("#status-chart");
const lowStockList = $("#low-stock");
const recentTable = $("#recent-orders");

const STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

// The API may send a plain list [...] or { data: [...] } — accept both.
const toList = (response) => (Array.isArray(response) ? response : response?.data ?? []);

// GET /admin/stats → products, categories, customers, orders, revenue,
//                    orders_by_status, low_stock, recent_orders
async function loadStats() {
  showMessage(message, "Loading…");
  try {
    const response = await api("/admin/stats");
    const stats = response?.data ?? response;

    renderCards(stats);
    renderStatusChart(stats.orders_by_status);
    renderLowStock(toList(stats.low_stock));
    renderRecentOrders(toList(stats.recent_orders));
    showMessage(message, "");
  } catch (error) {
    showMessage(message, error.message || "Could not load the dashboard.", "error");
  }
}

// ---- Stat cards -------------------------------------------------------
function renderCards(stats) {
  const cards = [
    ["Revenue", formatPrice(stats.revenue ?? 0)],
    ["Orders", stats.orders ?? 0],
    ["Customers", stats.customers ?? 0],
    ["Products", stats.products ?? 0],
  ];
  statCards.replaceChildren(
    ...cards.map(([label, value]) => {
      const card = make("div", "stat-card");
      card.append(make("p", "stat-card__label", label), make("p", "stat-card__value", String(value)));
      return card;
    })
  );
}

// ---- Orders by status: bar chart in HTML/CSS (no library) ------------
// Accepts { pending: 2, paid: 1 } or [{ status: "pending", count: 2 }]
function countsByStatus(raw) {
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  if (Array.isArray(raw)) {
    raw.forEach((row) => { counts[row.status] = Number(row.count ?? row.total ?? 0); });
  } else if (raw) {
    Object.entries(raw).forEach(([status, count]) => { counts[status] = Number(count); });
  }
  return counts;
}

function renderStatusChart(raw) {
  const counts = countsByStatus(raw);
  const max = Math.max(1, ...Object.values(counts));

  statusChart.replaceChildren(
    ...Object.entries(counts).map(([status, count]) => {
      const row = make("div", "status-chart__row");
      const track = make("div", "status-chart__track");
      const bar = make("div", `status-chart__bar status-chart__bar--${status}`);
      bar.style.width = `${(count / max) * 100}%`;
      track.append(bar);
      row.append(
        make("span", `badge badge--${status}`, status),
        track,
        make("span", "status-chart__count", String(count))
      );
      return row;
    })
  );
}

// ---- Low-stock products ----------------------------------------------
function renderLowStock(products) {
  if (products.length === 0) {
    lowStockList.replaceChildren(make("li", "", "All products have enough stock."));
    return;
  }
  lowStockList.replaceChildren(
    ...products.map((product) => {
      const item = make("li");
      const link = make("a", "", product.name ?? `Product #${product.id}`);
      link.href = `product-form.html?id=${encodeURIComponent(product.id)}`;
      item.append(link, make("span", "low-stock__count", `${product.stock ?? 0} left`));
      return item;
    })
  );
}

// ---- 5 most recent orders (each links to the order) ------------------
function renderRecentOrders(orders) {
  if (orders.length === 0) {
    recentTable.replaceChildren();
    const empty = make("caption", "", "No orders yet.");
    recentTable.append(empty);
    return;
  }

  const thead = make("thead");
  const headRow = make("tr");
  ["Order", "Customer", "Date", "Total", "Status"].forEach((title) => {
    const th = make("th", "", title);
    th.scope = "col";
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = make("tbody");
  orders.slice(0, 5).forEach((order) => {
    const row = make("tr");

    const orderCell = make("td");
    const link = make("a", "", `#${order.id}`);
    link.href = `order.html?id=${encodeURIComponent(order.id)}`;
    orderCell.append(link);

    const statusCell = make("td");
    statusCell.append(make("span", `badge badge--${order.status}`, order.status ?? ""));

    row.append(
      orderCell,
      make("td", "", order.user?.name ?? order.customer?.name ?? "—"),
      make("td", "", order.created_at ? formatDate(order.created_at) : "—"),
      make("td", "", formatPrice(order.total ?? 0)),
      statusCell
    );
    tbody.append(row);
  });

  recentTable.replaceChildren(thead, tbody);
}

$("#logout-button")?.addEventListener("click", () => logout("login.html"));

loadStats();