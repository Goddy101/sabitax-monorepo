import type { APIRoute } from 'astro';
import { SEO_TOPICS } from '../data/seoTopics';

const SITE_ORIGIN = 'https://sabitax.link';

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const today = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { loc: `${SITE_ORIGIN}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/llms.txt`, lastmod: today, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_ORIGIN}/llms-full.txt`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
  ];

  const topicUrls = SEO_TOPICS.map((topic) => ({
    loc: `${SITE_ORIGIN}/seo/${topic.slug}`,
    lastmod: topic.lastModified || today,
    changefreq: 'monthly',
    priority: '0.85',
  }));

  const allEntries = [...staticUrls, ...topicUrls]
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allEntries}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
};