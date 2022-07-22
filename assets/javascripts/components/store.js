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

    var formData = serializeArray(form);
    var boxResponse = parent.querySelector(
      '[data-form-product] .msg-response:not(.resp-validate)'
    );

    console.info('addItem');
    console.info('addItem', formData);

    if (!btnComprar.classList.contains('-adding')) {
      $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        data: formData,
        beforeSend: function () {
          btnComprar.classList.add('-adding');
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
          btnComprar.classList.remove('-adding');
        });
    }
  },
  deleteItem: async function (itemId, item, removeItemResult) {
    var _this = this;

    if (!item.classList.conatins('-removing')) {
      await $.ajax({
        url: '/carrinho',
        type: 'POST',
        dataType: 'json',
        data: {
          _method: 'delete',
          item_id: itemId,
        },
        beforeSend: function () {
          item.classList.add('-removing');
        },
      })
        .done(function (_cart) {
          console.log('success');

          if (window.innerWidth > 768) {
            if (_this.openCartDrawer) {
              CartDrawer.updateCartCount(_cart);
            }
          } else {
            if (_this.openCartDrawerMobile) {
              CartDrawer.updateCartCount(_cart);
            }
          }

          if (typeof removeItemResult == 'function') {
            removeItemResult(item, cart);
          }
        })
        .fail(function (error) {
          // console.log('erro ao remover', error.responseText);
        })
        .always(function () {
          item.classList.remove('-removing');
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
  addItemResult: function (form, typeResult, result, boxResponse) {
    const _this = this;

    console.log(form);

    if (typeResult == 'produto-adicionado') {
      var btnComprar = form.querySelector('[data-action="add-cart"]');

      btnComprar.classList.add('success');

      setTimeout(function () {
        btnComprar.classList.remove('success');
        btnComprar.innerHTML = btnComprar.dataset.textAvailable;
      }, 3500);

      CartDrawer.updateCartCount(result.items_count);

      if (window.innerWidth > 768) {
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
        if (popupPurchase.classList.contains('-active')) {
          popupPurchase.querySelector('[data-close-popup-purchase]').click();
        }
      }
    } else if (typeResult == 'erro-adicionar') {
      var errorText = JSON.parse(result.responseText);

      if (typeof boxResponse != 'undefined' && boxResponse.length > 0) {
        window.scrollTo({
          top: boxResponse.offsetTop,
          behavior: 'smooth',
        });

        console.info(errorText);

        boxResponse.classList.add('error');
        boxResponse.classList.remove('success');

        boxResponse.querySelector('span').innerHTML = errorText.error;
      }
    }
  },
};

export default Store;
