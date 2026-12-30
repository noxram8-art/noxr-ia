// Tarjetas de precios (portada y página de precios). Los precios y cupos vienen del servidor (/api/web/config).
MUSICALIA.add({
  es: {
    'pl.sample': 'Muestra gratis', 'pl.sub': 'Suscripción', 'pl.gift': 'Canción regalo', 'pl.premium': 'Regalo Premium',
    'pl.freeP': '0 €', 'pl.month': 'al mes', 'pl.once': 'pago único', 'pl.launch': 'Precio de lanzamiento',
    'pl.sample1': 'Creamos la canción entera y escuchas 30 segundos', 'pl.sample2': 'Con cualquier voz y estilo', 'pl.sample3': '{n} muestras por cuenta, sin tarjeta',
    'pl.gift1': 'La canción completa, de hasta unos 2 minutos', 'pl.gift2': 'Descarga en MP3', 'pl.gift3': 'Página de regalo con la letra para compartir', 'pl.gift4': '1 cambio de letra: la corriges y la volvemos a cantar',
    'pl.prem1': 'Todo lo de la Canción regalo', 'pl.prem2': 'Una segunda versión, con la misma letra y otra música', 'pl.prem3': 'Vídeo vertical con la letra (MP4) para WhatsApp, Instagram o TikTok',
    'pl.sub1': '{n} canciones al mes, de hasta 1 minuto aproximadamente', 'pl.sub3': 'Descarga en MP3 y enlace para compartir', 'pl.sub4': 'Sin cambios de letra ni vídeo',
    'pl.listen': 'Escucharla antes de pagar', 'pl.later': 'Pagar ahora y crearla después', 'pl.buySub': 'Suscribirme por {p} al mes',
    'pl.subNote': 'Pago mensual: se renueva cada mes por {p} hasta que la canceles desde tu cuenta.',
    'pl.waiver': 'Quiero que el servicio empiece ya. Acepto las <a href="legal/condiciones.html" target="_blank">condiciones de venta</a> y sé que, al ser contenido digital que se entrega al momento, pierdo el derecho de desistimiento una vez creada la canción.',
    'pl.needWaiver': 'Marca la casilla de las condiciones para continuar.',
    'pl.demo': 'Modo prueba: no se cobra nada.', 'pl.off': 'Los pagos todavía no están activados.',
  },
  en: {
    'pl.sample': 'Free sample', 'pl.sub': 'Subscription', 'pl.gift': 'Gift song', 'pl.premium': 'Premium gift',
    'pl.freeP': '€0', 'pl.month': 'per month', 'pl.once': 'one-time', 'pl.launch': 'Launch price',
    'pl.sample1': 'We make the whole song and you hear 30 seconds', 'pl.sample2': 'With any voice and style', 'pl.sample3': '{n} samples per account, no card',
    'pl.gift1': 'The full song, up to about 2 minutes', 'pl.gift2': 'MP3 download', 'pl.gift3': 'Gift page with the lyrics to share', 'pl.gift4': '1 lyrics change: you edit them and we sing it again',
    'pl.prem1': 'Everything in the Gift song', 'pl.prem2': 'A second version, same lyrics with different music', 'pl.prem3': 'Vertical lyric video (MP4) for WhatsApp, Instagram or TikTok',
    'pl.sub1': '{n} songs a month, up to about 1 minute', 'pl.sub3': 'MP3 download and share link', 'pl.sub4': 'No lyrics changes or video',
    'pl.listen': 'Listen before paying', 'pl.later': 'Pay now and create it later', 'pl.buySub': 'Subscribe for {p} a month',
    'pl.subNote': 'Billed monthly: renews every month at {p} until you cancel from your account.',
    'pl.waiver': 'I want the service to start now. I accept the <a href="legal/condiciones.html" target="_blank">terms of sale</a> and understand that, as digital content delivered immediately, I lose the right of withdrawal once the song is created.',
    'pl.needWaiver': 'Tick the terms box to continue.',
    'pl.demo': 'Test mode: nothing is charged.', 'pl.off': 'Payments are not enabled yet.',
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
    const { url } = await M.api('/api/web/checkout', { body: { product, waiver: true, lang: M.lang, source: M.source() } });
    location.href = url;
  } catch (e) {
    msgEl.className = 'msg err';
    msgEl.textContent = M.errorText(e);
  }
}

/** `linkOnly` (portada): sin compra directa, solo enlaces. La canción regalo va primero; la suscripción, al final y más pequeña. */
async function renderPlans(el, { linkOnly = false } = {}) {
  const M = MUSICALIA;
  const cfg = await getConfig();
  const pr = { sub: '9,99 €', gift: '14,99 €', giftLaunch: '14,99 €', premium: '34,99 €', ...(cfg?.prices ?? {}) };
  const li = (keys, n) => '<ul>' + keys.map((k) => `<li>${M.t(k, { n })}</li>`).join('') + '</ul>';
  const create = 'crear.html' + (window.OCASION_QS ?? '');
  const listen = (main) => `<a class="btn${main ? '' : ' ghost'}" href="${create}">${M.t('pl.listen')}</a>`;
  const later = (p) => (linkOnly ? '' : `<button type="button" class="link" data-buy="${p}">${M.t('pl.later')}</button>`);
  const giftAmount = pr.giftLaunch
    ? `<div class="launch">${M.t('pl.launch')}</div><div class="amount">${pr.giftLaunch} <small>${M.t('pl.once')}</small></div>`
    : `<div class="amount">${pr.gift} <small>${M.t('pl.once')}</small></div>`;
  el.innerHTML = `
    <div class="card price best"><h3>${M.t('pl.gift')}</h3>${giftAmount}${li(['pl.gift1', 'pl.gift2', 'pl.gift3', 'pl.gift4'])}${listen(true)}${later('gift')}</div>
    <div class="card price"><h3>${M.t('pl.premium')}</h3><div class="amount">${pr.premium} <small>${M.t('pl.once')}</small></div>${li(['pl.prem1', 'pl.prem2', 'pl.prem3'])}${listen()}${later('premium')}</div>
    <div class="card price"><h3>${M.t('pl.sample')}</h3><div class="amount">${M.t('pl.freeP')}</div>${li(['pl.sample1', 'pl.sample2', 'pl.sample3'], cfg?.plans?.sample?.songs ?? 2)}${listen()}</div>
    <div class="card price sub-plan"><div><h3>${M.t('pl.sub')} · ${pr.sub} <small>${M.t('pl.month')}</small></h3>${li(['pl.sub1', 'pl.sub3', 'pl.sub4'], cfg?.plans?.sub?.songs ?? 20)}<p class="hint">${M.t('pl.subNote', { p: pr.sub })}</p></div>
      ${linkOnly ? `<a class="btn ghost small" href="precios.html?comprar=sub">${M.t('pl.buySub', { p: pr.sub })}</a>` : `<button type="button" class="btn ghost small" data-buy="sub">${M.t('pl.buySub', { p: pr.sub })}</button>`}</div>`;
  const msg = document.getElementById('buyMsg');
  el.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => buy(b.dataset.buy, msg)));
  return cfg;
}
