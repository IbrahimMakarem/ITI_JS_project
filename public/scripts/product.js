// Product details page: /pages/product.html?id=5

let image = document.querySelector("#product-image");
let category = document.querySelector("#product-category");
let title = document.querySelector("#product-title");
let price = document.querySelector("#product-price");
let description = document.querySelector("#product-description");
let stock = document.querySelector("#product-stock");
let seller = document.querySelector("#product-seller");
let quantityInput = document.querySelector("#quantity");
let addToCartBtn = document.querySelector("#add-to-cart-btn");
let buyNowBtn = document.querySelector("#buy-now-btn");
let message = document.querySelector("#product-message");

let productId = new URLSearchParams(window.location.search).get("id");
let product = null;

// GET /products/:id
async function getProduct(id) {
  try {
    let response = await fetch(`/products/${id}`);
    if (!response.ok) {
      throw new Error("Product not found");
    }
    return await response.json();
  } catch (error) {
    console.error(error);
  }
}

// GET /users/:id  (to show the seller's name)
async function getSellerName(sellerId) {
  try {
    let response = await fetch(`/users/${sellerId}`);
    if (!response.ok) {
      throw new Error("Seller not found");
    }
    let sellerUser = await response.json();
    return sellerUser.name;
  } catch (error) {
    console.error(error);
    return "Unknown seller";
  }
}

function disableButtons() {
  addToCartBtn.disabled = true;
  buyNowBtn.disabled = true;
  quantityInput.disabled = true;
}

async function showProduct() {
  product = await getProduct(productId);
  let user = getUser();
  let isAdmin = user && user.role === "admin";
  let isOwner = product && user && String(product.sellerId) === String(user.id);

  // Guests and other users can only see approved products
  if (!product || (!product.isApproved && !isAdmin && !isOwner)) {
    title.textContent = "Product not found";
    image.classList.add("hidden");
    disableButtons();
    return;
  }

  document.title = product.title + " | Nest";
  image.src = product.image;
  image.alt = product.title;
  category.textContent = product.category;
  title.textContent = product.title;
  price.textContent = formatPrice(product.price);
  description.textContent = product.description;
  seller.textContent = "Sold by " + (await getSellerName(product.sellerId));
  quantityInput.max = product.stock;

  if (product.stock > 0) {
    stock.textContent = product.stock + " available in stock";
  } else {
    stock.textContent = "Out of stock";
    disableButtons();
  }

  if (isOwner) {
    showMessage(message, "This is your own product.", "error");
    disableButtons();
  }
}

// Returns true when the product was added
function addProductToCart() {
  let quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    showMessage(message, "Please choose a whole number of 1 or more.", "error");
    return false;
  }

  let item = getCart().find((item) => item.productId === product.id);
  let inCart = item ? item.quantity : 0;
  if (quantity + inCart > product.stock) {
    showMessage(message, `Only ${product.stock} in stock (${inCart} already in your cart).`, "error");
    return false;
  }

  addToCart(product.id, quantity);
  showMessage(message, "Added to your cart.", "success");
  return true;
}

addToCartBtn.addEventListener("click", addProductToCart);

buyNowBtn.addEventListener("click", () => {
  if (addProductToCart()) {
    window.location.href = "/pages/cart.html";
  }
});

showProduct();
