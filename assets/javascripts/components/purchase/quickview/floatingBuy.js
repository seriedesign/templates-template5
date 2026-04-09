import Price from "../../price/price";
import { getQuickviewForm } from "../../utilities";

const QuickviewFloatingBuy = {
  // Observer para os produtos que só devem carregar algo quando entrarem em tela
  observer: null,

  setForm: async function() {
    const product = document.querySelector('[data-floating-buy]');

    if (!product) return

    const id = product.getAttribute('data-product-box')
    await QuickviewFloatingBuy.handleForm(product, id, 'floating-buy')
    product.setAttribute('data-quickview-processed', true)
  },

  handleForm: async function(product, id, type) {
    const productFloatingFormEl = product.querySelector('[data-form-floating-buy]') || product

    if (!productFloatingFormEl) return

    try {
      const form = await getQuickviewForm(id, type);

      if (!form) {
        console.error("QuickviewFloatingBuy.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      productFloatingFormEl.appendChild(form)
      window.ProductPurchase.init()
      Price.init();

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },

  init: async function(product) {
    const processed = product.getAttribute("data-quickview-processed");

    if (processed) return

    QuickviewFloatingBuy.setForm()

    product.setAttribute('data-quickview-processed', true)

  }
}

export default QuickviewFloatingBuy
