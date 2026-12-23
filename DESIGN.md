---
name: labjp.xyz blog
colors:
  dark:
    background: "#0f141a"
    foreground: "#d9e0e8"
    card: "#151b23"
    muted: "#1c232c"
    muted-foreground: "#97a2af"
    border: "#252d37"
    primary: "#60c78f"
  light:
    background: "#fcfcfd"
    foreground: "#1a222e"
    card: "#ffffff"
    muted: "#f0f2f5"
    muted-foreground: "#545f6d"
    border: "#d8dde4"
    primary: "#176942"
typography:
  sans: Inter Variable
  mono: JetBrains Mono
rounded:
  md: 0.5rem
---

# Diseño del blog

## Overview

El blog es una bitácora: el cuaderno de alguien que trabaja con Kubernetes y
OpenShift y cuenta lo que aprende. La página se aparta para dejar leer. Lo que
la identifica es la fecha al margen de cada entrada, y poco más.

Los valores reales viven en `src/styles/global.css`; si cambian ahí, cambian
también aquí y en los `theme-color` de `src/layouts/BaseLayout.astro`.

## Colors

- El verde (`primary`) marca sólo lo que se puede pulsar o dónde está el
  lector: enlaces, botón principal, página actual, progreso. No se usa para
  títulos, viñetas ni decoración.
- Los temas (Kubernetes, IA…) no tienen color ni icono propio.
- Todo texto cumple AA (4.5:1) en ambos temas. El verde claro no sirve sobre
  fondo claro: por eso cada tema tiene el suyo.

## Typography

- Artículo: 17 px, interlineado 1.75, columna de 44rem como máximo.
- Listados y texto secundario: 16 px. Fechas y navegación: 14 px. Nada menor
  salvo la cabecera de los bloques de código.
- Títulos en peso 600. Monoespaciada sólo para código y para el `>_` del logo.
- Sin mayúsculas forzadas ni prefijos como `##` delante de los títulos.

## Layout

- Un contenedor de 64rem para todo, alineado a la izquierda.
- Una barra de navegación. Los temas aparecen en la portada, el archivo y las
  páginas de tema, no en los artículos.
- Una imagen por página: la del artículo destacado o la del propio artículo.
  Los listados son de texto.
- Las entradas se separan con espacio, no con líneas ni tarjetas.

## Elevation & Depth

Sin sombras ni degradados. Sólo los menús y modales se elevan sobre la página.

## Components

- `PostCardHorizontal`: fila de la bitácora. La usan todos los listados.
- `TopicNav`: temas en una línea de texto; el actual, subrayado.
- Me gusta, comentarios y compartir viven dentro del artículo, no en listados.

## Do's and Don'ts

- Antes de añadir un elemento, comprobar qué puede quitarse.
- Fechas absolutas: el sitio es estático y un «hace 3 días» se queda congelado.
- Mantener foco visible, objetivos táctiles cómodos y `prefers-reduced-motion`.
