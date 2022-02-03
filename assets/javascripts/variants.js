window.$attributes = $('[data-product-attributes]');
window.variants = {
  $wrapperProduct: $(store.config.selectorWrapperProduct),
  config: {
    $attr1: '',
    attr1Name: '',
    $attr2: '',
    attr2Name: '',
    $attr3: '',
    attr3Name: '',
    qtdAttributes: 0,
    hasAttribute1: false,
    hasAttribute2: false,
    hasAttribute3: false,
  },
  setConfigDefault: function () {
    var _this = this;

    var $attr1 = $attributes.find('[data-attribute="1"]:not(.hidden)');
    var $attr2 = $attributes.find('[data-attribute="2"]:not(.hidden)');
    var $attr3 = $attributes.find('[data-attribute="3"]:not(.hidden)');

    var itensAttr1 = '';
    var itensAttr2 = '';
    var itensAttr3 = '';

    if ($attr1.length > 0) {
      itensAttr1 = $attr1.data('items');
      itensAttr1 = itensAttr1.split(' // ');
    }

    if ($attr2.length > 0) {
      itensAttr2 = $attr2.data('items');
      itensAttr2 = itensAttr2.split(' // ');
    }

    if ($attr3.length > 0) {
      itensAttr3 = $attr3.data('items');
      itensAttr3 = itensAttr3.split(' // ');
    }

    $.extend(true, _this.config, {
      $attr1: $attr1,
      attr1Name: $attr1.data('attribute-name'),
      itemsAttr1: itensAttr1,
      $attr2: $attr2,
      attr2Name: $attr2.data('attribute-name'),
      itemsAttr2: itensAttr2,
      $attr3: $attr3,
      attr3Name: $attr3.data('attribute-name'),
      itemsAttr3: itensAttr3,
    });
  },
  setQtdAttributes: function () {
    var qtdAttributes = 0;

    var $input = $attributes.find('[data-quantidade-atributos]');

    var $attr1 = this.config.$attr1;
    var $attr2 = this.config.$attr2;
    var $attr3 = this.config.$attr3;

    if ($attr1.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute1 = true;
    }

    if ($attr2.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute2 = true;
    }

    if ($attr3.length > 0) {
      qtdAttributes++;
      this.config.hasAttribute3 = true;
    }

    this.config.qtdAttributes = qtdAttributes;
  },
  setDisponibility: function () {
    var _this = this;

    if (_this.config.qtdAttributes > 1) {
      if (_this.config.hasAttribute1 && _this.config.hasAttribute2) {
        for (var i = 0; i < _this.config.itemsAttr1.length; i++) {
          var cor = _this.config.itemsAttr1[i];
          var $cor = _this.config.$attr1.find(
            '[data-attribute-value="' + cor + '"]'
          );
          var objFind = {};
          var corAvailable = false;
          objFind[_this.config.attr1Name] = cor;

          var results = vnda.variants.find(objFind);

          for (var ii = 0; ii < results.length; ii++) {
            if (results[ii].available) {
              corAvailable = true;
            }
          }

          $cor.data('available', corAvailable);
          $cor.attr('data-available', corAvailable);

          if (corAvailable) {
            $cor.removeClass('unavailable');
            $cor.addClass('available');
          } else {
            $cor.removeClass('available');
            $cor.addClass('unavailable');
          }
        }
      }
    }
  },
  toggleOptionsStyle: function (_$option) {
    var selecao = _$option.data('selecao');
    var styleType = _$option.data('selecao-style');
    var $optionList = _$option.find('[data-attribute-value]');
    var show = true;
    var showStatusList = [];

    $optionList.each(function (index, el) {
      var value = $(el).data('attribute-value');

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
  },
  setAttributeValueSelected: function (_value, _$attribute) {
    var $selected = _$attribute.find('[data-selected]');
    $selected.html(_value);
  },
  markFirstOption: function () {
    var _this = this;

    var $attr1 = this.config.$attr1;
    var $attr2 = this.config.$attr2;
    var $attr3 = this.config.$attr3;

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
  },
  checkFirstAttribute: function () {
    var attributes = variants.config.itemsAttr1;
    for (var i = 0; i < attributes.length; i++) {
      var attribute = attributes[i];
      var attrSize = $('[data-attribute-value="' + attribute + '"]');
      var obj = {};

      obj[variants.config.attr1Name] = String(attribute);
      var results = vnda.variants.find(obj);
      var available = results.some((el) => el.available);

      if (available) {
        attrSize.data('available', true);
        attrSize.attr('data-available', true);

        attrSize.removeClass('unavailable');
        attrSize.addClass('available');
      } else {
        attrSize.data('available', false);
        attrSize.attr('data-available', false);

        attrSize.removeClass('available');
        attrSize.addClass('unavailable');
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

    return objVariant;
  },
  updatePrice: function (sku) {
    componentPrice[$('[data-id-product]').data('id-product')].changePrice(sku);
  },
  setResultVariants: function () {
    var _this = this;
    var objVariant = _this.getSkuAttributes();


    if (objVariant.length > 0) {
      _this.$wrapperProduct.find('input[name="sku"]').val(objVariant[0].sku);

      _this.updatePrice(objVariant[0].sku);

      if ($('[data-form-notify]').length > 0) {
        $('[data-form-notify] input[name="sku"]').val(objVariant[0].sku);
      }

      if (!objVariant[0].available) {
        _this.setProdutoIndisponivel(objVariant[0]);
      } else {
        _this.setProdutoDisponivel(objVariant[0]);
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
    var $btnComprar = _this.$wrapperProduct.find(store.config.selectorBtnBuy);
    var textUnavailable = $btnComprar.data('text-unavailable');

    $btnComprar.data('available', 'false');
    $btnComprar.removeClass('available');
    $btnComprar.addClass('unavailable');
    $btnComprar.html(textUnavailable);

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
    var _this = this;
    var obj = {};
    obj[_attributeName] = String(_value);
    var results = vnda.variants.find(obj);

    if (_this.config.attr1Name == _attributeName) {
      var tamanhos = _this.config.itemsAttr2;
      var objFind = {};
      objFind[_attributeName] = String(_value);

      for (var i = 0; i < tamanhos.length; i++) {
        objFind[_this.config.attr2Name] = String(tamanhos[i]);
        var corTamanhoResults = vnda.variants.find(objFind);

        var tamanho = tamanhos[i];
        var $tamanho = $('[data-attribute-value="' + tamanho + '"]');

        if (corTamanhoResults.length > 0) {
          var available = corTamanhoResults.some((el) => el.available);

          $tamanho.removeClass('disable');

          if (available) {
            $tamanho.data('available', true);
            $tamanho.attr('data-available', true);

            $tamanho.removeClass('unavailable');
            $tamanho.addClass('available');
          } else {
            $tamanho.data('available', false);
            $tamanho.attr('data-available', false);

            $tamanho.removeClass('available');
            $tamanho.addClass('unavailable');
          }
        } else {
          $tamanho.addClass('disable');
        }
      }
    }
    else if (_this.config.attr2Name == _attributeName) {
      var itemsAttr3 = _this.config.itemsAttr3;
      var objFind = {};
      objFind[_this.config.attr1Name] = String(
        $(`[name="selected-attribute-${_this.config.attr1Name}"]`).val()
      );
      objFind[_this.config.attr2Name] = String(_value);


      for (var i = 0; i < itemsAttr3.length; i++) {
        objFind[_this.config.attr3Name] = String(itemsAttr3[i]);
        var AllAttrResults = vnda.variants.find(objFind);

        var selected = itemsAttr3[i];
        var $attr3El = $('[data-attribute-value="' + selected + '"]');


        if (AllAttrResults.length > 0) {
          var variantResult = AllAttrResults[0];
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
    var $btnComprar = _this.$wrapperProduct.find(store.config.selectorBtnBuy);
    var textAvailable = $btnComprar.data('text-available');

    $btnComprar.data('available', 'true');
    $btnComprar.removeClass('unavailable');
    $btnComprar.addClass('available');
    $btnComprar.html(textAvailable);

    $('[data-form-notify]').removeClass('active').css('height', 0);
  },
  setImagesProduct: function (_sku = '') {
    var $mainImages = template_store.product.$sliderProduct;
    var $thumbsImages = template_store.product.$thumbsProduct;
    var slideProduct = template_store.product.sliderProduct[0];
    var $imagesWithoutSkus = $mainImages.find('[data-skus-image=","]');
    var $thumbsWithoutSkus = $thumbsImages.find('[data-skus-image=","]');

    $mainImages
      .find('[data-image][data-skus-image]')
      .removeClass('active')
      .addClass('inactive');

    $thumbsImages
      .find('[data-image-thumb][data-skus-image]')
      .removeClass('active')
      .addClass('inactive');

    $mainImages
      .find('[data-image][data-skus-image*="' + _sku + ',"]')
      .addClass('active')
      .removeClass('inactive');

    $thumbsImages
      .find('[data-image-thumb][data-skus-image*="' + _sku + ',"]')
      .addClass('active')
      .removeClass('inactive');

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
      '[data-prod-option]:not(.hidden) [data-attribute-value]',
      function (event) {
        if ($(this).is('a')) {
          event.preventDefault();
        }

        var $wrapperAttribute = $(this).closest('[data-prod-option]');

        var selecao = $wrapperAttribute.data('selecao');
        var selecaoStyle = $wrapperAttribute.data('selecao-style');
        var attrName = $wrapperAttribute.data('attribute-name');
        var value = $(this).data('attribute-value');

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
  var $attr1 = variants.config.$attr1;
  var $attr2 = variants.config.$attr2;
  var $attr3 = variants.config.$attr3;

  if (
    $attr2
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first().length > 0
  ) {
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
  var $attr1 = variants.config.$attr1;
  var $attr2 = variants.config.$attr2;
  var $attr3 = variants.config.$attr3;

  if (
    $attr3
      .find('[data-attribute-value][data-available=true]:not(.disable)')
      .first().length > 0
  ) {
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

$(function () {
  if (page == 'product') {
    variants.init();
  }
});
