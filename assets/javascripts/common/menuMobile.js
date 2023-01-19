// import MmenuLight from 'mmenu-light';

const MenuMobile = {
  // setMenuMobile: function () {
  //   const mmenuWrapper = document.querySelector('#mm-menu-mobile');
  //   const mmenu = new MmenuLight(mmenuWrapper);

  //   //precisa do navigaerion e do drawer
  //   const navigator = mmenu.navigation({
  //     title: 'Menu',
  //   });

  //   const drawer = mmenu.offcanvas();

  //   document
  //     .querySelector('[data-action="open-menu-mobile"]')
  //     .addEventListener('click', (e) => {
  //       e.preventDefault();

  //       drawer.open();
  //     });

  //   document
  //     .querySelector('[data-action="close-menu-mobile"]')
  //     .addEventListener('click', (e) => {
  //       e.preventDefault();

  //       drawer.close();
  //     });

  //   window.mmenu = drawer;
  // },
  setMenuMobile: function () {
    const btnOpenMenu = document.querySelector('[data-action="open-menu-mobile"]');
    const menuMobile = document.getElementById('menu-mobile');
    const btnSubmenus = document.querySelectorAll('[data-target]');
    const wrapper = document.getElementById('wrapper');
    const overlay = document.createElement('div');
    const btnCloseMenu = document.querySelector('[data-action="close-menu-mobile"]');
    overlay.classList.add('overlay');

    /* Evento para abrir e recolher submenus */
    btnSubmenus.forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(e.currentTarget.dataset.target);
        const panel = e.currentTarget.closest('.opened');

        if (e.currentTarget.classList.contains('next')) {
          target.classList.add('opened');
          target.classList.remove('hidden');
          panel.classList.remove('opened');
          panel.classList.add('submenu-opened');
        } else {
          target.classList.add('opened');
          panel.classList.remove('opened');
          target.classList.remove('submenu-opened');
          setTimeout(() => {
            panel.classList.add('hidden');
          }, 600);
        }
      });
    });

    /* Evento para abrir o menu */
    btnOpenMenu.addEventListener('click',() => {
      document.documentElement.classList.add('menu-opened');
      document.body.classList.add('menu-opened');
      menuMobile.classList.add('opened');
      wrapper.appendChild(overlay);
      setTimeout(() => {
        overlay.classList.add('bg');        
      }, 500);
    });

    /* Evento para fechar o menu */
    overlay.addEventListener('click', () => {
      menuMobile.classList.remove('opened');
      wrapper.removeChild(overlay);
      setTimeout(() => {
        document.body.classList.remove('menu-opened');
        document.documentElement.classList.remove('menu-opened');
      }, 500);
    });

    btnCloseMenu.addEventListener('click', () => {
      menuMobile.classList.remove('opened');
      wrapper.removeChild(overlay);
      setTimeout(() => {
        document.body.classList.remove('menu-opened');
        document.documentElement.classList.remove('menu-opened');
      }, 500);
    });
  },
  init: function () {
    const _this = this;
    if ($(window).width() <= 991){
      _this.setMenuMobile();
    }
  },
};

export default MenuMobile;
