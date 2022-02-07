import { form } from '../utils/form.js';

export const footer = {
  validate: function (form) {
    let validated = true;
    const errors = [];

    if (form.find('[name="email-newsletter"]').val() == '') {
      validated = false;
      errors.push('Informe seu email');
    }

    return { validated, errors };
  },
  handleSubmit: function () {
    const validate = this.validate;

    $('[data-webform]').on('submit', function (event) {
      event.preventDefault();

      const honeyPot = $(this).find('[name="vnda"]');

      if (honeyPot.length > 0) {
        if (honeyPot.val() != '') {
          console.info('ROBOT DETECTED');
          return false;
        }
      }

      const responseValidated = validate($(this));

      if (responseValidated.validated) {
        form.submit($(this), false, function () {
          form.messageResponse(false, 'clear', $(this));
        });
      } else {
        form.messageResponse(responseValidated.errors, 'error', $(this));
      }
    });
  },
  handleFooterCategories: function () {
    $('.footer .categories .category').each(function (index, element) {
      $(element).on('click', 'h3', function (event) {
        event.preventDefault();

        $(element).toggleClass('close');
      });
    });
  },
  init: function () {
    this.handleFooterCategories();
    this.handleSubmit();
  },
};
