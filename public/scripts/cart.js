// Cart page and mock payment

let cartItems = document.querySelector("#cart-items");
let subtotal = document.querySelector("#subtotal");
let total = document.querySelector("#total");
let checkoutBtn = document.querySelector("#checkout-btn");
let cartMessage = document.querySelector("#cart-message");
let paymentDialog = document.querySelector("#payment-dialog");
let paymentTotal = document.querySelector("#payment-total");
let cancelPaymentBtn = document.querySelector("#cancel-payment-btn");
let confirmPaymentBtn = document.querySelector("#confirm-payment-btn");

let cartProducts = []; // [{ product, quantity }]

// GET /products/:id for every product in the cart
async function getCartProducts() {
  let user = getUser();
  let result = [];
  for (let item of getCart()) {
    try {
      let response = await fetch(`/products/${item.productId}`);
      if (!response.ok) {
        throw new Error("Product not found");
      }
      let product = await response.json();
      // users can't buy their own products
      // (they may have added it to the cart before logging in)
      let isOwnProduct = user && product.sellerId === user.id;
      if (isOwnProduct) {
        showMessage(cartMessage, `"${product.title}" was removed from your cart because it is your own product.`, "error");
      }
      // skip products that the admin rejected after they were added
      if (product.isApproved && !isOwnProduct) {
        result.push({ product: product, quantity: item.quantity });
      }
    } catch (error) {
      console.error(error);
    }
  }
  return result;
}

function getCartTotal() {
  let sum = 0;
  for (let item of cartProducts) {
    sum += item.product.price * item.quantity;
  }
  return sum;
}

function createCartRow(item) {
  let product = item.product;
  let row = makeElement("div", undefined, "cart-item");

  let image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;

  let info = makeElement("div", undefined, "cart-item-info");
  let removeBtn = makeElement("button", "Remove", "btn btn-small btn-danger");
  removeBtn.addEventListener("click", () => removeFromCart(product.id));
  info.append(
    makeElement("p", product.category, "category"),
    makeElement("h2", product.title),
    makeElement("p", formatPrice(product.price)),
    removeBtn
  );

  let quantityBox = makeElement("div", undefined, "quantity-box");
  let minusBtn = makeElement("button", "-", "btn btn-small");
  let plusBtn = makeElement("button", "+", "btn btn-small");
  minusBtn.disabled = item.quantity <= 1;
  plusBtn.disabled = item.quantity >= product.stock;
  minusBtn.ariaLabel = "Decrease quantity";
  plusBtn.ariaLabel = "Increase quantity";
  minusBtn.addEventListener("click", () => changeQuantity(product.id, item.quantity - 1));
  plusBtn.addEventListener("click", () => changeQuantity(product.id, item.quantity + 1));
  quantityBox.append(minusBtn, makeElement("span", item.quantity), plusBtn);

  let lineTotal = makeElement("p", formatPrice(product.price * item.quantity), "line-total");

  row.append(image, info, quantityBox, lineTotal);
  return row;
}

async function showCart() {
  cartProducts = await getCartProducts();

  // keep only the products that still exist in the store
  let cart = cartProducts.map((item) => ({ productId: item.product.id, quantity: item.quantity }));
  saveCart(cart);

  cartItems.innerHTML = "";
  if (cartProducts.length === 0) {
    let empty = makeElement("div", undefined, "empty-box");
    let link = makeElement("a", "Explore the collection", "btn btn-main");
    link.href = "/pages/products.html";
    empty.append(makeElement("h2", "Good things are waiting."), makeElement("p", "Your cart is empty. Let's find something you'll love.", "muted"), link);
    cartItems.append(empty);
  }

  for (let item of cartProducts) {
    cartItems.append(createCartRow(item));
  }

  subtotal.textContent = formatPrice(getCartTotal());
  total.textContent = formatPrice(getCartTotal());
  checkoutBtn.disabled = cartProducts.length === 0;
}

function changeQuantity(productId, quantity) {
  let cart = getCart();
  let item = cart.find((item) => item.productId === productId);
  item.quantity = quantity;
  saveCart(cart);
  showCart();
}

function removeFromCart(productId) {
  let cart = getCart().filter((item) => item.productId !== productId);
  saveCart(cart);
  showCart();
}

// For every cart item:
//   POST /orders           { productId, userId, quantity, totalAmount }
//   PATCH /products/:id    { stock: stock - quantity }
// then empty the cart.
async function placeOrders() {
  let user = getUser();
  for (let item of cartProducts) {
    let order = {
      productId: item.product.id,
      userId: user.id,
      quantity: item.quantity,
      totalAmount: Math.round(item.product.price * item.quantity * 100) / 100,
    };
    await fetch("/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
    });
    await fetch(`/products/${item.product.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stock: item.product.stock - item.quantity }),
    });
  }
  saveCart([]);
}

checkoutBtn.addEventListener("click", () => {
  if (!requireLogin()) {
    return;
  }
  for (let item of cartProducts) {
    if (item.quantity > item.product.stock) {
      showMessage(cartMessage, `Only ${item.product.stock} of "${item.product.title}" left in stock. Please lower the quantity.`, "error");
      return;
    }
  }
  paymentTotal.textContent = formatPrice(getCartTotal());
  paymentDialog.showModal();
});

cancelPaymentBtn.addEventListener("click", () => {
  paymentDialog.close();
});

confirmPaymentBtn.addEventListener("click", async () => {
  confirmPaymentBtn.disabled = true;
  try {
    await placeOrders();
    showMessage(cartMessage, "Payment successful! You can see your order in your Purchase History.", "success");
  } catch (error) {
    console.error(error);
    showMessage(cartMessage, "Something went wrong. Please try again.", "error");
  }
  confirmPaymentBtn.disabled = false;
  paymentDialog.close();
  showCart();
});

showCart();
