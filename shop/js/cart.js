// MODULE S3 · Cart  ·  Owner: [khadeja]
// Your cart
requireLogin();
// TODO 1  GET /cart                  → { items: [{ product_id, quantity, subtotal, product }], count, total }
// TODO 2  Render each item with − / + buttons and a "Remove" button
// TODO 3  PATCH /cart/{productId} { quantity }   (change quantity)
// TODO 4  DELETE /cart/{productId}               (remove one)    DELETE /cart (empty all)
// TODO 5  Every cart call returns the full cart → just re-render. Empty cart → hide checkout link

// MODULE S3 · Cart · Owner: Group 1

requireLogin();

const cartItems = $("#cart-items");
const totalElement = $("#cart-total");
const message = $("#message");
const checkoutLink = $("#checkout-link");

// Render cart
function renderCart(cart) {

  cartItems.replaceChildren();

  const items = Array.isArray(cart.items)
    ? cart.items
    : [];

  setCartCount(cart.count ?? 0);

  totalElement.textContent = formatPrice(cart.total ?? 0);

  checkoutLink.hidden = items.length === 0;

  if (items.length === 0) {

    cartItems.append(
      make(
        "p",
        "empty-state",
        "Your cart is empty."
      )
    );

    return;
  }

  items.forEach((item) => {

    const product = item.product || {};

    const productId = item.product_id ?? product.id;

    const quantity = Number(item.quantity) || 1;

    const stock = Number(product.stock) || quantity;

    const row = make("article", "cart-item");

    const image = make("img", "cart-item__image");

    image.src = product.image_url || "";
    image.alt = product.name || "Product image";
    image.hidden = !product.image_url;

    const info = make("div", "cart-item__info");

    const name = make(
      "h2",
      "cart-item__name",
      product.name || "Product"
    );

    const unitPrice = make(
      "p",
      "",
      `Unit price: ${formatPrice(product.price || 0)}`
    );

    const subtotal = make(
      "p",
      "",
      `Subtotal: ${formatPrice(item.subtotal ?? Number(product.price || 0) * quantity)}`
    );

    info.append(name, unitPrice, subtotal);

    const controls = make("div", "cart-item__controls");

    // Decrease quantity
    const decrease = make(
      "button",
      "btn btn--secondary",
      "−"
    );

    decrease.type = "button";
    decrease.disabled = quantity <= 1;
    decrease.setAttribute(
      "aria-label",
      `Decrease ${product.name} quantity`
    );

    decrease.addEventListener("click", () => {
      updateQuantity(productId, quantity - 1);
    });

    // Quantity
    const quantityText = make(
      "span",
      "cart-item__quantity",
      String(quantity)
    );

    // Increase quantity
    const increase = make(
      "button",
      "btn btn--secondary",
      "+"
    );

    increase.type = "button";
    increase.disabled = quantity >= stock;

    increase.setAttribute(
      "aria-label",
      `Increase ${product.name} quantity`
    );

    increase.addEventListener("click", () => {
      updateQuantity(productId, quantity + 1);
    });

    // Remove item
    const remove = make(
      "button",
      "btn btn--danger",
      "Remove"
    );

    remove.type = "button";

    remove.addEventListener("click", () => {
      removeItem(productId);
    });

    controls.append(
      decrease,
      quantityText,
      increase,
      remove
    );

    row.append(image, info, controls);

    cartItems.append(row);

  });

}

// Load cart
async function loadCart() {

  showMessage(message, "Loading...");

  cartItems.replaceChildren();

  checkoutLink.hidden = true;

  try {

    const cart = await api("/cart");

    showMessage(message, "");

    renderCart(cart);

  } catch (error) {

    showMessage(message, error.message, "error");

    if (error.status === 401) {
      location.href =
        `login.html?next=${encodeURIComponent("cart.html")}`;
    }

  }

}

// Update quantity
async function updateQuantity(productId, quantity) {

  showMessage(message, "Updating cart...");

  try {

    const cart = await api(
      `/cart/${encodeURIComponent(productId)}`,
      {
        method: "PATCH",
        body: { quantity }
      }
    );

    showMessage(message, "");

    renderCart(cart);

  } catch (error) {

    showMessage(message, error.message, "error");

  }

}

// Remove product
async function removeItem(productId) {

  showMessage(message, "Removing product...");

  try {

    const cart = await api(
      `/cart/${encodeURIComponent(productId)}`,
      {
        method: "DELETE"
      }
    );

    showMessage(message, "");

    renderCart(cart);

  } catch (error) {

    showMessage(message, error.message, "error");

  }

}

// Start
loadCart();
