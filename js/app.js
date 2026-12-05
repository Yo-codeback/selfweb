// 深色極簡長頁：章節標示、卡片詳情
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (key, fallback) => {
    const v = window.i18n ? window.i18n.t(key) : key;
    return v && v !== key ? v : fallback;
  };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stations = $$('[data-station]');
  const links = $$('#nav a');
  let current = -1;

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    document.documentElement.style.setProperty('--p', p.toFixed(4));
    const line = Math.max(80, innerHeight * 0.4);
    let idx = 0;
    stations.forEach((st, i) => {
      if (st.getBoundingClientRect().top <= line) idx = i;
    });
    if (idx === current) return;
    current = idx;
    links.forEach((a, i) => {
      const on = i === idx;
      a.classList.toggle('current', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  const drawer = $('#drawer');
  const drawerContent = $('#drawerContent');
  let lastCard = null;
  let closeTimer = 0;

  function openDrawer(card) {
    lastCard = card;
    clearTimeout(closeTimer);
    const d = card.dataset;
    const kind = card.classList.contains('cert-card') ? t('nav.certs', 'Certificates')
      : card.classList.contains('award-card') ? t('nav.awards', 'Awards')
      : t('nav.projects', 'Projects');
    $('#drawerKind').textContent = kind;
    const logo = d.logo ? `<img class="drawer-logo" src="${esc(d.logo)}" alt="" referrerpolicy="no-referrer">` : '';
    const bits = [];
    if (d.date) bits.push(`<dt>${esc(t('ui.date', 'Date'))}</dt><dd>${esc(d.date)}</dd>`);
    if (d.tags) bits.push(`<dt>${esc(t('ui.tags', 'Tags'))}</dt><dd>${d.tags.split(',').map((x) => `<span class="tag">${esc(x.trim())}</span>`).join('')}</dd>`);
    if (d.url) bits.push(`<dt>${esc(t('ui.link', 'Link'))}</dt><dd>${esc(d.url)}</dd>`);
    const link = d.href && /^https?:\/\//.test(d.href)
      ? `<p><a href="${esc(d.href)}" target="_blank" rel="noopener">${esc(t('ui.visit', 'Visit'))}</a></p>` : '';
    drawerContent.innerHTML = `${logo}
      <p class="drawer-org">${esc(d.org || '')}</p>
      ${d.badge ? `<p class="drawer-badge">${esc(d.badge)}</p>` : ''}
      <h3 id="drawerTitle">${esc(d.title || '')}</h3>
      <p class="desc">${esc(d.desc || '')}</p>
      ${bits.length ? `<dl class="meta">${bits.join('')}</dl>` : ''}
      ${link}`;
    drawer.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => drawer.classList.add('open'));
    setTimeout(() => $('#drawerX').focus({ preventScroll: true }), reduced() ? 0 : 40);
  }

  function closeDrawer() {
    if (drawer.hidden && !drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    const finish = () => {
      drawer.hidden = true;
      document.body.style.overflow = '';
      if (lastCard) lastCard.focus({ preventScroll: true });
    };
    clearTimeout(closeTimer);
    if (reduced()) finish();
    else closeTimer = setTimeout(finish, 320);
  }

  $$('[data-card]').forEach((c) => c.addEventListener('click', () => openDrawer(c)));
  $('#drawerX').addEventListener('click', closeDrawer);
  $('#drawerBd').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('button,a[href]', drawer).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('langchange', () => {
    $$('.lang-btn').forEach((btn) => btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false'));
    if (drawer.classList.contains('open') && lastCard) openDrawer(lastCard);
  });

  $('#backStart').addEventListener('click', () => {
    $('#start').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  });

  const rise = $$('h1, h2, .role, .bio, .facts, .label, .chips, .map, .timeline li, .card, .skills article, .contacts li, .end, .foot');
  rise.forEach((el, i) => {
    el.classList.add('rise');
    el.style.setProperty('--d', `${(i % 5) * 0.07}s`);
  });
  if (reduced()) {
    rise.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
    rise.forEach((el) => io.observe(el));
  }

  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
})();
