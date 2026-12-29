const redes = document.querySelector('nav');

function enlaceWeb(valor) {
  const url = new URL(valor);
  if (url.protocol !== 'https:') throw new Error('El enlace debe usar HTTPS');
  return url.href;
}

function boton(red) {
  const enlace = document.createElement('a');
  enlace.href = enlaceWeb(red.url);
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

const enInstagram = /Instagram/i.test(navigator.userAgent);
document.querySelector('#aviso-instagram').hidden = !enInstagram;

// Clics en GoatCounter. Se escucha en main porque los botones se regeneran desde enlaces.json.
function nombreClic(enlace) {
  const esModelo = enlace.matches('.modelo');
  const texto = enlace.querySelector(esModelo ? 'h2' : 'span').textContent;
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
