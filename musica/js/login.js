// Entrar con el email y un código de 6 cifras (sin contraseñas).
MUSICALIA.add({
  es: {
    'li.title': 'Entra con tu email', 'li.sub': 'Te mandamos un código de 6 cifras. Sin contraseñas.',
    'li.email': 'Tu email', 'li.send': 'Enviarme el código', 'li.code': 'Código de 6 cifras',
    'li.sent': 'Te hemos enviado un código a {email}. Mira también en spam.', 'li.go': 'Entrar', 'li.other': 'Usar otro email',
    'err.bad_email': 'Ese email no parece correcto.', 'err.bad_code': 'El código no es correcto.', 'err.code_expired': 'El código ha caducado. Pide otro.',
    'err.wait': 'Espera unos segundos antes de pedir otro código.', 'err.rate_limited': 'Demasiados intentos. Prueba dentro de un rato.',
    'li.legal': 'Al entrar aceptas la <a href="legal/privacidad.html" target="_blank">política de privacidad</a>.',
  },
  en: {
    'li.title': 'Sign in with your email', 'li.sub': 'We send you a 6-digit code. No passwords.',
    'li.email': 'Your email', 'li.send': 'Send me the code', 'li.code': '6-digit code',
    'li.sent': 'We sent a code to {email}. Check your spam folder too.', 'li.go': 'Sign in', 'li.other': 'Use another email',
    'err.bad_email': 'That email does not look right.', 'err.bad_code': 'That code is not correct.', 'err.code_expired': 'The code expired. Ask for a new one.',
    'err.wait': 'Wait a few seconds before asking for another code.', 'err.rate_limited': 'Too many attempts. Try again later.',
    'li.legal': 'By signing in you accept the <a href="legal/privacidad.html" target="_blank">privacy policy</a>.',
  },
});

function mountLogin(el, onDone) {
  const M = MUSICALIA;
  let email = '';
  const step1 = () => {
    el.innerHTML = `<h2 style="font-size:28px">${M.t('li.title')}</h2><p class="sub" style="margin-bottom:6px">${M.t('li.sub')}</p>
      <form><label class="f" for="em">${M.t('li.email')}</label><input class="t" id="em" type="email" autocomplete="email" required value="${email}">
      <div class="msg-box"></div><button class="btn block" style="margin-top:16px">${M.t('li.send')}</button>
      <p class="hint">${M.t('li.legal')}</p></form>`;
    el.querySelector('form').onsubmit = async (ev) => {
      ev.preventDefault();
      email = el.querySelector('#em').value.trim();
      const btn = el.querySelector('button');
      btn.disabled = true;
      try {
        await M.api('/api/web/auth/start', { body: { email } });
        step2();
      } catch (e) {
        el.querySelector('.msg-box').innerHTML = `<div class="msg err">${M.errorText(e)}</div>`;
        btn.disabled = false;
      }
    };
  };
  const step2 = () => {
    el.innerHTML = `<h2 style="font-size:28px">${M.t('li.title')}</h2><div class="msg ok">${M.t('li.sent', { email: email.replace(/[<>&"]/g, '') })}</div>
      <form><label class="f" for="cd">${M.t('li.code')}</label><input class="t" id="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required style="letter-spacing:8px;font-size:24px;text-align:center">
      <div class="msg-box"></div><button class="btn block" style="margin-top:16px">${M.t('li.go')}</button>
      <button type="button" class="btn ghost block other" style="margin-top:10px">${M.t('li.other')}</button></form>`;
    el.querySelector('#cd').focus();
    el.querySelector('.other').onclick = step1;
    el.querySelector('form').onsubmit = async (ev) => {
      ev.preventDefault();
      try {
        const { token } = await M.api('/api/web/auth/verify', { body: { email, code: el.querySelector('#cd').value } });
        localStorage.setItem('token', token);
        const link = document.querySelector('.top .account');
        if (link) link.textContent = M.t('nav.account');
        onDone();
      } catch (e) {
        el.querySelector('.msg-box').innerHTML = `<div class="msg err">${M.errorText(e)}</div>`;
      }
    };
  };
  step1();
}
