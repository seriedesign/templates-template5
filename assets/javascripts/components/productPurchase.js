// "productVariants" é inicializado em layout.liquid, e todos os arquivos liquid que montam
// um addFromTag populam este objeto com as variantes dos produtos em tela

// ESTA É UMA TENTATIVA DE REMOVER O VARIANTS ANTIGO POR UMA ESTRUTURA MAIS SIMPLES, E QUE FUNCIONE EM QUALQUER PÁGINA

import GroupShop from './groupShop';
import Store from './store';
import { getElementIndex } from './utilities';

const ProductPurchase = {
  productVariants,
  products: document.querySelectorAll('[data-product-purchase]'),

  // Verifica as combinações possíveis entre os atributos, com base no atributo que foi clicado
  checkCombinations: function (currentProduct, selectedAttribute) {
    const productId = currentProduct.getAttribute('data-product-id');
    const selectedAttr = Number(
      selectedAttribute.getAttribute('data-attribute-index')
    );
    const selectedAttrValue = selectedAttribute.getAttribute(
      'data-attribute-value'
    );

    const variants = ProductPurchase.productVariants[`${productId}`];

    // Busca todos os atributos do produto
    const attributes = {
      attr1: currentProduct.querySelectorAll('[data-attribute-index="1"]'),
      attr2: currentProduct.querySelectorAll('[data-attribute-index="2"]'),
      attr3: currentProduct.querySelectorAll('[data-attribute-index="3"]'),
    };

    // Busca as variantes que possuem o atributo que foi selecionado
    const validVariants = variants.filter((variant) => {
      const property = `property${selectedAttr}`;

      if (variant.properties[property].value == selectedAttrValue) {
        return variant;
      }
    });

    // Atualiza as classes dos atributos disponíveis/indisponíveis
    switch (selectedAttr) {
      case 1:
        // console.log('case 1');
        // ProductPurchase.markAttributes([...attributes.attr1], 1, validVariants);
        ProductPurchase.markAttributes([...attributes.attr2], 2, validVariants);
        ProductPurchase.markAttributes([...attributes.attr3], 3, validVariants);
        break;

      case 2:
        // console.log('case 2');
        // ProductPurchase.markAttributes([...attributes.attr1], 1, validVariants)
        // ProductPurchase.markAttributes([...attributes.attr2], 2, validVariants)
        ProductPurchase.markAttributes([...attributes.attr3], 3, validVariants);
        break;

      case 3:
        // console.log('case 3');
        // ProductPurchase.markAttributes([...attributes.attr1], 1, validVariants)
        // ProductPurchase.markAttributes([...attributes.attr2], 2, validVariants)
        // ProductPurchase.markAttributes([...attributes.attr3], 3, validVariants)
        break;
    }
  },

  // Marca os atributos como disponiveis/indisponiveis com base nas combinações do checkCombinations
  markAttributes: function (attributes, index, variants) {
    // Marca os atributos como disponíveis/indisponíveis, com base na array de variants
    if (attributes != null && attributes.length > 0) {
      attributes.forEach((attr) => {
        const value = attr.getAttribute('data-attribute-value');
        const property = `property${index}`;
        let available = false;

        variants.forEach((variant) => {
          if (variant.properties[property].value == value) {
            variant.available == false
              ? (available = false)
              : (available = true);
          }
        });

        if (available) {
          attr.classList.add('-available');
          attr.classList.remove('-unavailable');
        } else {
          attr.classList.remove('-available');
          attr.classList.add('-unavailable');
        }
      });
    }
  },

  // Procura por SKU válido dentre os atributos escolhidos
  checkSelection: function (currentProduct) {
    const productId = currentProduct.getAttribute('data-product-id');
    const variants = ProductPurchase.productVariants[`${productId}`];

    const selectedAttrs = {
      attr1: currentProduct.querySelector('[data-attribute="1"] input:checked'),
      attr2: currentProduct.querySelector('[data-attribute="2"] input:checked'),
      attr3: currentProduct.querySelector('[data-attribute="3"] input:checked'),
    };

    let available = false;

    for (let index = 0; index < variants.length; index++) {
      const variant = variants[index];
      let attr1 = false;
      let attr2 = false;
      let attr3 = false;
      let prop1Value = null;
      let prop2Value = null;
      let prop3Value = null;

      // Verifica se algum dos atributos é inexistente no cadastro
      if (variant.properties.property1 == null) attr1 = true;
      if (variant.properties.property2 == null) attr2 = true;
      if (variant.properties.property3 == null) attr3 = true;

      //Salva o valor de cada um dos atributos/propriedes da própria variante em questão
      if (variant.properties.property1)
        prop1Value = variant.properties.property1.value;
      if (variant.properties.property2)
        prop2Value = variant.properties.property2.value;
      if (variant.properties.property3)
        prop3Value = variant.properties.property3.value;

      // Verifica se a variante possui os atributos selecionados
      if (!attr1 && prop1Value != null) {
        if (prop1Value == selectedAttrs.attr1.value) attr1 = true;
      }

      if (!attr2 && prop2Value != null) {
        if (prop2Value == selectedAttrs.attr2.value) attr2 = true;
      }

      if (!attr3 && prop3Value != null) {
        if (prop3Value == selectedAttrs.attr3.value) attr3 = true;
      }

      // Se achou variante compatível com os atributos selecionados, atualiza
      if (attr1 && attr2 && attr3) {
        available = true;
        currentProduct.querySelector('[name="sku"]').value = variant.sku;
        ProductPurchase.slideToImage(variant.sku, currentProduct);

        if (variant.available) {
          ProductPurchase.setAvailable(currentProduct);
        } else {
          ProductPurchase.setUnavailable(currentProduct);
        }

        ProductPurchase.updatePrice(currentProduct, variant);
        break;
      }
    }

    // Quando não encontra variante
    if (!available) ProductPurchase.setUnavailable(currentProduct);
  },

  // Define produto como disponível pra compra
  setAvailable: function (currentProduct) {
    const addButton = currentProduct.querySelector('[data-action="add-cart"]');

    if (addButton) {
      // addButton.setAttribute('data-available', true);
      addButton.classList.add('-available');
      addButton.classList.remove('-unavailable');
      addButton.innerHTML = addButton.getAttribute('data-text-available');
    }
  },

  // Define produto como indisponível pra compra
  setUnavailable: function (currentProduct) {
    const addButton = currentProduct.querySelector('[data-action="add-cart"]');

    if (addButton) {
      // addButton.setAttribute('data-available', false);
      addButton.classList.remove('-available');
      addButton.classList.add('-unavailable');
      addButton.innerHTML = addButton.getAttribute('data-text-unavailable');
    }
  },

  // Atualiza o componente de preço do produto
  updatePrice: function (currentProduct, variant) {
    const productMainContainer = currentProduct.closest('[data-product-box]');
    if (productMainContainer == null) return;

    const priceEl = productMainContainer.querySelector('[data-init-price]');
    if (priceEl == null) return;

    priceEl.setAttribute('data-sku', variant.sku);
    priceEl.setAttribute('data-price', variant.price);
    priceEl.dispatchEvent(new Event('change'));

    // atualiza preço final do compre junto se existir
    GroupShop.updateFinalPrice();
  },

  // Se tiver um carrossel de imagens, faz o slide pra imagem da variante
  slideToImage: function (sku, currentProduct) {
    console.log(sku);
    let sliders = [];
    if (window.sliderProduct) sliders = window.sliderProduct;

    if (sliders.length > 0) {
      // Lida com imagens da galeria principal
      const imagesMainSlider = currentProduct
        .closest('[data-product-box]')
        .querySelectorAll('.item-image');

      // add and remove hidden class
      imagesMainSlider.forEach((image) => {
        if (!image.classList.contains('image-without-sku')) {
          const imageSkus = image.getAttribute('data-skus-image');

          // Mostra as imagens que contém o sku
          if (imageSkus.includes(sku)) {
            image.classList.remove('-inactive');
            image.classList.add('-active');
          } else {
            image.classList.remove('-active');
            image.classList.add('-inactive');
          }
        }
      });

      // Lida com imagens da galeria de thumbs
      const imagesThumbSlider = currentProduct
        .closest('[data-product-box]')
        .querySelectorAll('.image-thumb');

      // add and remove hidden class
      imagesThumbSlider.forEach((image) => {
        if (!image.classList.contains('image-without-sku')) {
          const imageSkus = image.getAttribute('data-skus-image');

          // Mostra as imagens que contém o sku
          if (imageSkus.includes(sku)) {
            image.classList.remove('-inactive');
            image.classList.add('-active');
          } else {
            image.classList.remove('-active');
            image.classList.add('-inactive');
          }
        }
      });

      // atualiza sliders
      sliders[0].update();
      sliders[1].update();

      // troca pro primeiro slide visivel
      sliders[0].slideTo(0);
    }
  },

  // Marca a primeira variante disponível, com base na ordem de exibição dos atributos
  markFirstVariant: function (currentProduct) {
    const productId = currentProduct.getAttribute('data-product-id');

    if (ProductPurchase.productVariants[`${productId}`]) {
      const allAttr1 = [
        ...currentProduct.querySelectorAll(
          '[data-attribute="1"] [data-attribute-value]'
        ),
      ];
      const allAttr2 = [
        ...currentProduct.querySelectorAll(
          '[data-attribute="2"] [data-attribute-value]'
        ),
      ];
      const allAttr3 = [
        ...currentProduct.querySelectorAll(
          '[data-attribute="3"] [data-attribute-value]'
        ),
      ];

      // Prepara para caso o atributo 1 não esteja em uso, scout por outros
      let attrToCheck = { index: false, options: [] };
      if (allAttr3.length > 0)
        attrToCheck = { index: 'property3', options: allAttr3 };
      if (allAttr2.length > 0)
        attrToCheck = { index: 'property2', options: allAttr2 };
      if (allAttr1.length > 0)
        attrToCheck = { index: 'property1', options: allAttr1 };

      // Baseado na ordem dos atributos, busca por variantes válidas
      if (attrToCheck.options.length > 0) {
        for (let index = 0; index < attrToCheck.options.length; index++) {
          const attribute = attrToCheck.options[index];
          const value = attribute.getAttribute('data-attribute-value');
          const availableVariants = ProductPurchase.productVariants[
            `${productId}`
          ].filter((variant) => {
            if (
              variant.properties[attrToCheck.index].value == value &&
              variant.available
            )
              return variant;
          });

          if (availableVariants.length > 0) {
            const firstVariant = availableVariants[0];

            if (firstVariant.properties.property1 != null) {
              const value = firstVariant.properties.property1.value;
              currentProduct.querySelector(
                `input[value="${value}"]`
              ).checked = true;
              currentProduct
                .querySelector(`input[value="${value}"] + .label`)
                .click();
            }

            if (firstVariant.properties.property2 != null) {
              const value = firstVariant.properties.property2.value;
              currentProduct.querySelector(
                `input[value="${value}"]`
              ).checked = true;
              currentProduct
                .querySelector(`input[value="${value}"] + .label`)
                .click();
            }

            if (firstVariant.properties.property3 != null) {
              const value = firstVariant.properties.property3.value;
              currentProduct.querySelector(
                `input[value="${value}"]`
              ).checked = true;
              currentProduct
                .querySelector(`input[value="${value}"] + .label`)
                .click();
            }

            ProductPurchase.checkSelection(currentProduct);

            break;
          }
        }
      }
    }
  },

  setQuantitySelector: function (currentProduct) {
    const buttonPlus = currentProduct.querySelector('[data-qtd-plus]');
    const buttonMinus = currentProduct.querySelector('[data-qtd-minus]');
    const input = currentProduct.querySelector(`[name="quantity"]`);

    if (buttonPlus != null && buttonMinus != null) {
      buttonPlus.addEventListener('click', () => {
        const current = Number(input.value);
        input.value = current + 1;
        input.setAttribute('value', current + 1);
      });

      buttonMinus.addEventListener('click', () => {
        const current = Number(input.value);
        if (current > 1) {
          input.value = current - 1;
          input.setAttribute('value', current - 1);
        }
      });
    }
  },

  submitForm: function (currentProduct) {
    currentProduct.addEventListener('submit', (event) => {
      event.preventDefault();

      const groupShop = currentProduct
        .closest('[data-product-box]')
        .getAttribute('data-prod-group-shop');

      if (groupShop == null) {
        // Adição normal de produto - Compre Junto é controlado em outro componente
        var $form = $(currentProduct);
        var $parent = $form.closest('[data-product-box]');

        var respValidated = Store.validateFormProduct($form);
        var $boxResponse = $parent.find('.msg-response');

        if (respValidated.validated) {
          Store.addItem($form, $parent);
        } else {
          //console.info('não foi');
          Store.setRespValidateProduct(respValidated, $form, $boxResponse);
        }
      }
    });
  },

  init: function (update) {
    const triggerUpdate = update || false;
    if (triggerUpdate) {
      this.products = document.querySelectorAll('[data-product-purchase]');
      this.productVariants = productVariants;
    }

    const {
      products,
      checkCombinations,
      checkSelection,
      markFirstVariant,
      submitForm,
      setQuantitySelector,
    } = this;

    if (products.length > 0)
      products.forEach((product) => {
        if (product.getAttribute('data-processed') == 'false') {
          const attrOptions = product.querySelectorAll(
            '[data-attribute-value]'
          );
          const attrInputs = product.querySelectorAll('input');

          // Remarca demais atributos ao clicar em uma opção
          attrOptions.forEach((attr) => {
            attr.addEventListener('click', () => {
              checkCombinations(product, attr);
            });
          });

          // Verifica variante para combinação de atributos selecionados
          attrInputs.forEach((input) => {
            input.addEventListener('change', () => {
              checkSelection(product);
            });
          });

          setQuantitySelector(product);
          markFirstVariant(product);
          submitForm(product);
          product.setAttribute('data-processed', true);
        }
      });
  },
};

export default ProductPurchase;
