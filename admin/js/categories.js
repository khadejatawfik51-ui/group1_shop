// MODULE A3 · Categories & customers  ·  Owner: [name]
// Admin · Categories
requireAdmin();
    // TODO 1  GET /categories                     → table: name, slug, products_count
    // TODO 2  Add:    POST /categories { name }   (422 if the name exists)
    // TODO 3  Rename: PUT /categories/{id} { name }   (inline edit or prompt())
    // TODO 4  Delete: confirm() → DELETE /categories/{id}  (products stay, without a category)

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
