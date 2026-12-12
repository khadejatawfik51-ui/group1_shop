// MODULE S1 · Catalogue  ·  Owner: [khadeja]
// Products

// TODO 1  GET /categories            → fill the #category <select>
// TODO 2  GET /products?search=&category=&sort=&page=&per_page=12
//         → render one card per product (image, name, price, "View" link to product.html?id=ID)
// TODO 3  Re-load products when the search (wait 300 ms), category or sort changes
// TODO 4  Pagination: use current_page / last_page from the response
// TODO 5  Show "Loading…", "No products found" and API errors in #status
// MODULE S1 · Catalogue  ·  Owner: Khadeja
// Products page: list, search, category filter, sort and pagination.

// ---------------------------------------------------------------------
// 1) Elements from shop/index.html that this page uses
// ---------------------------------------------------------------------
const statusMessage = $("#status");        // shows "Loading…", "No products found." or an error
const productsGrid = $("#products");       // the cards go inside this box
const paginationBar = $("#pagination");    // "← Previous  Page X of Y  Next →"
const searchInput = $("#search");          // search text box
const categorySelect = $("#category");     // category dropdown
const sortSelect = $("#sort");             // sort dropdown (newest, price_asc, price_desc, name)

// ---------------------------------------------------------------------
// 2) Page state (values that change while the user uses the page)
// ---------------------------------------------------------------------
let currentPage = 1;      // which page of products we are showing
let searchDelayTimer;     // timer used to wait until the user stops typing

// ---------------------------------------------------------------------
// 3) TODO 1 · GET /categories → fill the category dropdown
// ---------------------------------------------------------------------
async function loadCategories() {
  try {
    const response = await api("/categories");
    // The API may send a plain list [...] or { data: [...] } → accept both
    const categoryList = Array.isArray(response) ? response : response.data;

    categoryList.forEach((category) => {
      // Option text: "Books (12)"
      const categoryOption = make("option", "", `${category.name} (${category.products_count ?? 0})`);
      // Value sent to the API. If filtering shows nothing, use category.id here.
      categoryOption.value = category.slug ?? category.id;
      categorySelect.append(categoryOption);
    });
  } catch (error) {
    showMessage(statusMessage, error.message, "error");
  }
}

// ---------------------------------------------------------------------
// 4) TODO 2 · build ONE product card (image, name, category, price, link)
// ---------------------------------------------------------------------
function createProductCard(product) {
  const productCard = make("article", "product-card");
  const productPageUrl = `product.html?id=${product.id}`;

  // Image (or a grey "No image" box when the product has no image)
  if (product.image_url) {
    const productImage = make("img");
    productImage.src = product.image_url;
    productImage.alt = product.name;     // accessibility rule: every image has alt
    productImage.loading = "lazy";       // load the image only when it is near the screen
    productCard.append(productImage);
  } else {
    productCard.append(make("div", "no-image", "No image"));
  }

  // Name (as a link to the product page)
  const productTitle = make("h2", "product-card__name");
  const productNameLink = make("a", "", product.name);   // make() uses textContent → safe
  productNameLink.href = productPageUrl;
  productTitle.append(productNameLink);

  // Category + price
  const categoryText = make("p", "product-card__category", product.category?.name ?? "No category");
  const priceText = make("p", "product-card__price", formatPrice(product.price));
  productCard.append(productTitle, categoryText, priceText);

  // Red badge when stock is 0
  if (product.stock <= 0) {
    productCard.append(make("span", "badge badge--danger", "Out of stock"));
  }

  // "View" button → product.html?id=ID
  const viewButton = make("a", "btn", "View");
  viewButton.href = productPageUrl;
  viewButton.setAttribute("aria-label", `View ${product.name}`); // screen readers say which product
  productCard.append(viewButton);

  return productCard;
}

// ---------------------------------------------------------------------
// 5) TODO 4 · pagination buttons: "← Previous  Page X of Y  Next →"
// ---------------------------------------------------------------------
function showPagination(pageNumber, lastPageNumber) {
  paginationBar.replaceChildren();          // remove old buttons
  if (lastPageNumber <= 1) return;          // only one page → no buttons

  const previousButton = make("button", "btn btn--secondary", "← Previous");
  previousButton.type = "button";
  previousButton.disabled = pageNumber <= 1;               // no "Previous" on page 1
  previousButton.addEventListener("click", () => {
    currentPage = pageNumber - 1;
    loadProducts();
  });

  const nextButton = make("button", "btn btn--secondary", "Next →");
  nextButton.type = "button";
  nextButton.disabled = pageNumber >= lastPageNumber;      // no "Next" on the last page
  nextButton.addEventListener("click", () => {
    currentPage = pageNumber + 1;
    loadProducts();
  });

  const pageInfo = make("span", "", `Page ${pageNumber} of ${lastPageNumber}`);
  paginationBar.append(previousButton, pageInfo, nextButton);
}

// ---------------------------------------------------------------------
// 6) TODO 2 + 5 · GET /products → show cards (with loading, empty, error)
// ---------------------------------------------------------------------
async function loadProducts() {
  // Build the query: ?sort=newest&page=1&per_page=12&search=lamp&category=books
  const queryParams = new URLSearchParams({ sort: sortSelect.value, page: currentPage, per_page: 12 });
  const searchText = searchInput.value.trim();
  if (searchText) queryParams.set("search", searchText);                        // only when not empty
  if (categorySelect.value) queryParams.set("category", categorySelect.value);  // only when chosen

  // Loading state
  showMessage(statusMessage, "Loading…");
  productsGrid.replaceChildren();
  paginationBar.replaceChildren();

  try {
    // Response: { data: [...products], current_page, last_page, total }
    const response = await api(`/products?${queryParams}`);

    // Empty state
    if (response.data.length === 0) {
      showMessage(statusMessage, "No products found.");
      return;
    }

    // Success state
    showMessage(statusMessage, "");                              // empty text → message is hidden
    productsGrid.replaceChildren(...response.data.map(createProductCard));
    showPagination(response.current_page, response.last_page);
  } catch (error) {
    // Error state (readable message from the API)
    showMessage(statusMessage, error.message, "error");
  }
}

// ---------------------------------------------------------------------
// 7) TODO 3 · reload the list when the user searches, filters or sorts
// ---------------------------------------------------------------------

// Search: wait 300 ms after the last key press, then load (not on every letter)
searchInput.addEventListener("input", () => {
  clearTimeout(searchDelayTimer);
  searchDelayTimer = setTimeout(() => {
    currentPage = 1;            // new search → back to page 1
    loadProducts();
  }, 300);
});

// Category or sort changed → back to page 1 and load
categorySelect.addEventListener("change", () => { currentPage = 1; loadProducts(); });
sortSelect.addEventListener("change", () => { currentPage = 1; loadProducts(); });

// Pressing Enter in the search box must not reload the whole page
$("#filters").addEventListener("submit", (event) => event.preventDefault());

// ---------------------------------------------------------------------
// 8) Start: fill the categories and show the first page of products
// ---------------------------------------------------------------------
loadCategories();
loadProducts();