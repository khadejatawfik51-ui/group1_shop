// MODULE S4 · Checkout & my orders  ·  Owner: Ghazlan
// Shop · My orders
requireLogin();

const list = $("#orders-list");
const message = $("#message");
const thankYou = $("#thank-you");

// The API may send a plain list [...] or { data: [...] } — accept both.
const toList = (response) => (Array.isArray(response) ? response : response?.data ?? []);

// Coming from checkout: orders.html?placed=12
const placedId = getParam("placed");
if (placedId) {
  showMessage(thankYou, `Thank you! Order #${placedId} was placed.`, "success");
}

// GET /orders → my orders, newest first
async function loadOrders() {
  showMessage(message, "Loading your orders…");
  try {
    const orders = toList(await api("/orders")).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    if (orders.length === 0) {
      list.replaceChildren();
      showMessage(message, "You have no orders yet. Visit the shop to place your first one.");
      return;
    }

    list.replaceChildren(...orders.map(makeOrderCard));
    showMessage(message, "");
  } catch (error) {
    list.replaceChildren();
    showMessage(message, error.message || "Could not load your orders.", "error");
  }
}

// One order = <details>: click the summary line to expand its items
function makeOrderCard(order) {
  const items = order.items ?? [];
  const card = make("details", "order-card card");
  if (String(order.id) === placedId) card.open = true; // open the new order

  const summary = make("summary", "order-card__summary");
  summary.append(
    make("strong", "", `Order #${order.id}`),
    make("span", "", order.created_at ? formatDate(order.created_at) : ""),
    make("span", `badge badge--${order.status}`, order.status ?? ""),
    make("span", "", `${items.length} item${items.length === 1 ? "" : "s"}`),
    make("strong", "order-card__total", formatPrice(order.total ?? 0))
  );

  const itemList = make("ul", "order-card__items");
  if (items.length === 0) {
    itemList.append(make("li", "", "No items."));
  }
  items.forEach((item) => {
    const name = item.product?.name ?? item.product_name ?? item.name ?? "Product";
    const price = item.price ?? item.unit_price ?? item.product?.price ?? 0;
    itemList.append(make("li", "", `${name} — ${item.quantity} × ${formatPrice(price)}`));
  });

  card.append(summary, itemList);
  return card;
}

loadOrders();