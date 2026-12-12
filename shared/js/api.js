// MODULE M0 · Foundation (whole team)  ·  Owner: [name]
// =====================================================================
//  api(): the ONE function every page uses to talk to the API.
//  Do not call fetch() directly in your page scripts.
// =====================================================================

// The shop and the admin dashboard keep separate logins in the same browser.
const AUTH_SCOPE = location.pathname.includes("/admin/") ? "admin" : "shop";

const auth = {
  token: () => localStorage.getItem(`${AUTH_SCOPE}_token`),
  user: () => JSON.parse(localStorage.getItem(`${AUTH_SCOPE}_user`) || "null"),
  save({ user, token }) {
    localStorage.setItem(`${AUTH_SCOPE}_token`, token);
    localStorage.setItem(`${AUTH_SCOPE}_user`, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(`${AUTH_SCOPE}_token`);
    localStorage.removeItem(`${AUTH_SCOPE}_user`);
  },
  isLoggedIn: () => Boolean(localStorage.getItem(`${AUTH_SCOPE}_token`)),
  isAdmin: () => auth.user()?.role === "admin",
};

/**
 * Call the API.
 *   api("/products?sort=price_asc")
 *   api("/cart", { method: "POST", body: { product_id: 5, quantity: 1 } })
 * Returns the JSON data. Throws an Error with .status and .errors when the API says no.
 */
async function api(path, { method = "GET", body } = {}) {
  const token = auth.token();

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error("Cannot reach the API. Is it running?"), { status: 0 });
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) auth.clear(); // token missing or expired
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = data.errors || {}; // 422: { field: ["message", ...] }
    throw error;
  }
  return data;
}

// ---- Page guards: call at the top of a page script ----

/** Customer pages that need a login (cart, checkout, orders). */
function requireLogin() {
  if (!auth.isLoggedIn()) {
    const back = location.pathname.split("/").pop() + location.search;
    location.href = `login.html?next=${encodeURIComponent(back)}`;
  }
}

/** Every admin page except admin/login.html. */
function requireAdmin() {
  if (!auth.isLoggedIn() || !auth.isAdmin()) location.href = "login.html";
}

async function logout(redirectTo = "login.html") {
  try { await api("/auth/logout", { method: "POST" }); } catch { /* already logged out */ }
  auth.clear();
  location.href = redirectTo;
}
