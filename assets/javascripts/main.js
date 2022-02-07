import { pages } from './pages/main.js';

window.addEventListener('DOMContentLoaded', async () => {
  const page = $('body').data('page');

  pages.init();

  (await import(`./pages/${page}`)).default.init();
  
  console.info(
    '%cVnda - Tecnologia em Ecommerce',
    'color: #f88d5b; font-size: 15px; font-family: "Verdana", sans-serif; font-weight: bold;'
  );
});
