import type Database from 'better-sqlite3';

export function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      place_id       TEXT NOT NULL UNIQUE,
      name           TEXT NOT NULL,
      address        TEXT,
      phone          TEXT,
      email          TEXT,
      contact_method TEXT NOT NULL DEFAULT 'whatsapp',
      status         TEXT NOT NULL DEFAULT 'pending',
      crm_stage      TEXT NOT NULL DEFAULT 'new',
      notes          TEXT,
      created_at     TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS followups (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id   INTEGER NOT NULL REFERENCES contacts(id),
      scheduled_at TEXT NOT NULL,
      message      TEXT NOT NULL,
      status       TEXT NOT NULL DEFAULT 'pending',
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS search_cache (
      cache_key  TEXT PRIMARY KEY,
      results    TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS replies (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id  INTEGER NOT NULL REFERENCES contacts(id),
      message     TEXT NOT NULL,
      received_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scheduled_sends (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id INTEGER NOT NULL REFERENCES contacts(id),
      send_at    TEXT NOT NULL,
      message    TEXT NOT NULL,
      channel    TEXT NOT NULL DEFAULT 'whatsapp',
      status     TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS quick_replies (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      label    TEXT NOT NULL,
      message  TEXT NOT NULL,
      order_no INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      keyword     TEXT NOT NULL,
      cities      TEXT NOT NULL,
      radius      INTEGER NOT NULL,
      min_rating  REAL DEFAULT 0,
      min_reviews INTEGER DEFAULT 0,
      schedule    TEXT,
      last_run_at TEXT,
      status      TEXT DEFAULT 'active',
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_contacts_status   ON contacts(status);
    CREATE INDEX IF NOT EXISTS idx_contacts_crm      ON contacts(crm_stage);
    CREATE INDEX IF NOT EXISTS idx_followups_sched   ON followups(scheduled_at, status);
    CREATE INDEX IF NOT EXISTS idx_scheduled_sends   ON scheduled_sends(send_at, status);
    CREATE INDEX IF NOT EXISTS idx_replies_contact   ON replies(contact_id);
  `);

  seedQuickReplies(db);
}

function seedQuickReplies(db: Database.Database) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM quick_replies').get() as { c: number }).c;
  if (count > 0) return;

  const insert = db.prepare('INSERT INTO quick_replies (label, message, order_no) VALUES (?, ?, ?)');
  const templates = [
    ['Schedule a call', "Great to hear from you! Are you free for a quick 15-min call tomorrow? I'd love to show you what we can build for your business.", 1],
    ['Send examples', "I'll send you some of our recent work right away — what's the best email address for you?", 2],
    ['Send pricing', "Our packages start from $299. I'll send you the full details now — no obligation at all!", 3],
    ['Follow up', "Hi again! Just checking in to see if you had a chance to think about getting a website for your business. Happy to answer any questions!", 4],
    ['Not interested', "No problem at all! Feel free to reach out anytime if things change. Have a wonderful day!", 5],
  ];

  for (const [label, message, order_no] of templates) {
    insert.run(label, message, order_no);
  }
}
