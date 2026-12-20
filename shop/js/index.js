// MODULE S1 · Catalogue  ·  Owner: Khadeja
// Products page: list, search, category filter, sort and pagination.
// ✅ ADDED · Home page sections: welcome banner, category tiles and a "New arrivals" row.

// ---------------------------------------------------------------------
// 1) Elements from shop/index.html that this page uses
// ---------------------------------------------------------------------
const statusMessage = $("#status");        // shows "Loading…", "No products found." or an error
const productsGrid = $("#products");       // the cards go inside this box
const paginationBar = $("#pagination");    // "← Previous  Page X of Y  Next →"
const searchInput = $("#search");          // search text box
const categorySelect = $("#category");     // category dropdown
const sortSelect = $("#sort");             // sort dropdown (newest, price_asc, price_desc, name)

// ✅ ADDED · elements of the home page sections
const categorySection = $("#category-section");        // "Shop by category" block (hidden until it has tiles)
const categoryTiles = $("#category-tiles");            // one tile (button) per category goes in here
const newArrivalsRow = $("#new-arrivals");             // row with the newest products
const newArrivalsStatus = $("#new-arrivals-status");   // "Loading…", "No products yet." or an error for that row

// ---------------------------------------------------------------------
// 2) Page state (values that change while the user uses the page)
// ---------------------------------------------------------------------
let currentPage = 1;      // which page of products we are showing
let searchDelayTimer;     // timer used to wait until the user stops typing
const NEW_ARRIVALS_COUNT = 6;   // ✅ ADDED · how many products the "New arrivals" row shows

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

      // ✅ ADDED · the same category as a tile on the home page
      categoryTiles.append(createCategoryTile(category.name, categoryOption.value));
    });

    // ✅ ADDED · show the "Shop by category" block only when there is at least one tile
    categorySection.hidden = categoryList.length === 0;
  } catch (error) {
    showMessage(statusMessage, error.message, "error");
  }
}

// ---------------------------------------------------------------------
// ✅ ADDED · Home page · build ONE category tile (a button)
// ---------------------------------------------------------------------
function createCategoryTile(categoryName, categoryValue) {
  const categoryTile = make("button", "category-tile");
  categoryTile.type = "button";

  // Round icon with the first letter of the name. It is decoration only,
  // so screen readers skip it and read just the name.
  const tileIcon = make("span", "category-tile__icon", categoryName.charAt(0).toUpperCase());
  tileIcon.setAttribute("aria-hidden", "true");
  categoryTile.append(tileIcon, make("span", "", categoryName));   // make() uses textContent → safe

  // Click → choose this category in the dropdown, load its products, go down to the list
  categoryTile.addEventListener("click", () => {
    categorySelect.value = categoryValue;
    currentPage = 1;
    loadProducts();
    $("#all-products").scrollIntoView({ behavior: "smooth" });
  });

  return categoryTile;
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
// ✅ ADDED · Home page · "New arrivals" row: GET /products → the newest ones
// ---------------------------------------------------------------------
async function loadNewArrivals() {
  showMessage(newArrivalsStatus, "Loading…");                       // loading state

  // 🔧 CHANGED · the 2 newest products from EACH category.
  // The result is remembered for 10 minutes in this browser tab, so the row
  // appears instantly on the next visits instead of waiting for the slow API.
  const CACHE_KEY = "blossom_new_arrivals";
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.time < 10 * 60 * 1000) {
      showMessage(newArrivalsStatus, "");
      newArrivalsRow.replaceChildren(...cached.products.map(createProductCard));
      return;
    }
  } catch (cacheError) { /* no cache available → just load from the API */ }

  try {
    // The API returns 500 for the ?category= filter, so we do NOT use it.
    // We load the products (newest first) with the same request that "All products" uses,
    // then keep the first 2 (= the newest) of every category here in the browser.
    const firstPage = await api("/products?sort=newest&per_page=12&page=1");
    let allProducts = firstPage.data;

    if (firstPage.last_page > 1) {
      const otherPageRequests = [];
      for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
        otherPageRequests.push(api(`/products?sort=newest&per_page=12&page=${pageNumber}`));
      }
      // allSettled → if one page fails, the other pages are still used
      const otherPages = await Promise.allSettled(otherPageRequests);
      otherPages.forEach((page) => {
        if (page.status === "fulfilled") allProducts = allProducts.concat(page.value.data);
      });
    }

    const productsByCategory = {};
    allProducts.forEach((product) => {
      const key = product.category?.slug ?? product.category_id;
      productsByCategory[key] = productsByCategory[key] ?? [];
      if (productsByCategory[key].length < 2) productsByCategory[key].push(product);
    });
    const products = Object.values(productsByCategory).flat();

    if (products.length === 0) {                                    // empty state
      showMessage(newArrivalsStatus, "No products yet.");
      return;
    }

    showMessage(newArrivalsStatus, "");                             // success → the message is hidden
    newArrivalsRow.replaceChildren(...products.map(createProductCard));   // same card as the list below

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), products }));
    } catch (cacheError) { /* storage blocked → ignore */ }
  } catch (error) {
    showMessage(newArrivalsStatus, error.message, "error");         // error state
  }
}

// ---------------------------------------------------------------------
// 8) Start: fill the categories and show the first page of products
// ---------------------------------------------------------------------
loadCategories();
loadNewArrivals();   // ✅ ADDED
loadProducts();
