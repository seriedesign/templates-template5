import { createFormPurchase } from "./components/purchase/form";
import ValidateFormLegacy from "./components/purchase/form/legacy/validateLegacy";
import VariantsLegacy from "./components/purchase/form/legacy/variantsLegacy";
import MarkFirstVariantLegacy from "./components/purchase/form/legacy/markFirstVariantLegacy";
import Quickview from "./components/purchase/quickview";
import globals from "./common/globals";

const FormPurchase = createFormPurchase(ValidateFormLegacy, VariantsLegacy, MarkFirstVariantLegacy);

const ProductPurchase = {
  reload: function() {
    return ProductPurchase.init()
  },

  init: function(markDefaultCheaper) {
    const products = document.querySelectorAll('[data-product-box]')

    for (const product of products) {
      const form = product.querySelector('[data-product-purchase]')
      const quickview = product.getAttribute('data-quickview-type')

      let markCheaperVariant = markDefaultCheaper || false

      if (form) {
        markCheaperVariant = typeof markDefaultCheaper !== 'undefined' ? markDefaultCheaper : globals.markDefaultCheaper.main
        FormPurchase.init(form, markCheaperVariant)
        continue
      }

      if (quickview) {
        markCheaperVariant = typeof markDefaultCheaper !== 'undefined' ? markDefaultCheaper : globals.markDefaultCheaper.quickview
        Quickview.init(product, quickview, markCheaperVariant)
        continue
      }
    }
  }
}

window.ProductPurchase = ProductPurchase
ProductPurchase.init()
