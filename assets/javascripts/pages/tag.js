import { setFilters } from '../components/vndaComponents.js';
import InfinityScroll from '../components/infinityScroll';

const Tag = {
  init: function () {
    setFilters();
    InfinityScroll.init();
  },
};

export default Tag;
