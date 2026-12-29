import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { supabase } from '../supabaseSync.js';

const JWT_SECRET = process.env.JWT_SECRET || 'alias-estates-local-jwt-secret-key-2026';

export function signToken(realtorId, rememberMe = true, email = '') {
  return jwt.sign({ sub: realtorId, email }, JWT_SECRET, {
    expiresIn: rememberMe ? '90d' : '30d',
  });
}

export function sanitizeRealtor(row) {
  if (!row) return null;
  const { password_hash, ...safe } = row;
  return {
    ...safe,
    notify_hot_email: Boolean(safe.notify_hot_email),
    notify_hot_sms: Boolean(safe.notify_hot_sms),
    is_active: Boolean(safe.is_active),
  };
}

export async function requireAuth(req, res, next) {
  try {
    const cookieToken = req.cookies?.alias_token;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const queryToken = typeof req.query?.token === 'string' ? req.query.token : null;
    const candidates = [bearerToken, cookieToken, queryToken].filter(Boolean);

    if (candidates.length === 0) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let payload = null;
    for (const candidate of candidates) {
      try {
        payload = jwt.verify(candidate, JWT_SECRET);
        break;
      } catch {
        // Try next token candidate (e.g. valid Bearer token when cookie is stale)
      }
    }

    if (!payload) {
      return res.status(401).json({ error: 'Session expired or invalid' });
    }
    let realtor = db.prepare('SELECT * FROM realtors WHERE id = ? AND is_active = 1').get(payload.sub);
    if (!realtor && payload.email) {
      realtor = db.prepare('SELECT * FROM realtors WHERE email = ? AND is_active = 1').get(payload.email);
    }

    // Fallback: if local SQLite hasn't synced this realtor yet after a Render cold start, query Supabase directly
    if (!realtor && supabase) {
      try {
        let supaRow = null;
        if (payload.sub) {
          const { data } = await supabase.from('realtors').select('*').eq('id', payload.sub).maybeSingle();
          supaRow = data;
        }
        if (!supaRow && payload.email) {
          const { data } = await supabase.from('realtors').select('*').eq('email', payload.email).maybeSingle();
          supaRow = data;
        }
        if (supaRow && supaRow.is_active) {
          const cols = Object.keys(supaRow);
          const placeholders = cols.map(() => '?').join(', ');
          const updates = cols.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`).join(', ');
          db.prepare(
            `INSERT INTO realtors (${cols.join(', ')}) VALUES (${placeholders}) ON CONFLICT(id) DO UPDATE SET ${updates}`
          ).run(...cols.map((c) => supaRow[c]));
          realtor = supaRow;
        }
      } catch {
        return res.status(503).json({ error: 'Session verification temporarily unavailable' });
      }
    }

    if (!realtor) {
      return res.status(401).json({ error: 'Invalid or inactive session' });
    }

    req.realtor = sanitizeRealtor(realtor);
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.realtor?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}
