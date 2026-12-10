import { Hono } from 'hono';
import { createInvoiceSchema } from '@sabitax/schema';
import { calculateVat, calculateWht, isSmallCompanyExempt } from '@sabitax/tax-engine';
import { invoices } from '@sabitax/database';
import { createDb, findOrCreateMerchant, generateShortSlug, type WorkerEnv } from '../lib/db';
import type { StoredInvoicePayload } from './invoices';

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const SERVER_INFO = {
  name: 'sabitax-mcp',
  version: '1.0.0',
  title: 'SabiTax Nigerian Tax & Invoice Engine',
  description:
    'Generate NTA 2025-compliant Nigerian Naira invoices with hosted WhatsApp links and evaluate CIT, WHT, and 7.5% VAT obligations.',
};

const SUPPORTED_PROTOCOL_VERSIONS = ['2026-07-28', '2025-11-25', '2025-03-26'];

const MCP_TOOLS = [
  {
    name: 'create_nigerian_invoice',
    description:
      'Creates a hosted, NTA 2025-compliant Nigerian Naira (NGN) invoice in SabiTax, saves it to Cloudflare D1, and returns a shareable buyer link (sabitax.link/i/<slug>) plus formatted WhatsApp payment text.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['businessName', 'clientName', 'items'],
      properties: {
        businessName: {
          type: 'string',
          description: 'Registered Nigerian business name or freelancer name (sender).',
        },
        taxId: {
          type: 'string',
          description:
            'Optional 13-digit NRS Tax Identification Number (TIN). Omitting a TIN warns about doubled Withholding Tax.',
        },
        businessPhone: {
          type: 'string',
          description: 'Optional Nigerian phone/WhatsApp number of the sender.',
        },
        bankName: {
          type: 'string',
          description: 'Nigerian bank name for transfer settlement (e.g. GTBank, Access Bank, Moniepoint MFB).',
        },
        accountNumber: {
          type: 'string',
          description: '10-digit Nigerian bank account number (NUBAN).',
        },
        accountName: {
          type: 'string',
          description: 'Bank account name (defaults to businessName if omitted).',
        },
        clientName: {
          type: 'string',
          description: 'Name of the buyer, client, or corporate organization being billed.',
        },
        invoiceNumber: {
          type: 'string',
          description: 'Optional custom invoice number (e.g. INV-2026-014). Auto-generated if omitted.',
        },
        dueDate: {
          type: 'string',
          description: 'Optional payment due date formatted as YYYY-MM-DD.',
        },
        taxMode: {
          type: 'string',
          enum: ['EXEMPT_SMALL_BIZ', 'VAT_7_5', 'ZERO_RATED'],
          default: 'EXEMPT_SMALL_BIZ',
          description:
            'EXEMPT_SMALL_BIZ (0% VAT for small businesses <= ₦100M), VAT_7_5 (+7.5% standard Nigerian VAT), or ZERO_RATED (0% VAT for exports/food/medical/education).',
        },
        items: {
          type: 'array',
          minItems: 1,
          description: 'Line items billed on the invoice.',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['description', 'qty', 'unitPrice'],
            properties: {
              description: { type: 'string', description: 'Item or service description.' },
              qty: { type: 'number', description: 'Quantity (must be > 0).' },
              unitPrice: { type: 'number', description: 'Unit price in Nigerian Naira (₦).' },
            },
          },
        },
      },
    },
  },
  {
    name: 'check_nta_2025_tax',
    description:
      'Evaluates Nigerian Company Income Tax (0% small-company exemption under NTA 2025) and Withholding Tax (WHT) deductions including the doubled non-TIN rate and ₦2M monthly small-business exemption.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['annualTurnover'],
      properties: {
        annualTurnover: {
          type: 'number',
          description: 'Annual gross business turnover in Nigerian Naira (₦).',
        },
        fixedAssets: {
          type: 'number',
          default: 20000000,
          description: 'Total fixed assets value in Naira (₦). Threshold is ₦250,000,000.',
        },
        isProfessionalService: {
          type: 'boolean',
          default: false,
          description:
            'True if the company provides regulated professional services (legal, accounting, consulting, medical), which are excluded from the 0% CIT exemption.',
        },
        invoiceSubtotal: {
          type: 'number',
          description: 'Optional pre-VAT invoice subtotal in Naira (₦) to compute exact WHT deduction.',
        },
        baseWhtRate: {
          type: 'number',
          default: 0.05,
          description: 'Standard resident WHT decimal rate (e.g. 0.02 for goods/construction, 0.05 for consultancy/services).',
        },
        hasTin: {
          type: 'boolean',
          default: true,
          description: 'Whether the supplier displays a valid TIN on the invoice (false doubles WHT).',
        },
      },
    },
  },
  {
    name: 'calculate_nigerian_vat',
    description:
      'Calculates 7.5% Nigerian Value Added Tax (VAT), supporting either adding 7.5% VAT to a net subtotal or extracting 7.5% VAT from a VAT-inclusive gross amount.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['amount'],
      properties: {
        amount: {
          type: 'number',
          description: 'Amount in Nigerian Naira (₦).',
        },
        mode: {
          type: 'string',
          enum: ['ADD_VAT', 'EXTRACT_VAT'],
          default: 'ADD_VAT',
          description: 'ADD_VAT adds 7.5% to net amount; EXTRACT_VAT extracts 7.5% from a gross VAT-inclusive amount.',
        },
      },
    },
  },
];

const MCP_RESOURCES = [
  {
    uri: 'sabitax://rules/nta-2025-summary',
    name: 'Nigeria Tax Act (NTA) 2025 Quick Reference',
    description: 'Statutory thresholds for 0% CIT, 7.5% VAT, WHT double-TIN penalties, and NRS e-invoicing dates.',
    mimeType: 'text/markdown',
  },
];

const NTA_2025_RESOURCE_TEXT = `# Nigeria Tax Act (NTA) 2025 & NRS E-Invoicing Reference
- **0% Small Company CIT:** Annual gross turnover <= ₦100,000,000 AND fixed assets <= ₦250,000,000 AND not providing professional services. Annual returns remain due by June 30 on NRS Rev360.
- **Withholding Tax (WHT):** Standard resident rates are 2% (goods/construction/haulage) and 5% (consultancy/technical/agency). Omitting a valid TIN doubles the WHT deduction rate. Small businesses with a valid TIN are exempt on transactions <= ₦2,000,000 in a calendar month.
- **7.5% VAT:** Small businesses below the turnover threshold are exempt. Basic food, raw agricultural produce, medical/pharmaceuticals, educational tuition, and exports are exempt/zero-rated.
- **NRS E-Invoicing Rollout:** Large taxpayers (> ₦5B) are live; medium taxpayers (₦1B–₦5B) start January 2027; small/emerging businesses (< ₦1B) go live July 1, 2027.`;

function formatNaira(amount: number): string {
  return '₦' + Number(amount || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function jsonRpcSuccess(id: string | number | null, result: unknown) {
  return { jsonrpc: '2.0', id, result };
}

function jsonRpcError(id: string | number | null, code: number, message: string, data?: unknown) {
  return {
    jsonrpc: '2.0',
    id,
    error: data !== undefined ? { code, message, data } : { code, message },
  };
}

export const mcpRoutes = new Hono<{ Bindings: WorkerEnv }>();

/**
 * GET /mcp
 * Per Streamable HTTP spec: return 405 if client attempts legacy SSE stream on GET,
 * or lightweight discovery metadata for browser/HTTP probes.
 */
mcpRoutes.get('/', (c) => {
  const accept = c.req.header('accept') || '';
  if (accept.includes('text/event-stream')) {
    c.header('Allow', 'POST, OPTIONS');
    return c.json({ error: 'Stateless Streamable HTTP server: use POST for JSON-RPC messages.' }, 405);
  }
  return c.json({
    protocol: 'mcp',
    transport: 'streamable-http',
    stateless: true,
    supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
    serverInfo: SERVER_INFO,
    tools: MCP_TOOLS.map((t) => t.name),
  });
});

/**
 * POST /mcp
 * Handles stateless Streamable HTTP JSON-RPC 2.0 requests and notifications.
 */
mcpRoutes.post('/', async (c) => {
  let body: JsonRpcRequest;
  try {
    body = (await c.req.json()) as JsonRpcRequest;
  } catch {
    return c.json(jsonRpcError(null, -32700, 'Parse error: invalid JSON'), 400);
  }

  if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
    return c.json(jsonRpcError(body?.id ?? null, -32600, 'Invalid Request: expected JSON-RPC 2.0 object'), 400);
  }

  // JSON-RPC notifications omit `id` -> per Streamable HTTP spec, return 202 Accepted with empty body
  const isNotification = body.id === undefined || body.id === null;
  if (isNotification) {
    return c.body(null, 202);
  }

  const reqId = body.id!;
  const params = body.params || {};

  // 1. Handshake & Stateless Discovery (MCP 2025-11-25 + 2026-07-28)
  if (body.method === 'initialize' || body.method === 'server/discover') {
    const requestedVersion = typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-11-25';
    const negotiatedVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion)
      ? requestedVersion
      : '2025-11-25';

    return c.json(
      jsonRpcSuccess(reqId, {
        protocolVersion: negotiatedVersion,
        supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: SERVER_INFO,
      })
    );
  }

  if (body.method === 'ping') {
    return c.json(jsonRpcSuccess(reqId, {}));
  }

  // 2. Resources
  if (body.method === 'resources/list') {
    return c.json(jsonRpcSuccess(reqId, { resources: MCP_RESOURCES }));
  }

  if (body.method === 'resources/read') {
    const uri = typeof params.uri === 'string' ? params.uri : '';
    if (uri !== 'sabitax://rules/nta-2025-summary') {
      return c.json(jsonRpcError(reqId, -32602, `Unknown resource URI: ${uri}`), 404);
    }
    return c.json(
      jsonRpcSuccess(reqId, {
        contents: [
          {
            uri,
            mimeType: 'text/markdown',
            text: NTA_2025_RESOURCE_TEXT,
          },
        ],
      })
    );
  }

  // 3. Tools List
  if (body.method === 'tools/list') {
    return c.json(jsonRpcSuccess(reqId, { tools: MCP_TOOLS }));
  }

  // 4. Tool Execution
  if (body.method === 'tools/call') {
    const toolName = typeof params.name === 'string' ? params.name : '';
    const args = (params.arguments as Record<string, unknown>) || {};

    // Tool A: Create Real D1-Persisted Nigerian Invoice
    if (toolName === 'create_nigerian_invoice') {
      const defaultInvNum = `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      const parsed = createInvoiceSchema.safeParse({
        ...args,
        invoiceNumber: typeof args.invoiceNumber === 'string' && args.invoiceNumber.trim()
          ? args.invoiceNumber
          : defaultInvNum,
      });

      if (!parsed.success) {
        return c.json(
          jsonRpcSuccess(reqId, {
            isError: true,
            content: [
              {
                type: 'text',
                text: `Invalid invoice inputs: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
              },
            ],
          })
        );
      }

      const data = parsed.data;
      const db = createDb(c.env.DB);

      const subtotal = Number(
        data.items
          .reduce((sum, item) => sum + Number((item.qty * item.unitPrice).toFixed(2)), 0)
          .toFixed(2)
      );
      const vatAmount = calculateVat(subtotal, data.taxMode);
      const total = Number((subtotal + vatAmount).toFixed(2));

      try {
        const merchantId = await findOrCreateMerchant(db, {
          businessName: data.businessName,
          taxId: data.taxId,
        });

        const payloadSnapshot: StoredInvoicePayload = {
          businessName: data.businessName,
          taxId: data.taxId,
          businessPhone: data.businessPhone,
          bankName: data.bankName,
          accountNumber: data.accountNumber,
          accountName: data.accountName || data.businessName,
          dueDate: data.dueDate,
          items: data.items,
        };

        const serializedPayload = JSON.stringify(payloadSnapshot);
        let slug = '';

        for (let attempt = 0; attempt < 4; attempt++) {
          const candidate = generateShortSlug(7);
          try {
            await db.insert(invoices).values({
              id: candidate,
              merchantId,
              invoiceNumber: data.invoiceNumber,
              clientName: data.clientName,
              subtotal,
              vatAmount,
              total,
              taxMode: data.taxMode,
              viewCount: 0,
              payload: serializedPayload,
            });
            slug = candidate;
            break;
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            if (!/unique|primary key|constraint/i.test(msg) || attempt === 3) throw err;
          }
        }

        const hostedUrl = `https://sabitax.link/i/${slug}`;
        const tinNotice = data.taxId
          ? `NRS TIN included (${data.taxId}) — protects against doubled Withholding Tax.`
          : 'Note: No TIN was supplied. Corporate buyers may deduct double Withholding Tax (e.g. 10% instead of 5%) under NTAA 2025.';

        const bankText =
          data.bankName && data.accountNumber
            ? `\nPay To: ${data.bankName} — ${data.accountNumber} (${data.accountName || data.businessName})`
            : '';

        const whatsappText = [
          `*INVOICE ${data.invoiceNumber}*`,
          `From: *${data.businessName}*`,
          `To: ${data.clientName}`,
          `Total Due: *${formatNaira(total)}*`,
          bankText,
          `\n*View & Download PDF:* ${hostedUrl}`,
        ]
          .filter(Boolean)
          .join('\n');

        return c.json(
          jsonRpcSuccess(reqId, {
            content: [
              {
                type: 'text',
                text: [
                  `Created hosted Nigerian invoice **${data.invoiceNumber}** for **${data.clientName}**.`,
                  `- **Hosted Buyer Link (PDF & One-Tap NUBAN Copy):** ${hostedUrl}`,
                  `- **Subtotal:** ${formatNaira(subtotal)}`,
                  `- **VAT (${data.taxMode}):** ${formatNaira(vatAmount)}`,
                  `- **Total Due:** ${formatNaira(total)}`,
                  `- **Compliance Check:** ${tinNotice}`,
                  `\n### Ready-to-Send WhatsApp Message\n\`\`\`\n${whatsappText}\n\`\`\``,
                ].join('\n'),
              },
            ],
            structuredContent: {
              slug,
              hostedUrl,
              invoiceNumber: data.invoiceNumber,
              businessName: data.businessName,
              clientName: data.clientName,
              subtotal,
              vatAmount,
              total,
              taxMode: data.taxMode,
              hasTin: Boolean(data.taxId),
            },
          })
        );
      } catch (err) {
        console.error('MCP create_nigerian_invoice D1 error:', err);
        return c.json(
          jsonRpcSuccess(reqId, {
            isError: true,
            content: [{ type: 'text', text: 'Database error while creating invoice. Please retry.' }],
          })
        );
      }
    }

    // Tool B: Check NTA 2025 CIT Exemption & WHT
    if (toolName === 'check_nta_2025_tax') {
      const annualTurnover = Math.max(0, Number(args.annualTurnover) || 0);
      const fixedAssets = args.fixedAssets !== undefined ? Math.max(0, Number(args.fixedAssets) || 0) : 20_000_000;
      const isProfessionalService = Boolean(args.isProfessionalService);
      const exempt = isSmallCompanyExempt({ annualTurnover, fixedAssets, isProfessionalService });

      const lines = [
        `### NTA 2025 Corporate Tax Assessment`,
        `- **Annual Turnover:** ${formatNaira(annualTurnover)} (Small-company cap: ₦100,000,000.00)`,
        `- **Fixed Assets:** ${formatNaira(fixedAssets)} (Small-company cap: ₦250,000,000.00)`,
        `- **Professional Service Firm:** ${isProfessionalService ? 'Yes (Excluded from 0% CIT)' : 'No'}`,
        `- **CIT Status:** ${exempt ? '**0% CIT Small Company Exempt** (annual June 30 return filing still required)' : '**Standard Assessable CIT Applies**'}`,
      ];

      let whtSummary: Record<string, unknown> | undefined;
      if (args.invoiceSubtotal !== undefined && Number(args.invoiceSubtotal) > 0) {
        const subtotal = Number(args.invoiceSubtotal);
        const baseRate = Number(args.baseWhtRate) || 0.05;
        const hasTin = args.hasTin !== false;
        const wht = calculateWht(subtotal, baseRate, hasTin);
        const netCash = Number((subtotal - wht.whtAmount).toFixed(2));

        whtSummary = {
          subtotal,
          effectiveWhtRate: wht.rateApplied,
          doubledDueToMissingTin: wht.doubled,
          whtDeducted: wht.whtAmount,
          netCashPayable: netCash,
        };

        lines.push(
          `\n### Withholding Tax (WHT) Breakdown`,
          `- **Applied WHT Rate:** ${(wht.rateApplied * 100).toFixed(1)}%${wht.doubled ? ' (Doubled because supplier TIN is missing)' : ''}`,
          `- **WHT Deducted:** ${formatNaira(wht.whtAmount)}`,
          `- **Net Cash Receivable:** ${formatNaira(netCash)}`
        );
      }

      return c.json(
        jsonRpcSuccess(reqId, {
          content: [{ type: 'text', text: lines.join('\n') }],
          structuredContent: {
            citExempt: exempt,
            annualTurnover,
            fixedAssets,
            isProfessionalService,
            wht: whtSummary,
          },
        })
      );
    }

    // Tool C: Calculate Nigerian 7.5% VAT
    if (toolName === 'calculate_nigerian_vat') {
      const amount = Math.max(0, Number(args.amount) || 0);
      const mode = args.mode === 'EXTRACT_VAT' ? 'EXTRACT_VAT' : 'ADD_VAT';

      const netSubtotal = mode === 'EXTRACT_VAT' ? Number((amount / 1.075).toFixed(2)) : Number(amount.toFixed(2));
      const vatAmount =
        mode === 'EXTRACT_VAT'
          ? Number((amount - netSubtotal).toFixed(2))
          : calculateVat(netSubtotal, 'VAT_7_5');
      const grossTotal = Number((netSubtotal + vatAmount).toFixed(2));

      return c.json(
        jsonRpcSuccess(reqId, {
          content: [
            {
              type: 'text',
              text: [
                `### Nigerian 7.5% VAT Breakdown (${mode})`,
                `- **Net Subtotal (Excl. VAT):** ${formatNaira(netSubtotal)}`,
                `- **VAT (7.5%):** ${formatNaira(vatAmount)}`,
                `- **Gross Total (Incl. VAT):** ${formatNaira(grossTotal)}`,
              ].join('\n'),
            },
          ],
          structuredContent: { mode, netSubtotal, vatAmount, grossTotal },
        })
      );
    }

    return c.json(jsonRpcError(reqId, -32602, `Unknown tool: ${toolName}`), 400);
  }

  return c.json(jsonRpcError(reqId, -32601, `Method not found: ${body.method}`), 404);
});