/*
  Scaling CFO · generador del patrón de eslabones
  Reconstruido del deck comercial "CFO as a Service" (coincide 97% con el original).

  Un solo módulo genera todo el lenguaje gráfico:
  celda = pastilla de 1.615 × 1 (ancho × alto) con un hueco de 0.973 × 0.385.
  - textura: la cuadrícula de celdas en contorno fino, casi invisible.
  - cadena: celdas en tablero de ajedrez, rellenas de lima y fundidas entre sí.

  Uso en web:
    <div id="hero"></div>
    <script src="scfo-pattern.js"></script>
    <script>
      document.getElementById('hero').innerHTML =
        ScalingCFOPattern.svg({ width: 1440, height: 810 });
    </script>

  Opciones (todas opcionales):
    width, height   tamaño del lienzo en px (por defecto 1920 × 1080)
    cell            alto de la celda; por defecto 31.24% del alto (proporción del deck)
    originX/Y       dónde arranca la cuadrícula; por defecto la posición exacta del deck
    chainFrom       x donde empieza la cadena (0 a 1 del ancho). Por defecto 0.5. null = sin cadena
    texture         true / false
    ground, line, chain   colores. Por defecto navy-900, pattern-line y lima-400
    title           texto alternativo; si falta, el SVG queda como decorativo (aria-hidden)
*/
(function (root) {
  var RATIO = 1.6153, HOLE_W = 0.9733, HOLE_H = 0.3844, STROKE = 0.0255;
  var DECK = { cell: 168.7 / 540, ox: 205.4 / 960, oy: 101.3 / 540 };
  var uid = 0;

  function stadium(cx, cy, w, h) {
    var r = h / 2, x = cx - w / 2, y = cy - h / 2;
    return 'M' + f(x + r) + ',' + f(y) + 'H' + f(x + w - r) +
      'A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(x + w - r) + ',' + f(y + h) +
      'H' + f(x + r) + 'A' + f(r) + ',' + f(r) + ' 0 0 1 ' + f(x + r) + ',' + f(y) + 'Z';
  }
  function f(n) { return Math.round(n * 100) / 100; }

  function svg(o) {
    o = o || {};
    var W = o.width || 1920, H = o.height || 1080;
    var ch = o.cell || H * DECK.cell, cw = ch * RATIO;
    var ox = o.originX != null ? o.originX : W * DECK.ox;
    var oy = o.originY != null ? o.originY : H * DECK.oy;
    var from = o.chainFrom === undefined ? 0.5 : o.chainFrom;
    var ground = o.ground || '#171e36', line = o.line || '#19233e', lime = o.chain || '#c3ff6b';
    var hw = ch * HOLE_W, hh = ch * HOLE_H, sw = Math.max(1, ch * STROKE);
    var c0 = Math.floor(-ox / cw) - 1, c1 = Math.ceil((W - ox) / cw) + 1;
    var r0 = Math.floor(-oy / ch) - 1, r1 = Math.ceil((H - oy) / ch) + 1;
    var id = 'scfo-m' + (++uid);

    var tex = '', on = '', off = '', holes = '', firstCol = null;
    for (var c = c0; c <= c1; c++) {
      var cx = ox + cw / 2 + c * cw, left = ox + c * cw;
      var inChain = from !== null && left >= W * from - cw * 0.25;
      if (inChain && firstCol === null) firstCol = cx;
      for (var r = r0; r <= r1; r++) {
        var cy = oy + ch / 2 + r * ch;
        if (o.texture !== false) tex += stadium(cx, cy, cw, ch) + stadium(cx, cy, hw, hh);
        if (!inChain) continue;
        if (Math.abs(c + r) % 2 === 1) { on += stadium(cx, cy, cw, ch); holes += stadium(cx, cy, hw, hh); }
        else off += stadium(cx, cy, cw, ch);
      }
    }
    var a11y = o.title ? ' role="img" aria-label="' + o.title.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice"' + a11y + '>';
    out += '<rect width="' + W + '" height="' + H + '" fill="' + ground + '"/>';
    if (tex) out += '<path d="' + tex + '" fill="none" stroke="' + line + '" stroke-width="' + f(sw) + '"/>';
    if (firstCol !== null) {
      out += '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
        '<rect width="' + W + '" height="' + H + '" fill="#000"/>' +
        '<path d="' + on + '" fill="#fff"/>' +
        '<rect x="' + f(firstCol) + '" width="' + f(W - firstCol + cw) + '" height="' + H + '" fill="#fff"/>' +
        '<path d="' + off + holes + '" fill="#000"/></mask>';
      out += '<rect width="' + W + '" height="' + H + '" fill="' + lime + '" mask="url(#' + id + ')"/>';
    }
    return out + '</svg>';
  }

  var api = { svg: svg, module: { ratio: RATIO, holeW: HOLE_W, holeH: HOLE_H, stroke: STROKE } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ScalingCFOPattern = api;
})(typeof window !== 'undefined' ? window : this);
