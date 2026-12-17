// All products page: search, filter by category, sort by price, pages

let pageTitle = document.querySelector("#page-title");
let searchInput = document.querySelector("#search");
let categorySelect = document.querySelector("#category");
let sortSelect = document.querySelector("#sort");
let productsCount = document.querySelector("#products-count");
let productsList = document.querySelector("#products-list");
let prevBtn = document.querySelector("#prev-btn");
let nextBtn = document.querySelector("#next-btn");
let pageNumber = document.querySelector("#page-number");

let products = []; // all products that match the filters
let currentPage = 1;
let productsPerPage = 8;

// Read ?q= and ?category= from the page address (coming from the header links)
function readFiltersFromUrl() {
  let params = new URLSearchParams(window.location.search);
  searchInput.value = params.get("q") || "";
  categorySelect.value = params.get("category") || "";
}

// GET /products?isApproved=true&q=...&category=...&_sort=price&_order=asc
async function getProducts() {
  let search = searchInput.value.trim().toLowerCase();
  let url = "/products?isApproved=true";
  if (search) {
    url += "&q=" + encodeURIComponent(search);
  }
  if (categorySelect.value) {
    url += "&category=" + categorySelect.value;
  }
  if (sortSelect.value) {
    url += "&_sort=price&_order=" + sortSelect.value;
  }

  try {
    let response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }
    let result = await response.json();

    // "q" also searches inside the image text, so keep only the products
    // that have the search word in their title, description or category.
    return result.filter((product) => {
      let text = product.title + " " + product.description + " " + product.category;
      return text.toLowerCase().includes(search);
    });
  } catch (error) {
    console.error(error);
    return [];
  }
}

// Get the products again (after a filter changes) and go to page 1
async function showProducts() {
  products = await getProducts();
  currentPage = 1;
  showPage();
}

// Show the products of the current page only
function showPage() {
  let search = searchInput.value.trim();
  if (search) {
    pageTitle.textContent = `Search results for "${search}"`;
  } else if (categorySelect.value) {
    pageTitle.textContent = categorySelect.options[categorySelect.selectedIndex].text;
  } else {
    pageTitle.textContent = "All Products";
  }

  productsList.innerHTML = "";

  if (products.length === 0) {
    productsCount.textContent = "0 products";
    let empty = makeElement("div", undefined, "empty-box");
    empty.append(makeElement("h2", "No matching products"), makeElement("p", "Try another search or change the filters.", "muted"));
    productsList.append(empty);
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    pageNumber.textContent = "";
    return;
  }

  let totalPages = Math.ceil(products.length / productsPerPage);
  let from = (currentPage - 1) * productsPerPage;
  let to = from + productsPerPage;
  let pageProducts = products.slice(from, to);

  for (let product of pageProducts) {
    productsList.append(createProductCard(product));
  }

  productsCount.textContent = `Showing ${from + 1}-${from + pageProducts.length} of ${products.length} products`;
  pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;
  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}

searchInput.addEventListener("input", showProducts);
categorySelect.addEventListener("change", showProducts);
sortSelect.addEventListener("change", showProducts);

prevBtn.addEventListener("click", () => {
  currentPage--;
  showPage();
  window.scrollTo(0, 0);
});

nextBtn.addEventListener("click", () => {
  currentPage++;
  showPage();
  window.scrollTo(0, 0);
});

readFiltersFromUrl();
showProducts();
