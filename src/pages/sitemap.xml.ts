import type { APIRoute } from "astro";
import { languages, projects, route } from "../data/portfolio";

export const GET: APIRoute = ({ site }) => {
  const paths = ["", "cv", ...projects.map((project) => `proyectos/${project.id}`)];
  const entries = languages.flatMap((language) =>
    paths.map((path) => `<url><loc>${new URL(route(language, path), site).href}</loc></url>`),
  );
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`;
  return new Response(sitemap, { headers: { "Content-Type": "application/xml" } });
};
