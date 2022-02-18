import { header } from '../components/header.js';
import { footer } from '../components/footer.js';
import { cart } from '../components/cart';

export const pages = {
  init: () => {
    cart.init();
    
    header.init();

    footer.init();
  },
};
