import { form } from '../../utils/form.js';

const contact = {
  validate: function (form) {
    let validated = true;
    const errors = [];

    if (form.find('[name="email"]').val() == '') {
      validated = false;
      errors.push('Informe seu email');
    }

    if (form.find('[name="name"]').val() == '') {
      validated = false;
      errors.push('Informe seu nome');
    }

    if (form.find('[name="phone"]').val() == '') {
      validated = false;
      errors.push('Informe seu telefone');
    }

    if (form.find('[name="subject"]').val() == '') {
      validated = false;
      errors.push('Informe o assunto');
    }

    if (form.find('[name="message"]').val() == '') {
      validated = false;
      errors.push('Informe uma mensagem');
    }

    return { validated, errors };
  },
  handleSubmit: function () {
    $('[data-webform]').on('submit', function (event) {
      event.preventDefault();

      const honeyPot = $(this).find('[name="vnda"]');

      if (honeyPot.length > 0) {
        if (honeyPot.val() != '') {
          console.info('ROBOT DETECTED');
          return false;
        }
      }

      const responseValidated = this.validate($(this));

      if (responseValidated.validated) {
        form.submit($(this), false, function () {
          form.messageResponse(false, 'clear', $(this));
        });
      } else {
        form.messageResponse(responseValidated.errors, 'error', $(this));
      }
    });
  },
  init: function () {
    this.handleSubmit();
  },
};

export default contact;
