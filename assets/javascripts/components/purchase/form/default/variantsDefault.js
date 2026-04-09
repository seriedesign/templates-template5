import { getProductData } from "../../../utilities";

/**
 * Implementação Default - Trabalha com custom_attributes (N atributos)
 */
const VariantsDefault = {
  matchVariant: function (variant, attrsToMatch) {
    if (!variant || !attrsToMatch) return null

    const variantAttrs = variant.custom_attributes || {}
    let allMatch = true;

    for (const [attrKey, inputElement] of Object.entries(attrsToMatch)) {
      if (!inputElement) continue;

      let attrName = null

      if (typeof attrKey === 'string' && attrKey !== 'attr1' && attrKey !== 'attr2' && attrKey !== 'attr3') {
        attrName = attrKey
      } else {
        const attrContainer = inputElement.closest('[data-attribute]');
        if (attrContainer) {
          attrName = attrContainer.getAttribute('data-attribute-name');
        }
      }

      if (!attrName) continue

      const selectedValue = inputElement.value
      const variantValue = variantAttrs[attrName]

      if (!variantValue) {
        allMatch = false
        break
      }

      if (variantValue !== selectedValue) {
        allMatch = false
        break
      }
    }

    return allMatch ? variant : false;
  },

  findSelectedVariant: async function (form) {
    const id = form.getAttribute('data-product-id');
    if (!id) return null

    const productData = await getProductData(id);
    if (!productData.success) return null;

    const { variants } = productData.data;
    if (!variants) return null;

    const selectedAttrs = {};
    const attrContainers = form.querySelectorAll('[data-attribute][data-prod-option]');

    attrContainers.forEach(container => {
      const attrName = container.getAttribute('data-attribute-name');
      const checkedInput = container.querySelector('input:checked');

      if (attrName && checkedInput) {
        selectedAttrs[attrName] = checkedInput;
      }
    })

    for (let index = 0; index < variants.length; index++) {
      const variant = variants[index];
      const matchedVariant = VariantsDefault.matchVariant(variant, selectedAttrs)

      if (matchedVariant) return variant;
    }

    return null;
  },

  _getDynamicDisplayOrder: function(form, baseOrder) {
    const attrContainers = form.querySelectorAll('[data-attribute-name][data-prod-option]');
    const dynamicOrder = [...baseOrder];

    attrContainers.forEach(container => {
      const attrIndex = container.getAttribute('data-attribute');
      if (attrIndex) {
        const orderNum = parseInt(attrIndex);
        if (!dynamicOrder.includes(orderNum)) {
          dynamicOrder.push(orderNum);
        }
      }
    });

    dynamicOrder.sort((a, b) => a - b);
    return dynamicOrder;
  },

  handleLabelDisplay: async function (form, displayOrder, changedInput = false) {
    if (!displayOrder) {
      console.error('attrDisplayOrder foi removido. Adicionar novamente no arquivo form.js.\nImpossível prosseguir, labels não serão remarcadas');
      return
    }

    const id = form.getAttribute('data-product-id');

    if (!id) return;

    const productData = await getProductData(id);
    if (!productData.success) return;

    const { variants } = productData.data;
    if (!variants) return;

    const dynamicDisplayOrder = VariantsDefault._getDynamicDisplayOrder(form, displayOrder);

    const allInputs = {};
    const selectedInputs = {}
    const attrContainers = form.querySelectorAll('[data-attribute-name][data-prod-option]');

    attrContainers.forEach(container => {
      const attrName = container.getAttribute('data-attribute-name');

      if (attrName) {
        allInputs[attrName] = [...container.querySelectorAll('input')];
        selectedInputs[attrName] = container.querySelector('input:checked');
      }
    })

    for (const [index, currentOrder] of dynamicDisplayOrder.entries()) {
      for (let i = index + 1; i < dynamicDisplayOrder.length; i++) {
        const checkingOrder = dynamicDisplayOrder[i];

        const checkingAttrName = Array.from(attrContainers).find(container => {
          return container.getAttribute('data-attribute') == checkingOrder
        })?.getAttribute('data-attribute-name')

        if (checkingAttrName && allInputs[checkingAttrName]) {
          VariantsDefault.markLabels(
            currentOrder,
            allInputs[checkingAttrName],
            checkingOrder,
            variants,
            selectedInputs,
            form,
            dynamicDisplayOrder
          );
        }
      }
    }

    VariantsDefault.handleDisabledLabels(selectedInputs, form, dynamicDisplayOrder, changedInput)
  },

  markLabels: function (currentOrder, inputs, checkingOrder, variants, selectedInputs, form, displayOrder) {
    if (inputs == null || inputs.length == 0) return

    inputs.forEach(input => {
      let attrsToMatch = {}

      const thisOrderIndex = displayOrder.findIndex(order => order == currentOrder);

      const attrContainers = form.querySelectorAll('[data-attribute-name][data-prod-option]')
      displayOrder.forEach((order, index) => {
        if (index <= thisOrderIndex) {
          const attrName = Array.from(attrContainers).find(container => {
            return container.getAttribute('data-attribute') == order
          })?.getAttribute('data-attribute-name')

          if (attrName && selectedInputs[attrName]) {
            attrsToMatch[attrName] = selectedInputs[attrName]
          }
        }
      })

      const checkingAttrName = Array.from(attrContainers).find(container => {
        return container.getAttribute('data-attribute') == checkingOrder
      })?.getAttribute('data-attribute-name')

      if (checkingAttrName) {
        attrsToMatch[checkingAttrName] = input
      }

      const validVariants = variants.filter(variant => {
        const matchedVariant = VariantsDefault.matchVariant(variant, attrsToMatch)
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
        if (!variant.available || variant.stock == 0) continue

        const attrContainer = input.closest('[data-attribute]')
        const attrName = attrContainer?.getAttribute('data-attribute-name')
        const variantValue = variant.custom_attributes?.[attrName]

        if (variantValue == input.value) {
          available = true
          break
        }
      }

      return available ? label.classList.add('-available') : label.classList.add('-unavailable');
    })
  },

  handleDisabledLabels: function (selectedInputs, form, displayOrder, changedInput) {
    if (!selectedInputs) return

    for (const inputKey in selectedInputs) {
      const inputEl = selectedInputs[inputKey]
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

        const attrContainer = label.closest('[data-attribute]')
        const attrName = attrContainer?.getAttribute('data-attribute-name')
        if (attrName) {
          const allInputs = form.querySelectorAll(`[data-attribute-name="${attrName}"][data-prod-option] input`)
          return allInputs.forEach(input => { input.checked = false })
        }
      }

      let automaticChange = false
      if (changedInput) {
        const changedAttrContainer = changedInput.closest('[data-attribute]')
        const attrName = changedAttrContainer?.getAttribute('data-attribute-name')

        if (attrName) {
          const attrContainers = form.querySelectorAll('[data-attribute-name][data-prod-option]')
          let attrIndexInOrder = -1
          attrContainers.forEach((container) => {
            if (container.getAttribute('data-attribute-name') === attrName) {
              attrIndexInOrder = parseInt(container.getAttribute('data-attribute'))
            }
          })

          const changedAttributeNumber = attrIndexInOrder >= 0 ? attrIndexInOrder : null

          if (changedAttributeNumber !== null) {
            const isHighestPriorityAttribute = displayOrder.indexOf(changedAttributeNumber) === 0
            const changedInputLabel = form.querySelector(`[data-attribute-value="${changedInput.value}"]`)
            const changedInputIsAvailable = changedInputLabel && changedInputLabel.classList.contains('-available')

            automaticChange = isHighestPriorityAttribute && changedInputIsAvailable
          }
        }
      }

      if (unavailable && automaticChange && firstAvailable) {
        return firstAvailable.click()
      }
    }
  }
}

export default VariantsDefault;
