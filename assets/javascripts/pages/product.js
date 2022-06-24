import Zoom from '../components/zoom.min.js';

import FormNotify from '../components/formNotify';
import Shipping from '../components/shipping';
import Store from '../components/store';
import Variants from '../components/variants';
import ShopKit from '../components/shopKit';

import { validateQuantity, getClearNumber } from '../components/utilities';

import Swiper, {
  Navigation,
  FreeMode,
  Mousewheel,
  Thumbs,
  Lazy,
  Pagination,
} from 'swiper';
Swiper.use([Navigation, FreeMode, Mousewheel, Thumbs, Lazy, Pagination]);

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
  setGallery: function () {
    var _this = this;

    var thumbs = new Swiper('.swiper[data-slider-thumbs]', {
      direction: 'horizontal',
      slidesPerView: 4.5,
      spaceBetween: 7,
      freeMode: true,
      preloadImages: false,
      lazy: true,
      watchSlidesVisibility: true,
      watchSlidesProgress: true,
      simulateTouch: true,
      watchOverflow: true,
      navigation: {
        nextEl: '.swiper[data-slider-thumbs] .swiper-button-next',
        prevEl: '.swiper[data-slider-thumbs] .swiper-button-prev',
      },
    });

    const gallery = new Swiper('.swiper[data-main-slider]', {
      direction: 'vertical',
      slidesPerView: 'auto',
      autoHeight: true,
      freeMode: true,
      mousewheel: true,
      spaceBetween: 7,
      watchSlidesVisibility: true,
      watchSlidesProgress: true,
      simulateTouch: false,
      watchOverflow: true,
      thumbs: {
        swiper: thumbs,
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
      // console.log('1oieeeee entrouu');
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
  setReletedCarousel: function () {
    const productsCarousel = document.querySelectorAll(
      '[data-related-carousel]'
    );

    productsCarousel.forEach((section) => {
      const carousel = section.querySelector('.swiper');
      const pagination = section.querySelector('.swiper-pagination');
      const next = section.querySelector('.swiper-button-next');
      const prev = section.querySelector('.swiper-button-prev');

      new Swiper(carousel, {
        slidesPerView: 2.3,
        spaceBetween: 10,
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
  init: function () {
    this.showFirstImages();
    this.setGallery();
    this.setQuantityProduct();
    this.setProductTabs();
    this.setReletedCarousel();
    Variants.init();
    FormNotify.init();
    Shipping.init();
    ShopKit.init();

    $(document).on('submit', '[data-form-product]', function (event) {
      event.preventDefault();

      var $form = $(this);
      var $parent = $form.closest('[data-box-produto]');

      var $btnComprar = $parent.find('[data-action="add-cart"]');

      var respValidated = Store.validateFormProduct($form);
      var $boxResponse = $parent.find('.msg-response');

      if (respValidated.validated) {
        Store.addItem($form, $parent);
      } else {
        //console.info('não foi');
        Store.setRespValidateProduct(respValidated, $form, $boxResponse);
      }
    });
  },
};

export default Product;
