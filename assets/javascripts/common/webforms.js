import { serializeArray } from '../components/utilities';
import FormNotify from '../components/formNotify';

const Webforms = {
  submitForm: async function(form, email) {
    const formData = serializeArray(form);
    const textBtnDefault = form.querySelector('.action').innerHTML;

    if (typeof email == 'undefined' || email == '') {
      email = form.querySelector('[name="email"]').value;
    }

    form.querySelector('[name="reply_to"]').value = email;

    if (!form.classList.contains('sending')) {
      
      form.classList.add('sending');
      form.classList.remove('error');
      form.querySelector('.action').innerHTML = 'Enviando';

      try {
        const response = await fetch('/webform', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          body: formData
        })

        if (response.ok) {
          console.info('Formulário enviado com sucesso');
          form.classList.add('sent');
          form.querySelector('.msg-success').classList.add('-visible');
          form.querySelector('.action').innerHTML = 'Enviado';
          form.reset();

          setTimeout(function () {
            form.classList.remove('sent');
            form.querySelector('.msg-success').classList.remove('-visible');
            form.querySelector('.action').innerHTML = textBtnDefault;
          }, 3500);
        } else {

          const text = await response.text();

          console.error(`Ocorreu um erro no envio do formulário. Erro ${response.status}`);
          console.error(text);

          form.classList.add('error');
          form.querySelector('.msg-error').classList.add('-visible');
          form.querySelector('.action').innerHTML = 'Falha ao enviar';

          setTimeout(function () {
            form.classList.remove('error');
            form.querySelector('.msg-error').classList.remove('-visible');
            form.querySelector('.action').innerHTML = textBtnDefault;
          }, 3500);

        }

      } catch (error) {
        console.error('Erro ao enviar o webform');
        console.log(error);

        form.classList.add('error');
        form.querySelector('.msg-error').classList.add('-visible');
        form.querySelector('.action').innerHTML = 'Falha ao enviar';

        setTimeout(function () {
          form.classList.remove('error');
          form.querySelector('.msg-error').classList.remove('-visible');
          form.querySelector('.action').innerHTML = textBtnDefault;
        }, 3500);
      }

      form.classList.remove('sending');
    }
  },
  submitWebForms: function () {
    const webForms = document.querySelectorAll('[data-webform]');

    webForms.length > 0 && webForms.forEach(form => {
      const
        button = form.querySelector('button'),
        fieldset = form.querySelector('fieldset'),
        msg = form.querySelector('[data-msg]');

      let vnda = form.querySelector('input[name="vnda"]');
      vnda.addEventListener('input', () => fieldset.setAttribute('disabled', true))

      button && button.addEventListener('click', () => validate())
      button && button.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') validate();
      })

      function validate() {
        let allowed = true;

        if (vnda.value == '') {
          vnda.setAttribute('required', false);
          const requiredFields = form.querySelectorAll('[required]:not([required=false])');

          requiredFields.forEach(input => {
            if (input.value == '') {
              allowed = false;
              showMessage(input);
            }

            if (input.type == 'checkbox' && input.checked == false) {
              allowed = false;
              showMessage(input);
            }

          })

          if (allowed) form.id == 'form-notify' ? FormNotify.submitNotify(form) : Webforms.submitForm(form)
        }
      }

      function showMessage(input) {
        msg.classList.add('-visible');
        msg.innerText = 'Preencha os campos obrigatórios';

        input.classList.add('-emphasis')

        setTimeout(() => {
          msg.classList.remove('-visible');
          msg.innerText = '';
          input.classList.remove('-emphasis')
        }, 2000)
      }
    })
  },
  init: function () {
    this.submitWebForms();
  },
};

export default Webforms;
