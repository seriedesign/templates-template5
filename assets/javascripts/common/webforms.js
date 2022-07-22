import { serializeArray } from '../components/utilities';

const Webforms = {
  submitForm: (form, _email) => {
    var formData = serializeArray(form);
    var textBtnDefault = form.querySelector('.action').innerHTML;

    if (typeof _email != 'undefined' && _email != '') {
      form.querySelector('[name="reply_to"]').value = _email;
    } else {
      var _email = form.querySelector('[name="email"]').value;
      form.querySelector('[name="reply_to"]').value = _email;
    }

    if (!form.classList.contains('sending')) {
      $.ajax({
        url: '/webform',
        type: 'POST',
        data: formData,
        beforeSend: function () {
          form.classList.remove('error');
          form.classList.add('sending');
          form.querySelector('.action').innerHTML = 'Enviando';
        },
      })
        .done(function () {
          console.info('Enviado com sucesso');

          form.classList.add('sent');
          form.querySelector('.msg-success').classList.add('-visible');
          form.querySelector('.action').innerHTML = 'Enviado';

          setTimeout(function () {
            form.classList.remove('sent');
            form.querySelector('.msg-success').classList.remove('-visible');
            form.querySelector('.action').innerHTML = textBtnDefault;
          }, 3500);

          form.reset();
        })
        .fail(function () {
          // console.info('Enviado, mas deu erro no processo');

          form.classList.add('error');
          form.querySelector('.msg-error').classList.add('-visible');
          form.querySelector('.action').innerHTML = 'Enviado';

          setTimeout(function () {
            form.classList.remove('error');
            form.querySelector('.msg-error').classList.remove('-visible');
            form.querySelector('.action').innerHTML = textBtnDefault;
          }, 3500);

          form.reset();
        })
        .always(function () {
          form.classList.remove('sending');
        });
    }
  },
  init: function () {
    const _this = this;
    const webform = document.querySelector('[data-webform]');

    webform.addEventListener('submit', (e) => {
      e.preventDefault();

      let honeyPot = webform.querySelector('[name="vnda"');

      if (honeyPot.length > 0) {
        if (honeyPot.value != '') {
          console.info('ROBOT DETECTED');
          return false;
        }
      }

      _this.submitForm(webform);
    });
  },
};

export default Webforms;
