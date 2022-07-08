import CartDrawer from './common/cartDrawer';
import Footer from './common/footer';
import Header from './common/header';
import MenuMobile from './common/menuMobile';
import Popup from './components/popup';
import Webforms from './common/webforms';
import ProductPurchase from './components/productPurchase';

import { setNewsletterPopup } from './components/vndaComponents.js';

const page = document.querySelector('body').getAttribute('data-page');

// ==========================================
// Inicialização
// ==========================================
console.log(
  '%cVnda - Tecnologia em Ecommerce',
  'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
);

window.addEventListener('DOMContentLoaded', () => {
  Popup.init();
  Webforms.init();
  CartDrawer.init();
  MenuMobile.init();
  Header.init();
  Footer.init();
  ProductPurchase.init();

  setNewsletterPopup();

  if (page == 'home') {
    import('./pages/home')
      .then(({ default: Home }) => {
        Home.init();
      })
      .catch((error) => {
        console.error(error);
      });
  }

  if (page == 'product') {
    import('./pages/product')
      .then(({ default: Product }) => {
        Product.init();
      })
      .catch((error) => {
        console.error(error);
      });
  }

  if (page == 'tag') {
    import('./pages/tag')
      .then(({ default: Tag }) => {
        Tag.init();
      })
      .catch((error) => {
        console.error(error);
      });
  }

  if (page == 'login') {
    import('./pages/login')
      .then(({ default: Login }) => {
        Login.init();
      })
      .catch((error) => {
        console.error(error);
      });
  }

  if (page == 'page') {
    import('./pages/pages')
      .then(({ default: Pages }) => {
        Pages.init();
      })
      .catch((error) => {
        console.error(error);
      });
  }
});
