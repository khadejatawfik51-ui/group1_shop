
// MODULE S1 + S3 · Owner: Group 1

const productContainer = $("#product");
const message = $("#message");

const productId = getParam("id");

function renderProduct(product) {

  productContainer.replaceChildren();

  const image = make("img", "product-detail__image");
  image.src = product.image_url || "";
  image.alt = product.name || "Product image";
  image.hidden = !product.image_url;

  const details = make("div", "product-detail__content");

  const category = make(
    "p",
    "product-card__category",
    product.category?.name || "No category"
  );

  const title = make(
    "h1",
    "product-detail__title",
    product.name
  );

  const description = make(
    "p",
    "product-detail__description",
    product.description || "No description available."
  );

  const price = make(
    "p",
    "product-detail__price",
    formatPrice(product.price)
  );

  const stock = Number(product.stock) || 0;

  const stockText = make(
    "p",
    "product-detail__stock",
    `Available stock: ${stock}`
  );

  const label = make("label", "", "Quantity");
  label.htmlFor = "quantity";

  const quantity = make("input");
  quantity.type = "number";
  quantity.id = "quantity";
  quantity.min = "1";
  quantity.max = String(stock);
  quantity.value = stock > 0 ? "1" : "0";
  quantity.disabled = stock <= 0;

  const addButton = make("button", "btn", "Add to cart");
  addButton.type = "button";
  addButton.disabled = stock <= 0;

  addButton.addEventListener("click", async () => {

    if (!auth.isLoggedIn()) {
      const next = `product.html?id=${encodeURIComponent(product.id)}`;

      location.href = `login.html?next=${encodeURIComponent(next)}`;
      return;
    }

    const amount = Number(quantity.value);

    if (
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > stock
    ) {
      showMessage(
        message,
        `Choose a quantity between 1 and ${stock}.`,
        "error"
      );
      return;
    }

    setLoading(addButton, true, "Adding...");

    try {

      const cart = await api("/cart", {
        method: "POST",
        body: {
          product_id: Number(product.id),
          quantity: amount
        }
      });

      setCartCount(cart.count);

      showMessage(
        message,
        "Product added to cart successfully.",
        "success"
      );

    } catch (error) {

      showMessage(message, error.message, "error");

    } finally {

      setLoading(addButton, false);

    }

  });

  details.append(
    category,
    title,
    description,
    price,
    stockText,
    label,
    quantity,
    addButton
  );

  productContainer.append(image, details);
}

// Get product
async function loadProduct() {

  if (!productId) {
    showMessage(message, "Product not found.", "error");
    return;
  }

  showMessage(message, "Loading...");

  try {

    const response = await api(
      `/products/${encodeURIComponent(productId)}`
    );

    const product = response.data || response;

    renderProduct(product);

    showMessage(message, "");

  } catch (error) {

    if (error.status === 404) {
      showMessage(message, "Product not found.", "error");
    } else {
      showMessage(message, error.message, "error");
    }

  }
}

loadProduct();

