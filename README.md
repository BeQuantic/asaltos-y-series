# Asaltos y series

App web para seguir entrenamientos de MMA y fuerza: rutinas, temporizador, calorías aproximadas y estadísticas por músculo. No necesita compilarse ni tiene dependencias.

## Instalar en el móvil

Abre la página publicada con GitHub Pages y:

- **Android (Chrome):** menú, «Instalar aplicación».
- **iPhone (Safari):** Compartir, «Añadir a pantalla de inicio».

Después funciona sin conexión. Los datos se guardan solo en el dispositivo; en Ajustes se puede guardar y recuperar una copia.

## Código

- `data.js`: ejercicios, plantillas y dibujo del cuerpo
- `anim.js`: muñeco animado de los movimientos
- `calc.js`: duración, calorías y reparto del trabajo
- `store.js`: guardado de datos
- `app.js`: pantallas y temporizador
- `sw.js`: uso sin conexión. Cambia `VERSION` con cada actualización para que los móviles la reciban.
