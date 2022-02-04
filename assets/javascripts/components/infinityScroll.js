export function infinityScroll() {
  window.infinityScroll = {
    pagination: window._pagination,

    productsWrapper: document.querySelectorAll(".products.grid")[0],

    productWrapper: document.querySelectorAll(".products.grid .content")[0],

    button: document.querySelector('[data-load-more]'),

    stopLoading: function () {
      const button = this.button;

      if (button != null) button.parentElement.removeChild(button);
    },

    setCurrentPage: function (_number) {
      const totalPages = this.pagination.total_pages;

      if (_number <= totalPages) {
        this.pagination.current_page = _number;

        if (this.pagination.current_page >= totalPages) this.stopLoading();

        if (_number < totalPages)
          return (this.pagination.next_url =
            this.pagination.pages[_number].url);
      }
    },

    loadProducts: async function () {
      const nextUrl = this.pagination.next_url;

      const response = await fetch(nextUrl);
      const data = await response.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(data, 'text/html');
      return doc.querySelectorAll('.product');
    },

    getNextPage: async function () {
      const currentPage = this.pagination.current_page;
      const wrapper = this.productsWrapper;
      const productWrapper = this.productWrapper;

      console.log(wrapper)

      if (!wrapper.classList.contains('searching')) {
        this.productsWrapper.classList.add('searching');

        const newProducts = await this.loadProducts();

        newProducts.forEach((product) => {
          productWrapper.appendChild(product);
        });

        this.setCurrentPage(currentPage + 1);

        lazyLoadInstance.update();

        store.getPriceProd();

        wrapper.classList.remove('searching');
      }
    },

    init: function () {
      const button = this.button;

      if (typeof this.pagination != undefined) {
        if (button != null) {
          button.addEventListener('click', () => {
            this.getNextPage();
          });
        }
      }
    },
  };

  window.infinityScroll.init();
}
