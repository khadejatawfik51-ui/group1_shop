// MODULE S2 · Accounts  ·  Owner: [khadeja]
// Log in

// ✅ WORKED EXAMPLE: use this pattern for every form in the project.
const form = $("#login-form");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("button[type=submit]", form);
  showFieldErrors(form);
  setLoading(button, true);

  try {
    const { user, token } = await api("/auth/login", {
      method: "POST",
      body: { email: $("#email").value, password: $("#password").value },
    });
    auth.save({ user, token });
    location.href = getParam("next") || "index.html";
  } catch (error) {
    showFieldErrors(form, error.errors);          // 422 → messages under the fields
    showMessage($("#message"), error.message, "error");
  } finally {
    setLoading(button, false);
  }
});
