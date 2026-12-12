// MODULE S4 · Checkout & orders  ·  Owner: [name]
// Checkout
requireLogin();
// TODO 1  GET /cart                  → show a read-only summary (items + total)
// TODO 2  POST /orders { shipping_address }   → 201 + the new order
// TODO 3  On success → orders.html?placed=ORDER_ID   (show a thank-you message there)
// TODO 4  422 (empty cart / not enough stock) → show error.message
