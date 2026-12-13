import { sampleCredentials, isLiveConfigured, signIn, getAccount } from "./data.js";

const form = document.getElementById("login-form");
const fields = document.getElementById("login-fields");
const username = document.getElementById("username");
const password = document.getElementById("password");
const feedback = document.getElementById("login-feedback");
const submit = document.getElementById("login-submit");
const togglePassword = document.getElementById("toggle-password");
const fillSample = document.getElementById("fill-sample");

togglePassword.addEventListener("click", () => {
  const showPassword = password.type === "password";
  password.type = showPassword ? "text" : "password";
  togglePassword.textContent = showPassword ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
  togglePassword.setAttribute("aria-pressed", String(showPassword));
});

if (isLiveConfigured) {
  username.autocomplete = "username";
  password.autocomplete = "current-password";
} else {
  fillSample.addEventListener("click", () => {
    username.value = sampleCredentials.username;
    password.value = sampleCredentials.password;
    feedback.textContent = "";
    submit.focus();
  });
}

form.addEventListener("input", () => {
  feedback.textContent = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const suppliedUsername = username.value.trim();
  if (!suppliedUsername) {
    feedback.textContent = "Enter your username.";
    username.focus();
    return;
  }

  feedback.textContent = "";
  submit.disabled = true;
  submit.setAttribute("aria-busy", "true");

  try {
    if (await signIn(suppliedUsername, password.value)) {
      password.value = "";
      location.replace("account.html");
      return;
    }
    feedback.textContent = "The username or password is incorrect.";
    password.focus();
  } catch {
    feedback.textContent = "Sign-in is currently unavailable. Try again.";
  } finally {
    submit.disabled = false;
    submit.removeAttribute("aria-busy");
  }
});

async function showSignIn() {
  try {
    if (await getAccount()) {
      location.replace("account.html");
      return;
    }
  } catch {
    feedback.textContent = "We couldn’t check your sign-in. Please try signing in again.";
  }

  if (!isLiveConfigured) {
    document.getElementById("sample-username").textContent = sampleCredentials.username;
    document.getElementById("sample-password").textContent = sampleCredentials.password;
    document.getElementById("sample-details").hidden = false;
    document.getElementById("sample-account").hidden = false;
    fillSample.disabled = false;
  }
  fields.disabled = false;
}

showSignIn();
