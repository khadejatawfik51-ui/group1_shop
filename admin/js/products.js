// MODULE A2 · Products  ·  Owner: Shahid
// Admin · Products: table of all products with search, pagination and delete.
requireAdmin();

// ---------------------------------------------------------------------
// 1) Elements from admin/products.html that this page uses
// ---------------------------------------------------------------------
const productsBody = $("#products-body");   // the table rows go inside this <tbody>
const message = $("#message");              // "Loading…", "No products found.", errors, "deleted"
const searchInput = $("#search");
const paginationBar = $("#pagination");

// ---------------------------------------------------------------------
// 2) Page state: what the admin is looking at right now
// ---------------------------------------------------------------------
const PRODUCTS_PER_PAGE = 10;               // rows in one page of the table
const LOW_STOCK_LIMIT = 5;                  // stock under 5 counts as "low"
let currentPage = 1;
let searchText = "";
let searchDelayTimer;

// ---------------------------------------------------------------------
// 3) Build ONE table row for ONE product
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

  // TODO 2 · Highlight rows with stock < 5 (a colour AND the words "Low stock")
  const stockCell = make("td", "", String(product.stock));
  if (product.stock < LOW_STOCK_LIMIT) {
    row.classList.add("low-stock");
    stockCell.append(" ", make("span", "badge badge--danger", "Low stock"));
  }

  // TODO 3 · "Edit" → product-form.html?id=ID
  const editLink = make("a", "btn btn--secondary", "Edit");
  editLink.href = `product-form.html?id=${product.id}`;
  editLink.setAttribute("aria-label", `Edit ${product.name}`);   // screen readers say which product

  // TODO 4 · "Delete" button (the work is done in deleteProduct below)
  const deleteButton = make("button", "btn btn--danger", "Delete");
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Delete ${product.name}`);
  deleteButton.addEventListener("click", () => deleteProduct(product, deleteButton));

  const actions = make("div", "actions");
  actions.append(editLink, deleteButton);
  const actionsCell = make("td");
  actionsCell.append(actions);

  row.append(imageCell, nameCell, categoryCell, priceCell, stockCell, actionsCell);
  return row;
}

// ---------------------------------------------------------------------
// 4) Pagination: "← Previous   Page 1 of 2   Next →"
// ---------------------------------------------------------------------
function showPagination(pageNumber, lastPageNumber) {
  const previousButton = make("button", "btn btn--secondary", "← Previous");
  previousButton.type = "button";
  previousButton.disabled = pageNumber <= 1;
  previousButton.addEventListener("click", () => {
    currentPage = pageNumber - 1;
    loadProducts();
  });

  const pageInfo = make("span", "", `Page ${pageNumber} of ${lastPageNumber}`);

  const nextButton = make("button", "btn btn--secondary", "Next →");
  nextButton.type = "button";
  nextButton.disabled = pageNumber >= lastPageNumber;
  nextButton.addEventListener("click", () => {
    currentPage = pageNumber + 1;
    loadProducts();
  });

  paginationBar.replaceChildren(previousButton, pageInfo, nextButton);
}

// ---------------------------------------------------------------------
// 5) TODO 1 · GET /products?search=&page=&per_page= → fill the table
//    Three states: loading, success (or empty), error
// ---------------------------------------------------------------------
async function loadProducts() {
  showMessage(message, "Loading…");          // loading state
  productsBody.replaceChildren();            // remove the old rows
  paginationBar.replaceChildren();

  try {
    // Response: { data: [...products], current_page, last_page, total }
    const response = await api(
      `/products?search=${encodeURIComponent(searchText)}&page=${currentPage}&per_page=${PRODUCTS_PER_PAGE}`
    );

    if (response.data.length === 0) {
      // The last product of a page was deleted: show the page before it.
      if (currentPage > 1) {
        currentPage = currentPage - 1;
        return loadProducts();
      }
      showMessage(message, "No products found.");   // empty state
      return;
    }

    showMessage(message, "");                // success: empty text hides the message
    productsBody.replaceChildren(...response.data.map(createProductRow));
    showPagination(response.current_page, response.last_page);
  } catch (error) {
    showMessage(message, error.message, "error");   // error state
  }
}

// ---------------------------------------------------------------------
// 6) Search: wait until the admin stops typing, then start again from page 1
// ---------------------------------------------------------------------
searchInput.addEventListener("input", () => {
  clearTimeout(searchDelayTimer);
  searchDelayTimer = setTimeout(() => {
    searchText = searchInput.value.trim();
    currentPage = 1;
    loadProducts();
  }, 300);
});

// ---------------------------------------------------------------------
// 7) TODO 4 · Delete: confirm() → DELETE /products/{id} (204) → reload the table
// ---------------------------------------------------------------------
async function deleteProduct(product, button) {
  const sure = confirm(`Delete "${product.name}"?\nThis cannot be undone.`);
  if (!sure) return;

  setLoading(button, true, "Deleting…");     // the button is disabled while we wait
  try {
    await api(`/products/${product.id}`, { method: "DELETE" });
    await loadProducts();
    showMessage(message, `"${product.name}" was deleted.`, "success");
  } catch (error) {
    showMessage(message, error.message, "error");
    setLoading(button, false);
  }
}

// ---------------------------------------------------------------------
// 8) Start: load the first page of products
// ---------------------------------------------------------------------
loadProducts();

$("#logout-button")?.addEventListener("click", () => logout("login.html"));