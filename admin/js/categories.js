// MODULE A3 · Categories & customers  ·  Owner: Gezlan
// Admin · Categories
requireAdmin();

const form = $("#category-form");
const nameInput = $("#category-name");
const addButton = $("#category-form button[type=submit]");
const table = $("#categories-table");
const message = $("#message");

// The API may send a plain list [...] or { data: [...] } — accept both.
const toList = (response) => (Array.isArray(response) ? response : response?.data ?? []);

// TODO 1 · GET /categories → table: name, slug, products_count
async function loadCategories() {
  showMessage(message, "Loading…");
  try {
    const categories = toList(await api("/categories"));
    if (categories.length === 0) {
      table.replaceChildren();
      showMessage(message, "No categories yet. Add the first one above.");
      return;
    }
    renderTable(categories);
    showMessage(message, "");
  } catch (error) {
    table.replaceChildren();
    showMessage(message, error.message || "Could not load the categories.", "error");
  }
}

function renderTable(categories) {
  const thead = make("thead");
  const headRow = make("tr");
  ["Name", "Slug", "Products", "Actions"].forEach((title) => {
    const th = make("th", "", title);
    th.scope = "col";
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = make("tbody");
  categories.forEach((category) => tbody.append(makeRow(category)));

  table.replaceChildren(thead, tbody);
}

function makeRow(category) {
  const row = make("tr");
  const nameCell = make("td", "", category.name);
  const slugCell = make("td", "", category.slug ?? "");
  const countCell = make("td", "", String(category.products_count ?? 0));
  const actions = make("td", "actions");

  const renameButton = make("button", "btn btn--secondary", "Rename");
  renameButton.type = "button";
  renameButton.addEventListener("click", () => startRename(category, nameCell, actions));

  const deleteButton = make("button", "btn btn--danger", "Delete");
  deleteButton.type = "button";
  deleteButton.addEventListener("click", () => deleteCategory(category, deleteButton));

  actions.append(renameButton, deleteButton);
  row.append(nameCell, slugCell, countCell, actions);
  return row;
}

// TODO 2 · Add: POST /categories { name }  (422 if the name exists)
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showFieldErrors(document); // clear old errors

  const name = nameInput.value.trim();
  if (!name) return;

  setLoading(addButton, true);
  try {
    await api("/categories", { method: "POST", body: { name } });
    form.reset();
    await loadCategories();
    showMessage(message, `Category "${name}" was added.`, "success");
  } catch (error) {
    showFieldErrors(document, error.errors);
    showMessage(message, error.message || "Could not add the category.", "error");
  } finally {
    setLoading(addButton, false);
  }
});

// TODO 3 · Rename: PUT /categories/{id} { name }  — inline, no prompt()
function startRename(category, nameCell, actions) {
  const input = make("input");
  input.id = `rename-${category.id}`;
  input.value = category.name;
  input.required = true;

  const label = make("label", "visually-hidden", `New name for ${category.name}`);
  label.htmlFor = input.id;

  const fieldError = make("small", "field-error");

  const saveButton = make("button", "btn", "Save");
  saveButton.type = "button";
  const cancelButton = make("button", "btn btn--secondary", "Cancel");
  cancelButton.type = "button";

  const oldButtons = [...actions.childNodes];
  nameCell.replaceChildren(label, input, fieldError);
  actions.replaceChildren(saveButton, cancelButton);
  input.focus();
  input.select();

  const cancel = () => {
    nameCell.replaceChildren(category.name);
    actions.replaceChildren(...oldButtons);
  };

  const save = async () => {
    const name = input.value.trim();
    if (!name || name === category.name) return cancel();

    fieldError.textContent = "";
    setLoading(saveButton, true, "Saving…");
    try {
      await api(`/categories/${category.id}`, { method: "PUT", body: { name } });
      await loadCategories();
      showMessage(message, `Renamed to "${name}".`, "success");
    } catch (error) {
      fieldError.textContent = error.errors?.name?.[0] ?? error.message ?? "Could not rename.";
      setLoading(saveButton, false);
    }
  };

  saveButton.addEventListener("click", save);
  cancelButton.addEventListener("click", cancel);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); save(); }
    if (event.key === "Escape") cancel();
  });
}

// TODO 4 · Delete: confirm() → DELETE /categories/{id}
async function deleteCategory(category, button) {
  const sure = confirm(
    `Delete "${category.name}"?\nIts products stay in the shop, but without a category.`
  );
  if (!sure) return;

  setLoading(button, true, "Deleting…");
  try {
    await api(`/categories/${category.id}`, { method: "DELETE" });
    await loadCategories();
    showMessage(message, `"${category.name}" was deleted.`, "success");
  } catch (error) {
    showMessage(message, error.message || "Could not delete the category.", "error");
    setLoading(button, false);
  }
}

$("#logout-button")?.addEventListener("click", () => logout("login.html"));

loadCategories();