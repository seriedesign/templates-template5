import { variants } from '../product/content/variants.js';
import { info } from '../product/content/info.js';
import { notify } from '../product/content/notify.js';

import '../product/content/zoom.min.js';

export const product = {
  wrapperImages: $('[data-section-product]').find('[data-product-images]'),
  sliderProduct: $('[data-section-product]').find(
    '[data-product-images] [data-main-slider]'
  ),
  thumbsProduct: $('[data-section-product]').find(
    '[data-product-images] [data-slider-thumbs]'
  ),
  showFirstImages: function () {
    const variants = vnda.variants.all();
    const imagesWithoutSkus = this.sliderProduct.find('.image-without-sku');
    const thumbsWithoutSkus = this.thumbsProduct.find('.image-without-sku');

    if (imagesWithoutSkus.length > 0) {
      imagesWithoutSkus.removeClass('inactive').addClass('active');
      thumbsWithoutSkus.removeClass('inactive').addClass('active');
    } else {
      for (const i = 0; i < variants.length; i++) {
        if (variants[i].main) {
          this.sliderProduct
            .find('[data-image][data-skus-image*="' + variants[i].sku + '"]')
            .addClass('active')
            .removeClass('inactive');

          this.thumbsProduct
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

  init: function () {
    this.showFirstImages();
    this.setGallery();

    notify.init();
    variants.init();
    info.init();
  },
};
