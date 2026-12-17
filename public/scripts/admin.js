// Admin dashboard: users, product moderation, all orders

let statUsers = document.querySelector("#stat-users");
let statProducts = document.querySelector("#stat-products");
let statOrders = document.querySelector("#stat-orders");
let usersTable = document.querySelector("#users-table");
let productsTable = document.querySelector("#products-table");
let ordersTable = document.querySelector("#orders-table");

let users = [];

async function getData(url) {
  try {
    let response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch " + url);
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

// PATCH /anything/:id with some changes, e.g. { isActive: false }
async function patchData(url, changes) {
  try {
    let response = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(changes),
    });
    if (!response.ok) {
      throw new Error("Failed to update " + url);
    }
  } catch (error) {
    console.error(error);
  }
}

// GET /users
async function showUsers() {
  users = await getData("/users");
  statUsers.textContent = users.length;
  usersTable.innerHTML = "";

  for (let user of users) {
    let row = document.createElement("tr");

    let statusCell = document.createElement("td");
    if (user.isActive) {
      statusCell.append(makeBadge("Active", "green"));
    } else {
      statusCell.append(makeBadge("Banned", "red"));
    }

    let actionsCell = document.createElement("td");
    if (user.role !== "admin") {
      let button;
      if (user.isActive) {
        button = makeElement("button", "Ban user", "btn btn-small btn-danger");
      } else {
        button = makeElement("button", "Unban user", "btn btn-small btn-outline");
      }
      button.addEventListener("click", () => setUserActive(user, !user.isActive));
      actionsCell.append(button);
    }

    row.append(makeElement("td", user.name), makeElement("td", user.email), makeElement("td", user.role), statusCell, actionsCell);
    usersTable.append(row);
  }
}

// PATCH /users/:id  { isActive: false }   (or true to unban)
async function setUserActive(user, isActive) {
  let action = isActive ? "Unban" : "Ban";
  if (!window.confirm(`${action} ${user.name}?`)) {
    return;
  }
  await patchData(`/users/${user.id}`, { isActive: isActive });
  showUsers();
}

function getUserName(userId) {
  let user = users.find((user) => String(user.id) === String(userId));
  return user ? user.name : "Unknown";
}

// GET /products
async function showProducts() {
  let products = await getData("/products");
  statProducts.textContent = products.length;

  // products waiting for approval first
  products.sort((a, b) => a.isApproved - b.isApproved);

  productsTable.innerHTML = "";
  for (let product of products) {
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
    let approveBtn;
    if (product.isApproved) {
      approveBtn = makeElement("button", "Reject", "btn btn-small btn-outline");
    } else {
      approveBtn = makeElement("button", "Approve", "btn btn-small btn-main");
    }
    approveBtn.addEventListener("click", () => setProductApproved(product.id, !product.isApproved));
    let deleteBtn = makeElement("button", "Delete", "btn btn-small btn-danger");
    deleteBtn.addEventListener("click", () => deleteProduct(product));
    actions.append(approveBtn, deleteBtn);
    actionsCell.append(actions);

    row.append(
      productCell,
      makeElement("td", getUserName(product.sellerId)),
      makeElement("td", formatPrice(product.price)),
      makeElement("td", product.stock),
      statusCell,
      actionsCell
    );
    productsTable.append(row);
  }
}

// PATCH /products/:id  { isApproved: true | false }
async function setProductApproved(productId, isApproved) {
  await patchData(`/products/${productId}`, { isApproved: isApproved });
  showProducts();
}

// DELETE /products/:id
async function deleteProduct(product) {
  if (!window.confirm(`Delete "${product.title}"?`)) {
    return;
  }
  try {
    let response = await fetch(`/products/${product.id}`, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Failed to delete product");
    }
  } catch (error) {
    console.error(error);
  }
  showProducts();
  showOrders();
}

// GET /orders   (_expand adds the product and the buyer of each order)
async function showOrders() {
  let orders = await getData("/orders?_expand=product&_expand=user");
  statOrders.textContent = orders.length;
  orders.reverse(); // newest first

  ordersTable.innerHTML = "";
  for (let order of orders) {
    let productTitle = order.product ? order.product.title : "Deleted product";
    let buyerName = order.user ? order.user.name : "Unknown";
    let row = document.createElement("tr");
    row.append(
      makeElement("td", "#" + order.id),
      makeElement("td", productTitle),
      makeElement("td", buyerName),
      makeElement("td", order.quantity),
      makeElement("td", formatPrice(order.totalAmount))
    );
    ordersTable.append(row);
  }
}

async function loadAdmin() {
  await showUsers(); // first, so products can show their seller's name
  showProducts();
  showOrders();
}

setupTabs();
if (requireAdmin()) {
  loadAdmin();
}
