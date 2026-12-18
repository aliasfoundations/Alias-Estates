import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { computeLeadScore, deriveTemperature } from '../scoring.js';

const router = express.Router();

// POST /api/webhooks/leads
// Accepts incoming leads from ALIAS Website, Meta/Instagram Lead Ads, Zapier, or IDX
router.post('/leads', (req, res) => {
  try {
    const apiKey =
      req.headers['x-api-key'] ||
      req.query.key ||
      req.body?.api_key;

    if (!apiKey) {
      return res.status(401).json({ error: 'Missing x-api-key header or key parameter.' });
    }

    const realtor = db
      .prepare('SELECT * FROM realtors WHERE webhook_key = ? AND is_active = 1')
      .get(String(apiKey));

    if (!realtor) {
      return res.status(403).json({ error: 'Invalid webhook API key.' });
    }

    const body = req.body || {};
    if (!body.full_name && !body.name) {
      return res.status(400).json({ error: 'full_name is required.' });
    }

    const payload = {
      full_name: body.full_name || body.name,
      email: body.email || null,
      phone: body.phone || null,
      lead_type: body.lead_type || 'Buyer',
      source: body.source || 'Website Audit',
      budget_min: body.budget_min ? Number(body.budget_min) : null,
      budget_max: body.budget_max ? Number(body.budget_max) : null,
      target_area: body.target_area || null,
      timeline: body.timeline || null,
      property_interest: body.property_interest || null,
      pre_approved: body.pre_approved ? 1 : 0,
      notes_summary: body.notes_summary || body.notes || null,
    };

    const score = computeLeadScore(payload);
    const temperature = deriveTemperature(score, body.temperature);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    // Auto-set follow-up to 5 minutes from now for Hot leads, 4 hours for others
    const followUpMs = temperature === 'Hot' ? 5 * 60 * 1000 : 4 * 3600 * 1000;
    const nextFollowUp = new Date(Date.now() + followUpMs).toISOString();

    db.prepare(`
      INSERT INTO leads (
        id, realtor_id, full_name, email, phone, lead_type, temperature, status, source,
        budget_min, budget_max, target_area, timeline, property_interest, pre_approved,
        notes_summary, score, next_follow_up_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      realtor.id,
      String(payload.full_name).trim(),
      payload.email,
      payload.phone,
      payload.lead_type,
      temperature,
      payload.source,
      payload.budget_min,
      payload.budget_max,
      payload.target_area,
      payload.timeline,
      payload.property_interest,
      payload.pre_approved,
      payload.notes_summary,
      score,
      nextFollowUp,
      now,
      now
    );

    db.prepare(`
      INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
      VALUES (?, ?, ?, 'NOTE', ?, ?)
    `).run(
      crypto.randomUUID(),
      id,
      realtor.id,
      `Webhook lead captured from ${payload.source} (Score: ${score}/100, ${temperature}).`,
      now
    );

    return res.status(201).json({
      ok: true,
      lead_id: id,
      score,
      temperature,
      hot_alert_triggered: temperature === 'Hot' && Boolean(realtor.notify_hot_email || realtor.notify_hot_sms),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Webhook ingestion failed' });
  }
});

export default router;
