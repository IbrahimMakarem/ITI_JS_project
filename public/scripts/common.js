// Shared code for every page. It is loaded before the page's own script.

// ===== Logged in user =====
// After login the user is saved in localStorage as: { id, name, email, role }

function getUser() {
  return JSON.parse(localStorage.getItem("user"));
}

function logout() {
  let confirm = window.confirm("Are you sure you want to logout?");
  if (confirm) {
    localStorage.removeItem("user");
    window.location.href = "/index.html";
  }
}

// Go to the login page if nobody is logged in.
// Returns true when the user is logged in.
function requireLogin() {
  if (!getUser()) {
    window.location.href = "/pages/auth.html";
    return false;
  }
  return true;
}

// Go to the home page if the user is not an admin.
// Returns true when the user is an admin.
function requireAdmin() {
  let user = getUser();
  if (!user || user.role !== "admin") {
    window.location.href = "/index.html";
    return false;
  }
  return true;
}

// ===== Cart =====
// The cart is saved in localStorage as: [{ productId, quantity }]

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateHeader();
}

// If the product is already in the cart, increase its quantity.
function addToCart(productId, quantity) {
  let cart = getCart();
  let item = cart.find((item) => item.productId === productId);
  if (item) {
    item.quantity += quantity;
  } else {
    cart.push({ productId: productId, quantity: quantity });
  }
  saveCart(cart);
}

// ===== Helpers =====

function formatPrice(price) {
  return "$" + Number(price).toFixed(2);
}

// Create an element with text and a class in one line.
function makeElement(tag, text, className) {
  let element = document.createElement(tag);
  if (text !== undefined) {
    element.textContent = text;
  }
  if (className) {
    element.className = className;
  }
  return element;
}

// A small colored label. color is "green", "yellow" or "red".
function makeBadge(text, color) {
  return makeElement("span", text, "badge badge-" + color);
}

// Show a green (success) or red (error) message inside an element.
function showMessage(element, text, type) {
  element.textContent = text;
  element.className = "message " + type;
}

// Build one product card (used on the home page and the products page).
function createProductCard(product) {
  let card = makeElement("article", undefined, "product-card");

  let imageLink = document.createElement("a");
  imageLink.href = "/pages/product.html?id=" + product.id;
  let image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;
  imageLink.append(image);

  let body = makeElement("div", undefined, "card-body");
  let category = makeElement("p", product.category, "category");
  let title = makeElement("h3", product.title);
  let price = makeElement("p", formatPrice(product.price), "price");
  let details = makeElement("a", "Details", "btn btn-outline");
  details.href = "/pages/product.html?id=" + product.id;
  body.append(category, title, price, details);

  card.append(imageLink, body);
  return card;
}

// Show the tab section whose id is written in the clicked button's data-tab.
// (used on the dashboard and admin pages)
function setupTabs() {
  let tabButtons = document.querySelectorAll(".tab-btn");
  let tabs = document.querySelectorAll(".tab");

  for (let button of tabButtons) {
    button.addEventListener("click", () => {
      for (let tab of tabs) {
        tab.classList.add("hidden");
      }
      for (let otherButton of tabButtons) {
        otherButton.classList.remove("active");
      }
      document.querySelector("#" + button.dataset.tab).classList.remove("hidden");
      button.classList.add("active");
    });
  }
}

// ===== Header =====
// Show "Sign in" or "My account / Logout", the Admin link and the cart count.

let loginLink = document.querySelector("#login-link");
let accountLink = document.querySelector("#account-link");
let adminLink = document.querySelector("#admin-link");
let logoutBtn = document.querySelector("#logout-btn");
let cartCount = document.querySelector("#cart-count");

function updateHeader() {
  let user = getUser();
  if (user) {
    loginLink.classList.add("hidden");
    accountLink.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    if (user.role === "admin") {
      adminLink.classList.remove("hidden");
    }
  }

  let count = 0;
  for (let item of getCart()) {
    count += item.quantity;
  }
  cartCount.textContent = count;
}

logoutBtn.addEventListener("click", logout);

updateHeader();
