// MODULE A2 · Products  ·  Owner: [name]
// Admin · Products
requireAdmin();
    // TODO 1  GET /products?search=&page=&per_page=20   → table: image, name, category, price, stock
    // TODO 2  Highlight rows with stock < 5
    // TODO 3  "Edit" → product-form.html?id=ID
    // TODO 4  "Delete" → confirm() → DELETE /products/{id} (204) → reload the table

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
