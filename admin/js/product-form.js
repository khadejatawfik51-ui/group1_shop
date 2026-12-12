// MODULE A2 · Products  ·  Owner: [name]
// Admin · Product
requireAdmin();
    // One page for BOTH create and edit:
    //   product-form.html          → create
    //   product-form.html?id=5     → edit product 5
    // TODO 1  GET /categories                     → fill #category_id
    // TODO 2  If ?id: GET /products/{id}          → fill the form, title "Edit product"
    // TODO 3  Submit: create → POST /products   edit → PUT /products/{id}
    //         body: { name, category_id, price, stock, image_url, description }
    // TODO 4  Success → products.html.  422 → showFieldErrors(form, error.errors)

$("#logout-button")?.addEventListener("click", () => logout("login.html"));
