// Dirección del servidor de canciones.
// - En el PC (pruebas): http://localhost:8787
// - Para testers / web publicada ahora: el túnel de ngrok de tu PC
// - Más adelante (nube): la URL de Modal/RunPod
window.MUSICALIA_API =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:8787'
    : 'https://fool-observer-shanty.ngrok-free.dev';
// Dirección principal de la web (sin barra al final); la copia de GitHub también apunta a ella. De aquí salen canonical, Open Graph, sitemap.xml y robots.txt:
// después de cambiarla, ejecutar `node hacer-seo.mjs`.
window.MUSICALIA_SITE = 'https://musica.noxr-ia.com';
// Páginas por ocasión que se enlazan en el pie. Ejemplo: { url: 'cumpleanos.html', es: 'Canción de cumpleaños', en: 'Birthday song' }
window.MUSICALIA_OCCASIONS = [
  { url: 'cancion-de-cumpleanos-personalizada/', es: 'Canción de cumpleaños', en: 'Birthday song' },
  { url: 'cancion-para-mi-pareja/', es: 'Canción para mi pareja', en: 'Song for my partner' },
  { url: 'cancion-para-boda-personalizada/', es: 'Canción para una boda', en: 'Wedding song' },
  { url: 'cancion-para-mama/', es: 'Canción para mamá', en: 'Song for mum' },
  { url: 'cancion-para-papa/', es: 'Canción para papá', en: 'Song for dad' },
];
window.MUSICALIA_CONTACT = 'noxram8@gmail.com';
