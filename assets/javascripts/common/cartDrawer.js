import { setCartDrawer } from '../components/vndaComponents.js';

const CartDrawer = {
  button: document.querySelectorAll('[data-toggle-cart]'),
  selector: '[data-cart-count]',
  attr: '[data-cart-count-attr]',
  text: '[data-cart-item-text]',

  getCartItens: async function () {
    try {
      const itens = await $.ajax({
        url: '/carrinho/itens',
        type: 'GET',
        dataType: 'text',
      });

      return itens;
    } catch (error) {
      console.error('Erro ao buscar a quantidade de produtos do carrinho');
      console.error(error);
    }
  },

  updateCartCount: async function (_itemsCount = null) {
    let items = _itemsCount;
    if (_itemsCount == null) {
      items = await this.getCartItens();
    }

    $(this.attr).data('cart-count-attr', items);
    $(this.attr).attr('data-cart-count-attr', items);

    $(this.attr).html(items);
    $(this.text).html(items);
  },
  handleOpen: function () {
    const buttons = document.querySelectorAll('[data-action="open-cart"]');

    buttons.forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        window.componentCartDrawer.open();

        //fecha o menu mobile se clicar no botão de carrinho do mmenu
        if (button.classList.contains('-mobile')) {
          window.mmenu.close();
        }
      });
    });
  },
  show: function () {
    window.componentCartDrawer.open();
  },
  init: function () {
    const _this = this;

    // chama construtor do cartDrawer
    setCartDrawer();

    _this.updateCartCount();
    _this.handleOpen();
  },
};

export default CartDrawer;
