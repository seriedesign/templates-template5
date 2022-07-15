import { formatMoney } from '../components/utilities';

const Shipping = {
  setShipping: function () {
    let form = document.querySelector('[name="shipping-form"]');
    let inputValue = form.querySelector('.input');
    let btnSubmit = form.querySelector('.action');
    var textBtnDefault = form.querySelector('.action').innerHTML;
    let printResults = document.querySelector('[data-list-shipping]');
    let zipcode = '';

    inputValue.addEventListener('input', (e) => {
      var x = e.target.value.replace(/\D/g, '').match(/(\d{0,5})(\d{0,3})/);
      e.target.value = !x[2] ? x[1] : x[1] + '-' + x[2];
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      console.log(document.querySelector('[data-product-box]'));

      var sku = document.querySelector('[data-product-box] [name="sku"]').value;
      var quantity = document.querySelector(
        '[data-product-box] [name="quantity"]'
      ).value;

      zipcode = inputValue.value;
      zipcode = zipcode.replace('-', '');

      if (zipcode.length == 8) {
        $.ajax({
          url: '/frete_produto',
          cache: false,
          type: 'POST',
          dataType: 'json',
          data: {
            sku: sku,
            zip: zipcode,
            quantity: quantity,
          },
          beforeSend: function () {
            form.classList.remove('error');
            form.classList.add('sending');
            btnSubmit.innerHTML = 'Enviando';
          },
        })
          .done(function (resp) {
            // console.log(resp)

            var methods = JSON.parse(resp.methods),
              address = resp.address_details,
              result =
                '<h4 class="street">' +
                address.street_name +
                ' - ' +
                address.neighborhood +
                ', ' +
                address.city +
                '/' +
                address.state +
                '</h4>';

            result += '<ul class="shipping-list">';

            methods.forEach(function (method) {
              //console.log(method)
              var price = method.price,
                days = method.delivery_days;

              price = price == 0 ? 'Grátis' : formatMoney(price);

              result +=
                '<li class="shipping-list-item" ><div class="method"><p class="type">' +
                method.name +
                '</p><p class="price">' +
                price +
                '</p></div><span class="prazo">' +
                method.description +
                '</span></li>';
            });

            result += '</ul>';

            printResults.innerHTML = result;
            //console.log(methods, address)
          })
          .fail(function (error) {
            form.classList.add('error');
            form.querySelector('.msg-error').classList.add('visible');
            form.querySelector('.msg-error').innerHTML =
              ' Ocorreu um erro ao calcular o frete, favor verifique seu cep.';
            btnSubmit.innerHTML = 'Enviado';

            setTimeout(function () {
              form.classList.remove('error');
              form.querySelector('.msg-error').classList.remove('visible');
              btnSubmit.innerHTML = textBtnDefault;
            }, 3500);

            form.reset();
          })
          .always(function () {
            form.classList.remove('sending');
            btnSubmit.innerHTML = textBtnDefault;
          });
      } else {
        form.classList.add('error');
        form.querySelector('.msg-error').classList.add('visible');
        form.querySelector('.msg-error').innerHTML = 'Formato de CEP inválido';
        btnSubmit.innerHTML = 'Enviado';
      }
    });
  },
  init: function () {
    var _this = this;

    _this.setShipping();
  },
};

export default Shipping;
