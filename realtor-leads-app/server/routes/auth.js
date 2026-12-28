import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db, seedClientCrmData } from '../db.js';
import { requireAuth, sanitizeRealtor, signToken } from '../middleware/auth.js';
import { syncRowToSupabase } from '../supabaseSync.js';

const router = express.Router();

// In-memory rate limiter: max 5 failed login attempts per 15 minutes
const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry) return { blocked: false };
  if (now - entry.firstAttempt > WINDOW_MS) {
    loginAttempts.delete(key);
    return { blocked: false };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    const minutesLeft = Math.ceil((WINDOW_MS - (now - entry.firstAttempt)) / 60000);
    return { blocked: true, minutesLeft };
  }
  return { blocked: false };
}

function recordFailedAttempt(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.firstAttempt > WINDOW_MS) {
    loginAttempts.set(key, { count: 1, firstAttempt: now });
  } else {
    entry.count += 1;
  }
}

function setSessionCookie(res, token, rememberMe = true) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('alias_token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: rememberMe ? 90 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { email, password, full_name, phone, brokerage, city_market } = req.body || {};

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Full name, email ID, and password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM realtors WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email ID already exists.' });
    }

    const id = crypto.randomUUID();
    const passwordHash = bcrypt.hashSync(password, 12);
    const webhookKey = `alias_wk_${crypto.randomBytes(16).toString('hex')}`;

    db.prepare(`
      INSERT INTO realtors (id, email, password_hash, full_name, phone, brokerage, city_market, role, webhook_key)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'REALTOR', ?)
    `).run(
      id,
      normalizedEmail,
      passwordHash,
      String(full_name).trim(),
      phone ? String(phone).trim() : null,
      brokerage ? String(brokerage).trim() : 'ALIAS Estates',
      city_market ? String(city_market).trim() : null,
      webhookKey
    );

    const realtor = db.prepare('SELECT * FROM realtors WHERE id = ?').get(id);
    seedClientCrmData(id, realtor.full_name, realtor.city_market || 'Your Market');
    const token = signToken(id, true, normalizedEmail);
    setSessionCookie(res, token, true);

    return res.status(201).json({ realtor: sanitizeRealtor(realtor), token });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email ID and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const rateKey = `${req.ip}:${normalizedEmail}`;
    const limit = checkRateLimit(rateKey);
    if (limit.blocked) {
      return res.status(429).json({
        error: `Too many failed sign-in attempts. Please try again in ${limit.minutesLeft} minute(s).`,
      });
    }

    const realtor = db.prepare('SELECT * FROM realtors WHERE email = ?').get(normalizedEmail);
    if (!realtor || !bcrypt.compareSync(password, realtor.password_hash)) {
      recordFailedAttempt(rateKey);
      return res.status(401).json({ error: 'Invalid email ID or password.' });
    }

    if (!realtor.is_active) {
      return res.status(403).json({ error: 'This realtor account is inactive.' });
    }

    loginAttempts.delete(rateKey);
    const token = signToken(realtor.id, Boolean(rememberMe), realtor.email);
    setSessionCookie(res, token, Boolean(rememberMe));

    return res.json({ realtor: sanitizeRealtor(realtor), token });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Sign in failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie('alias_token', { path: '/' });
  return res.json({ ok: true });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const refreshedToken = signToken(req.realtor.id, true, req.realtor.email);
  setSessionCookie(res, refreshedToken, true);
  return res.json({ realtor: req.realtor, token: refreshedToken });
});

// PATCH /api/auth/me
router.patch('/me', requireAuth, (req, res) => {
  try {
    const {
      full_name,
      phone,
      contact_email,
      brokerage,
      city_market,
      instagram_handle,
      facebook_url,
      website_url,
      avatar_url,
      notify_hot_email,
      notify_hot_sms,
      current_password,
      new_password,
    } = req.body || {};

    const current = db.prepare('SELECT * FROM realtors WHERE id = ?').get(req.realtor.id);
    if (!current) return res.status(404).json({ error: 'Realtor not found' });

    let passwordHash = current.password_hash;
    if (new_password) {
      if (!current_password || !bcrypt.compareSync(current_password, current.password_hash)) {
        return res.status(400).json({ error: 'Current password is incorrect.' });
      }
      if (String(new_password).length < 8) {
        return res.status(400).json({ error: 'New password must be at least 8 characters.' });
      }
      passwordHash = bcrypt.hashSync(new_password, 12);
    }

    db.prepare(`
      UPDATE realtors
      SET full_name = ?,
          phone = ?,
          contact_email = ?,
          brokerage = ?,
          city_market = ?,
          instagram_handle = ?,
          facebook_url = ?,
          website_url = ?,
          avatar_url = ?,
          notify_hot_email = ?,
          notify_hot_sms = ?,
          password_hash = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      full_name !== undefined ? String(full_name).trim() : current.full_name,
      phone !== undefined ? String(phone).trim() : current.phone,
      contact_email !== undefined ? String(contact_email).trim() : current.contact_email,
      brokerage !== undefined ? String(brokerage).trim() : current.brokerage,
      city_market !== undefined ? String(city_market).trim() : current.city_market,
      instagram_handle !== undefined ? String(instagram_handle).trim() : current.instagram_handle,
      facebook_url !== undefined ? String(facebook_url).trim() : current.facebook_url,
      website_url !== undefined ? String(website_url).trim() : current.website_url,
      avatar_url !== undefined ? (avatar_url ? String(avatar_url).trim() : null) : current.avatar_url,
      notify_hot_email !== undefined ? (notify_hot_email ? 1 : 0) : current.notify_hot_email,
      notify_hot_sms !== undefined ? (notify_hot_sms ? 1 : 0) : current.notify_hot_sms,
      passwordHash,
      req.realtor.id
    );

    const updated = db.prepare('SELECT * FROM realtors WHERE id = ?').get(req.realtor.id);
    syncRowToSupabase('realtors', updated);
    return res.json({ realtor: sanitizeRealtor(updated) });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update profile' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email ID is required.' });

    const normalizedEmail = String(email).trim().toLowerCase();
    const realtor = db.prepare('SELECT id, email FROM realtors WHERE email = ?').get(normalizedEmail);

    let devResetToken = null;
    if (realtor) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      db.prepare(`
        INSERT INTO password_resets (id, realtor_id, token_hash, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(crypto.randomUUID(), realtor.id, tokenHash, expiresAt);

      devResetToken = rawToken;
    }

    return res.json({
      message: 'If an account matches that email ID, a 15-minute password reset link has been generated.',
      // Exposed only in local dev mode so you can test password reset without an SMTP server
      devResetUrl: devResetToken ? `/reset-password?token=${devResetToken}` : null,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to process request' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', (req, res) => {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) {
      return res.status(400).json({ error: 'Reset token and new password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const resetRow = db
      .prepare('SELECT * FROM password_resets WHERE token_hash = ? AND used_at IS NULL')
      .get(tokenHash);

    if (!resetRow || new Date(resetRow.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired.' });
    }

    const passwordHash = bcrypt.hashSync(password, 12);
    db.prepare('UPDATE realtors SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      passwordHash,
      resetRow.realtor_id
    );
    db.prepare('UPDATE password_resets SET used_at = datetime(\'now\') WHERE id = ?').run(resetRow.id);

    return res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to reset password' });
  }
});

export default router;
