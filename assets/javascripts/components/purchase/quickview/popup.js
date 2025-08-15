import { getQuickviewForm } from "../../utilities";

const QuickviewPopup = {
  
  create: async function(id, type, markDefaultCheaper) {
    // busca o DOM do popup e insere ele na página
    try {
      const popupEl = await getQuickviewForm(id, type);

      if (!popupEl) {
        console.error('QuickviewPopup: erro ao buscar formulário de compra rápida do produto: ', id)
        return false
      }

      popupEl.setAttribute("data-popup-quickview", id);
      popupEl.classList.add('-active');
      document.body.appendChild(popupEl);

      // Reforça atualização dos dados do popup
      await window.Price.init()
      await window.ProductPurchase.init(markDefaultCheaper)
      window.lazyLoad && window.lazyLoad.update();
      QuickviewPopup.handleCloseButtons(popupEl)

    } catch (error) {
      console.error('Erro ao processar o popup de compra rápida do produto:', error);
    }
  },

  handleCloseButtons: function (popup) {
    const buttons = popup.querySelectorAll('[data-close-popup-quickview]');

    return buttons.forEach((button) => {
      if (button.getAttribute('data-processed') != 'true') {
        button.addEventListener('click', () => {
          popup.classList.remove('-active');
        });
        button.setAttribute('data-processed', true);
      }
    });
  },

  init: function(product, id, type, markDefaultCheaper) {
    const openButton = product.querySelector('[data-open-popup-quickview]');

    openButton && openButton.addEventListener('click', () => {
      if (!openButton.classList.contains("-searching")) {
        openButton.classList.add('-searching')

        // Verifica se já existe popup antes de fazer um novo carregamento
        // Se houver popup, abre o que já está existente
        const popup = document.querySelector(`[data-popup-quickview='${id}']`);

        popup
          ? popup.classList.add("-active")
          : QuickviewPopup.create(id, type, markDefaultCheaper);

        return setTimeout(() => openButton.classList.remove('-searching'), 500)
      }

    });
  }
}

export default QuickviewPopup
