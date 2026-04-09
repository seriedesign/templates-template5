import { getQuickviewForm } from "../../utilities";

const QuickviewHover = {

  // No desktop, adiciona um timeout no processo de hover, para evitar
  // que movimentações rápidas de mouse fique dando trigger na compra rápida
  TIMEOUT: 250,

  // Observer para os produtos que só devem carregar algo quando entrarem em tela
  observer: null,

  getObserver: function(markDefaultCheaper) {
    if (QuickviewHover.observer) {
      return QuickviewHover.observer
    }

    QuickviewHover.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(async entry => {
        if (entry.isIntersecting) {
          const product = entry.target;
          const id = product.getAttribute('data-product-box')
          await QuickviewHover.handleForm(product, id, 'hover', markDefaultCheaper)
          product.setAttribute('data-quickview-processed', true)
          observer.unobserve(product)
        }
      })
    })

    return QuickviewHover.observer
  },

  handleForm: async function(product, id, type, markDefaultCheaper) {
    const hasDropdown = product.hasAttribute('data-attributes-dropdown');

    try {
      const form = await getQuickviewForm(id, type, hasDropdown);

      if (!form) {
        console.error("QuickviewHover.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      product.appendChild(form)
      window.ProductPurchase.init(markDefaultCheaper)

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },

  init: async function(product, id, type, markDefaultCheaper) {
    const isMobile = window.mobile

    const processed = product.getAttribute("data-quickview-processed");
    if (processed) return

    if (!isMobile) {
      let timeout;

      product.addEventListener("mouseenter", function handler() {
        timeout = setTimeout(async () => {
          await QuickviewHover.handleForm(product, id, type, markDefaultCheaper)
          product.removeEventListener('mouseenter', handler)
        }, QuickviewHover.TIMEOUT);
      })

      // Cancela o temporizador ao sair do hover antes do tempo esperado
      product.addEventListener("mouseleave", () => {
        clearTimeout(timeout);
      });

    } else {

      const observer = QuickviewHover.getObserver(markDefaultCheaper)
      observer.observe(product)
    }

    product.setAttribute('data-quickview-processed', true)

  }
}

export default QuickviewHover
