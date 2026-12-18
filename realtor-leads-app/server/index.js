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

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_ORIGIN,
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

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/crm', crmRoutes);

app.listen(PORT, () => {
  console.log(`ALIAS Realtor Leads API running on http://localhost:${PORT}`);
  syncAllWithSupabase();
  setInterval(() => {
    syncAllWithSupabase();
  }, 30000);
});
