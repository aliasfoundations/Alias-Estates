import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db, seedClientCrmData } from '../db.js';
import { requireAdmin, requireAuth, sanitizeRealtor } from '../middleware/auth.js';
import {
  deleteRowFromSupabase,
  markMessagesReadInSupabase,
  syncRowToSupabase,
} from '../supabaseSync.js';

const router = express.Router();
router.use(requireAuth);

// Real-time Server-Sent Events (SSE) hub for instant portal sync
const sseClients = new Map(); // clientId -> Set<res>
const sseAdmins = new Set(); // Set<res>

function emitUpdate(clientId, type, extra = {}) {
  const payload = `data: ${JSON.stringify({ type, clientId, ...extra })}\n\n`;
  if (clientId && sseClients.has(clientId)) {
    for (const res of sseClients.get(clientId)) {
      res.write(payload);
    }
  }
  for (const res of sseAdmins) {
    res.write(payload);
  }
}

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

  const isAdmin = req.realtor?.role === 'ADMIN';
  const clientId = req.realtor?.id;

  if (isAdmin) {
    sseAdmins.add(res);
  } else if (clientId) {
    if (!sseClients.has(clientId)) sseClients.set(clientId, new Set());
    sseClients.get(clientId).add(res);
  }

  const heartbeat = setInterval(() => {
    res.write(': ping\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    if (isAdmin) {
      sseAdmins.delete(res);
    } else if (clientId && sseClients.has(clientId)) {
      sseClients.get(clientId).delete(res);
    }
  });
});

function parseDoc(row) {
  if (!row) return null;
  let details = {};
  try {
    details = row.details_json ? JSON.parse(row.details_json) : {};
  } catch {
    details = {};
  }
  return { ...row, details };
}

function getClientBundle(clientId) {
  const calendarPosts = db
    .prepare('SELECT * FROM crm_calendar_posts WHERE client_id = ? ORDER BY day ASC, created_at ASC')
    .all(clientId);
  const contentItems = db
    .prepare('SELECT * FROM crm_content_items WHERE client_id = ? ORDER BY created_at DESC')
    .all(clientId);
  const documents = db
    .prepare('SELECT * FROM crm_documents WHERE client_id = ? ORDER BY doc_type ASC')
    .all(clientId)
    .map(parseDoc);
  const messages = db
    .prepare('SELECT * FROM crm_messages WHERE client_id = ? ORDER BY created_at ASC')
    .all(clientId);
  return { calendarPosts, contentItems, documents, messages };
}

// ==========================================
// CLIENT ENDPOINTS
// ==========================================

router.get('/overview', (req, res) => {
  const bundle = getClientBundle(req.realtor.id);
  return res.json(bundle);
});

router.post('/calendar/approve-all', (req, res) => {
  db.prepare(
    `UPDATE crm_calendar_posts
     SET status = 'Approved', updated_at = datetime('now')
     WHERE client_id = ? AND status != 'Posted'`
  ).run(req.realtor.id);
  const calendarPosts = db
    .prepare('SELECT * FROM crm_calendar_posts WHERE client_id = ? ORDER BY day ASC')
    .all(req.realtor.id);
  for (const row of calendarPosts) syncRowToSupabase('crm_calendar_posts', row);
  emitUpdate(req.realtor.id, 'calendar_updated');
  return res.json({ calendarPosts });
});

router.patch('/calendar/:id', (req, res) => {
  const { status } = req.body || {};
  const existing = db
    .prepare('SELECT * FROM crm_calendar_posts WHERE id = ? AND client_id = ?')
    .get(req.params.id, req.realtor.id);
  if (!existing) return res.status(404).json({ error: 'Calendar post not found' });

  db.prepare(
    `UPDATE crm_calendar_posts SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status || existing.status, existing.id);

  const updated = db.prepare('SELECT * FROM crm_calendar_posts WHERE id = ?').get(existing.id);
  syncRowToSupabase('crm_calendar_posts', updated);
  emitUpdate(req.realtor.id, 'calendar_updated');
  return res.json({ post: updated });
});

router.post('/content', (req, res) => {
  const { format, title, hook, caption, duration, target_date } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Content topic is required.' });

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_content_items (id, client_id, format, title, hook, caption, duration, target_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Requested')
  `).run(
    id,
    req.realtor.id,
    format || 'Reel',
    String(title).trim(),
    hook || 'Custom client request — hook in production.',
    caption || 'Requested directly from your ALIAS Estates Client CRM.',
    duration || (format === 'Carousel' ? '5 slides' : format === 'Story' ? '3 frames' : '0:45'),
    target_date || null
  );

  const item = db.prepare('SELECT * FROM crm_content_items WHERE id = ?').get(id);
  syncRowToSupabase('crm_content_items', item);
  emitUpdate(req.realtor.id, 'content_updated');
  return res.status(201).json({ item });
});

router.patch('/content/:id', (req, res) => {
  const { status } = req.body || {};
  const existing = db
    .prepare('SELECT * FROM crm_content_items WHERE id = ? AND client_id = ?')
    .get(req.params.id, req.realtor.id);
  if (!existing) return res.status(404).json({ error: 'Content item not found' });

  db.prepare(
    `UPDATE crm_content_items SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status || existing.status, existing.id);

  const updated = db.prepare('SELECT * FROM crm_content_items WHERE id = ?').get(existing.id);
  syncRowToSupabase('crm_content_items', updated);
  emitUpdate(req.realtor.id, 'content_updated');
  return res.json({ item: updated });
});

router.patch('/documents/:id', (req, res) => {
  const { status } = req.body || {};
  const existing = db
    .prepare('SELECT * FROM crm_documents WHERE id = ? AND client_id = ?')
    .get(req.params.id, req.realtor.id);
  if (!existing) return res.status(404).json({ error: 'Document not found' });

  db.prepare(
    `UPDATE crm_documents SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status || existing.status, existing.id);

  const updated = db.prepare('SELECT * FROM crm_documents WHERE id = ?').get(existing.id);
  syncRowToSupabase('crm_documents', updated);
  emitUpdate(req.realtor.id, 'document_updated');
  return res.json({ document: parseDoc(updated) });
});

router.post('/messages', (req, res) => {
  const { body } = req.body || {};
  if (!body || !String(body).trim()) {
    return res.status(400).json({ error: 'Message text is required.' });
  }
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_messages (id, client_id, sender_role, sender_name, body, is_read)
    VALUES (?, ?, 'CLIENT', ?, ?, 0)
  `).run(id, req.realtor.id, req.realtor.full_name, String(body).trim());

  const message = db.prepare('SELECT * FROM crm_messages WHERE id = ?').get(id);
  syncRowToSupabase('crm_messages', message);
  emitUpdate(req.realtor.id, 'new_message', { senderRole: 'CLIENT', message });
  return res.status(201).json({ message });
});

router.post('/messages/mark-read', (req, res) => {
  db.prepare(
    `UPDATE crm_messages SET is_read = 1 WHERE client_id = ? AND sender_role = 'ADMIN'`
  ).run(req.realtor.id);
  markMessagesReadInSupabase(req.realtor.id, 'ADMIN');
  return res.json({ ok: true });
});

// ==========================================
// INSTAGRAM-STYLE 1:1 DIRECT MESSAGES (DM)
// ==========================================

function parseDmTag(body = '') {
  const match = String(body).match(/^\[\[to:([^\]]+)\]\]\s*/);
  if (!match) return { recipientId: null, text: String(body) };
  return { recipientId: match[1], text: String(body).slice(match[0].length) };
}

function getPrimaryAdminId() {
  const bruce = db.prepare("SELECT id FROM realtors WHERE role = 'ADMIN' AND LOWER(full_name) = 'bruce' AND is_active = 1").get();
  if (bruce) return bruce.id;
  const first = db.prepare("SELECT id FROM realtors WHERE role = 'ADMIN' AND is_active = 1 ORDER BY created_at ASC").get();
  return first?.id || null;
}

function getDmThreadRows(me, peer) {
  if (me.role === 'ADMIN' && peer.role === 'ADMIN') {
    return db
      .prepare(
        `SELECT * FROM crm_messages
         WHERE sender_role = 'ADMIN_DM'
           AND ((client_id = ? AND sender_name = ?) OR (client_id = ? AND sender_name = ?))
         ORDER BY created_at ASC`
      )
      .all(peer.id, me.full_name, me.id, peer.full_name)
      .map((m) => ({
        ...m,
        isMine: m.sender_name === me.full_name,
        isUnread: m.client_id === me.id && m.sender_name === peer.full_name && !m.is_read,
      }));
  }

  const clientRow = me.role === 'ADMIN' ? peer : me;
  const adminRow = me.role === 'ADMIN' ? me : peer;
  const primaryAdminId = getPrimaryAdminId();
  const isPrimaryAdmin = adminRow.id === primaryAdminId;

  const all = db
    .prepare("SELECT * FROM crm_messages WHERE client_id = ? AND sender_role IN ('ADMIN', 'CLIENT') ORDER BY created_at ASC")
    .all(clientRow.id);

  return all
    .filter((m) => {
      if (m.sender_role === 'ADMIN') {
        if (m.sender_name === adminRow.full_name) return true;
        if (isPrimaryAdmin && m.sender_name === 'ALIAS Estates Team') return true;
        return false;
      }
      const { recipientId } = parseDmTag(m.body);
      if (recipientId) return recipientId === adminRow.id;
      return isPrimaryAdmin;
    })
    .map((m) => {
      const { text } = parseDmTag(m.body);
      const isMine = me.role === 'ADMIN' ? m.sender_role === 'ADMIN' : m.sender_role === 'CLIENT';
      return {
        ...m,
        body: text,
        isMine,
        isUnread: !isMine && !m.is_read,
      };
    });
}

router.get('/dm/contacts', (req, res) => {
  const me = req.realtor;
  const visibleAdminEmails = ['bruce@aliasestates.com', 'deja@aliasestates.com'];
  let contacts = [];
  if (me.role === 'ADMIN') {
    const otherAdmins = db
      .prepare(
        "SELECT id, full_name, email, role, city_market, avatar_url, phone, contact_email, brokerage, instagram_handle, facebook_url, website_url FROM realtors WHERE role = 'ADMIN' AND id != ? AND LOWER(email) IN ('bruce@aliasestates.com', 'deja@aliasestates.com') AND is_active = 1 ORDER BY full_name ASC"
      )
      .all(me.id);
    const clients = db
      .prepare("SELECT id, full_name, email, role, city_market, avatar_url, phone, contact_email, brokerage, instagram_handle, facebook_url, website_url FROM realtors WHERE role = 'REALTOR' AND is_active = 1 ORDER BY created_at DESC")
      .all();
    contacts = [...otherAdmins, ...clients];
  } else {
    contacts = db
      .prepare(
        "SELECT id, full_name, email, role, city_market, avatar_url, phone, contact_email, brokerage, instagram_handle, facebook_url, website_url FROM realtors WHERE role = 'ADMIN' AND LOWER(email) IN ('bruce@aliasestates.com', 'deja@aliasestates.com') AND is_active = 1 ORDER BY full_name ASC"
      )
      .all();
  }

  const enriched = contacts.map((peer) => {
    const msgs = getDmThreadRows(me, peer);
    const last = msgs[msgs.length - 1] || null;
    const unreadCount = msgs.filter((m) => m.isUnread).length;
    return {
      id: peer.id,
      full_name: peer.full_name,
      email: peer.email,
      role: peer.role,
      city_market: peer.city_market,
      avatar_url: peer.avatar_url || null,
      phone: peer.phone || null,
      contact_email: peer.contact_email || null,
      brokerage: peer.brokerage || null,
      instagram_handle: peer.instagram_handle || null,
      facebook_url: peer.facebook_url || null,
      website_url: peer.website_url || null,
      lastMessage: last ? last.body : '',
      lastMessageAt: last ? last.created_at : null,
      unreadCount,
    };
  });

  return res.json({ contacts: enriched });
});

router.get('/dm/:peerId/messages', (req, res) => {
  const me = req.realtor;
  const peer = db.prepare('SELECT * FROM realtors WHERE id = ? AND is_active = 1').get(req.params.peerId);
  if (!peer) return res.status(404).json({ error: 'Contact not found.' });
  if (me.role !== 'ADMIN' && peer.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Clients can only message ALIAS Admins (Bruce & Deja).' });
  }

  const messages = getDmThreadRows(me, peer);

  // Mark unread messages in this thread as read
  if (me.role === 'ADMIN' && peer.role === 'ADMIN') {
    db.prepare("UPDATE crm_messages SET is_read = 1 WHERE sender_role = 'ADMIN_DM' AND client_id = ? AND sender_name = ?").run(
      me.id,
      peer.full_name
    );
  } else {
    const unreadIds = messages.filter((m) => m.isUnread).map((m) => m.id);
    if (unreadIds.length > 0) {
      const stmt = db.prepare('UPDATE crm_messages SET is_read = 1 WHERE id = ?');
      for (const mid of unreadIds) {
        stmt.run(mid);
        const row = db.prepare('SELECT * FROM crm_messages WHERE id = ?').get(mid);
        if (row) syncRowToSupabase('crm_messages', row);
      }
    }
  }

  return res.json({
    peer: sanitizeRealtor(peer),
    messages,
  });
});

router.post('/dm/:peerId/messages', (req, res) => {
  const me = req.realtor;
  const peer = db.prepare('SELECT * FROM realtors WHERE id = ? AND is_active = 1').get(req.params.peerId);
  if (!peer) return res.status(404).json({ error: 'Contact not found.' });
  if (me.role !== 'ADMIN' && peer.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Clients can only message ALIAS Admins (Bruce & Deja).' });
  }

  const { body } = req.body || {};
  const text = String(body || '').trim();
  if (!text) return res.status(400).json({ error: 'Message text is required.' });

  const id = crypto.randomUUID();
  let clientId = peer.id;
  let senderRole = 'ADMIN';
  let storedBody = text;

  if (me.role === 'ADMIN' && peer.role === 'ADMIN') {
    clientId = peer.id;
    senderRole = 'ADMIN_DM';
    storedBody = text;
  } else if (me.role === 'ADMIN') {
    clientId = peer.id;
    senderRole = 'ADMIN';
    storedBody = text;
  } else {
    clientId = me.id;
    senderRole = 'CLIENT';
    storedBody = `[[to:${peer.id}]] ${text}`;
  }

  db.prepare(`
    INSERT INTO crm_messages (id, client_id, sender_role, sender_name, body, is_read)
    VALUES (?, ?, ?, ?, ?, 0)
  `).run(id, clientId, senderRole, me.full_name, storedBody);

  const inserted = db.prepare('SELECT * FROM crm_messages WHERE id = ?').get(id);
  syncRowToSupabase('crm_messages', inserted);

  const cleanMessage = { ...inserted, body: text, isMine: true };
  emitUpdate(clientId, 'new_message', { senderRole, message: cleanMessage });
  return res.status(201).json({ message: cleanMessage });
});

// ==========================================
// ADMIN ENDPOINTS (ALIAS TEAM)
// ==========================================

router.get('/admin/clients', requireAdmin, (_req, res) => {
  const clients = db
    .prepare("SELECT * FROM realtors WHERE role = 'REALTOR' ORDER BY created_at DESC")
    .all()
    .map((c) => {
      const safe = sanitizeRealtor(c);
      const unreadCount = db
        .prepare("SELECT COUNT(*) AS cnt FROM crm_messages WHERE client_id = ? AND sender_role = 'CLIENT' AND is_read = 0")
        .get(c.id).cnt;
      const postCount = db
        .prepare('SELECT COUNT(*) AS cnt FROM crm_calendar_posts WHERE client_id = ?')
        .get(c.id).cnt;
      const contentCount = db
        .prepare('SELECT COUNT(*) AS cnt FROM crm_content_items WHERE client_id = ?')
        .get(c.id).cnt;
      const subDoc = db
        .prepare("SELECT status FROM crm_documents WHERE client_id = ? AND doc_type = 'SUBSCRIPTION'")
        .get(c.id);
      const subscription_plan = subDoc?.status === 'Quarterly' ? 'Quarterly' : 'Monthly';
      const reelsDoc = db
        .prepare("SELECT details_json FROM crm_documents WHERE client_id = ? AND doc_type = 'REELS_METRICS'")
        .get(c.id);
      let reelsMetrics = [];
      try {
        const parsed = reelsDoc?.details_json ? JSON.parse(reelsDoc.details_json) : {};
        if (Array.isArray(parsed?.entries)) reelsMetrics = parsed.entries;
      } catch {
        reelsMetrics = [];
      }
      return { ...safe, unreadCount, postCount, contentCount, subscription_plan, reelsMetrics };
    });
  return res.json({ clients });
});

router.post('/admin/clients', requireAdmin, (req, res) => {
  const { full_name, email, password, phone, brokerage, city_market, subscription_plan } = req.body || {};
  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM realtors WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'A client with this email already exists.' });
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

  seedClientCrmData(id, String(full_name).trim(), city_market ? String(city_market).trim() : 'Your Market');
  const plan = subscription_plan === 'Quarterly' ? 'Quarterly' : 'Monthly';
  const subId = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_documents (id, client_id, doc_type, title, status, amount, due_date, summary, details_json)
    VALUES (?, ?, 'SUBSCRIPTION', 'Subscription Plan', ?, '', '', 'Client subscription model', '{}')
  `).run(subId, id, plan);
  const subRow = db.prepare('SELECT * FROM crm_documents WHERE id = ?').get(subId);
  syncRowToSupabase('crm_documents', subRow);

  const created = db.prepare('SELECT * FROM realtors WHERE id = ?').get(id);
  syncRowToSupabase('realtors', created);
  return res.status(201).json({ client: { ...sanitizeRealtor(created), subscription_plan: plan } });
});

router.get('/admin/clients/:clientId', requireAdmin, (req, res) => {
  const clientRow = db.prepare('SELECT * FROM realtors WHERE id = ?').get(req.params.clientId);
  if (!clientRow) return res.status(404).json({ error: 'Client not found' });

  db.prepare(
    "UPDATE crm_messages SET is_read = 1 WHERE client_id = ? AND sender_role = 'CLIENT'"
  ).run(clientRow.id);
  markMessagesReadInSupabase(clientRow.id, 'CLIENT');

  const bundle = getClientBundle(clientRow.id);
  return res.json({ client: sanitizeRealtor(clientRow), ...bundle });
});

router.patch('/admin/clients/:clientId', requireAdmin, (req, res) => {
  const current = db.prepare('SELECT * FROM realtors WHERE id = ?').get(req.params.clientId);
  if (!current) return res.status(404).json({ error: 'Client not found' });

  const {
    full_name,
    phone,
    contact_email,
    brokerage,
    city_market,
    instagram_handle,
    facebook_url,
    website_url,
    password,
  } = req.body || {};

  const nextHash =
    password && String(password).length >= 8
      ? bcrypt.hashSync(String(password), 12)
      : current.password_hash;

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
    nextHash,
    current.id
  );

  const updated = db.prepare('SELECT * FROM realtors WHERE id = ?').get(current.id);
  syncRowToSupabase('realtors', updated);
  emitUpdate(current.id, 'client_updated');
  return res.json({ client: sanitizeRealtor(updated) });
});

router.post('/admin/clients/:clientId/calendar', requireAdmin, (req, res) => {
  const { day, title, type, platform, status, image, caption } = req.body || {};
  if (!day || !title) return res.status(400).json({ error: 'Day and title are required.' });

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_calendar_posts (id, client_id, day, month_label, title, type, platform, status, image, caption)
    VALUES (?, ?, ?, 'October 2026', ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.params.clientId,
    Number(day),
    String(title).trim(),
    type || 'Reel',
    platform || 'Instagram',
    status || 'Scheduled',
    image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
    caption || ''
  );

  const post = db.prepare('SELECT * FROM crm_calendar_posts WHERE id = ?').get(id);
  syncRowToSupabase('crm_calendar_posts', post);
  emitUpdate(req.params.clientId, 'calendar_updated');
  return res.status(201).json({ post });
});

router.patch('/admin/calendar/:id', requireAdmin, (req, res) => {
  const current = db.prepare('SELECT * FROM crm_calendar_posts WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ error: 'Calendar post not found' });

  const { day, title, type, platform, status, image, caption } = req.body || {};
  db.prepare(`
    UPDATE crm_calendar_posts
    SET day = ?, title = ?, type = ?, platform = ?, status = ?, image = ?, caption = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    day !== undefined ? Number(day) : current.day,
    title !== undefined ? String(title).trim() : current.title,
    type !== undefined ? type : current.type,
    platform !== undefined ? platform : current.platform,
    status !== undefined ? status : current.status,
    image !== undefined ? image : current.image,
    caption !== undefined ? caption : current.caption,
    current.id
  );

  const post = db.prepare('SELECT * FROM crm_calendar_posts WHERE id = ?').get(current.id);
  syncRowToSupabase('crm_calendar_posts', post);
  emitUpdate(current.client_id, 'calendar_updated');
  return res.json({ post });
});

router.delete('/admin/calendar/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT client_id FROM crm_calendar_posts WHERE id = ?').get(req.params.id);
  db.prepare('DELETE FROM crm_calendar_posts WHERE id = ?').run(req.params.id);
  deleteRowFromSupabase('crm_calendar_posts', req.params.id);
  if (existing) emitUpdate(existing.client_id, 'calendar_updated');
  return res.json({ ok: true });
});

router.post('/admin/clients/:clientId/content', requireAdmin, (req, res) => {
  const { format, title, hook, caption, duration, target_date, status } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Title is required.' });

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_content_items (id, client_id, format, title, hook, caption, duration, target_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.params.clientId,
    format || 'Reel',
    String(title).trim(),
    hook || '',
    caption || '',
    duration || '0:45',
    target_date || null,
    status || 'Ready to Post'
  );

  const item = db.prepare('SELECT * FROM crm_content_items WHERE id = ?').get(id);
  syncRowToSupabase('crm_content_items', item);
  emitUpdate(req.params.clientId, 'content_updated');
  return res.status(201).json({ item });
});

router.patch('/admin/content/:id', requireAdmin, (req, res) => {
  const current = db.prepare('SELECT * FROM crm_content_items WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ error: 'Content item not found' });

  const { format, title, hook, caption, duration, target_date, status } = req.body || {};
  db.prepare(`
    UPDATE crm_content_items
    SET format = ?, title = ?, hook = ?, caption = ?, duration = ?, target_date = ?, status = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    format ?? current.format,
    title !== undefined ? String(title).trim() : current.title,
    hook ?? current.hook,
    caption ?? current.caption,
    duration ?? current.duration,
    target_date !== undefined ? target_date : current.target_date,
    status ?? current.status,
    current.id
  );

  const item = db.prepare('SELECT * FROM crm_content_items WHERE id = ?').get(current.id);
  syncRowToSupabase('crm_content_items', item);
  emitUpdate(current.client_id, 'content_updated');
  return res.json({ item });
});

router.delete('/admin/content/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT client_id FROM crm_content_items WHERE id = ?').get(req.params.id);
  db.prepare('DELETE FROM crm_content_items WHERE id = ?').run(req.params.id);
  deleteRowFromSupabase('crm_content_items', req.params.id);
  if (existing) emitUpdate(existing.client_id, 'content_updated');
  return res.json({ ok: true });
});

router.put('/admin/clients/:clientId/documents/:docType', requireAdmin, (req, res) => {
  const docType = String(req.params.docType).toUpperCase();
  if (!['PROPOSAL', 'CONTRACT', 'INVOICE', 'SUBSCRIPTION', 'REELS_METRICS'].includes(docType)) {
    return res.status(400).json({ error: 'Invalid document type' });
  }

  const { title, status, amount, due_date, summary, details } = req.body || {};
  const existing = db
    .prepare('SELECT * FROM crm_documents WHERE client_id = ? AND doc_type = ?')
    .get(req.params.clientId, docType);

  if (existing) {
    db.prepare(`
      UPDATE crm_documents
      SET title = ?, status = ?, amount = ?, due_date = ?, summary = ?, details_json = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      title ?? existing.title,
      status ?? existing.status,
      amount ?? existing.amount,
      due_date ?? existing.due_date,
      summary ?? existing.summary,
      details !== undefined ? JSON.stringify(details) : existing.details_json,
      existing.id
    );
    const updated = db.prepare('SELECT * FROM crm_documents WHERE id = ?').get(existing.id);
    syncRowToSupabase('crm_documents', updated);
    emitUpdate(req.params.clientId, 'document_updated');
    return res.json({ document: parseDoc(updated) });
  }

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_documents (id, client_id, doc_type, title, status, amount, due_date, summary, details_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.params.clientId,
    docType,
    title || docType,
    status || 'Pending',
    amount || '',
    due_date || '',
    summary || '',
    JSON.stringify(details || {})
  );
  const created = db.prepare('SELECT * FROM crm_documents WHERE id = ?').get(id);
  syncRowToSupabase('crm_documents', created);
  emitUpdate(req.params.clientId, 'document_updated');
  return res.status(201).json({ document: parseDoc(created) });
});

router.delete('/admin/clients/:clientId/documents/:docType', requireAdmin, (req, res) => {
  const docType = String(req.params.docType).toUpperCase();
  const existing = db
    .prepare('SELECT id FROM crm_documents WHERE client_id = ? AND doc_type = ?')
    .get(req.params.clientId, docType);
  if (existing) {
    db.prepare('DELETE FROM crm_documents WHERE id = ?').run(existing.id);
    deleteRowFromSupabase('crm_documents', existing.id);
    emitUpdate(req.params.clientId, 'document_updated');
  }
  return res.json({ ok: true });
});

router.post('/admin/clients/:clientId/messages', requireAdmin, (req, res) => {
  const { body } = req.body || {};
  if (!body || !String(body).trim()) {
    return res.status(400).json({ error: 'Message text is required.' });
  }

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_messages (id, client_id, sender_role, sender_name, body, is_read)
    VALUES (?, ?, 'ADMIN', ?, ?, 0)
  `).run(id, req.params.clientId, req.realtor.full_name || 'ALIAS Estates Team', String(body).trim());

  const message = db.prepare('SELECT * FROM crm_messages WHERE id = ?').get(id);
  syncRowToSupabase('crm_messages', message);
  emitUpdate(req.params.clientId, 'new_message', { senderRole: 'ADMIN', message });
  return res.status(201).json({ message });
});

// ==========================================
// ADMIN STRATEGY BOARDS (MIRO WHITEBOARDS)
// ==========================================

router.get('/admin/boards', requireAdmin, (_req, res) => {
  const rows = db
    .prepare('SELECT id, title, strokes_json, items_json, is_editable, created_at, updated_at FROM crm_boards ORDER BY updated_at DESC')
    .all();
  const boards = rows.map((r) => {
    let strokeCount = 0;
    let itemCount = 0;
    try {
      strokeCount = JSON.parse(r.strokes_json || '[]').length;
      itemCount = JSON.parse(r.items_json || '[]').length;
    } catch {}
    return {
      id: r.id,
      title: r.title,
      strokeCount,
      itemCount,
      is_editable: Boolean(r.is_editable),
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  });
  return res.json({ boards });
});

router.get('/admin/boards/:id', requireAdmin, (req, res) => {
  const row = db.prepare('SELECT * FROM crm_boards WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Board not found' });
  let strokes = [];
  let items = [];
  try {
    strokes = JSON.parse(row.strokes_json || '[]');
    items = JSON.parse(row.items_json || '[]');
  } catch {}
  return res.json({
    board: {
      id: row.id,
      title: row.title,
      strokes,
      items,
      is_editable: Boolean(row.is_editable),
      created_at: row.created_at,
      updated_at: row.updated_at,
    },
  });
});

router.post('/admin/boards', requireAdmin, (req, res) => {
  const { title, strokes = [], items = [], is_editable = true } = req.body || {};
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO crm_boards (id, title, strokes_json, items_json, is_editable)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    id,
    String(title || 'Untitled Strategy Board').trim(),
    JSON.stringify(strokes),
    JSON.stringify(items),
    is_editable ? 1 : 0
  );
  const created = db.prepare('SELECT * FROM crm_boards WHERE id = ?').get(id);
  syncRowToSupabase('crm_boards', created);
  return res.status(201).json({ board: { ...created, is_editable: Boolean(created.is_editable) } });
});

router.put('/admin/boards/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM crm_boards WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Board not found' });
  const { title, strokes, items, is_editable } = req.body || {};
  if (!existing.is_editable && is_editable === undefined) {
    return res.status(403).json({ error: 'This board is locked (non-editable).' });
  }
  db.prepare(`
    UPDATE crm_boards
    SET title = ?, strokes_json = ?, items_json = ?, is_editable = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    title !== undefined ? String(title).trim() : existing.title,
    strokes !== undefined ? JSON.stringify(strokes) : existing.strokes_json,
    items !== undefined ? JSON.stringify(items) : existing.items_json,
    is_editable !== undefined ? (is_editable ? 1 : 0) : existing.is_editable,
    existing.id
  );
  const updated = db.prepare('SELECT * FROM crm_boards WHERE id = ?').get(existing.id);
  syncRowToSupabase('crm_boards', updated);
  return res.json({ board: { ...updated, is_editable: Boolean(updated.is_editable) } });
});

router.delete('/admin/boards/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM crm_boards WHERE id = ?').run(req.params.id);
  deleteRowFromSupabase('crm_boards', req.params.id);
  return res.json({ ok: true });
});

function parseCompactCount(raw) {
  if (!raw) return null;
  const cleaned = String(raw).trim().replace(/,/g, '').toUpperCase();
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([KM])?$/);
  if (!match) return null;
  const num = Number(match[1]);
  if (Number.isNaN(num)) return null;
  if (match[2] === 'M') return Math.round(num * 1_000_000);
  if (match[2] === 'K') return Math.round(num * 1_000);
  return Math.round(num);
}

async function fetchPublicReelStats(rawUrl) {
  let parsedUrl;
  try {
    parsedUrl = new URL(String(rawUrl || '').trim());
  } catch {
    return { ok: false, error: 'Please enter a valid Instagram Reel URL.' };
  }
  if (!/(^|\.)instagram\.com$/i.test(parsedUrl.hostname)) {
    return { ok: false, error: 'URL must be an instagram.com link.' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, error: `Instagram returned status ${res.status}.` };
    }
    const html = await res.text();
    const ogMatch =
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i);
    if (!ogMatch) {
      return { ok: false, error: 'Could not read public likes/comments from this Reel.' };
    }

    const desc = ogMatch[1];
    const likesMatch = desc.match(/([\d.,]+\s*[KM]?)\s+likes?/i);
    const commentsMatch = desc.match(/([\d.,]+\s*[KM]?)\s+comments?/i);
    const likes = likesMatch ? parseCompactCount(likesMatch[1]) : null;
    const comments = commentsMatch ? parseCompactCount(commentsMatch[1]) : null;

    if (likes === null && comments === null) {
      return { ok: false, error: 'Likes/comments were not visible in public metadata.' };
    }

    return {
      ok: true,
      likes: likes ?? 0,
      comments: comments ?? 0,
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'Failed to fetch Reel metadata.' };
  }
}

async function refreshClientReelMetrics(clientId) {
  const row = db
    .prepare("SELECT * FROM crm_documents WHERE client_id = ? AND doc_type = 'REELS_METRICS'")
    .get(clientId);
  if (!row) return { updatedCount: 0, entries: [] };

  let details = {};
  try {
    details = row.details_json ? JSON.parse(row.details_json) : {};
  } catch {
    details = {};
  }
  const entries = Array.isArray(details.entries) ? details.entries : [];
  let updatedCount = 0;

  const nextEntries = [];
  for (const item of entries) {
    if (item.reelUrl) {
      const stats = await fetchPublicReelStats(item.reelUrl);
      if (stats.ok) {
        updatedCount += 1;
        nextEntries.push({
          ...item,
          likes: stats.likes,
          comments: stats.comments,
          lastSyncedAt: new Date().toISOString(),
        });
        continue;
      }
    }
    nextEntries.push(item);
  }

  if (updatedCount > 0) {
    db.prepare(`
      UPDATE crm_documents
      SET details_json = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify({ ...details, entries: nextEntries }), row.id);
    const updated = db.prepare('SELECT * FROM crm_documents WHERE id = ?').get(row.id);
    syncRowToSupabase('crm_documents', updated);
    emitUpdate(clientId, 'documents_updated', { docType: 'REELS_METRICS' });
  }

  return { updatedCount, entries: nextEntries };
}

router.post('/admin/reels/fetch', requireAdmin, async (req, res) => {
  const { url } = req.body || {};
  const stats = await fetchPublicReelStats(url);
  if (!stats.ok) {
    return res.status(400).json({ error: stats.error });
  }
  return res.json(stats);
});

router.post('/admin/clients/:clientId/reels/refresh', requireAdmin, async (req, res) => {
  const result = await refreshClientReelMetrics(req.params.clientId);
  return res.json(result);
});

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
async function refreshAllReelsMetricsJob() {
  try {
    const rows = db
      .prepare("SELECT client_id FROM crm_documents WHERE doc_type = 'REELS_METRICS'")
      .all();
    for (const r of rows) {
      await refreshClientReelMetrics(r.client_id);
    }
  } catch (err) {
    console.warn('Reels 4h auto-refresh error:', err?.message || err);
  }
}
setInterval(refreshAllReelsMetricsJob, FOUR_HOURS_MS).unref?.();

export default router;
