import { createClient } from '@supabase/supabase-js';
import { db } from './db.js';

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const supabase =
  SUPABASE_URL &&
  SUPABASE_SERVICE_ROLE_KEY &&
  !SUPABASE_URL.includes('your-project')
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

export function isSupabaseConfigured() {
  return Boolean(supabase);
}

export async function syncRowToSupabase(table, row) {
  if (!supabase || !row) return;
  try {
    const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
    if (error) {
      console.warn(`[Supabase sync:${table}]`, error.message);
    }
  } catch (err) {
    console.warn(`[Supabase offline - kept in PC backup:${table}]`, err.message);
  }
}

export async function deleteRowFromSupabase(table, id) {
  if (!supabase || !id) return;
  try {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) console.warn(`[Supabase delete:${table}]`, error.message);
  } catch (err) {
    console.warn(`[Supabase offline delete:${table}]`, err.message);
  }
}

export async function markMessagesReadInSupabase(clientId, senderRole) {
  if (!supabase) return;
  try {
    await supabase
      .from('crm_messages')
      .update({ is_read: 1 })
      .eq('client_id', clientId)
      .eq('sender_role', senderRole);
  } catch {}
}

const TABLES_ORDER = [
  'realtors',
  'crm_calendar_posts',
  'crm_content_items',
  'crm_documents',
  'crm_messages',
  'crm_boards',
];

export async function syncAllWithSupabase() {
  if (!supabase) {
    console.log('Supabase not configured yet — running on PC SQLite backup (server/data/realtor_leads.db).');
    return { synced: false, mode: 'sqlite-only' };
  }

  try {
    // 1. Pull authoritative data from Supabase into local SQLite first
    for (const table of TABLES_ORDER) {
      const { data, error } = await supabase.from(table).select('*');
      if (error || !Array.isArray(data) || data.length === 0) continue;

      if (table === 'realtors') {
        const delByEmail = db.prepare('DELETE FROM realtors WHERE email = ? AND id != ?');
        for (const row of data) {
          if (row.email && row.id) {
            delByEmail.run(row.email, row.id);
          }
        }
      }

      const cols = Object.keys(data[0]);
      const placeholders = cols.map(() => '?').join(', ');
      const stmt = db.prepare(
        `INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`
      );
      for (const row of data) {
        stmt.run(...cols.map((c) => row[c] ?? null));
      }
    }

    // 2. Push any local-only records that aren't in Supabase yet
    for (const table of TABLES_ORDER) {
      const localRows = db.prepare(`SELECT * FROM ${table}`).all();
      if (localRows.length > 0) {
        const conflictCol = table === 'realtors' ? 'email' : 'id';
        const { error } = await supabase
          .from(table)
          .upsert(localRows, { onConflict: conflictCol, ignoreDuplicates: true });
        if (error) {
          console.warn(`[Supabase initial push:${table}]`, error.message);
        }
      }
    }

    console.log('Supabase connected as primary backend (PC SQLite backup synced).');
    return { synced: true, mode: 'supabase-primary' };
  } catch (err) {
    console.warn('Supabase unreachable — running on PC SQLite backup:', err.message);
    return { synced: false, mode: 'sqlite-fallback', error: err.message };
  }
}
