// MODULE M0 · Foundation (whole team)  ·  Owner: [name]
// =====================================================================
//  Small helpers for the page. Use them, extend them.
// =====================================================================

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** 12.5 -> "12.50 LYD" */
const formatPrice = (n) => `${Number(n).toFixed(2)} LYD`;

/** "2026-12-05T10:00:00Z" -> local date + time */
const formatDate = (iso) => new Date(iso).toLocaleString();

/** Read ?id=5 from the URL: getParam("id") -> "5" */
const getParam = (name) => new URLSearchParams(location.search).get(name);

/** Show a message in an element: type = "info" | "error" | "success" */
function showMessage(el, text, type = "info") {
  el.textContent = text;
  el.className = `message message--${type}`;
  el.hidden = !text;
}

/** Show 422 errors under each form field: <small data-error-for="email"></small> */
function showFieldErrors(form, errors = {}) {
  $$("[data-error-for]", form).forEach((el) => {
    el.textContent = errors[el.dataset.errorFor]?.[0] ?? "";
  });
}

/** Disable a button while waiting, e.g. setLoading(btn, true) */
function setLoading(button, loading, text = "Please wait…") {
  if (loading) { button.dataset.label = button.textContent; button.textContent = text; }
  else if (button.dataset.label) button.textContent = button.dataset.label;
  button.disabled = loading;
}
// ✅ ADDED ↓ ============================================================
// S2 + S3 · Shop header: login state + cart count  ·  Owner: Khadeja
// Runs by itself on every shop page that has <header class="site-header">.

/** make("p", "price", "12.00 LYD") — text goes in with textContent (safe). */
function make(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== "") element.textContent = text;
  return element;
}

/** Update the number in the header: Cart (3) */
function setCartCount(count) {
  const counter = $("#cart-count");
  if (counter) counter.textContent = count ?? 0;
}

/** "Log in"  or  "Hi, name · Log out" */
function renderHeaderAuth(box) {
  box.replaceChildren();

  if (!auth.isLoggedIn()) {
    const loginLink = make("a", "", "Log in");
    const here = location.pathname.split("/").pop() + location.search;
    loginLink.href = `login.html?next=${encodeURIComponent(here)}`;
    box.append(loginLink);
    setCartCount(0);
    return;
  }

  const hello = make("span", "", `Hi, ${auth.user()?.name ?? ""}`);
  const logoutButton = make("button", "btn btn--secondary", "Log out");
  logoutButton.type = "button";
  logoutButton.addEventListener("click", () => logout("index.html"));
  box.append(hello, logoutButton);
}

async function initShopHeader() {
  const nav = $(".site-header nav");
  if (AUTH_SCOPE !== "shop" || !nav) return; // admin + login/register pages: nothing to do

  const box = make("span", "header-auth");
  nav.append(box);
  renderHeaderAuth(box);

  if (!auth.isLoggedIn()) return;
  try {
    const cart = await api("/cart");
    setCartCount(cart.count);
  } catch (error) {
    if (error.status === 401) renderHeaderAuth(box); // token expired → show "Log in" again
  }
}

initShopHeader();
// ✅ ADDED ↑ ============================================================