// Login and register page (no JSON Server Auth and no encryption)

let form = document.querySelector("#auth-form");
let authTitle = document.querySelector("#auth-title");
let loginTab = document.querySelector("#login-tab");
let registerTab = document.querySelector("#register-tab");
let nameLabel = document.querySelector("#name-label");
let nameInput = document.querySelector("#name");
let email = document.querySelector("#email");
let pass = document.querySelector("#password");
let submitBtn = document.querySelector("#submit-btn");
let message = document.querySelector("#auth-message");

let isLoginForm = true;

// Already logged in? go home.
if (getUser()) {
  window.location.href = "/index.html";
}

function showLoginForm() {
  isLoginForm = true;
  authTitle.textContent = "Welcome to your Nest.";
  nameLabel.classList.add("hidden");
  nameInput.required = false;
  submitBtn.textContent = "Sign in";
  pass.placeholder = "Your password";
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  message.textContent = "";
}

function showRegisterForm() {
  isLoginForm = false;
  authTitle.textContent = "Make yourself at home.";
  nameLabel.classList.remove("hidden");
  nameInput.required = true;
  submitBtn.textContent = "Create account";
  pass.placeholder = "At least 8 characters";
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
  message.textContent = "";
}

// GET /users?email=...
async function getUserByEmail(email) {
  try {
    let response = await fetch(`/users?email=${encodeURIComponent(email)}`);
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }
    let users = await response.json();
    return users[0];
  } catch (error) {
    console.error(error);
  }
}

// POST /users  { name, role: "user", isActive: true, email, password }
async function createUser(name, email, password) {
  let existingUser = await getUserByEmail(email);
  if (existingUser) {
    showMessage(message, "This email is already registered. Please sign in.", "error");
    return;
  }

  let user = {
    name: name,
    role: "user",
    isActive: true,
    email: email,
    password: password,
  };

  try {
    let response = await fetch("/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    });
    if (!response.ok) {
      throw new Error("Failed to create user");
    }
    showLoginForm();
    showMessage(message, "Account created. You can sign in now.", "success");
  } catch (error) {
    console.error(error);
    showMessage(message, "Something went wrong. Please try again.", "error");
  }
}

// Check email + password, refuse banned users (isActive: false),
// then save { id, name, email, role } in localStorage.
async function login(email, password) {
  let existingUser = await getUserByEmail(email);
  if (!existingUser || existingUser.password !== password) {
    showMessage(message, "Wrong email or password.", "error");
    return;
  }
  if (!existingUser.isActive) {
    showMessage(message, "This account has been banned.", "error");
    return;
  }

  let user = {
    id: existingUser.id,
    name: existingUser.name,
    email: existingUser.email,
    role: existingUser.role,
  };
  localStorage.setItem("user", JSON.stringify(user));

  if (user.role === "admin") {
    window.location.href = "/pages/admin.html";
  } else {
    window.location.href = "/index.html";
  }
}

loginTab.addEventListener("click", showLoginForm);
registerTab.addEventListener("click", showRegisterForm);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  let emailValue = email.value.trim().toLowerCase();

  if (isLoginForm) {
    await login(emailValue, pass.value);
    return;
  }

  let nameValue = nameInput.value.trim();
  if (nameValue === "") {
    showMessage(message, "Please enter your name.", "error");
    return;
  }
  if (pass.value.length < 8) {
    showMessage(message, "Password must be at least 8 characters.", "error");
    return;
  }
  await createUser(nameValue, emailValue, pass.value);
});

showLoginForm();
