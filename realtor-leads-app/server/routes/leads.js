import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { computeLeadScore, deriveTemperature } from '../scoring.js';

const router = express.Router();
router.use(requireAuth);

// GET /api/leads
router.get('/', (req, res) => {
  try {
    const { status, type, temp, source, search, sort, followup } = req.query;

    const conditions = ['realtor_id = ?'];
    const params = [req.realtor.id];

    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (type && type !== 'All') {
      conditions.push('lead_type = ?');
      params.push(type);
    }
    if (temp && temp !== 'All') {
      conditions.push('temperature = ?');
      params.push(temp);
    }
    if (source && source !== 'All') {
      conditions.push('source = ?');
      params.push(source);
    }
    if (followup === 'due') {
      conditions.push("next_follow_up_at IS NOT NULL AND next_follow_up_at <= datetime('now', '+24 hours') AND status NOT IN ('Closed', 'Lost')");
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim().toLowerCase()}%`;
      conditions.push(
        '(LOWER(full_name) LIKE ? OR LOWER(COALESCE(email, \'\')) LIKE ? OR LOWER(COALESCE(target_area, \'\')) LIKE ? OR LOWER(COALESCE(property_interest, \'\')) LIKE ?)'
      );
      params.push(q, q, q, q);
    }

    let orderBy = 'created_at DESC';
    if (sort === 'score') orderBy = 'score DESC, created_at DESC';
    else if (sort === 'budget') orderBy = 'COALESCE(budget_max, budget_min, 0) DESC';
    else if (sort === 'temp') {
      orderBy = "CASE temperature WHEN 'Hot' THEN 1 WHEN 'Warm' THEN 2 ELSE 3 END, score DESC";
    } else if (sort === 'followup') {
      orderBy = 'CASE WHEN next_follow_up_at IS NULL THEN 1 ELSE 0 END, next_follow_up_at ASC';
    }

    const sql = `SELECT * FROM leads WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`;
    const leads = db.prepare(sql).all(...params).map((row) => ({
      ...row,
      pre_approved: Boolean(row.pre_approved),
    }));

    return res.json({ leads });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch leads' });
  }
});

// POST /api/leads
router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    if (!body.full_name || !String(body.full_name).trim()) {
      return res.status(400).json({ error: 'Lead full name is required.' });
    }

    const score = computeLeadScore(body);
    const temperature = deriveTemperature(score, body.temperature);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO leads (
        id, realtor_id, full_name, email, phone, lead_type, temperature, status, source,
        budget_min, budget_max, target_area, timeline, property_interest, beds_baths,
        pre_approved, notes_summary, score, next_follow_up_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.realtor.id,
      String(body.full_name).trim(),
      body.email ? String(body.email).trim() : null,
      body.phone ? String(body.phone).trim() : null,
      body.lead_type || 'Buyer',
      temperature,
      body.status || 'New',
      body.source || 'Website Audit',
      body.budget_min ? Number(body.budget_min) : null,
      body.budget_max ? Number(body.budget_max) : null,
      body.target_area ? String(body.target_area).trim() : null,
      body.timeline ? String(body.timeline).trim() : null,
      body.property_interest ? String(body.property_interest).trim() : null,
      body.beds_baths ? String(body.beds_baths).trim() : null,
      body.pre_approved ? 1 : 0,
      body.notes_summary ? String(body.notes_summary).trim() : null,
      score,
      body.next_follow_up_at || null,
      now,
      now
    );

    db.prepare(`
      INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
      VALUES (?, ?, ?, 'NOTE', ?, ?)
    `).run(
      crypto.randomUUID(),
      id,
      req.realtor.id,
      `Lead added (${body.source || 'Manual'}) — Smart Score: ${score}/100 (${temperature}).`,
      now
    );

    const created = db.prepare('SELECT * FROM leads WHERE id = ?').get(id);
    return res.status(201).json({ lead: { ...created, pre_approved: Boolean(created.pre_approved) } });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to create lead' });
  }
});

// POST /api/leads/import
router.post('/import', (req, res) => {
  try {
    const { leads } = req.body || {};
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: 'Provide an array of leads to import.' });
    }

    const insertLead = db.prepare(`
      INSERT INTO leads (
        id, realtor_id, full_name, email, phone, lead_type, temperature, status, source,
        budget_min, budget_max, target_area, timeline, property_interest, pre_approved,
        notes_summary, score, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertActivity = db.prepare(`
      INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
      VALUES (?, ?, ?, 'NOTE', ?, ?)
    `);

    const now = new Date().toISOString();
    let importedCount = 0;

    for (const item of leads) {
      if (!item.full_name || !String(item.full_name).trim()) continue;
      const id = crypto.randomUUID();
      const score = computeLeadScore(item);
      const temperature = deriveTemperature(score, item.temperature);
      insertLead.run(
        id,
        req.realtor.id,
        String(item.full_name).trim(),
        item.email ? String(item.email).trim() : null,
        item.phone ? String(item.phone).trim() : null,
        item.lead_type || 'Buyer',
        temperature,
        item.status || 'New',
        item.source || 'CSV Import',
        item.budget_min ? Number(item.budget_min) : null,
        item.budget_max ? Number(item.budget_max) : null,
        item.target_area ? String(item.target_area).trim() : null,
        item.timeline ? String(item.timeline).trim() : null,
        item.property_interest ? String(item.property_interest).trim() : null,
        item.pre_approved ? 1 : 0,
        item.notes_summary ? String(item.notes_summary).trim() : null,
        score,
        now,
        now
      );
      insertActivity.run(
        crypto.randomUUID(),
        id,
        req.realtor.id,
        `Imported via CSV (Score: ${score}/100, ${temperature}).`,
        now
      );
      importedCount += 1;
    }

    return res.status(201).json({ importedCount });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'CSV import failed' });
  }
});

// GET /api/leads/:id
router.get('/:id', (req, res) => {
  try {
    const lead = db
      .prepare('SELECT * FROM leads WHERE id = ? AND realtor_id = ?')
      .get(req.params.id, req.realtor.id);

    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const activities = db
      .prepare('SELECT * FROM lead_activities WHERE lead_id = ? AND realtor_id = ? ORDER BY created_at DESC')
      .all(req.params.id, req.realtor.id);

    return res.json({
      lead: { ...lead, pre_approved: Boolean(lead.pre_approved) },
      activities,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to load lead' });
  }
});

// PATCH /api/leads/:id
router.patch('/:id', (req, res) => {
  try {
    const existing = db
      .prepare('SELECT * FROM leads WHERE id = ? AND realtor_id = ?')
      .get(req.params.id, req.realtor.id);

    if (!existing) return res.status(404).json({ error: 'Lead not found' });

    const body = req.body || {};
    const merged = {
      ...existing,
      ...body,
      pre_approved: body.pre_approved !== undefined ? (body.pre_approved ? 1 : 0) : existing.pre_approved,
    };

    const score = computeLeadScore(merged);
    const temperature =
      body.temperature !== undefined ? body.temperature : deriveTemperature(score, existing.temperature);
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE leads SET
        full_name = ?,
        email = ?,
        phone = ?,
        lead_type = ?,
        temperature = ?,
        status = ?,
        source = ?,
        budget_min = ?,
        budget_max = ?,
        target_area = ?,
        timeline = ?,
        property_interest = ?,
        beds_baths = ?,
        pre_approved = ?,
        notes_summary = ?,
        score = ?,
        next_follow_up_at = ?,
        updated_at = ?
      WHERE id = ? AND realtor_id = ?
    `).run(
      merged.full_name,
      merged.email,
      merged.phone,
      merged.lead_type,
      temperature,
      merged.status,
      merged.source,
      merged.budget_min !== null && merged.budget_min !== '' ? Number(merged.budget_min) : null,
      merged.budget_max !== null && merged.budget_max !== '' ? Number(merged.budget_max) : null,
      merged.target_area,
      merged.timeline,
      merged.property_interest,
      merged.beds_baths,
      merged.pre_approved,
      merged.notes_summary,
      score,
      merged.next_follow_up_at || null,
      now,
      req.params.id,
      req.realtor.id
    );

    if (body.status && body.status !== existing.status) {
      db.prepare(`
        INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
        VALUES (?, ?, ?, 'STATUS_CHANGE', ?, ?)
      `).run(
        crypto.randomUUID(),
        req.params.id,
        req.realtor.id,
        `Status changed from ${existing.status} to ${body.status}.`,
        now
      );
    }

    const updated = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
    const activities = db
      .prepare('SELECT * FROM lead_activities WHERE lead_id = ? ORDER BY created_at DESC')
      .all(req.params.id);

    return res.json({
      lead: { ...updated, pre_approved: Boolean(updated.pre_approved) },
      activities,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update lead' });
  }
});

// DELETE /api/leads/:id
router.delete('/:id', (req, res) => {
  try {
    const result = db
      .prepare('DELETE FROM leads WHERE id = ? AND realtor_id = ?')
      .run(req.params.id, req.realtor.id);

    if (result.changes === 0) return res.status(404).json({ error: 'Lead not found' });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to delete lead' });
  }
});

// POST /api/leads/:id/activities
router.post('/:id/activities', (req, res) => {
  try {
    const lead = db
      .prepare('SELECT * FROM leads WHERE id = ? AND realtor_id = ?')
      .get(req.params.id, req.realtor.id);

    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const { activity_type, content } = req.body || {};
    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Activity content is required.' });
    }

    const type = activity_type || 'NOTE';
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, req.params.id, req.realtor.id, type, String(content).trim(), now);

    if (['CALL', 'EMAIL', 'SMS', 'SHOWING'].includes(type)) {
      db.prepare('UPDATE leads SET last_contacted_at = ?, updated_at = ? WHERE id = ?').run(
        now,
        now,
        req.params.id
      );
    }

    const activity = db.prepare('SELECT * FROM lead_activities WHERE id = ?').get(id);
    return res.status(201).json({ activity });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to log activity' });
  }
});

export default router;
