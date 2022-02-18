import Swiper, { Navigation, Pagination } from 'swiper';

import { pagination } from '../components/products/content/pagination.js';


const home = {
  setBannerRotative: () => {
    const bannerRotative = document.querySelectorAll('[data-banner-rotative]');

    bannerRotative.forEach((section) => {
      const carousel = section.querySelector('.swiper');
      const pagination = section.querySelector('.swiper-pagination');
      const next = section.querySelector('.swiper-button-next');
      const prev = section.querySelector('.swiper-button-prev');

      new Swiper(carousel, {
        modules: [Navigation, Pagination],
        slidesPerView: 1,
        spaceBetween: 0,
        watchOverflow: true,
        autoHeight: true,
        preloadImages: false,
        lazy: true,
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

    console.log(bannerRotative)
  },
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
        modules: [Navigation, Pagination],
        slidesPerView: 3,
        spaceBetween: 16,
        watchOverflow: true,
        preloadImages: false,
        lazy: true,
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
  init: function () {
    this.setBannerRotative();
    this.setProductsCarousel();

    pagination.init();
  },
};

export default home;
