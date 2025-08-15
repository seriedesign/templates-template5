/******/ (() => { // webpackBootstrap
/******/ 	"use strict";

;// ../template5/assets/javascripts/components/purchase/form/validate.js
const ValidateForm = {
  defaultContent: {
    available: '<span>Adicionar ao carrinho</span>',
    unavailable: '<span>Produto indisponível</span>',
    selection: '<span>Escolha 1 opção de cada característica</span>'
  },

  // Valida se foi feita uma seleção para todos os atributos existentes em tela
  validateAllSelected: function(form) {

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

    let attr1pass = allInputs.attr1.length === 0
    let attr2pass = allInputs.attr2.length === 0
    let attr3pass = allInputs.attr3.length === 0

    if (!attr1pass && selectedInputs.attr1) {
      attr1pass = true
    }

    if (!attr2pass && selectedInputs.attr2) {
      attr2pass = true
    }

    if (!attr3pass && selectedInputs.attr3) {
      attr3pass = true
    }

    return attr1pass && attr2pass && attr3pass
    
  },

  setSelection: function(form, variant) {
    const addButton = form.querySelector('[data-action="add-cart"]');
    const productContainer = form.closest('[data-product-box]');
    let formNotify = null;

    if (productContainer) {
      formNotify = productContainer.querySelector('[data-form-notify]');
    }

    if (addButton) {
      const textContent = addButton.getAttribute('data-text-selection') || ValidateForm.defaultContent.selection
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
    let formNotify = null;

    if (productContainer) {
      formNotify = productContainer.querySelector('[data-form-notify]');
    }

    if (addButton) {
      const textContent = addButton.getAttribute('data-text-available') || ValidateForm.defaultContent.available;
      const textPreSale = addButton.getAttribute('data-text-pre-sale') || ValidateForm.defaultContent.available;
      addButton.setAttribute('data-available', true);
      addButton.classList.add('-available');
      addButton.classList.remove('-unavailable');
      if(productContainer.classList.contains('-pre-sale')) {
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
      const textContent = addButton.getAttribute('data-text-unavailable') || ValidateForm.defaultContent.unavailable;
      addButton.setAttribute('data-available', false);
      addButton.classList.remove('-available');
      addButton.classList.add('-unavailable');
      addButton.innerHTML = textContent;
    }

    if (formNotify) {
      if (variant.sku) {
        formNotify.classList.add('-active');
        formNotify.querySelector('[name="sku"]').value = variant.sku;
      } else {
        formNotify.classList.remove('-active');
      }
    }
  },

  validate: function(form, variant) {
    if (!form) return

    const attrsValidated = ValidateForm.validateAllSelected(form)
    if (!attrsValidated) {
      return ValidateForm.setSelection(form, variant)
    }

    if (!variant) {
      console.error('ValidateForm: não existe variante para a seleção de atributos feita.')
      return ValidateForm.setSelection(form, variant)
    }

    if (variant.available && variant.stock > 0) {
      ValidateForm.setAvailable(form, variant)
    } else {
      ValidateForm.setUnavailable(form, variant)
    }
  }
}

/* harmony default export */ const validate = (ValidateForm);

;// ../template5/assets/javascripts/components/utilities.js
// ===============================================================
// BUSCA COMPRA RÁPIDA DE UM PRODUTO
// ===============================================================
async function getQuickviewForm(id, type) {

  if (!id) {
    console.error('getQuickviewForm: ID de produto não encontrado:', id)
    return false
  }

  try {
    const baseUrl = window.location.origin;
    const url = new URL(`/produto/quickview/${id}`, baseUrl);

    if (type === 'popup') url.searchParams.set('popup_quickview', true);
    if (type === 'group-shop') url.searchParams.set('group_shop', true);

    const response = await fetch(url);

    if (!response.ok) {
      console.error('QuickviewHover.fetch: erro ao buscar o elemento de compra rápida')
      console.error(response)
      return false
    }

    const data = await response.text();

    const parser = new DOMParser();
    const doc = parser.parseFromString(data, 'text/html');

    // Retorna o formulário de compra
    const element = doc.querySelector('body').firstElementChild;
    return element;

  } catch (error) {
    console.error('QuickviewHover.fetch: erro ao executar chamada para o formulário de compra.')
    console.error(error)
    return false
  }
}

// ===============================================================
// BUSCA DADOS DE COMPRA UM PRODUTO
// ===============================================================
async function getProductData(id) {

  if (window.productVariants[id]) {
    return {success: true, data: window.productVariants[id] }
  }

  try {
    const response = await fetch(`/produto/preco/${id}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      console.error(`Erro ao buscar dados do produto de ID ${id}:\n${response.statusText}`)
      return { success: false, data: null }
    }

    const data = await response.json()

    window.productVariants[id] = data
    return { success: true, data }

  } catch (error) {
    console.error(`Erro na execução da busca dos dados do produto de ID ${id}:\n`, error)
    return { success: false, data: null }
  }
}

// ===============================================================
// ADIÇÃO MANUAL DE ASSET
// ===============================================================
// Usado para incluir assets no código de forma manual, conforme a necessidade
function addAsset(source, onloadCallback) {

  if (!source || source === '') return console.error(`addAsset: caminho não definido.`)

  if (source.includes('.js')) {
    const scriptTag = document.createElement('script')
    scriptTag.setAttribute('src', source);

    if (onloadCallback && typeof onloadCallback === 'function') {
      scriptTag.onload = onloadCallback
    }

    return document.body.appendChild(scriptTag)

  } else if (source.includes('.css')) {
    const linkTag = document.createElement('link')
    linkTag.setAttribute('rel', 'stylesheet')
    linkTag.setAttribute('type', 'text/css')
    linkTag.setAttribute('href', source)
    return document.head.appendChild(linkTag)

  } else {
    const error = `addAsset: Erro ao criar o asset. Tipo de script não definido, ou não possui tratamento para este tipo de asset.`
    return console.error(error, source)
  }
}

// ===============================================================
// BUSCA O CARRINHO ATIVO
// ===============================================================
async function getCart() {
  try {
    const response = await fetch('/carrinho', {
      headers: {
        'Accept': 'application/json'
      }
    });

    return await response.json()

  } catch (error) {
    console.error('Erro ao buscar os dados do carrinho');
    console.error(error);
    return false
  }
}

// ===============================================================
// SERIALIZE ARRAY
// ===============================================================
function serializeArray(form) {

  const formData = new FormData(form);
  const data = {};

  for (const [name, value] of formData) {
    data[name] = value
  }

  let formBody = [];

  for (const key in data) {
    const encodeKey = encodeURIComponent(key)
    const encodeValue = encodeURIComponent(data[key])
    formBody.push(`${encodeKey}=${encodeValue}`)
  }

  return formBody.join('&')
  
}

// ===============================================================
// URL ENCODE FORM DATA
// ===============================================================
function urlencodeFormData(formData) {
  let string = '';

  function encode(s) {
    return encodeURIComponent(s).replace(/%20/g, '+');
  }

  for (const pair of formData.entries()) {
    if (typeof pair[1] == 'string') {
      string += (string ? '&' : '') + encode(pair[0]) + '=' + encode(pair[1]);
    }
  }
  return string;
}

// ===============================================================
// SLIDE TOGGLE
// ===============================================================
function slideToggle(contentWrapper, content, duration = 500) {
  let initialHeight = window.getComputedStyle(contentWrapper).height;

  if (initialHeight == '0px') {
    return slideDown(contentWrapper, content, duration);
  } else {
    return slideUp(contentWrapper, duration);
  }
}

// ===============================================================
// SLIDE UP
// ===============================================================
function slideUp(contentWrapper, duration = 500) {
  contentWrapper.style.height = '0px';
  contentWrapper.style.transition = `height ${duration} ease`;
}

// ===============================================================
// SLIDE DOWN
// ===============================================================
function slideDown(contentWrapper, content, duration = 500) {
  let innerHeight = content.clientHeight;

  contentWrapper.style.height = `${innerHeight}px`;
  contentWrapper.style.transition = `height ${duration} ease`;
}

// ===============================================================
// DEBOUNCE
// ===============================================================
/*
  Debounce retorna uma função que enquanto continuar sendo chamada não é executada
  A função só será executada quando para de ser chamada por N milisegundos
  Útil para melhorar a performance de códigos que são executados muitas vezes por segundo, como o $(window).resize()

  Ex:
  
  $(window).resize(debounce(function() {
    // código a ser executado
  }, 500))
  
  No exemplo acima a função só será executada 500ms depois do último resize
  Abra o link abaixo e redimensione a janela branca e acompanhe o output do console
  Exemplo codepen: https://codepen.io/valkervieira/pen/oNgqyWY

  Um caso comum de uso é em lojas onde a seleção de um filtro na página de tag recarrega automáticamente a página
  Com o debounce o usuário pode escolher vários filtros rapidamente e a página só recarrega quando parar de escolher
*/

function debounce(func, wait, immediate) {
  var timeout;
  immediate || (immediate = true);

  return function () {
    var context = this,
      args = arguments;

    var later = function () {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };

    var callNow = immediate && !timeout;

    clearTimeout(timeout);

    timeout = setTimeout(later, wait);

    if (callNow) func.apply(context, args);
  };
}

// ===============================================================
// THROTTLE
// ===============================================================
/*
  Throttle diminui a frequencia que uma função é executada
  Enquanto no debounce a função só é executada quando para de ser chamada, no throttle ela
  continua sendo executada só que em um intervalo mínimo de N milisegundos (default = 250)

  Ex:

  $(window).resize(throttle() {
    // código a ser executado
  }, 500)

  No exemplo acima a função resize é chamada várias vezes por segundo mas só é executada 1 vez a cada 500ms
  Abra o link abaixo, redimensione a janela branca e acompanhe o console
  Exemplo codepen: https://codepen.io/valkervieira/pen/yLyKEPW

  Um caso comum de uso é checar se o scroll passou de um determinado ponto, para fixar um header ou alterar algum elemento do DOM
*/
function throttle(fn, threshhold, scope) {
  threshhold || (threshhold = 250);
  var last, deferTimer;
  return function () {
    var context = scope || this;

    var now = +new Date(),
      args = arguments;
    if (last && now < last + threshhold) {
      // hold on to it
      clearTimeout(deferTimer);
      deferTimer = setTimeout(function () {
        last = now;
        fn.apply(context, args);
      }, threshhold);
    } else {
      last = now;
      fn.apply(context, args);
    }
  };
}

// ===============================================================
// FORMAT MONEY
// ===============================================================
function formatMoney(value) {
  // FORMATA UM VALOR
  return (
    'R$ ' +
    value
      .toFixed(2)
      .replace('.', ',')
      .replace(/(\d)(?=(\d{3})+\,)/g, '$1.')
  );
}

// ===============================================================
// FORMAT VALUE
// ===============================================================

const formatValue = function (value = '') {
  let parsedValue = value;
  if (typeof value === 'number') {
    parsedValue = value.toFixed(2).toString();
  }
  return parsedValue.replace('.', ',');
};

// ===============================================================
// VALIDA QUANTIDADE
// ===============================================================
function validateQuantity(_val) {
  // VALIDA SE A QUANTIDADE INFORMADA É UM NÚMERO
  if (!isNaN(_val)) {
    if (parseInt(_val) > 0) {
      return true;
    }
  }

  return false;
}

// ===============================================================
// CLEAR NUMBER
// ===============================================================
function getClearNumber(_val) {
  // RETORNA UM NÚMERO LIMPO COMO INT
  if (!isNaN(_val)) {
    var clearNumber = parseInt(_val);

    return clearNumber;
  }

  return false;
}

// ===============================================================
// BUSCA
// ===============================================================
function setSearch() {
  const toggleButton = document.querySelectorAll('[data-toggle-search]');
  const search = document.querySelector('[data-search-container]');
  const input = document.querySelector('[data-search-input]');

  toggleButton.length > 0 && toggleButton.forEach(button => {
    button.addEventListener('click', () => {

      if (search.classList.contains('open')) {
        search.classList.remove('open');

      } else {
        search.classList.add('open');
        setTimeout(() => { input.focus() }, 400);
      }
    })
  })
}

// ===============================================================
// BUSCA OS DADOS DO CLIENTE
// ===============================================================
async function getClient() {
  try {
    const response = await fetch('/conta/cliente', {
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'cache': 'no-store'
      }
    });
    const client = await response.json();
    const access = Object.keys(client).length > 0;

    if (access) {
      window.client = client;

      return client

    } else {
      return null
    }

  } catch (error) { console.error(`getClient error`, error) }
}

// ===============================================================
// MÁSCARA PARA INPUTS
// ===============================================================
function formMasks() {
  const
    inputPhones = document.querySelectorAll('[data-phone-mask]'),
    inputCEPs = document.querySelectorAll('[data-cep-mask]'),
    inputCPFs = document.querySelectorAll('[data-cpf-mask]'),
    inputCNPJs = document.querySelectorAll('[data-cnpj-mask]'),
    inputDatesOfBirth = document.querySelectorAll('[data-birth-mask]');

    inputPhones.length > 0 && inputPhones.forEach(input => {
      input.addEventListener('input', (e) => {
        //(XX) XXXXX-XXXX
        var phoneValue = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
        e.target.value = !phoneValue[2] ? phoneValue[1] : '(' + phoneValue[1] + ') ' + phoneValue[2] + (phoneValue[3] ? '-' + phoneValue[3] : '');
      });
    })

    inputCEPs.length > 0 && inputCEPs.forEach(input => {
      input.addEventListener('input', (e) => {
        //XXXXX-XX
        var cepValue = e.target.value.replace(/\D/g, '').match(/(\d{0,5})(\d{0,3})/);
        e.target.value = !cepValue[2] ? cepValue[1] : cepValue[1] + '-' + cepValue[2];
      })
    })

    inputCPFs.length > 0 && inputCPFs.forEach(input => {
      input.addEventListener('input', (e) => {
        //XXX.XXX.XXX-XX
        var cpfValue = e.target.value.replace(/\D/g, '').match(/(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,2})/);
        e.target.value = !cpfValue[2] ? cpfValue[1] : cpfValue[1] + '.' + cpfValue[2] + (cpfValue[3] ? '.' + cpfValue[3] : '') + (cpfValue[4] ? '-' + cpfValue[4] : '');
      })
    })

    inputCNPJs.length > 0 && inputCNPJs.forEach(input => {
      input.addEventListener('input', (e) => {
        //XX.XXX.XXX/XXXX-XX
        var cnpjValue = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,3})(\d{0,3})(\d{0,4})(\d{0,2})/);
        e.target.value = !cnpjValue[2] ? cnpjValue[1] : cnpjValue[1] + '.' + cnpjValue[2] + (cnpjValue[3] ? '.' + cnpjValue[3] : '') + (cnpjValue[4] ? '/' + cnpjValue[4] : '') + (cnpjValue[5] ? '-' + cnpjValue[5] : '');
      })
    })

    inputDatesOfBirth.length > 0 && inputDatesOfBirth.forEach(input => {
      input.addEventListener('input', (e) => {
        // XXXX-XX-XX
        var dateOfBirthValue = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,2})(\d{0,4})/);
        e.target.value = !dateOfBirthValue[2] ? dateOfBirthValue[1] : dateOfBirthValue[1] + '/' + dateOfBirthValue[2] + (dateOfBirthValue[3] ? '/' + dateOfBirthValue[3] : '');
      });
    })
}


// ===============================================================
// FORMAT DATE
// ===============================================================

const formatDate = function (date) {
  if (!(date instanceof Date) || isNaN(date)) {
    console.warn('formatDate: valor inválido recebido', date);
    return '';
  }

  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

// ===============================================================
// PRESALE DATA
// ===============================================================

const preSale = async function(id) {
  if (id !== '' && id !== null && id != undefined) {
    const url = `/produto/preco/${id}`;

    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      });

      const resp = await res.json();

      return resp.presale_end_at ? resp : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  return null;
};

;// ../template5/assets/javascripts/components/purchase/form/variants.js


const Variants = {
  /**
   * @typedef {Object} AttrsToMatch
   * @property {HTMLInputElement} [attr1]
   * @property {HTMLInputElement} [attr2]
   * @property {HTMLInputElement} [attr3]
   * 
   * @param {AttrsToMatch} attrsToMatch
  */

  // Auxiliar. Serve para validar se uma variante dá match com os atributos necessários
  matchVariant: function(variant, attrsToMatch) {
    if (!variant || !attrsToMatch) return null

    // Salva as properties desta variante para uso
    const property1 = variant.properties?.property1 || false
    const property2 = variant.properties?.property2 || false
    const property3 = variant.properties?.property3 || false

    // Prepara validação dos três atributos. Se algum atributo não existe no objeto
    // dos atributos a serem validados, desconsidera este atributo
    let attr1match = !attrsToMatch.attr1 ? true : false;
    let attr2match = !attrsToMatch.attr2 ? true : false;
    let attr3match = !attrsToMatch.attr3 ? true : false;

    // Verifica se algum dos atributos é inexistente no cadastro da variante
    if (property1 == null || property1?.value == null || property1?.value == '') attr1match = true
    if (property2 == null || property2?.value == null || property2?.value == '') attr2match = true
    if (property3 == null || property3?.value == null || property3?.value == '') attr3match = true

    // Verifica se a variante possui os atributos selecionados
    if (!attr1match && property1.value == attrsToMatch.attr1?.value) {
      attr1match = true
    }

    if (!attr2match && property2.value == attrsToMatch.attr2?.value) {
      attr2match = true
    }

    if (!attr3match && property3.value == attrsToMatch.attr3?.value) {
      attr3match = true
    }

    return attr1match && attr2match && attr3match ? variant : false
  },

  // Retorna variante com SKU válido, com base nos atributos selecionados em tela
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

    // Busca variante disponível com base nos atributos selecionados
    for (let index = 0; index < variants.length; index++) {
      const variant = variants[index];

      const matchedVariant = Variants.matchVariant(variant, selectedAttrs)
      if (matchedVariant) return variant
    }

    // Quando não encontra variante compatível
    return null;
  },

  // Lida com as classes de exibição das labels dos atributos
  handleLabelDisplay: async function (form, displayOrder, changedInput = false) {
    if (!displayOrder) {
      // considerar disparar erro e travar formulário
      console.error('attrDisplayOrder foi removido. Adicionar novamente no arquivo form.js.\nImpossível prosseguir, labels não serão remarcadas.')
      return
    }

    const id = form.getAttribute('data-product-id');
    if (!id) return
    
    const productData = await getProductData(id);
    if (!productData.success) return

    const { variants } = productData.data
    if (!variants) return

    // Agrega todas as opções de atributos exibidas em tela
    const allInputs = {
      attr1: [...form.querySelectorAll('[data-attribute="1"] input')],
      attr2: [...form.querySelectorAll('[data-attribute="2"] input')],
      attr3: [...form.querySelectorAll('[data-attribute="3"] input')],
    };

    // Agrega as opções dos atributos selecionados
    const selectedInputs = {
      attr1: form.querySelector('[data-attribute="1"] input:checked'),
      attr2: form.querySelector('[data-attribute="2"] input:checked'),
      attr3: form.querySelector('[data-attribute="3"] input:checked'),
    };
    
    // Atualiza as classes de exibição das labels,
    // seguindo a ordem de prioridade definida no form.js
    for (const [index, order] of displayOrder.entries()) {
      for (let i = index + 1; i < displayOrder.length; i++) {
        const attrsToCheck = displayOrder[i]
        Variants.markLabels(order, allInputs[`attr${attrsToCheck}`], attrsToCheck, variants, selectedInputs, form, displayOrder);
      }
    }

    // Lida com possível label disabled que ficou selecionada
    Variants.handleDisabledLabels(selectedInputs, form, displayOrder, changedInput)
  },

  // Define as labels como available, unavailable e disabled
  // com base nas opções disponíveis de variantes do produto
  markLabels: function(currentNumber, inputs, checkingNumber, variants, selectedInputs, form, displayOrder) {
    if (inputs == null || inputs.length == 0) {
      console.log(`markLabels: Não há labels/opções para o atributo ${currentNumber}`)
      return
    }

    // Encontra variantes válidas para combinação de atributo na base da ordem de prioridade
    // Exemplo: se for [1, 2, 3], valida todos os attr2 perante o attr1 selecionado
    inputs.forEach(input => {
      let attrsToMatch = {}

      // Index da ordem atual de exibição deste atributo
      const thisOrderIndex = displayOrder.findIndex(order => order == currentNumber);

      // Alimenta os atributos dentro do obj se o atributo é anterior (na ordem) ao attr sendo verificado
      displayOrder.forEach((order, index) => {
        if (index <= thisOrderIndex){
          attrsToMatch[`attr${order}`] = selectedInputs[`attr${order}`]
        }
      })

      // coloca o input atual no objeto de atributos a serem validados
      attrsToMatch[`attr${checkingNumber}`] = input

      // Encontra variantes válidas para o grupo de atributos
      const validVariants = variants.filter(variant => {
        const matchedVariant = Variants.matchVariant(variant, attrsToMatch)
        if (matchedVariant) return variant
      })

      // Reseta status da label
      const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
      label.classList.remove('-available');
      label.classList.remove('-unavailable');
      label.classList.remove('-disabled');

      // Não encontrou variante válida para este atributo
      if (validVariants.length === 0) {
        label.classList.add('-disabled')
        return
      }

      // Procura por variante disponível dentre das variantes válidas
      let available = false
      for (const variant of validVariants) {
        const property = variant.properties[`property${checkingNumber}`]
        if (!variant.available || variant.stock == 0 || !property) continue

        if (property.value == input.value) {
          available = true
          break
        }
      }

      return available ? label.classList.add('-available') : label.classList.add('-unavailable');
    })    
  },

  // Lida com as labels que ficaram como disabled. Se ela era a selecionada anteriormente,
  // muda para a primeira label available disponível no mesmo grupo de atributos
  handleDisabledLabels: function (selectedInputs, form, displayOrder, changedInput) {
    if (!selectedInputs) return

    for (const input in selectedInputs) {
      const inputEl = selectedInputs[input]
      if (!inputEl) continue

      const label = form.querySelector(`[data-attribute-value="${inputEl.value}"]`)
      const disabled = label.classList.contains('-disabled')
      const unavailable = label.classList.contains('-unavailable')

      const attrIndex = label.getAttribute('data-attribute-index')

      const firstAvailable = form.querySelector(`[data-attribute-index="${attrIndex}"].-available`)

      // Labels disabled sempre mudam (combinação impossível)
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

      // Quando um atributo prioritário é alterado, a mudança para o primeiro atributo disponível é feita automaticamente
      // Quando o usuário clicar no atributo unavailable propositalmente, mantemos sua seleção (viabiliza o uso do avise-me)
      let automaticChange = false
      if (changedInput) {
        // Identifica qual atributo foi alterado (1, 2 ou 3)
        const changedAttributeNumber = parseInt(changedInput.closest('[data-attribute]').getAttribute('data-attribute'))

        // Verifica se o atributo alterado é o primeiro na hierarquia de prioridade
        // Ex: se displayOrder = [1, 2, 3], só o atributo 1 força mudança automática
        const isHighestPriorityAttribute = displayOrder.indexOf(changedAttributeNumber) === 0

        // Só força mudança automática se o atributo alterado está disponível
        // Se usuário clicou propositalmente em atributo indisponível, mantém sua seleção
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

/* harmony default export */ const form_variants = (Variants);

;// ../template5/assets/javascripts/common/globals.js
/* harmony default export */ const globals = ({
  // Reflete a ordem escolhida de exibição dos atributos na tela
  // Mudar quando a ordem de exibição não reflete a ordem de cadastro
  attrDisplayOrder: [1, 2, 3],

  // Define quais atributos serão marcados logo de início
  // Com base no attrDisplayOrder acima, marque true ou false para cada um deles:
  // true: atributo deve ser marcado a primeira opção válida quando carrega o formulário
  // false: atributo não deve ser marcado quando carrega o formulário, aguarda ação do buyer
  attrMarkFirst: [true, true, true],

  // Define a quantidade limite para exibir aviso de últimas unidades
  lastUnitsLimit: 3,

  // Venda por Locais: alterar para habilitar a funcionalidade - true/false 
  useLocals: false,

  // Define se, por padrão, deve exibir o preço da variante mais barata.
  // Se for false, usa a primeira variante disponível
  priceDefaultCheaper: true,

  // Define se, por padrão, deve-se marcar os atributos da variante mais barata ao carregar um form de compra,
  // ao invés de marcar as primeiras opções disponíveis. "main" é para a página do produto, "quickview" é para a compra rápida do site
  markDefaultCheaper: {
    main: false,
    quickview: false
  },

  // Venda por Assinatura: alterar para habilitar a funcionalidade - true/false
  // Se for true, definir atributo referente ao plano vindi
  // Necessário cadastrar uma tag "assinatura" e vincular aos produtos
  useSubscription: true,
  attrSubscription: 2,
});
;// ../template5/assets/javascripts/common/cartDrawer.js


const CartDrawer = {
  root: document.querySelector('#component-cart-drawer-root'),
  buttons: document.querySelectorAll('[data-toggle-cart]'),
  countWrapper: document.querySelector('[data-cart-count]'),
  settings: window.cartDrawerSettings || false,

  setCartDrawer: function () {
    const { settings, root } = CartDrawer;

    if (!root || !settings) return;

    const cashbackValue = settings.cashbackValue > 1 ? settings.cashbackValue : 0;

    // Inicia o componente
    const componentCartDrawer = new Vnda.Component.CartDrawer({
      anchor: 'right',
      display: 'list',
      startOpen: false,
      titleCart: 'Carrinho de compras',
      titleSuggested: window.cartDrawerSettings.titleSuggested,
      suggestedProductsTag: 'sugestoes-carrinho',
      disableShippingCalculation: true,
      cashbackValue
    });

    // Renderiza o componente
    componentCartDrawer.render(root);

    // Salva instância para acesso global
    window.cartDrawerSettings.instance = componentCartDrawer;
    CartDrawer.settings = window.cartDrawerSettings;

    // dispara evento de carregamento, escutado por CartDrawer.show()
    root.dispatchEvent(new Event('vnda:cart-drawer-loaded'));
  },

  loadComponent: function () {
    const { settings } = CartDrawer;
    addAsset(settings.script, CartDrawer.setCartDrawer);
    addAsset(settings.styles);
  },

  handleCartButton: function (button) {
    // Evita múltiplos cliques caso o carrinho precisa ser instanciado primeiro
    if (button.classList.contains('-loading')) {
      return;
    }

    // Abre o cart drawer
    button.classList.add('-loading');
    CartDrawer.show(() => {
      button.classList.remove('-loading');
    });
  },

  show: function (callback) {
    const { root } = CartDrawer;

    // No mobile, fecha o menu primeiro
    if (window.mmenu) window.mmenu.close();

    // Instancia o componente, caso ainda não exista
    if (!CartDrawer.settings.instance) CartDrawer.loadComponent();

    // Observa criação da instância inicial, caso não tenha
    if (CartDrawer.settings.instance === false) {
      root.addEventListener('vnda:cart-drawer-loaded', () => {
        CartDrawer.settings.instance.open();
        if (typeof callback === 'function') callback();
      });
    } else {
      // Já possui cart drawer instanciado, retorna abertura
      CartDrawer.settings.instance.open();
      if (typeof callback === 'function') callback();
    }
  },

  getCartItens: async function () {
    try {
      const response = await fetch('/carrinho/itens');
      const itens = await response.json();
      return itens;
    } catch (error) {
      console.error('Erro ao buscar a quantidade de produtos do carrinho');
      console.error(error);
      return 0;
    }
  },

  updateCartCount: async function (_itemsCount = null) {
    let items = _itemsCount;
    if (_itemsCount == null) items = await CartDrawer.getCartItens();

    this.countWrapper.innerHTML = items;
  },

  init: function () {
    const _this = this;
    const { buttons } = _this;

    // Atualiza o contador de itens do carrinho
    _this.updateCartCount();

    if (buttons.length > 0)
      buttons.forEach((button) => {
        button.addEventListener('click', () => {
          _this.handleCartButton(button);
        });
      });
  },
};

/* harmony default export */ const cartDrawer = (CartDrawer);

;// ../template5/assets/javascripts/components/store.js




const Store = {
  openCartDrawer: true,
  openCartDrawerMobile: true,
  useSubscription: globals.useSubscription || false,
  attrSubscription: globals.attrSubscription || 3,

  addProduct: function(form, parent, callback) {
    // Se tiver customizações, ajusta campos de texto que não foram preenchidos
    const customizations = form.querySelectorAll('[data-customization]')
    const quantity = Number(form.querySelector('[name="quantity"]').value)
    if (customizations.length > 0) customizations.forEach(custom => {
      const type = custom.getAttribute('type')

      if (type !== 'checkbox' || type !== 'radio') {
        if (custom.value === '') {
          custom.setAttribute('disabled', true)
        }
      }
    })

    // Item com assinatura
    if (Store.useSubscription && form.hasAttribute('data-product-subscription')) {
      Store.addSubscription(form, parent)
    } else {
      if (customizations.length > 0 && quantity > 1) {
        // Item com personalização e com quantidade alta
        Store.addItemsCustom(form, parent, callback)
      } else {
        // Item com quantidade 1, com ou sem personalização
        Store.addItem(form, parent, callback)
      }
    }
  },

  addSubscription: async function (form, parent) {
    const planInput = form.querySelector(`[data-attribute="${Store.attrSubscription}"] input:checked`);
    if (!planInput) return;

    const btnComprar = parent.querySelector('[data-action="add-cart"]');
    const urlAdd = '/assinaturas/carrinho/itens';

    let data = {};
    data.subscription_item = {
      quantity: form.querySelector('[name="quantity"]').value,
      sku: form.querySelector('[name="sku"]').value,
      extra: {
        vindi_plan_id: planInput.value
      }
    };

    const json_data = JSON.stringify(data);

    if (!btnComprar.classList.contains('-adding')) {
      btnComprar.classList.add('-adding');

      try {
        const response = await fetch(urlAdd, {
          method: 'POST',
          headers: {
            Accept: 'application/json, text/javascript, */*; q=0.0',
            'Content-Type': 'application/json',
          },
          body: json_data,
        });
      
        if (response.ok) {
          window.location.href = '/assinaturas/carrinho';
        } else {
          console.error('addSubscription - Erro na requisição de adição de assinatura.');
          console.error(response);
        }
      } catch (error) {
        console.log('addSubscription - error');
        console.error(error);
      }

      btnComprar.classList.remove('-adding');
    }
  },

  addItemsCustom: async function(form, parent, callback) {
    const _this = this;
    const btnComprar = parent.querySelector('[data-action="add-cart"]');
    const boxResponse = parent.querySelector('[data-form-product] .msg-response:not(.resp-validate)');
    const quantity = Number(form.querySelector('[name="quantity"]').value)
    let hasCustoms = false
    let customs = {}

    // Prepara o item e suas personalizações
    let data = { items: [
      {
        sku: form.querySelector('[name="sku"]').value,
        quantity,
        customizations: []
      }
    ]}

    const customizations = form.querySelectorAll('[data-customization]')
    if (customizations.length > 0) customizations.forEach(custom => {
      const disabled = custom.getAttribute('disabled')
      const type = custom.getAttribute('type')
      let checked = true;
      if (type !== 'text' && type !== 'textarea') checked = custom.checked

      if (checked && disabled !== 'true') {
        hasCustoms = true
        if (type === 'text' || type === 'textarea') {
          customs[custom.getAttribute('data-customization-name')] = custom.value
        } else {
          customs[custom.getAttribute('data-customization-name')] = custom.getAttribute('value') 
        }
      }
    })

    if (hasCustoms) {
      for (let index = 0; index < quantity; index++) {
        data.items[0].customizations.push(customs)
      }
    }

    const json_data = JSON.stringify(data)

    console.info('addItemsCustom');
    // console.log(json_data)

    // Envia o produto com suas personalizações
    if (!btnComprar.classList.contains('-adding')) {
      btnComprar.classList.add('-adding')

      try {
        const response = await fetch('/carrinho/adicionar/kit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: json_data,
        });
  
        const html = await response.text();

        if (response.ok) {
          console.log('addItemsCustom - success');
          if (typeof callback == 'function') {
            callback('produto-adicionado', html, boxResponse, form);
          } else {
            _this.addItemResult('produto-adicionado', html, boxResponse, form);
          }

        } else {
          console.log('addItemsCustom - server não reconheceu adição');
          if (typeof callback == 'function') {
            callback('erro-adicionar', error, boxResponse, form);
          } else {
            _this.addItemResult('erro-adicionar', error, boxResponse, form);
          }
        }

      } catch (error) {
        console.log('addItemsCustom - error');
        console.error(error);

        if (typeof callback == 'function') {
          callback('erro-adicionar', error, boxResponse, form);
        } else {
          _this.addItemResult('erro-adicionar', error, boxResponse, form);
        }
      }

      customizations.forEach(custom => {
        custom.removeAttribute('disabled')
      })

      btnComprar.classList.remove('-adding');
    }
  },

  addItem: async function (form, parent, callback) {
    const _this = this;
    const btnComprar = parent.querySelector('[data-action="add-cart"]');
    const urlAdd = '/carrinho/adicionar';
    const formData = urlencodeFormData(new FormData(form));
    const boxResponse = parent.querySelector('[data-form-product] .msg-response:not(.resp-validate)');

    console.info('addItem');

    if (!btnComprar.classList.contains('-adding')) {
      btnComprar.classList.add('-adding');

      try {
        while (true) {
          const response = await fetch(urlAdd, {
            method: 'POST',
            headers: {
              'Accept': 'application/json, text/javascript, */*; q=0.0',
              'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            },
            body: formData,
          });
  
          if (response.status === 202) {
            const retryAfter = response.headers.get('Retry-After');
            const delay = retryAfter ? parseInt(retryAfter, 10) : 3000; // Default 3s se não houver Retry-After
            console.info(`Tentando novamente em ${delay} ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
          } else {

            if (!response.ok) {
              const text = await response.text()
              console.error('addItem - Erro na requisição de adição de produto.')
              console.error(response)
              console.error(text)
              return
            }

            const data = await response.json();
            console.log('addItem - success', data);
  
            if (typeof callback === 'function') {
              callback('produto-adicionado', data, boxResponse, form);
            } else {
              _this.addItemResult('produto-adicionado', data, boxResponse, form);
            }
            break;
          }
        }
      } catch (error) {
        console.log('addItem - error');
        console.error(error);
  
        if (typeof callback === 'function') {
          callback('erro-adicionar', error, boxResponse, form);
        } else {
          _this.addItemResult('erro-adicionar', error, boxResponse, form);
        }
      }

      btnComprar.classList.remove('-adding');
    }
  },

  deleteItem: async function (itemId, item, removeItemResult) {
    const _this = this;

    try {
      const body = new URLSearchParams({
        _method: 'DELETE',
        item_id: itemId
      });

      const response = await fetch('/carrinho', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Accept': 'application/json, text/javascript, */*; q=0.01',
        },
        body
      })

      console.log('success');
      
      if (window.innerWidth > 768) {
        if (_this.openCartDrawer) {
          cartDrawer.updateCartCount();
        }
      } else {
        if (_this.openCartDrawerMobile) {
          cartDrawer.updateCartCount();
        }
      }

      if (typeof removeItemResult == 'function') {
        removeItemResult(item);
      }
    } catch (error) {
      console.log('Erro ao remover item do carrinho');
      console.log(error);
    }
  },

  validateFormProduct: function (form) {
    // VALIDA O FORM DE PRODUTO PARA VER SE O PRODUTO PODE SER ADICIONADO
    var btnComprar = form.querySelector('[data-action="add-cart"]');
    var validated = true;
    var errors = [];

    if (btnComprar.dataset.available == 'false') {
      validated = false;
      errors.push('');
    } else {
      //  verifica se o sku foi selecionado
      if (form.querySelector('[name="sku"]').value == '') {
        validated = false;
        errors.push('Selecione um atributo para o produto');
      }

      //  verifica se a quantidade é válida
      if (form.querySelector('input[name="quantity"]').value <= 0) {
        validated = false;
        errors.push('Quantidade indisponível');
      }
    }

    return { validated, errors };
  },

  setRespValidateProduct: function (resp, form, boxResponse) {
    let htmlErrors = '';

    if (resp.validated) {
      boxResponse.innerHTML = '';
    } else {
      for (var i = resp.errors.length - 1; i >= 0; i--) {
        htmlErrors += '<span class="msg error">' + resp.errors[i] + '</span>';
      }
      boxResponse.innerHTML = htmlErrors;
    }
  },

  addItemResult: function (typeResult, result, boxResponse, form) {
    const _this = this;

    if (typeResult == 'produto-adicionado') {
      const btnComprar = form.querySelector('[data-action="add-cart"]');

      if (btnComprar) btnComprar.classList.add('success');

      setTimeout(function () {
        if (btnComprar) btnComprar.classList.remove('success');
        if (btnComprar) btnComprar.innerHTML = btnComprar.dataset.textAvailable;
      }, 3500);

      // CartDrawer.updateCartCount();

      if (window.innerWidth > 768) {
        if (_this.openCartDrawer) {
          cartDrawer.show();
        } else {
          setTimeout(() => {
            window.location.href = urlCart;
          }, 150);
        }
      } else {
        if (_this.openCartDrawerMobile) {
          cartDrawer.show();
        } else {
          setTimeout(() => {
            window.location.href = urlCart;
          }, 150);
        }
      }

      // Verifica se há popup de compra rápida ativo. Se tiver, fecha ele
      // Retirar ou comentar se não for utilizado
      const popupQuickview = document.querySelectorAll('[data-popup-quickview]');
      popupQuickview.length > 0 && popupQuickview.forEach(popup => {
        if (popup.classList.contains('-active')) {
          popup.querySelector('[data-close-popup-quickview]').click();
        }
      })

      // Remove disabled das personalizações de texto, se existirem
      const customizations = form.querySelectorAll('[data-customization]')
      if (customizations.length > 0) customizations.forEach(custom => {
        const type = custom.getAttribute('type')
        if (type !== 'checkbox' || type !== 'radio') {
          custom.removeAttribute('disabled')
        }
      })
      
    } else if (typeResult == 'erro-adicionar') {
      if (typeof boxResponse != 'undefined' && boxResponse.length > 0) {
        window.scrollTo({
          top: boxResponse.offsetTop,
          behavior: 'smooth',
        });

        boxResponse.classList.add('error');
        boxResponse.classList.remove('success');
        boxResponse.querySelector('span').innerHTML =
          'Ocorreu um erro, tente novamente.';
      }
    }
  },
};

/* harmony default export */ const store = (Store);

;// ../template5/assets/javascripts/components/purchase/form/markFirstVariant.js





const MarkFirstVariant = {

  // função auxiliar para event dispatch
  dispatchChangeEvent: function(input) {
    return new Promise(resolve => {
      const onChange = () => {
        input.removeEventListener("change", onChange);
        resolve(); // Resolve a Promise quando o evento "change" for tratado
      };
      
      input.addEventListener("change", onChange);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  },

  // Valida os inputs do primeiro atributo e marca eles como available/unavailable
  // Por padrão, essa validação em específico não acontece na lógica de prioridade do variants.js
  validateFirstAttrInputs: function(form, variants, attrDisplayOrder) {

    // Busca os inputs da primeira opção visível e permitida para marcação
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

    // Procura variantes válidas para cada um dos primeiros atributos
    // para marcar como available e unavailable
    firstInputs.forEach(input => {
      const attrsToMatch = { [`attr${firstAttrNumber}`]: input }
      const label = form.querySelector(`[data-attribute-value="${input.value}"]`)
      const validVariants = variants.filter(variant => {
        const matchedVariant = form_variants.matchVariant(variant, attrsToMatch)
        if (matchedVariant && variant.available && variant.stock > 0) {
          return variant
        }
      })

      // Marca a label do input com base na disponibilidade das variantes
      label.classList.remove('-available')
      label.classList.remove('-unavailable')
      label.classList.remove('-disabled')

      if (validVariants.length === 0) {
        label.classList.add('-unavailable')
      } else {
        label.classList.add('-available')
      }
    })

  },

  // Seleciona os inputs que devem ser marcados com base nas configurações
  // do attrMarkFirst e do attrDisplayOrder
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
        if (label.classList.contains('-available')) {
          input.checked = true
          foundOneAvailable = true
          await MarkFirstVariant.dispatchChangeEvent(input)
          break;
        }
      }
  
      if (foundOneAvailable) continue
  
      inputs[0].checked = true
      await MarkFirstVariant.dispatchChangeEvent(inputs[0])
    }
  },

  // Lida com a marcação da variante mais barata, se esta configuração foi feita no globals.js
  handleFirstCheaper: async function(form, variants, attrDisplayOrder, attrMarkFirst) {

    let variant = variants[0]

    // Procura a variante mais barata e disponível
    for (const v of variants) {
      if (!v.available || !v.stock > 0) continue

      if (v.sale_price <= variant.sale_price) {
        variant = v
      }
    }

    // Encontra os inputs da variante, em ordem de exibição, e marca como checked
    for (let index = 0; index < attrDisplayOrder.length; index++) {
      const attrNumber = attrDisplayOrder[index]
      const variantValue = variant.properties[`property${attrNumber}`].value
      const inputs = form.querySelectorAll(`[data-attribute="${attrNumber}"] input`)
      if (inputs.length === 0) continue
  
      const allowMarking = attrMarkFirst[index]
      if (!allowMarking) continue
  
      inputs.forEach(input => { input.checked = false })
  
      for (const input of inputs) {
        if (input.value === variantValue) {
          input.checked = true
          await MarkFirstVariant.dispatchChangeEvent(input)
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
      validate.validate(form, variants[0])
    }

    this.validateFirstAttrInputs(form, variants, attrDisplayOrder)

    if (markDefaultCheaper) {
      await this.handleFirstCheaper(form, variants, attrDisplayOrder, attrMarkFirst)
    } else {
      await this.selectFirstInputs(form, attrDisplayOrder, attrMarkFirst)
    }

    if (variants.length === 1) {
      validate.validate(form, variants[0])
      return variants[0]
    }

    // Retorna false para não interferir com o form.js, onde pega a variante quando é somente 1
    // e executa ações com base nela
    return false
  }
}

/* harmony default export */ const markFirstVariant = (MarkFirstVariant);

;// ../template5/assets/javascripts/components/purchase/form.js






const FormPurchase = {
  attrDisplayOrder: globals.attrDisplayOrder || [1, 2, 3],
  attrMarkFirst: globals.attrMarkFirst || [true, true, true],
  lastUnitsLimit: globals.lastUnitsLimit || 3,
  useLocals: globals.useLocals || false,

  errorLog: function(functionName, variables) {
    const logVariables = variables || null

    console.error(`${functionName} - Variáveis não definidas.`)

    if (logVariables !== null && typeof logVariables === 'object') {
      for (const [key, value] of Object.entries(logVariables)) {
        console.error(`${key}: ${value}`);
      }
    }

    return
  },

  handleFormInfos: function(form, variant) {
    if (!form || !variant) {
      FormPurchase.errorLog('handleFormInfos', { form, variant })
      return
    }

    const skuInput = form.querySelector('[name="sku"]')
    const qtdInput = form.querySelector('[name="quantity"]')
    const errorMsgEl = form.querySelector('.msg-response .msg-error')

    // -> VALIDAR OBJ VAZIO
    if (!variant || !skuInput || !qtdInput) {
      // considerar throw de error e invalidar formulário
      console.error('handleFormInfos: Sem variante disponível, ou sem input de sku, ou sem input de quantidade')
      return
    }

    skuInput.value = variant.sku
    qtdInput.value = 1
    qtdInput.setAttribute('data-available-quantity', variant.stock)

    if (errorMsgEl) {
      errorMsgEl.classList.remove('-visible')
      errorMsgEl.innerHTML = ''
    }

    return FormPurchase.changeSkuEvent(form, variant)
  },

  changeSkuEvent: function(form, variant) {
    if (!form || !variant) {
      FormPurchase.errorLog('changeSkuEvent', { form, variant })
      return
    }

    const event = new CustomEvent('vnda:sku-change', { detail: { sku: variant.sku } });
    const productContainer = form.closest('[data-product-box]');
    if (productContainer) productContainer.dispatchEvent(event);
    return form.dispatchEvent(event);
  },

  handleQuantitySelector: function(form) {
    const errorMsgEl = form.querySelector('.msg-response .msg-error');
    const buttons = form.querySelectorAll('[data-qtd-plus], [data-qtd-minus]')
    const qtdInput = form.querySelector('[name="quantity"]');

    if (!qtdInput) {
      // considerar throw de error e invalidar formulário
      console.error('Sem input de quantidade')
      return
    }

    if (buttons.length == 0) return

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const type = button.hasAttribute('data-qtd-plus') ? 'plus' : 'minus'
        const newQtd = Number(qtdInput.value) + (type == 'plus'? +1 : -1)
        const availableQtd = Number(qtdInput.getAttribute('data-available-quantity'))

        if ((!availableQtd || availableQtd == 0) && errorMsgEl) {
          errorMsgEl.innerHTML = 'Produto em falta no estoque';
          errorMsgEl.classList.add('-visible');
          return
        }

        if ((newQtd > availableQtd) && errorMsgEl) {
          errorMsgEl.innerHTML = 'Quantidade máxima em estoque.';
          errorMsgEl.classList.add('-visible');
          return
        }

        if (newQtd > 0) {
          qtdInput.value = newQtd;
          qtdInput.setAttribute('value', newQtd);
        }

        if (errorMsgEl) {
          errorMsgEl.classList.remove('-visible');
          errorMsgEl.innerHTML = '';
        }
      })
    })
  },

  handleDropdowns: function(form) {
    // Lida com o funcionamento de possíveis dropdowns dos atributos
    // dropdowns são feitos divs auxiliares, não com o input <select>
    const dropdowns = form.querySelectorAll('.prod-option.-dropdown')
    if (!dropdowns) return

    // Configura abre/fecha do dropdown conforme clique nas opções
    return dropdowns.forEach(dropdown => {
      const dropAttrs = dropdown.querySelectorAll('[data-attribute-value], [data-customization] + label');
      dropdown.querySelector('.inner').classList.remove('-choosing')

      dropAttrs.forEach(attr => {
        attr.addEventListener('click', () => {
          attr.closest('.inner').classList.toggle('-choosing')

          // Garante que os outros dropdowns fechem quando clica em um novo
          dropdowns.forEach(checkDrop => {
            if (checkDrop === dropdown) return
            checkDrop.querySelector('.inner').classList.remove('-choosing')
          })
        });
      });
    })
  },

  handleOptionsOrder: function(form) {
    // Altera a ordem de exibição dos atributos em tela
    // com base na ordem definida na array attrDisplayOrder
    FormPurchase.attrDisplayOrder.forEach((order, index) => {
      const thisOrderEl = form.querySelector(`[data-attribute="${order}"]`)
      if (thisOrderEl) thisOrderEl.style.order = index
    })
  },

  handleOptionNameSelected: function(form) {
    // Exibe o valor da opção selecionada ao lado do nome do atributo
    const selectedInputs = [
      form.querySelector('[data-attribute="1"] input:checked'),
      form.querySelector('[data-attribute="2"] input:checked'),
      form.querySelector('[data-attribute="3"] input:checked'),
    ]

    selectedInputs.forEach((input, index) => {
      if (!input) return

      const target = form.querySelector(`[data-attr-name="${index + 1}"]`)
      if (!target) return

      const valueTrimmed = input.value.split('|')[0]
      target.innerHTML = valueTrimmed
      target.classList.add('-visible')
    })
  },

  handleLastUnits: function(form, variant) {
    if (!variant || !form) {
      FormPurchase.errorLog('handleLastUnits', { form, variant })
      return
    }
    
    const lastUnitsEl = form.querySelector('.last-units');
    if (!lastUnitsEl) return
  
    const quantity = variant.stock;
    
    if (quantity <= FormPurchase.lastUnitsLimit) {
      if (!quantity) {
        lastUnitsEl.innerHTML = '';
        lastUnitsEl.classList.remove('-visible');
      } else if (quantity > 1) {
        lastUnitsEl.innerHTML = `Últimas ${quantity} unidades disponíveis`;
        lastUnitsEl.classList.add('-visible');
      } else {
        lastUnitsEl.innerHTML = 'Última unidade disponível';
        lastUnitsEl.classList.add('-visible');
      }
    } else {
      lastUnitsEl.innerHTML = '';
      lastUnitsEl.classList.remove('-visible');
    }
  },

  handleSubmit: function(form) {
    if (!form) return

    form.addEventListener('submit', event => {
      event.preventDefault();

      const useLocals = FormPurchase.useLocals

      const groupShop = form.closest('[data-product-box]').getAttribute('data-prod-group-shop');

      // Venda por Locais
      if (useLocals && (window.currentLocal == null || !sessionStorage.getItem('local-cep'))) {
        // Caso não tenha local selecionado, abre o popup de inserção do CEP
        const localPopupOpener = document.querySelector('[data-show-locals-popup]');
        localPopupOpener && localPopupOpener.click();

      } else if (groupShop == null) {
        // Adição normal de produto - Compre Junto é controlado em outro componente
        const parent = form.closest('[data-product-box]');

        const respValidated = store.validateFormProduct(form);
        const boxResponse = parent.querySelector('.msg-response');

        if (respValidated.validated) {
          store.addProduct(form, parent);
        } else {
          //console.info('não foi');
          store.setRespValidateProduct(respValidated, form, boxResponse);
        }
      }
    });
  },

  init: async function(form, markDefaultCheaper) {

    const processed = form.getAttribute('data-processed')
    if (processed === 'true') return

    form.classList.add('-loading')

    FormPurchase.handleOptionsOrder(form)
    FormPurchase.handleDropdowns(form)
    FormPurchase.handleQuantitySelector(form)
    FormPurchase.handleSubmit(form)

    const inputs = form.querySelectorAll('[data-prod-option] input')
    for (const input of inputs) {
      input.checked = false;
      input.addEventListener('change', async () => {
        form.classList.add('-loading')
        form_variants.handleLabelDisplay(form, FormPurchase.attrDisplayOrder, input)

        // Aguarda para garantir que todos os inputs foram atualizados
        await new Promise(resolve => setTimeout(resolve, 150));
        
        const variant =  await form_variants.findSelectedVariant(form)
        FormPurchase.handleFormInfos(form, variant)
        FormPurchase.handleOptionNameSelected(form)
        FormPurchase.handleLastUnits(form, variant)
        validate.validate(form, variant)
        form.classList.remove('-loading')
      })
    }

    // Se o MarkFirstVariant retornar somente uma variante,
    // lida com a exibição do last units e validação do form
    const onlyOneVariant = await markFirstVariant.init(form, this.attrDisplayOrder, this.attrMarkFirst, markDefaultCheaper)
    if (onlyOneVariant) {
      FormPurchase.handleLastUnits(form, onlyOneVariant)
      validate.validate(form, onlyOneVariant)
    }

    form.classList.remove('-loading')
    form.setAttribute('data-processed', true);
  }
}

/* harmony default export */ const purchase_form = (FormPurchase);

;// ../template5/assets/javascripts/components/purchase/quickview/groupshop.js


const QuickviewGroupshop = {

  // Observer para os produtos que só devem carregar algo quando entrarem em tela
  observer: null,

  getObserver: function() {
    if (QuickviewGroupshop.observer) {
      return QuickviewGroupshop.observer
    }

    QuickviewGroupshop.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(async entry => {
        if (entry.isIntersecting) {
          const product = entry.target;
          const id = product.getAttribute('data-product-box')
          await QuickviewGroupshop.handleForm(product, id, 'group-shop')
          product.setAttribute('data-quickview-processed', true)
          observer.unobserve(product)
        }
      })
    })

    return QuickviewGroupshop.observer
  },

  handleForm: async function(product, id, type) {
    try {
      const form = await getQuickviewForm(id, type);

      if (!form) {
        console.error("QuickviewGroupshop.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      product.appendChild(form)
      window.ProductPurchase.init()

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },

  init: async function(product) {
    const processed = product.getAttribute("data-quickview-processed");
    if (processed) return

    const observer = QuickviewGroupshop.getObserver()
    observer.observe(product)

    product.setAttribute('data-quickview-processed', true)

  }
}

/* harmony default export */ const groupshop = (QuickviewGroupshop);

;// ../template5/assets/javascripts/components/purchase/quickview/hover.js


const QuickviewHover = {

  // No desktop, adiciona um timeout no processo de hover, para evitar
  // que movimentações rápidas de mouse fique dando trigger na compra rápida
  TIMEOUT: 250,

  // Observer para os produtos que só devem carregar algo quando entrarem em tela
  observer: null,

  getObserver: function(markDefaultCheaper) {
    if (QuickviewHover.observer) {
      return QuickviewHover.observer
    }

    QuickviewHover.observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(async entry => {
        if (entry.isIntersecting) {
          const product = entry.target;
          const id = product.getAttribute('data-product-box')
          await QuickviewHover.handleForm(product, id, 'hover', markDefaultCheaper)
          product.setAttribute('data-quickview-processed', true)
          observer.unobserve(product)
        }
      })
    })

    return QuickviewHover.observer
  },

  handleForm: async function(product, id, type, markDefaultCheaper) {
    try {
      const form = await getQuickviewForm(id, type);

      if (!form) {
        console.error("QuickviewHover.handleForm: Erro ao carregar o formulário: form vazio")
        return;
      }

      product.appendChild(form)
      window.ProductPurchase.init(markDefaultCheaper)

    } catch (error) {
      console.error('Erro ao processar o formulário do produto:', error);
    }
  },

  init: async function(product, id, type, markDefaultCheaper) {
    const isMobile = window.mobile

    const processed = product.getAttribute("data-quickview-processed");
    if (processed) return

    if (!isMobile) {
      let timeout;

      product.addEventListener("mouseenter", function handler() {
        timeout = setTimeout(async () => {
          await QuickviewHover.handleForm(product, id, type, markDefaultCheaper)
          product.removeEventListener('mouseenter', handler)
        }, QuickviewHover.TIMEOUT);
      })

      // Cancela o temporizador ao sair do hover antes do tempo esperado
      product.addEventListener("mouseleave", () => {
        clearTimeout(timeout);
      });

    } else {

      const observer = QuickviewHover.getObserver(markDefaultCheaper)
      observer.observe(product)
    }

    product.setAttribute('data-quickview-processed', true)

  }
}

/* harmony default export */ const hover = (QuickviewHover);

;// ../template5/assets/javascripts/components/purchase/quickview/popup.js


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

/* harmony default export */ const popup = (QuickviewPopup);

;// ../template5/assets/javascripts/components/purchase/quickview.js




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
      popup.init(product, id, type, markDefaultCheaper)
      return
    }

    if (type === 'hover') {
      hover.init(product, id, type, markDefaultCheaper)
      return
    }

    if (type === 'group-shop') {
      groupshop.init(product, id, type, markDefaultCheaper)
      return
    }
  }
}

/* harmony default export */ const purchase_quickview = (Quickview);

;// ../template5/assets/javascripts/productPurchase.js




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
        purchase_form.init(form, markCheaperVariant)
        continue
      } 
      
      if (quickview) {
        markCheaperVariant = typeof markDefaultCheaper !== 'undefined' ? markDefaultCheaper : globals.markDefaultCheaper.quickview
        purchase_quickview.init(product, quickview, markCheaperVariant)
        continue
      }
    }
  }
}

window.ProductPurchase = ProductPurchase
ProductPurchase.init()

/******/ })()
;
//# sourceMappingURL=productPurchase.js.map