// Dirección del servidor de canciones.
// - En el PC (pruebas): http://localhost:8787
// - Para testers / web publicada ahora: el túnel de ngrok de tu PC
// - Más adelante (nube): la URL de Modal/RunPod
window.MUSICALIA_API =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:8787'
    : 'https://fool-observer-shanty.ngrok-free.dev';
window.MUSICALIA_CONTACT = 'noxram8@gmail.com';
