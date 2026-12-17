// MODULE A2 · Products  ·  Owner: Shahid
// Admin · Product form: ONE page for both create and edit.
//   product-form.html          → create a new product
//   product-form.html?id=5     → edit product 5
requireAdmin();

// ---------------------------------------------------------------------
// 1) Elements from admin/product-form.html that this page uses
// ---------------------------------------------------------------------
const form = $("#product-form");
const formTitle = $("#form-title");
const message = $("#message");              // "Loading…", "Saved", "Product not found.", errors
const saveButton = $("button[type=submit]", form);

const nameInput = $("#name");
const categorySelect = $("#category_id");
const priceInput = $("#price");
const stockInput = $("#stock");
const imageUrlInput = $("#image_url");
const descriptionInput = $("#description");
const imagePreview = $("#image-preview");

// ---------------------------------------------------------------------
// 2) Create or edit? An id in the URL (?id=5) means "edit product 5"
// ---------------------------------------------------------------------
const productId = getParam("id");
const isEditing = Boolean(productId);

// ---------------------------------------------------------------------
// 3) TODO 1 · GET /categories → fill the category <select>
// ---------------------------------------------------------------------
async function loadCategories() {
  const response = await api("/categories");
  const categories = Array.isArray(response) ? response : response.data ?? [];

  // new Option(text, value) sets the text safely (no innerHTML)
  categorySelect.replaceChildren(new Option("No category", ""));
  categories.forEach((category) => {
    categorySelect.append(new Option(category.name, category.id));
  });
}

// ---------------------------------------------------------------------
// 4) TODO 2 · Edit mode: GET /products/{id} → put its values in the form
// ---------------------------------------------------------------------
async function loadProduct() {
  const response = await api(`/products/${productId}`);
  const product = response.data || response;

  nameInput.value = product.name ?? "";
  categorySelect.value = product.category_id ?? "";
  priceInput.value = product.price ?? "";
  stockInput.value = product.stock ?? "";
  imageUrlInput.value = product.image_url ?? "";
  descriptionInput.value = product.description ?? "";
  showImagePreview();
}

// ---------------------------------------------------------------------
// 5) Live image preview: show the picture of the link in "Image URL"
// ---------------------------------------------------------------------
let previewDelayTimer;

function showImagePreview() {
  const link = imageUrlInput.value.trim();
  imagePreview.hidden = true;                // stays hidden until the picture really loads
  // Only try complete web links, so half-typed text does not cause failed requests
  if (/^https?:\/\/\S+$/.test(link)) imagePreview.src = link;
  else imagePreview.removeAttribute("src");
}

imagePreview.addEventListener("load", () => { imagePreview.hidden = false; });
imagePreview.addEventListener("error", () => { imagePreview.hidden = true; });
imageUrlInput.addEventListener("input", () => {
  clearTimeout(previewDelayTimer);
  previewDelayTimer = setTimeout(showImagePreview, 400);   // wait until typing stops
});

// ---------------------------------------------------------------------
// 6) The boxes marked "required" must not be empty (checked before sending)
// ---------------------------------------------------------------------
function findEmptyRequiredFields() {
  const errors = {};
  if (nameInput.value.trim() === "") errors.name = ["Please enter a name."];
  if (priceInput.value === "") errors.price = ["Please enter a price."];
  if (stockInput.value === "") errors.stock = ["Please enter the stock."];
  return errors;
}

// ---------------------------------------------------------------------
// 7) TODO 3 + 4 · Save: create → POST /products, edit → PUT /products/{id}
//    Same pattern as the login page.
// ---------------------------------------------------------------------
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showFieldErrors(form);                     // clear the old errors
  showMessage(message, "");

  const emptyFields = findEmptyRequiredFields();
  if (Object.keys(emptyFields).length > 0) {
    showFieldErrors(form, emptyFields);
    showMessage(message, "Please fill in the required fields.", "error");
    return;
  }

  const body = {
    name: nameInput.value.trim(),
    category_id: categorySelect.value ? Number(categorySelect.value) : null,
    price: Number(priceInput.value),
    stock: Number(stockInput.value),
    image_url: imageUrlInput.value.trim() || null,
    description: descriptionInput.value.trim(),
  };

  setLoading(saveButton, true, "Saving…");   // the button is disabled while we wait
  try {
    if (isEditing) {
      await api(`/products/${productId}`, { method: "PUT", body });
    } else {
      await api("/products", { method: "POST", body });
    }
    // Success → show "Saved", then go back to the products table
    showMessage(message, "Saved. Going back to the products…", "success");
    setTimeout(() => { location.href = "products.html"; }, 800);
  } catch (error) {
    showFieldErrors(form, error.errors);     // 422: one message under each field
    showMessage(message, error.message, "error");
    setLoading(saveButton, false);
  }
});

// ---------------------------------------------------------------------
// 8) Start: load the categories, and in edit mode the product too
// ---------------------------------------------------------------------
async function startPage() {
  if (isEditing) {
    formTitle.textContent = "Edit product";
    document.title = "Admin · Edit product";
  }

  form.hidden = true;                        // show the form only when its data is ready
  showMessage(message, "Loading…");          // loading state
  try {
    await loadCategories();
    if (isEditing) await loadProduct();
    showMessage(message, "");                // success: hide the message, show the form
    form.hidden = false;
  } catch (error) {
    const text = error.status === 404 ? "Product not found." : error.message;
    showMessage(message, text, "error");     // error state
  }
}

startPage();

$("#logout-button")?.addEventListener("click", () => logout("login.html"));