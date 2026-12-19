// MODULE A4 · Orders  ·  Owner: Shahid
// Admin · Order: one order (customer, shipping address, items, total) and changing its status.
requireAdmin();

// ---------------------------------------------------------------------
// 1) Elements from admin/order.html that this page uses
// ---------------------------------------------------------------------
const orderTitle = $("#order-title");            // "Order #5"
const message = $("#message");                   // "Loading…", "Order not found." or an error
const orderDetails = $("#order-details");        // everything about the order (hidden until it loads)
const customerName = $("#customer-name");
const customerEmail = $("#customer-email");
const orderDate = $("#order-date");
const shippingAddress = $("#shipping-address");
const currentStatus = $("#current-status");      // badge with the status the order has now
const statusForm = $("#status-form");
const statusSelect = $("#status");               // the status the admin wants
const saveButton = $("#save-status");
const statusMessage = $("#status-message");      // "Status changed to shipped." or an error
const itemsBody = $("#items-body");              // one row per product in the order
const orderTotal = $("#order-total");

// ---------------------------------------------------------------------
// 2) Page state
// ---------------------------------------------------------------------
const orderId = getParam("id");    // order.html?id=5  →  "5"
let order = null;                  // the order from the API (set in loadOrder)

// ---------------------------------------------------------------------
// 3) Put the order on the page
//    An order from the API looks like:
//    { id, total, status, shipping_address, created_at,
//      user: { name, email }, items: [{ product_name, price, quantity }] }
// ---------------------------------------------------------------------
function createItemRow(item) {
  const row = make("tr");
  row.append(
    make("td", "", item.product_name),
    make("td", "", formatPrice(item.price)),
    make("td", "", String(item.quantity)),
    make("td", "", formatPrice(item.price * item.quantity))    // subtotal of this line
  );
  return row;
}

function showOrder() {
  orderTitle.textContent = `Order #${order.id}`;

  customerName.textContent = order.user?.name ?? "Unknown customer";
  customerEmail.textContent = order.user?.email ?? "";
  orderDate.textContent = `Placed: ${formatDate(order.created_at)}`;
  shippingAddress.textContent = order.shipping_address;

  // Status: the badge shows it, and the dropdown starts on the same value
  currentStatus.textContent = order.status;
  currentStatus.className = `badge badge--${order.status}`;
  statusSelect.value = order.status;

  itemsBody.replaceChildren(...order.items.map(createItemRow));
  orderTotal.textContent = formatPrice(order.total);
}

// ---------------------------------------------------------------------
// 4) GET /admin/orders/{id}  → show the order (loading, success, error)
// ---------------------------------------------------------------------
async function loadOrder() {
  showMessage(message, "Loading…");

  try {
    const response = await api(`/admin/orders/${orderId}`);
    order = response.data || response;         // the API may wrap the order in { data: … }

    showOrder();
    showMessage(message, "");                  // empty text → the message is hidden
    orderDetails.hidden = false;
  } catch (error) {
    if (error.status === 401) {                // login expired → back to the login page
      location.href = "login.html";
      return;
    }
    orderDetails.hidden = true;
    showMessage(message, error.status === 404 ? "Order not found." : error.message, "error");
  }
}

// ---------------------------------------------------------------------
// 5) PATCH /admin/orders/{id} { status }  → change the status
// ---------------------------------------------------------------------
statusForm.addEventListener("submit", async (event) => {
  event.preventDefault();                      // do not reload the page
  const newStatus = statusSelect.value;

  // Nothing to change
  if (newStatus === order.status) {
    showMessage(statusMessage, `The order is already ${order.status}.`);
    return;
  }

  // Cancelling puts the items back in stock, so ask first
  if (newStatus === "cancelled" && !confirm(`Cancel order #${order.id}?\nIts items go back in stock.`)) {
    statusSelect.value = order.status;         // the admin said no → dropdown back to the real status
    return;
  }

  showMessage(statusMessage, "");
  setLoading(saveButton, true, "Saving…");     // loading state: button disabled

  try {
    await api(`/admin/orders/${order.id}`, { method: "PATCH", body: { status: newStatus } });

    // Success: the API accepted it, so show the new status on the page
    order.status = newStatus;
    showOrder();
    showMessage(statusMessage, `Status changed to ${newStatus}.`, "success");
  } catch (error) {
    if (error.status === 401) {
      location.href = "login.html";
      return;
    }
    // Error: keep the old status and show why the API said no
    statusSelect.value = order.status;
    showMessage(statusMessage, error.message, "error");
  } finally {
    setLoading(saveButton, false);
  }
});

// ---------------------------------------------------------------------
// 6) Start: an order page needs ?id=… in the address
// ---------------------------------------------------------------------
if (orderId) {
  loadOrder();
} else {
  showMessage(message, "Order not found.", "error");
}

$("#logout-button")?.addEventListener("click", () => logout("login.html"));