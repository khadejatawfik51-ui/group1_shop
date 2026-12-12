// MODULE S2 · Accounts  ·  Owner: Khadeja
// Create account

// TODO 1  Copy the pattern from login.js
// TODO 2  POST /auth/register { name, email, password, password_confirmation }  → 201 { user, token }
// TODO 3  auth.save(...) then go to index.html
// TODO 4  422 → showFieldErrors(form, error.errors)  (e.g. "The email has already been taken.")
// MODULE S2 · Accounts  ·  Owner: Khadeja
// Create account

// ✅ ADDED ↓ (same pattern as login.js)
const form = $("#register-form");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("button[type=submit]", form);
  showFieldErrors(form);              // clear old errors
  showMessage($("#message"), "");     // clear old message
  setLoading(button, true);

  try {
    const { user, token } = await api("/auth/register", {
      method: "POST",
      body: {
        name: $("#name").value,
        email: $("#email").value,
        password: $("#password").value,
        password_confirmation: $("#password_confirmation").value,
      },
    });
    auth.save({ user, token });                       // logged in right after register
    location.href = getParam("next") || "index.html";
  } catch (error) {
    showFieldErrors(form, error.errors);              // 422 → "The email has already been taken."
    showMessage($("#message"), error.message, "error");
  } finally {
    setLoading(button, false);
  }
});
// ✅ ADDED ↑