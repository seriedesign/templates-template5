import Store from './store';

import { formatMoney } from '../components/utilities';

const GroupShop = {
  products: document.querySelectorAll('[data-prod-group-shop]'),
  selectedProducts: [],
  //Marca/desmarca o produto para adição
  handleSelection: function (currentProduct) {
    const { selectedProducts, addItemToBuy, removeItem } = GroupShop;

    if (selectedProducts.length > 0) {
      const match = selectedProducts.filter((product) => {
        return product.ref == currentProduct.getAttribute('data-prod-ref');
      });

      if (match.length == 0) {
        addItemToBuy(currentProduct);
      } else {
        removeItem(currentProduct);
      }
    } else {
      // Sem produto nenhum, adicionar normalmente o primeiro
      addItemToBuy(currentProduct);
    }
  },

  // Adiciona item na array para adição futura
  addItemToBuy: function (product) {
    const sku = product.querySelector(`[name="sku"]`).value;
    const ref = product.getAttribute('data-prod-ref');

    const price = Number(
      product.querySelector('[data-price]').getAttribute('data-price')
    );
    const discountPercent = product.getAttribute('data-discount-percent');

    // Muda sinalização do botão
    const button = product.querySelector('.add-to-group');
    if (button) button.classList.add('-group-selected');

    // Bloqueia troca de atributo
    product.querySelector('[data-product-attributes]').classList.add('-locked');

    // Adiciona produto na array
    GroupShop.selectedProducts.push({ ref, sku, price, discountPercent });

    // Atualiza Preço
    GroupShop.updateFinalPrice();
  },

  // Remove item da array para adição futura
  removeItem: function (product) {
    for (let index = 0; index < GroupShop.selectedProducts.length; index++) {
      const selectedProduct = GroupShop.selectedProducts[index];

      if (selectedProduct.ref == product.getAttribute('data-prod-ref')) {
        // Muda sinalização do botão
        const button = product.querySelector('.add-to-group');
        if (button) button.classList.remove('-group-selected');

        // Libera troca de atributo
        product
          .querySelector('[data-product-attributes]')
          .classList.remove('-locked');

        // Remove produto da array de adição
        GroupShop.selectedProducts.splice(index, 1);
        break;
      }
    }

    // Atualiza Preço
    GroupShop.updateFinalPrice();
  },

  // Atualiza exibição de valores
  updateFinalPrice: function () {
    const { selectedProducts } = GroupShop;
    const purchaseWrapper = document.querySelector('.group-shop .purchase');

    if (selectedProducts.length == 0) {
      if (purchaseWrapper) purchaseWrapper.classList.add('-hidden');
    } else {
      document
        .querySelector('.group-shop .purchase')
        .classList.remove('-hidden');

      let total = 0;
      let discountTotal = 0;
      let productsWithDiscount = 0;
      let originalPrice = 0;

      // Soma os valores dos produtos selecionados, já considerando se tem desconto informado
      selectedProducts.forEach((product) => {
        let prodPrice = product.price;
        let discountPercent = Number(product.discountPercent);

        originalPrice += prodPrice;

        if (discountPercent != 0) {
          const discount = prodPrice * (discountPercent / 100);

          prodPrice = prodPrice - discount;
          discountTotal = discountTotal + discountPercent;
          productsWithDiscount++;
        }

        total = total + prodPrice;
      });

      // Verifica se há desconto no produto principal
      const currProdPriceWrapper = document.querySelector(
        '[data-section-product] [data-price]'
      );

      let currProdPrice = Number(
        currProdPriceWrapper.getAttribute('data-price')
      );
      let currProdDiscountPercent = Number(
        currProdPriceWrapper.getAttribute('data-discount-percent')
      );

      originalPrice += currProdPrice;

      if (currProdDiscountPercent != 0) {
        const discount = currProdPrice * (currProdDiscountPercent / 100);
        currProdPrice = currProdPrice - discount;

        discountTotal = discountTotal + currProdDiscountPercent;
        productsWithDiscount++;
      }

      total = total + currProdPrice;
      discountTotal = discountTotal / productsWithDiscount;

      document.querySelector(
        '.group-shop .purchase .text'
      ).innerText = `Compre os ${selectedProducts.length + 1} produtos por`;
      document.querySelector('.group-shop .purchase .price').innerText =
        formatMoney(total);

      if (discountTotal != 0) {
        document.querySelector(
          '.group-shop .purchase .original-price'
        ).innerText = formatMoney(originalPrice);

        document.querySelector(
          '.group-shop .purchase .discount-percent'
        ).innerText = `-${discountTotal.toFixed(1)}%`;
      }
    }
  },

  // Adiciona os produtos selecionados e o produto principal
  addProducts: function () {
    var btnComprar = document.querySelector('[data-group-shop-add]');

    let data = {
      items: [],
    };

    // Produtos selecionados no compre junto
    for (let index = 0; index < GroupShop.selectedProducts.length; index++) {
      const product = GroupShop.selectedProducts[index];
      data.items.push({
        sku: product.sku,
        quantity: 1,
      });
    }

    // Produto principal da página
    const product = document.querySelector('[data-section-product]');
    data.items.push({
      sku: product.querySelector(`[name="sku"]`).value,
      quantity: product.querySelector(`[name="quantity"]`).value,
    });

    const json_data = JSON.stringify(data);

    console.info('addItemKit', data);
    console.info('addItemKit', json_data);

    if (!btnComprar.classList.contains('-adding')) {
      $.ajax({
        url: '/carrinho/adicionar/kit',
        type: 'POST',
        dataType: 'json',
        contentType: 'application/json; charset=utf-8',
        xhrFields: {
          withCredentials: true,
        },
        cache: false,
        data: json_data,
        beforeSend: function () {
          btnComprar.classList.add('-adding');
        },
      })
        .done(function (resp) {
          console.log('success');
          console.info(resp);

          Store.addItemResult(
            $(product),
            'produto-adicionado',
            resp,
            $(product)
          );
        })
        .fail(function (resp) {
          console.log('error');
          console.error(resp);
          console.error(resp.responseText);
          console.error(resp.responseText.error);

          Store.addItemResult($(product), 'erro-adicionar', resp, $(product));
        })
        .always(function () {
          console.log('complete');
          btnComprar.classList.remove('-adding');
        });
    }
  },

  init: function () {
    const { products, handleSelection, addProducts } = GroupShop;

    if (products.length > 0) {
      //Adiciona todos os produtos no compre junto no load da loja

      products.forEach((product) => {
        handleSelection(product);
      });

      // Lida com o clique no botão de adicionar/remover produto
      products.forEach((product) => {
        const button = product.querySelector('.add-to-group');
        if (button)
          button.addEventListener('click', () => {
            handleSelection(product);
          });
      });

      // Lida com o botão de adicionar os produtos do compre junto
      document
        .querySelector('[data-group-shop-add]')
        .addEventListener('click', () => {
          addProducts();
        });

      // atualiza o preço final se algum dos componentes de preço mudar
    }
  },
};

export default GroupShop;
