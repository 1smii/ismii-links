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

const android = /Android/i.test(navigator.userAgent);
const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const enInstagram = /Instagram/i.test(navigator.userAgent);
document.querySelector('#aviso-instagram').hidden = !enInstagram;

const paquetes = new Map([
  ['www.youtube.com', 'com.google.android.youtube'],
  ['www.tiktok.com', 'com.zhiliaoapp.musically'],
  ['www.instagram.com', 'com.instagram.android'],
]);

function destinoMovil(url) {
  if (android) {
    const paquete = paquetes.get(url.hostname);
    if (!paquete && !(enInstagram && url.hostname === 'makerworld.com')) return;
    // Sin paquete concreto, Android puede elegir el navegador o la app asociada.
    const destino = paquete ? 'package=' + paquete + ';' : '';
    return 'intent://' + url.host + url.pathname + url.search +
      '#Intent;scheme=https;action=android.intent.action.VIEW;' + destino +
      'S.browser_fallback_url=' + encodeURIComponent(url.href) + ';end';
  }
  if (ios && url.hostname === 'www.youtube.com') return 'vnd.youtube://' + url.host + url.pathname + url.search;
  if (ios && url.hostname === 'www.instagram.com') {
    const perfil = url.pathname.match(/^\/([\w.]+)\/?$/);
    if (perfil) return 'instagram://user?username=' + encodeURIComponent(perfil[1]);
  }
  // Para los demás destinos, iOS gestiona directamente el enlace HTTPS.
}

let cancelarIntento;
document.querySelector('main').addEventListener('click', evento => {
  const enlace = evento.target.closest('a[href]');
  if (!enlace || evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  cancelarIntento?.();
  const url = new URL(enlace.href);
  const destino = destinoMovil(url);
  if (!destino) return;
  evento.preventDefault();

  const temporizador = setTimeout(() => {
    limpiar();
    if (!document.hidden) location.assign(url.href);
  }, 1400);
  function limpiar() {
    clearTimeout(temporizador);
    document.removeEventListener('visibilitychange', cambio);
    window.removeEventListener('pagehide', limpiar);
    cancelarIntento = undefined;
  }
  function cambio() { if (document.hidden) limpiar(); }
  cancelarIntento = limpiar;
  document.addEventListener('visibilitychange', cambio);
  window.addEventListener('pagehide', limpiar);
  location.assign(destino);
});
