/* Ocando Insurance — botón flotante de WhatsApp y aviso de cookies.
   Se usa en el sitio y en las páginas legales. Sigue el idioma de <html lang>. */
(() => {
  'use strict';
  const root = document.documentElement;
  const WA_NUMBER = '15095379608';
  const WA_TEXT = ['Hola, quiero información sobre sus seguros', 'Hello, I’d like information about your insurance'];
  const KEY = 'ocando-cookies';
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch {} }
  };
  const T = {
    es: {
      wa: 'Escríbenos por WhatsApp', title: 'Usamos cookies',
      text: 'Usamos almacenamiento local para recordar tu idioma y tu tema, y cookies opcionales para mejorar el sitio. Tú decides.',
      more: 'Más información', accept: 'Aceptar', reject: 'Solo necesarias', label: 'Aviso de cookies'
    },
    en: {
      wa: 'Chat with us on WhatsApp', title: 'We use cookies',
      text: 'We use local storage to remember your language and theme, and optional cookies to improve the site. You choose.',
      more: 'Learn more', accept: 'Accept', reject: 'Necessary only', label: 'Cookie notice'
    }
  };
  const L = () => T[root.lang === 'en' ? 'en' : 'es'];
  const el = (tag, cls, attrs) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  };

  /* ---------- Botón flotante de WhatsApp ---------- */
  const wa = el('a', 'wa-float', { target: '_blank', rel: 'noopener' });
  wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 20.8 4.7 16A8.6 8.6 0 1 1 8 19.3l-4.8 1.5Z"/><path d="M8.6 7.6c.1 3.7 3.3 6.9 7 7l1-1.8-2-1-.9.8a4.300 4.300 0 0 1-2.200-2.200l.8-.9-1-2-1.700 1.100Z"/></svg>';
  document.body.append(wa);

  /* ---------- Aviso de cookies ---------- */
  const box = el('div', 'oc-cookie', { role: 'dialog', 'aria-live': 'polite' });
  const h = el('strong'), p = el('p'), more = el('a'), row = el('div', 'oc-cookie__row');
  const ok = el('button', 'oc-cookie__ok', { type: 'button' });
  const no = el('button', 'oc-cookie__no', { type: 'button' });
  more.href = 'privacidad.html#cookies';
  row.append(no, ok);
  box.append(h, p, more, row);
  box.hidden = true;
  document.body.append(box);

  function paint() {
    const t = L();
    wa.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(WA_TEXT[root.lang === 'en' ? 1 : 0]);
    wa.setAttribute('aria-label', t.wa);
    box.setAttribute('aria-label', t.label);
    h.textContent = t.title; p.textContent = t.text; more.textContent = t.more;
    ok.textContent = t.accept; no.textContent = t.reject;
    sizeVar();
  }
  function sizeVar() {
    root.style.setProperty('--cookie-h', box.hidden ? '0px' : box.offsetHeight + 'px');
  }
  function open() {
    box.hidden = false;
    root.classList.add('cookie-open');
    paint();
    requestAnimationFrame(() => box.classList.add('is-in'));
  }
  function choose(v) {
    store.set(v);
    box.classList.remove('is-in');
    root.classList.remove('cookie-open');
    setTimeout(() => { box.hidden = true; sizeVar(); }, 300);
    document.dispatchEvent(new CustomEvent('oc-consent', { detail: { choice: v } }));
  }
  ok.addEventListener('click', () => choose('all'));
  no.addEventListener('click', () => choose('essential'));
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cookie-settings]');
    if (!a) return;
    e.preventDefault();
    open();
  });
  document.addEventListener('oc-lang', paint);
  addEventListener('resize', sizeVar);

  /* Permite a otros scripts saber qué eligió la persona (por ejemplo, para cargar analítica solo con "all"). */
  window.ocConsent = () => store.get();

  paint();
  if (!store.get()) {
    // Espera a que termine la animación de entrada de la marca antes de mostrar el aviso.
    setTimeout(open, root.classList.contains('intro') ? 3000 : 900);
  }
})();
