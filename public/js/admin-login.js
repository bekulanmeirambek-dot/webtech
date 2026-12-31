const loginForm = document.querySelector("#admin-login-form");
const loginButton = document.querySelector("#admin-login-button");
const loginMessage = document.querySelector("#login-message");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  loginMessage.classList.remove("is-error");

  const username = document.querySelector("#admin-username").value.trim();
  const password = document.querySelector("#admin-password").value;
  loginButton.disabled = true;

  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Login failed.");

    window.location.replace("/admin.html");
  } catch (error) {
    loginMessage.textContent = error.message;
    loginMessage.classList.add("is-error");
  } finally {
    loginButton.disabled = false;
  }
});
