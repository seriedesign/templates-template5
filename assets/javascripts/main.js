import CartDrawer from './common/cartDrawer';
import Footer from './common/footer';
import Header from './common/header';
import MenuMobile from './common/menuMobile';
import Popup from './components/popup';
import Webforms from './common/webforms';
import ProductPurchase from './components/productPurchase';
import { setNewsletterPopup } from './components/vndaComponents.js';

const page = document.querySelector('body').getAttribute('data-page');

let threshold = 400;
if (window.innerWidth < 768) threshold = 250

window.lazyLoadOptions = {
  elements_selector: ".lazy",
  threshold,
  callback_loaded: (el) => {
    const element = el.closest('.MagicZoom');
    if (element && element.id) {
      MagicZoom && MagicZoom.refresh(element.id);
    }
  },
};

window.addEventListener(
  "LazyLoad::Initialized",
  function (event) {
    window.lazyLoadInstance = event.detail.instance;
  },
  { passive: true }
);

// ==========================================
// Inicialização
// ==========================================
console.log(
  '%cVnda - Tecnologia em Ecommerce',
  'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
);

window.addEventListener('DOMContentLoaded', () => {
  CartDrawer.init();
  Header.init();
  Footer.init();
  Popup.init();
  ProductPurchase.init();
  Webforms.init();

  if (window.innerWidth < 992) MenuMobile.init()

  setNewsletterPopup();

  switch (page) {
    case 'home':
      import('./pages/home')
        .then(({ default: Home }) => {
          Home.init();
        })
        .catch((error) => {
          console.error(error);
        });
      break;

    case 'product':
      import('./pages/product')
        .then(({ default: Product }) => {
          Product.init();
        })
        .catch((error) => {
          console.error(error);
        });
      break;

    case 'tag':
      import('./pages/tag')
        .then(({ default: Tag }) => {
          Tag.init();
        })
        .catch((error) => {
          console.error(error);
        });
      break;

    case 'login':
      import('./pages/login')
        .then(({ default: Login }) => {
          Login.init();
        })
        .catch((error) => {
          console.error(error);
        });
      break;

    case 'page':
      import('./pages/pages')
        .then(({ default: Pages }) => {
          Pages.init();
        })
        .catch((error) => {
          console.error(error);
        });
      break;

    default:
      break;
  }
});
