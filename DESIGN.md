---
name: labjp.xyz blog
colors:
  dark:
    background: "#0a0e14"
    foreground: "#dae2ec"
    card: "#19232e"
    muted: "#0d141c"
    muted-foreground: "#8c97a6"
    border: "#1a2533"
    primary: "#21c45d"
  light:
    background: "#f3f5f7"
    foreground: "#0f1729"
    card: "#ffffff"
    muted: "#eaf0f6"
    muted-foreground: "#566376"
    border: "#89a2c2"
    primary: "#21c45d"
typography:
  sans: Inter Variable
  mono: JetBrains Mono
rounded:
  sm: 0.375rem
  md: 0.5rem
  lg: 0.75rem
---

# Diseño del blog

## Overview

Blog técnico con aire de terminal: fondo azul casi negro, acento verde y el `>_`
del logo. El tema «bitácora» de diciembre de 2026 se probó y se descartó: se
prefirió este, con imágenes y temas a la vista.

Los valores reales viven en `src/styles/global.css`; si cambian ahí, cambian
también aquí y en los `theme-color` de `src/layouts/BaseLayout.astro`.

## Colors

- El verde (`primary`) marca acciones, enlaces y la página actual.
- Cada tema (Kubernetes, IA…) tiene color e icono propios, definidos en
  `src/lib/categories.ts`. Su nombre visible sale de las traducciones `cat.*`.

## Layout

- Cabecera con navegación, buscador, tema, idioma y suscripción; debajo, la
  barra de temas.
- Portada: artículo destacado con imagen grande y listado en una sola columna.
- Archivo y temas: listado con miniaturas y barra lateral de más vistos.

## Components

- `PostCardHorizontal`: fila con miniatura, fecha y acciones sociales.
- `FeaturedPost`: entrada destacada del archivo y de cada tema.
- `ArticleTabs`: ordena el archivo por fecha o por visitas reales.

## Do's and Don'ts

- Fechas absolutas: el sitio es estático y un «hace 3 días» se queda congelado.
- Sin desbordes a lo ancho en móvil: `scripts/smoke-test.mjs` lo comprueba.
- Mantener foco visible y `prefers-reduced-motion`.
