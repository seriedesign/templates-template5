import Zoom from '../components/zoom.min.js';

import FormNotify from '../components/formNotify';
import Shipping from '../components/shipping';
import setCarousel from '../components/carousel';
import GroupShop from '../components/groupShop.js';

import { updatePriceBlock } from '../components/utilities';

import Swiper, { Navigation, Thumbs, Lazy, Pagination } from 'swiper';
Swiper.use([Navigation, Thumbs, Lazy, Pagination]);

window.sliderProduct = [];

const Product = {
  sectionProduct: document.querySelector('[data-section-product]'),
  wrapperImages: document.querySelector('[data-product-images]'),
  sliderProduct: document.querySelector('[data-product-images] [data-main-slider]'),
  thumbsProduct: document.querySelector('[data-product-images] [data-slider-thumbs]'),
  /* 
    Exibe as primeiras imagens do produto
    ** Importante para quando houver imagem por sku **
  */
  showFirstImages: function () {
    const _this = this;
    const id = document.querySelector('[data-section-product] [data-product-id]').getAttribute('data-product-id');
    const variants = window.productVariants[id];
    const imagesWithoutSkus = _this.sliderProduct.querySelector('.image-without-sku');
    const thumbsWithoutSkus = _this.thumbsProduct.querySelector('.image-without-sku');

    if (imagesWithoutSkus && imagesWithoutSkus.length > 0) {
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
          const imagesWithSku = _this.sliderProduct.querySelectorAll(
            '[data-image][data-skus-image*="' + variants[i].sku + '"]'
          );

          imagesWithSku.forEach((image) => {
            image.classList.remove('-inactive');
            image.classList.add('-active');
          });

          const thumbsWithoutSku = _this.thumbsProduct.querySelectorAll(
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
    const _this = this;

    const thumbs = new Swiper('.swiper[data-slider-thumbs]', {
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

    window.addEventListener('click', (event) => {
      const element = event.target;

      if (element.getAttribute('data-image-thumb') != null) {
        let slideIndex = 0;
        const allVisibleThumbs = document.querySelectorAll(
          '[data-image-thumb].-active, [data-image-thumb].image-without-sku'
        );

        for (let index = 0; index < allVisibleThumbs.length; index++) {
          const thumb = allVisibleThumbs[index];
          if (thumb === element) {
            slideIndex = index;
            break;
          }
        }

        const allThumbs = document.querySelectorAll('[data-image-thumb]');
        allThumbs.forEach(thumb => thumb.classList.remove('-selected'))
        element.classList.add('-selected');
        
        gallery.slideTo(slideIndex);
      }
    });

    window.sliderProduct.push(gallery);
    window.sliderProduct.push(thumbs);
  },
  setProductTabs: function () {
    const sections = document.querySelectorAll('.secondary-infos');

    sections.forEach((section) => {
      const tabs = section.querySelectorAll('.tabs .titulo');
      const contentsWrapper = section.querySelector('.contents');
      const contents = section.querySelectorAll('.content');

      tabs.forEach((tab) => {
        tab.addEventListener('click', (event) => {
          event.preventDefault();

          const id = tab.getAttribute('data-content');
          const content = contentsWrapper.querySelector(id);

          // remove o active de todas as tabs
          tabs.forEach((checkTab) => checkTab.classList.remove('-active'));
          contents.forEach((checkContent) => checkContent.classList.remove('-active'));

          // adiciona active na tab clicada
          tab.classList.add('-active');
          content.classList.add('-active');
        });
      });
    });
  },
  init: function () {
    const _this = this;

    _this.showFirstImages();
    _this.setGallery();
    _this.setProductTabs();

    FormNotify.init();
    Shipping.init();

    setCarousel();
    updatePriceBlock();

    // Inicializa o compre junto apenas após o load
    window.addEventListener('load', () => {
      GroupShop.init();
    });
  },
};

export default Product;
