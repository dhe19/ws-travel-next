# Cauce

Taller de itinerarios urbanos de México. Reúne doce jornadas a pie por Oaxaca, Mérida, Puebla y Guanajuato. Cada viajero puede cambiar barrios, intereses, tiempos y paradas, consultar el plano esquemático, guardar versiones en su navegador y descargar su recorrido en texto.

## Desarrollo

Con Node.js 22 o superior, instala las dependencias con `npm ci` e inicia la aplicación con `npm run dev`.

## Publicación

`npm run build` genera un sitio estático en `out/` para un dominio propio. Para GitHub Pages en el repositorio `ws-travel-next`, usa `npm run build:pages` y publica el contenido de `out/`, incluido `.nojekyll`. Para otro subdirectorio, establece `NEXT_PUBLIC_BASE_PATH` al compilar.

Los tiempos son estimaciones editoriales. La bitácora se guarda en el dispositivo. Los créditos de las fotografías se encuentran al pie del sitio.
