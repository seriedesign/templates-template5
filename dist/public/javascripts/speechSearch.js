/******/ (() => { // webpackBootstrap
const SpeechSearch = {
  setSpeechSearch: function () {
    // Verifica se o navegador suporta a API
    const hasSpeechRecognition = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window

    if (!hasSpeechRecognition) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    const searchForms = document.querySelectorAll('.search-form')
    
    recognition.continuous = false;
    recognition.lang = window.language;

    // Percorre todos os formulários de busca para inserir a função de busca por voz
    searchForms.length > 0 && searchForms.forEach((form) =>{
      const micButton = form.querySelector('.mic-button');
      const searchInput = form.querySelector('.header-search-input');

      if (!micButton || !searchInput) return

      micButton.classList.add('-visible')

      // Inicializa a "escuta" da busca
      micButton.addEventListener('click', () => {
        recognition.start();
        micButton.classList.add('active');
      });

      // Quando tiver um resultado baseado, retorna no input
      recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        searchInput.value = result;
        micButton.classList.remove('active');

        setTimeout(() => {
          form.submit();
        }, 150);
      };

      // Quando parar a "escuta", retira a classe do botão
      recognition.onend = () => {
        micButton.classList.remove('active');
      };

      recognition.onerror = (event) => {
        console.error('Erro de reconhecimento de voz: ', event.error);
        micButton.classList.remove('active');
      };
    })
  },
  init: function(){
    this.setSpeechSearch();
  }
}

SpeechSearch.init();

/******/ })()
;
//# sourceMappingURL=speechSearch.js.map