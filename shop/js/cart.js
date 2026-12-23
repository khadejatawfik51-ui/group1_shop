// MODULE S3 · Cart  ·  Owner: Khadeja   // ✅ CHANGED
// صفحة السلة: تعرض منتجات السلة، وتغيّر الكمية، وتحذف منتجًا، وتفرّغ السلة كلها.
requireLogin(); // إذا لم يكن الزائر مسجّلًا يحوّله إلى صفحة login.html

// عناصر الصفحة (من cart.html) التي نحتاجها في الكود
const cartItems = $("#cart-items");       // الصندوق الذي تُعرض فيه المنتجات
const totalElement = $("#cart-total");    // مكان الإجمالي
const message = $("#message");            // رسائل التحميل والأخطاء
const checkoutLink = $("#checkout-link"); // رابط الذهاب إلى الدفع
const emptyCartButton = $("#empty-cart");   // ✅ ADDED  // زر تفريغ السلة

// رسم السلة: تستقبل بيانات السلة من الـ API وتعرضها في الصفحة
function renderCart(cart) {

  // نفرّغ الصندوق أولًا حتى لا تتكرر المنتجات عند إعادة الرسم
  cartItems.replaceChildren();

  // نتأكد أن items مصفوفة، وإلا نستعمل مصفوفة فارغة
  const items = Array.isArray(cart.items)
    ? cart.items
    : [];

  // تحديث الرقم في الهيدر: Cart (3)
  setCartCount(cart.count ?? 0);

  // عرض الإجمالي بصيغة 12.50 LYD
  totalElement.textContent = formatPrice(cart.total ?? 0);

  // إذا كانت السلة فارغة نخفي رابط الدفع وزر التفريغ
  checkoutLink.hidden = items.length === 0;
  emptyCartButton.hidden = items.length === 0;   // ✅ ADDED

  // السلة فارغة: نعرض رسالة ونخرج من الدالة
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

  // لكل منتج في السلة نبني بطاقة (صورة + معلومات + أزرار)
  items.forEach((item) => {

    const product = item.product || {};

    // رقم المنتج: نستعمله في طلبات التعديل والحذف
    const productId = item.product_id ?? product.id;

    // الكمية الحالية في السلة
    const quantity = Number(item.quantity) || 1;

    // المخزون المتاح: لا نسمح بزيادة الكمية فوقه
    const stock = Number(product.stock) || quantity;

    const row = make("article", "cart-item");

    // صورة المنتج (تُخفى إذا لم يكن لها رابط)
    const image = make("img", "cart-item__image");

    image.src = product.image_url || "";
    image.alt = product.name || "Product image";
    image.hidden = !product.image_url;

    // معلومات المنتج: الاسم وسعر الوحدة والمجموع الفرعي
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

    // صندوق الأزرار: − و + و Remove
    const controls = make("div", "cart-item__controls");

    // زر − : ينقص الكمية ويتعطل عندما تكون الكمية 1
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

    // الرقم الذي يعرض الكمية الحالية
    const quantityText = make(
      "span",
      "cart-item__quantity",
      String(quantity)
    );

    // زر + : يزيد الكمية ويتعطل عندما تصل إلى المخزون المتاح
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

    // زر Remove : يحذف هذا المنتج فقط من السلة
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

    // نجمع الصورة والمعلومات والأزرار في بطاقة واحدة ونضيفها للصفحة
    row.append(image, info, controls);

    cartItems.append(row);

  });

}

// تحميل السلة من الـ API وعرضها (GET /cart)
async function loadCart() {

  showMessage(message, "Loading...");

  cartItems.replaceChildren();

  // نخفي الرابط والزر إلى أن نعرف هل في السلة منتجات
  checkoutLink.hidden = true;
  emptyCartButton.hidden = true;   // ✅ ADDED

  try {

    const cart = await api("/cart");

    showMessage(message, "");

    renderCart(cart);

  } catch (error) {

    showMessage(message, error.message, "error");

    // 401 يعني أن تسجيل الدخول انتهى: نرجع إلى صفحة الدخول
    if (error.status === 401) {
      location.href =
        `login.html?next=${encodeURIComponent("cart.html")}`;
    }

  }

}

// تغيير الكمية (PATCH /cart/{id}) ثم إعادة رسم السلة بالرد الجديد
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

    // مثال: خطأ المخزون القادم من الـ API
    showMessage(message, error.message, "error");

  }

}

// حذف منتج واحد (DELETE /cart/{id}) ثم إعادة رسم السلة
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

// ✅ ADDED · تفريغ السلة كلها (DELETE /cart)
emptyCartButton.addEventListener("click", async () => {
  // نسأل المستخدم للتأكيد قبل الحذف
  if (!confirm("Empty the whole cart?")) return;
  showMessage(message, "Emptying cart...");
  try {
    const cart = await api("/cart", { method: "DELETE" });
    showMessage(message, "");
    // قد يرد الـ API بدون محتوى (204)، فنستعمل سلة فارغة في هذه الحالة
    renderCart(cart ?? { items: [], count: 0, total: 0 });
  } catch (error) {
    showMessage(message, error.message, "error");
  }
});

// البداية: نحمّل السلة عند فتح الصفحة
loadCart();
