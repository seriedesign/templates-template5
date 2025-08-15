import { getQuickviewForm } from "../../utilities";

const QuickviewGroupshop = {

  // Observer para os produtos que só devem carregar algo quando entrarem em tela
  observer: null,

  getObserver: function() {
    if (QuickviewGroupshop.observer) {
      return QuickviewGroupshop.observer
    }

    QuickviewGroupshop.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(async entry => {
        if (entry.isIntersecting) {
          const product = entry.target;
          const id = product.getAttribute('data-product-box')
          await QuickviewGroupshop.handleForm(product, id, 'group-shop')
          product.setAttribute('data-quickview-processed', true)
          observer.unobserve(product)
        }
      })
    })

    return QuickviewGroupshop.observer
  },

  handleForm: async function(product, id, type) {
    try {
      const form = await getQuickviewForm(id, type);

      if (!form) {
        console.error("QuickviewGroupshop.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      product.appendChild(form)
      window.ProductPurchase.init()

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },

  init: async function(product) {
    const processed = product.getAttribute("data-quickview-processed");
    if (processed) return

    const observer = QuickviewGroupshop.getObserver()
    observer.observe(product)

    product.setAttribute('data-quickview-processed', true)

  }
}

export default QuickviewGroupshop
