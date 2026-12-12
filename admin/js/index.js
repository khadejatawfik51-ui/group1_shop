// MODULE A1 · Dashboard  ·  Owner: [name]
// Admin · Dashboard
requireAdmin();
    // TODO 1  GET /admin/stats
    //         → { products, categories, customers, orders, revenue, orders_by_status, low_stock, recent_orders }
    // TODO 2  Stat cards: revenue (formatPrice), orders, customers, products
    // TODO 3  Orders by status (bars or badges), low-stock list (link to product-form.html?id=ID)
    // TODO 4  Recent orders table (link each row to order.html?id=ID)

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
