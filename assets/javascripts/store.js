import { infinityScroll } from './components/infinityScroll';

const body = $('body');
const language = $('html').attr('lang');
const texts = [];

texts['pt-BR'] = {
  quantity: 'quantidade',
  price: 'preço',
  cart_empty: 'O seu carrinho está vazio',
  go_product: 'Ir para a página do produto',
  btn_edit_cart: 'Editar pedido',
  btn_checkout: 'Finalizar pedido',
  btn_success: 'Adicionado!',
  errors: {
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
    selectorBtnBuy: '[data-action="add-cart"]',
    selectorWrapperProduct: '[data-box-produto]',
    selectorFormProduct: '[data-form-product]',
    hasInternacionalVersion: false,
    errors: {
      withoutSku: getText('errors', 'withoutSku'),
    },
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
    return (
      'R$ ' +
      value
        .toFixed(2)
        .replace('.', ',')
        .replace(/(\d)(?=(\d{3})+\,)/g, '$1.')
    );
  },
  validateQuantity: function (value) {
    if (!isNaN(value)) {
      if (parseInt(value) > 0) {
        return true;
      }
    }

    return false;
  },
  getClearNumber: function (value) {
    if (!isNaN(value)) {
      clearNumber = parseInt(value);

      return clearNumber;
    }

    return false;
  },
  validateFormProduct: function (form) {
    const selector = form.find('[data-action="add-cart"]');
    
    let validated = true;
    const errors = [];

    if (selector.data('available') == 'false') {
      validated = false;
      errors.push('');
    } else {
      if (form.find('[name="sku"]').val() == '') {
        validated = false;
        errors.push('Selecione um atributo para o produto');
      }

      if (form.find('input[name="quantity"]').val() <= 0) {
        validated = false;
        errors.push('Quantidade indisponível');
      }
    }

    return { validated, errors };
  },
  validateFormNewsletter: function (form) {
    let validated = true;
    const errors = [];

    if (form.find('[name="email-newsletter"]').val() == '') {
      validated = false;
      errors.push('Informe seu email');
    }

    return { validated, errors };
  },
  validateFormContact: function (form) {
    let validated = true;
    const errors = [];

    if (form.find('[name="email"]').val() == '') {
      validated = false;
      errors.push('Informe seu email');
    }

    if (form.find('[name="name"]').val() == '') {
      validated = false;
      errors.push('Informe seu nome');
    }

    if (form.find('[name="phone"]').val() == '') {
      validated = false;
      errors.push('Informe seu telefone');
    }

    if (form.find('[name="subject"]').val() == '') {
      validated = false;
      errors.push('Informe o assunto');
    }

    if (form.find('[name="message"]').val() == '') {
      validated = false;
      errors.push('Informe uma mensagem');
    }

    return { validated, errors };
  },
  setResponseValidateProduct: function (response, boxResponse) {
    const htmlErrors = '';

    if (response.validated) {
      boxResponse.empty();
    } else {
      for (const i = response.errors.length - 1; i >= 0; i--) {
        htmlErrors +=
          '<span class="msg error">' + response.errors[i] + '</span>';
      }

      boxResponse.html(htmlErrors);

      $('html,body').animate(
        {
          scrollTop: boxResponse.offset().top + 100,
        },
        '250'
      );
    }
  },
  addItemResultDefault: function (form, typeResult, result, boxResponse) {
    if (typeResult == 'produto-adicionado') {
      const selector = form.find(this.config.selectorBtnBuy);

      selector.addClass('success').html('Produto adicionado!');

      setTimeout(function () {
        selector.removeClass('success').html(selector.data('text-available'));
      }, 3500);

      setTimeout(function () {
        window.location.href = '/carrinho';
      }, 150);
    } else if (typeResult == 'erro-adicionar') {
      const errorText = JSON.parse(result.responseText);

      if (typeof boxResponse != 'undefined' && boxResponse.length > 0) {
        $('html,body').animate(
          {
            scrollTop: boxResponse.offset().top,
          },
          '250'
        );

        boxResponse.addClass('error');
        boxResponse.removeClass('success');

        boxResponse.find('span').html(errorText.error);
        boxResponse.slideDown(350);

        setTimeout(function () {
          boxResponse.slideUp(350);
        }, 3500);
      }
    }
  },
  addItem: function (form, parent, addItemResult) {
    const selector = parent.find('[data-action="add-cart"]');
    const urlAdd = '/carrinho/adicionar';
    const url = urlAdd;
    const formSerialize = form.serialize();
    const boxResponse = parent.find(
      '[data-form-product] .msg-response:not(.resp-validate)'
    );

    if (!selector.hasClass('adding')) {
      $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        data: formSerialize,
        beforeSend: function () {
          selector.addClass('adding');
        },
      })
        .done(function (response) {
          console.info(response);

          if (typeof addItemResult == 'function') {
            addItemResult(form, 'produto-adicionado', response, boxResponse);
          } else {
            this.addItemResultDefault(
              form,
              'produto-adicionado',
              response.items_count,
              boxResponse
            );
          }
        })
        .fail(function (response) {
          if (typeof addItemResult == 'function') {
            addItemResult(form, 'erro-adicionar', response, boxResponse);
          } else {
            this.addItemResultDefault(
              form,
              'erro-adicionar',
              response,
              boxResponse
            );
          }
        })
        .always(function () {
          selector.removeClass('adding');
        });
    }
  },
  deleteItem: function (itemId, item, removeItemResult) {
    if (!item.hasClass('removing')) {
      $.ajax({
        url: '/carrinho',
        type: 'POST',
        dataType: 'json',
        data: {
          _method: 'delete',
          item_id: itemId,
        },
        beforeSend: function () {
          item.addClass('removing');
        },
      })
        .done(function (cart) {
          if (typeof removeItemResult == 'function') {
            removeItemResult(item, cart);
          }
        })
        .fail(function (_) {})
        .always(function () {
          item.removeClass('removing');
        });
    }
  },
  setMsgResponse: function (msg, type, parent) {
    let message = '';

    if (Array.isArray(msg)) {
      for (let i = msg.length - 1; i >= 0; i--) {
        message += '<span class="msg error">' + msg[i] + '</span>';
      }
    }

    parent
      .find('[data-msg-return]')
      .removeClass('success')
      .removeClass('warning')
      .removeClass('error');

    parent.find('[data-msg-return] [data-msg]').empty();

    if (type != 'clear') {
      parent.find('[data-msg-return]').addClass(type);
      parent.find('[data-msg-return] [data-msg]').html(message);
    }
  },
  updateCartCount: function (itemsCount) {
    $(this.config.cartCount.attr).data('cart-count-attr', itemsCount);
    $(this.config.cartCount.attr).attr('data-cart-count-attr', itemsCount);

    $(this.config.cartCount.attr).html(itemsCount);
    $(this.config.cartCount.text).html(itemsCount);
    $(this.config.cartCount.textLabel).html(itemsCount > 1 ? 'itens' : 'item');

    if (itemsCount > 0) {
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
        const itens = Number.isInteger(parseInt(total));
        if (itens) {
          $(store.config.cartCount.attr).attr('data-cart-count-attr', total);
          $(store.config.cartCount.selector).html(total);

          const boxCart = $('[data-cart-body]');

          if (boxCart.length > 0) {
            if (total > 0) {
              pages.headerCart.loadCart(total);
            } else {
              boxCart.html(
                '<div class="empty"><p>Seu carrinho está vazio...</p></div>'
              );
            }
          }
        }
      });
    }
  },
  submitForm: function (form, email, callback) {
    if (typeof email != 'undefined' && email != '') {
      form.find('[name="reply_to"]').val(email);
    } else {
      form.find('[name="reply_to"]').val(form.find('[name="email"]').val());
    }

    if (!form.hasClass('sending')) {
      $.ajax({
        url: '/webform',
        type: 'POST',
        data: form.serialize(),
        beforeSend: function () {
          form.removeClass('error');
          form.addClass('sending');
        },
      })
        .done(function () {
          form.addClass('sended');
          form.find('[data-msg-return] [data-msg-success]').addClass('visible');
          form
            .find('[data-msg-return] [data-msg-error]')
            .removeClass('visible');
          form.find('button[type=submit]').text('Enviado');

          setTimeout(function () {
            form.removeClass('sended');
            form.find('button[type=submit]').text('Enviar');
          }, 3500);

          form[0].reset();

          if (typeof callback == 'function') {
            callback('success');
          }
        })
        .fail(function () {
          form.addClass('error');
          form
            .find('[data-msg-return] [data-msg-success]')
            .removeClass('visible');
          form.find('[data-msg-return] [data-msg-error]').addClass('visible');

          setTimeout(function () {
            form.find('button[type=submit]').text('Enviar');
          }, 3500);

          if (typeof callback == 'function') {
            callback('error');
          }
        })
        .always(function () {
          form.removeClass('sending');
        });
    }
  },
  getPriceProd: function () {
    const selector = store.config.priceProds.selector;
    const attr = store.config.priceProds.attr;

    if ($(selector).length > 0) {
      $(selector).each(function (_, __) {
        const prodId = $(this).data(attr);
        const url = '/produto/preco/' + prodId;

        if (prodId != '' && prodId != null) {
          $.ajax({
            url: url,
            type: 'GET',
          })
            .done(function (resp) {
              this.html(resp);
            })
            .fail(function (resp) {
              console.error(resp);
            });
        }
      });
    }
  },
  login: {
    validateLogin: function (form) {
      let validated = true;
      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      if (form.find('[name="password"]').val() == '') {
        validated = false;
        errors.push('Informe a senha');
      }

      return { validated, errors };
    },
    validateRegister: function (form) {
      let validated = true;
      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      if (form.find('[name="password"]').val() == '') {
        validated = false;
        errors.push('Informe uma senha!');
      }

      if (form.find('[name="password"]').val() != '') {
        const password = form.find('[name="password"]').val();
        
        const confirmationPassword = form
          .find('[name="password_confirmation"]')
          .val();

        if (password != confirmationPassword) {
          validated = false;
          errors.push('Senha e confirmação são diferentes');
        }
      }

      return { validated, errors };
    },
    validateRecover: function (form) {
      let validated = true;
      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      return { validated, errors };
    },
    login: function (form) {
      if (!form.hasClass('sending')) {
        $.ajax({
          url: '/entrar',
          type: 'POST',
          dataType: 'json',
          data: form.serialize(),
          beforeSend: function () {
            form.addClass('sending');
          },
        })
          .done(function (resp) {
            if (resp.error) {
              store.setMsgResponse(resp.error, 'error', form);
            }

            if (resp.client) {
              window.location.href = resp.redirect_to;
            }
          })
          .fail(function (_) {})
          .always(function () {
            form.removeClass('sending');
          });
      }
    },
    recoverPassword: function (form) {
      if (!form.hasClass('sending')) {
        $.ajax({
          url: '/recuperar_senha',
          type: 'POST',
          dataType: 'json',
          data: form.serialize(),
          beforeSend: function () {
            form.addClass('sending');
          },
        })
          .done(function (resp) {
            if (resp.error) {
              store.setMsgResponse(resp.error, 'error', form);
            }

            if (resp.ok) {
              store.setMsgResponse(resp.ok, 'success', form);
            }
          })
          .fail(function (resp) {})
          .always(function () {
            form.removeClass('sending');
          });
      }
    },
  },
};

window.pages = {
  setProductsCarousel: function () {
    const productsCarousel = document.querySelectorAll(
      '[data-products-carousel]'
    );

    productsCarousel.forEach((section) => {
      const carousel = section.querySelector('.swiper');
      const pagination = section.querySelector('.swiper-pagination');
      const next = section.querySelector('.swiper-button-next');
      const prev = section.querySelector('.swiper-button-prev');

      new Swiper(carousel, {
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
  
    $('[data-action="open-menu-mobile"]').on('click', function (event) {
      event.preventDefault();

      const menu = $('.menu-mobile');
      const mmenu = menu.data('mmenu');

      if (
        menu.hasClass('mm-opened') ||
        menu.hasClass('mm-menu_opened')
      ) {
        mmenu.close();
        menu.toggleClass('show');
      } else {
        mmenu.open();
        menu.toggleClass('show');
      }
    });
  },
  addItemResult: function (form, typeResult, result, boxResponse) {
    if (typeResult == 'produto-adicionado') {
      const selector = form.find(store.config.selectorBtnBuy);

      selector.addClass('success').html(getText(language));

      setTimeout(function () {
        selector.removeClass('success').html(selector.data('text-available'));
      }, 3500);

      if (body.width() > 768) {
        if (store.config.addToCartOpenCartpopup) {
          pages.headerCart.loadCart(result);
          pages.headerCart.show();
        } else {
          setTimeout(function () {
            window.location.href = '/carrinho';
          }, 150);
        }
      } else {
        if (store.config.addToCartOpenCartpopupMobile) {
          pages.headerCart.loadCart(result);
          pages.headerCart.show();
        } else {
          setTimeout(function () {
            window.location.href = '/carrinho';
          }, 150);
        }
      }
    } else if (typeResult == 'erro-adicionar') {
      const errorText = JSON.parse(result.responseText);

      if (typeof boxResponse != 'undefined' && boxResponse.length > 0) {
        $('html,body').animate(
          {
            scrollTop: boxResponse.offset().top,
          },
          '250'
        );

        boxResponse.addClass('error');
        boxResponse.removeClass('success');

        boxResponse.find('span').html(errorText.error);
        boxResponse.slideDown(350);

        setTimeout(function () {
          boxResponse.slideUp(350);
        }, 3500);
      }
    }
  },

  submitFormNotify: function (form) {
    const formData = form.serialize();

    if (!form.hasClass('sending')) {
      $.ajax({
        url: form.attr('action'),
        type: 'post',
        dataType: 'json',
        data: formData,
        beforeSend: function () {
          form.addClass('sending');
        },
      })
        .done(function (resp) {
          const msgSuccess =
            'Você receberá um e-mail quando o produto estiver disponível';

          $.ajax({
            url: '/webform',
            type: 'POST',
            data: {
              key: form.find('[name="key"]').val(),
              reply_to: form.find('[name="email"]').val(),
              email: form.find('[name="email"]').val(),
              product_name: form.find('[name="nome"]').val(),
              referencia: form.find('[name="referencia"]').val(),
              sku: form.find('[name="sku"]').val(),
            },
          })
            .done(function (resp) {
              form.find('button[type=submit]').text('Enviado');
              setTimeout(function () {
                form.find('button[type=submit]').text('Enviar');
              }, 3500);
              form[0].reset();
            })
            .fail(function (error) {
              form.find('button[type=submit]').text('Falha ao enviar');
              setTimeout(function () {
                form.find('button[type=submit]').text('Enviar');
              }, 3500);
            })
            .always(function () {});

          if (resp.error) {
            form.find('.msg-response').removeClass('happy').addClass('error');
            form.find('.msg-response span').html(resp.error);
            form.find('.msg-response').slideDown(350);

            setTimeout(function () {
              form
                .find('.msg-response')
                .removeClass('happy')
                .removeClass('error');
              form.find('.msg-response span').empty();
            }, 3500);
          } else {
            form.find('.msg-response').addClass('happy').removeClass('error');
            form.find('.msg-response span').html(msgSuccess);

            setTimeout(function () {
              form
                .find('.msg-response')
                .removeClass('happy')
                .removeClass('error');
              form.find('.msg-response span').empty();
            }, 3500);
          }
        })
        .fail(function (resp) {
          const errorText = JSON.parse(resp.responseText);

          form.find('.msg-response').removeClass('happy');
          form.find('.msg-response span').html(errorText.error);
          form.find('.msg-response').slideDown(350);

          setTimeout(function () {
            form.find('.msg-response').slideUp(350);
          }, 3500);
        })
        .always(function () {
          form.removeClass('sending');
        });
    }
  },
  headerCart: {
    init: function () {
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
    closePopup: function (popup) {
      $('[data-popup="' + popup + '"]').removeClass('active');
    },
    togglePopup: function (popup) {
      $('.active[data-popup]').removeClass('active');

      if (popup != '') {
        if ($('.active[data-popup]').length > 0) {
          setTimeout(function () {
            $('[data-popup="' + popup + '"]').addClass('active');
          }, 350);
        } else {
          $('[data-popup="' + popup + '"]').addClass('active');
        }
      }
    },
    init: function () {
      $(document).on('click', '[data-action="open-popup"]', function (event) {
        event.preventDefault();

        const popup = $(this).data('popup');
        this.togglePopup(popup);
      });

      $(document).on('click', '[data-action="close-popup"]', function (event) {
        event.preventDefault();
        const popup = $(this).data('popup');
        this.closePopup(popup);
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
          const popup = $('body').find('.popup.active');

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

        new Swiper(carousel, {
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
      this.setBannerRotative();
    },
  },
  product: {
    sectionProduct: $('[data-section-product]'),
    wrapperImages: $('[data-section-product]').find('[data-product-images]'),
    sliderProduct: $('[data-section-product]').find(
      '[data-product-images] [data-main-slider]'
    ),
    thumbsProduct: $('[data-section-product]').find(
      '[data-product-images] [data-slider-thumbs]'
    ),
    sliderProduct: [],

    showFirstImages: function () {
      const constiants = vnda.constiants.all();
      const imagesWithoutSkus = this.sliderProduct.find('.image-without-sku');
      const thumbsWithoutSkus = this.thumbsProduct.find('.image-without-sku');

      if (imagesWithoutSkus.length > 0) {
        imagesWithoutSkus.removeClass('inactive').addClass('active');
        thumbsWithoutSkus.removeClass('inactive').addClass('active');
      } else {
        for (const i = 0; i < constiants.length; i++) {
          if (constiants[i].main) {
            this.sliderProduct
              .find(
                '[data-image][data-skus-image*="' + constiants[i].sku + '"]'
              )
              .addClass('active')
              .removeClass('inactive');

            this.thumbsProduct
              .find(
                '[data-image-thumb][data-skus-image*="' +
                  constiants[i].sku +
                  '"]'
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
        pages.submitFormNotify($(this));
      });
    },
    setGallery: function () {
      const qtdImages = this.sliderProduct.find('[data-image]').length;

      if (qtdImages <= 1) {
        this.wrapperImages.addClass('without-thumbs');
      } else {
        this.wrapperImages.removeClass('without-thumbs');
      }

      const gallery = new Swiper('.swiper[data-main-slider]', {
        slidesPerView: 1,
        spaceBetween: 0,
        watchOverflow: true,
        simulateTouch: false,
        navigation: {
          nextEl: '.swiper[data-main-slider] .swiper-button-next',
          prevEl: '.swiper[data-main-slider] .swiper-button-prev',
        },
      });

      new Swiper('.swiper[data-slider-thumbs]', {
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
      const quantityInput = document.querySelectorAll(
        '[data-quantity-selector]'
      );

      if (quantityInput) {
        $(document).on(
          'click',
          '[data-quantity-selector] [data-plus-quantity]',
          function () {
            const box = $(this).closest('[data-quantity-selector]');
            const input = box.find('input[name="quantity"]');
            const value = input.val();

            if (store.validateQuantity(value)) {
              const clearNumber = store.getClearNumber(value);
              input.val(parseInt(clearNumber) + 1);
            }
          }
        );

        $(document).on(
          'click',
          '[data-quantity-selector] [data-minus-quantity]',
          function () {
            const box = $(this).closest('[data-quantity-selector]');
            const input = box.find('input[name="quantity"]');
            const value = input.val();

            if (store.validateQuantity(value)) {
              const clearNumber = store.getClearNumber(value);
              if (parseInt(clearNumber) - 1 > 0) {
                $input.val(parseInt(clearNumber) - 1);
              }
            }
          }
        );
      }
    },
    init: function () {
      this.showFirstImages();
      this.setGallery();
      this.setQuantityProduct();
      this.submitNotify();

      $(document).on(
        'submit',
        store.config.selectorFormProduct,
        function (event) {
          event.preventDefault();

          const form = $(this);
          const parent = form.closest(store.config.selectorWrapperProduct);

          const responseValidated = store.validateFormProduct(form);
          const boxResponse = parent.find('.msg-response');

          if (responseValidated.validated) {
            store.addItem(
              form,
              parent,
              function (form, typeResult, result, boxResponse) {
                pages.addItemResult(form, typeResult, result, boxResponse);
              }
            );
          } else {
            store.setResponseValidateProduct(responseValidated, boxResponse);
          }
        }
      );
    },
  },
  tag: {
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

        if (sParameterName.length > 1) {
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

          $(`.filters > form .price [name="${sParameterName[0]}"]`).val(
            sParameterName[1].replace('.', ',')
          );
        }
      }
    },
    init: function () {
      const contentHeight = pages.tag.handleGenericStyles();

      pages.tag.handleSubmit();
      pages.tag.setSelected();
      pages.tag.handleLoadMore();
      pages.tag.handleOpen(contentHeight);

      pages.tag.setSelected();
    },
  },
  search: {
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

        if (sParameterName.length > 1) {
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

          $(`.filters > form .price [name="${sParameterName[0]}"]`).val(
            sParameterName[1].replace('.', ',')
          );
        }
      }
    },
    init: function () {
      const contentHeight = pages.search.handleGenericStyles();

      pages.search.handleSubmit();
      pages.search.setSelected();
      pages.search.handleLoadMore();
      pages.search.handleOpen(contentHeight);

      pages.search.setSelected();
    },
  },
  login: {
    init: function () {
      $('[data-content-login]').each(function (index, el) {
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

          const form = $(this);
          const responseValidated = store.login.validateLogin(form);

          if (responseValidated.validated) {
            store.login.login(form);
          } else {
            store.setMsgResponse(responseValidated.errors, 'error', $(this));
          }
        });

        $(el).on('submit', '[data-form-register]', function (event) {
          event.preventDefault();

          const form = $(this);
          const responseValidated = store.login.validateRegister(form);

          if (responseValidated.validated) {
            store.login.login(form);
          } else {
            store.setMsgResponse(responseValidated.errors, 'error', $(this));
          }
        });

        $(el).on('submit', '[data-form-recover]', function (event) {
          event.preventDefault();

          const form = $(this);
          const responseValidated = store.login.validateRecover(form);

          if (responseValidated.validated) {
            store.login.recoverPassword(form);
          } else {
            store.setMsgResponse(responseValidated.errors, 'error', $(this));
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
  handleFormStyles: () => {
    $('[data-label-input]').on('focus', 'input, textarea, select', function () {
      const field = $(this).closest('[data-label-input]');
      const label = field.find('label');

      label.addClass('on-focus');
    });

    $('[data-label-input]').on('blur', 'input, textarea, select', function () {
      const field = $(this).closest('[data-label-input]');
      const label = field.find('label');

      label.removeClass('on-focus');
    });

    $('[data-label-input]').on(
      'change',
      'input, textarea, select',
      function () {
        const field = $(this).closest('[data-label-input]');
        const label = field.find('label');

        field.removeClass('invalid');
        field.removeClass('valid');

        if ($(this).val() != '') {
          label.addClass('not-empty');
        } else {
          label.removeClass('not-empty');
        }
      }
    );
  },
  handleFormSubmit: () => {
    $('[data-webform]').on('submit', function (event) {
      event.preventDefault();

      const honeyPot = $(this).find('[name="vnda"]');

      if (honeyPot.length > 0) {
        if (honeyPot.val() != '') {
          console.info('ROBOT DETECTED');
          return false;
        }
      }

      if ($(this).data('webform') == 'contact') {
        const responseValidated = store.validateFormContact($(this));

        if (responseValidated.validated) {
          store.submitForm($(this), false, function () {
            store.setMsgResponse(false, 'clear', $(this));
          });
        } else {
          store.setMsgResponse(responseValidated.errors, 'error', $(this));
        }
      } else if ($(this).data('webform') == 'newsletter') {
        const responseValidated = store.validateFormNewsletter($(this));

        if (responseValidated.validated) {
          store.submitForm($(this), false, function () {
            store.setMsgResponse(false, 'clear', $(this));
            showPromoCode();
          });
        } else {
          store.setMsgResponse(responseValidated.errors, 'error', $(this));
        }
      } else {
        store.submitForm($(this));
      }
    });
  },
  init: function () {
    this.popup.init();
    this.headerCart.init();

    this.setMenuMobile();
    this.setProductsCarousel();
    this.handleFormStyles();
    this.handleFormSubmit();
    this.handleFooterCategories();

    store.getCartCount();
    store.getPriceProd();
  },
};

(() => {
  window.page = body.data('page');

  $(function () {
    pages.init();

    if(page === 'tag' || page === 'search' || page === 'home') {
      infinityScroll();
    }

    if (pages[page]) {
      pages[page].init();
    }
  });

  console.info(
    '%cVnda - Tecnologia em Ecommerce',
    'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
  );
})();
