/* Diagnóstico de Madurez Financiera · Scaling CFO® by Flint Consulting®
   Contenido y cálculo en un solo lugar. Lo usan la pantalla del diagnóstico
   (index.html) y el informe en PDF (informe/informe.html), para que ambos
   den siempre el mismo número.

   METODOLOGÍA (pendiente de validación del responsable técnico de Flint)
   - 20 afirmaciones, cada una calificada de 1 (débil) a 5 (excelente).
   - Calificación de cada pilar, de 0 a 100: (promedio del pilar − 1) ÷ 4 × 100.
     Todo en 1 da 0, todo en 3 da 50, todo en 5 da 100.
   - Calificación general: promedio simple de los seis pilares. Cada pilar
     pesa lo mismo (1/6), tenga 3 o 4 preguntas.
   - Cortes, iguales para el total y para cada pilar: 25, 50 y 75, que
     equivalen a promedios de 2, 3 y 4 en la escala de respuesta.
   - Estado de un pilar: Prioridad por debajo de 50, Funcional de 50 a 74,
     Fortaleza de 75 en adelante.
   LIMITACIÓN: es una autoevaluación. No sustituye la revisión de estados
   financieros ni un diagnóstico hecho por un consultor. */
(function (root) {
  var PILARES = [
    { k: 'Control', n: 'Control y Cumplimiento',
      d: 'El cimiento: información confiable, oportuna y en regla.',
      q: [
        'Cerramos contablemente cada mes en los primeros 10 días hábiles del mes siguiente, con cifras confiables y conciliadas.',
        'Tenemos controles internos documentados (segregación de funciones, autorizaciones, conciliaciones bancarias) que se ejecutan con disciplina.',
        'Estamos al corriente en obligaciones fiscales, laborales y regulatorias, sin contingencias significativas ni sorpresas en auditorías.'
      ],
      mejora: 'Acelerar el cierre contable mensual y fortalecer los controles internos clave.',
      sosten: 'Tu disciplina contable es la base. Apaláncala para decidir más rápido.' },
    { k: 'Cash', n: 'Liquidez y Tesorería',
      d: 'Visibilidad y control sobre el flujo de efectivo.',
      q: [
        'Tenemos un forecast de flujo de efectivo a 13 semanas que se actualiza semanalmente y se compara contra real.',
        'Conocemos y monitoreamos activamente nuestro ciclo de conversión de efectivo (días de cobro, días de pago, días de inventario).',
        'Tenemos políticas claras de crédito a clientes y de pago a proveedores, y se respetan consistentemente.',
        'Tenemos definido un nivel mínimo de caja operativa y un plan claro para manejar excedentes o faltantes.'
      ],
      mejora: 'Implementar un forecast de flujo a 13 semanas y optimizar el capital de trabajo.',
      sosten: 'Tu manejo de caja te da estabilidad. Úsalo como ventaja competitiva.' },
    { k: 'Performance', n: 'Rentabilidad y Performance',
      d: 'Saber qué te da dinero y qué te lo quita.',
      q: [
        'Conocemos el margen real (no solo el contable) por línea de negocio, producto o cliente principal, y lo usamos para decidir.',
        'Nuestros costos están correctamente clasificados (fijos, variables, directos, indirectos) y asignados con un modelo de costeo coherente.',
        'Identificamos con claridad cuáles son los principales drivers de valor del negocio y los monitoreamos regularmente.'
      ],
      mejora: 'Analizar el margen real por línea o cliente y rediseñar el modelo de costeo.',
      sosten: 'Conoces tu rentabilidad real. Convierte ese conocimiento en estrategia.' },
    { k: 'Planning', n: 'Planeación y Presupuesto',
      d: 'Un plan financiero conectado a la estrategia del negocio.',
      q: [
        'Tenemos un presupuesto anual aprobado, alineado a la estrategia del negocio, y se compara mensualmente contra real.',
        'Hacemos forecast rolling (proyecciones que se actualizan cada mes o trimestre) para anticipar desviaciones y ajustar el rumbo.',
        'Tenemos proyecciones financieras a 3-5 años con escenarios (base, optimista, pesimista) que guían decisiones estratégicas.'
      ],
      mejora: 'Construir presupuesto y forecast rolling con escenarios estratégicos.',
      sosten: 'Tu planeación funciona. Súbela de nivel con escenarios y pruebas de estrés.' },
    { k: 'Capital', n: 'Estructura de Capital',
      d: 'Estructura financiera óptima para tu etapa y planes.',
      q: [
        'Conocemos nuestro costo de capital y nuestra estructura óptima de deuda vs. capital propio para nuestra etapa.',
        'Tenemos relaciones bancarias activas, líneas de crédito disponibles aprobadas, y diversificadas entre instituciones.',
        'Cada inversión significativa (CAPEX, adquisición, expansión) se evalúa formalmente con criterios financieros (TIR, VPN, payback) antes de aprobarse.'
      ],
      mejora: 'Optimizar la estructura de capital y diversificar las relaciones bancarias.',
      sosten: 'Tu estructura financiera te da flexibilidad. Úsala para acelerar el crecimiento.' },
    { k: 'Insights', n: 'Información y Decisiones',
      d: 'Información financiera que sirve para decidir, no solo para reportar.',
      q: [
        'Contamos con un dashboard financiero ejecutivo con los KPIs clave del negocio que se revisa de forma mensual con disciplina.',
        'Los socios, board o inversionistas reciben reportes financieros claros, oportunos y útiles para tomar decisiones.',
        'Las decisiones importantes del negocio (precios, contrataciones, inversiones, descuentos) se toman con análisis financiero previo, no por intuición.',
        'Tenemos un líder financiero senior (CFO, fractional CFO o director con visión estratégica) dedicado a dirigir las finanzas como palanca de crecimiento, no solo a llevar la contabilidad.'
      ],
      mejora: 'Diseñar un dashboard ejecutivo y llevar la dirección financiera a nivel estratégico.',
      sosten: 'Decidir con datos es poco común. Lleva esa práctica a toda la organización.' }
  ];

  var CORTES = [25, 50, 75];

  /* Los cuatro niveles. 'a' y 'b' son las dos voces del titular. */
  var NIVELES = [
    { min: 75, nombre: 'Finance Leader',
      a: 'Eres un', b: 'Finance Leader',
      resumen: 'Tu organización opera con disciplina financiera y madurez ejecutiva. Tienes los fundamentos sólidos. La oportunidad ahora está en optimización fina, planeación estratégica avanzada y preparación para la siguiente etapa de crecimiento.',
      ctaA: 'Llevemos tu dirección financiera al', ctaB: 'siguiente nivel',
      cta: 'Aun las organizaciones más maduras se benefician de un sparring estratégico senior. Conversemos sobre cómo escalar tus fortalezas financieras y prepararte para los siguientes 24 meses.' },
    { min: 50, nombre: 'Necesita optimización',
      a: 'Tus finanzas necesitan', b: 'optimización',
      resumen: 'Tienes piezas sólidas, pero también brechas que limitan tu visibilidad y capacidad de decisión. Con dirección estratégica enfocada en 2 o 3 áreas críticas, puedes desbloquear control, rentabilidad y crecimiento sostenible.',
      ctaA: 'Conversemos sobre', ctaB: 'tus brechas críticas',
      cta: 'En 30 minutos te entregamos un plan ejecutivo con las 3 acciones financieras de mayor impacto para los próximos 90 días. Sin costo, sin compromiso.' },
    { min: 25, nombre: 'Requiere dirección financiera estratégica',
      a: 'Necesitas', b: 'dirección financiera estratégica',
      resumen: 'Hay esfuerzo y buena voluntad, pero falta una visión integral que conecte la información financiera con la toma de decisiones. Sin un líder financiero senior, las inversiones, decisiones de precio, expansión y financiamiento se toman por intuición y no por análisis.',
      ctaA: 'Necesitas un', ctaB: 'CFO estratégico, no más contabilidad',
      cta: 'Con nuestro modelo CFO as a Service obtienes un líder financiero senior dedicado a tu empresa, sin el costo de un CFO de tiempo completo. Conversemos 30 minutos sobre cómo trabajaríamos juntos.' },
    { min: 0, nombre: 'Requiere reconstrucción',
      a: 'Tus finanzas necesitan', b: 'reconstrucción',
      resumen: 'Estás operando con visibilidad limitada y tomando decisiones críticas sin la información adecuada. Sin fundamentos básicos (control, caja, rentabilidad) cualquier crecimiento es frágil. La buena noticia: hay enorme potencial por desbloquear ordenando lo fundamental.',
      ctaA: 'Construyamos los', ctaB: 'fundamentos correctos, juntos',
      cta: 'En una sesión de 30 minutos te mostramos exactamente por dónde empezar y qué resultados financieros puedes esperar en 90, 180 y 365 días con dirección ejecutiva senior.' }
  ];

  var ESTADOS = {
    prioridad: { k: 'prioridad', t: 'Prioridad', lectura: 'Brecha crítica que requiere atención prioritaria.' },
    funcional: { k: 'funcional', t: 'Funcional', lectura: 'Funcional, con áreas claras de mejora.' },
    fortaleza: { k: 'fortaleza', t: 'Fortaleza', lectura: 'Fortaleza ejecutiva. Mantenla y construye desde ahí.' }
  };

  function estado(p) {
    return p >= 75 ? ESTADOS.fortaleza : p >= 50 ? ESTADOS.funcional : ESTADOS.prioridad;
  }
  function nivel(total) {
    for (var i = 0; i < NIVELES.length; i++) if (total >= NIVELES[i].min) return NIVELES[i];
    return NIVELES[NIVELES.length - 1];
  }

  /* respuestas: arreglo de 20 números del 1 al 5, en el orden de las preguntas. */
  function calcular(respuestas) {
    var i = 0, suma = 0;
    var pilares = PILARES.map(function (p) {
      var r = respuestas.slice(i, i + p.q.length); i += p.q.length;
      var prom = r.reduce(function (a, b) { return a + b; }, 0) / r.length;
      var exacto = (prom - 1) / 4 * 100;
      suma += exacto;
      var pts = Math.round(exacto);
      return { k: p.k, n: p.n, d: p.d, q: p.q, r: r, prom: prom, p: pts, estado: estado(pts),
               mejora: p.mejora, sosten: p.sosten };
    });
    var total = Math.round(suma / pilares.length);
    /* Prioridades: de la más baja a la más alta. Fortalezas: de la más alta a la más baja.
       El orden original desempata, para que el resultado sea siempre el mismo. */
    var prioridades = pilares.filter(function (p) { return p.estado.k === 'prioridad'; })
      .sort(function (a, b) { return a.p - b.p; });
    var fortalezas = pilares.filter(function (p) { return p.estado.k === 'fortaleza'; })
      .sort(function (a, b) { return b.p - a.p; });
    var funcionales = pilares.filter(function (p) { return p.estado.k === 'funcional'; });
    var mejor = pilares.slice().sort(function (a, b) { return b.p - a.p; })[0];
    return { pilares: pilares, total: total, nivel: nivel(total),
             prioridades: prioridades, fortalezas: fortalezas, funcionales: funcionales, mejor: mejor };
  }

  function lista(nombres) {
    if (nombres.length < 2) return nombres.join('');
    return nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1];
  }

  /* Los textos de las dos listas, iguales en pantalla y en el informe.
     Devuelve { items:[{n, p, texto}], nota } para cada lista. */
  function listas(c) {
    var MAX = 3;
    var pri = { items: c.prioridades.slice(0, MAX).map(function (p) {
      return { n: p.n, p: p.p, texto: p.mejora }; }), nota: '' };
    if (c.prioridades.length > MAX) {
      var resto = c.prioridades.slice(MAX).map(function (p) { return p.n; });
      pri.nota = 'También por debajo de 50: ' + lista(resto) + '. Empieza por las tres de arriba.';
    }
    if (!c.prioridades.length) {
      pri.nota = c.funcionales.length
        ? 'Ningún pilar quedó por debajo de 50. Tu siguiente paso es llevar a fortaleza lo que hoy es funcional: ' +
          lista(c.funcionales.map(function (p) { return p.n; })) + '.'
        : 'Ningún pilar quedó por debajo de 50 y los seis son fortaleza. El trabajo ahora es sostenerlos.';
    }
    var fort = { items: c.fortalezas.map(function (p) {
      return { n: p.n, p: p.p, texto: p.sosten }; }), nota: '' };
    if (!c.fortalezas.length) {
      /* Sólo se nombra un punto de partida cuando de verdad hay pilares por delante de otros. */
      var arriba = c.pilares.filter(function (p) { return p.p === c.mejor.p; });
      fort.nota = 'Todavía ningún pilar llega a 75.';
      if (arriba.length === 1) {
        fort.nota += ' El más avanzado es ' + c.mejor.n + ', con ' + c.mejor.p + ' de 100: es tu punto de partida.';
      } else if (arriba.length < c.pilares.length) {
        fort.nota += ' Los más avanzados son ' + lista(arriba.map(function (p) { return p.n; })) +
          ', con ' + c.mejor.p + ' de 100: son tu punto de partida.';
      }
    }
    return { prioridades: pri, fortalezas: fort };
  }

  var api = { PILARES: PILARES, NIVELES: NIVELES, CORTES: CORTES, ESTADOS: ESTADOS,
              TOTAL_PREGUNTAS: PILARES.reduce(function (a, p) { return a + p.q.length; }, 0),
              calcular: calcular, estado: estado, nivel: nivel, listas: listas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SCFO = api;
})(typeof window !== 'undefined' ? window : this);
