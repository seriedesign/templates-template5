const Page = {
  accordionsFaq: function () {
    // Se descomentar essa parte a primeira accordion iniciará aberta
    // var  accordionContainer = $('[open-accordion]').first().closest(".accordion")
    // var accordionContent = $(accordionContainer).first().find(".content")
    // var handle = $('[open-accordion]').first();

    // $(accordionContent).slideToggle();
    // $(handle).toggleClass("open");

    $('[open-accordion]').on('click', function (event) {
      event.preventDefault();

      var accordionContainer = $(this).closest('.accordion');
      var accordionContent = $(accordionContainer).find('.content');
      var handle = $(this);

      $(accordionContent).slideToggle();
      $(handle).toggleClass('open');
    });
  },
  init: function () {
    var _this = this;

    _this.accordionsFaq();
  },
};

export default Page;
