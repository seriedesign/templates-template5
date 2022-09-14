import { setFilters } from '../components/vndaComponents.js';
import InfinityScroll from '../components/infinityScroll';
import { updatePriceBlock } from '../components/utilities.js';

const Tag = {
  init: function () {
    setFilters();
    updatePriceBlock();

    InfinityScroll.init();
  },
};

export default Tag;
