// Común a todas las páginas: idioma, cabecera/pie, sesión, llamadas al servidor y reproductor.
(function () {
  const T = {
    es: {
      'nav.how': 'Cómo funciona', 'nav.samples': 'Escuchar', 'nav.prices': 'Precios', 'nav.faq': 'Preguntas',
      'nav.account': 'Mi cuenta', 'nav.login': 'Entrar',
      'foot.legal': 'Aviso legal', 'foot.privacy': 'Privacidad', 'foot.cookies': 'Cookies', 'foot.terms': 'Condiciones de venta',
      'foot.made': 'Canciones personalizadas creadas con inteligencia artificial.',
      'player.play': 'Reproducir', 'player.pause': 'Pausa',
      'err.generic': 'Algo ha fallado. Inténtalo de nuevo en un momento.',
      'err.offline': 'No conseguimos conectar con el estudio. Puede que esté apagado: inténtalo más tarde.',
      'err.rate_limited': 'Demasiados intentos. Prueba dentro de un rato.',
      'err.busy': 'Ya estamos haciendo otra canción tuya. Espera a que termine.',
      'err.content_blocked': 'No podemos cantar esto. Quita lo que pueda ofender, amenazar o imitar a un cantante real y prueba otra vez. No se ha gastado nada.',
      'err.lyrics_refused': 'No podemos escribir una canción con esos detalles. Cámbialos y prueba otra vez. No se ha gastado nada.',
      'err.already_paid': 'Esta canción ya está pagada. Recarga la página para escucharla entera.',
      'err.already_subscribed': 'Ya tienes una suscripción. Puedes gestionarla desde “Mi cuenta”.',
      'err.payments_off': 'Los pagos todavía no están activados.',
      'err.payment_failed': 'No hemos podido abrir el pago. No se ha cobrado nada: prueba otra vez.',
      'err.email_failed': 'No hemos podido enviarte el código. Revisa el email o prueba más tarde.',
      'nav.menu': 'Menú', 'player.seek': 'Posición de la canción',
      'job.ahead1': 'Hay 1 canción delante.', 'job.ahead': 'Hay {n} canciones delante.',
      'job.offline': 'Se ha cortado la conexión con el estudio. Seguimos intentándolo: tu canción no se pierde.',
      'job.lost': 'No encontramos este trabajo. Mira en “Mi cuenta” si tu canción ya está lista.',
    },
    en: {
      'nav.how': 'How it works', 'nav.samples': 'Listen', 'nav.prices': 'Pricing', 'nav.faq': 'FAQ',
      'nav.account': 'My account', 'nav.login': 'Sign in',
      'foot.legal': 'Legal notice', 'foot.privacy': 'Privacy', 'foot.cookies': 'Cookies', 'foot.terms': 'Terms of sale',
      'foot.made': 'Personalised songs created with artificial intelligence.',
      'player.play': 'Play', 'player.pause': 'Pause',
      'err.generic': 'Something went wrong. Please try again in a moment.',
      'err.offline': 'We could not reach the studio. It may be offline: please try later.',
      'err.rate_limited': 'Too many attempts. Try again later.',
      'err.busy': 'We are already making another song of yours. Wait for it to finish.',
      'err.content_blocked': 'We cannot sing this. Remove anything that may offend, threaten or imitate a real singer and try again. Nothing was used up.',
      'err.lyrics_refused': 'We cannot write a song with those details. Change them and try again. Nothing was used up.',
      'err.already_paid': 'This song is already paid. Reload the page to hear all of it.',
      'err.already_subscribed': 'You already have a subscription. You can manage it from “My account”.',
      'err.payments_off': 'Payments are not enabled yet.',
      'err.payment_failed': 'We could not open the payment. Nothing was charged: please try again.',
      'err.email_failed': 'We could not send you the code. Check the email or try later.',
      'nav.menu': 'Menu', 'player.seek': 'Song position',
      'job.ahead1': 'There is 1 song ahead.', 'job.ahead': 'There are {n} songs ahead.',
      'job.offline': 'The connection to the studio dropped. We keep trying: your song is not lost.',
      'job.lost': 'We cannot find this job. Check “My account” to see if your song is ready.',
    },
  };
  const M = (window.MUSICALIA = {});
  M.lang = localStorage.getItem('lang') || ((navigator.language || 'es').startsWith('en') ? 'en' : 'es');
  if (!['es', 'en'].includes(M.lang)) M.lang = 'es';
  M.dict = T;
  M.add = (more) => { for (const l of Object.keys(more)) Object.assign((T[l] ??= {}), more[l]); };
  M.t = (k, vars) => {
    let s = T[M.lang]?.[k] ?? T.es[k] ?? k;
    for (const [a, b] of Object.entries(vars ?? {})) s = s.replaceAll(`{${a}}`, b);
    return s;
  };
  M.label = (group, id) => window.LABELS?.[M.lang]?.[group]?.[id] ?? window.LABELS?.es?.[group]?.[id] ?? id;
  M.apply = (root = document) => {
    document.documentElement.lang = M.lang;
    // Si no hay traducción, se queda el texto español que ya trae el HTML (es el que leen los buscadores).
    const has = (k) => T[M.lang]?.[k] !== undefined || T.es[k] !== undefined;
    root.querySelectorAll('[data-i18n]').forEach((el) => has(el.dataset.i18n) && (el.textContent = M.t(el.dataset.i18n)));
    root.querySelectorAll('[data-i18n-html]').forEach((el) => has(el.dataset.i18nHtml) && (el.innerHTML = M.t(el.dataset.i18nHtml)));
    root.querySelectorAll('[data-i18n-ph]').forEach((el) => (el.placeholder = M.t(el.dataset.i18nPh)));
  };
  M.setLang = (l) => { localStorage.setItem('lang', l); location.reload(); };

  // Sesión (solo almacenamiento local, sin cookies)
  M.token = () => localStorage.getItem('token');
  M.logout = () => { localStorage.removeItem('token'); location.href = 'index.html'; };

  M.api = async (path, opts = {}) => {
    const headers = { 'ngrok-skip-browser-warning': '1', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) };
    if (M.token()) headers.Authorization = 'Bearer ' + M.token();
    let res;
    try {
      res = await fetch(window.MUSICALIA_API + path, { method: opts.body ? 'POST' : opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    } catch {
      throw Object.assign(new Error('offline'), { code: 'offline' });
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && M.token()) localStorage.removeItem('token');
    if (!res.ok) throw Object.assign(new Error(data.error || 'error'), { code: data.error || 'error', status: res.status });
    return data;
  };
  M.errorText = (e) => M.t('err.' + e.code) !== 'err.' + e.code ? M.t('err.' + e.code) : M.t('err.generic');

  // Audio del servidor: con ngrok hay que pedirlo con una cabecera, así que se baja como blob.
  M.audioBlob = async (url) => {
    const full = url.startsWith('http') ? url : window.MUSICALIA_API + url;
    const headers = { 'ngrok-skip-browser-warning': '1' };
    if (M.token() && full.startsWith(window.MUSICALIA_API)) headers.Authorization = 'Bearer ' + M.token(); // las muestras solo las oye su dueño
    const r = await fetch(full, { headers });
    if (!r.ok) throw new Error('audio');
    return r.blob();
  };

  // Medición propia: solo suma uno al contador del día. Sin cookies ni datos personales.
  const src = new URLSearchParams(location.search).get('utm_source');
  if (src) sessionStorage.setItem('origen', src.slice(0, 30));
  // ?ocasion=cumpleanos|pareja|boda|madre|padre pasa de la página en la que se entra al creador.
  const ocasion = new URLSearchParams(location.search).get('ocasion');
  window.OCASION_QS = ['cumpleanos', 'pareja', 'boda', 'madre', 'padre'].includes(ocasion) ? `?ocasion=${ocasion}` : '';
  M.source = () => sessionStorage.getItem('origen') || '';
  M.trackOnce = (e, key = e) => {
    if (sessionStorage.getItem('m:' + key)) return;
    sessionStorage.setItem('m:' + key, '1');
    M.api('/api/web/event', { body: { e, s: M.source() } }).catch(() => {});
  };

  /** Espera a que termine un trabajo. Nunca se queda colgada: avisa si se corta la conexión y sigue intentándolo. */
  M.waitJob = async (id, onState) => {
    let fails = 0;
    while (true) {
      try {
        const job = await M.api('/api/web/jobs/' + id);
        fails = 0;
        onState?.(job);
        if (job.status === 'done' || job.status === 'error') return job;
      } catch (e) {
        if (e.status === 404 || e.status === 401) return { status: 'lost' };
        if (++fails >= 2) onState?.({ status: 'offline' });
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
  };
  M.aheadText = (n) => (n > 1 ? M.t('job.ahead', { n }) : n === 1 ? M.t('job.ahead1') : '');

  // Reproductor. `getBlob` = audio del servidor; con `eager` se descarga ya, para que suene al primer toque en iPhone.
  let current;
  M.player = (el, src, getBlob, { eager = false, onPlay } = {}) => {
    el.innerHTML = `<button type="button" aria-label="${M.t('player.play')}">▶</button><div class="bar" role="slider" tabindex="0" aria-label="${M.t('player.seek')}" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0"><i></i></div><time>0:00</time>`;
    const btn = el.querySelector('button');
    const bar = el.querySelector('.bar');
    const time = el.querySelector('time');
    const audio = new Audio();
    audio.preload = 'none';
    let loading;
    const load = () => (loading ??= (async () => { audio.src = getBlob ? URL.createObjectURL(await getBlob()) : src; })().catch((e) => { loading = null; throw e; }));
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const icon = (playing) => { btn.textContent = playing ? '❚❚' : '▶'; btn.setAttribute('aria-label', M.t(playing ? 'player.pause' : 'player.play')); };
    const show = () => {
      bar.firstElementChild.style.width = (audio.currentTime / (audio.duration || 1)) * 100 + '%';
      time.textContent = fmt(audio.currentTime);
      bar.setAttribute('aria-valuemax', Math.round(audio.duration || 0));
      bar.setAttribute('aria-valuenow', Math.round(audio.currentTime));
      bar.setAttribute('aria-valuetext', fmt(audio.currentTime));
    };
    audio.addEventListener('timeupdate', show);
    audio.addEventListener('loadedmetadata', show);
    audio.addEventListener('play', () => { if (current && current !== audio) current.pause(); current = audio; icon(true); onPlay?.(); });
    audio.addEventListener('pause', () => icon(false));
    audio.addEventListener('ended', () => icon(false));
    bar.addEventListener('click', (ev) => {
      if (!audio.duration) return;
      const r = bar.getBoundingClientRect();
      audio.currentTime = ((ev.clientX - r.left) / r.width) * audio.duration;
    });
    bar.addEventListener('keydown', (ev) => {
      const to = { ArrowRight: audio.currentTime + 5, ArrowUp: audio.currentTime + 5, ArrowLeft: audio.currentTime - 5, ArrowDown: audio.currentTime - 5, Home: 0, End: audio.duration - 1 }[ev.key];
      if (to === undefined || !audio.duration) return;
      ev.preventDefault();
      audio.currentTime = Math.max(0, Math.min(audio.duration, to));
    });
    btn.addEventListener('click', async () => {
      if (!audio.paused) return audio.pause();
      if (!audio.src) {
        btn.textContent = '…';
        try { await load(); } catch { icon(false); time.textContent = '—'; return; }
      }
      audio.play().catch(() => icon(false)); // si el navegador no deja, el siguiente toque ya suena
    });
    if (eager) load().catch(() => {});
    return audio;
  };

  M.lyricsHtml = (text) =>
    String(text || '').split('\n').map((l) => {
      const esc = l.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
      if (!/^\[.*\]$/.test(l.trim())) return esc;
      const tag = esc.replace(/[[\]]/g, '').split(' - ')[0].trim();
      const es = { Verse: 'Estrofa', 'Verse 2': 'Estrofa 2', 'Pre-Chorus': 'Pre-estribillo', Chorus: 'Estribillo', 'Final Chorus': 'Estribillo final', 'Post-Chorus': 'Post-estribillo', Bridge: 'Puente', Intro: 'Intro', Outro: 'Final' };
      return `<span class="tag">${M.lang === 'es' ? es[tag] ?? tag : tag}</span>`;
    }).join('\n');

  function chrome() {
    const inLegal = location.pathname.includes('/legal/');
    const p = inLegal ? '../' : '';
    const top = document.createElement('header');
    top.className = 'top';
    top.innerHTML = `<div class="wrap">
      <a class="logo" href="${p}index.html" aria-label="MusicalIA Song Maker"><b>Musical<span>IA</span></b><small>SONG MAKER</small></a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="menu" data-i18n="nav.menu"></button>
      <nav id="menu"><a href="${p}index.html#como" data-i18n="nav.how"></a><a href="${p}index.html#escuchar" data-i18n="nav.samples"></a><a href="${p}precios.html" data-i18n="nav.prices"></a><a href="${p}index.html#preguntas" data-i18n="nav.faq"></a></nav>
      <button class="lang" type="button">${M.lang === 'es' ? 'EN' : 'ES'}</button>
      <a class="account" href="${p}cuenta.html" data-i18n="${M.token() ? 'nav.account' : 'nav.login'}"></a></div>`;
    top.querySelector('.lang').onclick = () => M.setLang(M.lang === 'es' ? 'en' : 'es');
    const menu = top.querySelector('.menu');
    const openMenu = (on) => { top.classList.toggle('open', on); menu.setAttribute('aria-expanded', String(on)); };
    menu.onclick = () => openMenu(!top.classList.contains('open'));
    top.querySelectorAll('nav a').forEach((x) => x.addEventListener('click', () => openMenu(false)));
    top.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && top.classList.contains('open')) { openMenu(false); menu.focus(); } });
    document.body.prepend(top);
    const foot = document.createElement('footer');
    foot.className = 'site';
    foot.innerHTML = `<div class="wrap"><a class="logo" href="${p}index.html"><b>Musical<span>IA</span></b><small>SONG MAKER</small></a>
      <div class="links"><a href="${p}legal/aviso-legal.html" data-i18n="foot.legal"></a><a href="${p}legal/privacidad.html" data-i18n="foot.privacy"></a><a href="${p}legal/cookies.html" data-i18n="foot.cookies"></a><a href="${p}legal/condiciones.html" data-i18n="foot.terms"></a></div>
      <div class="links occasions">${(window.MUSICALIA_OCCASIONS || []).map((o) => `<a href="${p}${o.url}">${M.lang === 'en' ? o.en : o.es}</a>`).join('')}</div>
      <div data-i18n="foot.made"></div><div>© ${new Date().getFullYear()} MusicalIA · <a href="mailto:${window.MUSICALIA_CONTACT}">${window.MUSICALIA_CONTACT}</a></div></div>`;
    document.body.append(foot);
  }
  document.addEventListener('DOMContentLoaded', () => { chrome(); M.apply(); if (window.OCASION_QS) document.querySelectorAll('a[href="crear.html"]').forEach((a) => (a.href += window.OCASION_QS)); M.trackOnce('visita'); document.dispatchEvent(new Event('musicalia:ready')); });
})();
