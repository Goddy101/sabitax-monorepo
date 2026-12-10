import type { VatMode } from '@sabitax/tax-engine';
import type { WaitlistFeature } from '@sabitax/schema';

export type CalculatorKind = 'cit' | 'wht' | 'vat';
export type SeoCategory =
  | 'tax-calculator'
  | 'compliance-guide'
  | 'invoice-template'
  | 'state-tax-guide';

export interface SeoFaq {
  question: string;
  answer: string;
}

export interface PrefillLineItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export interface SeoTopic {
  slug: string;
  category: SeoCategory;
  badge: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  tldrAnswer: string;
  calculatorKind: CalculatorKind;
  defaultAmount: number;
  defaultAssets?: number;
  defaultWhtRate?: number;
  defaultIsProfessional?: boolean;
  recommendedTaxMode: VatMode;
  prefillItems: PrefillLineItem[];
  keyRules: string[];
  invoiceChecklist: string[];
  faqs: SeoFaq[];
  waitlistFeature: WaitlistFeature;
  waitlistHeading: string;
  waitlistDescription: string;
  waitlistButtonText: string;
  lastModified: string;
}

const LAST_UPDATED = '2026-12-09';

// 1. Core Statutory Calculators & Compliance Pillars (8 Pages)
const CORE_PILLAR_TOPICS: SeoTopic[] = [
  {
    slug: 'nta-2025-calculator',
    category: 'tax-calculator',
    badge: 'NTA 2025 Tax Calculator',
    title: 'Nigeria Tax Act (NTA) 2025 Small Company Tax Calculator — SabiTax',
    metaDescription:
      'Check if your Nigerian SME qualifies for the 0% Company Income Tax (CIT) exemption under the Nigeria Tax Act 2025 (₦100M turnover and ₦250M asset thresholds).',
    h1: 'Nigeria Tax Act (NTA) 2025 Small Business Tax Calculator',
    subtitle:
      'Verify your 0% CIT exemption status, VAT registration threshold, and annual filing obligations in seconds.',
    tldrAnswer:
      'Under the Nigeria Tax Act (NTA) 2025 (effective January 1, 2026), Nigerian companies with annual gross turnover of ₦100 million or less and total fixed assets of ₦250 million or less are taxed at 0% Company Income Tax (CIT), provided they do not offer regulated professional services. Exempt companies must still file annual self-assessment returns with the Nigeria Revenue Service (NRS).',
    calculatorKind: 'cit',
    defaultAmount: 45_000_000,
    defaultAssets: 35_000_000,
    defaultIsProfessional: false,
    recommendedTaxMode: 'EXEMPT_SMALL_BIZ',
    prefillItems: [
      { description: 'Supply of Goods / Commercial Service', qty: 1, unitPrice: 250_000 },
    ],
    keyRules: [
      'Small companies with ≤ ₦100,000,000 annual turnover and ≤ ₦250,000,000 fixed assets qualify for 0% CIT.',
      'Companies providing professional services (such as legal, accounting, consulting, or medical practices) are excluded from the small-company CIT exemption.',
      'Even when 0% CIT applies, filing annual returns by June 30 remains mandatory to avoid late-filing penalties.',
      'Small businesses below the VAT registration threshold can issue VAT-exempt invoices to keep pricing competitive.',
    ],
    invoiceChecklist: [
      'Registered business or company name and physical Nigerian address',
      '13-digit NRS Tax Identification Number (TIN) to avoid double WHT deductions',
      'Sequential invoice number, issue date, and clear item descriptions',
      'Explicit VAT status note ("Exempt under NTA 2025 small-business provisions")',
    ],
    faqs: [
      {
        question: 'What is the small business tax exemption threshold under NTA 2025?',
        answer:
          'Under the Nigeria Tax Act 2025, a Nigerian company qualifies for 0% CIT if its annual turnover is ₦100 million or less, its total fixed assets are ₦250 million or less, and it does not engage in professional services.',
      },
      {
        question: 'Do 0% CIT small businesses still need to file annual tax returns in Nigeria?',
        answer:
          'Yes. Qualifying for a 0% tax rate exempts a company from paying CIT, not from filing annual returns. Companies must still submit annual returns on the NRS portal (Rev360) by June 30 following their accounting year-end.',
      },
      {
        question: 'Do small businesses below ₦100M charge 7.5% VAT on invoices?',
        answer:
          'Generally, small businesses below the statutory VAT registration threshold are not required to charge 7.5% VAT unless they opt in or cross the turnover threshold.',
      },
    ],
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Need an Accredited Accountant to File Your Annual Return?',
    waitlistDescription:
      'Connect with a verified ICAN/CITN tax practitioner to prepare and file your Rev360 annual return before the June 30 deadline.',
    waitlistButtonText: 'Match With Tax Consultant →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'withholding-tax-tin-calculator',
    category: 'tax-calculator',
    badge: 'WHT & TIN Calculator',
    title: 'Nigeria Withholding Tax (WHT) Calculator & Double-WHT TIN Rule — SabiTax',
    metaDescription:
      'Calculate Nigerian Withholding Tax deductions under NTAA 2025, check the ₦2M small-business exemption, and see how missing a TIN doubles your WHT rate.',
    h1: 'Nigerian Withholding Tax (WHT) & Double-Rate TIN Calculator',
    subtitle:
      'See how much a corporate client will deduct from your invoice—and how having a valid TIN protects your cash flow.',
    tldrAnswer:
      'Under the Deduction of Tax at Source (Withholding) Regulations and the Nigeria Tax Administration Act 2025, payments to suppliers without a valid Tax Identification Number (TIN) attract twice the standard WHT rate (for example, 10% instead of 5% on consultancy or technical services). Small businesses with a valid TIN are also generally exempt from WHT deduction on transactions up to ₦2 million in a calendar month.',
    calculatorKind: 'wht',
    defaultAmount: 1_500_000,
    defaultWhtRate: 0.05,
    recommendedTaxMode: 'EXEMPT_SMALL_BIZ',
    prefillItems: [
      { description: 'Technical / Advisory Deliverable', qty: 1, unitPrice: 1_500_000 },
    ],
    keyRules: [
      'Supplying goods or services to a corporate entity without a valid TIN triggers a doubled WHT deduction rate.',
      'Transactions of ₦2,000,000 or less within a calendar month are generally exempt from WHT deduction when the supplier is a small business holding a valid TIN.',
      'Standard resident WHT rates vary by transaction type (typically 2% for supply of goods/construction and 5% for consultancy, technical, or professional services).',
      'WHT deducted by a client is an advance tax credit—request your WHT credit note receipt from the client.',
    ],
    invoiceChecklist: [
      'Supplier NRS Tax ID (TIN) printed clearly near the top of the invoice',
      'Separate breakdown of Goods vs. Services (since they carry different WHT rates)',
      'Net bank transfer details (Bank Name, 10-digit NUBAN, Account Name)',
      'Statement confirming small-business status where the ₦2M monthly exemption applies',
    ],
    faqs: [
      {
        question: 'Why did my corporate client deduct 10% instead of 5% Withholding Tax?',
        answer:
          'Under Nigerian tax administration rules, corporate payers must apply double the statutory WHT rate whenever a vendor fails to supply a valid Tax Identification Number (TIN) on their invoice.',
      },
      {
        question: 'When does the ₦2 million Withholding Tax exemption apply?',
        answer:
          'Small businesses and unincorporated vendors with a valid TIN are generally exempt from WHT deduction on single or cumulative transactions not exceeding ₦2 million within a calendar month.',
      },
      {
        question: 'Is Withholding Tax calculated on the VAT-inclusive total?',
        answer:
          'No. Withholding Tax is computed on the pre-VAT invoice subtotal, not on the 7.5% Value Added Tax component.',
      },
    ],
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Stop Losing Double WHT — Get Your CAC + TIN in 48 Hours',
    waitlistDescription:
      'Enter your WhatsApp number to get a verified CAC Business Name and NRS Tax ID so corporate clients stop deducting double Withholding Tax.',
    waitlistButtonText: 'Get My CAC + TIN →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'nrs-e-invoicing-readiness-2027',
    category: 'compliance-guide',
    badge: 'NRS E-Invoicing 2027',
    title: 'NRS Merchant Buyer Solution (MBS) E-Invoicing Guide for Nigerian SMEs',
    metaDescription:
      'Prepare for the July 1, 2027 Nigeria Revenue Service (NRS) e-invoicing go-live for businesses under ₦1B turnover. Learn about IRN codes, QR stamps, and corporate buyer rules.',
    h1: 'NRS E-Invoicing Readiness Guide for Nigerian SMEs (2027)',
    subtitle:
      'Understand the phased NRS Merchant Buyer Solution rollout, Invoice Reference Numbers (IRN), and how to stay eligible for corporate contracts.',
    tldrAnswer:
      'The Nigeria Revenue Service (NRS) Merchant Buyer Solution (MBS) rolls out in phases: large taxpayers (above ₦5B turnover) are already live, medium taxpayers (₦1B–₦5B) enter enforcement in January 2027, and small/emerging businesses below ₦1B turnover reach go-live on July 1, 2027. Corporate procurement teams increasingly require valid TINs and structured invoices so their Input VAT claims remain deductible.',
    calculatorKind: 'vat',
    defaultAmount: 850_000,
    recommendedTaxMode: 'VAT_7_5',
    prefillItems: [
      { description: 'B2B Corporate Supply / Retainer', qty: 1, unitPrice: 850_000 },
    ],
    keyRules: [
      'Emerging and small businesses (< ₦1B annual turnover) enter the NRS e-invoicing scope on July 1, 2027.',
      'Each fiscalised B2B invoice receives a unique Invoice Reference Number (IRN) and cryptographic QR code.',
      'Corporate buyers risk disallowed Input VAT deductions if supplier invoices lack valid tax identifiers and required line-item fields.',
      'Pay-as-you-go invoice stamping lets SMEs clear individual corporate invoices on demand without buying costly monthly ERP software.',
    ],
    invoiceChecklist: [
      'Supplier TIN and Buyer Corporate TIN',
      'Unique sequential invoice number and ISO issue date',
      'Itemized quantities, unit prices, subtotal, and 7.5% VAT amount',
      'NRS Invoice Reference Number (IRN) & QR stamp when requested by corporate AP teams',
    ],
    faqs: [
      {
        question: 'When does NRS e-invoicing start for small businesses in Nigeria?',
        answer:
          'Under the NRS phased rollout roadmap, emerging and small taxpayers with annual turnover below ₦1 billion are scheduled for e-invoicing go-live on July 1, 2027, ahead of enforcement sanctions in 2028.',
      },
      {
        question: 'Do I need to buy SAP or an expensive ERP to issue NRS-compliant invoices?',
        answer:
          'No. Small businesses can generate structured NTA 2025 invoices on SabiTax for free today and reserve pay-as-you-go NRS IRN/QR clearance only when a corporate buyer requires it.',
      },
    ],
    waitlistFeature: 'NRS_EINVOICE_STAMP',
    waitlistHeading: 'Reserve Pay-As-You-Go NRS E-Invoice Clearance',
    waitlistDescription:
      'Corporate client asking for an NRS IRN or QR stamp? Leave your WhatsApp number for priority access to ₦150 per-invoice clearance.',
    waitlistButtonText: 'Reserve NRS Stamp →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'nigeria-vat-calculator-7-5',
    category: 'tax-calculator',
    badge: '7.5% VAT Calculator',
    title: 'Nigeria 7.5% VAT Calculator & Invoice Breakdown — SabiTax',
    metaDescription:
      'Calculate 7.5% Nigerian Value Added Tax (VAT) instantly, separate VAT-exclusive vs. VAT-inclusive totals, and generate a compliant Naira invoice.',
    h1: 'Nigerian 7.5% VAT Calculator & Invoice Generator',
    subtitle:
      'Compute exact Naira VAT additions, check zero-rated vs. exempt items under NTA 2025, and send a clean PDF invoice.',
    tldrAnswer:
      'Nigeria’s standard Value Added Tax (VAT) rate is 7.5% on taxable goods and services. Under the Nigeria Tax Act 2025, essential food items, educational materials, medical/pharmaceutical products, and exports remain exempt or zero-rated, while qualifying small businesses below the turnover threshold are exempt from charging VAT.',
    calculatorKind: 'vat',
    defaultAmount: 500_000,
    recommendedTaxMode: 'VAT_7_5',
    prefillItems: [
      { description: 'Taxable Commercial Supply / Service', qty: 1, unitPrice: 500_000 },
    ],
    keyRules: [
      'Standard Nigerian VAT is 7.5% applied to the net subtotal of taxable goods and services.',
      'Basic food items, medical supplies, educational books/tuition, and exported services are exempt or zero-rated under NTA 2025.',
      'Businesses that charge 7.5% VAT must display their TIN on every tax invoice and remit collected VAT monthly by the 21st day of the following month.',
      'VAT-registered businesses can offset Input VAT paid on business purchases against Output VAT collected on sales.',
    ],
    invoiceChecklist: [
      'Supplier business name, address, and 13-digit NRS TIN',
      'Clear separation between net subtotal and 7.5% VAT line item',
      'Total gross Naira payable and 10-digit NUBAN bank account details',
      'Client name and date of supply',
    ],
    faqs: [
      {
        question: 'How do I calculate 7.5% VAT on a Nigerian invoice?',
        answer:
          'Multiply your pre-tax subtotal by 0.075 to get the VAT amount, then add it to the subtotal. For example, a ₦200,000 service subtotal incurs ₦15,000 VAT for a total of ₦215,000.',
      },
      {
        question: 'When is monthly VAT due in Nigeria?',
        answer:
          'VAT-registered businesses must file and remit VAT returns on or before the 21st day of the month following the month in which the transaction occurred.',
      },
    ],
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Need Help Filing Monthly VAT & Rev360 Returns?',
    waitlistDescription:
      'Get paired with an accredited Nigerian tax firm to handle monthly VAT remittances and input-output reconciliations.',
    waitlistButtonText: 'Get VAT Filing Help →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'small-company-nil-return-rev360-guide',
    category: 'compliance-guide',
    badge: 'Annual Filing Guide',
    title: 'How to File Small Company 0% CIT Returns on Rev360 (Nigeria) — SabiTax',
    metaDescription:
      'Step-by-step guide for Nigerian small businesses (≤ ₦100M turnover) filing annual Company Income Tax returns by June 30 on the NRS Rev360 portal.',
    h1: 'Annual Tax Return Filing Guide for 0% CIT Nigerian Small Companies',
    subtitle:
      'Avoid late-filing penalties by submitting your statutory accounts and self-assessment schedules on time.',
    tldrAnswer:
      'Even when a Nigerian limited liability company qualifies for the 0% small-company CIT rate under NTA 2025, it must file annual tax returns—including financial statements, tax computations, and self-assessment forms—with the Nigeria Revenue Service within six months of its accounting year-end (June 30 for December year-end companies).',
    calculatorKind: 'cit',
    defaultAmount: 30_000_000,
    defaultAssets: 18_000_000,
    defaultIsProfessional: false,
    recommendedTaxMode: 'EXEMPT_SMALL_BIZ',
    prefillItems: [
      { description: 'Commercial Sales / Service Invoice', qty: 1, unitPrice: 180_000 },
    ],
    keyRules: [
      'A 0% CIT rate does not waive the statutory duty to file annual returns.',
      'Companies with a December 31 accounting year-end must file on or before June 30 each year.',
      'Keeping sequential digital invoices and bank statements throughout the year cuts annual accounting preparation costs.',
      'Late filing triggers statutory administrative penalties starting in the first month of default.',
    ],
    invoiceChecklist: [
      'Sequential invoice numbering across the entire financial year',
      'Accurate client names, dates, and gross Naira totals',
      'Clear distinction between VAT-exempt and VAT-inclusive sales',
      'Matching bank account transfer records for reconciliation',
    ],
    faqs: [
      {
        question: 'What happens if a 0% tax small business in Nigeria does not file annual returns?',
        answer:
          'The company still incurs statutory late-filing penalties and cannot obtain a valid Tax Clearance Certificate (TCC) needed for corporate tenders, bank facilities, or government contracts.',
      },
    ],
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Book an Accredited Practitioner for Your June 30 Filing',
    waitlistDescription:
      'Get matched with a vetted ICAN/CITN tax firm to prepare your financial statements and file on Rev360.',
    waitlistButtonText: 'Request Filing Quote →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'corporate-input-vat-disallowance-guide',
    category: 'compliance-guide',
    badge: 'B2B Procurement Rule',
    title: 'Why Nigerian Corporate Buyers Reject Unstructured Supplier Invoices',
    metaDescription:
      'Learn how Input VAT disallowance and WHT rules under NTA 2025 force Nigerian corporate procurement teams to require valid TINs and structured supplier invoices.',
    h1: 'Why Corporate Procurement Teams Reject Incomplete Supplier Invoices',
    subtitle:
      'Format your invoices so corporate accounts-payable teams approve and pay your bills without compliance holds.',
    tldrAnswer:
      'Under the Nigeria Tax Act 2025, corporate buyers can only claim Input VAT credits and deduct supplier expenses cleanly when supported by valid tax invoices showing the supplier’s Tax Identification Number (TIN), itemized descriptions, and accurate tax breakdowns. Missing TINs also force buyers to withhold double WHT.',
    calculatorKind: 'wht',
    defaultAmount: 2_500_000,
    defaultWhtRate: 0.05,
    recommendedTaxMode: 'VAT_7_5',
    prefillItems: [
      { description: 'Approved Corporate Purchase Order Supply', qty: 1, unitPrice: 2_500_000 },
    ],
    keyRules: [
      'Corporate accounts payable teams audit every supplier invoice for a valid 13-digit TIN before releasing funds.',
      'If a supplier charges 7.5% VAT without a valid TIN, the buyer risks disallowed Input VAT credits during tax audits.',
      'Providing a hosted digital invoice link alongside a clean PDF speeds up multi-level finance approvals.',
    ],
    invoiceChecklist: [
      'Supplier 13-digit NRS TIN and registered CAC name',
      'Purchase Order (PO) reference inside the line-item description',
      'Separate Subtotal, 7.5% VAT (if registered), and Gross Total',
      '10-digit NUBAN matching the registered business name',
    ],
    faqs: [
      {
        question: 'Can a corporate buyer pay into a personal bank account when invoicing a company?',
        answer:
          'Most Nigerian corporate finance teams require the bank account name on the invoice to match the registered CAC Business Name or Limited Company name on the invoice header.',
      },
    ],
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Upgrade From Personal Name to Corporate-Ready CAC + TIN',
    waitlistDescription:
      'Get your CAC registration and NRS TIN completed in 48 hours so corporate buyers onboard you smoothly.',
    waitlistButtonText: 'Get Corporate-Ready →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'nigeria-e-invoice-irn-qr-code-guide',
    category: 'compliance-guide',
    badge: 'IRN & QR Spec',
    title: 'NRS Invoice Reference Number (IRN) & QR Code Explained — SabiTax',
    metaDescription:
      'Understand what an NRS Invoice Reference Number (IRN) and cryptographic QR code are under Nigeria’s e-invoicing framework and when SMEs need them.',
    h1: 'What Are NRS Invoice Reference Numbers (IRN) and QR Codes?',
    subtitle:
      'A plain-English breakdown of Nigeria’s digital invoice validation fields for SMEs and B2B suppliers.',
    tldrAnswer:
      'An Invoice Reference Number (IRN) is a unique digital identifier assigned by the Nigeria Revenue Service (NRS) e-invoicing platform when a B2B or B2G invoice is validated, paired with a scannable QR code that lets buyers verify authenticity. Small businesses under ₦1B turnover enter mandatory scope on July 1, 2027.',
    calculatorKind: 'vat',
    defaultAmount: 1_200_000,
    recommendedTaxMode: 'VAT_7_5',
    prefillItems: [
      { description: 'Enterprise / B2B Contract Deliverable', qty: 1, unitPrice: 1_200_000 },
    ],
    keyRules: [
      'IRNs and QR codes validate that an invoice payload has been reported to the NRS e-invoicing infrastructure.',
      'Large enterprises (above ₦5B) are already live, medium enterprises (₦1B–₦5B) go live in January 2027, and small businesses (< ₦1B) follow on July 1, 2027.',
      'Preparing clean structured invoices today ensures seamless one-click stamping when your corporate buyers require IRNs.',
    ],
    invoiceChecklist: [
      'Supplier TIN and Customer TIN',
      'Standardized invoice number without special formatting errors',
      'Line-by-line unit price, quantity, and VAT calculation',
      'Hosted digital record ready for IRN/QR attachment',
    ],
    faqs: [
      {
        question: 'Do B2C retail receipts need an IRN right now?',
        answer:
          'No. The initial NRS e-invoicing rollout targets B2B and B2G transactions for large and medium taxpayers first, with small businesses below ₦1B turnover scheduled for July 1, 2027.',
      },
    ],
    waitlistFeature: 'NRS_EINVOICE_STAMP',
    waitlistHeading: 'Get Priority Access to ₦150 NRS IRN Stamping',
    waitlistDescription:
      'Reserve pay-as-you-go NRS e-invoice clearance so you never lose a corporate contract over compliance.',
    waitlistButtonText: 'Join Priority Access →',
    lastModified: LAST_UPDATED,
  },
  {
    slug: 'nta-2025-professional-services-tax-guide',
    category: 'compliance-guide',
    badge: 'NTA 2025 Rule',
    title: 'NTA 2025 Tax Rules for Nigerian Professional Service Firms — SabiTax',
    metaDescription:
      'Why consulting, legal, accounting, engineering, and medical firms are excluded from the 0% small-company CIT exemption under the Nigeria Tax Act 2025.',
    h1: 'Nigeria Tax Act 2025 Rules for Professional Service Businesses',
    subtitle:
      'How consultants, agencies, law practices, and clinics should structure invoices, WHT credit notes, and CIT filings.',
    tldrAnswer:
      'Under the Nigeria Tax Act 2025, companies providing professional services are excluded from the 0% small-company CIT exemption even if their annual turnover is below ₦100 million. Tracking deductible business expenses and collecting Withholding Tax credit notes from corporate clients is essential to avoid overpaying tax.',
    calculatorKind: 'cit',
    defaultAmount: 32_000_000,
    defaultAssets: 15_000_000,
    defaultIsProfessional: true,
    recommendedTaxMode: 'VAT_7_5',
    prefillItems: [
      { description: 'Professional Advisory / Retainer Fee', qty: 1, unitPrice: 750_000 },
    ],
    keyRules: [
      'Professional service companies do not qualify for the 0% small-company CIT rate under NTA 2025.',
      'Reimbursable expenses billed to clients should be itemized separately from professional fees to prevent unnecessary WHT deductions on pass-through costs.',
      'Always display your TIN so corporate clients deduct 5% WHT rather than 10%, and reconcile WHT credit notes against annual CIT.',
    ],
    invoiceChecklist: [
      'Registered firm name, RC/BN number, and NRS TIN',
      'Separate lines for Professional Fees vs. Reimbursable Out-of-Pocket Costs',
      '7.5% VAT calculation where applicable',
      'Firm corporate bank NUBAN details',
    ],
    faqs: [
      {
        question: 'Which businesses count as professional services under NTA 2025?',
        answer:
          'Regulated and specialized advisory practices—including legal, accounting, auditing, tax, engineering, medical, and management consulting services—are treated as professional services excluded from the small-company CIT exemption.',
      },
    ],
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Pair Your Firm With a Specialized Nigerian Tax Advisor',
    waitlistDescription:
      'Structure your expense deductions and WHT credit recovery cleanly under NTA 2025.',
    waitlistButtonText: 'Match With Tax Advisor →',
    lastModified: LAST_UPDATED,
  },
];

// 2. Programmatic Nigerian Industry Invoice Templates (22 Pages)
interface IndustrySeed {
  slug: string;
  name: string;
  shortTitle: string;
  subtitle: string;
  tldr: string;
  calcKind: CalculatorKind;
  defaultAmount: number;
  defaultAssets?: number;
  defaultWhtRate?: number;
  defaultIsProfessional?: boolean;
  taxMode: VatMode;
  items: PrefillLineItem[];
  rules: string[];
  checklist: string[];
  faqQ: string;
  faqA: string;
  waitlistFeature: WaitlistFeature;
  waitlistHeading: string;
  waitlistDesc: string;
}

const INDUSTRY_SEEDS: IndustrySeed[] = [
  {
    slug: 'freelancer-invoice-template-nigeria',
    name: 'Freelancer & Remote Contractor',
    shortTitle: 'Free Nigerian Freelancer & Remote Contractor Invoice Template (NGN)',
    subtitle: 'Built for designers, developers, writers, and consultants billing Nigerian clients or agencies.',
    tldr: 'Independent Nigerian freelancers earning under ₦100 million annually can issue VAT-exempt invoices under NTA 2025 small-business rules, include their personal or Business Name TIN to avoid a 10% double Withholding Tax deduction from corporate clients, and share hosted payment links over WhatsApp.',
    calcKind: 'wht',
    defaultAmount: 350_000,
    defaultWhtRate: 0.05,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'UI/UX & Frontend Development Milestone', qty: 1, unitPrice: 250_000 },
      { description: 'Deployment & Handover Documentation', qty: 1, unitPrice: 100_000 },
    ],
    rules: [
      'Include your personal TIN (linked to NIN/BVN) or Business Name TIN on corporate invoices to keep WHT at 5% instead of 10%.',
      'Use Small Business Exempt (0% VAT) unless your annual revenue crosses the statutory VAT threshold.',
      'Display your 10-digit NUBAN bank account prominently for fast transfer settlement.',
    ],
    checklist: [
      'Freelancer full name or registered CAC Business Name',
      'Personal or Business TIN (prevents 10% double WHT)',
      'Milestone breakdown with clear due date',
      'Nigerian bank name, 10-digit NUBAN, and exact account name',
    ],
    faqQ: 'Can a Nigerian freelancer issue an invoice without a CAC company?',
    faqA: 'Yes. Individuals can issue legitimate invoices in their own name, though registering a CAC Business Name and obtaining a TIN prevents corporate clients from deducting double Withholding Tax.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Freelance Brand With CAC + TIN in 48 Hours',
    waitlistDesc: 'Win larger corporate retainers and stop losing 10% double WHT on agency payouts.',
  },
  {
    slug: 'logistics-dispatch-invoice-template-nigeria',
    name: 'Logistics, Haulage & Dispatch',
    shortTitle: 'Nigerian Logistics, Haulage & Dispatch Invoice Template — SabiTax',
    subtitle: 'Send clean waybill-backed invoices to e-commerce merchants and corporate supply-chain teams via WhatsApp or PDF.',
    tldr: 'Nigerian haulage and dispatch operators billing corporate clients benefit from itemizing trip routes, waybill numbers, and fleet counts separately, while displaying a valid TIN so corporate accounts payable teams apply standard WHT rates rather than doubled non-TIN penalties.',
    calcKind: 'wht',
    defaultAmount: 600_000,
    defaultWhtRate: 0.02,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Interstate Truck Haulage (Lagos – Abuja, Waybill #WB-402)', qty: 2, unitPrice: 275_000 },
      { description: 'Last-Mile Dispatch Riders (Weekly Batch)', qty: 1, unitPrice: 50_000 },
    ],
    rules: [
      'Itemize route origin/destination, waybill numbers, and vehicle tonnage for faster corporate accounts-payable approval.',
      'Include your CAC number and TIN on every corporate haulage invoice to prevent double WHT deductions.',
      'List fuel surcharges or demurrage as separate line items to prevent payment disputes.',
    ],
    checklist: [
      'Logistics company name, TIN, and dispatch contact phone',
      'Waybill or manifest reference numbers inside item descriptions',
      'Trip count, rate per trip, and total Naira due',
      'Corporate bank NUBAN for instant transfer settlement',
    ],
    faqQ: 'What details do corporate clients require on a Nigerian haulage invoice?',
    faqA: 'Corporate finance teams typically require the vendor’s TIN, purchase order or waybill reference, route breakdown, bank NUBAN, and clear VAT status.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Get Corporate-Ready With CAC + TIN Registration',
    waitlistDesc: 'Onboard faster with FMCG and corporate logistics clients using a verified CAC Business Name and NRS TIN.',
  },
  {
    slug: 'construction-engineering-invoice-template-nigeria',
    name: 'Construction, Solar & Engineering',
    shortTitle: 'Nigerian Construction, Solar & Engineering Invoice Template — SabiTax',
    subtitle: 'Separate materials supply from installation labor so corporate clients apply the right Withholding Tax rate on each line item.',
    tldr: 'For Nigerian solar installers, civil contractors, and telecom engineers, separating equipment/materials supply (typically 2% WHT) from technical installation/consultancy services (typically 5% WHT) prevents corporate finance teams from applying the higher service WHT rate to the entire contract sum.',
    calcKind: 'wht',
    defaultAmount: 4_500_000,
    defaultWhtRate: 0.02,
    taxMode: 'VAT_7_5',
    items: [
      { description: 'Supply of 10kVA Hybrid Inverter & Lithium Battery Bank', qty: 1, unitPrice: 3_800_000 },
      { description: 'Technical Site Installation & Commissioning Labor', qty: 1, unitPrice: 700_000 },
    ],
    rules: [
      'Split materials/equipment supply and technical installation labor into distinct line items so WHT is not over-deducted on hardware costs.',
      'Reference milestone valuation certificates or project BOQ stages in the invoice description.',
      'Display your company TIN to avoid a doubled WHT rate on multi-million-Naira project payouts.',
    ],
    checklist: [
      'RC/BN number and 13-digit NRS TIN',
      'Separate line items for Equipment/Materials vs. Installation Labor',
      'Milestone percentage or BOQ reference',
      '7.5% VAT breakdown (where applicable) and project bank account details',
    ],
    faqQ: 'Why should solar and engineering contractors split materials and labor on invoices?',
    faqA: 'Supply of goods generally attracts a lower Withholding Tax rate than technical or consultancy services. Combining both into one lump sum often causes corporate buyers to deduct the higher service rate across the whole invoice.',
    waitlistFeature: 'NRS_EINVOICE_STAMP',
    waitlistHeading: 'Need NRS E-Invoice Clearance for Corporate Contracts?',
    waitlistDesc: 'Reserve pay-as-you-go NRS IRN & QR stamping for enterprise and government-linked procurement invoices.',
  },
  {
    slug: 'consulting-agency-invoice-template-nigeria',
    name: 'Consulting & Marketing Agency',
    shortTitle: 'Nigerian Consulting & Marketing Agency Invoice Template — SabiTax',
    subtitle: 'Issue clear retainer and campaign invoices with NTA 2025 tax notes and instant WhatsApp links for fast client approval.',
    tldr: 'Under the Nigeria Tax Act 2025, companies providing professional services are excluded from the 0% small-company CIT exemption regardless of turnover, making accurate expense tracking, valid TIN documentation, and timely annual tax filing essential for Nigerian agencies and consultancies.',
    calcKind: 'cit',
    defaultAmount: 28_000_000,
    defaultIsProfessional: true,
    taxMode: 'VAT_7_5',
    items: [
      { description: 'Monthly Growth Strategy & Campaign Retainer', qty: 1, unitPrice: 650_000 },
      { description: 'Creative Production & Media Buying Management', qty: 1, unitPrice: 350_000 },
    ],
    rules: [
      'Incorporated firms providing professional services do not qualify for the 0% small-company CIT rate under NTA 2025.',
      'Display your TIN so corporate clients deduct 5% WHT rather than 10%, and collect WHT credit notes to offset annual CIT.',
      'Separate pass-through ad spend from agency management fees so WHT and VAT apply accurately.',
    ],
    checklist: [
      'Registered company name, RC number, and NRS TIN',
      'Retainer period or campaign deliverable breakdown',
      'Separate lines for Agency Fee vs. Pass-Through Ad Spend',
      'Corporate bank transfer NUBAN and payment terms',
    ],
    faqQ: 'Do Nigerian consulting companies get the ₦100M small business CIT exemption?',
    faqA: 'No. Under the Nigeria Tax Act 2025, companies engaged in professional services are excluded from the small-company 0% CIT exemption even when their turnover is below ₦100 million.',
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Match With an Agency-Focused Nigerian Tax Advisor',
    waitlistDesc: 'Optimize WHT credit note recovery and file your annual CIT and VAT returns cleanly.',
  },
  {
    slug: 'software-it-services-invoice-template-nigeria',
    name: 'Software, SaaS & IT Services',
    shortTitle: 'Nigerian Software Development, SaaS & IT Services Invoice Template',
    subtitle: 'Bill Nigerian enterprises, fintechs, and startups for software builds, cloud hosting, and SLAs in Naira.',
    tldr: 'Nigerian software studios and IT vendors billing corporate clients should separate custom software engineering/support from third-party cloud license pass-throughs, include their TIN to prevent 10% double WHT deductions, and provide hosted links for rapid finance sign-off.',
    calcKind: 'wht',
    defaultAmount: 1_800_000,
    defaultWhtRate: 0.05,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Custom Web Application & API Integration (Sprint 2)', qty: 1, unitPrice: 1_500_000 },
      { description: 'Managed Cloud Infrastructure & Monitoring (Monthly)', qty: 1, unitPrice: 300_000 },
    ],
    rules: [
      'Separate custom software development fees from third-party software/cloud license resales.',
      'Display your NRS TIN on every enterprise invoice to avoid doubled Withholding Tax.',
      'Include clear sprint or SLA acceptance milestones to speed up accounts-payable release.',
    ],
    checklist: [
      'Tech company CAC name and 13-digit NRS TIN',
      'Sprint deliverable or SLA coverage dates',
      'Separate lines for Engineering Services vs. License Resales',
      'Corporate bank account NUBAN',
    ],
    faqQ: 'Do Nigerian software startups below ₦100M pay Company Income Tax?',
    faqA: 'Non-professional technology and product companies with annual turnover of ₦100 million or less and fixed assets of ₦250 million or less generally qualify for the 0% small-company CIT rate under NTA 2025, subject to annual filing.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Get Your Tech Startup Registered With CAC + TIN',
    waitlistDesc: 'Onboard with enterprise and fintech procurement teams in 48 hours.',
  },
  {
    slug: 'shortlet-hospitality-invoice-template-nigeria',
    name: 'Short-Let Apartments & Hospitality',
    shortTitle: 'Nigerian Short-Let Apartment, Hotel & Guest House Invoice Template',
    subtitle: 'Generate corporate stay receipts, caution-deposit breakdowns, and multi-night booking invoices in seconds.',
    tldr: 'Nigerian short-let operators and boutique hotels hosting corporate guests and relocating executives can issue itemized stay invoices separating nightly accommodation rates from refundable caution deposits, making corporate expense reimbursement effortless.',
    calcKind: 'vat',
    defaultAmount: 420_000,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Executive 2-Bedroom Serviced Apartment (4 Nights)', qty: 4, unitPrice: 95_000 },
      { description: 'Airport Pickup & Chauffeur Transfer', qty: 1, unitPrice: 40_000 },
    ],
    rules: [
      'Separate nightly accommodation charges from refundable caution deposits so tax applies only to earned revenue.',
      'Include guest check-in/check-out dates and apartment unit reference for corporate travel reimbursements.',
      'Share the hosted invoice link on WhatsApp so guests or company admins can transfer before check-in.',
    ],
    checklist: [
      'Hospitality brand name, property location, and TIN',
      'Check-in date, check-out date, and number of nights',
      'Separate line for Refundable Caution Deposit (if applicable)',
      'Instant bank transfer NUBAN details',
    ],
    faqQ: 'Should refundable caution deposits on Nigerian short-lets be taxed?',
    faqA: 'Refundable security/caution deposits held in trust and returned to guests are not earned service revenue and should be listed separately from accommodation fees.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Short-Let Business With CAC + TIN',
    waitlistDesc: 'Win recurring corporate executive bookings by issuing TIN-backed corporate invoices.',
  },
  {
    slug: 'medical-clinic-hmo-invoice-template-nigeria',
    name: 'Medical Clinics, Labs & HMOs',
    shortTitle: 'Nigerian Medical Clinic, Diagnostic Lab & HMO Invoice Template',
    subtitle: 'Issue clean VAT-exempt healthcare invoices for corporate retainers, HMO claims, and diagnostic panels.',
    tldr: 'Under the Nigeria Tax Act 2025, medical and healthcare services as well as pharmaceutical products remain exempt from 7.5% Value Added Tax (VAT), allowing Nigerian clinics, diagnostic centers, and dental practices to issue 0% VAT invoices.',
    calcKind: 'vat',
    defaultAmount: 650_000,
    taxMode: 'ZERO_RATED',
    items: [
      { description: 'Corporate Staff Pre-Employment Medical Screening (10 Staff)', qty: 10, unitPrice: 45_000 },
      { description: 'Comprehensive Laboratory Diagnostic Panel', qty: 1, unitPrice: 200_000 },
    ],
    rules: [
      'Medical and healthcare services are exempt from 7.5% VAT under the Nigeria Tax Act 2025.',
      'Incorporated medical practices fall under professional services for CIT purposes, so maintain organized expense and WHT credit records.',
      'Include HMO enrollee batch references or corporate retainer dates for faster claims settlement.',
    ],
    checklist: [
      'Clinic/Hospital registered name, address, and NRS TIN',
      'HMO batch code or corporate wellness reference',
      '0% VAT medical exemption status clearly noted',
      'Hospital corporate bank NUBAN details',
    ],
    faqQ: 'Are medical and diagnostic services subject to 7.5% VAT in Nigeria?',
    faqA: 'No. Medical and healthcare services are exempt from Value Added Tax under Nigerian tax law.',
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Get Specialized Healthcare Tax & HMO Accounting Support',
    waitlistDesc: 'Connect with an accredited tax practitioner familiar with Nigerian clinic and HMO filings.',
  },
  {
    slug: 'pharmacy-medical-supply-invoice-template-nigeria',
    name: 'Pharmacy & Medical Equipment Supply',
    shortTitle: 'Nigerian Pharmacy & Medical Consumables Invoice Template — SabiTax',
    subtitle: 'Bill hospitals, clinics, and corporate sickbays with clear batch quantities and NTA 2025 VAT-exempt notes.',
    tldr: 'Pharmaceutical products and essential medical supplies are exempt from 7.5% VAT under the Nigeria Tax Act 2025, while non-medical retail cosmetics or general consumables should be itemized separately if VAT applies.',
    calcKind: 'vat',
    defaultAmount: 920_000,
    taxMode: 'ZERO_RATED',
    items: [
      { description: 'Wholesale Pharmaceutical & First-Aid Consumables Pack', qty: 4, unitPrice: 180_000 },
      { description: 'Digital Blood Pressure & Diagnostic Monitors', qty: 5, unitPrice: 40_000 },
    ],
    rules: [
      'Pharmaceutical products qualify for VAT exemption under the Nigeria Tax Act 2025.',
      'Separate VAT-exempt medicines from standard-rated general retail items on mixed wholesale orders.',
      'Display your pharmacy TIN so hospital procurement teams process payments without double WHT.',
    ],
    checklist: [
      'Pharmacy registered name, PCN/CAC details, and NRS TIN',
      'Pack sizes, unit quantities, and batch/delivery notes',
      'Clear separation of VAT-exempt pharmaceuticals',
      'Wholesale bank transfer account details',
    ],
    faqQ: 'Do Nigerian pharmacies charge 7.5% VAT on prescription drugs?',
    faqA: 'No. Pharmaceutical products are exempt from 7.5% VAT under the Nigeria Tax Act 2025.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Formalize Your Pharmacy Supply Business With CAC + TIN',
    waitlistDesc: 'Supply hospitals and HMOs with a verified TIN and corporate bank profile.',
  },
  {
    slug: 'fashion-tailoring-invoice-template-nigeria',
    name: 'Fashion Brands, Tailors & Apparel',
    shortTitle: 'Nigerian Fashion Brand, Bespoke Tailor & Aso-Ebi Invoice Template',
    subtitle: 'Send clean bespoke order invoices, deposit balances, and bridal/corporate uniform bills on WhatsApp.',
    tldr: 'Nigerian fashion houses, bespoke tailors, and ready-to-wear brands earning under ₦100 million annually can issue VAT-exempt invoices under NTA 2025 small-business provisions and collect deposits quickly via WhatsApp invoice links.',
    calcKind: 'cit',
    defaultAmount: 240_000,
    defaultAssets: 8_000_000,
    defaultIsProfessional: false,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Bespoke Agbada & Trouser Set (Fabric + Tailoring)', qty: 2, unitPrice: 95_000 },
      { description: 'Express Fitting & Nationwide Waybill Delivery', qty: 1, unitPrice: 50_000 },
    ],
    rules: [
      'Fashion businesses with annual turnover of ₦100M or less qualify for 0% CIT and small-business VAT exemption under NTA 2025.',
      'State deposit paid vs. balance due clearly in line descriptions for bridal and group Aso-Ebi orders.',
      'Include your TIN when supplying corporate uniforms or branded apparel to companies.',
    ],
    checklist: [
      'Fashion label / atelier name and contact WhatsApp',
      'Garment style, fabric details, and delivery date',
      'Small-business VAT exemption note',
      '10-digit NUBAN for fast customer transfer',
    ],
    faqQ: 'Do small fashion brands in Nigeria need to add 7.5% VAT to customer orders?',
    faqA: 'Small fashion businesses below the statutory VAT turnover threshold do not need to charge 7.5% VAT under NTA 2025 small-business exemptions.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Fashion Label With CAC + TIN in 48 Hours',
    waitlistDesc: 'Unlock corporate uniform contracts and wholesale retail partnerships.',
  },
  {
    slug: 'ecommerce-retail-invoice-template-nigeria',
    name: 'E-Commerce & Social Commerce',
    shortTitle: 'Nigerian E-Commerce & WhatsApp/Instagram Vendor Invoice Template',
    subtitle: 'Turn WhatsApp DMs into paid bank transfers with itemized order summaries and one-tap NUBAN copy.',
    tldr: 'Nigerian e-commerce and Instagram/WhatsApp vendors can close orders faster by sending a hosted SabiTax invoice link showing exact item prices, dispatch fees, and one-tap account number copy—while staying compliant with NTA 2025 small-business rules.',
    calcKind: 'cit',
    defaultAmount: 135_000,
    defaultAssets: 5_000_000,
    defaultIsProfessional: false,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Order #1042 — Product Bundle', qty: 2, unitPrice: 62_500 },
      { description: 'Same-Day Dispatch Delivery', qty: 1, unitPrice: 10_000 },
    ],
    rules: [
      'Itemize product price and delivery fee separately so customers see transparent order totals.',
      'Small online merchants under ₦100M annual turnover qualify for 0% CIT and small-business VAT exemption.',
      'Hosted invoice links prevent transcription errors when buyers copy your 10-digit NUBAN.',
    ],
    checklist: [
      'Storefront brand name and customer support WhatsApp',
      'Order reference number and itemized product list',
      'Delivery fee line item',
      'Bank name, 10-digit NUBAN, and account name',
    ],
    faqQ: 'Is a hosted invoice better than typing account details in WhatsApp chats?',
    faqA: 'Yes. Buyers can copy your 10-digit NUBAN with one tap, download a PDF receipt for their records, and confirm payment immediately.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Get CAC + TIN to Open a Corporate Merchant Account',
    waitlistDesc: 'Upgrade from personal bank accounts to a dedicated business account with CAC + TIN setup.',
  },
  {
    slug: 'event-catering-invoice-template-nigeria',
    name: 'Event Planning, Catering & Rentals',
    shortTitle: 'Nigerian Event Planner, Catering & Equipment Rental Invoice Template',
    subtitle: 'Bill corporate AGMs, weddings, and conferences with per-guest catering rates and rental breakdowns.',
    tldr: 'Nigerian caterers and event planners serving corporate retreats, AGMs, and conferences should display a valid TIN so corporate clients deduct standard WHT rather than 10% double WHT, while separating food catering from logistics and decor rentals.',
    calcKind: 'wht',
    defaultAmount: 1_250_000,
    defaultWhtRate: 0.05,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Corporate Buffet Catering (100 Guests @ ₦9,500)', qty: 100, unitPrice: 9_500 },
      { description: 'Chafing Dishes, Canopy & Service Staff Setup', qty: 1, unitPrice: 300_000 },
    ],
    rules: [
      'Display your TIN on corporate event invoices so finance teams do not deduct double Withholding Tax.',
      'Specify event date, venue, and guest headcount clearly to avoid scope disputes.',
      'Small catering businesses under ₦100M annual turnover qualify for 0% CIT under NTA 2025.',
    ],
    checklist: [
      'Catering/event brand name and NRS TIN',
      'Event date, venue, and confirmed guest count',
      'Per-plate catering breakdown and rental/logistics fees',
      'Deposit schedule and corporate bank NUBAN',
    ],
    faqQ: 'Do corporate clients deduct Withholding Tax from catering invoices in Nigeria?',
    faqA: 'Yes, corporate payers generally deduct WHT on event and catering contracts above the ₦2M small-business threshold, and double the rate if the vendor lacks a TIN.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Win Corporate Catering Contracts With CAC + TIN',
    waitlistDesc: 'Get your Business Name and TIN registered in 48 hours to avoid double WHT deductions.',
  },
  {
    slug: 'photography-media-invoice-template-nigeria',
    name: 'Photography, Video & Media Production',
    shortTitle: 'Nigerian Photography, Videography & Content Production Invoice Template',
    subtitle: 'Send clean shoot-day, drone, and post-production invoices to brands, agencies, and event clients.',
    tldr: 'Nigerian photographers, videographers, and creative studios billing brands and agencies can itemize production shoot days, equipment rentals, and editing fees clearly while displaying their TIN to avoid a 10% double WHT deduction.',
    calcKind: 'wht',
    defaultAmount: 480_000,
    defaultWhtRate: 0.05,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Commercial Brand Shoot (Full-Day 4K Cinema Crew)', qty: 1, unitPrice: 320_000 },
      { description: 'Color Grading, Sound Mix & Social Cutdowns', qty: 1, unitPrice: 160_000 },
    ],
    rules: [
      'Include your TIN on brand and agency invoices to keep WHT at 5% instead of 10%.',
      'List usage rights, deliverable formats, and revision rounds inside item descriptions.',
      'Creative studios under ₦100M annual turnover qualify for small-business VAT exemption under NTA 2025.',
    ],
    checklist: [
      'Studio or creator name and NRS TIN',
      'Shoot date, deliverable count, and editing scope',
      'Small-business VAT status note',
      'Bank name and 10-digit NUBAN',
    ],
    faqQ: 'How much WHT do agencies deduct from Nigerian videographers and photographers?',
    faqA: 'Corporate clients and agencies typically deduct 5% WHT when a valid TIN is provided, or 10% if no TIN is shown on the invoice.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Creative Studio With CAC + TIN',
    waitlistDesc: 'Stop losing 10% double WHT on commercial brand shoots.',
  },
  {
    slug: 'real-estate-facility-invoice-template-nigeria',
    name: 'Real Estate & Facility Management',
    shortTitle: 'Nigerian Real Estate Agency, Service Charge & Facility Invoice Template',
    subtitle: 'Issue transparent rent, agency commission, diesel/power apportionment, and estate service-charge bills.',
    tldr: 'Nigerian property managers and facility firms should separate agency/management fees (subject to WHT) from pass-through estate utility/diesel service charges, while noting that residential rent enjoys specific exemptions under Nigerian tax rules.',
    calcKind: 'wht',
    defaultAmount: 1_800_000,
    defaultWhtRate: 0.1,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Annual Facility Management & Security Service Charge', qty: 1, unitPrice: 1_200_000 },
      { description: 'Quarterly Generator Diesel & Common-Area Power Pool', qty: 1, unitPrice: 600_000 },
    ],
    rules: [
      'Separate management/agency commissions from pass-through utility and diesel apportionments.',
      'Commercial property leases and agency commissions carry distinct WHT rules—display your TIN on every corporate invoice.',
      'Reference flat/unit number and billing period clearly for tenant reconciliation.',
    ],
    checklist: [
      'Property management company name, RC/BN, and NRS TIN',
      'Property address, unit number, and billing period',
      'Itemized breakdown of management fee vs. utility charges',
      'Dedicated estate or corporate bank NUBAN',
    ],
    faqQ: 'Does residential house rent attract 7.5% VAT in Nigeria?',
    faqA: 'Residential property rental is exempt from Value Added Tax in Nigeria, whereas commercial property services and management fees follow standard tax rules.',
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Get Property & Facility Tax Advisory Support',
    waitlistDesc: 'Connect with a Nigerian tax practitioner to structure service-charge and agency fee accounting.',
  },
  {
    slug: 'agro-commodity-invoice-template-nigeria',
    name: 'Agro-Commodity & Farm Produce',
    shortTitle: 'Nigerian Agro-Commodity, Grains & Farm Produce Invoice Template',
    subtitle: 'Bill food processors, aggregators, and institutional buyers with tonnage, moisture specs, and 0% VAT agricultural notes.',
    tldr: 'Under the Nigeria Tax Act 2025, basic agricultural produce and locally produced food items are exempt from 7.5% Value Added Tax (VAT), enabling Nigerian farmers, aggregators, and grain merchants to bill processors cleanly without adding VAT.',
    calcKind: 'vat',
    defaultAmount: 3_200_000,
    taxMode: 'ZERO_RATED',
    items: [
      { description: 'Cleaned Yellow Maize / Groundnuts (Metric Tons, Waybill #AG-19)', qty: 4, unitPrice: 800_000 },
    ],
    rules: [
      'Basic agricultural produce and staple food items are exempt from 7.5% VAT under the Nigeria Tax Act 2025.',
      'Include metric tonnage, bag count, and waybill/warehouse receipt references on processor invoices.',
      'Display your cooperative or company TIN so industrial buyers do not deduct doubled Withholding Tax.',
    ],
    checklist: [
      'Agro-enterprise or cooperative name and NRS TIN',
      'Commodity grade, bag count / metric tonnage, and waybill number',
      '0% VAT agricultural produce exemption note',
      'Corporate bank transfer NUBAN',
    ],
    faqQ: 'Are raw grains, groundnuts, and farm produce exempt from VAT in Nigeria?',
    faqA: 'Yes. Basic agricultural produce and essential food items remain exempt from 7.5% Value Added Tax under the Nigeria Tax Act 2025.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Agro-Trading Business With CAC + TIN',
    waitlistDesc: 'Supply major food processors and commodity exchanges with a verified TIN.',
  },
  {
    slug: 'school-training-invoice-template-nigeria',
    name: 'Private Schools, Tutors & EdTech',
    shortTitle: 'Nigerian Private School Fees, Training & EdTech Invoice Template',
    subtitle: 'Generate termly school fee bills and corporate training invoices with NTA 2025 educational VAT-exempt notes.',
    tldr: 'Educational services, tuition, and approved educational materials are exempt from 7.5% Value Added Tax (VAT) under the Nigeria Tax Act 2025, allowing Nigerian schools, training institutes, and tutors to issue 0% VAT fee schedules.',
    calcKind: 'vat',
    defaultAmount: 280_000,
    taxMode: 'ZERO_RATED',
    items: [
      { description: 'Termly Tuition & Laboratory Fee', qty: 1, unitPrice: 235_000 },
      { description: 'Textbooks & Digital Learning Portal Access', qty: 1, unitPrice: 45_000 },
    ],
    rules: [
      'Tuition and educational services are exempt from 7.5% VAT under the Nigeria Tax Act 2025.',
      'Include student name, class/cohort, and academic term on parent invoices for transparent record-keeping.',
      'For corporate staff training contracts, display your institute’s TIN to keep WHT at the standard rate.',
    ],
    checklist: [
      'School or training academy name and NRS TIN',
      'Student/trainee name, class or cohort, and term dates',
      '0% VAT educational exemption note',
      'School bank account NUBAN',
    ],
    faqQ: 'Do Nigerian schools and training centers charge 7.5% VAT on tuition?',
    faqA: 'No. Educational services and tuition are exempt from Value Added Tax under the Nigeria Tax Act 2025.',
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Get Annual Tax & PAYE Filing Support for Your School',
    waitlistDesc: 'Connect with an accredited tax advisor to manage school annual returns and staff PAYE schedules.',
  },
  {
    slug: 'auto-repair-fleet-invoice-template-nigeria',
    name: 'Auto Mechanics, Spare Parts & Fleet Care',
    shortTitle: 'Nigerian Auto Workshop, Spare Parts & Fleet Maintenance Invoice Template',
    subtitle: 'Separate spare parts from diagnostic/repair labor for corporate fleet managers and individual car owners.',
    tldr: 'Nigerian auto workshops and fleet service centers billing corporate fleet managers should separate replacement spare parts from mechanical labor on their invoices so finance teams apply accurate Withholding Tax rates.',
    calcKind: 'wht',
    defaultAmount: 460_000,
    defaultWhtRate: 0.02,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'OEM Brake Pads, Oil Filter & Synthetic Engine Oil', qty: 1, unitPrice: 340_000 },
      { description: 'Computerized Diagnostics & Fleet Servicing Labor', qty: 1, unitPrice: 120_000 },
    ],
    rules: [
      'Separate spare parts supplied from workshop service labor on corporate fleet invoices.',
      'Include vehicle registration plate numbers and mileage readings for fleet audit trails.',
      'Display your workshop TIN to prevent doubled WHT deductions by corporate fleet accounts.',
    ],
    checklist: [
      'Workshop name, address, and NRS TIN',
      'Vehicle plate number and make/model reference',
      'Separate lines for Spare Parts vs. Service Labor',
      'Bank transfer NUBAN details',
    ],
    faqQ: 'Why should Nigerian mechanics separate spare parts from labor on corporate invoices?',
    faqA: 'Parts supply is treated as supply of goods (lower WHT rate), whereas mechanical labor is a service. Separating them prevents corporate clients from deducting the higher service WHT rate on the parts cost.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Onboard Corporate Fleet Accounts With CAC + TIN',
    waitlistDesc: 'Get your auto workshop registered with CAC and NRS TIN in 48 hours.',
  },
  {
    slug: 'legal-services-invoice-template-nigeria',
    name: 'Legal Practitioners & Law Firms',
    shortTitle: 'Nigerian Legal Retainer, CAC Filing & Advisory Invoice Template',
    subtitle: 'Separate professional legal fees from statutory CAC/court filing disbursements under NTA 2025.',
    tldr: 'Nigerian law firms and legal practitioners should separate professional legal fees from statutory government filing disbursements (CAC, Land Registry, Court fees) so corporate clients calculate Withholding Tax only on earned legal fees, while noting that legal firms are excluded from the small-company CIT exemption.',
    calcKind: 'wht',
    defaultAmount: 900_000,
    defaultWhtRate: 0.05,
    defaultIsProfessional: true,
    taxMode: 'VAT_7_5',
    items: [
      { description: 'Commercial Contract Drafting & Regulatory Review Fee', qty: 1, unitPrice: 750_000 },
      { description: 'Statutory Filing & Stamp Duty Disbursement (Reimbursable)', qty: 1, unitPrice: 150_000 },
    ],
    rules: [
      'Separate professional legal fees from statutory government disbursements so WHT and VAT apply only to professional fees.',
      'Incorporated law practices are classified as professional services under NTA 2025 and do not qualify for the 0% small-company CIT rate.',
      'Display your firm’s TIN on every corporate retainer bill to prevent 10% double WHT deductions.',
    ],
    checklist: [
      'Law firm name, address, and NRS TIN',
      'Matter reference and separate lines for Legal Fees vs. Disbursements',
      '7.5% VAT calculation on professional fees (where applicable)',
      'Client/Firm bank NUBAN details',
    ],
    faqQ: 'Should corporate clients deduct WHT on statutory CAC or court filing reimbursements?',
    faqA: 'No. When statutory government filing disbursements are clearly itemized separately from legal fees, Withholding Tax should apply only to the professional fee portion.',
    waitlistFeature: 'TAX_CONSULTANT_MATCH',
    waitlistHeading: 'Connect With a Specialist Tax Accounting Partner',
    waitlistDesc: 'Streamline WHT credit note reconciliation and annual CIT returns for your practice.',
  },
  {
    slug: 'accounting-audit-invoice-template-nigeria',
    name: 'Accounting, Audit & Tax Firms',
    shortTitle: 'Nigerian Accounting, Bookkeeping & Audit Services Invoice Template',
    subtitle: 'Bill SME and corporate clients for monthly bookkeeping, payroll, and statutory audit engagements.',
    tldr: 'Nigerian accounting, bookkeeping, and tax practices fall under professional services under the Nigeria Tax Act 2025, making clean fee-vs-disbursement itemization, valid TIN display, and WHT credit tracking essential.',
    calcKind: 'wht',
    defaultAmount: 550_000,
    defaultWhtRate: 0.05,
    defaultIsProfessional: true,
    taxMode: 'VAT_7_5',
    items: [
      { description: 'Monthly Bookkeeping, Payroll & Management Accounts', qty: 1, unitPrice: 400_000 },
      { description: 'Annual Statutory Tax Computation & Filing', qty: 1, unitPrice: 150_000 },
    ],
    rules: [
      'Display your firm’s TIN on every client invoice to keep WHT at 5% and request WHT credit notes for annual CIT offset.',
      'Separate professional advisory fees from out-of-pocket statutory filing charges.',
      'Accounting firms are excluded from the 0% small-company CIT exemption under NTA 2025.',
    ],
    checklist: [
      'Practice name, ICAN/CITN affiliation note, and NRS TIN',
      'Engagement period and deliverable summary',
      '7.5% VAT breakdown (where applicable)',
      'Firm corporate bank NUBAN',
    ],
    faqQ: 'Do accounting firms qualify for the ₦100M small business CIT exemption under NTA 2025?',
    faqA: 'No. Companies offering accounting, auditing, or tax advisory services are excluded from the small-company 0% CIT exemption under NTA 2025.',
    waitlistFeature: 'NRS_EINVOICE_STAMP',
    waitlistHeading: 'Partner With SabiTax for Client E-Invoicing & SME Leads',
    waitlistDesc: 'Join our accredited accounting partner network to receive pre-qualified SME tax filing referrals.',
  },
  {
    slug: 'printing-branding-invoice-template-nigeria',
    name: 'Printing, Branding & Signage',
    shortTitle: 'Nigerian Commercial Printing, Packaging & Signage Invoice Template',
    subtitle: 'Send itemized print-run, branded merchandise, and billboard/signage invoices to corporate marketing teams.',
    tldr: 'Nigerian commercial printers and branding vendors supplying corporate marketing departments should display their TIN on every invoice to avoid doubled Withholding Tax deductions and itemize unit print quantities clearly.',
    calcKind: 'wht',
    defaultAmount: 780_000,
    defaultWhtRate: 0.02,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Corporate Product Packaging Boxes (1,000 Units @ ₦580)', qty: 1000, unitPrice: 580 },
      { description: 'Branded Roll-Up Banners & Event Backdrop', qty: 4, unitPrice: 50_000 },
    ],
    rules: [
      'Include your TIN on corporate branding invoices so finance teams do not apply doubled WHT rates.',
      'Specify print quantities, paper/material GSM specs, and unit prices for quick procurement sign-off.',
      'Small print shops under ₦100M annual turnover qualify for 0% CIT under NTA 2025.',
    ],
    checklist: [
      'Printing press / branding company name and NRS TIN',
      'Quantity, unit price, and print specifications',
      'VAT status note under NTA 2025',
      'Corporate bank transfer NUBAN',
    ],
    faqQ: 'What WHT rate applies to printed packaging and branded materials in Nigeria?',
    faqA: 'Supply of printed goods generally attracts the 2% resident goods WHT rate when a valid TIN is provided, or 4% (doubled) without a TIN.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Get CAC + TIN Registered to Supply Corporate Brands',
    waitlistDesc: 'Avoid double WHT deductions on agency and corporate print contracts.',
  },
  {
    slug: 'security-cleaning-services-invoice-template-nigeria',
    name: 'Security & Industrial Cleaning',
    shortTitle: 'Nigerian Security Guard & Corporate Facility Cleaning Invoice Template',
    subtitle: 'Bill estates, offices, and banks for monthly guard deployment and janitorial services.',
    tldr: 'Nigerian private security and industrial cleaning contractors billing corporate offices and residential estates should issue recurring monthly invoices displaying their TIN, guard/janitor headcount, and bank NUBAN.',
    calcKind: 'wht',
    defaultAmount: 960_000,
    defaultWhtRate: 0.05,
    taxMode: 'VAT_7_5',
    items: [
      { description: '24/7 Trained Security Operatives (4 Guards @ ₦165,000/mo)', qty: 4, unitPrice: 165_000 },
      { description: 'Daily Office Janitorial & Hygiene Consumables', qty: 1, unitPrice: 300_000 },
    ],
    rules: [
      'Display your company TIN clearly so corporate and estate clients deduct standard WHT rather than 10%.',
      'Specify the service month and personnel headcount for smooth monthly accounts-payable processing.',
      'Separate cleaning consumables supplied from monthly manpower service fees where helpful.',
    ],
    checklist: [
      'Company CAC name, RC number, and NRS TIN',
      'Billing month, site location, and guard/cleaner count',
      '7.5% VAT breakdown (where applicable)',
      'Corporate bank account NUBAN',
    ],
    faqQ: 'How can cleaning and security contractors get paid faster by corporate offices?',
    faqA: 'Sending a structured digital invoice with your TIN, PO reference, and one-tap NUBAN details before the 25th of each month speeds up corporate payment runs.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Formalize Your Facility Service Company With CAC + TIN',
    waitlistDesc: 'Meet corporate procurement onboarding requirements in 48 hours.',
  },
  {
    slug: 'interior-design-furniture-invoice-template-nigeria',
    name: 'Interior Design & Furniture Makers',
    shortTitle: 'Nigerian Interior Design & Custom Furniture Invoice Template',
    subtitle: 'Itemize custom woodwork, soft furnishings, and space-planning fees for residential and office fit-outs.',
    tldr: 'Nigerian interior designers and furniture workshops executing office or commercial fit-outs should separate furniture fabrication/supply from design consultancy fees to optimize Withholding Tax deductions and protect project cash flow.',
    calcKind: 'wht',
    defaultAmount: 2_400_000,
    defaultWhtRate: 0.02,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Custom Executive Conference Table & 10 Ergonomic Chairs', qty: 1, unitPrice: 1_950_000 },
      { description: '3D Space Planning & On-Site Installation Supervision', qty: 1, unitPrice: 450_000 },
    ],
    rules: [
      'Separate custom furniture supply from interior design consultancy fees on corporate fit-out invoices.',
      'Display your TIN to prevent doubled WHT deductions on milestone payments.',
      'Small furniture workshops under ₦100M annual turnover qualify for 0% CIT under NTA 2025.',
    ],
    checklist: [
      'Studio or workshop name and NRS TIN',
      'Milestone stage (e.g., 60% Production Deposit / 40% Delivery Balance)',
      'Separate lines for Furniture Supply vs. Design Supervision',
      'Bank transfer NUBAN details',
    ],
    faqQ: 'Should interior designers split furniture supply and design fees on corporate invoices?',
    faqA: 'Yes. Separating physical furniture supply from design consultancy prevents corporate finance teams from applying the higher service WHT rate to the entire furniture budget.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Interior & Furniture Brand With CAC + TIN',
    waitlistDesc: 'Win office and hospitality fit-out contracts with a verified TIN.',
  },
  {
    slug: 'beauty-salon-spa-invoice-template-nigeria',
    name: 'Beauty Salons, Spas & Makeup Artists',
    shortTitle: 'Nigerian Bridal Makeup, Hair Salon & Wellness Spa Invoice Template',
    subtitle: 'Send bridal booking invoices, wig/hair extension bills, and corporate shoot styling quotes on WhatsApp.',
    tldr: 'Nigerian makeup artists, hair stylists, and wellness spas earning under ₦100 million annually qualify for 0% CIT and small-business VAT exemption under NTA 2025, and can send clean WhatsApp booking invoices with instant bank transfer details.',
    calcKind: 'cit',
    defaultAmount: 220_000,
    defaultAssets: 10_000_000,
    defaultIsProfessional: false,
    taxMode: 'EXEMPT_SMALL_BIZ',
    items: [
      { description: 'Bridal Makeup Package (Traditional + White Wedding)', qty: 1, unitPrice: 180_000 },
      { description: 'On-Location Travel & Touch-Up Kit', qty: 1, unitPrice: 40_000 },
    ],
    rules: [
      'Beauty salons, spas, and makeup studios under ₦100M annual turnover qualify for 0% CIT and small-business VAT exemption under NTA 2025.',
      'Include your TIN when billing production houses, TV networks, or corporate events so WHT stays at 5% instead of 10%.',
      'Specify event date and deposit balance clearly on bridal bookings.',
    ],
    checklist: [
      'Beauty brand / studio name and WhatsApp contact',
      'Booking date, package details, and travel fee',
      'Small-business VAT exemption note',
      '10-digit NUBAN for fast deposit confirmation',
    ],
    faqQ: 'Do bridal makeup artists and salons in Nigeria need to charge 7.5% VAT?',
    faqA: 'Small beauty businesses below the statutory VAT turnover threshold do not need to charge 7.5% VAT under NTA 2025 small-business provisions.',
    waitlistFeature: 'CAC_TIN_SETUP',
    waitlistHeading: 'Register Your Beauty Brand With CAC + TIN in 48 Hours',
    waitlistDesc: 'Bill media agencies and corporate productions without losing 10% double WHT.',
  },
];

const INDUSTRY_TOPICS: SeoTopic[] = INDUSTRY_SEEDS.map((seed) => ({
  slug: seed.slug,
  category: 'invoice-template',
  badge: `${seed.name} Template`,
  title: seed.shortTitle,
  metaDescription: seed.subtitle,
  h1: `${seed.name} Invoice Template (Nigeria — NGN)`,
  subtitle: seed.subtitle,
  tldrAnswer: seed.tldr,
  calculatorKind: seed.calcKind,
  defaultAmount: seed.defaultAmount,
  defaultAssets: seed.defaultAssets ?? 20_000_000,
  defaultWhtRate: seed.defaultWhtRate,
  defaultIsProfessional: seed.defaultIsProfessional ?? false,
  recommendedTaxMode: seed.taxMode,
  prefillItems: seed.items,
  keyRules: seed.rules,
  invoiceChecklist: seed.checklist,
  faqs: [
    { question: seed.faqQ, answer: seed.faqA },
    {
      question: 'Is SabiTax free for Nigerian small businesses and freelancers?',
      answer:
        'Yes. Generating NTA 2025-compliant invoices, downloading PDFs, and sharing hosted WhatsApp payment links on SabiTax is free with zero signup required.',
    },
  ],
  waitlistFeature: seed.waitlistFeature,
  waitlistHeading: seed.waitlistHeading,
  waitlistDescription: seed.waitlistDesc,
  waitlistButtonText: 'Get Priority Setup →',
  lastModified: LAST_UPDATED,
}));

// 3. Programmatic Nigerian Commercial Hub Tax & Invoicing Guides (12 Pages)
interface StateHubSeed {
  slug: string;
  cityState: string;
  stateRevenueBody: string;
  commercialFocus: string;
  defaultTurnover: number;
}

const STATE_HUB_SEEDS: StateHubSeed[] = [
  {
    slug: 'lagos-sme-tax-invoice-guide',
    cityState: 'Lagos State',
    stateRevenueBody: 'Lagos State Internal Revenue Service (LIRS)',
    commercialFocus: 'tech startups, importers, agencies, logistics operators, and Lekki/Ikeja SMEs',
    defaultTurnover: 65_000_000,
  },
  {
    slug: 'abuja-fct-sme-tax-invoice-guide',
    cityState: 'Abuja (FCT)',
    stateRevenueBody: 'FCT Internal Revenue Service (FCT-IRS)',
    commercialFocus: 'consultants, contractors, NGOs, hospitality operators, and Wuse/Garki/Idu businesses',
    defaultTurnover: 48_000_000,
  },
  {
    slug: 'port-harcourt-rivers-sme-tax-invoice-guide',
    cityState: 'Port Harcourt, Rivers State',
    stateRevenueBody: 'Rivers State Internal Revenue Service (RIRS)',
    commercialFocus: 'oil-and-gas service vendors, marine logistics, engineering contractors, and retail SMEs',
    defaultTurnover: 72_000_000,
  },
  {
    slug: 'kano-sme-tax-invoice-guide',
    cityState: 'Kano State',
    stateRevenueBody: 'Kano State Internal Revenue Service (KIRS)',
    commercialFocus: 'agro-commodity traders, manufacturers, textile merchants, and northern distribution hubs',
    defaultTurnover: 55_000_000,
  },
  {
    slug: 'ogun-sme-tax-invoice-guide',
    cityState: 'Ogun State (Agbara / Sagamu / Abeokuta)',
    stateRevenueBody: 'Ogun State Internal Revenue Service (OGIRS)',
    commercialFocus: 'industrial suppliers, haulage operators, packaging firms, and manufacturing vendors',
    defaultTurnover: 60_000_000,
  },
  {
    slug: 'ibadan-oyo-sme-tax-invoice-guide',
    cityState: 'Ibadan, Oyo State',
    stateRevenueBody: 'Oyo State Internal Revenue Service (OYSIRS)',
    commercialFocus: 'agro-processors, educational institutions, clinics, and commercial distributors',
    defaultTurnover: 32_000_000,
  },
  {
    slug: 'benin-edo-sme-tax-invoice-guide',
    cityState: 'Benin City, Edo State',
    stateRevenueBody: 'Edo State Internal Revenue Service (EIRS)',
    commercialFocus: 'hospitality businesses, construction contractors, logistics fleets, and retail traders',
    defaultTurnover: 28_000_000,
  },
  {
    slug: 'anambra-onitsha-sme-tax-invoice-guide',
    cityState: 'Onitsha & Awka, Anambra State',
    stateRevenueBody: 'Anambra State Internal Revenue Service (AiRS)',
    commercialFocus: 'wholesale importers, spare-parts merchants, FMCG distributors, and manufacturers',
    defaultTurnover: 78_000_000,
  },
  {
    slug: 'uyo-akwa-ibom-sme-tax-invoice-guide',
    cityState: 'Uyo, Akwa Ibom State',
    stateRevenueBody: 'Akwa Ibom State Internal Revenue Service (AKIRS)',
    commercialFocus: 'engineering contractors, hospitality providers, digital agencies, and marine vendors',
    defaultTurnover: 35_000_000,
  },
  {
    slug: 'delta-warri-asaba-sme-tax-invoice-guide',
    cityState: 'Warri & Asaba, Delta State',
    stateRevenueBody: 'Delta State Board of Internal Revenue (DBIR)',
    commercialFocus: 'energy-sector subcontractors, haulage fleets, construction firms, and commercial traders',
    defaultTurnover: 52_000_000,
  },
  {
    slug: 'enugu-sme-tax-invoice-guide',
    cityState: 'Enugu State',
    stateRevenueBody: 'Enugu State Internal Revenue Service (ESIRS)',
    commercialFocus: 'tech hubs, private schools, healthcare clinics, real estate developers, and retailers',
    defaultTurnover: 30_000_000,
  },
  {
    slug: 'kaduna-sme-tax-invoice-guide',
    cityState: 'Kaduna State',
    stateRevenueBody: 'Kaduna State Internal Revenue Service (KADIRS)',
    commercialFocus: 'agro-allied businesses, engineering contractors, training academies, and distributors',
    defaultTurnover: 34_000_000,
  },
];

const STATE_HUB_TOPICS: SeoTopic[] = STATE_HUB_SEEDS.map((hub) => ({
  slug: hub.slug,
  category: 'state-tax-guide',
  badge: `${hub.cityState} Tax Guide`,
  title: `${hub.cityState} SME Tax & Invoice Compliance Guide (NTA 2025) — SabiTax`,
  metaDescription: `Free NTA 2025 tax calculator and invoice generator for ${hub.cityState} SMEs. Understand federal NRS CIT/VAT rules vs. ${hub.stateRevenueBody} obligations.`,
  h1: `${hub.cityState} Small Business Tax & Invoice Generator Guide`,
  subtitle: `Built for ${hub.commercialFocus}—check your 0% CIT status and send compliant Naira invoices.`,
  tldrAnswer: `Incorporated businesses operating in ${hub.cityState} remit federal Company Income Tax (0% for non-professional small companies with ≤ ₦100M turnover and ≤ ₦250M fixed assets) and 7.5% VAT to the Nigeria Revenue Service (NRS), while employee PAYE and sole-proprietor Personal Income Tax are administered by the ${hub.stateRevenueBody}.`,
  calculatorKind: 'cit',
  defaultAmount: hub.defaultTurnover,
  defaultAssets: 30_000_000,
  defaultIsProfessional: false,
  recommendedTaxMode: 'EXEMPT_SMALL_BIZ',
  prefillItems: [
    { description: `Commercial Supply / Service (${hub.cityState})`, qty: 1, unitPrice: 300_000 },
  ],
  keyRules: [
    `Incorporated companies in ${hub.cityState} with ≤ ₦100M annual turnover and ≤ ₦250M fixed assets pay 0% federal CIT under NTA 2025 (excluding professional services).`,
    `Employee PAYE and unincorporated business-name Personal Income Tax in ${hub.cityState} are remitted to the ${hub.stateRevenueBody}.`,
    'Displaying a valid 13-digit NRS TIN on every invoice prevents corporate buyers from deducting double Withholding Tax.',
    `Emerging businesses (< ₦1B turnover) in ${hub.cityState} enter the NRS e-invoicing scope on July 1, 2027.`,
  ],
  invoiceChecklist: [
    `Registered business name and ${hub.cityState} operating address`,
    '13-digit NRS Tax Identification Number (TIN)',
    'Clear NTA 2025 VAT status (Small Business Exempt or 7.5% VAT)',
    '10-digit NUBAN bank account details for instant transfer',
  ],
  faqs: [
    {
      question: `Which tax authority collects Company Income Tax vs. PAYE in ${hub.cityState}?`,
      answer: `The federal Nigeria Revenue Service (NRS) administers Company Income Tax (CIT) and Value Added Tax (VAT) for limited companies, while the ${hub.stateRevenueBody} administers employee PAYE and Personal Income Tax for residents and sole proprietors.`,
    },
    {
      question: `Can small businesses in ${hub.cityState} generate NTA 2025 invoices for free?`,
      answer: `Yes. Businesses in ${hub.cityState} can use SabiTax to create free PDF invoices, calculate VAT/WHT, and share hosted WhatsApp payment links with zero signup.`,
    },
  ],
  waitlistFeature: 'TAX_CONSULTANT_MATCH',
  waitlistHeading: `Connect With a Verified Tax Practitioner in ${hub.cityState}`,
  waitlistDescription: `Get help with annual NRS filings, ${hub.stateRevenueBody} PAYE compliance, and TIN setup.`,
  waitlistButtonText: 'Match With Local Advisor →',
  lastModified: LAST_UPDATED,
}));

// Combined & Validated Registry (42 Unique Pages)
export const SEO_TOPICS: SeoTopic[] = [
  ...CORE_PILLAR_TOPICS,
  ...INDUSTRY_TOPICS,
  ...STATE_HUB_TOPICS,
];

// Build-time duplicate-slug guard + O(1) Map lookup
const slugMap = new Map<string, SeoTopic>();
for (const topic of SEO_TOPICS) {
  if (slugMap.has(topic.slug)) {
    throw new Error(`Duplicate SEO_TOPICS slug detected: "${topic.slug}"`);
  }
  slugMap.set(topic.slug, topic);
}

export const SEO_TOPICS_BY_SLUG: ReadonlyMap<string, SeoTopic> = slugMap;

export function getSeoTopicBySlug(slug: string): SeoTopic | undefined {
  return SEO_TOPICS_BY_SLUG.get(slug.trim().toLowerCase());
}

export function getSeoTopicsByCategory(category: SeoCategory): SeoTopic[] {
  return SEO_TOPICS.filter((topic) => topic.category === category);
}

/**
 * Returns category-diverse related pages: up to 3 from the same category
 * plus up to 3 core calculators/guides so internal link equity flows cleanly.
 */
export function getRelatedSeoTopics(currentSlug: string, limit = 6): SeoTopic[] {
  const current = getSeoTopicBySlug(currentSlug);
  if (!current) return SEO_TOPICS.slice(0, limit);

  const sameCategory = SEO_TOPICS.filter(
    (t) => t.slug !== current.slug && t.category === current.category
  ).slice(0, 3);

  const coreCrossLinks = CORE_PILLAR_TOPICS.filter(
    (t) => t.slug !== current.slug && !sameCategory.some((s) => s.slug === t.slug)
  ).slice(0, Math.max(0, limit - sameCategory.length));

  return [...sameCategory, ...coreCrossLinks].slice(0, limit);
}