import Zoom from '../components/zoom.min.js';

import FormNotify from '../components/formNotify';
import Shipping from '../components/shipping';
import Store from '../components/store';
import setCarousel from '../components/carousel';
import GroupShop from '../components/groupShop.js';

import {
  validateQuantity,
  getClearNumber,
  updatePriceBlock,
} from '../components/utilities';

import Swiper, { Navigation, Thumbs, Lazy, Pagination } from 'swiper';
Swiper.use([Navigation, Thumbs, Lazy, Pagination]);

window.sliderProduct = [];

const Product = {
  $sectionProduct: $('[data-section-product]'),
  $wrapperImages: $('[data-section-product]').find('[data-product-images]'),
  $sliderProduct: $('[data-section-product]').find(
    '[data-product-images] [data-main-slider]'
  ),
  $thumbsProduct: $('[data-section-product]').find(
    '[data-product-images] [data-slider-thumbs]'
  ),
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

      $imagesWithoutSkus.removeClass('-inactive').addClass('-active');

      $thumbsWithoutSkus.removeClass('-inactive').addClass('-active');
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
            .addClass('-active')
            .removeClass('-inactive');

          _this.$thumbsProduct
            .find(
              '[data-image-thumb][data-skus-image*="' + variants[i].sku + '"]'
            )
            .addClass('-active')
            .removeClass('-inactive');
        }
      }
    }
  },
  setGallery: function () {
    var _this = this;

    var thumbs = new Swiper('.swiper[data-slider-thumbs]', {
      direction: 'vertical',
      slidesPerView: 'auto',
      spaceBetween: 10,
      speed: 1000,
      autoHeight: true,
      preloadImages: false,
      lazy: true,
      watchSlidesProgress: true,
      watchOverflow: true,
      navigation: {
        nextEl: '.swiper[data-slider-thumbs] .swiper-button-next',
        prevEl: '.swiper[data-slider-thumbs] .swiper-button-prev',
      },
    });

    const gallery = new Swiper('.swiper[data-main-slider]', {
      direction: 'horizontal',
      slidesPerView: 1,
      speed: 1000,
      simulateTouch: false,
      watchOverflow: true,
      thumbs: {
        swiper: thumbs,
      },
      navigation: {
        nextEl: '.swiper[data-main-slider] .swiper-button-next',
        prevEl: '.swiper[data-main-slider] .swiper-button-prev',
      },
      pagination: {
        el: '.wrapper-slider .swiper-pagination',
        clickable: true,
        type: 'bullets',
      },
    });

    $(document).on('click', '[data-image-thumb]:visible', function (event) {
      event.preventDefault();

      gallery.slideTo($(this).index('[data-image-thumb]:visible'));
    });

    window.sliderProduct.push(gallery);
    window.sliderProduct.push(thumbs);
  },
  setQuantityProduct: function () {
    var quantityInput = document.querySelectorAll('[data-quantity-selector]');

    if (quantityInput) {
      $(document).on(
        'click',
        '[data-quantity-selector] [data-plus-quantity]',
        function (event) {
          event.preventDefault();

          var $box = $(this).closest('[data-quantity-selector]');
          var $input = $box.find('input[name="quantity"]');
          var val = $input.val();

          if (validateQuantity(val)) {
            var clearNumber = getClearNumber(val);
            $input.val(parseInt(clearNumber) + 1);
          }
        }
      );

      $(document).on(
        'click',
        '[data-quantity-selector] [data-minus-quantity]',
        function (event) {
          event.preventDefault();

          var $box = $(this).closest('[data-quantity-selector]');
          var $input = $box.find('input[name="quantity"]');
          var val = $input.val();

          if (validateQuantity(val)) {
            var clearNumber = getClearNumber(val);
            if (parseInt(clearNumber) - 1 > 0) {
              $input.val(parseInt(clearNumber) - 1);
            }
          }
        }
      );
    }
  },
  setProductTabs: function () {
    $('.tabs .titulo').on('click', function (event) {
      event.preventDefault();

      var id = $(this).data('content');

      $(this)
        .parent()
        .closest('.secondary-infos')
        .find('.tabs .titulo')
        .removeClass('active');
      $(this).addClass('active');

      $(this)
        .parent()
        .closest('.secondary-infos')
        .find('.contents .content')
        .removeClass('active');
      $(this).parent().closest('.secondary-infos').find(id).addClass('active');
    });
  },
  init: function () {
    var _this = this;

    _this.showFirstImages();
    _this.setGallery();
    _this.setQuantityProduct();
    _this.setProductTabs();

    FormNotify.init();
    Shipping.init();

    setCarousel();
    updatePriceBlock();

    // Inicializa o compre junto apenas após o loas
    window.onload = () => {
      GroupShop.init();
    };

    // Lida com envio do formulário da compra do produto principal
    // const productForm = document.querySelector('[data-product-purchase]');

    // console.log(productForm);

    // productForm.addEventListener('submit', (e) => {
    //   e.preventDefault();

    //   let parent = productForm.closest('[data-box-produto]');
    //   let respValidated = Store.validateFormProduct(productForm);
    //   let boxResponse = parent.querySelector('.msg-response');

    //   if (respValidated.validated) {
    //     Store.addItem(productForm, parent);
    //   } else {
    //     Store.setRespValidateProduct(respValidated, productForm, boxResponse);
    //   }
    // });
  },
};

export default Product;
