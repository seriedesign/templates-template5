import QuickviewGroupshop from "./quickview/groupshop";
import QuickviewHover from "./quickview/hover";
import QuickviewPopup from "./quickview/popup";
import QuickviewBundle from "./quickview/bundle";
import QuickviewFloatingBuy from "./quickview/floatingBuy";

const Quickview = {

  init: function(product, type, markDefaultCheaper) {
    if (!product || !type) {
      console.error('Quickview: erro nas variáveis de inicialização, product e type.')
      return
    }

    const id = Number(product.getAttribute('data-product-box'))
    if (!id || Number.isNaN(id)) {
      console.error('Quickview: produto sem ID definido, por favor verifique o preenchimento do atributo [data-product-box].')
      console.error(product)
      return
    }

    if (type === 'popup') {
      QuickviewPopup.init(product, id, type, markDefaultCheaper)
      return
    }

    if (type === 'hover') {
      QuickviewHover.init(product, id, type, markDefaultCheaper)
      return
    }

    if (type === 'group-shop') {
      QuickviewGroupshop.init(product, id, type, markDefaultCheaper)
      return
    }

    if (type === 'bundle') {
      QuickviewBundle.init(product, id)
      return
    }

    if (type === 'floating-buy') {
      QuickviewFloatingBuy.init(product, id, type, markDefaultCheaper)
      return
    }
  }
}

export default Quickview;
