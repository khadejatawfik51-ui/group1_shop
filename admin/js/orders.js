// MODULE A4 · Orders  ·  Owner: Shahid
// Admin · Orders
requireAdmin();
    // TODO 1  GET /admin/orders?status=&page=     → table: #, customer name, date, items count, total, status
    // TODO 2  Re-load when the status filter changes
    // TODO 3  Each row links to order.html?id=ID

$("#alogout-button")?.addEventListener("click", () => logout("login.html"));
