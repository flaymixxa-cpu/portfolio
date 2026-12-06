import type { APIRoute } from "astro";
import { routes } from "../lib/site";
import { listArticles } from "../lib/journal";
import { listProjects } from "../lib/projects";

export const GET: APIRoute = async ({ site }) => {
  const [projects, articles] = await Promise.all([
    listProjects(),
    listArticles(),
  ]);
  const paths = [
    ...routes,
    ...projects.map(({ id }) => `/projects/${id}/`),
    ...articles.map(({ id }) => `/journal/${id}/`),
  ];
  const entries = site
    ? paths.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`)
    : [];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
      },
    },
  );
};
