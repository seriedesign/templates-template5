import { formatValue } from '../components/utilities';

const attributes = document.querySelectorAll('[data-product-attributes]');
const $attributes = $('[data-product-attributes]');

const Variants = {
  mainProduct: document.querySelector('[data-box-produto]'),
  config: {
    // pega o elemento que corresponde ao primeiro atributo
    attr1: '',
    attr1Name: '',
    // pega o elemento que corresponde ao segundo atributo
    attr2: '',
    attr2Name: '',
    // pega o elemento que corresponde ao terceiro atributo
    attr3: '',
    attr3Name: '',
    // quantos atributos o produto tem para seleção
    qtdAttributes: 0,
    hasAttribute1: false,
    hasAttribute2: false,
    hasAttribute3: false,
  },
  setConfigDefault: function () {
    var _this = this;

    var mainProduct = this.mainProduct;

    var attr1 = mainProduct.querySelectorAll('[data-attribute="1"]');
    var attr2 = mainProduct.querySelectorAll('[data-attribute="2"]');
    var attr3 = mainProduct.querySelectorAll('[data-attribute="3"]');

    var itensAttr1 = '';
    var itensAttr2 = '';
    var itensAttr3 = '';

    console.log('attr1', attr1.entries);
    if (attr1.length > 0) {
      itensAttr1 = attr1.dataset.items;
      itensAttr1 = itensAttr1.split(' // ');

      // popular o config attr1
      _this.config.attr1 = attr1;
      _this.config.attr1Name = attr1.querySelector('attribute-name');
      _this.config.itemsAttr1 = itensAttr1;
    }

    if (attr2.length > 0) {
      itensAttr2 = attr2.dataset.items;
      itensAttr2 = itensAttr2.split(' // ');

      // popular o config attr2
      _this.config.attr2 = attr2;
      _this.config.attr2Name = attr2.querySelector('attribute-name');
      _this.config.itemsAttr2 = itensAttr2;
    }

    if (attr3.length > 0) {
      itensAttr3 = attr3.dataset.items;
      itensAttr3 = itensAttr3.split(' // ');

      _this.config.attr3 = attr3;
      _this.config.attr3Name = attr3.querySelector('attribute-name');
      _this.config.itemsAttr3 = itensAttr3;
    }
  },
  setQtdAttributes: function () {
    // Seta quantos atributos o produto possuí para seleção

    var qtdAttributes = 0;

    var $input = $attributes.find('[data-quantidade-atributos]');

    var $attr1 = this.config.$attr1;
    var $attr2 = this.config.$attr2;
    var $attr3 = this.config.$attr3;

    // considerando que o tamanho é o primeiro atributo
    if ($attr1.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute1 = true;
    }

    // considerando que a cor é o segundo atributo
    if ($attr2.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute2 = true;
    }

    // considerando que o custom é o terceiro atributo
    if ($attr3.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute3 = true;
    }

    this.config.qtdAttributes = qtdAttributes;
  },
  setDisponibility: function () {
    var _this = this;
    //console.info('setDisponibility');
    // console.info(_this.config);

    if (_this.config.qtdAttributes > 1) {
      // Para quando há o atributo 1 e o atributo 2
      if (_this.config.hasAttribute1 && _this.config.hasAttribute2) {
        // Itera todas as cores para verificar a disponibilidade
        for (var i = 0; i < _this.config.itemsAttr1.length; i++) {
          var cor = _this.config.itemsAttr1[i];
          var $cor = _this.config.$attr1.find(
            '[data-attribute-value="' + cor + '"]'
          );
          var objFind = {};
          var corAvailable = false;
          objFind[_this.config.attr1Name] = cor;

          // Busca todas as variações que contém a cor
          var results = vnda.variants.find(objFind);

          // Percorre todas as variantes com a cor
          for (var ii = 0; ii < results.length; ii++) {
            // Verifica se alguma variação tem a cor
            if (results[ii].available) {
              corAvailable = true;
            }
          }

          $cor.data('available', corAvailable);
          $cor.attr('data-available', corAvailable);

          if (corAvailable) {
            $cor.removeClass('-unavailable');
            $cor.addClass('available');
          } else {
            $cor.removeClass('available');
            $cor.addClass('-unavailable');
          }
        }
      }
    }
  },
  toggleOptionsStyle: function (_$option) {
    /*
      Define se o estilo do atributo passado por parametro é input ou dropdown
    */
    var selecao = _$option.data('selecao');
    var styleType = _$option.data('selecao-style');
    var $optionList = _$option.find('[data-attribute-value]');
    var show = true;
    var showStatusList = [];

    // console.info('atributo', selecao, styleType);

    $optionList.each(function (index, el) {
      var value = $(el).data('attribute-value');

      // console.info(value, value.length);
      if (selecao != 'cor') {
        if (value.length > 4) {
          showStatusList[index] = true;
        } else {
          showStatusList[index] = false;
        }
      } else {
        if (value.indexOf('#') < 0) {
          showStatusList[index] = true;
        } else {
          showStatusList[index] = false;
        }
      }
    });

    if (showStatusList.indexOf(true) >= 0) {
      if (styleType == 'input') {
        show = false;
      } else if (styleType == 'dropdown') {
        show = true;
      }
    } else {
      if (styleType == 'input') {
        show = true;
      } else if (styleType == 'dropdown') {
        show = false;
      }
    }

    if (!show) {
      _$option.addClass('hidden');
    }
  },
  setAttributeValue: function (_value, _$attribute) {
    var attrName = _$attribute.data('attribute-name');
    var $input = _$attribute.find(
      'input[data-attribute-name="' + attrName + '"]'
    );

    $input.val(_value);
    // console.info('setAttributeValue', _value, _$attribute, $input);
  },
  setAttributeValueSelected: function (_value, _$attribute) {
    var $selected = _$attribute.find('[data-selected]');
    $selected.html(_value);
    // console.info('setAttributeValueSelected', _value, _$attribute, $selected);
  },
  markFirstOption: function () {
    var _this = this;

    var $attr1 = this.config.$attr1;
    var $attr2 = this.config.$attr2;
    var $attr3 = this.config.$attr3;

    //console.log($attr1.find('[data-attribute-value][data-available=true]').first());
    //console.log($attr2.find('[data-attribute-value][data-available=true]').first());
    //console.log($attr3.find('[data-attribute-value][data-available=true]').first());

    // atributo com dropdown
    if (
      $attr1.find('[data-attribute-value][data-available=true]').first()
        .length > 0
    ) {
      $attr1
        .find('[data-attribute-value][data-available=true]')
        .first()
        .trigger('click');
    } else {
      $attr1.find('[data-attribute-value]').first().trigger('click');
    }

    if (
      $attr2.find('[data-attribute-value][data-available=true]').first()
        .length > 0
    ) {
      $attr2
        .find('[data-attribute-value][data-available=true]')
        .first()
        .trigger('click');
    } else {
      $attr2.find('[data-attribute-value]').first().trigger('click');
    }

    /*if ($attr3.find('[data-attribute-value][data-available=true]').first().length > 0) {
      $attr3.find('[data-attribute-value][data-available=true]').first().trigger('click');
    } else {
      $attr3.find('[data-attribute-value]').first().trigger('click');
    } */
  },
  checkFirstAttribute: function () {
    var $attr1 = this.config.$attr1;
    var attributes = Variants.config.itemsAttr1;
    for (var i = 0; i < attributes.length; i++) {
      var attribute = attributes[i];
      var attrSize = $attr1.find('[data-attribute-value="' + attribute + '"]');
      var obj = {};

      obj[Variants.config.attr1Name] = String(attribute);
      var results = vnda.variants.find(obj);
      var available = results.some((el) => el.available);

      //console.log('resultssssss', results)
      //console.log('availableeee', available)

      if (available) {
        attrSize.data('available', true);
        attrSize.attr('data-available', true);

        attrSize.removeClass('-unavailable');
        attrSize.addClass('available');
      } else {
        attrSize.data('available', false);
        attrSize.attr('data-available', false);

        attrSize.removeClass('available');
        attrSize.addClass('-unavailable');
      }
    }
  },
  getSkuAttributes: function () {
    var _this = this;
    var objFindVariant = {};
    var objVariant;

    if (_this.config.hasAttribute1) {
      var nameAttr1 = _this.config.attr1Name;
      var valueAttr1 = _this.config.$attr1
        .find('input[data-attribute-name="' + nameAttr1 + '"]')
        .val();
      objFindVariant[nameAttr1] = valueAttr1;
    }

    if (_this.config.hasAttribute2) {
      var nameAttr2 = _this.config.attr2Name;
      var valueAttr2 = _this.config.$attr2
        .find('input[data-attribute-name="' + nameAttr2 + '"]')
        .val();
      objFindVariant[nameAttr2] = valueAttr2;
    }

    if (_this.config.hasAttribute3) {
      var nameAttr3 = _this.config.attr3Name;
      var valueAttr3 = _this.config.$attr3
        .find('input[data-attribute-name="' + nameAttr3 + '"]')
        .val();
      objFindVariant[nameAttr3] = valueAttr3;
    }

    objVariant = vnda.variants.find(objFindVariant);

    //console.info('objFindVariant', objFindVariant);
    //console.info('objVariant', objVariant);

    return objVariant;
  },
  setProductDimensions: function ({ height, width, length, weight }) {
    const _this = this;

    //atualiza a dimenção dos produtos conforme o sku selecionado nas informações secundárias
    const dimensions = document.querySelector('[data-product-dimensions]');
    const heightP = dimensions.querySelector('.height p.dimension-value');
    const widthP = dimensions.querySelector('.width p.dimension-value');
    const lengthP = dimensions.querySelector('.length p.dimension-value');
    const weightP = dimensions.querySelector('.weight p.dimension-value');

    heightP.innerHTML = `${formatValue(height)} cm`;
    widthP.innerHTML = `${formatValue(width)} cm`;
    lengthP.innerHTML = `${formatValue(length)} cm`;
    weightP.innerHTML = `${formatValue(weight)} kg`;
  },
  setProductQuantity: function ({ available_quantity }) {
    // mostra uma mensagem acima do botão de compra caso o produto tenha menos de 6 produtos em estoque
    const amountLeftLabel = $('[data-amount-action] .amount-left-label');

    if (available_quantity > 0 && available_quantity <= 5) {
      amountLeftLabel[0].innerHTML = `apenas ${available_quantity} ${
        available_quantity === 1
          ? 'unidade disponível!'
          : 'unidades disponíveis!'
      }`;
      amountLeftLabel.attr('style', 'display: block;');
    } else {
      amountLeftLabel.attr('style', 'display: none;');
    }
  },
  setDiscountPercent: function (elemPrice) {
    var partialPrice = 0;
    var fullPrice = 0;
    var discount_percent = 0;

    var form = document.querySelector('[data-form-product]');
    var discountWrapper = elemPrice.querySelector(
      '.cmp-price-original-price-prefix'
    );

    if (discountWrapper) {
      var valuePrice = form.dataset.price;
      var valueSalePrice = form.dataset.sale_price;

      //soma dos valores originais
      if (valuePrice) {
        fullPrice = fullPrice + parseFloat(valuePrice);
      }

      //soma dos valos com preco promo
      if (valueSalePrice && valuePrice != valueSalePrice) {
        partialPrice = partialPrice + parseFloat(valueSalePrice);
      } else {
        partialPrice = partialPrice + parseFloat(valuePrice);
      }

      // calculo da porcentagem de desconto
      if (fullPrice != partialPrice) {
        discount_percent = ((partialPrice - fullPrice) / fullPrice) * 100;
      }

      if (discount_percent != 0) {
        discountWrapper.innerHTML = `${formatValue(discount_percent)}%`;
        discountWrapper.classList.add('visible');
      } else {
        discountWrapper.innerHTML = '';
        discountWrapper.classList.remove('visible');
      }
    }
  },
  updatePrice: function (sku) {
    var elemPrice = document.querySelectorAll(
      '.product-infos [data-init-price]'
    );
    var event = new Event('change');

    if (!elemPrice) return;

    elemPrice.forEach((el) => {
      el.setAttribute('data-sku', sku);
      el.dispatchEvent(event);

      setTimeout(() => {
        this.setDiscountPercent(el);
      }, 2000);
    });
  },
  // COMPORTAMENTO DE QUANDO O USUÁRIO SELECIONA UM ATRIBUTO
  setResultVariants: function () {
    var _this = this;
    // busca a variante
    var objVariant = _this.getSkuAttributes();

    // console.info('objVariant', objVariant);

    if (objVariant.length > 0) {
      // seta o sku da variante que o usuário selecionou
      _this.$wrapperProduct.find('input[name="sku"]').val(objVariant[0].sku);

      //atualiza preço para o wrapper de desconto
      var form = document.querySelector('[data-form-product]');

      form.dataset.price = objVariant[0].price;
      form.dataset.sale_price = objVariant[0].sale_price;

      // atualiza o preço do produto conforme a variante selecionada
      _this.updatePrice(objVariant[0].sku);

      if ($('[data-form-notify]').length > 0) {
        $('[data-form-notify] input[name="sku"]').val(objVariant[0].sku);
      }

      // verifica se a variante selecionada está disponível ou não
      if (!objVariant[0].available) {
        _this.setProdutoIndisponivel(objVariant[0]);
        _this.setProductQuantity(objVariant[0]);
        // _this.setProductDimensions(objVariant[0]);
      } else {
        _this.setProdutoDisponivel(objVariant[0]);
        _this.setProductQuantity(objVariant[0]);
        // _this.setProductDimensions(objVariant[0]);
      }
    } else {
      _this.setProdutoIndisponivel(objVariant[0]);
    }

    _this.setImagesProduct(objVariant[0] && objVariant[0]?.sku);

    if (objVariant.length > 0) {
      $attributes.find('[data-variant-selected]').html(objVariant[0].name);
    }
  },
  setProdutoIndisponivel: function (_variant) {
    var _this = this;
    var $btnComprar = _this.$wrapperProduct.find('[data-action="add-cart"]');
    var textUnavailable = $btnComprar.data('text-unavailable');

    $btnComprar.data('available', 'false');
    $btnComprar.removeClass('available');
    $btnComprar.addClass('unavailable');
    $btnComprar.html(textUnavailable);

    // AVISE-ME QUANDO CHEGAR AQUI
    if (_variant) {
      _this.setFormNotify(_variant);
    }
  },
  setFormNotify: function (_variant) {
    var height = $('[data-form-notify]')
      .find('.form-wrapper')
      .outerHeight(true);

    $('[data-form-notify]').addClass('active').css('height', height);

    setTimeout(function () {
      $(document.body).trigger('sticky_kit:recalc');
    }, 500);

    if ($('[data-form-notify]').length > 0) {
      $('[data-form-notify] input[name="sku"]').val(_variant.sku);
    }
  },
  checkCombinations: function (_value, _attributeName) {
    var $attr1 = this.config.$attr1;
    var $attr2 = this.config.$attr2;
    var $attr3 = this.config.$attr3;

    var _this = this;
    var obj = {};
    obj[_attributeName] = String(_value);
    var results = vnda.variants.find(obj);

    //console.info('checkCombinations', _attributeName, _value);
    //console.info('results combinations', results);

    // Verifica a disponibilidade dos tamanhos quando uma cor é selecionada
    if (_this.config.attr1Name == _attributeName) {
      var tamanhos = _this.config.itemsAttr2;
      var objFind = {};
      objFind[_attributeName] = String(_value);

      for (var i = 0; i < tamanhos.length; i++) {
        objFind[_this.config.attr2Name] = String(tamanhos[i]);
        var corTamanhoResults = vnda.variants.find(objFind);

        var tamanho = tamanhos[i];
        var $tamanho = $attr2.find('[data-attribute-value="' + tamanho + '"]');

        // console.info('corTamanhoResults', corTamanhoResults);

        if (corTamanhoResults.length > 0) {
          var available = corTamanhoResults.some((el) => el.available);

          $tamanho.removeClass('disable');

          if (available) {
            $tamanho.data('available', true);
            $tamanho.attr('data-available', true);

            $tamanho.removeClass('-unavailable');
            $tamanho.addClass('available');
          } else {
            $tamanho.data('available', false);
            $tamanho.attr('data-available', false);

            $tamanho.removeClass('available');
            $tamanho.addClass('-unavailable');
          }
        } else {
          $tamanho.addClass('-disable');
        }
      }
    }

    // verifica a disponibilidade do terceiro atributo quando o segundo é selecionado
    else if (_this.config.attr2Name == _attributeName) {
      var itemsAttr3 = _this.config.itemsAttr3;
      var objFind = {};
      objFind[_this.config.attr1Name] = String(
        $attr1
          .find(`[name="selected-attribute-${_this.config.attr1Name}"]`)
          .val()
      );
      objFind[_this.config.attr2Name] = String(_value);

      // console.log('objFind', objFind);

      for (var i = 0; i < itemsAttr3.length; i++) {
        objFind[_this.config.attr3Name] = String(itemsAttr3[i]);
        var AllAttrResults = vnda.variants.find(objFind);

        var selected = itemsAttr3[i];
        var $attr3El = $attr3.find('[data-attribute-value="' + selected + '"]');

        // console.info('AllAttrResults', AllAttrResults);

        if (AllAttrResults.length > 0) {
          var variantResult = AllAttrResults[0];
          // console.log(variantResult);
          $attr3El.removeClass('disable');

          if (variantResult.available) {
            $attr3El.data('available', true);
            $attr3El.attr('data-available', true);

            $attr3El.removeClass('unavailable');
            $attr3El.addClass('available');
          } else {
            $attr3El.data('available', false);
            $attr3El.attr('data-available', false);

            $attr3El.removeClass('available');
            $attr3El.addClass('unavailable');
          }
        } else {
          $attr3El.addClass('disable');
        }
      }
    }
  },
  setProdutoDisponivel: function () {
    var _this = this;
    var $btnComprar = _this.$wrapperProduct.find('[data-action="add-cart"]');
    var textAvailable = $btnComprar.data('text-available');

    $btnComprar.data('available', 'true');
    $btnComprar.removeClass('unavailable');
    $btnComprar.addClass('available');
    $btnComprar.html(textAvailable);

    $('[data-form-notify]').removeClass('active').css('height', 0);
  },
  /* 
    Exibe as imagens que contém o sku passado por parâmetro
  */
  setImagesProduct: function (_sku = '') {
    var $mainImages = $('[data-section-product]').find(
      '[data-product-images] [data-main-slider]'
    );
    var $thumbsImages = $('[data-section-product]').find(
      '[data-product-images] [data-slider-thumbs]'
    );
    var slideProduct = window.sliderProduct[0];
    var $imagesWithoutSkus = $mainImages.find('[data-skus-image=","]');
    var $thumbsWithoutSkus = $thumbsImages.find('[data-skus-image=","]');

    // console.info($mainImages.find('[data-skus-image*="' + _sku + ',"]'));
    // console.info('[data-skus-image*="' + _sku + '"]');

    // Esconde as imagens que não contém o sku
    $mainImages
      .find('[data-image][data-skus-image]')
      .removeClass('active')
      .addClass('inactive');

    $thumbsImages
      .find('[data-image-thumb][data-skus-image]')
      .removeClass('active')
      .addClass('inactive');

    // Mostra as imagens que contém o sku
    $mainImages
      .find('[data-image][data-skus-image*="' + _sku + ',"]')
      .addClass('active')
      .removeClass('inactive');

    $thumbsImages
      .find('[data-image-thumb][data-skus-image*="' + _sku + ',"]')
      .addClass('active')
      .removeClass('inactive');

    // As imagens sem skus selecionados são exibidas sempre
    $imagesWithoutSkus.removeClass('inactive').addClass('active');
    $thumbsWithoutSkus.removeClass('inactive').addClass('active');

    slideProduct.slideTo(
      $('[data-image-thumb].active').index('[data-image-thumb]:visible')
    );
  },
  execActionAttr: function (_attrName, _valueSelected) {
    var _this = this;

    if (_this.config.attr1Name == _attrName) {
      if (typeof attr1Action == 'function') {
        attr1Action(_valueSelected);
      }
    } else if (_this.config.attr2Name == _attrName) {
      if (typeof attr2Action == 'function') {
        attr2Action(_valueSelected);
      }
    } else if (_this.config.attr3Name == _attrName) {
      if (typeof attr3Action == 'function') {
        attr3Action(_valueSelected);
      }
    }
  },
  init: function () {
    var _this = this;

    $attributes.on(
      'click',
      '[data-variants-type="default-shop"]:not(.hidden) [data-attribute-value]',
      function (event) {
        if ($(this).is('a')) {
          event.preventDefault();
        }

        var $wrapperAttribute = $(this).closest(
          '[data-variants-type="default-shop"]'
        );

        var selecao = $wrapperAttribute.data('selecao');
        var selecaoStyle = $wrapperAttribute.data('selecao-style');
        var attrName = $wrapperAttribute.data('attribute-name');
        var value = $(this).data('attribute-value');

        // console.info('selecao value', selecao, attrName, value);

        _this.setAttributeValue(value, $wrapperAttribute);
        _this.setAttributeValueSelected(value, $wrapperAttribute);

        _this.checkCombinations(value, attrName);
        _this.execActionAttr(attrName, value);

        _this.setResultVariants();
      }
    );

    if (_this.qtdAttributes == 0) {
      var variant = vnda.variants.all()[0];

      if (!variant.available) {
        _this.setProdutoIndisponivel(variant);
      } else {
        _this.setProdutoDisponivel(variant);
      }
    }

    _this.setConfigDefault();
    _this.setQtdAttributes();
    _this.setDisponibility();
    _this.checkFirstAttribute();
    _this.markFirstOption();
  },
};

function attr1Action(_valueSelected) {
  var $attr1 = Variants.config.$attr1;
  var $attr2 = Variants.config.$attr2;
  var $attr3 = Variants.config.$attr3;

  //console.log($attr1.find('[data-attribute-value][data-available=true]').first());
  //console.log($attr2.find('[data-attribute-value][data-available=true]').first());
  //console.log($attr3.find('[data-attribute-value][data-available=true]').first());

  if (
    $attr2
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first().length > 0
  ) {
    //console.log('THIS', $attr2.find('[data-attribute-value][data-available=true]:not(.disable)').first())
    $attr2
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first()
      .trigger('click');
  } else if (
    $attr2.find('[data-attribute-value][data-available=true]').first().length >
    0
  ) {
    $attr2
      .find('[data-attribute-value][data-available=true]')
      .first()
      .trigger('click');
  } else {
    $attr2.find('[data-attribute-value]').first().trigger('click');
  }
}

function attr2Action(_valueSelected) {
  var $attr1 = Variants.config.$attr1;
  var $attr2 = Variants.config.$attr2;
  var $attr3 = Variants.config.$attr3;

  //console.log($attr1.find('[data-attribute-value][data-available=true]').first());
  //console.log($attr2.find('[data-attribute-value][data-available=true]').first());
  //console.log($attr3.find('[data-attribute-value][data-available=true]').first());

  if (
    $attr3
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first().length > 0
  ) {
    //console.log('THIS', $attr3.find('[data-attribute-value][data-available=true]:not(.disable)').first())
    $attr3
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first()
      .trigger('click');
  } else if (
    $attr3.find('[data-attribute-value][data-available=true]').first().length >
    0
  ) {
    $attr3
      .find('[data-attribute-value][data-available=true]')
      .first()
      .trigger('click');
  } else {
    $attr3.find('[data-attribute-value]').first().trigger('click');
  }
}

export default Variants;
