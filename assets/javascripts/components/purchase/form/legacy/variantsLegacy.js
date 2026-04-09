import { getProductData } from "../../../utilities";

/**
 * Implementação LEGACY - Trabalha com properties.property1/2/3
 */
const VariantsLegacy = {
  matchVariant: function (variant, attrsToMatch) {
    if (!variant || !attrsToMatch) return null

    const property1 = variant.properties?.property1 || false
    const property2 = variant.properties?.property2 || false
    const property3 = variant.properties?.property3 || false

    let attr1match = !attrsToMatch.attr1 ? true : false;
    let attr2match = !attrsToMatch.attr2 ? true : false;
    let attr3match = !attrsToMatch.attr3 ? true : false;

    if (property1 == null || property1?.value == null || property1?.value == '') attr1match = true
    if (property2 == null || property2?.value == null || property2?.value == '') attr2match = true
    if (property3 == null || property3?.value == null || property3?.value == '') attr3match = true

    if (!attr1match && property1.value == attrsToMatch.attr1?.value) attr1match = true
    if (!attr2match && property2.value == attrsToMatch.attr2?.value) attr2match = true
    if (!attr3match && property3.value == attrsToMatch.attr3?.value) attr3match = true

    return attr1match && attr2match && attr3match ? variant : false
  },

  findSelectedVariant: async function (form) {
    const id = form.getAttribute('data-product-id');
    if (!id) return null

    const productData = await getProductData(id);
    if (!productData.success) return null

    const { variants } = productData.data
    if (!variants) return null

    const selectedAttrs = {
      attr1: form.querySelector('[data-attribute="1"] input:checked'),
      attr2: form.querySelector('[data-attribute="2"] input:checked'),
      attr3: form.querySelector('[data-attribute="3"] input:checked'),
    };

    for (let index = 0; index < variants.length; index++) {
      const variant = variants[index];
      const matchedVariant = VariantsLegacy.matchVariant(variant, selectedAttrs)
      if (matchedVariant) return variant
    }

    return null;
  },

  handleLabelDisplay: async function (form, displayOrder, changedInput = false) {
    if (!displayOrder) {
      console.error('attrDisplayOrder foi removido. Adicionar novamente no arquivo form.js.\nImpossível prosseguir, labels não serão remarcadas.')
      return
    }

    const id = form.getAttribute('data-product-id');
    if (!id) return

    const productData = await getProductData(id);
    if (!productData.success) return

    const { variants } = productData.data
    if (!variants) return

    const allInputs = {
      attr1: [...form.querySelectorAll('[data-attribute="1"] input')],
      attr2: [...form.querySelectorAll('[data-attribute="2"] input')],
      attr3: [...form.querySelectorAll('[data-attribute="3"] input')],
    };

    const selectedInputs = {
      attr1: form.querySelector('[data-attribute="1"] input:checked'),
      attr2: form.querySelector('[data-attribute="2"] input:checked'),
      attr3: form.querySelector('[data-attribute="3"] input:checked'),
    };

    for (const [index, order] of displayOrder.entries()) {
      for (let i = index + 1; i < displayOrder.length; i++) {
        const attrsToCheck = displayOrder[i]
        VariantsLegacy.markLabels(order, allInputs[`attr${attrsToCheck}`], attrsToCheck, variants, selectedInputs, form, displayOrder);
      }
    }

    VariantsLegacy.handleDisabledLabels(selectedInputs, form, displayOrder, changedInput)
  },

  markLabels: function (currentNumber, inputs, checkingNumber, variants, selectedInputs, form, displayOrder) {
    if (inputs == null || inputs.length == 0) return

    inputs.forEach(input => {
      let attrsToMatch = {}

      const thisOrderIndex = displayOrder.findIndex(order => order == currentNumber);

      displayOrder.forEach((order, index) => {
        if (index <= thisOrderIndex) {
          attrsToMatch[`attr${order}`] = selectedInputs[`attr${order}`]
        }
      })

      attrsToMatch[`attr${checkingNumber}`] = input

      const validVariants = variants.filter(variant => {
        const matchedVariant = VariantsLegacy.matchVariant(variant, attrsToMatch)
        if (matchedVariant) return variant
      })

      const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
      if (!label) return

      label.classList.remove('-available');
      label.classList.remove('-unavailable');
      label.classList.remove('-disabled');

      if (validVariants.length === 0) {
        label.classList.add('-disabled')
        return
      }

      let available = false
      for (const variant of validVariants) {
        const property = variant.properties?.[`property${checkingNumber}`]
        if (!variant.available || variant.stock == 0 || !property) continue

        if (property.value == input.value) {
          available = true
          break
        }
      }

      return available ? label.classList.add('-available') : label.classList.add('-unavailable');
    })
  },

  handleDisabledLabels: function (selectedInputs, form, displayOrder, changedInput) {
    if (!selectedInputs) return

    for (const input in selectedInputs) {
      const inputEl = selectedInputs[input]
      if (!inputEl) continue

      const label = form.querySelector(`[data-attribute-value="${inputEl.value}"]`)
      if (!label) continue

      const disabled = label.classList.contains('-disabled')
      const unavailable = label.classList.contains('-unavailable')

      const attrIndex = label.getAttribute('data-attribute-index')

      const firstAvailable = form.querySelector(`[data-attribute-index="${attrIndex}"].-available`)

      if (disabled) {
        if (firstAvailable) {
          return firstAvailable.click()
        }

        const firstUnavailable = form.querySelector(`[data-attribute-index="${attrIndex}"].-unavailable`)
        if (firstUnavailable) {
          return firstUnavailable.click()
        }

        const allInputs = form.querySelectorAll(`[data-attribute="${attrIndex}"] input`)
        return allInputs.forEach(input => { input.checked = false })
      }

      let automaticChange = false
      if (changedInput) {
        const changedAttributeNumber = parseInt(changedInput.closest('[data-attribute]').getAttribute('data-attribute'))

        const isHighestPriorityAttribute = displayOrder.indexOf(changedAttributeNumber) === 0

        const changedInputLabel = form.querySelector(`[data-attribute-value="${changedInput.value}"]`)
        const changedInputIsAvailable = changedInputLabel && changedInputLabel.classList.contains('-available')

        automaticChange = isHighestPriorityAttribute && changedInputIsAvailable
      }

      if (unavailable && automaticChange && firstAvailable) {
        return firstAvailable.click()
      }
    }
  }
}

export default VariantsLegacy;
