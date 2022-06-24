// ===============================================================
// CART DRAWER
// ===============================================================
export function setCartDrawer() {
  window.addEventListener('load', () => {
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

    // Evento de abertura está no arquivo cartDrawer.js
  });
}

// ===============================================================
// NEWSLETTER POPUP
// ===============================================================
export function setNewsletterPopup() {
  window.addEventListener('load', () => {
    // Seleciona o elemento
    const root = document.querySelector('#component-popup-newsletter-root');

    if (root) {
      // Define propriedades do componente
      let maxWidth = window.data_popup.maxWidth;
      let imageUrl = window.data_popup.imageUrl;
      let title = window.data_popup.title;
      let description = window.data_popup.description;
      let subdomain = window.data_popup.subdomain;
      let successMessage = window.data_popup.success;

      // Inicia o componente
      const componentNewsletterPopup = new Vnda.Component.NewsletterPopup({
        maxWidth: maxWidth,
        maxHeight: 500,
        imageUrl: imageUrl,
        imagePosition: 'left',
        popupPosition: 'center',
        title: title,
        description: description,
        textBtnSubmit: 'Enviar',
        classBtnSubmit: 'btn-newsletter',
        formKey: `${subdomain}-newsletter`,
        hasNameField: false,
        hasLastNameField: false,
        hasDateOfBirthField: false,
        hasPhoneField: false,
        successMessage: successMessage,
        delay: 500,
        frequency: '7',
        language: 'pt-BR',
      });

      // Renderiza o componente
      componentNewsletterPopup.render(root);
    }
  });
}

// ===============================================================
// FILTROS
// ===============================================================
export function setFilters() {
  var componentFilters;
  var properties = [];

  // Seleciona o elemento
  var root = document.querySelector('#component-products-filter-root');
  var openMobile = document.getElementById('open-filter-mobile');

  // Define filtros de categoria
  let tags = aggregations.types.categoria && [
    {
      title: 'Categoria',
      type: 'categoria',
      style: 'list',
      options: aggregations.types.categoria,
    },
  ];

  // Define filtros do primeiro atributo
  let property1 = aggregations.properties.property1.length > 0 && {
    title: 'Tamanho',
    property: 'property1',
    style: 'list',
    options: aggregations.properties.property1,
  };

  if (property1) {
    properties.push(property1);
  }

  // Define filtros do segundo atributo
  let property2 = aggregations.properties.property2.length > 0 && {
    title: 'Cor',
    property: 'property2',
    style: 'colors',
    colorsProps: {
      showTitle: true,
      showColor: true,
    },
    options: aggregations.properties.property2,
  };

  if (property2) {
    properties.push(property2);
  }

  // Define filtros do terceiro atributo
  let property3 = aggregations.properties.property3.length > 0 && {
    title: 'Tecido',
    property: 'property3',
    style: 'grid',
    gridProps: {
      columns: 4,
    },
    options: aggregations.properties.property3,
  };

  if (property3) {
    properties.push(property3);
  }

  // Define frete grátis
  const range_price = root.getAttribute('data-range');

  window.addEventListener('load', () => {
    var windowSize = window.outerWidth;
    var mode;

    if (windowSize >= 992) {
      mode = 'vertical';
    } else {
      mode = 'drawer';
    }

    if (filterRange.length > 0) {
      const convertedPrices = filterRange.map((range) => {
        var itens = [];
        range.map((item) => {
          itens.push(parseFloat(item));
        });
        return itens;
      });

      filterRange = convertedPrices.sort((a, b) => a[0] - b[0]);
    } else {
      filterRange = [
        [1, 99.99],
        [100, 199.99],
        [200, 399.99],
        [300, 399.99],
        [400, 499.99],
      ];
    }

    // Inicia o componente
    componentFilters = new Vnda.Component.ProductsFilter({
      mode: mode,
      hasSort: true,
      filterOnClick: false,
      resetMode: 'all',
      // tags type "categoria"
      tags: tags,
      // properties
      properties: properties,
      // price
      price: [aggregations.min_price, aggregations.max_price],
      priceProps: {
        mode: 'options',
        options: filterRange,
      },
    });

    // Renderiza o
    componentFilters.render(root);

    // atualiza botão de abrir drawer
    if (mode == 'drawer' && componentFilters) {
      openMobile.addEventListener('click', componentFilters.toggle);
    }
  });

  window.addEventListener('resize', function () {
    var windowSize = window.outerWidth;

    //atualiza o modo do filtro
    if (windowSize >= 992 && componentFilters.mode == 'drawer') {
      componentFilters.mode = 'vertical';
      componentFilters.filterOnClick = true;
      componentFilters.rerender();
      openMobile.removeEventListener('click', componentFilters.toggle);
    } else if (windowSize < 992 && componentFilters.mode == 'vertical') {
      componentFilters.mode = 'drawer';
      componentFilters.filterOnClick = false;
      componentFilters.rerender();
      openMobile.addEventListener('click', componentFilters.toggle);
    }
  });
}

// ===============================================================
// LOGIN
// ===============================================================
export function setLogin() {
  window.addEventListener('load', () => {
    // Seleciona o elemento
    const root = document.querySelector('#component-login-static-root');

    // Define link para o Facebook
    let facebook_connect_url = root.getAttribute('data-facebook');

    // Inicia o componente
    window.componentLogin = {};
    window.componentLogin['static'] = new Vnda.Component.Login({
      mode: 'static',
      formProps: {
        login: {
          buttons: {
            facebook: {
              link: facebook_connect_url,
            },
          },
          hasFacebook: false,
        },
        register: {
          buttons: {
            facebook: {
              link: facebook_connect_url,
            },
          },
          hasFacebook: false,
        },
      },
    });

    // Renderiza o componente
    componentLogin['static'].render(root);
  });
}
