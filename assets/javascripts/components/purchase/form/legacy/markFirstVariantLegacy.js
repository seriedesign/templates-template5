import { getProductData } from "../../../utilities";
import ValidateFormLegacy from "./validateLegacy";
import VariantsLegacy from "./variantsLegacy";

/**
 * Implementação LEGACY - Seleção inicial para produtos com properties.property1/2/3
 */
const MarkFirstVariantLegacy = {
  dispatchChangeEvent: function(input) {
    return new Promise(resolve => {
      const onChange = () => {
        input.removeEventListener("change", onChange);
        resolve();
      };

      input.addEventListener("change", onChange);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  },

  validateFirstAttrInputs: function(form, variants, attrDisplayOrder) {
    let firstInputs = []
    let firstAttrNumber = 0;
    for (let index = 0; index < attrDisplayOrder.length; index++) {
      const attrNumber = attrDisplayOrder[index];

      const inputs = form.querySelectorAll(`[data-attribute="${attrNumber}"] input`)
      if (inputs.length === 0) continue

      firstInputs = inputs
      firstAttrNumber = attrNumber
      break
    }

    if (firstInputs.length === 0) return

    firstInputs.forEach(input => {
      const attrsToMatch = { [`attr${firstAttrNumber}`]: input }
      const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
      const validVariants = variants.filter(variant => {
        const matchedVariant = VariantsLegacy.matchVariant(variant, attrsToMatch)
        if (matchedVariant && variant.available && variant.stock > 0) {
          return variant
        }
      })

      if (label) {
        label.classList.remove('-available')
        label.classList.remove('-unavailable')
        label.classList.remove('-disabled')

        if (validVariants.length === 0) {
          label.classList.add('-unavailable')
        } else {
          label.classList.add('-available')
        }
      }
    })
  },

  selectFirstInputs: async function(form, attrDisplayOrder, attrMarkFirst) {
    for (let index = 0; index < attrDisplayOrder.length; index++) {
      const inputs = form.querySelectorAll(`[data-attribute="${attrDisplayOrder[index]}"] input`)
      if (inputs.length === 0) continue

      const allowMarking = attrMarkFirst[index]
      if (!allowMarking) continue

      let foundOneAvailable = false

      inputs.forEach(input => { input.checked = false })

      for (const input of inputs) {
        const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
        if (label && label.classList.contains('-available')) {
          input.checked = true
          foundOneAvailable = true
          await MarkFirstVariantLegacy.dispatchChangeEvent(input)
          break;
        }
      }

      if (foundOneAvailable) continue

      inputs[0].checked = true
      await MarkFirstVariantLegacy.dispatchChangeEvent(inputs[0])
    }
  },

  handleFirstCheaper: async function(form, variants, attrDisplayOrder, attrMarkFirst) {
    let variant = variants[0]

    for (const v of variants) {
      if (!v.available || v.stock <= 0) continue

      if (v.sale_price <= variant.sale_price) {
        variant = v
      }
    }

    for (let index = 0; index < attrDisplayOrder.length; index++) {
      const attrNumber = attrDisplayOrder[index]
      const property = variant.properties?.[`property${attrNumber}`]
      const variantValue = property?.value

      if (!variantValue) continue

      const inputs = form.querySelectorAll(`[data-attribute="${attrNumber}"] input`)
      if (inputs.length === 0) continue

      const allowMarking = attrMarkFirst[index]
      if (!allowMarking) continue

      inputs.forEach(input => { input.checked = false })

      for (const input of inputs) {
        if (input.value === variantValue) {
          input.checked = true
          await MarkFirstVariantLegacy.dispatchChangeEvent(input)
          break;
        }
      }
    }
  },

  init: async function(form, attrDisplayOrder, attrMarkFirst, markDefaultCheaper) {
    if (!Array.isArray(attrMarkFirst)) return

    const id = form.getAttribute('data-product-id');
    if (!id) return

    const productData = await getProductData(id);
    if (!productData.success) return null

    const { variants } = productData.data
    if (!variants) return

    if (variants.length === 1) {
      ValidateFormLegacy.validate(form, variants[0])
    }

    this.validateFirstAttrInputs(form, variants, attrDisplayOrder)

    if (markDefaultCheaper) {
      await this.handleFirstCheaper(form, variants, attrDisplayOrder, attrMarkFirst)
    } else {
      await this.selectFirstInputs(form, attrDisplayOrder, attrMarkFirst)
    }

    if (variants.length === 1) {
      ValidateFormLegacy.validate(form, variants[0])
      return variants[0]
    }

    return false
  }
}

export default MarkFirstVariantLegacy;
