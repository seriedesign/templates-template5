const CartDrawer = {
  button: document.querySelectorAll('[data-toggle-cart]'),
  countWrapper: document.querySelector('[data-cart-count]'),

  setCartDrawer: function() {
    // Seleciona o elemento
    const root = document.querySelector('#component-cart-drawer-root');
  
    // Define frete grátis
    const free_shipping_value = root.getAttribute('data-free');

    // Inicia o componente
    const componentCartDrawer = new Vnda.Component.CartDrawer({
      anchor: 'right',
      display: 'list',
      startOpen: false,
      titleCart: 'Carrinho de compras',
      disableShippingCalculation: true,
      freeShipping: free_shipping_value,
    });

    // Renderiza o componente
    componentCartDrawer.render(root);


    // Adiciona o componente ao escopo global
    window.componentCartDrawer = componentCartDrawer;
  },

  getCartItens: async function () {
    try {
      const response = await fetch('/carrinho/itens');
      const itens = await response.json()
      return itens;

    } catch (error) {
      console.error('Erro ao buscar a quantidade de produtos do carrinho');
      console.error(error);
    }
  },

  updateCartCount: async function (_itemsCount = null) {
    let items = _itemsCount;
    if (_itemsCount == null) items = await this.getCartItens();

    this.countWrapper.innerHTML = items;
  },

  handleOpen: function () {
    const buttons = document.querySelectorAll('[data-action="open-cart"]');

    buttons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        window.componentCartDrawer.open();

        //fecha o menu mobile se clicar no botão de carrinho do mmenu
        if (button.classList.contains('-mobile')) {
          const menuMobile = document.getElementById('menu-mobile');
          const wrapper = document.getElementById('wrapper');
          const overlay = document.querySelector('.overlay');
          menuMobile.classList.remove('opened');
          wrapper.removeChild(overlay);
          setTimeout(() => {
            document.body.classList.remove('menu-opened');
            document.documentElement.classList.remove('menu-opened');
          }, 500);
        }
      });
    });
  },

  show: function () {
    window.componentCartDrawer.open();
  },

  init: function () {
    const _this = this;

    _this.updateCartCount();
    _this.setCartDrawer();
    _this.handleOpen();
  },
};

export default CartDrawer;
