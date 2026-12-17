// Home page

let heroProduct = document.querySelector("#hero-product");
let featuredProducts = document.querySelector("#featured-products");

// GET /products?isApproved=true&_limit=4
async function getFeaturedProducts() {
  try {
    let response = await fetch("/products?isApproved=true&_limit=4");
    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

// The big product box next to the hero text
function showHeroProduct(product) {
  let image = document.createElement("img");
  image.src = product.image;
  image.alt = product.title;

  let info = makeElement("div", undefined, "hero-product-info");
  let text = document.createElement("div");
  text.append(makeElement("h3", product.title), makeElement("p", formatPrice(product.price), "muted"));
  let details = makeElement("a", "Details", "btn btn-outline");
  details.href = "/pages/product.html?id=" + product.id;
  info.append(text, details);

  heroProduct.append(image, info);
}

async function showFeaturedProducts() {
  let products = await getFeaturedProducts();
  for (let product of products) {
    featuredProducts.append(createProductCard(product));
  }
  if (products.length > 0) {
    showHeroProduct(products[0]);
  }
}

showFeaturedProducts();
