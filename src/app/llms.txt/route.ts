import portfolio from '@/data/portfolio.json';
import { getPublishedPosts } from '@/lib/blog-store';
import { SITE_URL } from '@/lib/site';

// /llms.txt — resumen del sitio en Markdown para asistentes de IA (llmstxt.org).
// Se genera en cada petición para que los posts nuevos entren solos.
export const dynamic = 'force-dynamic';

export async function GET() {
  const lines: string[] = [
    '# Vinicio Garzón Castrillón',
    '',
    '> Personal and professional profile of Vinicio Garzón Castrillón. Professional background in loyalty, rewards and e-learning programs across Latin America. Currently pursuing academic studies in Sport Management at North Central College.',
    '',
    '## Main pages',
    '',
    `- [Home](${SITE_URL}/): Profile, professional experience, education, services, skills and testimonials`,
    `- [Portfolio](${SITE_URL}/portfolio): Loyalty, rewards, e-learning and training projects`,
    `- [Blog](${SITE_URL}/blog): Articles on loyalty programs, gamification, data and leadership in Latin America`,
    '',
    '## Portfolio',
    '',
    ...portfolio.portfolio.map(
      (p: any) => `- [${p.title}](${SITE_URL}/portfolio/${p.id}): ${p.category}. ${p.description}`,
    ),
  ];

  try {
    const posts = await getPublishedPosts();
    if (posts.length) {
      lines.push('', '## Blog posts', '');
      for (const p of posts) {
        const summary = (p.seoDescription || p.excerpt || '').replace(/\s+/g, ' ').trim();
        lines.push(`- [${p.title}](${SITE_URL}/blog/${p.slug})${summary ? `: ${summary}` : ''}`);
      }
    }
  } catch {
    // Sin Blobs, el archivo sale igual con las páginas fijas.
  }

  lines.push(
    '',
    '## Optional',
    '',
    `- [Privacy Policy](${SITE_URL}/privacy)`,
    `- [Terms](${SITE_URL}/terms)`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
}
