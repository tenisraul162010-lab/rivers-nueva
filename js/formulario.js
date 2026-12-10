// Formularios de River's: la web es estática y no envía correos, así que el
// mensaje se abre ya redactado en el correo o en WhatsApp de quien escribe.
(function () {
  var EMAIL = 'reformasrivers@gmail.com';
  var TEL = 'un teléfono de al menos 9 cifras, por ejemplo 614 239 410', MAIL = 'un email como nombre@gmail.com';
  var PISTAS = { 'Teléfono': TEL, 'Email': MAIL, 'Teléfono o email': TEL + ', o ' + MAIL };
  var WHATSAPP = '34614239410';

  document.querySelectorAll('form[data-formulario]').forEach(function (form) {
    var error = form.querySelector('.form-error');
    var via = 'whatsapp';
    form.querySelectorAll('button[type=submit]').forEach(function (b) {
      b.addEventListener('click', function () { via = b.getAttribute('data-via'); });
    });

    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });
    form.addEventListener('change', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });

    // Un teléfono tiene que tener de 9 a 15 cifras, sin contar espacios
    function cifrasOk(campo) {
      if (campo.type !== 'tel' && campo.name !== 'contacto') return true;
      var v = campo.value;
      if (campo.name === 'contacto' && v.indexOf('@') >= 0) return true;
      var n = v.replace(/\D/g, '').length;
      return n >= 9 && n <= 15;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var faltan = [], malos = [];
      form.querySelectorAll('[data-nombre]').forEach(function (campo) {
        var vacio = campo.type === 'checkbox' ? !campo.checked : !campo.value.trim();
        if (vacio && !campo.required) { campo.setAttribute('aria-invalid', 'false'); return; }
        var mal = vacio || !campo.checkValidity() || !cifrasOk(campo);
        campo.setAttribute('aria-invalid', mal ? 'true' : 'false');
        if (vacio) faltan.push(campo.getAttribute('data-nombre'));
        else if (mal) malos.push(campo.getAttribute('data-nombre'));
      });
      if (faltan.length || malos.length) {
        error.textContent = (faltan.length ? 'Te falta rellenar: ' + faltan.join(', ') + '. ' : '') +
          (malos.length ? 'Revisa: ' + malos.join(', ') + '.' + malos.map(function (n) { return PISTAS[n] ? ' Escribe ' + PISTAS[n] + '.' : ''; }).join('') : '');
        error.classList.remove('hidden');
        var primero = form.querySelector('[aria-invalid="true"]');
        if (primero) primero.focus();
        return;
      }
      error.classList.add('hidden');

      var lineas = [form.getAttribute('data-formulario'), ''];
      form.querySelectorAll('[data-nombre]').forEach(function (campo) {
        var valor = campo.type === 'checkbox' ? (campo.checked ? 'Sí' : 'No') : (campo.value.trim() || '-');
        lineas.push(campo.getAttribute('data-nombre') + ': ' + valor);
      });
      var texto = lineas.join('\n');
      var nombre = form.elements.nombre.value.trim();

      if (via === 'whatsapp') {
        window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      } else {
        window.location.href = 'mailto:' + EMAIL + '?subject=' +
          encodeURIComponent(form.getAttribute('data-formulario') + ' - ' + nombre) +
          '&body=' + encodeURIComponent(texto);
      }
      // La web no puede saber si de verdad se envió, así que lo recordamos aquí mismo
      var ok = form.querySelector('.form-ok');
      if (!ok) {
        ok = document.createElement('p');
        ok.className = 'form-ok full';
        ok.setAttribute('role', 'status');
        form.querySelector('.form-actions').after(ok);
      }
      ok.textContent = (via === 'whatsapp' ? 'Se ha abierto WhatsApp' : 'Se ha abierto tu correo') +
        ' con el mensaje ya escrito. Recuerda pulsar Enviar allí para que nos llegue. Si no se ha abierto, llámanos al 614 239 410.';
    });
  });
})();
