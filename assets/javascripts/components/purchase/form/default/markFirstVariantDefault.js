import { getProductData } from "../../../utilities";
import ValidateFormDefault from "./validateDefault";
import VariantsDefault from "./variantsDefault";

/**
 * Implementação Default - Seleção inicial para produtos com custom_attributes (N atributos)
 */
const MarkFirstVariantDefault = {
  dispatchChangeEvent: function (input) {
    return new Promise(resolve => {
      const onChange = () => {
        input.removeEventListener("change", onChange);
        resolve();
      };

      input.addEventListener("change", onChange);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  },

  _isInputAvailable: function (input, attrName, variants, selectedAttrs = {}) {
    const attrsToMatch = { ...selectedAttrs, [attrName]: input }

    const availableVariants = variants.filter(variant => {
      const matchedVariant = VariantsDefault.matchVariant(variant, attrsToMatch)
      return matchedVariant && variant.available && variant.stock > 0
    })

    return availableVariants.length > 0
  },

  validateFirstAttrInputs: function (form, variants, attrDisplayOrder) {
    const attrContainers = Array.from(form.querySelectorAll('[data-attribute-name][data-prod-option]'))
    const dynamicDisplayOrder = MarkFirstVariantDefault._getDynamicDisplayOrder(form, attrDisplayOrder)

    let firstInputs = []
    let firstAttrName = null;

    for (let index = 0; index < dynamicDisplayOrder.length; index++) {
      const attrOrder = dynamicDisplayOrder[index];

      const container = attrContainers.find(c => {
        const containerAttrIndex = c.getAttribute('data-attribute')
        return containerAttrIndex == attrOrder
      })

      if (!container) continue

      const inputs = [...container.querySelectorAll('input')]
      if (inputs.length === 0) continue

      firstInputs = inputs
      firstAttrName = container.getAttribute('data-attribute-name')
      break
    }

    if (firstInputs.length === 0) return

    firstInputs.forEach(input => {
      const attrsToMatch = { [firstAttrName]: input }
      const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
      const validVariants = variants.filter(variant => {
        const matchedVariant = VariantsDefault.matchVariant(variant, attrsToMatch)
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

  _getDynamicDisplayOrder: function (form, attrDisplayOrder) {
    const attrContainers = Array.from(form.querySelectorAll('[data-attribute-name][data-prod-option]'))

    const foundIndices = attrContainers
      .map(c => {
        const attrIndex = c.getAttribute('data-attribute')
        return attrIndex ? parseInt(attrIndex) : null
      })
      .filter(index => index !== null && !isNaN(index))
      .sort((a, b) => a - b)

    if (foundIndices.length === 0) {
      return attrDisplayOrder
    }

    const dynamicOrder = []

    attrDisplayOrder.forEach(order => {
      if (foundIndices.includes(order) && !dynamicOrder.includes(order)) {
        dynamicOrder.push(order)
      }
    })

    foundIndices.forEach(index => {
      if (!dynamicOrder.includes(index)) {
        dynamicOrder.push(index)
      }
    })

    return dynamicOrder
  },

  _getDynamicMarkFirst: function (form, attrMarkFirst, dynamicDisplayOrder) {
    const dynamicMarkFirst = [...attrMarkFirst]

    while (dynamicMarkFirst.length < dynamicDisplayOrder.length) {
      dynamicMarkFirst.push(true)
    }

    return dynamicMarkFirst.slice(0, dynamicDisplayOrder.length)
  },

  selectFirstInputs: async function (form, attrDisplayOrder, attrMarkFirst, variants) {
    const attrContainers = Array.from(form.querySelectorAll('[data-attribute-name][data-prod-option]'))
    const dynamicDisplayOrder = MarkFirstVariantDefault._getDynamicDisplayOrder(form, attrDisplayOrder)
    const dynamicMarkFirst = MarkFirstVariantDefault._getDynamicMarkFirst(form, attrMarkFirst, dynamicDisplayOrder)

    const selectedAttrs = {}

    for (let index = 0; index < dynamicDisplayOrder.length; index++) {
      const attrOrder = dynamicDisplayOrder[index]

      const container = attrContainers.find(c => {
        return c.getAttribute('data-attribute') == attrOrder
      })

      if (!container) continue

      const inputs = [...container.querySelectorAll('input')]
      if (inputs.length === 0) continue

      const allowMarking = dynamicMarkFirst[index]

      if (!allowMarking) continue

      const attrName = container.getAttribute('data-attribute-name')

      let foundOneAvailable = false

      inputs.forEach(input => { input.checked = false })

      for (const input of inputs) {
        const isAvailable = MarkFirstVariantDefault._isInputAvailable(input, attrName, variants, selectedAttrs)

        if (isAvailable) {
          input.checked = true
          selectedAttrs[attrName] = input
          foundOneAvailable = true
          await MarkFirstVariantDefault.dispatchChangeEvent(input)
          break;
        }
      }

      if (!foundOneAvailable) {
        inputs[0].checked = true
        selectedAttrs[attrName] = inputs[0]
        await MarkFirstVariantDefault.dispatchChangeEvent(inputs[0])
      }
    }
  },

  handleFirstCheaper: async function (form, variants, attrDisplayOrder, attrMarkFirst) {
    let variant = variants[0]

    for (const v of variants) {
      if (!v.available || v.stock <= 0) continue

      if (v.sale_price <= variant.sale_price) {
        variant = v
      }
    }

    const attrContainers = Array.from(form.querySelectorAll('[data-attribute-name][data-prod-option]'))
    const dynamicDisplayOrder = MarkFirstVariantDefault._getDynamicDisplayOrder(form, attrDisplayOrder)
    const dynamicMarkFirst = MarkFirstVariantDefault._getDynamicMarkFirst(form, attrMarkFirst, dynamicDisplayOrder)

    for (let index = 0; index < dynamicDisplayOrder.length; index++) {
      const attrOrder = dynamicDisplayOrder[index]

      const container = attrContainers.find(c => {
        return c.getAttribute('data-attribute') == attrOrder
      })

      if (!container) continue

      const attrName = container.getAttribute('data-attribute-name')
      const variantValue = variant.custom_attributes?.[attrName]

      if (!variantValue) continue

      const inputs = [...container.querySelectorAll('input')]
      if (inputs.length === 0) continue

      const allowMarking = dynamicMarkFirst[index]
      if (!allowMarking) continue

      inputs.forEach(input => { input.checked = false })

      for (const input of inputs) {
        if (input.value === variantValue) {
          input.checked = true
          await MarkFirstVariantDefault.dispatchChangeEvent(input)
          break;
        }
      }
    }
  },

  init: async function (form, attrDisplayOrder, attrMarkFirst, markDefaultCheaper) {
    if (!Array.isArray(attrMarkFirst)) return

    const id = form.getAttribute('data-product-id');
    if (!id) return

    const productData = await getProductData(id);
    if (!productData.success) return null

    const { variants } = productData.data
    if (!variants) return

    if (variants.length === 1) {
      ValidateFormDefault.validate(form, variants[0])
    }

    this.validateFirstAttrInputs(form, variants, attrDisplayOrder)

    if (markDefaultCheaper) {
      await this.handleFirstCheaper(form, variants, attrDisplayOrder, attrMarkFirst)
    } else {
      await this.selectFirstInputs(form, attrDisplayOrder, attrMarkFirst, variants)
    }

    if (variants.length === 1) {
      ValidateFormDefault.validate(form, variants[0])
      return variants[0]
    }

    return false
  }
}

export default MarkFirstVariantDefault;
