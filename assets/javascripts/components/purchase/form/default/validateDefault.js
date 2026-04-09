/**
 * Implementação Default - Validação para produtos com custom_attributes (N atributos)
 */
const ValidateFormDefault = {
  defaultContent: {
    available: '<span>Adicionar ao carrinho</span>',
    unavailable: '<span>Produto indisponível</span>',
    selection: '<span>Escolha 1 opção de cada característica</span>'
  },

  validateAllSelected: function(form) {
    const attrContainers = form.querySelectorAll('[data-attribute-name][data-prod-option]')
    let allPass = true

    attrContainers.forEach(container => {
      const inputs = container.querySelectorAll('input')
      const checked = container.querySelector('input:checked')

      if (inputs.length > 0 && !checked) {
        allPass = false
      }
    })

    return allPass
  },

  setSelection: function(form, variant) {
    const addButton = form.querySelector('[data-action="add-cart"]');
    const productContainer = form.closest('[data-product-box]');
    let formNotify = null;

    if (productContainer) {
      formNotify = productContainer.querySelector('[data-form-notify]');
    }

    if (addButton) {
      const textContent = addButton.getAttribute('data-text-selection') || ValidateFormDefault.defaultContent.selection
      addButton.setAttribute('data-available', false);
      addButton.classList.remove('-available');
      addButton.classList.add('-unavailable');
      addButton.innerHTML = textContent;
    }

    if (formNotify) formNotify.classList.remove('-active');
  },

  setAvailable: function(form, variant) {
    const addButton = form.querySelector('[data-action="add-cart"]');
    const productContainer = form.closest('[data-product-box]');
    const hasPreSale = productContainer ? productContainer.classList.contains('-pre-sale') : false;
    let formNotify = null;

    if (productContainer) {
      formNotify = productContainer.querySelector('[data-form-notify]');
    }

    if (addButton) {
      const textContent = addButton.getAttribute('data-text-available') || ValidateFormDefault.defaultContent.available;
      const textPreSale = addButton.getAttribute('data-text-pre-sale') || ValidateFormDefault.defaultContent.available;
      addButton.setAttribute('data-available', true);
      addButton.classList.add('-available');
      addButton.classList.remove('-unavailable');
      if(productContainer && hasPreSale) {
        addButton.innerHTML = textPreSale;
      } else {
        addButton.innerHTML = textContent;
      }
    }

    if (formNotify) {
      formNotify.classList.remove('-active');
    }
  },

  setUnavailable: function(form, variant) {
    const addButton = form.querySelector('[data-action="add-cart"]');
    const productContainer = form.closest('[data-product-box]');
    let formNotify = null;

    if (productContainer) {
      formNotify = productContainer.querySelector('[data-form-notify]');
    }

    if (addButton) {
      const textContent = addButton.getAttribute('data-text-unavailable') || ValidateFormDefault.defaultContent.unavailable;
      addButton.setAttribute('data-available', false);
      addButton.classList.remove('-available');
      addButton.classList.add('-unavailable');
      addButton.innerHTML = textContent;
    }

    if (formNotify) {
      if (variant && variant.sku) {
        formNotify.classList.add('-active');
        formNotify.querySelector('[name="sku"]').value = variant.sku;
      } else {
        formNotify.classList.remove('-active');
      }
    }
  },

  validate: function(form, variant) {
    if (!form) return

    const attrsValidated = ValidateFormDefault.validateAllSelected(form)

    if (!attrsValidated) {
      return ValidateFormDefault.setSelection(form, variant)
    }

    if (!variant) {
      console.error('ValidateForm: não existe variante para a seleção de atributos feita (combinação impossível).')
      const fakeVariant = {
        available: false,
        stock: 0,
        sku: null
      }
      return ValidateFormDefault.setUnavailable(form, fakeVariant)
    }

    if (variant.available && variant.stock > 0) {
      ValidateFormDefault.setAvailable(form, variant)
    } else {
      ValidateFormDefault.setUnavailable(form, variant)
    }
  }
}

export default ValidateFormDefault;
