# Relevo del diagnóstico hacia el formulario de Webflow (Scaling CFO)

Estado: **escrito, sin probar en vivo.** Falta crear el formulario en el sitio
de Webflow de Scaling CFO y publicar en staging para la primera prueba real.

## Por qué así

El diagnóstico vive en GitHub Pages y se muestra dentro de un iframe. Un envío
directo desde ahí al formulario de Webflow se rechaza (error 422) porque no
lleva el captcha del sitio. La solución sin plataformas extra: el diagnóstico
le pasa los datos a la página de Webflow que lo contiene, y esa página los
envía con su propio formulario nativo, que sí lleva el captcha.

Si Webflow no confirma en 9 segundos, el diagnóstico manda el lead por
Web3Forms (correo a connect@flintconsulting.mx) con una nota interna que dice
que Webflow falló. Si ninguno de los dos confirma, el visitante ve un aviso y
puede reintentar: el reporte no se muestra hasta que el lead quedó registrado.

## Lo que hay que crear en Webflow

1. Una página para el diagnóstico con el iframe apuntando al diagnóstico.
2. En esa misma página, un Form Block llamado `Leads Diagnóstico Financiero`
   con estos campos de texto (el nombre exacto importa):
   `Nombre`, `Cargo`, `Empresa`, `Número de empleados`, `Correo`, `Teléfono`,
   `Acepta Aviso de Privacidad`, `Acepta información comercial`, `Diagnóstico`,
   `Resultado`, `Calificación por pilar`, `Informe`, `Solicita conversación`.
3. Esconder el Form Block fuera de la pantalla, **no con display:none** (con
   display:none el captcha puede no cargar):
   `position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden;`
4. Pegar este código en la página, en "Before </body> tag".
5. En `index.html` del diagnóstico, agregar el dominio definitivo a
   `WEBFLOW_PADRES` cuando el sitio salga de `scaling-cfo.webflow.io`.

```html
<script>
/* Scaling CFO · relevo del diagnóstico al formulario nativo de Webflow */
(function () {
  var ORIGEN = 'https://boscoagency.github.io';   // donde vive el diagnóstico
  var FORM = 'form[data-name="Leads Diagnóstico Financiero"]';
  var ESPERA = 8000;

  function marco() { return document.querySelector('iframe[src*="' + ORIGEN + '"]'); }
  function avisar() {
    var f = marco();
    if (f && f.contentWindow) f.contentWindow.postMessage({ type: 'scfoRelayReady' }, ORIGEN);
  }
  function responder(destino, id, ok, error) {
    destino.postMessage({ type: 'scfoLeadResult', id: id, ok: ok, error: error || '' }, ORIGEN);
  }
  function campo(form, nombre) {
    var lista = form.querySelectorAll('input, textarea, select');
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].getAttribute('data-name') === nombre || lista[i].name === nombre) return lista[i];
    }
    return null;
  }
  function enviar(d, destino) {
    var form = document.querySelector(FORM);
    if (!form) return responder(destino, d.id, false, 'La página no tiene el formulario');
    var caja = form.closest('.w-form');
    var hecho = caja.querySelector('.w-form-done'), fallo = caja.querySelector('.w-form-fail');
    /* deja el formulario listo para un envío nuevo (el botón final manda un segundo) */
    form.style.display = ''; hecho.style.display = 'none'; fallo.style.display = 'none';
    var faltan = [];
    Object.keys(d.campos).forEach(function (k) {
      var el = campo(form, k);
      if (el) el.value = d.campos[k]; else faltan.push(k);
    });
    if (faltan.length) console.warn('[Scaling CFO] Campos sin lugar en el formulario:', faltan.join(', '));

    var cerrado = false, reloj, ojo;
    function cerrar(ok, error) {
      if (cerrado) return; cerrado = true;
      ojo.disconnect(); clearTimeout(reloj);
      responder(destino, d.id, ok, error);
    }
    ojo = new MutationObserver(function () {
      if (hecho.style.display && hecho.style.display !== 'none') cerrar(true);
      else if (fallo.style.display && fallo.style.display !== 'none') cerrar(false, 'Webflow rechazó el envío');
    });
    ojo.observe(caja, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
    reloj = setTimeout(function () { cerrar(false, 'Webflow no respondió'); }, ESPERA);

    if (form.requestSubmit) form.requestSubmit();
    else form.querySelector('[type="submit"]').click();
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGEN || !e.data) return;
    if (e.data.type === 'scfoPing') avisar();
    if (e.data.type === 'scfoLead') enviar(e.data, e.source);
  });
  window.addEventListener('load', avisar);
  avisar();
})();
</script>
```

## Cómo se prueba

Con la página publicada en staging: contestar el diagnóstico con datos de
prueba, revisar que el envío aparezca en Webflow (Site settings, Forms) y que
el reporte se muestre. Luego apagar el formulario (renombrarlo) y confirmar que
el lead llega por correo con la nota "Webflow no recibió este lead".
