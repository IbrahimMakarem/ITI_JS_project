// Registered user dashboard: my products, product orders, purchase history

let user = getUser();

let welcomeTitle = document.querySelector("#welcome-title");
let statProducts = document.querySelector("#stat-products");
let statSales = document.querySelector("#stat-sales");
let statPurchases = document.querySelector("#stat-purchases");
let myProductsTable = document.querySelector("#my-products-table");
let purchasesTable = document.querySelector("#purchases-table");
let addProductBtn = document.querySelector("#add-product-btn");
let dashboardMessage = document.querySelector("#dashboard-message");

// Add / edit product dialog
let productDialog = document.querySelector("#product-dialog");
let productDialogTitle = document.querySelector("#product-dialog-title");
let productForm = document.querySelector("#product-form");
let titleInput = document.querySelector("#product-title");
let descriptionInput = document.querySelector("#product-description");
let categoryInput = document.querySelector("#product-category");
let priceInput = document.querySelector("#product-price");
let stockInput = document.querySelector("#product-stock");
let imageInput = document.querySelector("#product-image");
let imagePreview = document.querySelector("#image-preview");
let productFormMessage = document.querySelector("#product-form-message");
let cancelProductBtn = document.querySelector("#cancel-product-btn");

// Product orders dialog
let ordersDialog = document.querySelector("#product-orders-dialog");
let productOrdersTable = document.querySelector("#product-orders-table");
let closeOrdersBtn = document.querySelector("#close-orders-btn");

let myProducts = [];
let editingProductId = null; // null = adding a new product
let imageBase64 = "";

// A table row with a message, used when a table is empty
function makeEmptyRow(text, columns) {
  let row = document.createElement("tr");
  let cell = makeElement("td", text, "muted");
  cell.colSpan = columns;
  row.append(cell);
  return row;
}

// GET /products?sellerId=:id
async function getMyProducts() {
  try {
    let response = await fetch(`/products?sellerId=${user.id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function showMyProducts() {
  myProducts = await getMyProducts();
  statProducts.textContent = myProducts.length;
  myProductsTable.innerHTML = "";

  if (myProducts.length === 0) {
    myProductsTable.append(makeEmptyRow("You have no products yet. Click \"Add product\" to start selling.", 5));
  }

  for (let product of myProducts) {
    let row = document.createElement("tr");

    let productCell = document.createElement("td");
    let productBox = makeElement("div", undefined, "table-product");
    let image = document.createElement("img");
    image.src = product.image;
    image.alt = product.title;
    let text = document.createElement("div");
    text.append(makeElement("p", product.title), makeElement("p", product.category, "category small"));
    productBox.append(image, text);
    productCell.append(productBox);

    let statusCell = document.createElement("td");
    if (product.isApproved) {
      statusCell.append(makeBadge("Approved", "green"));
    } else {
      statusCell.append(makeBadge("Pending", "yellow"));
    }

    let actionsCell = document.createElement("td");
    let actions = makeElement("div", undefined, "actions");
    let editBtn = makeElement("button", "Edit", "btn btn-small btn-outline");
    let ordersBtn = makeElement("button", "Orders", "btn btn-small btn-outline");
    editBtn.addEventListener("click", () => openEditProduct(product));
    ordersBtn.addEventListener("click", () => showProductOrders(product.id));
    actions.append(editBtn, ordersBtn);
    actionsCell.append(actions);

    row.append(productCell, makeElement("td", formatPrice(product.price)), makeElement("td", product.stock), statusCell, actionsCell);
    myProductsTable.append(row);
  }
}

// GET /orders?userId=:id   (_expand=product adds the product of each order)
async function showPurchaseHistory() {
  try {
    let response = await fetch(`/orders?userId=${user.id}&_expand=product`);
    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }
    let orders = await response.json();
    orders.reverse(); // newest first

    statPurchases.textContent = orders.length;
    purchasesTable.innerHTML = "";

    if (orders.length === 0) {
      purchasesTable.append(makeEmptyRow("No orders yet.", 4));
    }

    for (let order of orders) {
      let productTitle = order.product ? order.product.title : "Deleted product";
      let row = document.createElement("tr");
      row.append(
        makeElement("td", "#" + order.id),
        makeElement("td", productTitle),
        makeElement("td", order.quantity),
        makeElement("td", formatPrice(order.totalAmount))
      );
      purchasesTable.append(row);
    }
  } catch (error) {
    console.error(error);
  }
}

// Count all orders of all my products
async function showSalesCount() {
  let count = 0;
  for (let product of myProducts) {
    try {
      let response = await fetch(`/orders?productId=${product.id}`);
      let orders = await response.json();
      count += orders.length;
    } catch (error) {
      console.error(error);
    }
  }
  statSales.textContent = count;
}

// GET /orders?productId=:id   (_expand=user adds the buyer of each order)
async function showProductOrders(productId) {
  try {
    let response = await fetch(`/orders?productId=${productId}&_expand=user`);
    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }
    let orders = await response.json();

    productOrdersTable.innerHTML = "";
    if (orders.length === 0) {
      productOrdersTable.append(makeEmptyRow("No orders for this product yet.", 4));
    }

    for (let order of orders) {
      let buyerName = order.user ? order.user.name : "Unknown";
      let row = document.createElement("tr");
      row.append(
        makeElement("td", "#" + order.id),
        makeElement("td", buyerName),
        makeElement("td", order.quantity),
        makeElement("td", formatPrice(order.totalAmount))
      );
      productOrdersTable.append(row);
    }
    ordersDialog.showModal();
  } catch (error) {
    console.error(error);
  }
}

function openAddProduct() {
  editingProductId = null;
  imageBase64 = "";
  productForm.reset();
  productDialogTitle.textContent = "Add a new product";
  imageInput.required = true;
  imagePreview.classList.add("hidden");
  productFormMessage.textContent = "";
  productDialog.showModal();
}

function openEditProduct(product) {
  editingProductId = product.id;
  imageBase64 = product.image;
  productForm.reset();
  productDialogTitle.textContent = "Edit product";
  titleInput.value = product.title;
  descriptionInput.value = product.description;
  categoryInput.value = product.category;
  priceInput.value = product.price;
  stockInput.value = product.stock;
  imageInput.required = false; // keep the old image if no new one is chosen
  imagePreview.src = product.image;
  imagePreview.classList.remove("hidden");
  productFormMessage.textContent = "";
  productDialog.showModal();
}

// Read the chosen image file as a Base64 string
function readImage(file) {
  if (!file.type.startsWith("image/")) {
    showMessage(productFormMessage, "Please choose an image file (PNG, JPG, ...).", "error");
    imageInput.value = "";
    return;
  }
  if (file.size > 1000000) {
    showMessage(productFormMessage, "Please choose an image smaller than 1 MB.", "error");
    imageInput.value = "";
    return;
  }
  let reader = new FileReader();
  reader.onload = () => {
    imageBase64 = reader.result;
    imagePreview.src = imageBase64;
    imagePreview.classList.remove("hidden");
    productFormMessage.textContent = "";
  };
  reader.readAsDataURL(file);
}

// POST /products   (new: sellerId = user.id, isApproved = false)
// PATCH /products/:id  (edit)
async function saveProduct() {
  let product = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    category: categoryInput.value,
    price: Number(priceInput.value),
    stock: Number(stockInput.value),
    image: imageBase64,
  };

  let url = "/products";
  let method = "POST";
  if (editingProductId === null) {
    product.sellerId = user.id;
    product.isApproved = false;
  } else {
    url = `/products/${editingProductId}`;
    method = "PATCH";
  }

  try {
    let response = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(product),
    });
    if (!response.ok) {
      throw new Error("Failed to save product");
    }
    productDialog.close();
    if (editingProductId === null) {
      showMessage(dashboardMessage, "Product saved. It will appear in the store after an admin approves it.", "success");
    } else {
      showMessage(dashboardMessage, "Product updated.", "success");
    }
    showMyProducts();
  } catch (error) {
    console.error(error);
    showMessage(productFormMessage, "Something went wrong. Please try again.", "error");
  }
}

addProductBtn.addEventListener("click", openAddProduct);

imageInput.addEventListener("change", () => {
  if (imageInput.files[0]) {
    readImage(imageInput.files[0]);
  }
});

productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (titleInput.value.trim() === "" || descriptionInput.value.trim() === "") {
    showMessage(productFormMessage, "Title and description can't be empty.", "error");
    return;
  }
  if (!imageBase64) {
    showMessage(productFormMessage, "Please wait for the image to load.", "error");
    return;
  }
  saveProduct();
});

cancelProductBtn.addEventListener("click", () => productDialog.close());
closeOrdersBtn.addEventListener("click", () => ordersDialog.close());

async function loadDashboard() {
  welcomeTitle.textContent = `Welcome back, ${user.name.split(" ")[0]}.`;
  await showMyProducts();
  await showPurchaseHistory();
  await showSalesCount();
}

setupTabs();
if (requireLogin()) {
  loadDashboard();
}
