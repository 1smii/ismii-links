const redes = document.querySelector('nav');

function enlaceWeb(valor) {
  const url = new URL(valor);
  if (url.protocol !== 'https:') throw new Error('El enlace debe usar HTTPS');
  return url.href;
}

function boton(red) {
  const enlace = document.createElement('a');
  enlace.href = enlaceWeb(red.url);
  const simbolo = document.getElementById('i-' + red.nombre);
  if (simbolo) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const uso = document.createElementNS(svg.namespaceURI, 'use');
    uso.setAttribute('href', '#' + simbolo.id);
    svg.setAttribute('aria-hidden', 'true');
    svg.append(uso);
    enlace.append(svg);
  }
  const texto = document.createElement('span');
  texto.textContent = red.nombre;
  const flecha = document.createElement('b');
  flecha.setAttribute('aria-hidden', 'true');
  flecha.textContent = '↗';
  enlace.append(texto, flecha);
  return enlace;
}

async function cargar() {
  const respuesta = await fetch('enlaces.json', {cache: 'no-cache'});
  if (!respuesta.ok) return;
  const {destacado, redes: lista} = await respuesta.json();
  const url = enlaceWeb(destacado.url);
  const botones = lista.map(boton);
  const modelo = document.querySelector('.modelo');
  modelo.href = url;
  modelo.querySelector('h2').textContent = destacado.titulo;
  modelo.querySelector('.accion').textContent = destacado.accion;
  modelo.querySelector('img').src = destacado.foto;
  redes.replaceChildren(...botones);
}
cargar().catch(() => { /* El HTML ya contiene todos los enlaces. */ });

redes.addEventListener('click', evento => {
  const enlace = evento.target.closest('a');
  if (!enlace || evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  if (enlace.hostname !== 'www.youtube.com') return;
  const android = /Android/i.test(navigator.userAgent);
  if (!android && !/iPhone|iPad|iPod/i.test(navigator.userAgent)) return;
  evento.preventDefault();
  const web = enlace.href;
  const ruta = enlace.host + enlace.pathname + enlace.search;
  const temporizador = setTimeout(() => {
    limpiar();
    if (!document.hidden) location.assign(web);
  }, 1400);
  function limpiar() {
    clearTimeout(temporizador);
    document.removeEventListener('visibilitychange', cambio);
    window.removeEventListener('pagehide', limpiar);
  }
  function cambio() { if (document.hidden) limpiar(); }
  document.addEventListener('visibilitychange', cambio);
  window.addEventListener('pagehide', limpiar);
  location.assign(android
    ? 'intent://' + ruta + '#Intent;scheme=https;package=com.google.android.youtube;S.browser_fallback_url=' + encodeURIComponent(web) + ';end'
    : 'vnd.youtube://' + ruta);
});
