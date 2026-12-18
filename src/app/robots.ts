import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Cloudflare antepone su robots.txt administrado (bloqueo de bots de
// entrenamiento + Content-Signal). Este archivo solo agrega lo propio del
// sitio: rutas privadas y la ubicación del sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', disallow: ['/admin', '/api/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
