import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import leadsRoutes from './routes/leads.js';
import webhookRoutes from './routes/webhooks.js';
import crmRoutes from './routes/crm.js';
import { isSupabaseConfigured, syncAllWithSupabase } from './supabaseSync.js';

initDatabase();
const initialSyncPromise = syncAllWithSupabase().catch((err) => {
  console.warn('[Startup Supabase sync failed]', err?.message || err);
});

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DEFAULT_ORIGINS = [
  'https://aliasestates.site',
  'https://www.aliasestates.site',
  'https://brucefx.club',
  'https://www.brucefx.club',
  'http://localhost:2026',
  'http://localhost:5173',
  'http://localhost:5174',
];
const envOrigins = (process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const ALLOWED_ORIGINS = Array.from(new Set([...DEFAULT_ORIGINS, ...envOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '25mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'alias-realtor-leads-api',
    primaryDb: isSupabaseConfigured() ? 'supabase' : 'sqlite-pc',
    backupDb: 'sqlite-pc',
  });
});

app.use(['/api/auth', '/api/leads', '/api/webhooks', '/api/crm'], async (_req, _res, next) => {
  await initialSyncPromise;
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/crm', crmRoutes);

app.listen(PORT, () => {
  console.log(`ALIAS Realtor Leads API running on http://localhost:${PORT}`);
  setInterval(() => {
    syncAllWithSupabase();
  }, 30000);
});
