import Swiper from 'swiper';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

export default function setDepoimentos() {
  const depoimentos = document.querySelectorAll('[data-depoimentos]');

  depoimentos.forEach((section) => {
    const config = {
      autoplayActive: section.getAttribute('data-autoplay-active') === 'true',
      autoplayDelay: parseInt(section.getAttribute('data-autoplay-delay'), 10) * 1000,
      transitionSpeed: parseInt(section.getAttribute('data-transition-speed'), 10) * 1000
    };

    const carousel = section.querySelector('.swiper');
    const pagination = section.querySelector('.swiper-pagination');
    const next = section.querySelector('.swiper-button-next');
    const prev = section.querySelector('.swiper-button-prev');

    const newFullbanner = new Swiper(carousel, {
      modules: [Navigation, Pagination, Autoplay],
      slidesPerView: 1,
      spaceBetween: 16,
      watchOverflow: true,
      speed: config.transitionSpeed,
      autoplay: config.autoplayActive ? {
        delay: config.autoplayDelay,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      } : false,
      navigation: {
        nextEl: next,
        prevEl: prev,
        disabledClass: '-disabled',
      },
      pagination: {
        el: pagination,
        type: 'bullets',
        clickable: true,
      },
    });

    if (config.autoplayActive) {
      newFullbanner.autoplay.stop();

      const eventType = window.mobile ? 'scroll' : 'mousemove';
      window.addEventListener(eventType, newFullbanner.autoplay.start, { once: true });
    }
  });
}
