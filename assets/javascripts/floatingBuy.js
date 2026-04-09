import globals from "./common/globals";


const FloatingBuy = {
  syncAttributes: globals.syncFloatingBuyAttributes || false,
  watchAttributes: function(form, variant){
    // Chamado na changeSkuEvent() no form.js
    // É disparado sempre que o SKU de algum produto muda

    if (!FloatingBuy.syncAttributes) return

    const floatingBuy = document.querySelector('[data-floating-buy]');
    const mainProduct = document.querySelector('[data-section-product]');

    if (!floatingBuy || !form || !variant || !mainProduct) return

    // Pega o o pai do elemento que teve o SKU alterado
    const element = form.closest('[data-section-product]') || form.closest('[data-floating-buy]')

    if (!element) return

    // Define o elemento alvo
    // Elemento alvo será o bloco de atributos da faixa flutuante
    let targetEl = floatingBuy

    // Troca o elemento alvo caso o SKU tenha sido mudado no bloco flutuante
    // Elemento alvo será o bloco de atributos principal
    if (!element.classList.contains('product-section')){
      targetEl = mainProduct
    }

    FloatingBuy.setAttributesSelected(targetEl, variant)

  },
  setAttributesSelected: function(target, variant){
    // Função para sincronizar os atributos
    // Possui "mão dupla", atualiza tanto bloco principal de atributos, quanto o da faixa fixa
    // O bloco que será atualizado é definido pela variável: target

    const property1 = variant.properties?.property1 || false
    const property2 = variant.properties?.property2 || false
    const property3 = variant.properties?.property3 || false

    if (property1 && property1.value){
      const property1Label = target.querySelector(`input[value="${property1.value}"]`)

      if (!property1Label) return
      property1Label.click()
    }

    if (property2 && property2.value){
      const property2Label = target.querySelector(`input[value="${property2.value}"]`)

      if (!property2Label) return

      property2Label.click()
    }

    if (property3 && property3.value){
      const property3Label = target.querySelector(`input[value="${property3.value}"]`)

      if (!property3Label) return

      property3Label.click()
    }

  },

  toggleViewMobile: function () {
    // Função para expandir o bloco na versão mobile
    const floatingBuy = document.querySelector('[data-floating-buy]');
    const toggleButton = document.querySelector('[data-toggle-floating-buy-view-mobile]');
    const footer = document.querySelector('#footer');

    if (!toggleButton || !floatingBuy || !footer) return;

    toggleButton.addEventListener('click', () => {
      floatingBuy.classList.toggle('-expanded');
      footer.style.marginBottom = `${floatingBuy.offsetHeight}px`;
    });
  },

  setFixedBuyVisibility: function () {
    // Controla a exibição da faixa de compra
    const mainProductForm = document.querySelector('.product-section .infos-compra');
    const floatingBuyContainer = document.querySelector('.floating-buy');
    const footer = document.querySelector('#footer');

    if (!mainProductForm) return

    const mainProductFormPosition = mainProductForm.getBoundingClientRect().top + window.scrollY;

    if (!floatingBuyContainer) return

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        floatingBuyContainer.querySelector('[data-floating-buy]').classList.remove('-expanded');

        if (intersecting.length > 0) {
          floatingBuyContainer.classList.remove('-visible');
          footer.style.marginBottom = '0px';
        } else {
          if (window.scrollY > mainProductFormPosition) {
            floatingBuyContainer.classList.add('-visible');
            footer.style.marginBottom = `${floatingBuyContainer.offsetHeight}px`;
          }
        }
      },
      { rootMargin: '0px' }
    );

    observer.observe(mainProductForm);
  },

  init: function () {
    FloatingBuy.toggleViewMobile();
    FloatingBuy.setFixedBuyVisibility();

    window.floatingBuyInstance = FloatingBuy
  }
};


FloatingBuy.init();

