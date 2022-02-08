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
          .find('[name="password_confirmation"]')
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
          .done(function (resp) {
            if (resp.error) {
              formUtilities.messageResponse(resp.error, 'error', form);
            }

            if (resp.client) {
              window.location.href = resp.redirect_to;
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
          .done(function (resp) {
            if (resp.error) {
              formUtilities.messageResponse(resp.error, 'error', form);
            }

            if (resp.ok) {
              formUtilities.messageResponse(resp.ok, 'success', form);
            }
          })
          .fail(function () {})
          .always(function () {
            form.removeClass('sending');
          });
      }
    },
  },
  handleSubmit: function () {
    const _this = this;

    $('[data-content-login]').each(function (_, element) {
      $(element).on('click', '[data-forget-password]', function (event) {
        event.preventDefault();
        $(element)
          .find('.wrapper-form-login')
          .animate({ height: 'toggle' }, 500);
        $(element)
          .find('.wrapper-form-recover')
          .animate({ height: 'toggle' }, 500);
      });

      $(element).on('click', '[data-forget-password-back]', function (event) {
        event.preventDefault();
        $(element)
          .find('.wrapper-form-login')
          .animate({ height: 'toggle' }, 500);
        $(element)
          .find('.wrapper-form-recover')
          .animate({ height: 'toggle' }, 500);
      });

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
    this.handleSubmit();
  },
};

export default login;
