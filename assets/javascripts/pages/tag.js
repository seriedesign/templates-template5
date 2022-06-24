import { setFilters } from '../components/vndaComponents.js';

const Tag = {
  init: function () {
    setFilters();
    InfinityScroll.init();
  },
};

export default Tag;
