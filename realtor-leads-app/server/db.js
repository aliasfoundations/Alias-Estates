import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { computeLeadScore, deriveTemperature } from './scoring.js';

const dataDir = path.resolve(process.cwd(), 'server', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'realtor_leads.db');
export const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS realtors (
      id                TEXT PRIMARY KEY,
      email             TEXT UNIQUE NOT NULL,
      password_hash     TEXT NOT NULL,
      full_name         TEXT NOT NULL,
      phone             TEXT,
      brokerage         TEXT,
      city_market       TEXT,
      avatar_url        TEXT,
      role              TEXT NOT NULL DEFAULT 'REALTOR',
      webhook_key       TEXT UNIQUE NOT NULL,
      notify_hot_email  INTEGER NOT NULL DEFAULT 1,
      notify_hot_sms    INTEGER NOT NULL DEFAULT 0,
      is_active         INTEGER NOT NULL DEFAULT 1,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leads (
      id                TEXT PRIMARY KEY,
      realtor_id        TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      full_name         TEXT NOT NULL,
      email             TEXT,
      phone             TEXT,
      lead_type         TEXT NOT NULL DEFAULT 'Buyer',
      temperature       TEXT NOT NULL DEFAULT 'Warm',
      status            TEXT NOT NULL DEFAULT 'New',
      source            TEXT NOT NULL DEFAULT 'Instagram',
      budget_min        INTEGER,
      budget_max        INTEGER,
      target_area       TEXT,
      timeline          TEXT,
      property_interest TEXT,
      beds_baths        TEXT,
      pre_approved      INTEGER NOT NULL DEFAULT 0,
      notes_summary     TEXT,
      score             INTEGER NOT NULL DEFAULT 50,
      last_contacted_at TEXT,
      next_follow_up_at TEXT,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_leads_realtor_status ON leads(realtor_id, status);
    CREATE INDEX IF NOT EXISTS idx_leads_next_followup ON leads(realtor_id, next_follow_up_at);

    CREATE TABLE IF NOT EXISTS lead_activities (
      id                TEXT PRIMARY KEY,
      lead_id           TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      realtor_id        TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      activity_type     TEXT NOT NULL,
      content           TEXT NOT NULL,
      created_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id                TEXT PRIMARY KEY,
      realtor_id        TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      token_hash        TEXT NOT NULL,
      expires_at        TEXT NOT NULL,
      used_at           TEXT
    );

    CREATE TABLE IF NOT EXISTS crm_calendar_posts (
      id                TEXT PRIMARY KEY,
      client_id         TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      day               INTEGER NOT NULL,
      month_label       TEXT NOT NULL DEFAULT 'October 2026',
      title             TEXT NOT NULL,
      type              TEXT NOT NULL DEFAULT 'Reel',
      platform          TEXT NOT NULL DEFAULT 'Instagram',
      status            TEXT NOT NULL DEFAULT 'Scheduled',
      image             TEXT,
      caption           TEXT,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crm_content_items (
      id                TEXT PRIMARY KEY,
      client_id         TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      format            TEXT NOT NULL DEFAULT 'Reel',
      title             TEXT NOT NULL,
      hook              TEXT,
      caption           TEXT,
      duration          TEXT,
      target_date       TEXT,
      status            TEXT NOT NULL DEFAULT 'Ready to Post',
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crm_documents (
      id                TEXT PRIMARY KEY,
      client_id         TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      doc_type          TEXT NOT NULL,
      title             TEXT NOT NULL,
      status            TEXT NOT NULL DEFAULT 'Pending',
      amount            TEXT,
      due_date          TEXT,
      summary           TEXT,
      details_json      TEXT,
      updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(client_id, doc_type)
    );

    CREATE TABLE IF NOT EXISTS crm_messages (
      id                TEXT PRIMARY KEY,
      client_id         TEXT NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
      sender_role       TEXT NOT NULL,
      sender_name       TEXT NOT NULL,
      body              TEXT NOT NULL,
      is_read           INTEGER NOT NULL DEFAULT 0,
      created_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crm_boards (
      id                TEXT PRIMARY KEY,
      title             TEXT NOT NULL,
      strokes_json      TEXT NOT NULL DEFAULT '[]',
      items_json        TEXT NOT NULL DEFAULT '[]',
      is_editable       INTEGER NOT NULL DEFAULT 1,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  migrateRealtorColumns();
  migrateBoardColumns();
  seedDemoData();
  ensureAdminAndClientCrmSeed();
}

function migrateRealtorColumns() {
  const cols = db.prepare('PRAGMA table_info(realtors)').all().map((c) => c.name);
  const additions = [
    ['instagram_handle', 'TEXT'],
    ['facebook_url', 'TEXT'],
    ['website_url', 'TEXT'],
    ['contact_email', 'TEXT'],
  ];
  for (const [col, type] of additions) {
    if (!cols.includes(col)) {
      db.exec(`ALTER TABLE realtors ADD COLUMN ${col} ${type};`);
    }
  }
}

function isoOffsetHours(hours) {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function migrateBoardColumns() {
  const cols = db.prepare('PRAGMA table_info(crm_boards)').all().map((c) => c.name);
  if (!cols.includes('is_editable')) {
    db.exec('ALTER TABLE crm_boards ADD COLUMN is_editable INTEGER NOT NULL DEFAULT 1;');
  }
}

function seedDemoData() {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM realtors').get();
  if (existing.count > 0) return;

  const passwordHash = bcrypt.hashSync('AliasDemo2026!', 12);

  const elenaId = crypto.randomUUID();
  const marcusId = crypto.randomUUID();

  const insertRealtor = db.prepare(`
    INSERT INTO realtors (id, email, password_hash, full_name, phone, brokerage, city_market, role, webhook_key, notify_hot_email, notify_hot_sms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertRealtor.run(
    elenaId,
    'elena@aliasestates.com',
    passwordHash,
    'Elena Vance',
    '+1 (512) 555-0194',
    'ALIAS Estates Austin',
    'Austin, TX',
    'REALTOR',
    'alias_wk_elena_9f4b2c8e1a7d3f6b',
    1,
    1
  );

  insertRealtor.run(
    marcusId,
    'marcus@aliasestates.com',
    passwordHash,
    'Marcus Sterling',
    '+1 (310) 555-0148',
    'ALIAS Estates Beverly Hills',
    'Los Angeles, CA',
    'ADMIN',
    'alias_wk_marcus_7c2e9a1b4d8f5e3a',
    1,
    0
  );

  const demoLeads = [
    {
      realtor_id: elenaId,
      full_name: 'Sophia & Liam Kensington',
      email: 'sophia.k@kensingtoncap.com',
      phone: '+1 (512) 488-2910',
      lead_type: 'Buyer',
      status: 'New',
      source: 'Instagram',
      budget_min: 2200000,
      budget_max: 2950000,
      target_area: 'Westlake Hills, Barton Creek',
      timeline: '0-3 months',
      property_interest: 'Villa Luminosa — 5 Bed Modern Estate',
      beds_baths: '5 bd / 5.5 ba',
      pre_approved: 1,
      notes_summary: 'Cash buyer relocating from San Francisco. Saw Instagram reel for Villa Luminosa and wants a private tour this week.',
      last_contacted_at: null,
      next_follow_up_at: isoOffsetHours(2),
      created_at: isoOffsetHours(-1),
    },
    {
      realtor_id: elenaId,
      full_name: 'Julian Mercer',
      email: 'jmercer@mercerholdings.io',
      phone: '+1 (512) 791-3340',
      lead_type: 'Seller',
      status: 'Tour Scheduled',
      source: 'Website Audit',
      budget_min: 3400000,
      budget_max: 3800000,
      target_area: 'Tarrytown, Pemberton Heights',
      timeline: '0-3 months',
      property_interest: 'Listing Valuation — 2410 Windsor Rd',
      beds_baths: '4 bd / 4.5 ba',
      pre_approved: 1,
      notes_summary: 'Requested home valuation & ALIAS editorial marketing audit. Listing appointment confirmed.',
      last_contacted_at: isoOffsetHours(-5),
      next_follow_up_at: isoOffsetHours(5),
      created_at: isoOffsetHours(-18),
    },
    {
      realtor_id: elenaId,
      full_name: 'Camila Navarro',
      email: 'camila.navarro@studio9.co',
      phone: '+1 (512) 602-8814',
      lead_type: 'Buyer',
      status: 'Contacted',
      source: 'Facebook',
      budget_min: 1150000,
      budget_max: 1450000,
      target_area: 'South Congress, Zilker',
      timeline: '0-3 months',
      property_interest: 'Architectural townhome or modern bungalow',
      beds_baths: '3 bd / 3 ba',
      pre_approved: 1,
      notes_summary: 'Pre-approved with Chase Private Client. Looking for walkable South Congress properties with pool.',
      last_contacted_at: isoOffsetHours(-14),
      next_follow_up_at: isoOffsetHours(-2), // Overdue follow-up!
      created_at: isoOffsetHours(-36),
    },
    {
      realtor_id: elenaId,
      full_name: 'Devon Brooks',
      email: 'dbrooks@apexventures.com',
      phone: '+1 (737) 219-4402',
      lead_type: 'Investor',
      status: 'Qualified',
      source: 'Google',
      budget_min: 1600000,
      budget_max: 2100000,
      target_area: 'East Austin, Mueller',
      timeline: '3-6 months',
      property_interest: 'Multi-unit luxury duplex / STR portfolio',
      beds_baths: '4+ bd',
      pre_approved: 1,
      notes_summary: '1031 exchange buyer seeking high-yield modern duplexes in East Austin.',
      last_contacted_at: isoOffsetHours(-28),
      next_follow_up_at: isoOffsetHours(24),
      created_at: isoOffsetHours(-72),
    },
    {
      realtor_id: elenaId,
      full_name: 'Claire & Henrik Lindqvist',
      email: 'claire.lindqvist@gmail.com',
      phone: '+1 (512) 944-1120',
      lead_type: 'Buyer',
      status: 'Under Contract',
      source: 'Referral',
      budget_min: 1850000,
      budget_max: 1950000,
      target_area: 'Clarksville',
      timeline: 'Immediate',
      property_interest: '1408 West Lynn St — Historic Modern',
      beds_baths: '4 bd / 3.5 ba',
      pre_approved: 1,
      notes_summary: 'Offer accepted at $1.91M. Inspection scheduled for Thursday morning.',
      last_contacted_at: isoOffsetHours(-6),
      next_follow_up_at: isoOffsetHours(18),
      created_at: isoOffsetHours(-140),
    },
    {
      realtor_id: elenaId,
      full_name: 'Noah Takahashi',
      email: 'noah.t@cloudscale.dev',
      phone: '',
      lead_type: 'Buyer',
      status: 'New',
      source: 'Instagram',
      budget_min: 850000,
      budget_max: 1100000,
      target_area: 'Travis Heights',
      timeline: '6-12 months',
      property_interest: 'Mid-century modern',
      beds_baths: '3 bd / 2 ba',
      pre_approved: 0,
      notes_summary: 'DM inquiry from Instagram carousel. Still early in research phase.',
      last_contacted_at: null,
      next_follow_up_at: isoOffsetHours(48),
      created_at: isoOffsetHours(-3),
    },
    {
      realtor_id: elenaId,
      full_name: 'Victoria Sterling-Hayes',
      email: 'v.hayes@hayeslaw.com',
      phone: '+1 (512) 331-9088',
      lead_type: 'Seller',
      status: 'Closed',
      source: 'Referral',
      budget_min: 2750000,
      budget_max: 2750000,
      target_area: 'Barton Hills',
      timeline: '0-3 months',
      property_interest: 'Sold — 1902 Ridgeview Cir',
      beds_baths: '4 bd / 4 ba',
      pre_approved: 1,
      notes_summary: 'Closed above asking in 11 days using ALIAS cinematic launch.',
      last_contacted_at: isoOffsetHours(-96),
      next_follow_up_at: null,
      created_at: isoOffsetHours(-400),
    },
    // Second realtor's lead to prove strict multi-tenant isolation
    {
      realtor_id: marcusId,
      full_name: 'Alexander Thorne',
      email: 'athorne@thornecapital.com',
      phone: '+1 (310) 555-8831',
      lead_type: 'Buyer',
      status: 'New',
      source: 'Website Audit',
      budget_min: 5500000,
      budget_max: 7200000,
      target_area: 'Trousdale Estates, Beverly Hills',
      timeline: '0-3 months',
      property_interest: 'Architectural Glass Compound',
      beds_baths: '6 bd / 7 ba',
      pre_approved: 1,
      notes_summary: 'Private client inquiry for Trousdale pocket listing.',
      last_contacted_at: null,
      next_follow_up_at: isoOffsetHours(3),
      created_at: isoOffsetHours(-2),
    },
  ];

  const insertLead = db.prepare(`
    INSERT INTO leads (
      id, realtor_id, full_name, email, phone, lead_type, temperature, status, source,
      budget_min, budget_max, target_area, timeline, property_interest, beds_baths,
      pre_approved, notes_summary, score, last_contacted_at, next_follow_up_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertActivity = db.prepare(`
    INSERT INTO lead_activities (id, lead_id, realtor_id, activity_type, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const item of demoLeads) {
    const id = crypto.randomUUID();
    const score = computeLeadScore(item);
    const temperature = deriveTemperature(score, item.temperature);
    insertLead.run(
      id,
      item.realtor_id,
      item.full_name,
      item.email,
      item.phone,
      item.lead_type,
      temperature,
      item.status,
      item.source,
      item.budget_min,
      item.budget_max,
      item.target_area,
      item.timeline,
      item.property_interest,
      item.beds_baths,
      item.pre_approved,
      item.notes_summary,
      score,
      item.last_contacted_at,
      item.next_follow_up_at,
      item.created_at,
      item.created_at
    );

    insertActivity.run(
      crypto.randomUUID(),
      id,
      item.realtor_id,
      'NOTE',
      `Lead captured via ${item.source} (Score: ${score}/100, ${temperature}). ${item.notes_summary}`,
      item.created_at
    );

    if (item.last_contacted_at) {
      insertActivity.run(
        crypto.randomUUID(),
        id,
        item.realtor_id,
        'CALL',
        'Completed discovery call — confirmed timeline, financing, and neighborhood preferences.',
        item.last_contacted_at
      );
    }
  }
}

export function seedClientCrmData(clientId, fullName = 'Client', cityMarket = 'Your Market') {
  const calCount = db.prepare('SELECT COUNT(*) AS count FROM crm_calendar_posts WHERE client_id = ?').get(clientId).count;
  if (calCount === 0) {
    const insertCal = db.prepare(`
      INSERT INTO crm_calendar_posts (id, client_id, day, month_label, title, type, platform, status, image, caption)
      VALUES (?, ?, ?, 'October 2026', ?, ?, ?, ?, ?, ?)
    `);
    const samplePosts = [
      [1, 'October Market Update', 'Market Report', 'LinkedIn', 'Posted', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80', `${cityMarket} housing inventory rose 2.4% this month. What this means for serious buyers.`],
      [2, 'A Day in the Life', 'Reel Vlog', 'Instagram', 'Posted', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80', 'From 7 AM coffee to 6 PM final inspection. Walk with me through 3 client showings.'],
      [3, 'Architectural Tour', 'Luxury Feature', 'Instagram', 'Posted', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80', 'Double-height ceilings and zero-edge infinity pool tour.'],
      [5, 'First Offer Checklist', 'Buyer Guide', 'Instagram', 'Posted', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80', 'Before you sign on the dotted line: 4 contingencies you should never waive.'],
      [8, 'New Listing Alert', 'Just Listed', 'Instagram', 'Posted', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80', 'Modern farmhouse perfection. Open house this Saturday 1-4 PM.'],
      [12, 'Sell Like a Local', 'Infographic', 'Instagram', 'Scheduled', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', `3 things out-of-state buyers overlook when relocating to ${cityMarket}.`],
      [15, 'Open House Reel', 'Video Reel', 'Instagram', 'Scheduled', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=300&q=80', 'Come take a 30-second tour of this gourmet chef kitchen.'],
      [19, 'Under Contract!', 'Milestone', 'Instagram', 'Scheduled', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80', 'Accepted full asking offer after just 5 days on market.'],
      [22, 'Renovation ROI', 'Seller Guide', 'Instagram', 'Scheduled', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80', '3 small upgrades that yield 150%+ return before listing.'],
    ];
    for (const [day, title, type, platform, status, image, caption] of samplePosts) {
      insertCal.run(crypto.randomUUID(), clientId, day, title, type, platform, status, image, caption);
    }
  }

  const contentCount = db.prepare('SELECT COUNT(*) AS count FROM crm_content_items WHERE client_id = ?').get(clientId).count;
  if (contentCount === 0) {
    const insertContent = db.prepare(`
      INSERT INTO crm_content_items (id, client_id, format, title, hook, caption, duration, target_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertContent.run(crypto.randomUUID(), clientId, 'Reel', 'Neighborhood Spotlight: Coffee, Parks & Commute', 'If you are relocating here in 2026, save this street-by-street guide.', 'Local lifestyle drives 70% of buyer inquiries. Here are the top 3 pockets buyers ask about every week.', '0:42', '2026-10-14', 'Ready to Post');
    insertContent.run(crypto.randomUUID(), clientId, 'Carousel', 'First-Time Buyer Timeline: Offer to Keys', 'Every milestone from pre-approval to closing table in 6 slides.', 'Save this breakdown so there are zero surprises between your accepted offer and moving day.', '6 slides', '2026-10-18', 'Needs Approval');
    insertContent.run(crypto.randomUUID(), clientId, 'Script', 'Seller Objection Script: "Should We Wait Until Spring?"', 'Here is the exact 30-second talking-head script for your next listing push.', 'Open with local active inventory numbers, contrast with buyer urgency, and close with a complimentary equity review CTA.', 'Script', '2026-10-21', 'Ready to Post');
  }

  const docCount = db.prepare('SELECT COUNT(*) AS count FROM crm_documents WHERE client_id = ?').get(clientId).count;
  if (docCount === 0) {
    const insertDoc = db.prepare(`
      INSERT INTO crm_documents (id, client_id, doc_type, title, status, amount, due_date, summary, details_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertDoc.run(
      crypto.randomUUID(),
      clientId,
      'PROPOSAL',
      'ALIAS Estates — Monthly Content & Brand Growth Retainer',
      'Pending',
      '$2,400 / mo',
      'Oct 31, 2026',
      `Tailored done-for-you content system for ${fullName} in ${cityMarket}.`,
      JSON.stringify({
        deliverables: [
          { name: '12 Short-Form Reels & Listing Edits', detail: 'Hooks, pacing, color grade, captions, and vertical formatting.' },
          { name: '8 Editorial Carousels & Market Guides', detail: 'Custom-branded graphics tailored to your local market stats.' },
          { name: 'Full Content Calendar & Auto-Scheduling', detail: 'Your entire month mapped, approved, and published for you.' },
          { name: 'Bi-Weekly 1-on-1 Strategy Sync', detail: 'Review top-performing posts, upcoming listings, and next hooks.' },
        ],
      })
    );
    insertDoc.run(
      crypto.randomUUID(),
      clientId,
      'CONTRACT',
      'Client Services Agreement — ALIAS Estates',
      'Pending',
      '$2,400 / mo',
      'Effective Oct 1, 2026',
      'Standard month-to-month creative & social management agreement.',
      JSON.stringify({
        clauses: [
          { heading: 'Scope of Services', text: 'ALIAS Estates provides monthly content scripting, video editing, graphic design, and calendar scheduling.' },
          { heading: 'Ownership & Rights', text: 'All final approved videos, carousels, and captions belong 100% to the Client.' },
          { heading: 'Cancellation', text: 'Month-to-month agreement; either party may cancel with 14 days written notice.' },
        ],
      })
    );
    insertDoc.run(
      crypto.randomUUID(),
      clientId,
      'INVOICE',
      'Invoice #INV-2026-101 — October Retainer',
      'Unpaid',
      '$2,400.00',
      'Due Oct 15, 2026',
      'Monthly content production, editing, and CRM management.',
      JSON.stringify({
        lineItems: [
          { item: 'Monthly Content Retainer (Reels + Carousels)', qty: '1', price: '$2,000.00' },
          { item: 'Calendar Scheduling & Strategy Syncs', qty: '1', price: '$400.00' },
        ],
      })
    );
  }

  const msgCount = db.prepare('SELECT COUNT(*) AS count FROM crm_messages WHERE client_id = ?').get(clientId).count;
  if (msgCount === 0) {
    db.prepare(`
      INSERT INTO crm_messages (id, client_id, sender_role, sender_name, body, is_read)
      VALUES (?, ?, 'ADMIN', 'ALIAS Estates Team', ?, 0)
    `).run(
      crypto.randomUUID(),
      clientId,
      `Welcome to your private ALIAS Estates Client CRM, ${fullName}! You can find your invoice and contract here: https://aliasestates.site/crm/app/proposal — and chat with us anytime here: https://aliasestates.site/crm/app/inbox`
    );
  }
}

function ensureAdminAndClientCrmSeed() {
  const admins = [
    { email: 'admin@aliasestates.com', pass: 'AliasAdmin2026!', name: 'ALIAS Admin' },
    { email: 'bruce@aliasestates.com', pass: 'AliasBruce2026!', name: 'Bruce' },
    { email: 'deja@aliasestates.com', pass: 'AliasDeja2026!', name: 'Deja' },
  ];

  for (const a of admins) {
    const existingAdmin = db.prepare('SELECT id FROM realtors WHERE email = ?').get(a.email);
    if (!existingAdmin) {
      const adminHash = bcrypt.hashSync(a.pass, 12);
      db.prepare(`
        INSERT INTO realtors (id, email, password_hash, full_name, phone, brokerage, city_market, role, webhook_key, notify_hot_email, notify_hot_sms)
        VALUES (?, ?, ?, ?, '+1 (512) 555-0100', 'ALIAS Estates HQ', 'Austin & Beverly Hills', 'ADMIN', ?, 1, 0)
      `).run(
        crypto.randomUUID(),
        a.email,
        adminHash,
        a.name,
        `alias_wk_admin_${crypto.randomBytes(8).toString('hex')}`
      );
    }
  }

  const clients = db.prepare("SELECT id, full_name, city_market FROM realtors WHERE role = 'REALTOR'").all();
  for (const c of clients) {
    seedClientCrmData(c.id, c.full_name, c.city_market || 'Your Market');
  }
}
