# Nest — ECommerce Platform (ITI JavaScript Project)

An online marketplace made with plain **HTML, CSS and JavaScript**.
The backend is a mock REST API made with **JSON Server**.

- **Guests** can browse and search approved products.
- **Users** can sell their own products and buy products from others.
- **Admins** can ban users, approve, reject or delete products, and see all data.

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000

JSON Server serves the `public` folder as the website and `db.json` as the API.

## Folder structure

```
db.json                 the database (users, products, orders)
public/
  index.html            home page
  pages/
    products.html       all products: search, category filter, sort by price
    product.html        one product's details, add to cart
    auth.html           login and register
    cart.html           cart and mock payment
    dashboard.html      user: my products, product orders, purchase history
    admin.html          admin: users, product moderation, all orders
  scripts/              one JS file per page + common.js (shared code)
  styles/               main.css (shared) + one CSS file per page
  assets/imgs/          images
figma/                  the Figma design (reference only)
```

## API endpoints used

| Feature                  | Request                                              |
| ------------------------ | ---------------------------------------------------- |
| Register                 | `POST /users`                                        |
| Login                    | `GET /users?email=...`                               |
| Guest browsing           | `GET /products?isApproved=true`                      |
| Search                   | `GET /products?q=headphones`                         |
| Filter and sort          | `GET /products?category=electronics&_sort=price`     |
| Product details          | `GET /products/:id`                                  |
| Add product              | `POST /products`                                     |
| Edit product             | `PATCH /products/:id`                                |
| Orders of a product      | `GET /orders?productId=:id`                          |
| Buy (place order)        | `POST /orders`                                       |
| Order history            | `GET /orders?userId=:id`                             |
| Ban user                 | `PATCH /users/:id` with `{ "isActive": false }`      |
| Approve / reject product | `PATCH /products/:id` with `{ "isApproved": true }`  |
| Delete product           | `DELETE /products/:id`                               |

## Notes

- JSON Server Auth is not used (it is optional). Login checks the email and
  password against `/users` and saves the user in `localStorage`.
- Product images are uploaded as Base64 strings and saved inside `products`.
- Payment is a mock: a confirmation dialog, no real payment.
- The cart is saved in `localStorage` until the user pays.
- Search uses `?q=`, which also looks inside the Base64 image text, so the
  products page keeps only results whose title, description or category
  contains the search word.
- When the admin deletes a product, JSON Server also deletes that product's
  orders (this is how JSON Server works with `productId`).
- Banned users (`isActive: false`) cannot log in.
