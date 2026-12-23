# Enlaces de @ismii_es

Abre una terminal en esta carpeta y ejecuta `python3 -m http.server 8000 --bind 127.0.0.1`. Visita http://127.0.0.1:8000 para revisar la página.

## Cambiar el modelo o las redes

Edita `enlaces.json`. En `destacado`, cambia el título, la llamada a la acción, la URL de MakerWorld y la ruta de la foto. Puedes guardar nuevas fotos comprimidas en `img/`. La lista `redes` controla el orden de los botones. En móviles, el botón de YouTube intenta abrir esa misma ruta en la app.

Con JavaScript desactivado o si falla la carga del JSON, se muestran los enlaces de reserva escritos en `index.html`. Actualiza esa copia si quieres cambiar también la versión de reserva. La tarjeta para compartir usa `img/compartir.jpg`.

## Publicación

Con el visto bueno de Ismii, comprueba la cuenta activa mediante `gh api user --jq .login`. Debe ser `1smii`. Revisa los archivos, crea el repositorio público `1smii/ismii-links`, sube la rama `main` y selecciona esa rama y la raíz en Settings → Pages → Deploy from a branch. La dirección prevista es https://1smii.github.io/ismii-links/.

Abre la página desde Instagram y TikTok en el Pixel 9 Pro y en un iPhone. Comprueba el botón de YouTube tanto con la app disponible como sin ella, y vuelve atrás tras abrirla para comprobar que la web no te redirige otra vez.
