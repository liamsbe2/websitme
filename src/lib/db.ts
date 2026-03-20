import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { initDb } from './schema';

const DB_PATH = path.join(process.cwd(), 'data', 'outreach.db');

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function createDb(): Database.Database {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initDb(db);
  return db;
}

const db: Database.Database = global.__db ?? createDb();
if (process.env.NODE_ENV !== 'production') global.__db = db;

export default db;
