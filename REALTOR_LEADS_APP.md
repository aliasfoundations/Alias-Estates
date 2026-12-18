# ALIAS Realtor Leads App — Product & Engineering Blueprint

> **Goal:** Build a dedicated web & mobile-ready application where realtors sign in with their **email ID and password** to receive, qualify, track, and convert potential buyer and seller leads in real time—seamlessly matching the **ALIAS Estates** brand.

---

## 1. Core Concept & User Roles

### Roles
1. **Realtor (`REALTOR`)**
   - Signs in using their **email ID + password** (with optional "Remember me", password reset, and 2FA).
   - Views **only their own** assigned/captured leads (strict multi-tenant row-level isolation).
   - Filters leads by intent (`Buyer`, `Seller`, `Investor`, `Renter`), temperature (`Hot`, `Warm`, `Cold`), status (`New`, `Contacted`, `Tour Scheduled`, `Offer / Under Contract`, `Closed`, `Lost`), and source (`Instagram`, `Facebook`, `Website Audit`, `Google`, `Referral`).
   - Logs calls/notes, schedules follow-ups, and triggers instant WhatsApp/SMS/email replies.
2. **Agency Admin (`ADMIN`)** *(Optional / connects to `/admin`)*
   - Creates realtor accounts or approves signups.
   - Imports/routes leads to specific realtors by territory/city, zip code, or round-robin.
   - Monitors conversion metrics across all realtors.

---

## 2. Recommended Tech Stack

Choose **Option A (Fastest Full-Stack)** or **Option B (Custom Backend)**:

### Option A — Fastest Production Stack (Recommended)
- **Frontend:** React + Vite (or Next.js App Router) + Tailwind CSS + Lucide Icons
- **Mobile App (optional later):** React Native / Expo or PWA (Progressive Web App — installable on iPhone/Android directly from the browser)
- **Backend & Auth:** **Supabase** (PostgreSQL + built-in Email/Password Auth + Row-Level Security + Realtime subscriptions)
- **Hosting:** Vercel (frontend) + Supabase Cloud (database & auth)
- **Notifications:** Resend (email alerts) + Twilio (SMS/WhatsApp instant lead alerts)

### Option B — Custom Node/Express + PostgreSQL Stack
- **Frontend:** React + Vite + Tailwind CSS
- **Backend API:** Node.js + Express (or Fastify / NestJS)
- **ORM & DB:** Prisma ORM + PostgreSQL
- **Auth:** `bcrypt` / `argon2` password hashing + HTTP-only secure JWT cookies (`accessToken` + `refreshToken`)

---

## 3. Design System (Matching Your ALIAS Website)

Keep visual consistency with the main ALIAS site:
- **Primary Brand Color:** `#FF184C` (Brand Red — primary CTAs, active tabs, hot lead badges; always **white text** `#FFFFFF` on red buttons)
- **Hover Red:** `#E01442`
- **Background Canvas:** `#FAFAFA` with `#FFFFFF` elevated cards (`border: 1px solid #E5E7EB`, `rounded-2xl`)
- **Primary Font:** `Helvetica Neue` (headings, subheadings, UI labels, body text)
- **Accent Font:** `Playfair Display` (italic bold `#FF184C` for key stat/headline highlights)

---

## 4. Database Schema (PostgreSQL / Prisma / Supabase)

```sql
-- 1. Realtors / Users Table
CREATE TABLE realtors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL, -- Managed by Supabase Auth or bcrypt/argon2
  full_name       TEXT NOT NULL,
  phone           TEXT,
  brokerage       TEXT,
  city_market     TEXT,          -- e.g. "Austin, TX"
  avatar_url      TEXT,
  role            TEXT NOT NULL DEFAULT 'REALTOR', -- 'REALTOR' | 'ADMIN'
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Potential Leads Table
CREATE TABLE leads (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  realtor_id      UUID NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  email           TEXT,
  phone           TEXT,
  lead_type       TEXT NOT NULL DEFAULT 'Buyer', -- 'Buyer' | 'Seller' | 'Investor' | 'Both'
  temperature     TEXT NOT NULL DEFAULT 'Warm',  -- 'Hot' | 'Warm' | 'Cold'
  status          TEXT NOT NULL DEFAULT 'New',   -- 'New' | 'Contacted' | 'Qualified' | 'Tour Scheduled' | 'Under Contract' | 'Closed' | 'Lost'
  source          TEXT NOT NULL DEFAULT 'Instagram', -- 'Instagram' | 'Facebook' | 'LinkedIn' | 'Google' | 'Website' | 'Referral'
  budget_min      INTEGER,
  budget_max      INTEGER,
  target_area     TEXT,          -- e.g. "South Congress, Zilker"
  timeline        TEXT,          -- e.g. "0-3 months", "3-6 months"
  property_interest TEXT,        -- e.g. "4 Bed Modern Home / Villa Luminosa"
  notes_summary   TEXT,
  score           INTEGER NOT NULL DEFAULT 50, -- 0 to 100 AI/intent score
  last_contacted_at TIMESTAMPTZ,
  next_follow_up_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_realtor_status ON leads(realtor_id, status);
CREATE INDEX idx_leads_next_followup ON leads(realtor_id, next_follow_up_at);

-- 3. Lead Activity & Notes Timeline
CREATE TABLE lead_activities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  realtor_id      UUID NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  activity_type   TEXT NOT NULL, -- 'NOTE' | 'CALL' | 'EMAIL' | 'SMS' | 'SHOWING' | 'STATUS_CHANGE'
  content         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Password Reset Tokens (if building custom auth)
CREATE TABLE password_resets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  realtor_id      UUID NOT NULL REFERENCES realtors(id) ON DELETE CASCADE,
  token_hash      TEXT NOT NULL,
  expires_at      TIMESTAMPTZ NOT NULL,
  used_at         TIMESTAMPTZ
);
```

### Multi-Tenant Security Rule (Row-Level Security)
If using Supabase/PostgreSQL RLS:
```sql
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Realtors can only view and manage their own leads"
ON leads
FOR ALL
USING (auth.uid() = realtor_id)
WITH CHECK (auth.uid() = realtor_id);
```

---

## 5. Authentication & Account Flows

### Pages & Behavior
1. **Login Page (`/login`)**
   - Fields: `Email ID` (`type="email"`) + `Password` (`type="password"` with show/hide toggle) + `"Keep me signed in"` checkbox.
   - Actions: `"Sign In"` button (`#FF184C`, white text), `"Forgot password?"` link, `"Create Realtor Account"` link.
   - Security: Rate-limit login attempts (e.g., max 5 failed attempts per 15 mins), hash passwords with `argon2` or `bcrypt` (cost >= 12), store session in `HttpOnly; Secure; SameSite=Lax` cookie.
2. **Sign Up / Onboarding (`/signup`)**
   - Fields: Full Name, Email ID, Password (min 8 chars, strength meter), Phone, Brokerage, City/Target Market.
   - Optional: Invite Code / Admin Approval toggle so only verified realtors enter.
3. **Forgot / Reset Password (`/forgot-password`, `/reset-password`)**
   - Sends a 15-minute expiring one-time link to the realtor's email ID.

---

## 6. REST / API Endpoints Specification

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new realtor with email & password |
| `POST` | `/api/auth/login` | Public | Authenticate email + password, set session cookie |
| `POST` | `/api/auth/logout` | Auth | Clear session / revoke refresh token |
| `GET` | `/api/auth/me` | Auth | Get current logged-in realtor profile |
| `POST` | `/api/auth/forgot-password` | Public | Send password reset email |
| `POST` | `/api/auth/reset-password` | Public | Verify token and set new password |
| `GET` | `/api/leads` | Auth | List realtor's leads (`?status=&type=&temp=&search=&sort=`) |
| `POST` | `/api/leads` | Auth | Manually add a new lead |
| `GET` | `/api/leads/:id` | Auth | Get single lead details + activity timeline |
| `PATCH` | `/api/leads/:id` | Auth | Update lead status, temperature, budget, follow-up date |
| `DELETE` | `/api/leads/:id` | Auth | Archive/delete a lead |
| `POST` | `/api/leads/:id/activities` | Auth | Log a call, note, SMS, email, or showing |
| `POST` | `/api/webhooks/leads` | API Key | Receive incoming leads from ALIAS website, Instagram/Meta Lead Ads, Zapier, or IDX |

---

## 7. Application Screens & Features

### 1. Dashboard Overview (`/app`)
- **Top KPI Strip (4 Cards):**
  - `New Leads Today`
  - `Hot Leads (Ready < 30 days)`
  - `Tours / Calls Scheduled`
  - `Pipeline Value ($)`
- **"Follow-Ups Due Today" Banner:** Highlights leads whose `next_follow_up_at` is today or overdue.
- **Quick Add Lead Button (`+ Add Lead`)** in brand red `#FF184C`.

### 2. Leads Pipeline (`/app/leads`)
- **Toggleable View:**
  - **Table / List View:** Searchable, sortable by Lead Score, Budget, Created Date, and Temperature.
  - **Kanban Board View:** Drag-and-drop columns (`New` → `Contacted` → `Tour Scheduled` → `Under Contract` → `Closed`).
- **Instant Filters:** All | Hot | Buyers | Sellers | Needs Follow-Up.

### 3. Lead Detail Drawer / Page (`/app/leads/:id`)
- Contact card with **1-click Call (`tel:`)**, **Email (`mailto:`)**, and **WhatsApp / SMS** buttons.
- Property criteria: Budget range, target neighborhoods, beds/baths, timeline.
- Status & Temperature selector (`Hot` / `Warm` / `Cold`).
- **Activity Timeline:** Chronological log of notes, calls, showings, and automated touches.
- **Quick-Reply Templates:** Pre-written realtor scripts (e.g., *"5-minute speed-to-lead intro"*, *"Open house follow-up"*, *"Home valuation reply"*).

### 4. Lead Capture & Integrations (`/app/integrations`)
- **Webhook URL & API Key** unique to the realtor so leads flow automatically from:
  - ALIAS Website (`AuditModal` / `"See my content"` / listing CTAs)
  - Instagram & Facebook Lead Ads (via Meta Webhooks / Zapier / Make)
  - CSV Bulk Import (upload existing sphere of influence / spreadsheet)

### 5. Realtor Profile & Notification Settings (`/app/settings`)
- Update name, brokerage, target market, headshot, and change password.
- Toggle instant Email / SMS alerts when a new `Hot` lead arrives.

---

## 8. Speed-to-Lead & Smart Lead Scoring (High-Value Features)

Automatically compute `score` (0–100) when a lead arrives:
- `+25` Phone number provided
- `+25` Timeline is `0–3 months` or `Immediate`
- `+20` Budget range specified
- `+15` Specific listing or neighborhood mentioned
- `+15` Pre-approved / Cash buyer flag

Leads scoring **75+** are automatically tagged **`Hot`** and trigger an instant push/email alert so the realtor can respond within 5 minutes.

---

## 9. Recommended Folder Structure

```text
realtor-leads-app/
├── public/
│   └── assets/
│       └── alias-logo.png
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   └── ForgotPasswordPage.jsx
│   │   ├── Layout/
│   │   │   ├── Sidebar.jsx
│   │   │   └── Topbar.jsx
│   │   ├── Leads/
│   │   │   ├── LeadsTable.jsx
│   │   │   ├── LeadsKanban.jsx
│   │   │   ├── LeadDetailDrawer.jsx
│   │   │   ├── AddLeadModal.jsx
│   │   │   └── CsvImportModal.jsx
│   │   └── Settings/
│   │       └── ProfileSettings.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── lib/
│   │   ├── supabase.js       # or apiClient.js
│   │   └── leadScoring.js
│   ├── App.jsx
│   └── index.css
├── server/                   # Optional if using custom Node/Express + Prisma
│   ├── prisma/schema.prisma
│   ├── routes/auth.js
│   ├── routes/leads.js
│   └── index.js
├── .env.example
└── package.json
```

---

## 10. Environment Variables (`.env.example`)

```env
# Frontend
VITE_API_URL=http://localhost:4000
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Backend (if custom Node server)
DATABASE_URL="postgresql://user:password@localhost:5432/realtor_leads"
JWT_SECRET="replace-with-64-char-random-secret"
WEBHOOK_SECRET="replace-with-webhook-secret"
RESEND_API_KEY="re_xxxxxxxxx"
```

---

## 11. Step-by-Step Build Roadmap

- [ ] **Phase 1 — Project Setup & Auth:** Initialize Vite + React + Tailwind app, configure Supabase (or Express + PostgreSQL), build `/login`, `/signup`, `/forgot-password`, and protected route wrapper.
- [ ] **Phase 2 — Database & Lead CRUD:** Create `realtors`, `leads`, and `lead_activities` tables with RLS/ownership checks; build `AddLeadModal`, `LeadsTable`, and `LeadDetailDrawer`.
- [ ] **Phase 3 — Pipeline & Productivity:** Add Kanban drag-and-drop board, search/filters, follow-up reminders, and quick-reply message templates.
- [ ] **Phase 4 — Automated Lead Capture:** Add `/api/webhooks/leads` endpoint + CSV import + instant email/SMS notifications on new `Hot` leads.
- [ ] **Phase 5 — Polish & Deploy:** Make PWA-installable (manifest + icons) so realtors can add it to their iPhone/Android home screen, then deploy to Vercel + Supabase.

---

## 12. Ready-to-Use Prompt to Start Building

When you are ready to build this app, you can simply tell me:

> *"Build the Realtor Leads App following `REALTOR_LEADS_APP.md` in a new folder `realtor-leads-app` using React, Tailwind CSS, and [Supabase / local Express + SQLite/PostgreSQL]."*
