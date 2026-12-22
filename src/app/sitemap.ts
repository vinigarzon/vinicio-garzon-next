import type { MetadataRoute } from 'next';
import portfolio from '@/data/portfolio.json';
import { getPublishedPosts } from '@/lib/blog-store';
import { SITE_URL } from '@/lib/site';

// Los posts viven en Netlify Blobs: se lee en cada petición, igual que /blog,
// para que un post nuevo aparezca en el sitemap sin redeploy.
export const dynamic = 'force-dynamic';

// Fuera a propósito: /admin, /book (privado, noindex) y las páginas estáticas
// de clase o campañas en public/ (hcb, pumpkin, student-voices, novena), todas noindex.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let published: Awaited<ReturnType<typeof getPublishedPosts>> = [];
  try {
    published = await getPublishedPosts();
  } catch {
    // Si Blobs falla, el sitemap sale igual con las páginas fijas.
  }
  const postDate = (p: (typeof published)[number]) => new Date(p.updatedAt || p.date);

  // lastmod solo donde hay una fecha real: /blog cambia cuando cambia su post
  // más reciente. Una fecha "ahora" en cada petición hace que Bing y Google
  // dejen de confiar en el lastmod del sitemap.
  const latestPost = published.length
    ? new Date(Math.max(...published.map((p) => postDate(p).getTime())))
    : undefined;

  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/portfolio`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blog`, ...(latestPost && { lastModified: latestPost }), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const projects: MetadataRoute.Sitemap = portfolio.portfolio.map((p) => ({
    url: `${SITE_URL}/portfolio/${p.id}`,
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  const posts: MetadataRoute.Sitemap = published.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: postDate(p),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...pages, ...projects, ...posts];
}
