# Portfolio profesional de Ciro Urrustarazú

Sitio estático bilingüe (ES/EN) de un desarrollador Backend / Full-Stack, publicado con GitHub Pages en [cirola.github.io](https://cirola.github.io/).

Hilo conductor: *software donde los datos tienen que ser correctos*. Cada caso de estudio responde una pregunta y trae una demo que funciona en el navegador:

| Caso | Pregunta | Demo |
|------|----------|------|
| Tienda API | ¿Quién puede modificar los datos? | Consola de la API con roles, 200/201/204/401/403/404/422 y el formato de error del repositorio |
| SIGIV Ferretería | ¿Qué pasa cuando algo falla? | Punto de venta con log SQL de la transacción, COMMIT o ROLLBACK |
| Proof of Call | ¿Cómo se demuestra lo que pasó? | Registro commit-reveal con hash SHA-256 real, verificación y predicciones no reveladas |

## Desarrollo local

Con Node.js 24 y npm:

```sh
npm ci
npm run dev         # servidor de desarrollo
npm run check       # tipos y diagnósticos de Astro
npm run build       # sitio en dist/ + CV en PDF (ES y EN)
npm test            # Playwright sobre el build
```

`npm run build` ejecuta `astro build` y luego `scripts/pdf.mjs`, que genera `ciro-urrustarazu-cv-es.pdf` y `ciro-urrustarazu-cv-en.pdf` desde la página del CV con estilos de impresión. Localmente usa Google Chrome; en CI, el Chromium de Playwright.

Las pruebas cubren las rutas en ambos idiomas, accesibilidad WCAG 2.2 AA en modo oscuro y claro, diseño a 360, 768 y 1440 px, el cambio de idioma, el PDF, la página 404, los enlaces y los escenarios de las tres demos.

## Estructura

- `src/data/portfolio.ts`: perfil, experiencia, formación, servicios y proyectos en ambos idiomas. Es la única fuente de contenido.
- `src/components/`: páginas (`Home`, `Case`, `Resume`) y demos en `demos/`.
- `src/scripts/`: lógica de las demos (`api-console`, `pos`, `registry`) y efectos del sitio (`site`).
- `src/styles/site.css`: sistema de diseño con tema oscuro y claro, más estilos de impresión.
- `src/pages/404.astro`: página de error bilingüe.

## Publicación

En **Settings → Pages → Source** elegir **GitHub Actions**. El workflow valida los pull requests; en `main` compila, prueba y publica `dist`.
