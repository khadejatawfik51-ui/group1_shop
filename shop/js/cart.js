// MODULE S3 · Cart  ·  Owner: [name]
// Your cart
requireLogin();
// TODO 1  GET /cart                  → { items: [{ product_id, quantity, subtotal, product }], count, total }
// TODO 2  Render each item with − / + buttons and a "Remove" button
// TODO 3  PATCH /cart/{productId} { quantity }   (change quantity)
// TODO 4  DELETE /cart/{productId}               (remove one)    DELETE /cart (empty all)
// TODO 5  Every cart call returns the full cart → just re-render. Empty cart → hide checkout link
