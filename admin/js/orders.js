// MODULE A4 · Orders  ·  Owner: Shahid
// Admin · Orders: table of all orders with a status filter and pagination.
requireAdmin();

// ---------------------------------------------------------------------
// 1) Elements from admin/orders.html that this page uses
// ---------------------------------------------------------------------
const ordersBody = $("#orders-body");        // the table rows go in here
const message = $("#message");               // "Loading…", "No orders yet." or an error
const statusFilter = $("#status-filter");    // dropdown: all statuses, or one status
const paginationBar = $("#pagination");      // "← Previous  Page X of Y  Next →"

// ---------------------------------------------------------------------
// 2) Page state (values that change while the admin uses the page)
// ---------------------------------------------------------------------
const ORDERS_PER_PAGE = 10;
let currentPage = 1;

// ---------------------------------------------------------------------
// 3) Build ONE table row for one order
//    An order from the API looks like:
//    { id, total, status, shipping_address, created_at,
//      user: { name, email }, items: [{ product_name, price, quantity }] }
// ---------------------------------------------------------------------
function createOrderRow(order) {
  const row = make("tr");

  // Order number → link to the order page (order.html?id=ID)
  const numberCell = make("td");
  const orderLink = make("a", "", `#${order.id}`);
  orderLink.href = `order.html?id=${order.id}`;
  orderLink.setAttribute("aria-label", `Open order ${order.id}`);
  numberCell.append(orderLink);

  // Customer: the name, and the email in smaller text under it
  const customerCell = make("td", "order-customer");
  customerCell.append(
    make("span", "", order.user?.name ?? "Unknown customer"),
    make("small", "", order.user?.email ?? "")
  );

  // Items: how many different products are in the order
  const itemCount = order.items.length;
  const itemsText = itemCount === 1 ? "1 item" : `${itemCount} items`;

  // Status badge: the class gives the colour (badge--pending, badge--paid …)
  const statusCell = make("td");
  statusCell.append(make("span", `badge badge--${order.status}`, order.status));

  row.append(
    numberCell,
    customerCell,
    make("td", "", formatDate(order.created_at)),
    make("td", "", itemsText),
    make("td", "", formatPrice(order.total)),
    statusCell
  );
  return row;
}

// ---------------------------------------------------------------------
// 4) Pagination buttons: "← Previous  Page X of Y  Next →"
// ---------------------------------------------------------------------
function showPagination(pageNumber, lastPageNumber) {
  paginationBar.replaceChildren();
  if (lastPageNumber <= 1) return;           // only one page → no buttons

  const previousButton = make("button", "btn btn--secondary", "← Previous");
  previousButton.type = "button";
  previousButton.disabled = pageNumber <= 1;
  previousButton.addEventListener("click", () => {
    currentPage = pageNumber - 1;
    loadOrders();
  });

  const pageInfo = make("span", "", `Page ${pageNumber} of ${lastPageNumber}`);

  const nextButton = make("button", "btn btn--secondary", "Next →");
  nextButton.type = "button";
  nextButton.disabled = pageNumber >= lastPageNumber;
  nextButton.addEventListener("click", () => {
    currentPage = pageNumber + 1;
    loadOrders();
  });

  paginationBar.append(previousButton, pageInfo, nextButton);
}

// ---------------------------------------------------------------------
// 5) GET /admin/orders?status=&page=  → show the rows
//    (with the three states: loading, empty, error)
// ---------------------------------------------------------------------
async function loadOrders() {
  // Build the query: ?page=1&per_page=10  and  &status=shipped  only when a status is chosen
  const queryParams = new URLSearchParams({ page: currentPage, per_page: ORDERS_PER_PAGE });
  if (statusFilter.value) queryParams.set("status", statusFilter.value);

  // Loading state
  showMessage(message, "Loading…");
  ordersBody.replaceChildren();
  paginationBar.replaceChildren();

  try {
    // Response: { data: [...orders], current_page, last_page, total }
    const response = await api(`/admin/orders?${queryParams}`);

    // Empty state
    if (response.data.length === 0) {
      showMessage(message, statusFilter.value ? `No ${statusFilter.value} orders.` : "No orders yet.");
      return;
    }

    // Success state
    showMessage(message, "");                                   // empty text → the message is hidden
    ordersBody.replaceChildren(...response.data.map(createOrderRow));
    showPagination(response.current_page, response.last_page);
  } catch (error) {
    if (error.status === 401) {                // login expired → back to the login page
      location.href = "login.html";
      return;
    }
    // Error state (readable message from the API)
    showMessage(message, error.message, "error");
  }
}

// ---------------------------------------------------------------------
// 6) Status filter changed → back to page 1 and load again
// ---------------------------------------------------------------------
statusFilter.addEventListener("change", () => {
  currentPage = 1;
  loadOrders();
});

// ---------------------------------------------------------------------
// 7) Start
// ---------------------------------------------------------------------
loadOrders();

$("#logout-button")?.addEventListener("click", () => logout("login.html"));