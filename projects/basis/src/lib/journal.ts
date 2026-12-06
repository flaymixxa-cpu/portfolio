import { getCollection } from "astro:content";

export async function listArticles() {
  const articles = await getCollection("journal");
  return articles.sort((a, b) => a.data.order - b.data.order);
}
