// Modelos en enlaces.json: el primero sale destacado y los tres siguientes, debajo.
const MAX_ANTERIORES = 3;
const redes = document.querySelector('nav');

function enlaceWeb(valor) {
  const url = new URL(valor);
  if (url.protocol !== 'https:') throw new Error('El enlace debe usar HTTPS');
  return url.href;
}

function boton(red) {
  const enlace = document.createElement('a');
  enlace.href = enlaceWeb(red.url);
  enlace.dataset.nombre = red.nombre;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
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
  texto.textContent = red.texto ?? red.nombre;
  const flecha = document.createElement('b');
  flecha.setAttribute('aria-hidden', 'true');
  flecha.textContent = '↗';
  enlace.append(texto, flecha);
  return enlace;
}

function tarjeta(modelo) {
  const enlace = document.createElement('a');
  enlace.className = 'anterior';
  enlace.href = enlaceWeb(modelo.url);
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  const foto = document.createElement('img');
  foto.src = modelo.foto;
  foto.alt = '';
  const titulo = document.createElement('h3');
  titulo.textContent = modelo.titulo;
  enlace.append(foto, titulo);
  return enlace;
}

async function cargar() {
  const respuesta = await fetch('enlaces.json', {cache: 'no-cache'});
  if (!respuesta.ok) return;
  const {modelos: [destacado, ...resto], redes: lista} = await respuesta.json();
  const url = enlaceWeb(destacado.url);
  const botones = lista.map(boton);
  const tarjetas = resto.slice(0, MAX_ANTERIORES).map(tarjeta);
  const modelo = document.querySelector('.modelo');
  modelo.href = url;
  modelo.querySelector('h2').textContent = destacado.titulo;
  modelo.querySelector('img').src = destacado.foto;
  const anteriores = document.querySelector('.anteriores');
  anteriores.hidden = !tarjetas.length;
  anteriores.querySelector('div').replaceChildren(...tarjetas);
  redes.replaceChildren(...botones);
}
cargar().catch(() => { /* El HTML ya contiene todos los enlaces. */ });

const android = /Android/i.test(navigator.userAgent);
const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const enInstagram = /Instagram/i.test(navigator.userAgent);
document.querySelector('#aviso-instagram').hidden = !enInstagram;

// Clics en GoatCounter. Se escucha en main porque los botones se regeneran desde enlaces.json.
function nombreClic(enlace) {
  const esModelo = enlace.matches('.modelo, .anterior');
  // Las redes se cuentan por su nombre, aunque el botón muestre otro texto.
  const texto = esModelo ? enlace.querySelector('h2, h3').textContent
    : enlace.dataset.nombre ?? enlace.querySelector('span').textContent;
  const limpio = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {path: (esModelo ? 'modelo-' : 'red-') + limpio, title: texto};
}
function contarClic(evento) {
  const enlace = evento.target.closest('a[href]');
  if (!enlace || evento.button > 1) return;
  window.goatcounter?.count?.({...nombreClic(enlace), event: true});
}
const principal = document.querySelector('main');
principal.addEventListener('click', contarClic);
principal.addEventListener('auxclick', contarClic);

// Apertura de las apps en el móvil. Va después de contar el clic.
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
  // Instagram retiene los enlaces HTTPS: se pide a iOS que los abra en Safari, que ofrece la app si existe.
  if (ios && enInstagram && url.hostname !== 'www.instagram.com') return 'x-safari-' + url.href;
  // Para los demás destinos, iOS gestiona directamente el enlace HTTPS.
}

let cancelarIntento;
principal.addEventListener('click', evento => {
  const enlace = evento.target.closest('a[href]');
  if (!enlace || evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  cancelarIntento?.();
  // La pestaña nueva es solo para el ordenador.
  if (android || ios) enlace.removeAttribute('target');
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
