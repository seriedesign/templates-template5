import Swiper from 'swiper';
import { Pagination, Autoplay } from 'swiper/modules';

export default function setIconsHorizontal() {
  const sections = document.querySelectorAll('[data-icons-horizontal]');

  sections.forEach((section) => {
    const config = {
      autoplayActive: section.getAttribute('data-autoplay-active') === 'true',
      autoplayDelay: parseInt(section.getAttribute('data-autoplay-delay'), 10) * 1000,
      transitionSpeed: parseInt(section.getAttribute('data-transition-speed'), 10) * 1000,
    };

    const carousel = section.querySelector('.swiper');
    const pagination = section.querySelector('.swiper-pagination');

    const iconsSwiper = new Swiper(carousel, {
      modules: [Pagination, Autoplay],
      slidesPerView: 1,
      spaceBetween: 24,
      watchOverflow: true,
      preloadImages: false,
      centerInsufficientSlides: true,
      speed: config.transitionSpeed,
      autoplay: config.autoplayActive ? {
        delay: config.autoplayDelay,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      } : false,
      pagination: {
        el: pagination,
        type: 'bullets',
        clickable: true,
      },
      breakpoints: {
        768: {
          spaceBetween: 30,
          slidesPerView: 'auto',
        },
      },
    });

    if (config.autoplayActive) {
      iconsSwiper.autoplay.stop();

      const eventType = window.mobile ? 'scroll' : 'mousemove';
      window.addEventListener(eventType, iconsSwiper.autoplay.start, { once: true });
    }
    
  });
}
