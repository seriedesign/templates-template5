import { serializeArray } from '../components/utilities';

const FormNotify = {
  submitNotify: async function(form) {
    const _this = this;
    const formData = serializeArray(form);
    const btnTextDefault = form.querySelector('.action').innerHTML;

    if (!form.classList.contains('sending')) {

      form.classList.remove('error');
      form.classList.add('sending');
      form.querySelector('.action').innerHTML = 'Enviando';

      try {
        
        const response = await fetch('/lista_de_espera', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          data: formData,
        })

        if (response.ok) {
          // Envia um webform de aviso de cadastro
          console.log('Lista de espera enviada com sucesso');
          _this.submitWebform(form)

        } else {
          const text = await response.text();
          console.error(`Ocorreu um erro ao enviar o formulário de Lista de Espera. Erro ${response.status}`)
          console.error(text);

          form.classList.add('error');
          form.querySelector('.msg-error').classList.add('-visible');
          form.querySelector('.action').innerHTML = 'Enviado';

          setTimeout(() => {
            form.classList.remove('error');
            form.querySelector('.msg-error').classList.remove('-visible');
            form.querySelector('.action').innerHTML = btnTextDefault;
          }, 3500);
        }

      } catch (error) {
        console.error('Falha ao enviar lista de espera. Verificar integração.');
        console.error(error);

        form.classList.add('error');
        form.querySelector('.msg-error').classList.add('-visible');
        form.querySelector('.action').innerHTML = 'Enviado';

        setTimeout(() => {
          form.classList.remove('error');
          form.querySelector('.msg-error').classList.remove('-visible');
          form.querySelector('.action').innerHTML = btnTextDefault;
        }, 3500);
      }

      form.classList.remove('sending');
    }
  },

  submitWebform: async function(form) {
    try {
      const response = await fetch('/webform', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: {
          key: form.querySelector('[name="key"]').value,
          reply_to: form.querySelector('[name="email"]').value,
          email: form.querySelector('[name="email"]').value,
          product_name: form.querySelector('[name="nome"]').value,
          referencia: form.querySelector('[name="referencia"]').value,
          sku: form.querySelector('[name="sku"]').value,
        }
      })

      if (response.ok) {
        console.info('Enviado com sucesso email para o contato da loja');

        form.classList.add('sent');
        form.querySelector('.msg-success').classList.add('-visible');
        form.querySelector('.action').innerHTML = 'Enviado';

        setTimeout(() => {
          form.classList.remove('sent');
          form.querySelector('.msg-success').classList.remove('-visible');
          form.querySelector('.action').innerHTML = btnTextDefault;
        }, 3500);

        form.reset();

      } else {
        const text = await response.text();
        console.error('Falha ao enviar. Verificar de o form foi criado no admin');
        console.error(text);

        form.classList.add('error');
        form.querySelector('.msg-error').classList.add('-visible');
        form.querySelector('.action').innerHTML = 'Enviado';

        setTimeout(() => {
          form.classList.remove('error');
          form.querySelector('.msg-error').classList.remove('-visible');
          form.querySelector('.action').innerHTML = btnTextDefault;
        }, 3500);

        form.reset();
      }

    } catch (error) {
      console.error('Erro ao enviar webform pós lista de espera')
      console.error(error);
    }
  },
  
  init: function () {
    const _this = this;

    const notifyform = document.querySelector('[data-form-notify]');

    notifyform.addEventListener('submit', (e) => {
      e.preventDefault();

      _this.submitNotify(notifyform);
    });
  },
};

export default FormNotify;
