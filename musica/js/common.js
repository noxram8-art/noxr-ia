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
    },
    en: {
      'nav.how': 'How it works', 'nav.samples': 'Listen', 'nav.prices': 'Pricing', 'nav.faq': 'FAQ',
      'nav.account': 'My account', 'nav.login': 'Sign in',
      'foot.legal': 'Legal notice', 'foot.privacy': 'Privacy', 'foot.cookies': 'Cookies', 'foot.terms': 'Terms of sale',
      'foot.made': 'Personalised songs created with artificial intelligence.',
      'player.play': 'Play', 'player.pause': 'Pause',
      'err.generic': 'Something went wrong. Please try again in a moment.',
      'err.offline': 'We could not reach the studio. It may be offline: please try later.',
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
    root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = M.t(el.dataset.i18n)));
    root.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = M.t(el.dataset.i18nHtml)));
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
    const r = await fetch(full, { headers: { 'ngrok-skip-browser-warning': '1' } });
    if (!r.ok) throw new Error('audio');
    return r.blob();
  };

  // Reproductor: <div class="player" data-src="..."></div>
  let current;
  M.player = (el, src, getBlob) => {
    el.innerHTML = `<button type="button" aria-label="${M.t('player.play')}">▶</button><div class="bar"><i></i></div><time>0:00</time>`;
    const btn = el.querySelector('button');
    const bar = el.querySelector('.bar i');
    const time = el.querySelector('time');
    const audio = new Audio();
    audio.preload = 'none';
    let loaded = false;
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    audio.addEventListener('timeupdate', () => {
      bar.style.width = (audio.currentTime / (audio.duration || 1)) * 100 + '%';
      time.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('ended', () => { btn.textContent = '▶'; });
    el.querySelector('.bar').addEventListener('click', (ev) => {
      if (!audio.duration) return;
      const r = ev.currentTarget.getBoundingClientRect();
      audio.currentTime = ((ev.clientX - r.left) / r.width) * audio.duration;
    });
    btn.addEventListener('click', async () => {
      if (!audio.paused) { audio.pause(); btn.textContent = '▶'; return; }
      if (current && current !== audio) current.pause();
      current = audio;
      if (!loaded) {
        btn.textContent = '…';
        try { audio.src = getBlob ? URL.createObjectURL(await getBlob()) : src; loaded = true; } catch { btn.textContent = '▶'; return; }
      }
      await audio.play().catch(() => {});
      btn.textContent = '❚❚';
      document.querySelectorAll('.player button').forEach((b) => { if (b !== btn && b.textContent === '❚❚') b.textContent = '▶'; });
    });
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
      <nav><a href="${p}index.html#como" data-i18n="nav.how"></a><a href="${p}index.html#escuchar" data-i18n="nav.samples"></a><a href="${p}precios.html" data-i18n="nav.prices"></a><a href="${p}index.html#preguntas" data-i18n="nav.faq"></a></nav>
      <button class="lang" type="button">${M.lang === 'es' ? 'EN' : 'ES'}</button>
      <a class="account" href="${p}cuenta.html" data-i18n="${M.token() ? 'nav.account' : 'nav.login'}"></a></div>`;
    top.querySelector('.lang').onclick = () => M.setLang(M.lang === 'es' ? 'en' : 'es');
    document.body.prepend(top);
    const foot = document.createElement('footer');
    foot.className = 'site';
    foot.innerHTML = `<div class="wrap"><a class="logo" href="${p}index.html"><b>Musical<span>IA</span></b><small>SONG MAKER</small></a>
      <div class="links"><a href="${p}legal/aviso-legal.html" data-i18n="foot.legal"></a><a href="${p}legal/privacidad.html" data-i18n="foot.privacy"></a><a href="${p}legal/cookies.html" data-i18n="foot.cookies"></a><a href="${p}legal/condiciones.html" data-i18n="foot.terms"></a></div>
      <div data-i18n="foot.made"></div><div>© ${new Date().getFullYear()} MusicalIA · <a href="mailto:${window.MUSICALIA_CONTACT}">${window.MUSICALIA_CONTACT}</a></div></div>`;
    document.body.append(foot);
  }
  document.addEventListener('DOMContentLoaded', () => { chrome(); M.apply(); document.dispatchEvent(new Event('musicalia:ready')); });
})();
