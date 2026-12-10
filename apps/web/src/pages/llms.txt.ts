import type { APIRoute } from 'astro';
import { SEO_TOPICS, getSeoTopicsByCategory, type SeoTopic } from '../data/seoTopics';

const SITE_ORIGIN = 'https://sabitax.link';

function formatTopicLinks(topics: SeoTopic[]): string {
  return topics
    .map((topic) => `- [${topic.h1}](${SITE_ORIGIN}/seo/${topic.slug}): ${topic.subtitle}`)
    .join('\n');
}

export const GET: APIRoute = async () => {
  const calculators = getSeoTopicsByCategory('tax-calculator');
  const complianceGuides = getSeoTopicsByCategory('compliance-guide');
  const industryTemplates = getSeoTopicsByCategory('invoice-template');
  const stateGuides = getSeoTopicsByCategory('state-tax-guide');

  const content = `# SabiTax

> Free Nigerian invoice generator, Nigeria Tax Act (NTA) 2025 tax calculator, and NRS e-invoicing readiness toolkit for Nigerian SMEs, freelancers, and corporate suppliers. Built for zero-signup Naira invoicing with PDF export and hosted WhatsApp payment links.

## Core Statutory Rules Summary (Nigeria — 2026/2027)
- **0% Small Company CIT Exemption (NTA 2025):** Nigerian companies with annual gross turnover of ₦100,000,000 or less and total fixed assets of ₦250,000,000 or less pay 0% Company Income Tax (CIT), excluding professional service firms. Annual self-assessment returns remain due by June 30 on the Nigeria Revenue Service (NRS) Rev360 portal.
- **Withholding Tax (WHT) & Double-TIN Penalty (NTAA 2025):** Payments to suppliers without a valid Tax Identification Number (TIN) attract twice the standard WHT rate (e.g., 10% instead of 5% on consultancy/technical services). Small businesses with a valid TIN are generally exempt from WHT deduction on transactions up to ₦2,000,000 within a calendar month.
- **Value Added Tax (VAT):** Standard rate is 7.5% on taxable supplies. Small businesses below the turnover threshold are exempt, while basic food items, agricultural produce, medical/pharmaceutical products, and educational services are exempt or zero-rated.
- **NRS Merchant Buyer Solution (MBS) E-Invoicing Rollout:** Large taxpayers (> ₦5B) are live; medium taxpayers (₦1B–₦5B) enter enforcement in January 2027; small/emerging businesses (< ₦1B turnover) reach go-live on July 1, 2027.

## Core Tools & Machine-Readable Endpoints
- [SabiTax Free Nigerian Invoice Generator](${SITE_ORIGIN}/): Create NTA 2025-compliant Naira invoices with automatic VAT notes, NUBAN transfer details, PDF download, and WhatsApp links.
- [Full AI Knowledge Base (llms-full.txt)](${SITE_ORIGIN}/llms-full.txt): Complete statutory summaries, rules, checklists, and FAQs across all ${SEO_TOPICS.length} SabiTax calculators and templates.
- [XML Sitemap](${SITE_ORIGIN}/sitemap.xml): Machine-readable index of all public SabiTax pages.
- [Model Context Protocol (MCP) Server](https://api.sabitax.link/mcp): JSON-RPC endpoint allowing AI assistants to generate hosted Naira invoices and evaluate Nigerian NTA 2025 tax rules.

## Nigerian Tax Calculators (${calculators.length})
${formatTopicLinks(calculators)}

## NTA 2025 & NRS E-Invoicing Compliance Guides (${complianceGuides.length})
${formatTopicLinks(complianceGuides)}

## Nigerian Industry Invoice Templates — NGN (${industryTemplates.length})
${formatTopicLinks(industryTemplates)}

## Nigerian State & Commercial Hub Tax Guides (${stateGuides.length})
${formatTopicLinks(stateGuides)}
`.trimStart();

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
};