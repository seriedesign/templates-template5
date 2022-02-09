import { form as formUtilities } from '../utils/form.js';

const login = {
  validate: {
    login: function (form) {
      let validated = true;

      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      if (form.find('[name="password"]').val() == '') {
        validated = false;
        errors.push('Informe a senha');
      }

      return { validated, errors };
    },
    register: function (form) {
      let validated = true;
      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      if (form.find('[name="password"]').val() == '') {
        validated = false;
        errors.push('Informe uma senha!');
      }

      if (form.find('[name="password"]').val() != '') {
        const password = form.find('[name="password"]').val();

        const confirmationPassword = form
          .find('[name="confirmPassword"]')
          .val();

        if (password != confirmationPassword) {
          validated = false;
          errors.push('Senha e confirmação são diferentes');
        }
      }

      return { validated, errors };
    },
    recorver: function (form) {
      let validated = true;
      const errors = [];

      if (form.find('[name="email"]').val() == '') {
        validated = false;
        errors.push('Informe seu email');
      }

      return { validated, errors };
    },
  },
  action: {
    login: function (form) {
      if (!form.hasClass('sending')) {
        $.ajax({
          url: '/entrar',
          type: 'POST',
          dataType: 'json',
          data: form.serialize(),
          beforeSend: function () {
            form.addClass('sending');
          },
        })
          .done(function (response) {
            if (response.error) {
              formUtilities.messageResponse(response.error, 'error', form);
            }

            if (response.client) {
              window.location.href = response.redirect_to;
            }
          })
          .fail(function (_) {})
          .always(function () {
            form.removeClass('sending');
          });
      }
    },
    recover: function (form) {
      if (!form.hasClass('sending')) {
        $.ajax({
          url: '/recuperar_senha',
          type: 'POST',
          dataType: 'json',
          data: form.serialize(),
          beforeSend: function () {
            form.addClass('sending');
          },
        })
          .done(function (response) {
            if (response.error) {
              formUtilities.messageResponse(response.error, 'error', form);
            }

            if (response.ok) {
              formUtilities.messageResponse(response.ok, 'success', form);
            }
          })
          .fail(function () {})
          .always(function () {
            form.removeClass('sending');
          });
      }
    },
  },
  handleToggle: function () {
    $('[data-forget-password]').on('click', function (event) {
      event.preventDefault();

      $('[data-forget-password]').each(function (_, element) {
        $(element).closest('form').toggleClass('hidden');
      });
    });
  },
  handleSubmit: function () {
    const _this = this;

    $('[data-content-login]').each(function (_, element) {
      $(element).on('submit', '[data-form-login]', function (event) {
        event.preventDefault();

        const form = $(this);
        const responseValidated = _this.validate.login(form);

        if (responseValidated.validated) {
          _this.action.login(form);
        } else {
          formUtilities.messageResponse(
            responseValidated.errors,
            'error',
            form
          );
        }
      });

      $(element).on('submit', '[data-form-register]', function (event) {
        event.preventDefault();

        const form = $(this);
        const responseValidated = _this.validate.register(form);

        if (responseValidated.validated) {
          _this.action.login(form);
        } else {
          formUtilities.messageResponse(
            responseValidated.errors,
            'error',
            form
          );
        }
      });

      $(element).on('submit', '[data-form-recover]', function (event) {
        event.preventDefault();

        const form = $(this);
        const responseValidated = _this.validate.recorver(form);

        if (responseValidated.validated) {
          _this.action.recover(form);
        } else {
          formUtilities.messageResponse(
            responseValidated.errors,
            'error',
            form
          );
        }
      });
    });
  },
  init: function () {
    this.handleToggle();
    this.handleSubmit();
  },
};

export default login;
