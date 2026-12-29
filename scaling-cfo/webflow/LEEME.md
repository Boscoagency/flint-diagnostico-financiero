# Relevo del diagnóstico hacia el formulario de Webflow (Scaling CFO)

Estado: **probado en el staging el 29 de diciembre de 2026.** Página de prueba
`scaling-cfo.webflow.io/diagnostico-financiero` (page id
`6b342cec15af3d8efa1d0555`). Dos envíos de prueba llegaron al formulario
`Leads Diagnóstico Financiero` con sus 13 campos: el del reporte y el del botón
"Agenda una conversación". Probado en Chrome de escritorio; falta celular real,
Safari y Firefox.

## Por qué así

El diagnóstico vive en GitHub Pages y se muestra dentro de un iframe. Un envío
directo desde ahí al formulario de Webflow se rechaza porque no lleva el
captcha del sitio. La solución sin plataformas extra: el diagnóstico le pasa
los datos a la página de Webflow que lo contiene, y esa página los envía con su
propio formulario nativo, que sí lleva el captcha.

Si Webflow no confirma en 9 segundos, el diagnóstico manda el lead por
Web3Forms (correo a connect@flintconsulting.mx) con una nota interna que dice
que Webflow falló. Si ninguno de los dos confirma, el visitante ve un aviso y
puede reintentar: el reporte no se muestra hasta que el lead quedó registrado.

## Lo que hay en la página de Webflow

0. Arriba y abajo, los componentes compartidos del sitio: `Nav Gray` y `Footer`.
   Entre el menú y el diagnóstico va la portada `section.scfo-dh`, con el único
   H1 de la página. La portada va FUERA de `main.scfo-diag`: el código del Embed
   inserta el iframe como primer hijo de ese bloque, así que cualquier cosa que
   se ponga dentro quedaría debajo del diagnóstico. El patrón de la portada son
   tres SVG en los assets del sitio (`scfo-diagnostico-portada-escritorio`,
   `-tableta`, `-movil`), hechos con el generador del design system. En
   escritorio y tableta el fondo va anclado al 50% y al 65% para que la cadena
   nunca quede detrás del texto.
1. Un bloque `main.scfo-diag` (fondo `#171e36`, igual que la pantalla) que
   contiene el diagnóstico y el formulario.
2. Un Form Block llamado `Leads Diagnóstico Financiero` dentro de
   `div.scfo-relevo`, con estos campos (el nombre exacto importa):
   `Nombre`, `Cargo`, `Empresa`, `Número de empleados`, `Correo`, `Teléfono`,
   `Acepta Aviso de Privacidad`, `Acepta información comercial`, `Diagnóstico`,
   `Resultado`, `Calificación por pilar`, `Informe`, `Solicita conversación`.
3. Un elemento Embed con el código de abajo. El código crea el iframe (el
   constructor de Webflow descarta los iframes pegados como HTML), ajusta su
   altura, coordina el scroll y hace el relevo.

### El formulario va invisible, pero dentro de la pantalla

Webflow solo activa su captcha (Turnstile) cuando el formulario entra al área
visible del navegador. Si se esconde fuera de pantalla (`left:-9999px`) o con
`display:none`, el captcha nunca arranca, el botón de enviar queda
deshabilitado y Webflow rechaza el envío. Así falló la primera prueba.

La clase `scfo-relevo` queda así:

```css
.scfo-relevo {
  position: fixed; left: 0; bottom: 0;
  width: 1px; height: 1px; overflow: hidden;
  opacity: 0; pointer-events: none;
}
```

### Código del Embed

```html
<script>
/* Scaling CFO · diagnóstico financiero: carga el iframe y releva el lead al formulario nativo.
   El formulario .scfo-relevo debe quedar DENTRO de la pantalla (invisible, no fuera de ella):
   Webflow solo activa su captcha cuando el formulario entra al viewport. */
(function () {
  var ORIGEN = 'https://boscoagency.github.io';
  var SRC = ORIGEN + '/flint-diagnostico-financiero/scaling-cfo/';
  var ESPERA_CAPTCHA = 3000;  /* cuánto se espera a que el captcha esté listo */
  var ESPERA_ENVIO = 5500;    /* cuánto se espera la respuesta de Webflow */
  var caja = document.querySelector('.scfo-diag');
  if (!caja) return;

  var marco = document.createElement('iframe');
  marco.id = 'scfo-diagnostico';
  marco.title = 'Diagnóstico de Madurez Financiera';
  marco.setAttribute('scrolling', 'no');
  marco.style.cssText = 'display:block;width:100%;min-height:100vh;border:0';
  marco.src = SRC;
  caja.insertBefore(marco, caja.firstChild);

  function arriba() { return marco.getBoundingClientRect().top + window.scrollY; }
  function decir(msg) { if (marco.contentWindow) marco.contentWindow.postMessage(msg, ORIGEN); }
  function vista() { decir({ flintViewport: { offset: window.scrollY, top: arriba() } }); }
  function avisar() { decir({ type: 'scfoRelayReady' }); }
  function responder(id, ok, error) { decir({ type: 'scfoLeadResult', id: id, ok: ok, error: error || '' }); }

  function campo(form, nombre) {
    var lista = form.querySelectorAll('input, textarea, select');
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].getAttribute('data-name') === nombre || lista[i].name === nombre) return lista[i];
    }
    return null;
  }

  /* Webflow mantiene deshabilitado el botón de enviar hasta que el captcha entrega su token */
  function conCaptcha(form, listo, sinCaptcha) {
    var boton = form.querySelector('[type="submit"]');
    var hasta = Date.now() + ESPERA_CAPTCHA;
    (function mirar() {
      if (!boton || !boton.disabled) return listo();
      if (Date.now() > hasta) return sinCaptcha();
      setTimeout(mirar, 150);
    })();
  }

  function enviar(d) {
    var form = document.querySelector('.scfo-relevo form');
    var envoltura = form && form.closest('.w-form');
    if (!form || !envoltura) return responder(d.id, false, 'La página no tiene el formulario');
    var hecho = envoltura.querySelector('.w-form-done'), fallo = envoltura.querySelector('.w-form-fail');
    form.style.display = ''; hecho.style.display = 'none'; fallo.style.display = 'none';
    var faltan = [];
    Object.keys(d.campos || {}).forEach(function (k) {
      var el = campo(form, k);
      if (el) el.value = d.campos[k]; else faltan.push(k);
    });
    if (faltan.length) console.warn('[Scaling CFO] Campos sin lugar en el formulario:', faltan.join(', '));

    conCaptcha(form, function () {
      var cerrado = false, reloj, ojo;
      function cerrar(ok, error) {
        if (cerrado) return; cerrado = true;
        ojo.disconnect(); clearTimeout(reloj);
        responder(d.id, ok, error);
      }
      function visible(el) { return el.style.display && el.style.display !== 'none'; }
      ojo = new MutationObserver(function () {
        if (visible(hecho)) cerrar(true);
        else if (visible(fallo)) cerrar(false, 'Webflow rechazó el envío');
      });
      ojo.observe(envoltura, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
      reloj = setTimeout(function () { cerrar(false, 'Webflow no respondió'); }, ESPERA_ENVIO);
      if (form.requestSubmit) form.requestSubmit();
      else form.querySelector('[type="submit"]').click();
    }, function () {
      responder(d.id, false, 'El captcha de Webflow no estuvo listo');
    });
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGEN || e.source !== marco.contentWindow || !e.data) return;
    var d = e.data;
    if (d.flintDiagnosticoHeight) { marco.style.height = Math.ceil(d.flintDiagnosticoHeight) + 'px'; vista(); }
    if (d.flintScrollTop) window.scrollTo({ top: arriba(), behavior: 'smooth' });
    if (typeof d.flintScrollTo === 'number') window.scrollTo({ top: arriba() + d.flintScrollTo, behavior: 'smooth' });
    if (d.type === 'scfoPing') avisar();
    if (d.type === 'scfoLead') enviar(d);
  });
  window.addEventListener('scroll', vista, { passive: true });
  window.addEventListener('resize', vista);
  marco.addEventListener('load', function () { avisar(); vista(); });
})();
</script>
```

## Al pasar a la página definitiva

1. En `index.html` del diagnóstico, agregar el dominio definitivo a
   `WEBFLOW_PADRES` (hoy solo `https://scaling-cfo.webflow.io`). Sin eso el
   relevo no se activa y todo cae al respaldo por correo.
2. Si la página lleva menú fijo, sumar su alto en `vista()` (`offset`) y
   restarlo en los `scrollTo`, para que la barra de avance no quede tapada.
3. Si el visitante navega con el captcha en modo de reto visible, no puede
   resolverlo (el formulario es invisible): el lead entra por el respaldo.

## Cómo se prueba

Con la página publicada: contestar el diagnóstico con datos de prueba, revisar
que el envío aparezca en Webflow (Site settings, Forms) y que el reporte se
muestre. Para probar el respaldo, renombrar la clase `scfo-relevo` (el relevo
deja de encontrar el formulario) y confirmar que el lead llega por correo con
la nota "Webflow no recibió este lead".
