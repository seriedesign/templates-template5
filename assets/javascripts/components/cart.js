export const cart = {
  import: function () {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.onload = function () {
      window.componentCartDrawer = new Vnda.Component.CartDrawer({
        version: 'v16',
        display: 'list',
        startOpen: false,
        anchor: 'right',
        freeShipping: false,
        disableShippingCalculation: true,
      });

      componentCartDrawer.render(
        document.getElementById('component-cart-drawer')
      );
    };
    script.src = 'https://template5.vnda.dev/components/cart-drawer.v12.js';
    document.getElementsByTagName('head')[0].appendChild(script);
  },
  init: function () {
    this.import();
  },
};
