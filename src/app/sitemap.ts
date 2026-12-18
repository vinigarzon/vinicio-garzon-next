import type { MetadataRoute } from 'next';
import portfolio from '@/data/portfolio.json';
import { getPublishedPosts } from '@/lib/blog-store';
import { SITE_URL } from '@/lib/site';

// Los posts viven en Netlify Blobs: se lee en cada petición, igual que /blog,
// para que un post nuevo aparezca en el sitemap sin redeploy.
export const dynamic = 'force-dynamic';

// Fuera a propósito: /admin, /book (privado, noindex) y las páginas estáticas
// de clase o campañas en public/ (hcb, pumpkin, student-voices), todas noindex.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/portfolio`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const projects: MetadataRoute.Sitemap = portfolio.portfolio.map((p) => ({
    url: `${SITE_URL}/portfolio/${p.id}`,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  let posts: MetadataRoute.Sitemap = [];
  try {
    posts = (await getPublishedPosts()).map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.updatedAt || p.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    }));
  } catch {
    // Si Blobs falla, el sitemap sale igual con las páginas fijas.
  }

  return [...pages, ...projects, ...posts];
}
