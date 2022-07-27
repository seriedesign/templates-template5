import Zoom from '../components/zoom.min.js';

import FormNotify from '../components/formNotify';
import Shipping from '../components/shipping';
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
  sectionProduct: document.querySelector('[data-section-product]'),
  wrapperImages: document.querySelector('[data-product-images]'),
  sliderProduct: document.querySelector(
    '[data-product-images] [data-main-slider]'
  ),
  thumbsProduct: document.querySelector(
    '[data-product-images] [data-slider-thumbs]'
  ),
  /* 
    Exibe as primeiras imagens do produto
    ** Importante para quando houver imagem por sku **
  */
  showFirstImages: function () {
    var _this = this;
    var variants = vnda.variants.all();

    var imagesWithoutSkus =
      _this.sliderProduct.querySelector('.image-without-sku');
    var thumbsWithoutSkus =
      _this.thumbsProduct.querySelector('.image-without-sku');

    if (imagesWithoutSkus.length > 0) {
      /* Todas as imagens sem skus são exibidas sempre */
      imagesWithoutSkus.classList.remove('-inactive');
      imagesWithoutSkus.classList('-inactive').classList.add('-active');

      thumbsWithoutSkus.classList.remove('-inactive');
      thumbsWithoutSkus.classList('-inactive').classList.add('-active');
    } else {
      /* Percorre todas as variantes */
      for (var i = 0; i < variants.length; i++) {
        if (variants[i].main) {
          //console.info(variants[i]);

          /* Procura a imagem que contém o sku e a exibe */
          var imagesWithSku = _this.sliderProduct.querySelectorAll(
            '[data-image][data-skus-image*="' + variants[i].sku + '"]'
          );

          imagesWithSku.forEach((image) => {
            image.classList.remove('-inactive');
            image.classList.add('-active');
          });

          var thumbsWithoutSku = _this.thumbsProduct.querySelectorAll(
            '[data-image-thumb][data-skus-image*="' + variants[i].sku + '"]'
          );

          thumbsWithoutSku.forEach((thumb) => {
            thumb.classList.remove('-inactive');
            thumb.classList.add('-active');
          });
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

    $(document).on('click', '[data-image-thumb]:visible', function (e) {
      e.preventDefault();

      gallery.slideTo($(this).index('[data-image-thumb]:visible'));
    });

    window.sliderProduct.push(gallery);
    window.sliderProduct.push(thumbs);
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
    _this.setProductTabs();

    FormNotify.init();
    Shipping.init();

    setCarousel();
    updatePriceBlock();

    // Inicializa o compre junto apenas após o loas
    window.onload = () => {
      GroupShop.init();
    };
  },
};

export default Product;
