import { header } from '../components/header.js';
import { footer } from '../components/footer.js';

export const pages = {
  init: () => {
    header.init();

    footer.init();
  },
};
