/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.viniciogarzon.com',
      },
      {
        protocol: 'https',
        hostname: 'viniciogarzon.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
    ],
  },
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  poweredByHeader: false,

  // Módulo privado de reservas (/book): se comparte por link directo y nunca
  // debe aparecer en buscadores. El metadata robots de /book/layout.tsx cubre el
  // HTML; esto lo refuerza a nivel de cabecera HTTP, también en las APIs.
  async headers() {
    return [
      {
        source: '/book/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/book',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/api/book/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Presentación de clase (ART 205, NCC) servida como estático desde public/hcb.
      // Se comparte por link directo; fuera de buscadores.
      {
        source: '/hcb/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      // Página temporal del concurso de calabazas (oct-nov 2026), estática en public/pumpkin.
      // Destino del anuncio de Meta; fuera de buscadores.
      {
        source: '/pumpkin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      // Historia web de clase (Digital Media Writing, NCC): Student Voices / ELI, estática en public/student-voices.
      {
        source: '/student-voices/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      // Novena de Navidad en familia (día 7), presentación estática en public/novena. Solo por link directo.
      {
        source: '/novena/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
    ];
  },

  // /hcb -> public/hcb/index.html (rutas relativas de css/js/img intactas).
  async redirects() {
    // Posts del WordPress anterior: vivían en la raíz (/slug/) y Google aún los
    // tiene registrados. 301 a su URL actual en /blog para no perder enlaces.
    const legacyPosts = [
      'loyalty-without-apps-or-banks-the-latin-american-model-that-works-where-big-brands-fail',
      'unlocking-business-opportunities-in-latin-america-through-gamification-in-2025',
      'harnessing-data-driven-insights-the-evolution-of-loyalty-programs-in-latin-america-by-2025',
      'never-stop-embracing-failure-and-fueling-success',
    ];
    const legacy = legacyPosts.flatMap((slug) => [
      { source: `/${slug}`, destination: `/blog/${slug}`, permanent: true },
      { source: `/${slug}/feed`, destination: `/blog/${slug}`, permanent: true },
    ]);

    return [
      ...legacy,
      { source: '/feed', destination: '/blog', permanent: true },
      { source: '/hcb', destination: '/hcb/index.html', permanent: false },
      { source: '/pumpkin', destination: '/pumpkin/index.html', permanent: false },
      { source: '/student-voices', destination: '/student-voices/index.html', permanent: false },
      { source: '/novena', destination: '/novena/index.html', permanent: false },
    ];
  },
};

module.exports = nextConfig;
