(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Fases ---------- */
  const phases = [
    { n: '0', t: 'Preparación', d: '11–29 de enero de 2027',
      p: 'Aprobación en Consejo Escolar e inclusión en la PGA; firma del acuerdo con el Centro de Día; autorizaciones de las familias; formación del profesorado y compra de filamento.',
      m: ['Equipo directivo', 'DACE', 'Secretaría'] },
    { n: '1', t: 'Empatiza', d: '1–12 de febrero',
      p: 'Presentación del reto; anatomía de la mano, Alzheimer y Parkinson; tutoría de preparación. Visita 1 al Centro de Día (miércoles 10 de febrero): entrevistas y medidas con el terapeuta.',
      m: ['Biología', 'Tutoría', 'Matemáticas'] },
    { n: '2', t: 'Define', d: '8–12 de febrero',
      p: 'Cada equipo rellena la ficha del reto: usuario, necesidad, medidas y requisitos. Clasifican el producto con la norma UNE-EN ISO 9999.',
      m: ['Tecnología', 'Matemáticas'] },
    { n: '3', t: 'Idea y diseña', d: '15–26 de febrero',
      p: 'Bocetos y modelado en Tinkercad con los mentores de Bachillerato; cálculo de escalas, volumen, gramos de filamento y coste.',
      m: ['Tecnología', 'Matemáticas'] },
    { n: '4', t: 'Prototipa', d: '1–5 de marzo',
      p: 'Impresión 3D, prueba y rediseño, con al menos 2 iteraciones. Redacción de la ficha técnica en inglés.',
      m: ['Tecnología', 'Inglés'] },
    { n: '5', t: 'Testea y entrega', d: '8–12 de marzo',
      p: 'Validación por la comisión mixta. Visita 2 (miércoles 10 de marzo): entrega, prueba con los usuarios y encuesta. Los usuarios también enseñan algo al alumnado.',
      m: ['Todas las materias'] },
    { n: '6', t: 'Comparte', d: 'Viernes 12 de marzo',
      p: 'Feria “Imprime Sonrisas” abierta a las familias. Los diseños se publican en abierto en Printables con licencia Creative Commons.',
      m: ['Todas', 'AMPA'] },
    { n: '✓', t: 'Cierre', d: '15–19 de marzo',
      p: 'Autoevaluación, coevaluación, análisis estadístico de las encuestas y memoria para la PGA.',
      m: ['Matemáticas', 'Todas'] }
  ];
  const panel = document.getElementById('phasePanel');
  const tabs = [...document.querySelectorAll('.phase')];
  function show(i, anim) {
    const ph = phases[i];
    tabs.forEach((b, j) => b.setAttribute('aria-selected', j === i));
    panel.innerHTML = `<div class="pbig">${ph.n}</div><div><h3>${ph.t}</h3><span class="date">📅 ${ph.d}</span><p>${ph.p}</p><div class="tags">${ph.m.map(x => `<span>${x}</span>`).join('')}</div></div>`;
    if (anim) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(i, true));
    b.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      const n = (i + k + tabs.length) % tabs.length;
      tabs[n].focus(); show(n, true);
    });
  });
  show(0, false);

  /* ---------- ODS: tocar para girar (móvil) ---------- */
  document.querySelectorAll('.flip').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));

  /* ---------- Contadores ---------- */
  const fmt = (v, dec) => v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  function count(el) {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + fmt(end, dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt(end * e, dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      el.querySelectorAll?.('[data-count]').forEach(count);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .weights').forEach((el, i) => {
    // pequeño escalonado entre hermanos
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const idx = sibs.indexOf(el);
    if (idx > 0 && el.parentElement.matches('.stats,.why-grid,.roles,.subjects,.ods-grid,.levels,.risks')) el.style.transitionDelay = (idx * 80) + 'ms';
    io.observe(el);
  });

  /* ---------- Navegación: sombra, progreso y sección activa ---------- */
  const nav = document.getElementById('nav'), bar = document.getElementById('progress');
  const links = [...document.querySelectorAll('.nav nav a')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Impresora 3D del portada ---------- */
  const clip = document.getElementById('clipRect'), nozzle = document.getElementById('nozzle');
  const TOP = 50, BOTTOM = 330, LAYERS = 40;
  if (reduce) {
    clip.setAttribute('y', 0); clip.setAttribute('height', 400);
    nozzle.setAttribute('transform', `translate(200 ${TOP - 10})`);
  } else {
    const PRINT = 5200, HOLD = 2200;
    let start = null;
    (function frame(t) {
      if (start === null) start = t;
      const e = (t - start) % (PRINT + HOLD);
      const k = Math.min(1, e / PRINT);
      const layer = Math.floor(k * LAYERS);
      const y = BOTTOM - (BOTTOM - TOP) * (layer / LAYERS);
      clip.setAttribute('y', y); clip.setAttribute('height', 400 - y);
      // la boquilla barre de lado a lado en cada capa
      const sub = (k * LAYERS) % 1;
      const dir = layer % 2 ? -1 : 1;
      const x = e < PRINT ? 200 + dir * (sub * 2 - 1) * 130 : 200;
      const ny = e < PRINT ? y - 2 : TOP - 30 - Math.sin(((e - PRINT) / HOLD) * Math.PI) * 10;
      nozzle.setAttribute('transform', `translate(${x.toFixed(1)} ${ny.toFixed(1)})`);
      requestAnimationFrame(frame);
    })(performance.now());
  }
})();
