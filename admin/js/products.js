// MODULE A2 · Products  ·  Owner: Shahid
// Admin · Products: table of all products.
requireAdmin();

// ---------------------------------------------------------------------
// 1) Elements from admin/products.html that this page uses
// ---------------------------------------------------------------------
const productsBody = $("#products-body");   // the table rows go inside this <tbody>
const message = $("#message");              // shows "Loading…", "No products found." or an error

// ---------------------------------------------------------------------
// 2) Build ONE table row for ONE product
// ---------------------------------------------------------------------
function createProductRow(product) {
  const row = make("tr");

  // Image cell (accessibility rule: every image has alt)
  const imageCell = make("td");
  if (product.image_url) {
    const productImage = make("img");
    productImage.src = product.image_url;
    productImage.alt = product.name;
    imageCell.append(productImage);
  } else {
    imageCell.textContent = "No image";
  }

  // Text cells: make() puts the text in with textContent, so API text is shown safely
  const nameCell = make("td", "", product.name);
  const categoryCell = make("td", "", product.category?.name ?? "No category");
  const priceCell = make("td", "", formatPrice(product.price));
  const stockCell = make("td", "", String(product.stock));

  // TODO 3 · "Edit" → product-form.html?id=ID
  const actionsCell = make("td");
  const editLink = make("a", "btn btn--secondary", "Edit");
  editLink.href = `product-form.html?id=${product.id}`;
  editLink.setAttribute("aria-label", `Edit ${product.name}`);   // screen readers say which product
  actionsCell.append(editLink);

  row.append(imageCell, nameCell, categoryCell, priceCell, stockCell, actionsCell);
  return row;
}

// ---------------------------------------------------------------------
// 3) TODO 1 · GET /products → fill the table (loading, empty, error)
// ---------------------------------------------------------------------
async function loadProducts() {
  showMessage(message, "Loading…");          // loading state
  productsBody.replaceChildren();            // remove the old rows

  try {
    // Response: { data: [...products], current_page, last_page, total }
    const response = await api("/products?page=1&per_page=20");

    if (response.data.length === 0) {        // empty state
      showMessage(message, "No products found.");
      return;
    }

    showMessage(message, "");                // success: empty text hides the message
    productsBody.replaceChildren(...response.data.map(createProductRow));
  } catch (error) {
    showMessage(message, error.message, "error");   // error state
  }
}

// ---------------------------------------------------------------------
// 4) Start: load the first page of products
// ---------------------------------------------------------------------
loadProducts();

$("#logout-button")?.addEventListener("click", () => logout("login.html"));