var $window = $(window);
var $body = $('body');
var $header = $('#header');
var $wrapper = $('#wrapper');
var spaceToHeaderFixed;
var language = $('html').attr('lang');
var timeTransitionDefault = 350;
var texts = [];

window.page = $body.data('page');

texts['pt-BR'] = {
  quantity: 'quantidade',
  price: 'preço',
  cart_empty: 'O seu carrinho está vazio',
  go_product: 'Ir para a página do produto',
  btn_edit_cart: 'Editar pedido',
  btn_checkout: 'Finalizar pedido',
  btn_success: 'Adicionado!',
  errorsTxt: {
    withoutSku: 'Selecione um atributo para o produto',
  },
};

function getText(key, subKey) {
  if (typeof subKey == 'undefined') {
    return texts[language][key];
  } else {
    return texts[language][key][subKey];
  }
}

window.store = {
  config: {
    // Seletor do botão de comprar
    selectorBtnBuy: '[data-action="add-cart"]',
    // Seletor do elemento que engloba um produto
    selectorWrapperProduct: '[data-box-produto]',
    selectorFormProduct: '[data-form-product]',
    // Se a store tem versão internacional ou não
    hasInternacionalVersion: false,
    errorsTxt: {
      withoutSku: getText('errorsTxt', 'withoutSku'),
    },
    // configuração de comportamento ao add um produto
    addToCartOpenCartpopup: true,
    addToCartOpenCartpopupMobile: true,
    cartCount: {
      selector: '[data-cart-count]',
      attr: '[data-cart-count-attr]',
      text: '[data-cart-item-text]',
      textLabel: '[data-cart-item-text-label]',
    },
    priceProds: {
      selector: '[data-update-price]',
      attr: 'update-price',
    },
  },
  formatMoney: function (value) {
    // FORMATA UM VALOR
    return (
      'R$ ' +
      value
        .toFixed(2)
        .replace('.', ',')
        .replace(/(\d)(?=(\d{3})+\,)/g, '$1.')
    );
  },
  validateQuantity: function (_val) {
    // VALIDA SE A QUANTIDADE INFORMADA É UM NÚMERO
    if (!isNaN(_val)) {
      if (parseInt(_val) > 0) {
        return true;
      }
    }

    return false;
  },
  getClearNumber: function (_val) {
    // RETORNA UM NÚMERO LIMPO COMO INT
    if (!isNaN(_val)) {
      clearNumber = parseInt(_val);

      return clearNumber;
    }

    return false;
  },
  validateFormProduct: function (_$form) {
    // VALIDA O FORM DE PRODUTO PARA VER SE O PRODUTO PODE SER ADICIONADO
    var $parent = _$form.closest('[data-box-produto]');
    var $btnComprar = _$form.find('[data-action="add-cart"]');
    var validated = true;
    var errorsTxt = [];

    if ($btnComprar.data('available') == 'false') {
      validated = false;
      errorsTxt.push('');
    } else {
      //  verifica se o sku foi selecionado
      if (_$form.find('[name="sku"]').val() == '') {
        validated = false;
        errorsTxt.push('Selecione um atributo para o produto');
      }

      //  verifica se a quantidade é válida
      //console.log(_$form.find('input[name="quantity"]').val());
      if (_$form.find('input[name="quantity"]').val() <= 0) {
        //console.log("qtd invalida");
        validated = false;
        errorsTxt.push('Quantidade indisponível');
      }
    }

    return { validated: validated, errors: errorsTxt };
  },
  setRespValidateProduct: function (_resp, _$form, _$boxResponse) {
    // var $boxResult = _$form.find('.resp-validate');
    var $boxResult = _$boxResponse;
    var htmlErrors = '';

    if (_resp.validated) {
      $boxResult.empty();
    } else {
      for (var i = _resp.errors.length - 1; i >= 0; i--) {
        htmlErrors += '<span class="msg error">' + _resp.errors[i] + '</span>';
      }

      $boxResult.html(htmlErrors);

      $('html,body').animate(
        {
          scrollTop: $boxResult.offset().top + 100,
        },
        '250'
      );
    }
  },
  addItemResultDefault: function (_$form, _typeResult, _result, _$boxResponse) {
    var _this = this;
    if (_typeResult == 'produto-adicionado') {
      var $btnComprar = _$form.find(_this.config.selectorBtnBuy);

      //console.log("addItemResultDefault");

      $btnComprar.addClass('success').html('Produto adicionado!');

      setTimeout(function () {
        // _$form.find('.msg-response').slideUp(350);
        $btnComprar
          .removeClass('success')
          .html($btnComprar.data('text-available'));
      }, 3500);

      setTimeout(function () {
        window.location.href = '/carrinho';
      }, 150);
    } else if (_typeResult == 'erro-adicionar') {
      var errorText = JSON.parse(_result.responseText);

      if (typeof _$boxResponse != 'undefined' && _$boxResponse.length > 0) {
        $('html,body').animate(
          {
            scrollTop: _$boxResponse.offset().top,
          },
          '250'
        );

        //console.info(errorText);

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
  addItem: function (_$form, _$parent, addItemResult) {
    var _this = this;
    var $btnComprar = _$parent.find('[data-action="add-cart"]');
    var urlAdd = '/carrinho/adicionar';
    var urlUpdate = '/carrinho';
    var url = urlAdd;
    var form = _$form.serialize();
    var $boxResponse = _$parent.find(
      '[data-form-product] .msg-response:not(.resp-validate)'
    );

    //console.info('addItem');
    //console.info('addItem', _$form.serializeArray());

    if (!$btnComprar.hasClass('adding')) {
      $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        data: form,
        beforeSend: function () {
          $btnComprar.addClass('adding');
        },
      })
        .done(function (resp) {
          console.log('success');
          console.info(resp);

          if (typeof addItemResult == 'function') {
            addItemResult(_$form, 'produto-adicionado', resp, $boxResponse);
          } else {
            _this.addItemResultDefault(
              _$form,
              'produto-adicionado',
              resp.items_count,
              $boxResponse
            );
          }
        })
        .fail(function (resp) {
          //console.log("error");
          //console.error(resp);
          //console.error(resp.responseText);
          //console.error(resp.responseText.error);

          if (typeof addItemResult == 'function') {
            addItemResult(_$form, 'erro-adicionar', resp, $boxResponse);
          } else {
            _this.addItemResultDefault(
              _$form,
              'erro-adicionar',
              resp,
              $boxResponse
            );
          }
        })
        .always(function () {
          //console.log("complete");
          $btnComprar.removeClass('adding');
        });
    }
  },
  deleteItem: function (_itemId, _$item, removeItemResult) {
    var _this = this;

    if (!_$item.hasClass('removing')) {
      $.ajax({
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
          //console.log("success");

          if (typeof removeItemResult == 'function') {
            removeItemResult(_$item, _cart);
          }
        })
        .fail(function (error) {
          //console.log("erro ao remover", error.responseText);
        })
        .always(function () {
          _$item.removeClass('removing');
        });
    }
  },
  setMsgResponse: function (_msg, _type, _$parent) {
    /*
      O tipo pode conter um dos 3 valores: success, warning, error ou CLEAR.
      O type CLEAR limpa as mensagens e faz sumir a mensagem
    */

    // Verifica se não há mais de uma mensagem
    // caso tenha, gera um html para cada mensagem
    if (Array.isArray(_msg)) {
      var msgArr = _msg;
      _msg = '';
      for (var i = msgArr.length - 1; i >= 0; i--) {
        _msg += '<span class="msg error">' + msgArr[i] + '</span>';
      }
    }

    _$parent
      .find('[data-msg-return]')
      .removeClass('success')
      .removeClass('warning')
      .removeClass('error');

    _$parent.find('[data-msg-return] [data-msg]').empty();

    if (_type != 'clear') {
      _$parent.find('[data-msg-return]').addClass(_type);
      _$parent.find('[data-msg-return] [data-msg]').html(_msg);
    }
  },
  updateCartCount: function (_itemsCount) {
    var _this = this;

    // $(_this.cartCount.selector).empty().text(_itemsCount);

    $(_this.config.cartCount.attr).data('cart-count-attr', _itemsCount);
    $(_this.config.cartCount.attr).attr('data-cart-count-attr', _itemsCount);

    $(_this.config.cartCount.attr).html(_itemsCount);
    $(_this.config.cartCount.text).html(_itemsCount);
    $(_this.config.cartCount.textLabel).html(
      _itemsCount > 1 ? 'itens' : 'item'
    );

    if (_itemsCount > 0) {
      $('[data-cart-body]').parent().addClass('active');
    } else {
      $('[data-cart-body]').parent().removeClass('active');
    }
  },
  getCartCount: function () {
    async function getCartItens() {
      let itens;

      try {
        itens = await $.ajax({
          url: '/carrinho/itens',
          type: 'GET',
          dataType: 'text',
        });

        return itens;
      } catch (error) {
        console.error(error);
      }
    }

    if ($(store.config.cartCount.selector).length > 0) {
      getCartItens().then((total) => {
        var itens = Number.isInteger(parseInt(total));
        if (itens) {
          $(store.config.cartCount.attr).attr('data-cart-count-attr', total);
          $(store.config.cartCount.selector).html(total);

          var $boxCart = $('[data-cart-body]');

          if ($boxCart.length > 0) {
            if (total > 0) {
              template_store.headerCart.loadCart(total);
            } else {
              $boxCart.html(
                '<div class="empty"><p>Seu carrinho está vazio...</p></div>'
              );
            }
          }
        }
      });
    }
  },
  submitForm: function (_$form, _email, _callback) {
    if (typeof _email != 'undefined' && _email != '') {
      _$form.find('[name="reply_to"]').val(_email);
    } else {
      _$form.find('[name="reply_to"]').val(_$form.find('[name="email"]').val());
    }

    if (!_$form.hasClass('sending')) {
      $.ajax({
        url: '/webform',
        type: 'POST',
        data: _$form.serialize(),
        beforeSend: function () {
          _$form.removeClass('error');
          _$form.addClass('sending');
        },
      })
        .done(function () {
          // console.info('foi');
          // store.setMsgResponse('Mensagem enviada com sucesso!', 'success', _$form);
          _$form.addClass('sended');
          _$form
            .find('[data-msg-return] [data-msg-success]')
            .addClass('visible');
          _$form
            .find('[data-msg-return] [data-msg-error]')
            .removeClass('visible');
          _$form.find('button[type=submit]').text('Enviado');

          setTimeout(function () {
            _$form.removeClass('sended');
            _$form.find('button[type=submit]').text('Enviar');
          }, 3500);

          _$form[0].reset();

          if (typeof _callback == 'function') {
            _callback('success');
          }
        })
        .fail(function () {
          // console.info('foi, mas deu ruim');
          _$form.addClass('error');
          _$form
            .find('[data-msg-return] [data-msg-success]')
            .removeClass('visible');
          _$form.find('[data-msg-return] [data-msg-error]').addClass('visible');

          setTimeout(function () {
            _$form.find('button[type=submit]').text('Enviar');
          }, 3500);

          if (typeof _callback == 'function') {
            _callback('error');
          }
        })
        .always(function () {
          _$form.removeClass('sending');
        });
    }
  },
  getPriceProd: function () {
    var selector = store.config.priceProds.selector;
    var attr = store.config.priceProds.attr;

    if ($(selector).length > 0) {
      $(selector).each(function (index, value) {
        var $this = $(this);
        var prodId = $(this).data(attr);
        var url = '/produto/preco/' + prodId;

        if (prodId != '' && prodId != null) {
          $.ajax({
            url: url,
            type: 'GET',
          })
            .done(function (resp) {
              // console.info(resp);
              $this.html(resp);
            })
            .fail(function (resp) {
              console.error(resp);
            });
        }
      });
    }
  },
  login: {
    validateLogin: function (_$form) {
      var validated = true;
      var errorsTxt = [];

      if (_$form.find('[name="email"]').val() == '') {
        validated = false;
        errorsTxt.push('Informe seu email!');
      }

      if (_$form.find('[name="password"]').val() == '') {
        validated = false;
        errorsTxt.push('Informe a senha!');
      }

      return { validated: validated, errors: errorsTxt };
    },
    validateRegister: function (_$form) {
      var validated = true;
      var errorsTxt = [];

      if (_$form.find('[name="email"]').val() == '') {
        validated = false;
        errorsTxt.push('Informe seu email!');
      }

      if (_$form.find('[name="password"]').val() == '') {
        validated = false;
        errorsTxt.push('Informe uma senha!');
      }

      if (_$form.find('[name="password"]').val() != '') {
        var pass = _$form.find('[name="password"]').val();
        var confirmationPass = _$form
          .find('[name="password_confirmation"]')
          .val();

        if (pass != confirmationPass) {
          validated = false;
          errorsTxt.push('Senha e confirmação são diferentes!');
        }
      }

      return { validated: validated, errors: errorsTxt };
    },
    validateRecover: function (_$form) {
      var validated = true;
      var errorsTxt = [];

      if (_$form.find('[name="email"]').val() == '') {
        validated = false;
        errorsTxt.push('Informe seu email!');
      }

      return { validated: validated, errors: errorsTxt };
    },
    logar: function (_$form) {
      if (!_$form.hasClass('sending')) {
        $.ajax({
          url: '/entrar',
          type: 'POST',
          dataType: 'json',
          data: _$form.serialize(),
          beforeSend: function () {
            _$form.addClass('sending');
          },
        })
          .done(function (resp) {
            //console.log("success", resp);

            if (resp.error) {
              store.setMsgResponse(resp.error, 'error', _$form);
            }

            if (resp.client) {
              window.location.href = resp.redirect_to;
            }
          })
          .fail(function (resp) {
            //console.error("error", error.responseText);
          })
          .always(function () {
            //console.log("complete");
            _$form.removeClass('sending');
          });
      }
    },
    recoverPassord: function (_$form) {
      if (!_$form.hasClass('sending')) {
        $.ajax({
          url: '/recuperar_senha',
          type: 'POST',
          dataType: 'json',
          data: _$form.serialize(),
          beforeSend: function () {
            _$form.addClass('sending');
          },
        })
          .done(function (resp) {
            //console.log("success", resp);

            if (resp.error) {
              store.setMsgResponse(resp.error, 'error', _$form);
            }

            if (resp.ok) {
              store.setMsgResponse(resp.ok, 'success', _$form);
            }

            /*if (resp.client) {
            window.location.href = resp.redirect_to;
          }*/
          })
          .fail(function (resp) {
            //console.error("error", error.responseText);
          })
          .always(function () {
            //console.log("complete");
            _$form.removeClass('sending');
          });
      }
    },
  },
};

window.template_store = {
  setProductsCarousel: function () {
    const productsCarousel = document.querySelectorAll(
      '[data-products-carousel]'
    );

    productsCarousel.forEach((section) => {
      const carousel = section.querySelector('.swiper');
      const pagination = section.querySelector('.swiper-pagination');
      const next = section.querySelector('.swiper-button-next');
      const prev = section.querySelector('.swiper-button-prev');

      const newProductsCarousel = new Swiper(carousel, {
        slidesPerView: 3,
        spaceBetween: 16,
        watchOverflow: true,
        breakpoints: {
          768: {
            slidesPerView: 3,
            spaceBetween: 24,
          },
          1024: {
            slidesPerView: 4,
            spaceBetween: 24,
          },
          1440: {
            slidesPerView: 4,
            spaceBetween: 36,
          },
        },
        mousewheel: {
          forceToAxis: true,
        },
        pagination: {
          el: pagination,
          type: 'bullets',
          clickable: true,
        },
        navigation: {
          nextEl: next,
          prevEl: prev,
        },
      });
    });
  },
  setMenuMobile: function () {
    $('.menu-mobile').mmenu(
      {
        slidingSubmenus: false,
        offCanvas: {
          use: false,
        },
        navbar: {
          add: false,
        },
        extensions: ['pagedim-black', 'position-front'],
      },
      {
        offCanvas: {
          pageSelector: '#wrapper',
        },
      }
    );
    var mmenu = $('.menu-mobile').data('mmenu');
    $('[data-action="open-menu-mobile"]').on('click', function (event) {
      event.preventDefault();

      if (
        $('.menu-mobile').hasClass('mm-opened') ||
        $('.menu-mobile').hasClass('mm-menu_opened')
      ) {
        mmenu.close();
      } else {
        mmenu.open();
      }
    });
  },
  validateFormNewsletter: function (_$form) {
    var validated = true;
    var errorsTxt = [];

    if (_$form.find('[name="email-newsletter"]').val() == '') {
      validated = false;
      errorsTxt.push('Informe seu email!');
    }

    return { validated: validated, errors: errorsTxt };
  },
  addItemResult: function (_$form, _typeResult, _result, _$boxResponse) {
    var _this;

    if (_typeResult == 'produto-adicionado') {
      var $btnComprar = _$form.find(store.config.selectorBtnBuy);

      $btnComprar.addClass('success').html(getText(language));

      setTimeout(function () {
        $btnComprar
          .removeClass('success')
          .html($btnComprar.data('text-available'));
      }, 3500);

      if ($body.width() > 768) {
        if (store.config.addToCartOpenCartpopup) {
          template_store.headerCart.loadCart(_result);
          template_store.headerCart.show();
        } else {
          setTimeout(function () {
            window.location.href = '/carrinho';
          }, 150);
        }
      } else {
        if (store.config.addToCartOpenCartpopupMobile) {
          template_store.headerCart.loadCart(_result);
          template_store.headerCart.show();
        } else {
          setTimeout(function () {
            window.location.href = '/carrinho';
          }, 150);
        }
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
  validateFormContato: function (_$form) {
    var validated = true;
    var errorsTxt = [];

    if (_$form.find('[name="email"]').val() == '') {
      validated = false;
      errorsTxt.push('Informe seu email!');
    }

    if (_$form.find('[name="nome"]').val() == '') {
      validated = false;
      errorsTxt.push('Informe seu nome');
    }

    if (_$form.find('[name="telefone"]').val() == '') {
      validated = false;
      errorsTxt.push('Informe seu nome');
    }

    if (_$form.find('[name="mensagem"]').val() == '') {
      validated = false;
      errorsTxt.push('Informe uma mensagem');
    }

    return { validated: validated, errors: errorsTxt };
  },
  submitFormNotify: function (_$form) {
    var formData = _$form.serialize();

    if (!_$form.hasClass('sending')) {
      $.ajax({
        url: _$form.attr('action'),
        type: 'post',
        dataType: 'json',
        data: formData,
        beforeSend: function () {
          _$form.addClass('sending');
        },
      })
        .done(function (resp) {
          var msgSuccess =
            'Você receberá um e-mail quando o produto estiver disponível';

          // Envia um email para o cliente saber que o usuário solicitou o avise-me
          $.ajax({
            url: '/webform',
            type: 'POST',
            data: {
              key: _$form.find('[name="key"]').val(),
              reply_to: _$form.find('[name="email"]').val(),
              email: _$form.find('[name="email"]').val(),
              product_name: _$form.find('[name="nome"]').val(),
              referencia: _$form.find('[name="referencia"]').val(),
              sku: _$form.find('[name="sku"]').val(),
            },
          })
            .done(function (resp) {
              _$form.find('button[type=submit]').text('Enviado');
              setTimeout(function () {
                _$form.find('button[type=submit]').text('Enviar');
              }, 3500);
              _$form[0].reset();
            })
            .fail(function (error) {
              _$form.find('button[type=submit]').text('Falha ao enviar');
              setTimeout(function () {
                _$form.find('button[type=submit]').text('Enviar');
              }, 3500);
            })
            .always(function () {});

          if (resp.error) {
            _$form.find('.msg-response').removeClass('happy').addClass('error');
            _$form.find('.msg-response span').html(resp.error);
            _$form.find('.msg-response').slideDown(350);

            setTimeout(function () {
              _$form
                .find('.msg-response')
                .removeClass('happy')
                .removeClass('error');
              _$form.find('.msg-response span').empty();
            }, 3500);
          } else {
            _$form.find('.msg-response').addClass('happy').removeClass('error');
            _$form.find('.msg-response span').html(msgSuccess);

            setTimeout(function () {
              _$form
                .find('.msg-response')
                .removeClass('happy')
                .removeClass('error');
              _$form.find('.msg-response span').empty();
            }, 3500);
          }
        })
        .fail(function (resp) {
          var errorText = JSON.parse(resp.responseText);

          _$form.find('.msg-response').removeClass('happy');
          _$form.find('.msg-response span').html(errorText.error);
          _$form.find('.msg-response').slideDown(350);

          setTimeout(function () {
            _$form.find('.msg-response').slideUp(350);
          }, 3500);
        })
        .always(function () {
          _$form.removeClass('sending');
        });
    }
  },
  headerCart: {
    initDrawer: function () {
      $('[data-action="open-cart"]').on('click', function (event) {
        event.preventDefault();

        window.componentCartDrawer.toggle();
      });
    },
    loadCart: function (total) {
      store.updateCartCount(total.items_count);
      window.componentCartDrawer.open();
    },

    show: function () {
      window.componentCartDrawer.open();
    },
  },
  popup: {
    closePopup: function (_popup) {
      $('[data-popup="' + _popup + '"]').removeClass('active');
    },
    togglePopup: function (_popup) {
      $('.active[data-popup]').removeClass('active');

      if (_popup != '') {
        if ($('.active[data-popup]').length > 0) {
          setTimeout(function () {
            $('[data-popup="' + _popup + '"]').addClass('active');
          }, 350);
        } else {
          $('[data-popup="' + _popup + '"]').addClass('active');
        }
      }
    },
    init: function () {
      var _this = this;
      $(document).on('click', '[data-action="open-popup"]', function (event) {
        event.preventDefault();
        //console.info('event open-opopup');
        var popup = $(this).data('popup');
        _this.togglePopup(popup);
      });

      $(document).on('click', '[data-action="close-popup"]', function (event) {
        event.preventDefault();
        //console.info('event close-opopup');
        var popup = $(this).data('popup');
        _this.closePopup(popup);
      });

      $('[data-trigger-popup="cart"]').on('click', function (event) {
        event.preventDefault();

        if (!$('[data-popup="cart"]').hasClass('active')) {
          $('[data-popup="cart"]').fadeOut();
          $('[data-popup="cart"]').removeClass('active');
        }

        if ($(this).parent().data('cart-count-attr') > 0) {
          $('[data-popup="cart"]').fadeToggle();
          $('[data-popup="cart"]').toggleClass('active');
        } else {
          window.location.href = '/carrinho';
        }
      });

      $(document).on('click', function (event) {
        if (!$(event.target).closest('[data-popup]').length) {
          var popup = $('body').find('.popup.active');

          popup.fadeOut(500, function () {
            popup.removeClass('active');
          });
        }
      });
    },
  },
  home: {
    setBannerRotative: function () {
      const bannerRotative = document.querySelectorAll(
        '[data-banner-rotative]'
      );

      bannerRotative.forEach((section) => {
        const carousel = section.querySelector('.swiper');
        const pagination = section.querySelector('.swiper-pagination');
        const next = section.querySelector('.swiper-button-next');
        const prev = section.querySelector('.swiper-button-prev');

        const swiperBannerRotative = new Swiper(carousel, {
          slidesPerView: 1,
          spaceBetween: 0,
          watchOverflow: true,
          autoHeight: true,
          navigation: {
            nextEl: next,
            prevEl: prev,
          },
          pagination: {
            el: pagination,
            type: 'bullets',
            clickable: true,
          },
        });
      });
    },
    init: function () {
      var _this = this;
      _this.setBannerRotative();
    },
  },
  product: {
    $sectionProduct: $('[data-section-product]'),
    $wrapperImages: $('[data-section-product]').find('[data-product-images]'),
    $sliderProduct: $('[data-section-product]').find(
      '[data-product-images] [data-main-slider]'
    ),
    $thumbsProduct: $('[data-section-product]').find(
      '[data-product-images] [data-slider-thumbs]'
    ),
    sliderProduct: [],

    /* 
      Exibe as primeiras imagens do produto
      ** Importante para quando houver imagem por sku **
    */
    showFirstImages: function () {
      var _this = this;
      var variants = vnda.variants.all();
      var $imagesWithoutSkus = _this.$sliderProduct.find('.image-without-sku');
      var $thumbsWithoutSkus = _this.$thumbsProduct.find('.image-without-sku');

      if ($imagesWithoutSkus.length > 0) {
        /* 
          Todas as imagens sem skus são exibidas sempre
        */

        $imagesWithoutSkus.removeClass('inactive').addClass('active');

        $thumbsWithoutSkus.removeClass('inactive').addClass('active');
      } else {
        /* 
          Percorre todas as variantes
        */
        for (var i = 0; i < variants.length; i++) {
          if (variants[i].main) {
            //console.info(variants[i]);

            // Procura a imagem que contém o sku e a exibe
            _this.$sliderProduct
              .find('[data-image][data-skus-image*="' + variants[i].sku + '"]')
              .addClass('active')
              .removeClass('inactive');

            _this.$thumbsProduct
              .find(
                '[data-image-thumb][data-skus-image*="' + variants[i].sku + '"]'
              )
              .addClass('active')
              .removeClass('inactive');
          }
        }
      }
    },
    submitNotify: function () {
      $(document).on('submit', '[data-form-notify]', function (event) {
        event.preventDefault();
        template_store.submitFormNotify($(this));
      });
    },
    setGallery: function () {
      var _this = this;
      var qtdImages = _this.$sliderProduct.find('[data-image]').length;

      if (qtdImages <= 1) {
        _this.$wrapperImages.addClass('without-thumbs');
      } else {
        _this.$wrapperImages.removeClass('without-thumbs');
      }

      var gallery = new Swiper('.swiper[data-main-slider]', {
        slidesPerView: 1,
        spaceBetween: 0,
        watchOverflow: true,
        simulateTouch: false,
        navigation: {
          nextEl: '.swiper[data-main-slider] .swiper-button-next',
          prevEl: '.swiper[data-main-slider] .swiper-button-prev',
        },
      });

      var galleryThumbs = new Swiper('.swiper[data-slider-thumbs]', {
        spaceBetween: 10,
        slidesPerView: 5,
        freeMode: true,
        watchSlidesVisibility: true,
        watchSlidesProgress: true,
        simulateTouch: true,
        watchOverflow: true,
        direction: 'vertical',
        navigation: {
          nextEl: '.swiper[data-slider-thumbs] .swiper-button-next',
          prevEl: '.swiper[data-slider-thumbs] .swiper-button-prev',
        },
      });

      this.sliderProduct.push(gallery);

      $(document).on('click', '[data-image-thumb]:visible', function () {
        gallery.slideTo($(this).index('[data-image-thumb]:visible'));
      });
    },
    setQuantityProduct: function () {
      var quantityInput = document.querySelectorAll('[data-quantity-selector]');

      if (quantityInput) {
        $(document).on(
          'click',
          '[data-quantity-selector] [data-plus-quantity]',
          function () {
            var $box = $(this).closest('[data-quantity-selector]');
            var $input = $box.find('input[name="quantity"]');
            var val = $input.val();

            console.log('maisssss');

            if (store.validateQuantity(val)) {
              var clearNumber = store.getClearNumber(val);
              $input.val(parseInt(clearNumber) + 1);
            }
          }
        );

        $(document).on(
          'click',
          '[data-quantity-selector] [data-minus-quantity]',
          function () {
            var $box = $(this).closest('[data-quantity-selector]');
            var $input = $box.find('input[name="quantity"]');
            var val = $input.val();

            if (store.validateQuantity(val)) {
              var clearNumber = store.getClearNumber(val);
              if (parseInt(clearNumber) - 1 > 0) {
                $input.val(parseInt(clearNumber) - 1);
              }
            }
          }
        );
      }
    },
    init: function () {
      var _this = this;

      _this.showFirstImages();
      _this.setGallery();
      _this.setQuantityProduct();
      _this.submitNotify();

      $(document).on(
        'submit',
        store.config.selectorFormProduct,
        function (event) {
          event.preventDefault();

          var $form = $(this);
          var $parent = $form.closest(store.config.selectorWrapperProduct);

          var $btnComprar = $parent.find(store.config.selectorBtnBuy);

          var respValidated = store.validateFormProduct($form);
          var $boxResponse = $parent.find('.msg-response');

          if (respValidated.validated) {
            store.addItem(
              $form,
              $parent,
              function (_$form, _typeResult, _result, _$boxResponse) {
                template_store.addItemResult(
                  _$form,
                  _typeResult,
                  _result,
                  _$boxResponse
                );
              }
            );
          } else {
            store.setRespValidateProduct(respValidated, $form, $boxResponse);
          }
        }
      );
    },
  },
  filters: {
    handleOpen: (contentHeight) => {
      $('[data-action="open-filter"]').on('click', function (event) {
        event.preventDefault();

        $('.filters').toggleClass('open');

        const filterHeight = $('.filters').height();

        if ($('.filters').hasClass('open')) {
          $('main > .content').css({ 'min-height': `${filterHeight}px` });
        } else {
          $('main > .content').css({ 'min-height': `${contentHeight}px` });
        }
      });
    },
    handleGenericStyles: () => {
      $('.filters > form').find(':input').prop('disabled', false);

      $('.filters > form .color input').each(function (_, element) {
        $(element).on('change', function () {
          $(this).closest('li').toggleClass('selected', $(this).is(':checked'));
        });
      });

      return $('main > .content').height();
    },
    handleSubmit: () => {
      const form = $('.filters').find('form');

      $(form).on('submit', function () {
        $(this)
          .find('.price :input')
          .each(function (_, element) {
            $(element).val($(element).val().replace(',', '.'));
          });

        $(this)
          .find(':input')
          .filter(function () {
            return !this.value;
          })
          .attr('disabled', 'disabled');

        return true;
      });
    },
    handleLoadMore: () => {
      $('.filters > form :button:contains(+)').each(function (index, element) {
        $(element).on('click', function (event) {
          event.preventDefault();

          let number = 0;

          $(element)
            .parent()
            .children('ul')
            .children()
            .each(function (_, item) {
              const li = $(item);

              if (li.css('display') == 'none' && number < 3) {
                number++;

                li.css({ display: 'flex' });
              }
            });

          if (
            $(element)
              .parent()
              .children('ul')
              .children()
              .filter(function () {
                return $(this).css('display') == 'none';
              }).length === 0
          ) {
            $(element).css({ display: 'none' });
          }
        });
      });
    },
    setSelected: function () {
      var sPageURL = decodeURI(window.location.search.substring(1)),
        sURLVariables = sPageURL.split('&'),
        sParameterName,
        i;

      for (i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i]
          .trim()
          .replaceAll('+', ' ')
          .replaceAll('%23', '#')
          .split('=');

        if (
          $(
            `.filters > form [name="${sParameterName[0]}"][value="${sParameterName[1]}"]`
          ).length > 0
        ) {
          $(
            `.filters > form .color [name="${sParameterName[0]}"][value="${sParameterName[1]}"]`
          )
            .closest('li')
            .addClass('selected');

          $(
            `.filters > form .select option[value="${sParameterName[1]}"]`
          ).attr('selected', 'selected');

          $(
            `.filters > form [name="${sParameterName[0]}"][value="${sParameterName[1]}"]`
          ).attr('checked', true);
        }

        $(`.filters > form .price [name="${sParameterName[0]}"]`).val(
          sParameterName[1].replace('.', ',')
        );
      }
    },
    init: function () {
      const contentHeight = template_store.filters.handleGenericStyles();

      template_store.filters.handleSubmit();
      template_store.filters.setSelected();
      template_store.filters.handleLoadMore();
      template_store.filters.handleOpen(contentHeight);
    },
  },
  login: {
    init: function () {
      $('[data-content-login]').each(function (index, el) {
        // Animação
        $(el).on('click', '[data-forget-password]', function (event) {
          event.preventDefault();
          $(el).find('.wrapper-form-login').animate({ height: 'toggle' }, 500);
          $(el)
            .find('.wrapper-form-recover')
            .animate({ height: 'toggle' }, 500);
        });

        $(el).on('click', '[data-forget-password-back]', function (event) {
          event.preventDefault();
          $(el).find('.wrapper-form-login').animate({ height: 'toggle' }, 500);
          $(el)
            .find('.wrapper-form-recover')
            .animate({ height: 'toggle' }, 500);
        });

        $(el).on('submit', '[data-form-login]', function (event) {
          event.preventDefault();

          var $form = $(this);
          var respValidated = store.login.validateLogin($form);

          if (respValidated.validated) {
            store.login.logar($form);
          } else {
            store.setMsgResponse(respValidated.errors, 'error', $(this));
          }
        });

        $(el).on('submit', '[data-form-register]', function (event) {
          event.preventDefault();

          var $form = $(this);
          var respValidated = store.login.validateRegister($form);

          if (respValidated.validated) {
            store.login.logar($form);
          } else {
            store.setMsgResponse(respValidated.errors, 'error', $(this));
          }
        });

        $(el).on('submit', '[data-form-recover]', function (event) {
          event.preventDefault();

          var $form = $(this);
          var respValidated = store.login.validateRecover($form);

          if (respValidated.validated) {
            store.login.recoverPassord($form);
          } else {
            store.setMsgResponse(respValidated.errors, 'error', $(this));
          }
        });
      });
    },
  },
  handleFooterCategories: function () {
    $('.footer .categories .category').each(function (index, element) {
      $(element).on('click', 'h3', function (event) {
        event.preventDefault();

        $(element).toggleClass('close');
      });
    });
  },
  init: function () {
    var _this = this;

    _this.setMenuMobile();
    _this.setProductsCarousel();
    _this.popup.init();
    store.getCartCount();
    store.getPriceProd();
    _this.headerCart.initDrawer();
    _this.handleFooterCategories();

    $('[data-label-input]').on('focus', 'input, textarea, select', function () {
      var $field = $(this).closest('[data-label-input]');
      var $label = $field.find('label');

      $label.addClass('on-focus');
    });

    $('[data-label-input]').on('blur', 'input, textarea, select', function () {
      var $field = $(this).closest('[data-label-input]');
      var $label = $field.find('label');

      $label.removeClass('on-focus');
    });

    $('[data-label-input]').on(
      'change',
      'input, textarea, select',
      function () {
        var $field = $(this).closest('[data-label-input]');
        var $label = $field.find('label');

        $field.removeClass('invalid');
        $field.removeClass('valid');

        if ($(this).val() != '') {
          $label.addClass('not-empty');
        } else {
          $label.removeClass('not-empty');
        }
      }
    );

    // ENVIO DE FORMULÁRIOS
    $('[data-webform]').on('submit', function (event) {
      event.preventDefault();

      var honeyPot = $(this).find('[name="vnda"]');

      if (honeyPot.length > 0) {
        if (honeyPot.val() != '') {
          console.info('ROBOT DETECTED');
          return false;
        }
      }

      if ($(this).data('webform') == 'contato') {
        var respValidated = _this.validateFormContato($(this));
        var htmlErrors = '';

        //console.info('FORM DE CONTATO', respValidated);

        if (respValidated.validated) {
          store.submitForm($(this), false, function () {
            store.setMsgResponse(false, 'clear', $(this));
          });
        } else {
          store.setMsgResponse(respValidated.errors, 'error', $(this));
        }
      } else if ($(this).data('webform') == 'newsletter') {
        var respValidated = _this.validateFormNewsletter($(this));
        var htmlErrors = '';

        if (respValidated.validated) {
          store.submitForm($(this), false, function () {
            store.setMsgResponse(false, 'clear', $(this));
            showPromoCode();
          });
        } else {
          store.setMsgResponse(respValidated.errors, 'error', $(this));
        }
      } else {
        store.submitForm($(this));
      }
    });
  },
};

$(function () {
  template_store.init();

  if (page == 'home') {
    template_store.home.init();
  }

  if (page == 'product') {
    template_store.product.init();
  }

  if (page == 'tag' || page == 'search') {
    template_store.filters.init();
  }

  if (page == 'login') {
    template_store.login.init();
  }
});

console.info(
  '%cVnda - Tecnologia em Ecommerce',
  'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
);
