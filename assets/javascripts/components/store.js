import CartDrawer from '../common/cartDrawer';
import { serializeArray } from './utilities';

const Store = {
  openCartDrawer: true,
  openCartDrawerMobile: true,

  addItem: async function (form, parent, callback) {
    var _this = this;

    var btnComprar = parent.querySelector('[data-action="add-cart"]');
    var urlAdd = '/carrinho/adicionar';
    var urlUpdate = '/carrinho';
    var url = urlAdd;

    var form = serializeArray(form);
    var boxResponse = parent.querySelector(
      '[data-form-product] .msg-response:not(.resp-validate)'
    );

    //console.info('addItem');
    //console.info('addItem', _$form.serializeArray());

    if (!btnComprar.hasClass('-adding')) {
      $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        data: form,
        beforeSend: function () {
          btnComprar.addClass('-adding');
        },
      })
        .done(function (resp) {
          console.log('success');
          console.info(resp);

          if (typeof callback == 'function') {
            callback(form, 'produto-adicionado', resp, boxResponse);
          } else {
            _this.addItemResult(form, 'produto-adicionado', resp, boxResponse);
          }
        })
        .fail(function (resp) {
          console.log('error');
          console.error(resp);
          console.error(resp.responseText);
          console.error(resp.responseText.error);

          if (typeof callback == 'function') {
            callback(form, 'erro-adicionar', resp, boxResponse);
          } else {
            addItemResult(form, 'erro-adicionar', resp, boxResponse);
          }
        })
        .always(function () {
          //console.log("complete");
          btnComprar.removeClass('-adding');
        });
    }
  },
  deleteItem: async function (_itemId, _$item, removeItemResult) {
    var _this = this;

    if (!_$item.hasClass('removing')) {
      await $.ajax({
        url: '/carrinho',
        type: 'POST',
        dataType: 'json',
        data: {
          _method: 'delete',
          item_id: _itemId,
        },
        beforeSend: function () {
          _$item.addClass('removing');
        },
      })
        .done(function (_cart) {
          // console.log('success');

          if ($('body').width() > 768) {
            if (_this.openCartDrawer) {
              CartDrawer.updateCartCount(_cart);
            }
          } else {
            if (_this.openCartDrawerMobile) {
              CartDrawer.updateCartCount(_cart);
            }
          }

          if (typeof removeItemResult == 'function') {
            removeItemResult(_$item, _cart);
          }
        })
        .fail(function (error) {
          // console.log('erro ao remover', error.responseText);
        })
        .always(function () {
          _$item.removeClass('removing');
        });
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
  addItemResult: function (_$form, _typeResult, _result, _$boxResponse) {
    const _this = this;

    if (_typeResult == 'produto-adicionado') {
      var $btnComprar = _$form.find('[data-action="add-cart"]');

      $btnComprar.addClass('success');

      setTimeout(function () {
        // _$form.find('.msg-response').slideUp(350);
        $btnComprar
          .removeClass('success')
          .html($btnComprar.data('text-available'));
      }, 3500);

      CartDrawer.updateCartCount(_result.items_count);

      if ($('body').width() > 768) {
        if (_this.openCartDrawer) {
          CartDrawer.show();
        } else {
          setTimeout(() => {
            window.location.href = urlCart;
          }, 150);
        }
      } else {
        if (_this.openCartDrawerMobile) {
          CartDrawer.show();
        } else {
          setTimeout(() => {
            window.location.href = urlCart;
          }, 150);
        }
      }

      // Verifica se há popup de compra rápida ativo. Se tiver, fecha ele, retirar ou comentar se não for utilizado
      const popupPurchase = document.querySelector('[data-popup-purchase]');
      if (popupPurchase != null) {
        if (popupPurchase.classList.contains('-active'))
          popupPurchase.querySelector('[data-close-popup-purchase]').click();
      }
    } else if (_typeResult == 'erro-adicionar') {
      var errorText = JSON.parse(_result.responseText);

      if (typeof _$boxResponse != 'undefined' && _$boxResponse.length > 0) {
        $('html,body').animate(
          {
            scrollTop: _$boxResponse.offset().top,
          },
          '250'
        );

        console.info(errorText);

        _$boxResponse.addClass('error');
        _$boxResponse.removeClass('success');

        _$boxResponse.find('span').html(errorText.error);
        _$boxResponse.slideDown(350);

        setTimeout(function () {
          _$boxResponse.slideUp(350);
        }, 3500);
      }
    }
  },
};

export default Store;
