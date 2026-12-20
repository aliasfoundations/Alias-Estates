import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'alias-estates-local-jwt-secret-key-2026';

export function signToken(realtorId, rememberMe = false, email = '') {
  return jwt.sign({ sub: realtorId, email }, JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : '24h',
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

export function requireAuth(req, res, next) {
  try {
    const cookieToken = req.cookies?.alias_token;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const queryToken = typeof req.query?.token === 'string' ? req.query.token : null;
    const token = cookieToken || bearerToken || queryToken;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    let realtor = db.prepare('SELECT * FROM realtors WHERE id = ? AND is_active = 1').get(payload.sub);
    if (!realtor && payload.email) {
      realtor = db.prepare('SELECT * FROM realtors WHERE email = ? AND is_active = 1').get(payload.email);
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
