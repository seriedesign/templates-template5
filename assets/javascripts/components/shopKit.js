import { formatMoney, formatValue } from '../components/utilities';
import Store from '../components/store';

const ShopKit = {
  findVariant: function (properties, variant_list) {
    return variant_list.filter(function (variant) {
      var match = true;
      for (var property_key in properties) {
        var property1 = variant.properties['property1'];
        var property2 = variant.properties['property2'];
        var property3 = variant.properties['property3'];

        // console.log('findVariant', property1, property2, property_key, variant_list)

        if (property1 && property_key === property1.name) {
          var desired_property = property1.value;
        } else if (property2 && property_key === property2.name) {
          var desired_property = property2.value;
        } else if (property3 && property_key === property3.name) {
          var desired_property = property3.value;
        }

        if (desired_property !== properties[property_key]) {
          match = false;
        }

        // console.log(match)
      }
      return match;
    });
  },
  updatePrice: function (form) {
    var elemPrice = form.querySelector('[data-init-price]');
    var sku = form.querySelector(
      '[data-product-attributes-kit] input[name="sku"]'
    ).value;
    var event = new Event('change');

    if (!sku) return;
    elemPrice.setAttribute('data-sku', sku);
    elemPrice.dispatchEvent(event);
  },
  updateKitPrice: function () {
    var productBlock = document.querySelectorAll('[data-product-kit]');
    var partialPrice = 0;
    var fullPrice = 0;
    var discount_percent = 0;

    productBlock.forEach((block, index) => {
      var priceWrapper = document.querySelector('.price-wrapper .price');
      var form = block.querySelector('[data-form-product]');
      var discountWrapper = document.querySelector(
        '.discount-wrapper .discount-percent'
      );
      var originalPriceWrapper = document.querySelector(
        '.discount-wrapper .original-price'
      );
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
        originalPriceWrapper.innerHTML = formatMoney(fullPrice);
        priceWrapper.innerHTML = formatMoney(partialPrice);
      } else {
        discountWrapper.innerHTML = '';
        originalPriceWrapper.innerHTML = '';
        priceWrapper.innerHTML = formatMoney(partialPrice);
      }
    });
  },

  handleKitAttributes: function () {
    var _this = this;

    $(document).on(
      'change',
      '[data-product-attributes-kit] .input',
      function (event) {
        event.preventDefault();

        let form = event.target.closest('form');
        let productWrapper = event.target.closest('[data-product-kit]');
        let inputs = Array.from(form.querySelectorAll('input:checked'));
        let productId = form.dataset.productId;

        let attributes = inputs.reduce(
          (map, input) => ({
            ...map,
            [input.name]: input.value,
          }),
          {}
        );

        let variant = _this.findVariant(
          attributes,
          listVariantsProducts['productId' + productId]
        );
        let boxMessage = form.querySelector('.msg-response .msg');

        boxMessage.innerHTML = '';
        form.querySelector('[name=sku]').setAttribute('value', '');

        if (variant.length == 1) {
          form
            .querySelector('[name=sku]')
            .setAttribute('value', variant[0].sku);

          //set price block
          form.dataset.price = variant[0].price;
          form.dataset.sale_price = variant[0].sale_price;

          _this.updateKitPrice();
        } else if (variant.length > 1) {
          boxMessage.innerHTML = 'Selecione +1 atributo';
        }

        _this.updatePrice(form);
      }
    );

    $(document).on('submit', '[data-form-product]', function (event) {
      event.preventDefault();

      var $form = $(this);
      var $parent = $form.closest('[data-form-product]');

      var respValidated = Store.validateFormProduct($form);
      var $boxResponse = $parent.find('.msg-response');

      if (respValidated.validated) {
        Store.addItem(
          $form,
          $parent,
          function (_$form, _typeResult, _result, _$boxResponse) {
            // console.log(_typeResult);
            Store.addItemResult(_$form, _typeResult, _result, _$boxResponse);
          }
        );
      } else {
        //console.info('não foi');
        Store.setRespValidateProduct(respValidated, $form, $boxResponse);
      }
    });
  },
  handleKit: function () {
    var _this = this;

    $(window).on('load', function (event) {
      event.preventDefault();

      // handle attributes first item check
      var $kit_body = document.querySelectorAll('[data-product-kit]');

      $($kit_body).each((index, $kit_shop) => {
        var $attributes = $($kit_shop).find('[data-product-attributes-kit]');

        var $attr1 = $attributes.find('[data-attribute="1"]:not(.hidden)');
        var $attr2 = $attributes.find('[data-attribute="2"]:not(.hidden)');
        var $attr3 = $attributes.find('[data-attribute="3"]:not(.hidden)');

        if ($attr1) {
          $attr1.find('[data-attribute-value]').first().trigger('click');
        }
        if ($attr2) {
          $attr2.find('[data-attribute-value]').first().trigger('click');
        }
        if ($attr3) {
          $attr3.find('[data-attribute-value]').first().trigger('click');
        }
      });

      // handle initial price sum
    });

    //handle add items kit
    $(document).on('submit', '[data-form-product-kit]', function (event) {
      event.preventDefault();

      var $form = $(this);
      var $parent = $form.closest('[data-kit-body]');

      var $btnComprar = $parent.find('[data-kit-button]');

      var respValidated = Store.validateFormProduct($form);
      var $boxResponse = $parent.find('.resp-validate');
      var attributesCount = document.querySelectorAll('[data-product-kit]');

      if (respValidated.validated && attributesCount.length > 0) {
        Store.addItemKit(
          document.querySelectorAll('[data-product-kit]'),
          $parent
        );
      } else {
        Store.setRespValidateProduct(respValidated, $form, $boxResponse);
      }
    });

    // handle form submit kit
    $('[data-kit-button]').on('click', function (e) {
      e.preventDefault();

      var $kit_body = $(this).parent().closest('[data-kit-body]');
      var $kit_products = $kit_body.find('[data-form-product-kit]');
      $kit_products.trigger('submit');
    });
  },

  init: function () {
    this.handleKit();
    this.handleKitAttributes();
  },
};

export default ShopKit;
