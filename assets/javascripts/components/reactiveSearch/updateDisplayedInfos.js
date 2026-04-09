import Price from '../price/price';

//Constrói os slides de produto
export function createProductSlides(products) {
  let arraySlides = [];

  products.forEach((product) => {
    const imageSize = window.mobile ? '360x' : '400x';
    const imagesToLoad = window.mobile ? 1 : 2;
    let searchResult = '';
    let priceHtml = '';
    let imagesHtml = '';
    let productImages = '';
    let productName = product.name;

    //------Preço------//
    priceHtml = `
              <div class="price-wrapper">
                <div class="product-price" data-update-price="${product.id}"></div>
              </div>
          `;
    //------------//

    //------Imagens------//
    if (product.images.length > 0) {
      for (let index = 0; index < imagesToLoad; index++) {
        if (product.images[index]) {
          productImages += `<img class="lazy" loading="lazy" data-src="${product.images[index].url
            .replace('cdn.vnda.com.br/', `cdn.vnda.com.br/${imageSize}/`)
            .replace('cdn.vnda.dev/', `cdn.vnda.dev/${imageSize}/`)}"></img>`;
        }
      }
    }
    imagesHtml = `<a class="image -custom" href='${product.url}' aria-label="Acessar produto ${product.name}">${productImages}</a>`;
    //------------//

    //------Slides------//
    searchResult += `
            <div class="product-item swiper-slide" data-product-box="${product.id}">
                ${imagesHtml}
                <div class="text">
                    <div class="name">${productName}</div>
                    ${priceHtml}
                </div>
            </div>
        `;
    //------------//

    arraySlides.push(searchResult);
  });

  return arraySlides;
}

//Controla a ordem de chamada das funções de exibição e atualização de elementos
export function updateDisplayedInfos(
  products,
  searchedTerm,
  urlParameter,
  defaultProductsTag,
  lastSearchedTerm,
  productsSwiper,
  loadedProducts
) {
  updateCarouselTitleVisibility(products);
  updateProductsCarouselVisibility(products);
  updateSeeAllButton(defaultProductsTag, products, searchedTerm, urlParameter);
  setMessageResponse(lastSearchedTerm, products);
  updateSlides(productsSwiper, loadedProducts, searchedTerm);
  updatePrices();
}

//Gerência a exibição do título do carrossel de produtos
function updateCarouselTitleVisibility(products) {
  const carouselTitle = document.querySelector('[data-suggested-products] .title');

  if (!carouselTitle) return;

  if (products && products.length > 0) {
    carouselTitle.classList.add('-visible');
  } else {
    carouselTitle.classList.remove('-visible');
  }
}

//Gerência a exibição do carrossel de produtos
function updateProductsCarouselVisibility(products) {
  const suggestedProductsSlider = document.querySelector('[data-suggested-products-slider]');

  if (!suggestedProductsSlider) return;

  if (products && products.length > 0) {
    suggestedProductsSlider.classList.add('-visible');
  } else {
    suggestedProductsSlider.classList.remove('-visible');
  }
}

//Adiciona botão/anchor para a categoria/termos pesquisado
function updateSeeAllButton(defaultProductsTag, arrayProducts, searchedTerm, urlParameter) {
  const mobileView = document.querySelector('.reactive-search').getAttribute('data-mobile-view');

  if (!urlParameter) {
    urlParameter = '';
  }

  const containerToInsert =
    window.mobile || mobileView
      ? document.querySelector('[data-suggested-products]')
      : document.querySelector('[data-suggested-products] .heading');
  const seeAllOptionsEl = document.querySelector('[data-see-all-options]');

  if (!containerToInsert) return;

  //Remove o botão/anchor antigo
  if (seeAllOptionsEl) {
    seeAllOptionsEl.remove();
  }

  if (arrayProducts && arrayProducts.length > 0) {
    let newSeeAllOptions = '';
    if (urlParameter.includes('default_products') || searchedTerm == '') {
      const buttonText = `Ver todas as opções para a categoria`;

      newSeeAllOptions = document.createElement('a');
      newSeeAllOptions.setAttribute('aria-label', buttonText);
      newSeeAllOptions.setAttribute('href', `/${defaultProductsTag}`);
      newSeeAllOptions.setAttribute('data-see-all-options', '');
      newSeeAllOptions.innerHTML = buttonText;
    } else {
      const buttonText = `Ver todas as opções de "${searchedTerm}"`;

      newSeeAllOptions = document.createElement('button');
      newSeeAllOptions.setAttribute('aria-label', buttonText);
      newSeeAllOptions.setAttribute('type', 'submit');
      newSeeAllOptions.setAttribute('data-see-all-options', '');
      newSeeAllOptions.innerHTML = buttonText;
    }

    containerToInsert.appendChild(newSeeAllOptions);
  }
}

//Controla a exibição da mensagem de resposta ao realizar uma pesquisa ou ao abrir a busca pela primeira vez
function setMessageResponse(lastSearchedTerm, products) {
  const suggestedContainer = document.querySelector('[data-suggested-products]');
  const messageResponseEl = document.querySelector('.message-response');

  if (!suggestedContainer || !messageResponseEl) return;

  let message = '';

  //Se encontrou produtos, remove a mensagem
  if (products && products.length > 0) {
    messageResponseEl.classList.remove('-visible');
    return;
    //Se não existem produtos da categoria padrão
  } else if (lastSearchedTerm == '') {
    message = 'O que você está procurando?';
    //Se não existem produtos para o termo pesquisado
  } else {
    message = 'Nenhum produto encontrado';
  }

  messageResponseEl.innerHTML = message;
  messageResponseEl.classList.add('-visible');
}

//Atualiza os slides do carrossel de produtos após uma pesquisa ou ao abrir a busca a primeira vez
function updateSlides(productsSwiper, loadedProducts, searchedTerm) {
  const slides = loadedProducts[searchedTerm];

  if (slides) {
    productsSwiper.removeAllSlides();
    productsSwiper.appendSlide(slides);
    productsSwiper.update();
    window.lazyLoad && window.lazyLoad.init();
  }
}

function updatePrices() {
  const newProducts = document.querySelectorAll('.reactive-search [data-suggested-products-slider] .product-item');
  newProducts.length > 0 && Price.init();
}
