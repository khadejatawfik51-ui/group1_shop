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
