const Footer = {
  handleCategories: function () {
    // toggle menu footer nivel 1
    const level1 = document.querySelectorAll(
      '[data-action="toggle-category-footer"]'
    );

    level1.forEach((level) => {
      level.addEventListener('click', () => {
        level.classList.toggle('open');
      });
    });

    // toggle menu footer nivel 1
    const level2 = document.querySelectorAll(
      '[data-action="toggle-menu-footer"]'
    );

    level2.forEach((level) => {
      level.addEventListener('click', () => {
        level.classList.toggle('open');
      });
    });
  },
  init: function () {
    const _this = this;

    _this.handleCategories();
  },
};

export default Footer;
