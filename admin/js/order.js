// MODULE A4 · Orders  ·  Owner: [name]
// Admin · Order
requireAdmin();
    // TODO 1  GET /admin/orders/{id}              → customer, address, items (name, price, qty), total, status
    // TODO 2  PATCH /admin/orders/{id} { status } → show success message
    //         (cancelling puts the items back in stock)

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
