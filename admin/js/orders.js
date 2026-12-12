// MODULE A4 · Orders  ·  Owner: [name]
// Admin · Orders
requireAdmin();
    // TODO 1  GET /admin/orders?status=&page=     → table: #, customer name, date, items count, total, status
    // TODO 2  Re-load when the status filter changes
    // TODO 3  Each row links to order.html?id=ID

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
