// MODULE A3 · Categories & customers  ·  Owner: Ghazlan
// Admin · Customers
requireAdmin();

const table = $("#customers-table");
const message = $("#message");
const searchInput = $("#customer-search");

let allCustomers = [];

// The API may send a plain list [...] or { data: [...] } — accept both.
const toList = (response) => (Array.isArray(response) ? response : response?.data ?? []);

const formatJoined = (iso) => (iso ? new Date(iso).toLocaleDateString() : "—");

// GET /admin/customers → name, email, orders_count, date joined
async function loadCustomers() {
  showMessage(message, "Loading…");
  try {
    allCustomers = toList(await api("/admin/customers?per_page=100"));
    renderCustomers();
  } catch (error) {
    table.replaceChildren();
    showMessage(message, error.message || "Could not load the customers.", "error");
  }
}

function renderCustomers() {
  const term = searchInput.value.trim().toLowerCase();
  const customers = allCustomers.filter((customer) =>
    (customer.name ?? "").toLowerCase().includes(term)
  );

  if (customers.length === 0) {
    table.replaceChildren();
    showMessage(
      message,
      term ? `No customers match "${searchInput.value.trim()}".` : "No customers yet."
    );
    return;
  }

  const thead = make("thead");
  const headRow = make("tr");
  ["Name", "Email", "Orders", "Joined"].forEach((title) => {
    const th = make("th", "", title);
    th.scope = "col";
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = make("tbody");
  customers.forEach((customer) => {
    const row = make("tr");
    row.append(
      make("td", "", customer.name ?? ""),
      make("td", "", customer.email ?? ""),
      make("td", "", String(customer.orders_count ?? 0)),
      make("td", "", formatJoined(customer.created_at))
    );
    tbody.append(row);
  });

  table.replaceChildren(thead, tbody);
  showMessage(message, "");
}

// Search waits until typing stops (300 ms)
let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderCustomers, 300);
});

$("#logout-button")?.addEventListener("click", () => logout("login.html"));

loadCustomers();