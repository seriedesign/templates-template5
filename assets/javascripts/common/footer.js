const Footer = {
  handleFooterCategories: function () {
    // toggle menu footer nivel 1
    const level1 = document.querySelectorAll(
      '[data-action="toggle-category-footer"]'
    );

    level1.forEach((level) => {
      level.addEventListener('click', () => {
        level.classList.toggle('open');
        console.log('aqui');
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
    this.handleFooterCategories();
  },
};

export default Footer;
