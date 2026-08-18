/* =========================================================
   R3 EDUCACIONAL — LP E-book Colaboradores de Cartórios
   ========================================================= */
(function () {
  'use strict';

  const WEBHOOK = 'https://automacaowebhook.pixify.company/webhook/0eba10a0-5736-497e-b48d-dbff94e51618';
  const CONSENT_KEY = 'r3_cookie_consent_v1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ---------------------------------------------------------
     1. BLUR TEXT APPEAR — quebra cada linha em palavras
  --------------------------------------------------------- */
  $$('[data-blur]').forEach((line) => {
    const words = line.textContent.trim().split(/\s+/);
    line.textContent = '';
    words.forEach((w, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.style.setProperty('--d', i * 55 + 'ms');
      span.textContent = w;
      line.appendChild(span);
      if (i < words.length - 1) line.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------------------------------------------------------
     2. REVEAL ON SCROLL (IntersectionObserver)
  --------------------------------------------------------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const d = el.dataset.delay;
        if (d) el.style.setProperty('--d', d + 'ms');
        el.classList.add('in');
        io.unobserve(el);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
  );
  $$('[data-reveal], [data-blur]').forEach((el) => io.observe(el));

  /* ---------------------------------------------------------
     3. NAV: sticky state + hide on scroll down
  --------------------------------------------------------- */
  const nav = $('#nav');
  const sticky = $('#stickyCta');
  const cta = $('#baixar');
  let lastY = window.scrollY;

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-stuck', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 420);
    lastY = y;

    if (sticky && cta) {
      const r = cta.getBoundingClientRect();
      const inForm = r.top < window.innerHeight * 0.85 && r.bottom > 0;
      sticky.classList.toggle('show', y > 560 && !inForm);
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     4. SPOTLIGHT + CARD GLOW + MAGNETIC BUTTONS  (só ponteiro fino)
  --------------------------------------------------------- */
  if (window.matchMedia('(pointer:fine)').matches && !reduced) {
    document.body.classList.add('has-pointer');
    const spot = $('.spotlight');
    let raf = null, mx = 0, my = 0;

    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        spot.style.setProperty('--mx', mx + 'px');
        spot.style.setProperty('--my', my + 'px');
        raf = null;
      });
    }, { passive: true });

    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--cx', ((e.clientX - r.left) / r.width) * 100 + '%');
        card.style.setProperty('--cy', ((e.clientY - r.top) / r.height) * 100 + '%');
      });
    });

    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.34;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     5. PARALLAX / SCROLL TRANSFORM da capa
  --------------------------------------------------------- */
  const art = $('[data-parallax]');
  if (art && !reduced) {
    let ticking = false;
    const run = () => {
      const r = art.getBoundingClientRect();
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1..1
      art.style.transform = `translate3d(0, ${(-p * 42).toFixed(2)}px, 0)`;
      const cover = $('.cover', art);
      if (cover && !cover.matches(':hover')) {
        cover.style.setProperty('--tilt', (p * 5).toFixed(2) + 'deg');
      }
      ticking = false;
    };
    addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(run); }
    }, { passive: true });
    run();
  }

  /* ---------------------------------------------------------
     6. CONTADORES
  --------------------------------------------------------- */
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const pre = el.dataset.prefix || '';
      const suf = el.dataset.suffix || '';
      const dur = 1400;
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const ease = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + Math.round(end * ease) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  /* ---------------------------------------------------------
     7. RAIL: arrastar com o mouse
  --------------------------------------------------------- */
  const rail = $('[data-rail]');
  if (rail) {
    let down = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', (e) => {
      down = true; sx = e.clientX; sl = rail.scrollLeft; rail.setPointerCapture(e.pointerId);
      rail.style.cursor = 'grabbing';
    });
    rail.addEventListener('pointermove', (e) => {
      if (!down) return;
      rail.scrollLeft = sl - (e.clientX - sx);
    });
    const up = () => { down = false; rail.style.cursor = ''; };
    rail.addEventListener('pointerup', up);
    rail.addEventListener('pointercancel', up);
  }

  /* ---------------------------------------------------------
     8. COOKIES (LGPD)
  --------------------------------------------------------- */
  const bar = $('#cookieBar');
  function openCookies() {
    bar.hidden = false;
    document.body.classList.add('cookie-open');
  }
  function setConsent(v) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ value: v, at: new Date().toISOString() }));
    } catch (_) {}
    document.cookie =
      'r3_consent=' + v + '; path=/; max-age=' + 60 * 60 * 24 * 180 + '; SameSite=Lax';
    bar.hidden = true;
    document.body.classList.remove('cookie-open');
  }
  let stored = null;
  try { stored = localStorage.getItem(CONSENT_KEY); } catch (_) {}
  if (!stored) setTimeout(openCookies, 1200);

  $$('[data-cookie]').forEach((b) =>
    b.addEventListener('click', () => setConsent(b.dataset.cookie))
  );
  $$('[data-open-cookies]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); openCookies(); })
  );

  /* ---------------------------------------------------------
     9. MODAIS
  --------------------------------------------------------- */
  let lastFocus = null;
  function openModal(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    const f = el.querySelector('a, button');
    if (f) setTimeout(() => f.focus(), 60);
  }
  function closeModal(el) {
    el.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('.modal').forEach((m) => {
    $$('[data-close]', m).forEach((b) => b.addEventListener('click', () => closeModal(m)));
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.modal').forEach((m) => { if (!m.hidden) closeModal(m); });
  });
  $$('[data-open-privacy]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); openModal($('#privacyModal')); })
  );

  /* ---------------------------------------------------------
     10. FORMULÁRIO + WEBHOOK
  --------------------------------------------------------- */
  const form = $('#leadForm');
  const btn = $('#submitBtn');
  const fail = $('#formFail');
  const phone = $('#telefone');

  // máscara de telefone BR
  phone.addEventListener('input', () => {
    let v = phone.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5}).*/, '($1) $2');
    else if (v.length > 0) v = v.replace(/^(\d{0,2}).*/, '($1');
    phone.value = v;
  });

  function setErr(name, msg) {
    const box = $('[data-err="' + name + '"]');
    if (box) box.textContent = msg || '';
    const input = $('#' + name);
    if (input) {
      const holder = input.closest('.field') || input.closest('.consent');
      if (holder) holder.classList.toggle('is-bad', !!msg);
    }
  }

  function validate() {
    let ok = true;
    const nome = $('#nome').value.trim();
    const tel = phone.value.replace(/\D/g, '');
    const mail = $('#email').value.trim();
    const consent = $('#consent').checked;

    if (nome.length < 3 || !nome.includes(' ')) { setErr('nome', 'Digite seu nome e sobrenome.'); ok = false; }
    else setErr('nome', '');

    if (tel.length < 10) { setErr('telefone', 'Informe um telefone com DDD.'); ok = false; }
    else setErr('telefone', '');

    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) { setErr('email', 'Informe um e-mail válido.'); ok = false; }
    else setErr('email', '');

    if (!consent) { setErr('consent', 'É necessário autorizar o uso dos dados.'); ok = false; }
    else setErr('consent', '');

    return ok;
  }

  function utms() {
    const p = new URLSearchParams(location.search);
    const o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach((k) => {
      if (p.get(k)) o[k] = p.get(k);
    });
    return o;
  }

  function toForm(payload) {
    const fd = new URLSearchParams();
    Object.keys(payload).forEach((k) => {
      const v = payload[k];
      if (v === null || v === undefined) return;
      fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    });
    return fd.toString();
  }

  async function send(payload) {
    // 1) JSON com CORS — funciona quando o webhook do n8n libera a origem.
    //    Se o preflight falhar, o POST nem chega a ser enviado (sem risco de duplicar).
    try {
      const r = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (r.ok) return true;
      if (r.status >= 400) return false; // chegou no servidor e foi recusado
    } catch (_) { /* CORS/preflight bloqueado — cai para o plano B */ }

    // 2) Requisição "simples" (sem preflight): o n8n recebe os campos já separados.
    try {
      await fetch(WEBHOOK, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: toForm(payload),
      });
      return true;
    } catch (_) {}

    // 3) Último recurso.
    try {
      if (navigator.sendBeacon) {
        return navigator.sendBeacon(
          WEBHOOK,
          new Blob([toForm(payload)], { type: 'application/x-www-form-urlencoded' })
        );
      }
    } catch (_) {}

    return false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    fail.hidden = true;
    if ($('#empresa').value) return; // honeypot
    if (!validate()) {
      const bad = $('.is-bad input');
      if (bad) bad.focus();
      return;
    }

    btn.classList.add('is-loading');

    let consentCookie = 'nao_definido';
    try {
      const c = localStorage.getItem(CONSENT_KEY);
      if (c) consentCookie = JSON.parse(c).value;
    } catch (_) {}

    const nome = $('#nome').value.trim();
    const payload = {
      nome: nome,
      telefone: phone.value.trim(),
      telefone_e164: '+55' + phone.value.replace(/\D/g, ''),
      email: $('#email').value.trim().toLowerCase(),
      consentimento_lgpd: true,
      consentimento_cookies: consentCookie,
      produto: 'E-book Colaboradores de Cartorios',
      origem: 'lp.r3educacao.com.br',
      pagina: location.href,
      referrer: document.referrer || null,
      enviado_em: new Date().toISOString(),
      user_agent: navigator.userAgent,
      ...utms(),
    };

    const ok = await send(payload);
    btn.classList.remove('is-loading');

    if (!ok) {
      fail.hidden = false;
      fail.textContent =
        'Não conseguimos registrar seus dados agora. Tente novamente em instantes — se persistir, fale com a gente.';
      return;
    }

    $('#successName').textContent = nome.split(' ')[0];
    form.reset();
    openModal($('#successModal'));
  });

  /* ---------------------------------------------------------
     11. MISC
  --------------------------------------------------------- */
  $('#year').textContent = new Date().getFullYear();
})();
