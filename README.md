# Portfolio profesional de Ciro Urrustarazú

Web estática bilingüe de un desarrollador Backend / Full-Stack, con tres casos de estudio, CV imprimible y enlaces de contacto. Publicación con GitHub Pages en [cirola.github.io](https://cirola.github.io/).

## Desarrollo local

Con Node.js 24 y npm:

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

Después de compilar, `npm test` comprueba las diez rutas en español e inglés, el cambio de idioma por teclado, el diseño a 360 y 1440 px, reglas automáticas de accesibilidad y los seis ejemplos de proyectos. Para la prueba local se usa Google Chrome. El workflow instala Chromium y ejecuta estas pruebas antes de publicar. Las demos funcionan con datos ficticios dentro del navegador.

- `src/data/portfolio.ts` reúne el perfil, la experiencia y la información de los proyectos en español e inglés.
- `src/components/` contiene las páginas. El diseño vive en `src/styles/site.css`.
- La URL canónica, el sitemap y robots.txt toman el dominio de `site` en `astro.config.mjs`.
- El CV se puede guardar como PDF desde el diálogo de impresión del navegador.

## Publicación

Configurar **Settings → Pages → Source → GitHub Actions**. El workflow valida los pull requests. En `main` compila y publica el contenido de `dist`. El código y la web pueden mantenerse en GitHub Free con un repositorio público y la dirección provista por Pages.
