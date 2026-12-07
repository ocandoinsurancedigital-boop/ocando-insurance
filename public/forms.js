/* Ocando Insurance — formularios por servicio.
   Cada servicio abre su propio formulario (campos comunes + preguntas propias).
   Al enviar: registra la solicitud en Supabase y abre WhatsApp con el mensaje ya escrito
   en el idioma elegido en el sitio. Requiere backend.js (ocCall). */
(() => {
  'use strict';
  const root = document.documentElement;
  const WA = 'https://wa.me/15095379608?text=';
  const dlg = document.getElementById('oc-dialog');
  if (!dlg) return;
  const en = () => root.lang === 'en';
  const L = (es, eng) => (en() ? eng : es);

  const YN = [['y', 'Sí', 'Yes'], ['n', 'No', 'No']];
  const WORK = [['w2', 'W-2', 'W-2'], ['1099', '1099', '1099'], ['own', 'Negocio propio', 'Own business']];
  const INCOME = [['<20', 'Menos de $20,000', 'Under $20,000'], ['20-40', '$20,000 – $40,000', '$20,000 – $40,000'], ['40-60', '$40,000 – $60,000', '$40,000 – $60,000'], ['60-90', '$60,000 – $90,000', '$60,000 – $90,000'], ['90+', 'Más de $90,000', 'Over $90,000']];
  const BUDGET = [['<75', 'Menos de $75', 'Under $75'], ['75-150', '$75 – $150', '$75 – $150'], ['150-300', '$150 – $300', '$150 – $300'], ['300+', 'Más de $300', 'Over $300']];
  const SAVE = [['<200', 'Menos de $200', 'Under $200'], ['200-500', '$200 – $500', '$200 – $500'], ['500-1000', '$500 – $1,000', '$500 – $1,000'], ['1000+', 'Más de $1,000', 'Over $1,000']];
  const COVER = [['100k', '$100,000', '$100,000'], ['250k', '$250,000', '$250,000'], ['500k', '$500,000', '$500,000'], ['1m+', '$1,000,000 o más', '$1,000,000 or more']];
  const TIME = [['', 'Cualquier hora', 'Any time'], ['am', 'Mañana', 'Morning'], ['pm', 'Tarde', 'Afternoon'], ['eve', 'Noche', 'Evening']];
  const f = (name, es, eng, type = 'text', extra = {}) => ({ name, es, en: eng, type, ...extra });
  const sel = (name, es, eng, opts, extra = {}) => f(name, es, eng, 'select', { opts, ...extra });

  const STATES = [['AL','Alabama','Alabama'],['AK','Alaska','Alaska'],['AZ','Arizona','Arizona'],['AR','Arkansas','Arkansas'],['CA','California','California'],['CO','Colorado','Colorado'],['CT','Connecticut','Connecticut'],['DE','Delaware','Delaware'],['DC','Distrito de Columbia','District of Columbia'],['FL','Florida','Florida'],['GA','Georgia','Georgia'],['HI','Hawái','Hawaii'],['ID','Idaho','Idaho'],['IL','Illinois','Illinois'],['IN','Indiana','Indiana'],['IA','Iowa','Iowa'],['KS','Kansas','Kansas'],['KY','Kentucky','Kentucky'],['LA','Luisiana','Louisiana'],['ME','Maine','Maine'],['MD','Maryland','Maryland'],['MA','Massachusetts','Massachusetts'],['MI','Míchigan','Michigan'],['MN','Minnesota','Minnesota'],['MS','Misisipi','Mississippi'],['MO','Misuri','Missouri'],['MT','Montana','Montana'],['NE','Nebraska','Nebraska'],['NV','Nevada','Nevada'],['NH','Nuevo Hampshire','New Hampshire'],['NJ','Nueva Jersey','New Jersey'],['NM','Nuevo México','New Mexico'],['NY','Nueva York','New York'],['NC','Carolina del Norte','North Carolina'],['ND','Dakota del Norte','North Dakota'],['OH','Ohio','Ohio'],['OK','Oklahoma','Oklahoma'],['OR','Oregón','Oregon'],['PA','Pensilvania','Pennsylvania'],['RI','Rhode Island','Rhode Island'],['SC','Carolina del Sur','South Carolina'],['SD','Dakota del Sur','South Dakota'],['TN','Tennessee','Tennessee'],['TX','Texas','Texas'],['UT','Utah','Utah'],['VT','Vermont','Vermont'],['VA','Virginia','Virginia'],['WA','Washington','Washington'],['WV','Virginia Occidental','West Virginia'],['WI','Wisconsin','Wisconsin'],['WY','Wyoming','Wyoming']];
  const stateField = () => sel('state', 'Estado', 'State', STATES, { req: 1, ac: 'address-level1', sort: 1 });

  const COMMON_TOP = [
    f('name', 'Nombre completo', 'Full name', 'text', { req: 1, ac: 'name' }),
    f('phone', 'Teléfono / WhatsApp', 'Phone / WhatsApp', 'tel', { req: 1, ac: 'tel' }),
    stateField(),
    f('zip', 'Código postal (ZIP)', 'ZIP code', 'text', { req: 1, ac: 'postal-code', max: 10, zip: 1 }),
    sel('lang', 'Idioma preferido', 'Preferred language', [['es', 'Español', 'Spanish'], ['en', 'English', 'English']], { req: 1 }),
    sel('time', 'Mejor horario para contactarte', 'Best time to reach you', TIME)
  ];

  /* ---- Preguntas propias de cada servicio ---- */
  const SERVICES = {
    aca: { kind: 'quote', es: 'Salud (ACA / Obamacare)', en: 'Health (ACA / Obamacare)', fields: [
      f('people', 'Personas en tu hogar', 'People in your household', 'number', { req: 1, min: 1, max: 12, agesGroup: 1 }),
      sel('income', 'Ingreso anual del hogar', 'Yearly household income', INCOME, { req: 1 }),
      sel('work', 'Cómo trabajas', 'How you work', WORK, { req: 1 }),
      sel('insured', '¿Tienes seguro ahora?', 'Do you have insurance now?', YN, { req: 1 })] },
    privada: { kind: 'quote', es: 'Seguros de salud privados', en: 'Private health insurance', fields: [
      f('people', 'Personas a cubrir', 'People to cover', 'number', { req: 1, min: 1, max: 12, agesGroup: 1 }),
      sel('work', 'Cómo trabajas', 'How you work', WORK, { req: 1 }),
      f('employees', 'Número de empleados de tu negocio', 'Number of employees', 'number', { min: 0, max: 5000, show: v => v.work === 'own' }),
      sel('insured', '¿Tienes seguro ahora?', 'Do you have insurance now?', YN, { req: 1 }),
      sel('keep', '¿Hay médicos que quieras conservar?', 'Doctors you want to keep?', YN, { req: 1 }),
      sel('budget', 'Cuánto podrías invertir al mes', 'Monthly budget', BUDGET)] },
    medicare: { kind: 'quote', es: 'Medicare', en: 'Medicare', fields: [
      f('turn65', 'Mes y año en que cumples o cumpliste 65', 'Month and year you turn or turned 65', 'month', { req: 1 }),
      sel('partab', '¿Ya tienes Parte A y B?', 'Do you have Part A and B?', YN, { req: 1 }),
      sel('medicaid', '¿Tienes Medicaid?', 'Do you have Medicaid?', [['y', 'Sí', 'Yes'], ['n', 'No', 'No'], ['?', 'No sé', 'Not sure']], { req: 1 }),
      sel('who', '¿Quién llena el formulario?', 'Who is filling this out?', [['me', 'Yo', 'Me'], ['fam', 'Un familiar', 'A family member']], { req: 1 })],
      notice: ['No ofrecemos todos los planes disponibles en su área. Solo representamos a las organizaciones con las que tenemos contrato, por lo que puede haber otros planes y productos disponibles para usted. Comuníquese con Medicare.gov, 1‑800‑MEDICARE o con su Programa Estatal de Asistencia sobre Seguros de Salud (SHIP) para obtener información sobre todas sus opciones.',
        'We do not offer every plan available in your area. We only represent the organizations we are contracted with, so other plans and products may be available to you. Please contact Medicare.gov, 1‑800‑MEDICARE, or your local State Health Insurance Program (SHIP) to get information on all of your options.'] },
    dental: { kind: 'quote', es: 'Dental y visión', en: 'Dental and vision', fields: [
      f('people', 'Personas a cubrir', 'People to cover', 'number', { req: 1, min: 1, max: 12, agesGroup: 1 }),
      sel('interest', 'Qué te interesa', 'Interested in', [['d', 'Dental', 'Dental'], ['v', 'Visión', 'Vision'], ['b', 'Ambos', 'Both']], { req: 1 })] },
    comp: { kind: 'quote', es: 'Protección complementaria', en: 'Supplemental protection', fields: [
      f('people', 'Personas a cubrir', 'People to cover', 'number', { req: 1, min: 1, max: 12, agesGroup: 1 }),
      sel('interest', 'Qué te interesa', 'Interested in', [['acc', 'Accidente', 'Accident'], ['hos', 'Hospitalización', 'Hospital stay'], ['can', 'Cáncer', 'Cancer'], ['var', 'Varios', 'Several']], { req: 1 }),
      sel('insured', '¿Tienes plan de salud ahora?', 'Do you have a health plan now?', YN, { req: 1 }),
      sel('budget', 'Cuánto podrías invertir al mes', 'Monthly budget', BUDGET)] },
    vida: { kind: 'quote', es: 'Seguro de vida', en: 'Life insurance', fields: [
      f('age', 'Edad', 'Age', 'number', { req: 1, min: 18, max: 100 }),
      sel('smoke', '¿Fumas?', 'Do you smoke?', YN, { req: 1 }),
      sel('purpose', 'Para qué lo quieres', 'Purpose', [['fam', 'Proteger a mi familia', 'Protect my family'], ['fin', 'Gastos finales', 'Final expenses'], ['her', 'Dejar herencia', 'Leave an inheritance']], { req: 1 }),
      sel('amount', 'Monto de cobertura que buscas', 'Coverage amount', COVER)] },
    mortgage: { kind: 'quote', es: 'Mortgage Protection', en: 'Mortgage Protection', fields: [
      f('age', 'Edad', 'Age', 'number', { req: 1, min: 18, max: 100 }),
      sel('smoke', '¿Fumas?', 'Do you smoke?', YN, { req: 1 }),
      f('balance', 'Saldo aproximado de tu hipoteca', 'Approximate mortgage balance', 'text', { req: 1 }),
      f('years', 'Años que faltan para pagarla', 'Years left to pay', 'number', { req: 1, min: 1, max: 50 }),
      sel('names', '¿La casa está a nombre de una o dos personas?', 'Is the home in one or two names?', [['1', 'Una persona', 'One person'], ['2', 'Dos personas', 'Two people']], { req: 1 })] },
    retiro: { kind: 'quote', es: 'Anualidades y retiro (IRA)', en: 'Annuities and retirement (IRA)', fields: [
      f('age', 'Edad', 'Age', 'number', { req: 1, min: 18, max: 100 }),
      sel('looking', 'Qué buscas', 'Looking for', [['ret', 'Ahorrar para el retiro', 'Retirement savings'], ['ann', 'Anualidad', 'Annuity'], ['ib', 'Banca Infinita', 'Infinite Banking'], ['?', 'No sé', 'Not sure']], { req: 1 }),
      sel('has401k', '¿Tienes 401(k) o IRA?', 'Do you have a 401(k) or IRA?', YN, { req: 1 }),
      sel('monthly', 'Cuánto podrías apartar al mes', 'Monthly amount you could set aside', SAVE)] },
    banca: { alias: 'retiro', es: 'Banca Infinita', en: 'Infinite Banking', preset: { looking: 'ib' } },
    intl: { kind: 'quote', es: 'Salud internacional', en: 'International health', fields: [
      f('country', 'País donde vive la persona a asegurar', 'Country where the insured person lives', 'text', { req: 1 }),
      f('age', 'Edad', 'Age', 'number', { req: 1, min: 0, max: 100 }),
      sel('looking', 'Qué buscas', 'Looking for', [['h', 'Salud', 'Health'], ['l', 'Vida', 'Life'], ['b', 'Ambos', 'Both']], { req: 1 })] },
    viaje: { kind: 'quote', es: 'Asistencia de viaje', en: 'Travel assistance', fields: [
      f('country', 'País de destino', 'Destination country', 'text', { req: 1 }),
      f('depart', 'Fecha de salida', 'Departure date', 'date', { req: 1 }),
      f('return', 'Fecha de regreso', 'Return date', 'date', { req: 1 }),
      f('travelers', 'Número de viajeros y edades', 'Number of travelers and ages', 'text', { req: 1 })] },
    support: { kind: 'support', es: 'Ayuda con mi seguro', en: 'Help with my insurance', fields: [
      f('insurer', 'Aseguradora', 'Insurance company', 'text', { req: 1 }),
      sel('help', '¿En qué te ayudamos?', 'How can we help?', [['appt', 'Ayuda con una cita', 'Help with an appointment'], ['doc', 'Encontrar un médico en mi red', 'Find an in-network doctor'], ['bill', 'Revisar una factura', 'Review a bill'], ['cov', 'Verificar mi cobertura', 'Check my coverage status'], ['ben', 'Entender mis beneficios', 'Understand my benefits'], ['other', 'Otro', 'Other']], { req: 1 }),
      sel('apptType', 'Tipo de cita', 'Appointment type', [['v', 'Consulta', 'Visit'], ['lab', 'Laboratorio', 'Lab'], ['img', 'Imágenes', 'Imaging'], ['proc', 'Procedimiento', 'Procedure']], { req: 1, show: v => v.help === 'appt' }),
      sel('order', '¿Tienes orden médica?', 'Do you have a doctor’s order?', YN, { req: 1, show: v => v.help === 'appt' }),
      f('days', 'Días y horas que puedes ir', 'Days and times you can go', 'text', { show: v => v.help === 'appt' })] },
    join: { kind: 'recruit', es: 'Únete al equipo', en: 'Join our team', own: true, fields: [
      f('name', 'Nombre', 'Name', 'text', { req: 1, ac: 'name' }),
      f('phone', 'Teléfono', 'Phone', 'tel', { req: 1, ac: 'tel' }),
      f('email', 'Correo', 'Email', 'email', { req: 1, ac: 'email' }),
      stateField(),
      sel('status', 'Situación', 'Status', [['lic', 'Tengo licencia', 'Licensed'], ['study', 'Estoy estudiando', 'Studying'], ['none', 'Sin licencia', 'Not licensed'], ['agency', 'Tengo una agencia', 'I own an agency']], { req: 1, pathOpts: { licensed: ['lic'], academy: ['none', 'study'], agency: ['agency'] } }),
      sel('ltype', 'Tipo de licencia', 'License type', [['h', 'Salud', 'Health'], ['l', 'Vida', 'Life'], ['b', 'Ambas', 'Both']], { req: 1, show: v => v.status === 'lic' }),
      f('years', 'Años de experiencia', 'Years of experience', 'number', { min: 0, max: 60, show: v => v.status === 'lic' }),
      f('agencyName', 'Nombre de la agencia', 'Agency name', 'text', { req: 1, show: v => v.status === 'agency' }),
      f('agencyStates', 'Estados donde trabajas', 'States where you work', 'text', { req: 1, show: v => v.status === 'agency' }),
      sel('commit', '¿Cuánto tiempo puedes dedicar?', 'How much time can you commit?', [['full', 'Tiempo completo', 'Full time'], ['part', 'Medio tiempo', 'Part time']], { req: 1 }),
      f('note', 'Comentario (opcional)', 'Comments (optional)', 'textarea', { max: 400 })] }
  };
  const JOIN_PRESET = { licensed: 'lic', academy: 'none', agency: 'agency' };

  const MSG = {
    fill: ['Completa este campo.', 'Please fill out this field.'],
    email: ['Escribe un correo válido.', 'Enter a valid email address.'],
    pick: ['Selecciona una opción.', 'Please select an option.'],
    check: ['Debes aceptar para continuar.', 'You must agree to continue.'],
    number: ['Escribe un número válido.', 'Enter a valid number.'],
    zip: ['Escribe un código postal de 5 dígitos.', 'Enter a 5-digit ZIP code.'],
    fail: ['No se pudo registrar la solicitud. Intenta de nuevo o llama al +1 (509) 537-9608.', 'Could not register your request. Please retry or call +1 (509) 537-9608.']
  };
  const m = k => MSG[k][en() ? 1 : 0];
  // Mensaje de validación en el idioma del sitio (no el del navegador)
  const invalidMsg = input => {
    const v = input.validity;
    if (v.valueMissing) return input.tagName === 'SELECT' ? m('pick') : m('fill');
    if (v.typeMismatch) return m('email');
    if (v.patternMismatch) return m('zip');
    if (v.badInput || v.stepMismatch) return m('number');
    if (v.rangeUnderflow) return L('El valor mínimo es ' + input.min + '.', 'The minimum value is ' + input.min + '.');
    if (v.rangeOverflow) return L('El valor máximo es ' + input.max + '.', 'The maximum value is ' + input.max + '.');
    return '';
  };

  let current = null, values = {}, requestId = null, lastSig = '';
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

  function collect() {
    const form = dlg.querySelector('form');
    if (!form) return;
    form.querySelectorAll('[name]').forEach(el => { values[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
  }

  function render() {
    const svc = current.def;
    dlg.replaceChildren();
    const form = node('form');
    form.noValidate = false;
    const close = node('button', 'dlg-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', L('Cerrar', 'Close'));
    close.onclick = () => dlg.close();
    const title = node('h2', '', L(svc.es, svc.en));
    title.id = 'oc-dialog-title';
    const sub = node('p', 'dlg-sub', svc.kind === 'recruit'
      ? L('Cuéntanos un poco sobre ti y continúa por WhatsApp.', 'Tell us a little about you and continue on WhatsApp.')
      : L('Los detalles se piden aquí, no en la página. Un asesor te contactará.', 'Share the details here. An advisor will contact you.'));
    form.append(close, title, sub);

    const list = svc.own ? svc.fields : [...COMMON_TOP.slice(0, 4), ...svc.fields, ...COMMON_TOP.slice(4)];
    const wrap = node('div', 'dlg-grid');
    list.forEach(fd => {
      const label = node('label', fd.type === 'textarea' || fd.wide ? 'wide' : '');
      label.dataset.field = fd.name;
      label.append(node('span', '', L(fd.es, fd.en) + (fd.req ? '' : '')));
      let input;
      if (fd.type === 'select') {
        input = node('select');
        if (!fd.opts.some(o => o[0] === '')) input.add(new Option(L('Selecciona', 'Select an option'), ''));
        const only = fd.pathOpts && current.path && fd.pathOpts[current.path];
        const baseOpts = only ? fd.opts.filter(o => only.includes(o[0])) : fd.opts;
        if (only && only.length === 1) label.style.display = 'none';
        const opts = fd.sort ? [...baseOpts].sort((a, b) => L(a[1], a[2]).localeCompare(L(b[1], b[2]), en() ? 'en' : 'es')) : baseOpts;
        opts.forEach(o => input.add(new Option(L(o[1], o[2]), o[0])));
        if (fd.ac) input.autocomplete = fd.ac;
      } else if (fd.type === 'textarea') {
        input = node('textarea'); input.rows = 2; input.maxLength = fd.max || 400;
      } else {
        input = node('input'); input.type = fd.type;
        input.maxLength = fd.max && fd.type === 'text' ? fd.max : 100;
        if (fd.type === 'number') { input.min = fd.min ?? 0; input.max = fd.max ?? 999; input.inputMode = 'numeric'; delete input.maxLength; }
        if (fd.ac) input.autocomplete = fd.ac;
        if (fd.zip) { input.pattern = '\\d{5}(-\\d{4})?'; input.inputMode = 'numeric'; }
      }
      input.name = fd.name;
      if (fd.req) input.required = true;
      if (values[fd.name] !== undefined) input.value = values[fd.name];
      input.addEventListener('invalid', () => input.setCustomValidity(invalidMsg(input)));
      input.addEventListener('input', () => { input.setCustomValidity(''); values[fd.name] = input.value; if (list.some(x => x.show)) toggle(); if (fd.agesGroup) buildAges(); });
      label.append(input);
      wrap.append(label);
      let buildAges = () => {};
      if (fd.agesGroup) {
        const box = node('div', 'wide ages-box');
        wrap.append(box);
        buildAges = () => {
          const n = Math.max(0, Math.min(fd.max || 12, parseInt(values[fd.name], 10) || 0));
          box.replaceChildren();
          for (let i = 1; i <= n; i++) {
            const lab = node('label');
            lab.append(node('span', '', L('Edad de la persona ', 'Age of person ') + i));
            const a = node('input'); a.type = 'number'; a.name = 'age_' + i; a.min = 0; a.max = 120; a.inputMode = 'numeric'; a.required = true;
            if (values['age_' + i] !== undefined) a.value = values['age_' + i];
            a.addEventListener('invalid', () => a.setCustomValidity(invalidMsg(a)));
            a.addEventListener('input', () => { a.setCustomValidity(''); values['age_' + i] = a.value; });
            lab.append(a); box.append(lab);
          }
        };
        buildAges();
      }
    });
    form.append(wrap);

    if (svc.notice) form.append(node('p', 'dlg-legal', L(svc.notice[0], svc.notice[1])));
    const check = node('label', 'wide check');
    const cb = node('input'); cb.type = 'checkbox'; cb.name = 'consent'; cb.required = true; cb.checked = !!values.consent;
    cb.addEventListener('invalid', () => cb.setCustomValidity(m('check')));
    cb.addEventListener('change', () => { cb.setCustomValidity(''); values.consent = cb.checked; });
    check.append(cb, node('span', '', svc.kind === 'recruit'
      ? L('Acepto que Ocando Insurance me contacte por teléfono o WhatsApp.', 'I agree that Ocando Insurance may contact me by phone or WhatsApp.')
      : L('Acepto que Ocando Insurance me contacte por teléfono o WhatsApp.', 'I agree that Ocando Insurance may contact me by phone or WhatsApp.')));
    form.append(check);
    if (!svc.own) form.append(node('small', '', L('No escribas diagnósticos, números de póliza ni número de Seguro Social. Tu asesor te los pedirá de forma segura si hacen falta.', 'Don’t write diagnoses, policy numbers or Social Security numbers. Your advisor will ask for them securely if needed.')));
    const btn = node('button', 'btn');
    btn.type = 'submit';
    btn.innerHTML = '<span class="btn__label"></span><span class="btn__chip" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span>';
    btn.querySelector('.btn__label').textContent = L('Continuar en WhatsApp', 'Continue on WhatsApp');
    form.append(btn);
    form.addEventListener('submit', e => { e.preventDefault(); submit(form, list, btn); });
    dlg.append(form);
    function toggle() {
      collect();
      list.forEach(fd => {
        if (!fd.show) return;
        const lab = form.querySelector('[data-field="' + fd.name + '"]');
        const on = fd.show(values);
        lab.hidden = !on;
        lab.querySelectorAll('input,select,textarea').forEach(el => { el.disabled = !on; if (fd.req) el.required = on; });
      });
    }
    toggle();
  }

  function open(key, preset, pathKey) {
    const base = SERVICES[key];
    if (!base) return;
    const def = base.alias ? { ...SERVICES[base.alias], es: base.es, en: base.en } : base;
    current = { key, def, path: key === 'join' ? pathKey : null };
    values = { lang: root.lang, ...(base.preset || {}), ...(preset || {}) };
    requestId = null; lastSig = '';
    render();
    if (!dlg.open) dlg.showModal();
    const first = dlg.querySelector('input,select');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
  }

  async function submit(form, list, btn) {
    collect();
    const svc = current.def;
    const show = fd => !fd.show || fd.show(values);
    const text = (fd, lang) => {
      const v = (values[fd.name] ?? '').toString().trim();
      if (!v) return '';
      if (fd.type === 'select') { const o = fd.opts.find(x => x[0] === v); return o ? o[lang === 'en' ? 2 : 1] : v; }
      return v;
    };
    const rows = list.filter(show).filter(fd => !['name', 'phone', 'state', 'zip', 'email', 'lang', 'time', 'note'].includes(fd.name));
    const get = k => (values[k] ?? '').toString().trim();
    const english = en();
    const agesOf = fd => Array.from({ length: Math.min(fd.max || 12, parseInt(values[fd.name], 10) || 0) }, (_, i) => get('age_' + (i + 1))).filter(Boolean).join(', ');
    const consumed = ['people'];
    const optFd = rows.find(fd => fd.name === 'interest' || fd.name === 'looking');
    if (optFd) consumed.push(optFd.name);
    const waLines = rows.filter(fd => !consumed.includes(fd.name)).map(fd => (english ? fd.en : fd.es) + (/[?]$/.test(english ? fd.en : fd.es) ? ' ' : ': ') + text(fd, english ? 'en' : 'es')).filter(l => !/(: | )$/.test(l) && l.trim().length);
    const panelLines = rows.flatMap(fd => [fd.es + ': ' + text(fd, 'es'), ...(fd.agesGroup ? ['Edades: ' + agesOf(fd)] : [])]).filter(l => !/: $/.test(l));
    const extra = [];
    if (svc.own !== true) {
      extra.push('Idioma preferido: ' + (get('lang') === 'en' ? 'English' : 'Español'));
      const tm = TIME.find(x => x[0] === get('time'));
      if (tm && tm[0]) extra.push('Mejor horario: ' + tm[1]);
    }
    if (get('note')) panelLines.push('Comentario: ' + get('note'));
    const stateFd = list.find(x => x.name === 'state');
    const stateName = lang => (stateFd ? text(stateFd, lang) : get('state'));
    const place = [stateName(english ? 'en' : 'es'), get('zip')].filter(Boolean).join(', ');
    const svcName = english ? svc.en : svc.es;
    const TIMEWORD = { am: ['por la mañana', 'morning'], pm: ['por la tarde', 'afternoon'], eve: ['por la noche', 'evening'] };
    const tw = TIMEWORD[get('time')];
    const timeS = tw ? (english ? 'Best time to reach me: ' + tw[1] + '.' : 'Prefiero que me contacten ' + tw[0] + '.') : '';
    let msg;
    if (svc.kind === 'recruit') {
      msg = english
        ? `Hi, I’m ${get('name')} from ${stateName('en')}. I’m interested in joining the Ocando Insurance team.`
        : `Hola, soy ${get('name')} de ${stateName('es')}. Me interesa unirme al equipo de Ocando Insurance.`;
    } else if (svc.kind === 'support') {
      msg = [english
        ? `Hi, I’m ${get('name')} from ${place}. I’m an Ocando Insurance client and I need help with my insurance.`
        : `Hola, soy ${get('name')} de ${place}. Soy cliente de Ocando Insurance y necesito ayuda con mi seguro.`, timeS].filter(Boolean).join(' ');
    } else {
      const optTxt = optFd ? text(optFd, english ? 'en' : 'es') : '';
      const pf = rows.find(fd => fd.name === 'people');
      const n = pf ? parseInt(values.people, 10) || 0 : 0;
      const ages = pf ? agesOf(pf) : '';
      const peopleS = !n ? '' : english
        ? `We are ${n} ${n === 1 ? 'person' : 'people'}${ages ? ' (ages: ' + ages + ')' : ''}.`
        : `Somos ${n} ${n === 1 ? 'persona' : 'personas'}${ages ? ' (edades: ' + ages + ')' : ''}.`;
      const head = english
        ? `Hi, I’m ${get('name')} from ${place}. I’m interested in ${svcName}${optTxt ? ': ' + optTxt : ''}.`
        : `Hola, soy ${get('name')} de ${place}. Me interesa ${svcName}${optTxt ? ': ' + optTxt : ''}.`;
      msg = [head, peopleS, timeS].filter(Boolean).join(' ');
    }
    const tail = [];
    if (svc.kind !== 'recruit') tail.push((english ? 'Preferred language: ' : 'Idioma preferido: ') + (get('lang') === 'en' ? 'English' : 'Español'));
    if (get('note')) tail.push((english ? 'Comments: ' : 'Comentario: ') + get('note'));
    tail.push((english ? 'Phone: ' : 'Teléfono: ') + get('phone'));
    const wa = [msg, ...waLines, ...tail].join('\n');

    const payload = {
      category: svc.kind, person: get('name'), telephone: get('phone'), region_name: stateName('es'),
      city_name: get('zip'), email_address: get('email'),
      interest: svc.kind === 'recruit' ? 'Únete al equipo · ' + (text(list.find(x => x.name === 'status'), 'es') || '') : SERVICES[current.key].es,
      comment_text: [...extra, ...panelLines].join(' | ').slice(0, 1500), consent: true
    };
    const sig = JSON.stringify(payload);
    if (sig !== lastSig || !requestId) { lastSig = sig; requestId = crypto.randomUUID(); }
    btn.disabled = true;
    // Se intenta registrar la solicitud, pero un fallo del registro nunca debe impedir que el cliente
    // continúe por WhatsApp (el mensaje ya lleva todos los datos).
    const save = body => ocCall('/rest/v1/rpc/oc_submit', 'POST', { request_id: requestId, ...body });
    try {
      await save(payload);
    } catch (err) {
      let last = err;
      // Si la base de datos aún no tiene el límite ampliado (update-2026-12.sql), se reintenta con un comentario corto.
      if (/inv[aá]lid/i.test((err && err.message) || '') && payload.comment_text.length > 400) {
        try { await save({ ...payload, comment_text: payload.comment_text.slice(0, 400) }); last = null; } catch (err2) { last = err2; }
      }
      if (last) console.error('oc_submit', last);
    }
    btn.disabled = false;
    dlg.close();
    location.href = WA + encodeURIComponent(wa);
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open]');
    if (t) {
      const v = t.dataset.open;
      if (t.tagName === 'A' && t.getAttribute('href') === '#servicios') e.preventDefault();
      if (v.startsWith('join:')) open('join', { status: JOIN_PRESET[v.slice(5)] }, v.slice(5));
      else open(v);
      return;
    }
    if (e.target === dlg) dlg.close(); // clic en el fondo
  });
  document.addEventListener('oc-lang', () => { if (dlg.open && current) { collect(); render(); } });
  dlg.addEventListener('close', () => { dlg.replaceChildren(); current = null; });
})();
