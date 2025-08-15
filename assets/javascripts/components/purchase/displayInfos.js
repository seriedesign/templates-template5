import { updatePrice } from "./displayPrices";

// Atualiza o preço do produto
export function setPrice(currentProduct, variant) {
  const productEl = currentProduct.closest('[data-product-box]');

  // Atualiza preço
  const priceEl = productEl.querySelector('[data-update-price]');
  updatePrice(variant, priceEl);
  
  // Atualiza preço final do compre junto se existir
  const groupShop = productEl.getAttribute('data-prod-group-shop');
  if (groupShop != null) {
    productEl.setAttribute('data-price', variant.price);
    productEl.setAttribute('data-sale-price', variant.sale_price);
    productEl.setAttribute('data-available', variant.available);
    productEl.dispatchEvent(new Event('vnda:group-shop-price-update'));
  }
}
