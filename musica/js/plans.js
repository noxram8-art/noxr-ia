// Tarjetas de precios (portada y página de precios). Los precios y cupos vienen del servidor (/api/web/config).
MUSICALIA.add({
  es: {
    'pl.free': 'Escúchala gratis', 'pl.sub': 'Suscripción', 'pl.gift': 'Canción regalo', 'pl.premium': 'Regalo Premium',
    'pl.freeP': '0 €', 'pl.month': 'al mes', 'pl.once': 'pago único', 'pl.best': 'La más regalada', 'pl.launch': 'Precio de lanzamiento',
    'pl.free1': '1 canción de 30 segundos', 'pl.free2': 'Voces y estilos básicos', 'pl.free3': 'Se escucha en la web (sin descarga)',
    'pl.gift1': '1 canción completa de hasta 2 minutos', 'pl.gift2': 'Todas las voces y estilos', 'pl.gift3': 'Descarga en MP3', 'pl.gift4': 'Página de regalo con la letra para compartir',
    'pl.prem1': 'Todo lo de la Canción regalo', 'pl.prem2': '2 versiones de la canción para elegir la que más te guste', 'pl.prem3': 'Vídeo vertical con la letra (MP4) para WhatsApp, Instagram o TikTok', 'pl.prem4': '1 cambio de letra gratis',
    'pl.sub1': '{n} canciones al mes, de hasta 1 minuto', 'pl.sub2': 'Todas las voces y estilos', 'pl.sub3': 'Descarga en MP3 y enlace para compartir', 'pl.sub4': 'Pago mensual. Cancela cuando quieras desde tu cuenta',
    'pl.tryFree': 'Probar gratis', 'pl.buySub': 'Suscribirme por {p} al mes', 'pl.buyGift': 'Comprar canción regalo', 'pl.buyPremium': 'Comprar Regalo Premium',
    'pl.subNote': 'Se renueva cada mes por {p} hasta que la canceles.',
    'pl.waiver': 'Quiero que el servicio empiece ya. Acepto las <a href="legal/condiciones.html" target="_blank">condiciones de venta</a> y sé que, al ser contenido digital que se entrega al momento, pierdo el derecho de desistimiento una vez creada la canción.',
    'pl.needWaiver': 'Marca la casilla de arriba para continuar.',
    'pl.demo': 'Modo prueba: no se cobra nada.',
    'pl.off': 'Los pagos todavía no están activados.',
  },
  en: {
    'pl.free': 'Listen for free', 'pl.sub': 'Subscription', 'pl.gift': 'Gift song', 'pl.premium': 'Premium gift',
    'pl.freeP': '€0', 'pl.month': 'per month', 'pl.once': 'one-time', 'pl.best': 'Most gifted', 'pl.launch': 'Launch price',
    'pl.free1': '1 song of 30 seconds', 'pl.free2': 'Basic voices and styles', 'pl.free3': 'Plays on the website (no download)',
    'pl.gift1': '1 full song up to 2 minutes', 'pl.gift2': 'All voices and styles', 'pl.gift3': 'MP3 download', 'pl.gift4': 'Gift page with the lyrics to share',
    'pl.prem1': 'Everything in the Gift song', 'pl.prem2': '2 versions of the song to pick your favourite', 'pl.prem3': 'Vertical lyric video (MP4) for WhatsApp, Instagram or TikTok', 'pl.prem4': '1 free lyrics change',
    'pl.sub1': '{n} songs a month, up to 1 minute', 'pl.sub2': 'All voices and styles', 'pl.sub3': 'MP3 download and share link', 'pl.sub4': 'Billed monthly. Cancel anytime from your account',
    'pl.tryFree': 'Try for free', 'pl.buySub': 'Subscribe for {p} a month', 'pl.buyGift': 'Buy gift song', 'pl.buyPremium': 'Buy Premium gift',
    'pl.subNote': 'Renews every month at {p} until you cancel.',
    'pl.waiver': 'I want the service to start now. I accept the <a href="legal/condiciones.html" target="_blank">terms of sale</a> and understand that, as digital content delivered immediately, I lose the right of withdrawal once the song is created.',
    'pl.needWaiver': 'Tick the box above to continue.',
    'pl.demo': 'Test mode: nothing is charged.',
    'pl.off': 'Payments are not enabled yet.',
  },
});

async function getConfig() {
  window._cfg ??= MUSICALIA.api('/api/web/config').catch(() => null);
  return window._cfg;
}

async function buy(product, msgEl) {
  const M = MUSICALIA;
  const box = document.getElementById('waiver');
  if (box && !box.checked) {
    msgEl.className = 'msg err';
    msgEl.textContent = M.t('pl.needWaiver');
    box.focus();
    return;
  }
  if (!M.token()) {
    sessionStorage.setItem('afterLogin', `precios.html?comprar=${product}`);
    location.href = 'entrar.html';
    return;
  }
  try {
    const { url } = await M.api('/api/web/checkout', { body: { product, waiver: true } });
    location.href = url;
  } catch (e) {
    msgEl.className = 'msg err';
    msgEl.textContent = e.code === 'payments_off' ? M.t('pl.off') : M.errorText(e);
  }
}

async function renderPlans(el, { linkOnly = false } = {}) {
  const M = MUSICALIA;
  const cfg = await getConfig();
  const n = cfg?.plans?.sub?.songs ?? 20;
  const pr = { sub: '9,99 €', gift: '19,99 €', giftLaunch: '14,99 €', premium: '34,99 €', ...(cfg?.prices ?? {}) };
  const li = (keys) => '<ul>' + keys.map((k) => `<li>${M.t(k, { n })}</li>`).join('') + '</ul>';
  const action = (p, label, main) =>
    linkOnly || p === 'free'
      ? `<a class="btn${main ? '' : ' ghost'}" href="${p === 'free' ? 'crear.html' : `precios.html?comprar=${p}`}">${label}</a>`
      : `<button class="btn${main ? '' : ' ghost'}" data-buy="${p}">${label}</button>`;
  const giftAmount = pr.giftLaunch
    ? `<div class="launch">${M.t('pl.launch')}</div><div class="amount"><s>${pr.gift}</s> ${pr.giftLaunch} <small>${M.t('pl.once')}</small></div>`
    : `<div class="amount">${pr.gift} <small>${M.t('pl.once')}</small></div>`;
  el.innerHTML = `
    <div class="card price"><h3>${M.t('pl.free')}</h3><div class="amount">${M.t('pl.freeP')}</div>${li(['pl.free1', 'pl.free2', 'pl.free3'])}${action('free', M.t('pl.tryFree'))}</div>
    <div class="card price best"><span class="tag">${M.t('pl.best')}</span><h3>${M.t('pl.gift')}</h3>${giftAmount}${li(['pl.gift1', 'pl.gift2', 'pl.gift3', 'pl.gift4'])}${action('gift', M.t('pl.buyGift'), true)}</div>
    <div class="card price"><h3>${M.t('pl.premium')}</h3><div class="amount">${pr.premium} <small>${M.t('pl.once')}</small></div>${li(['pl.prem1', 'pl.prem2', 'pl.prem3', 'pl.prem4'])}${action('premium', M.t('pl.buyPremium'))}</div>
    <div class="card price"><h3>${M.t('pl.sub')}</h3><div class="amount">${pr.sub} <small>${M.t('pl.month')}</small></div>${li(['pl.sub1', 'pl.sub2', 'pl.sub3', 'pl.sub4'])}${action('sub', M.t('pl.buySub', { p: pr.sub }))}<p class="hint">${M.t('pl.subNote', { p: pr.sub })}</p></div>`;
  const msg = document.getElementById('buyMsg');
  el.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => buy(b.dataset.buy, msg)));
  return cfg;
}
