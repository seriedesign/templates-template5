import { setFilters } from '../components/vndaComponents.js';
import InfinityScroll from '../components/infinityScroll';
import { updatePriceBlock } from '../components/utilities.js';
updatePriceBlock;

const Tag = {
  init: function () {
    setFilters();
    updatePriceBlock();

    InfinityScroll.init();
  },
};

export default Tag;
