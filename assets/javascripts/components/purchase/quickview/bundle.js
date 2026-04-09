import globals from "../../../common/globals";
import { getQuickviewForm } from "../../utilities";

const QuickviewBundle = {
  showButton: globals.bundle.showButton ? globals.bundle.showButton : false,
  dropdown: globals.bundle.dropdown ? globals.bundle.dropdown : false,
  style: globals.bundle.style ? globals.bundle.style : '-default',
  getObserver: function() {
    if (QuickviewBundle.observer) {
      return QuickviewBundle.observer
    }

    QuickviewBundle.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(async entry => {
        if (entry.isIntersecting) {
          const product = entry.target;
          const id = product.getAttribute('data-product-box')
          await QuickviewBundle.handleBundleForm(product, id)
          product.setAttribute('data-quickview-processed', true)
          observer.unobserve(product)
        }
      })
    })

    return QuickviewBundle.observer
  },
  handleBundleForm: async function(product, id){
    const isBundle = true
    try {
      const form = await getQuickviewForm(id, '', QuickviewBundle.dropdown, QuickviewBundle.showButton, QuickviewBundle.style, isBundle);

      if (!form) {
        console.error("QuickviewBundle.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      const productForm = product.querySelector('form.add-to-cart');
      if (!productForm) {
        product.appendChild(form)
        window.ProductPurchase.init()
      }
      

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },
  init: async function(product){
    const processed = product.getAttribute("data-quickview-processed");
    if (processed) return

    const observer = QuickviewBundle.getObserver()
    await observer.observe(product)

    product.setAttribute('data-quickview-processed', true)
  }
}

export default QuickviewBundle;
