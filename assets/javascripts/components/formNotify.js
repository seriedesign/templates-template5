import { event } from 'jquery';
import { serializeArray } from '../components/utilities';

const FormNotify = {
  submit: function (form) {
    var formData = serializeArray(form);
    var btnTextDefault = form.querySelector('.action').innerHTML;

    if (!form.classList.contains('sending')) {
      $.ajax({
        url: '/lista_de_espera',
        type: 'post',
        dataType: 'json',
        data: formData,
        beforeSend: () => {
          form.classList.remove('error');
          form.classList.add('sending');
          form.querySelector('.action').innerHTML = 'Enviando';
        },
      })
        .done((resp) => {
          console.info('Enviado com sucesso');

          // Envia um email para o email da loja para saber que o usuário solicitou o avise-me
          // Necessário cadastrar no admin o forms - avise-me

          $.ajax({
            url: '/webform',
            type: 'POST',
            data: {
              key: form.querySelector('[name="key"]').val(),
              reply_to: form.querySelector('[name="email"]').val(),
              email: form.querySelector('[name="email"]').val(),
              product_name: form.querySelector('[name="nome"]').val(),
              referencia: form.querySelector('[name="referencia"]').val(),
              sku: form.querySelector('[name="sku"]').val(),
            },
          })
            .done((resp) => {
              console.info('Enviado com sucesso email para o contato da loja');

              form.classList.add('sent');
              form.querySelector('.msg-success').classList.add('visible');
              form.querySelector('.action').innerHTML = 'Enviado';

              setTimeout(() => {
                form.classList.remove('sent');
                form.querySelector('.msg-success').classList.remove('visible');
                form.querySelector('.action').innerHTML = btnTextDefault;
              }, 3500);

              form.reset();
            })
            .fail((error) => {
              console.info(
                'Falha ao enviar. Verificar de o form foi criado no admin'
              );

              form.classList.add('error');
              form.querySelector('.msg-error').classList.add('visible');
              form.querySelector('.action').innerHTML = 'Enviado';

              setTimeout(() => {
                form.classList.remove('error');
                form.querySelector('.msg-error').classList.remove('visible');
                form.querySelector('.action').innerHTML = btnTextDefault;
              }, 3500);

              form.reset();
            })
            .always(() => {});

          if (resp.error) {
          }
        })
        .fail((resp) => {
          console.info('Falha ao enviar. Verificar integração');

          form.classList.add('error');
          form.querySelector('.msg-error').classList.add('visible');
          form.querySelector('.action').innerHTML = 'Enviado';

          setTimeout(() => {
            form.classList.remove('error');
            form.querySelector('.msg-error').classList.remove('visible');
            form.querySelector('.action').innerHTML = btnTextDefault;
          }, 3500);

          form.reset();
        })
        .always(() => {
          form.classList.remove('sending');
        });
    }
  },
  init: function () {
    var _this = this;

    var notifyform = document.querySelector('[data-form-notify]');

    notifyform.addEventListener('submit', (e) => {
      e.preventDefault();

      _this.submit(notifyform);
    });
  },
};

export default FormNotify;
