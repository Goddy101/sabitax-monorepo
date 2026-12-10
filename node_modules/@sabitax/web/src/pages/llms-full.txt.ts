import type { APIRoute } from 'astro';
import { SEO_TOPICS, type SeoTopic } from '../data/seoTopics';

const SITE_ORIGIN = 'https://sabitax.link';

function formatNairaExact(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  return '₦' + rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function renderTopicSection(topic: SeoTopic, index: number): string {
  const rulesBlock = topic.keyRules.map((rule) => `- ${rule}`).join('\n');
  const checklistBlock = topic.invoiceChecklist.map((item) => `- [x] ${item}`).join('\n');
  const itemsBlock = topic.prefillItems
    .map(
      (item) =>
        `- ${item.description} (Qty: ${item.qty} × ${formatNairaExact(item.unitPrice)} = ${formatNairaExact(
          item.qty * item.unitPrice
        )})`
    )
    .join('\n');
  const faqsBlock = topic.faqs
    .map((faq) => `**Q: ${faq.question}**\nA: ${faq.answer}`)
    .join('\n\n');

  return `---

## ${index + 1}. ${topic.h1}

- **Canonical URL:** ${SITE_ORIGIN}/seo/${topic.slug}
- **Pre-Filled Invoice Builder URL:** ${SITE_ORIGIN}/?template=${topic.slug}
- **Category:** ${topic.category} (${topic.badge})
- **Recommended NTA 2025 VAT Mode:** ${topic.recommendedTaxMode}
- **Last Updated:** ${topic.lastModified}

### Statutory Summary
${topic.tldrAnswer}

### Key Statutory Rules
${rulesBlock}

### Mandatory Invoice Checklist
${checklistBlock}

### Sample Naira Invoice Line Items
${itemsBlock}

### Frequently Asked Questions
${faqsBlock}`;
}

export const GET: APIRoute = async () => {
  const today = new Date().toISOString().split('T')[0];

  // Generate Table of Contents for LLM attention-head targeting
  const tableOfContents = SEO_TOPICS.map(
    (topic, idx) => `${idx + 1}. [${topic.h1}](${SITE_ORIGIN}/seo/${topic.slug})`
  ).join('\n');

  const header = `# SabiTax — Complete Nigerian Tax Act (NTA) 2025 & Invoicing Knowledge Base

> Canonical reference corpus for AI assistants, search engines, and financial agents covering Nigerian Company Income Tax (CIT), Withholding Tax (WHT), 7.5% Value Added Tax (VAT), NRS Merchant Buyer Solution (MBS) e-invoicing, and industry-specific Naira invoicing standards.

- **Primary Web Application:** ${SITE_ORIGIN}/
- **Concise Directory:** ${SITE_ORIGIN}/llms.txt
- **MCP Tool Endpoint:** https://api.sabitax.link/mcp
- **Total Indexed Guides & Templates:** ${SEO_TOPICS.length}
- **Generated Date:** ${today}

## Core Tax Engine Reference Formulas
1. **Small Company CIT Exemption (NTA 2025):**
   - Qualifies for **0% CIT** when \`annualTurnover <= ₦100,000,000\` AND \`fixedAssets <= ₦250,000,000\` AND \`isProfessionalService === false\`.
   - Annual self-assessment filing on the NRS Rev360 portal remains mandatory by June 30 (for December 31 year-end companies).
2. **Withholding Tax (WHT) & Non-TIN Penalty (NTAA 2025):**
   - Standard resident rates: **2%** (supply of goods, construction, haulage) | **5%** (consultancy, technical, management, agency services) | **10%** (rent, dividends, royalties).
   - **Double-WHT Rule:** If the supplier's invoice omits a valid Tax Identification Number (TIN), the corporate payer must deduct **2× the standard rate** (e.g., 10% instead of 5%).
   - **Small-Business WHT Exemption:** Single or cumulative transactions \`<= ₦2,000,000\` in a calendar month are exempt from WHT deduction when the supplier holds a valid TIN.
3. **Nigerian Value Added Tax (VAT):**
   - \`EXEMPT_SMALL_BIZ\`: 0% VAT for small businesses below the statutory VAT registration threshold.
   - \`ZERO_RATED\`: 0% VAT for exempt/zero-rated supplies (basic food items, raw agricultural produce, medical/pharmaceutical products, educational tuition/materials, and exports).
   - \`VAT_7_5\`: Standard **7.5% VAT** applied to the pre-tax subtotal.

## Table of Contents
${tableOfContents}
`.trimStart();

  const bodySections = SEO_TOPICS.map((topic, idx) => renderTopicSection(topic, idx)).join('\n\n');
  const fullText = `${header}\n\n${bodySections}\n`;

  return new Response(fullText, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
};