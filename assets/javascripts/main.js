import { pages } from './pages/main.js';
import { INSTITUCIONAL } from './utils/constants.js';

window.addEventListener(
  'DOMContentLoaded',
  async () => {
    let page = $('body').data('page');

    pages.init();

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.onload = function(){
      window.componentCartDrawer = new Vnda.Component.CartDrawer({
        version: 'v12',
        display: 'list',
        startOpen: false,
        anchor: 'right',
        freeShipping: false,
        disableShippingCalculation: true,
      });
  
      componentCartDrawer.render(document.getElementById('component-cart-drawer'));  
    };
    script.src = 'https://template5.vnda.dev/components/cart-drawer.v12.js';
    document.getElementsByTagName('head')[0].appendChild(script);
 
    if (page !== 'page') {
      (await import(`./pages/${page}`)).default.init();
    } else {
      page = document.location.href.split('/').pop();

      if (INSTITUCIONAL[page] !== undefined) {
        (
          await import(`./pages/institucional/${INSTITUCIONAL[page]}`)
        ).default.init();
      }
    }

    console.info(
      '%cVnda - Tecnologia em Ecommerce',
      'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
    );
  },
  { passive: true }
);
