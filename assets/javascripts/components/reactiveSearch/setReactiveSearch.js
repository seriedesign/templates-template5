import Swiper from 'swiper';
import { Manipulation, Pagination } from 'swiper/modules';

import { fetchSearchElements } from '../utilities';

//Gerência os eventos de interação relacionados a visualização da busca reativa
export function setSearchInteraction() {
  const searchButton = document.querySelector('header [data-action="show-form-reactive-search"]');
  const searchButtonClose = document.querySelectorAll('[data-action="hide-form-reactive-search"]');
  const formSearch = document.querySelector('.search-form-reactive-search');
  const formSearchBackground = document.querySelector('[data-search-background]');
  const formSearchInput = document.querySelector('.search-form-reactive-search .reactive-search-input');

  if (!formSearch) return;

  //Se a busca for aberta pelo click no botão
  if (searchButton) {
    searchButton.addEventListener('click', (event) => {
      event.preventDefault();
      setSearch(formSearch, formSearchBackground, formSearchInput);
    });
    //Se a busca estiver diretamente no header
  } else {
    formSearchInput.addEventListener('focus', (event) => {
      event.preventDefault();
      setSearch(formSearch, formSearchBackground, formSearchInput);
    });

    setSearch(formSearch, formSearchBackground, formSearchInput); //Chama a função automáticamente no primero focus, logo após o script ser carregado
  }

  searchButtonClose.length > 0 &&
    searchButtonClose.forEach((close) => {
      close.addEventListener('click', () => {
        formSearch.classList.remove('-active');
        formSearchBackground && formSearchBackground.classList.remove('-active');
      });
    });

  // Desativa o popup de busca - quando necessário
  formSearch.addEventListener('click', (event) => {
    if (event.target.className == 'header-search -active') {
      formSearch.classList.remove('-active');
      formSearchBackground && formSearchBackground.classList.remove('-active');
    }
  });

  searchButton && searchButton.click();
}

//Dispara o evento para inicializar os menus e o carrossel de busca
//Dispara o evento inicial para o input de busca, carregando os produtos padrões
//Contral as classes de ativação do formulário de busca
function setSearch(formSearch, formSearchBackground, formSearchInput) {
  const mobileView = document.querySelector('.reactive-search').getAttribute('data-mobile-view');
  const suggestedCarouselEvent = new Event('searchActive');
  formSearch.dispatchEvent(suggestedCarouselEvent);

  formSearch.classList.add('-active');
  formSearchBackground && formSearchBackground.classList.add('-active');

  if (formSearch.classList.contains('-active')) {
    formSearchInput && formSearchInput.dispatchEvent(new Event('input'));
  }

  formSearchInput && formSearchInput.focus();

  if (!mobileView) {
    document.addEventListener('scroll', () => {
      formSearch.classList.remove('-active');
      formSearchBackground && formSearchBackground.classList.remove('-active');
    });
  }
}

//Cria os menus
export async function setMenus(menusParameter, defaultMenusPosition) {
  const categoriesEl = document.querySelector('.reactive-search [data-suggested-categories]');
  const categoriesList = document.querySelector('.reactive-search .categories-list');
  const response = await fetchSearchElements(defaultMenusPosition, menusParameter);

  if (!categoriesEl || !categoriesList) {
    return;
  }

  if (response && response.length > 0) {
    let menus = '';

    response.forEach((menu) => {
      let external = menu.external ? 'target=_blank' : '';
      let arrayPath = window.location.pathname.split('/');
      let menuCategory = menu.tag_id;
      let currentCategory = arrayPath[arrayPath.length - 1];
      let menuLabel = `Acessar a categoria ${menu.title}`;

      if (menuCategory == currentCategory) {
        menus += `<span class="category -selected">${menu.title}</span>`;
      } else {
        menus += `<a class="category" aria-label="${menuLabel}" href="${menu.url}" ${external}>${menu.title}</a>`;
      }
    });

    categoriesList.innerHTML = menus;
    categoriesEl.classList.add('-active');
  }
}

//Cria o carrossel de produtos
export function setProductsCarousel() {
  const container = document.querySelector('[data-search-result]');

  if (container) {
    const swiper = new Swiper('[data-suggested-products-slider]', {
      modules: [Manipulation, Pagination],
      slidesPerView: 'auto',
      spaceBetween: 8,
      watchOverflow: true,
      speed: 1000,
      pagination: {
        el: container.querySelector('.swiper-pagination'),
        type: 'bullets',
        clickable: true,
      },
    });

    return swiper;
  }
}
