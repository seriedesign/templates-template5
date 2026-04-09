import Swiper from 'swiper';
import { Navigation, Pagination, Autoplay } from 'swiper/modules'

export default function setBrandsCarousel() {
  const brandsContainers = document.querySelectorAll("[data-swiper-brands]");

  brandsContainers.forEach((brandsContainer) => {
    const config = {
      autoplayActive: brandsContainer.getAttribute('data-autoplay-active') === 'true',
      autoplayDelay: parseInt(brandsContainer.getAttribute('data-autoplay-delay'), 10) * 1000,
      transitionSpeed: parseInt(brandsContainer.getAttribute('data-transition-speed'), 10) * 1000
    };

    const brandsSwiper = new Swiper(brandsContainer.querySelector('.swiper'), {
      modules: [Autoplay, Navigation, Pagination],
      slidesPerView: 6,
      slidesPerGroup: 2,
      spaceBetween: 16,
      watchOverflow: true,
      preloadImages: false,
      speed: config.transitionSpeed,
      autoplay: config.autoplayActive ? {
        delay: config.autoplayDelay,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      } : false,
      navigation: {
        nextEl: brandsContainer.querySelector('.swiper-button-next'),
        prevEl: brandsContainer.querySelector('.swiper-button-prev'),
      },
      pagination: {
        el: brandsContainer.querySelector('.swiper-pagination'),
        type: 'bullets',
        clickable: true,
      },
      breakpoints: {
        992: {
          slidesPerView: 8,
        },
        1368: {
          slidesPerView: 10,
        },
      }
    });

    if (config.autoplayActive) {
      brandsSwiper.autoplay.stop();

      const initAutoplay = () => {
        brandsSwiper.autoplay.start();
      }

      const eventType = (window.innerWidth <= 1024) ? 'scroll' : 'mousemove'
      window.addEventListener(eventType, initAutoplay, { once: true });
    }
  });
}
