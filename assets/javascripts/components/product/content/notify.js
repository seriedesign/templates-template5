export const notify = {
  submit: function () {
    $(document).on('submit', '[data-form-notify]', function (event) {
      event.preventDefault();
      
      if (!this.hasClass('sending')) {
        $.ajax({
          url: this.attr('action'),
          type: 'post',
          dataType: 'json',
          data: this.serialize(),
          beforeSend: function () {
            this.addClass('sending');
          },
        })
          .done(function (resp) {
            const msgSuccess =
              'Você receberá um e-mail quando o produto estiver disponível';

            $.ajax({
              url: '/webform',
              type: 'POST',
              data: {
                key: this.find('[name="key"]').val(),
                reply_to: this.find('[name="email"]').val(),
                email: this.find('[name="email"]').val(),
                product_name: this.find('[name="nome"]').val(),
                referencia: this.find('[name="referencia"]').val(),
                sku: this.find('[name="sku"]').val(),
              },
            })
              .done(function () {
                this.find('button[type=submit]').text('Enviado');
                setTimeout(function () {
                  this.find('button[type=submit]').text('Enviar');
                }, 3500);
                this[0].reset();
              })
              .fail(function () {
                this.find('button[type=submit]').text('Falha ao enviar');
                setTimeout(function () {
                  this.find('button[type=submit]').text('Enviar');
                }, 3500);
              })
              .always(function () {});

            if (resp.error) {
              this.find('.msg-response').removeClass('happy').addClass('error');
              this.find('.msg-response span').html(resp.error);
              this.find('.msg-response').slideDown(350);

              setTimeout(function () {
                this
                  .find('.msg-response')
                  .removeClass('happy')
                  .removeClass('error');
                  this.find('.msg-response span').empty();
              }, 3500);
            } else {
              this.find('.msg-response').addClass('happy').removeClass('error');
              this.find('.msg-response span').html(msgSuccess);

              setTimeout(function () {
                this
                  .find('.msg-response')
                  .removeClass('happy')
                  .removeClass('error');
                  this.find('.msg-response span').empty();
              }, 3500);
            }
          })
          .fail(function (resp) {
            const errorText = JSON.parse(resp.responseText);

            this.find('.msg-response').removeClass('happy');
            this.find('.msg-response span').html(errorText.error);
            this.find('.msg-response').slideDown(350);

            setTimeout(function () {
              this.find('.msg-response').slideUp(350);
            }, 3500);
          })
          .always(function () {
            this.removeClass('sending');
          });
      }
    });
  },
  init: function () {
    this.submit();
  },
};
