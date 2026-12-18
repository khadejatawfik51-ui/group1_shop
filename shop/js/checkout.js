// MODULE S4 · Checkout & my orders  ·  Owner: Ghazlan
// Shop · Checkout
requireLogin();

const message = $("#message");
const itemsTable = $("#checkout-items");
const totalText = $("#checkout-total");
const form = $("#checkout-form");
const addressInput = $("#shipping-address");
const placeButton = $("#place-order");
const backToShop = $("#back-to-shop");

// GET /cart → read-only summary
async function loadSummary() {
  showMessage(message, "Loading your cart…");
  try {
    const cart = await api("/cart");
    const items = cart.items ?? [];

    if (items.length === 0) {
      itemsTable.replaceChildren();
      totalText.textContent = "";
      form.hidden = true;
      backToShop.hidden = false;
      showMessage(message, "Your cart is empty. Add some products before checking out.");
      return;
    }

    renderSummary(items);
    totalText.textContent = `Total: ${formatPrice(cart.total ?? 0)}`;
    form.hidden = false;
    showMessage(message, "");
  } catch (error) {
    form.hidden = true;
    showMessage(message, error.message || "Could not load your cart.", "error");
  }
}

function renderSummary(items) {
  const thead = make("thead");
  const headRow = make("tr");
  ["Product", "Price", "Qty", "Subtotal"].forEach((title) => {
    const th = make("th", "", title);
    th.scope = "col";
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = make("tbody");
  items.forEach((item) => {
    const row = make("tr");
    row.append(
      make("td", "", item.product?.name ?? `Product #${item.product_id}`),
      make("td", "", formatPrice(item.product?.price ?? 0)),
      make("td", "", String(item.quantity)),
      make("td", "", formatPrice(item.subtotal ?? 0))
    );
    tbody.append(row);
  });

  itemsTable.replaceChildren(thead, tbody);
}

// POST /orders { shipping_address } → go to My orders with a thank-you message
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showFieldErrors(form);
  showMessage(message, "");

  setLoading(placeButton, true, "Placing order…");
  try {
    const response = await api("/orders", {
      method: "POST",
      body: { shipping_address: addressInput.value.trim() },
    });
    const order = response?.data ?? response?.order ?? response;
    location.href = `orders.html?placed=${encodeURIComponent(order.id)}`;
  } catch (error) {
    showFieldErrors(form, error.errors);
    showMessage(message, error.message || "Could not place the order.", "error");
    setLoading(placeButton, false);
  }
});

loadSummary();