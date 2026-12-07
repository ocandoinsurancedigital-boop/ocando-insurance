/* Ocando Insurance — comportamiento del sitio.
   Requiere backend.js (ocCall) para registrar las solicitudes en Supabase. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.setAttribute('data-app', '');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem('ocando-' + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('ocando-' + k, v); } catch {} }
  };
  const ES_TITLE = 'Ocando Insurance · Seguros con acompañamiento real';
  const WA_NUMBER = '15095379608';

  /* ---------- Intro de marca ---------- */
  (function intro() {
    if (!root.classList.contains('intro')) return;
    const timers = [];
    const metaColor = $('meta[name=theme-color]');
    const metaBefore = metaColor && metaColor.content;
    if (metaColor) metaColor.content = '#00091a';
    let done = false, skipping = false;
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    function end() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      root.classList.remove('intro', 'intro-lite', 'intro-leaving', 'intro-skip');
      const el = document.getElementById('brand-intro');
      if (el) el.remove();
      if (metaColor && metaBefore) metaColor.content = root.dataset.theme === 'dark' ? '#000d24' : '#f6f3eb';
      events.forEach(e => removeEventListener(e, skip, true));
      document.removeEventListener('animationstart', onStart, true);
      document.removeEventListener('animationend', onEnd, true);
    }
    function skip() {
      if (done || skipping) return;
      skipping = true;
      root.classList.add('intro-skip');
      root.classList.remove('intro-wait'); // el contenido entra sin esperar
      timers.push(setTimeout(end, 300));
    }
    function onStart(e) {
      if (e.animationName === 'brand-intro-out' || e.animationName === 'brand-intro-lite-out') root.classList.add('intro-leaving');
    }
    function onEnd(e) {
      if (['brand-intro-out', 'brand-intro-lite-out', 'brand-intro-skip'].includes(e.animationName)) end();
    }
    events.forEach(e => addEventListener(e, skip, { capture: true, passive: true }));
    document.addEventListener('animationstart', onStart, true);
    document.addEventListener('animationend', onEnd, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) end(); });
    addEventListener('pageshow', e => { if (e.persisted) end(); });
    timers.push(setTimeout(end, 2600)); // red de seguridad
  })();

  /* ---------- Idioma y tema ---------- */
  const translations = $$('[data-en]').map(el => ({ el, es: el.textContent, en: el.dataset.en }));
  const alts = $$('[data-alt-en]').map(el => ({ el, es: el.getAttribute('alt'), en: el.dataset.altEn }));
  const themeBtn = $('#theme');
  const menuBtn = $('#menu-btn');

  function composeHeadline() {
    let order = 0;
    $$('h1 [data-en]').forEach(line => {
      const words = line.textContent.trim().split(/\s+/);
      line.replaceChildren();
      words.forEach((word, i) => {
        const mask = document.createElement('span');
        const text = document.createElement('i');
        mask.className = 'word-mask';
        text.textContent = word;
        text.style.setProperty('--i', order++);
        mask.append(text);
        line.append(mask);
        if (i < words.length - 1) line.append(' ');
      });
    });
  }

  function apply() {
    const en = root.lang === 'en';
    const dark = root.dataset.theme === 'dark';
    translations.forEach(t => { t.el.textContent = t[root.lang]; });
    $$('.lang-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === root.lang)));
    $('.lang-switch').setAttribute('aria-label', en ? 'Language' : 'Idioma');
    themeBtn.setAttribute('aria-label', en ? (dark ? 'Light mode' : 'Dark mode') : (dark ? 'Modo claro' : 'Modo oscuro'));
    $('#site-nav').setAttribute('aria-label', en ? 'Main navigation' : 'Menú');
    menuBtn.setAttribute('aria-label', en ? 'Menu' : 'Menú');
    const titleEn = $('meta[name=ocando-title-en]');
    document.title = en && titleEn ? titleEn.content : ES_TITLE;
    $$('[data-wa]').forEach(a => {
      const [es, eng] = a.dataset.wa.split('|');
      a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(en ? eng : es);
    });
    const metaColor = $('meta[name=theme-color]');
    if (metaColor && !root.classList.contains('intro')) metaColor.content = dark ? '#000d24' : '#f6f3eb';
    alts.forEach(a => a.el.setAttribute('alt', a[root.lang]));
    composeHeadline();
    document.dispatchEvent(new CustomEvent('oc-lang'));
  }
  $$('.lang-switch button').forEach(b => b.addEventListener('click', () => {
    if (root.lang === b.dataset.lang) return;
    root.lang = b.dataset.lang;
    store.set('language', root.lang);
    apply();
  }));
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
    apply();
  });
  apply();

  /* ---------- Menú móvil ---------- */
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('#site-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:1081px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Header, progreso y sección activa ---------- */
  const header = $('.site-header');
  const howSteps = $('.how-steps');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function onScroll() {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const max = root.scrollHeight - innerHeight;
    header.style.setProperty('--p', clamp(y / (max || 1), 0, 1).toFixed(4));
    if (howSteps) {
      const r = howSteps.getBoundingClientRect();
      howSteps.style.setProperty('--how-p', clamp((innerHeight * .72 - r.top) / (r.height + 40), 0, 1).toFixed(3));
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window) {
    const links = new Map($$('.site-nav a[href^="#"]:not([data-open])').map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.classList.remove('is-active'));
      const a = links.get(e.target.id);
      if (a) a.classList.add('is-active');
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
    const hero = $('.hero');
    if (hero) spy.observe(hero);
  }

  /* ---------- Revelado al hacer scroll ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else {
    $$('.reveal').forEach(el => el.classList.add('in'));
  }

  /* ---------- Esferas: parallax con el puntero y con el scroll ---------- */
  const scenes = $$('[data-scene]');
  const visible = new Set();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0, idle = 0;
  function paintScenes() {
    scenes.forEach(s => {
      if (!visible.has(s)) return;
      const r = s.getBoundingClientRect();
      const sy = clamp((r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2), -1, 1);
      s.style.setProperty('--sy', sy.toFixed(3));
      s.style.setProperty('--px', (pointer.x * 2).toFixed(3));
      s.style.setProperty('--py', (pointer.y * 2).toFixed(3));
    });
  }
  function loop() {
    const dx = pointer.tx - pointer.x, dy = pointer.ty - pointer.y;
    pointer.x += dx * .08; pointer.y += dy * .08;
    paintScenes();
    idle = (Math.abs(dx) + Math.abs(dy) < .0005) ? idle + 1 : 0;
    raf = (visible.size && idle < 20) ? requestAnimationFrame(loop) : 0;
  }
  function kick() { idle = 0; if (!raf && visible.size) raf = requestAnimationFrame(loop); }
  if (!reduce && 'IntersectionObserver' in window) {
    const sceneIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        e.target.classList.toggle('is-paused', !e.isIntersecting);
        e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      });
      kick();
    }, { rootMargin: '120px 0px' });
    scenes.forEach(s => sceneIO.observe(s));
    addEventListener('scroll', kick, { passive: true });
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      addEventListener('pointermove', e => {
        pointer.tx = e.clientX / innerWidth - .5;
        pointer.ty = e.clientY / innerHeight - .5;
        kick();
      }, { passive: true });
    }
  }

  /* ---------- Tarjetas: luz que sigue al cursor ---------- */
  $$('.cards article').forEach(card => card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Contadores ---------- */
  (function counters() {
    const band = $('.stats');
    const numbers = $$('[data-count]', band);
    if (!band || !('IntersectionObserver' in window) || reduce) return;
    let frame = 0, played = false;
    const paint = p => numbers.forEach(el => {
      el.textContent = Math.round(Number(el.dataset.count) * p).toLocaleString('en-US') + (el.hasAttribute('data-plus') ? '+' : '');
    });
    paint(0);
    const start = () => new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { cancelAnimationFrame(frame); played = false; paint(0); }
      else if (!played && entry.intersectionRatio >= .55) {
        played = true;
        const t0 = performance.now();
        const tick = now => {
          const f = Math.min(1, (now - t0) / 2100);
          paint(1 - Math.pow(1 - f, 1.5));
          if (f < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }
    }, { threshold: [0, .55] }).observe(band);
    setTimeout(start, root.classList.contains('intro-wait') ? 1850 : 150);
  })();

  /* Los formularios por servicio viven en forms.js */
})();
