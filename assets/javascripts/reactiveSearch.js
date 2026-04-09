import { fetchSearchElements } from './components/utilities';

import { setSearchInteraction, setMenus, setProductsCarousel } from './components/reactiveSearch/setReactiveSearch';
import { createProductSlides, updateDisplayedInfos } from './components/reactiveSearch/updateDisplayedInfos';

const ReactiveSearch = {
  lastSearchedTerm: null,
  timeoutId: null,
  productsSwiper: null,
  loadedProducts: {},
  productsParameter: 'default_products',
  menusParameter: 'category_menus',
  defaultProductsTag: 'sugeridos-busca',
  defaultMenusPosition: 'categorias-busca',

  //Determina se vai ser necessário fazer uma request ou somente atualizar a exibição dos elementos da busca
  handleSearch: async function (searchedTerm) {
    const { productsParameter, defaultProductsTag, setSearchedTerm } = ReactiveSearch;
    const suggestedProductsContainer = document.querySelector('[data-suggested-products]');
    let products = '';
    let urlParameter = '';

    if (suggestedProductsContainer) {
      suggestedProductsContainer.classList.add('-loading');
    }

    //Se o input de pesquisa estiver vazio, atualiza os parâmetros da url para buscar a categoria padrão de produtos
    if (searchedTerm == '') {
      urlParameter = productsParameter;
    }

    //Quando a busca é feita para a categoria padrão, o searchedTerm recebido por parâmetro é irrelevante
    //O objeto que contém os produtos da categoria padrão tem o nome igual ao parâmetro da url
    if (urlParameter != '') {
      searchedTerm = urlParameter;
    }

    if (ReactiveSearch.loadedProducts[searchedTerm]) {
      products = ReactiveSearch.loadedProducts[searchedTerm];
    } else {
      products = await fetchSearchElements(searchedTerm, urlParameter);
      //Adiciona os slides pesquisados no objeto que contém todas as pesquisas já realizadas
      ReactiveSearch.loadedProducts[searchedTerm] = createProductSlides(products);
    }

    setSearchedTerm(searchedTerm, urlParameter);

    updateDisplayedInfos(
      products,
      searchedTerm,
      urlParameter,
      defaultProductsTag,
      ReactiveSearch.lastSearchedTerm,
      ReactiveSearch.productsSwiper,
      ReactiveSearch.loadedProducts
    );

    if (suggestedProductsContainer) {
      suggestedProductsContainer.classList.remove('-loading');
    }
  },

  //Define o último termos pesquisado
  setSearchedTerm: function (searchedTerm, urlParameter) {
    let text = searchedTerm;

    //Se a busca for feita para a categoria padrão, ou seja, o termo pesquisado for vazio ou menor que quatro caractéres
    //Define o termo pesquisado como vazio, para que a categoria padrão seja carregada
    //Garantindo que nunca será salvo um termo de busca inválido (menor que quatro caractéres)
    if (urlParameter && urlParameter != '') {
      text = '';
    }

    ReactiveSearch.lastSearchedTerm = text;
  },

  init: function () {
    const { menusParameter, defaultMenusPosition, handleSearch } = ReactiveSearch;

    const formSearch = document.querySelector('.search-form-reactive-search');
    const searchInput = document.querySelector('.search-form-reactive-search .reactive-search-input');

    if (!searchInput) return;

    //Evento é disparado por padrão na inicialização da busca reativa, na função setSearch, do arquivo setReactiveSearch
    searchInput.addEventListener('input', (event) => {
      let inputEvent = event;
      clearTimeout(ReactiveSearch.timeoutId);

      ReactiveSearch.timeoutId = setTimeout(async () => {
        let value = inputEvent.target.value;

        //Se a busca possuir três caractéres ou menos, carrega a categoria padrão de produtos
        if (value.length <= 2) {
          value = '';
        }

        //Atualiza os produtos somente se o termo pesquisado for alterado
        if (value != ReactiveSearch.lastSearchedTerm) {
          handleSearch(value);
        }
      }, 500); //Delay no fim da digitação
    });

    //Inicializa o carrossel de produtos e carrega os menus
    //Evento disparado na função setSearch, do arquivo setReactiveSearch
    formSearch &&
      formSearch.addEventListener(
        'searchActive',
        () => {
          setMenus(menusParameter, defaultMenusPosition);
          ReactiveSearch.productsSwiper = setProductsCarousel();
        },
        { once: true }
      );

    setSearchInteraction();
  },
};

ReactiveSearch.init();
