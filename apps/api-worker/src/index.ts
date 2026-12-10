import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { invoiceRoutes } from './routes/invoices';
import { waitlistRoutes } from './routes/waitlist';
import { statsRoutes } from './routes/stats';
import { mcpRoutes } from './routes/mcp';
import type { WorkerEnv } from './lib/db';
import { leadsRoutes } from './routes/leads';

interface AppEnv extends WorkerEnv {
  ALLOWED_ORIGINS?: string;
}

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://sabitax.link',
  'https://www.sabitax.link',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
]);

function isAllowedOrigin(origin: string, customOriginsCsv?: string): boolean {
  if (!origin) return false;
  if (DEFAULT_ALLOWED_ORIGINS.has(origin)) return true;

  // Allow Cloudflare Pages preview deployments (e.g. https://abc123.sabitax-web.pages.dev)
  if (/^https:\/\/[a-z0-9-]+\.pages\.dev$/i.test(origin)) {
    return true;
  }

  if (customOriginsCsv) {
    const extra = customOriginsCsv
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (extra.includes(origin)) return true;
  }

  return false;
}

const app = new Hono<{ Bindings: AppEnv }>();

// 1. Standard security headers
app.use('*', secureHeaders());

// 2. Cap incoming JSON payloads at 64 KB to protect edge CPU/memory
app.use(
  '*',
  bodyLimit({
    maxSize: 64 * 1024,
    onError: (c) => c.json({ error: 'Request payload too large (max 64KB)' }, 413),
  })
);

// 3. Scoped CORS for web app routes; open CORS for AI /mcp connectors
app.use('/mcp/*', cors());
app.use(
  '/api/*',
  cors({
    origin: (origin, c) =>
      isAllowedOrigin(origin, c.env.ALLOWED_ORIGINS) ? origin : 'https://sabitax.link',
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
    maxAge: 86400,
  })
);
app.use(
  '/stats/*',
  cors({
    origin: (origin, c) =>
      isAllowedOrigin(origin, c.env.ALLOWED_ORIGINS) ? origin : 'https://sabitax.link',
    allowMethods: ['GET', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
    maxAge: 86400,
  })
);

// 4. Health check with live Cloudflare D1 connectivity probe
app.get('/health', async (c) => {
  c.header('Cache-Control', 'no-store');
  try {
    await c.env.DB.prepare('SELECT 1').first();
    return c.json({
      status: 'ok',
      service: 'sabitax-api',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check D1 probe failed:', err);
    return c.json(
      {
        status: 'degraded',
        service: 'sabitax-api',
        database: 'unreachable',
        timestamp: new Date().toISOString(),
      },
      503
    );
  }
});

// 5. Feature Routes
app.route('/api/invoices', invoiceRoutes);
app.route('/api/waitlist', waitlistRoutes);
app.route('/stats', statsRoutes);
app.route('/api', leadsRoutes);
app.route('/mcp', mcpRoutes);

// 6. Structured JSON 404 & Global Error Handlers
app.notFound((c) => c.json({ error: 'Endpoint not found' }, 404));

app.onError((err, c) => {
  console.error('Unhandled worker exception:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;