import { product } from "./product";

const BuyTogether = {
  init: function(){
    console.log('chamou o buy2')
    $(document).on('submit', '[data-form-product-kit]', function (event) {
      event.preventDefault();

      var $form = $(this);
      var $parent = $form.closest('[data-kit-body]');
      console.log($parent)

      var $btnComprar = $parent.find('[data-kit-button]');

      // var respValidated = Store.validateFormProduct($form);
      var $boxResponse = $parent.find('.resp-validate');
      var attributesCount = document.querySelectorAll('[data-buy-together]');
      console.log(document.querySelectorAll('[data-buy-together]'))
      product.addItemKit(
        document.querySelectorAll('[data-buy-together]'),
        $parent
      );
      // if (respValidated.validated && attributesCount.length > 0) {
      //   product.addItemKit(
      //     document.querySelectorAll('[data-buy-together]'),
      //     $parent
      //   );
      // } else {
      //   product.setRespValidateProduct(respValidated, $form, $boxResponse);
      // }
    });

    // handle form submit kit
    $('[data-kit-button]').on('click', function (e) {
      console.log('clicou')
      e.preventDefault();

      // var $kit_body = $(this).parent().closest('[data-kit-body]');
      var $kit_products = $('[data-form-product-kit]');
      console.log($kit_products)
      $kit_products.trigger('submit');
    });
  }
}

export default BuyTogether;
