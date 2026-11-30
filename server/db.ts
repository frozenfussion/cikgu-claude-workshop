import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';
export function openDatabase(path = config.database) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new Database(path);
  db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL CHECK(username IN ('demo','aziz')),
      password_hash TEXT NOT NULL, language TEXT NOT NULL DEFAULT 'bm' CHECK(language IN ('bm','en'))
    );
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS usage (user_id INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL, scans INTEGER NOT NULL DEFAULT 0, messages INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id,day));
    CREATE TABLE IF NOT EXISTS global_usage (day TEXT PRIMARY KEY, calls INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS scans (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), data TEXT NOT NULL, image TEXT, preset TEXT, created INTEGER NOT NULL);
  `);
  if (!(db.prepare('PRAGMA table_info(scans)').all() as {name:string}[]).some(c=>c.name==='research')) db.exec('ALTER TABLE scans ADD COLUMN research TEXT');
  const usageColumns=db.prepare('PRAGMA table_info(usage)').all() as {name:string}[];
  for(const name of ['refunded_scans','pending_scan_refunds'])if(!usageColumns.some(c=>c.name===name))db.exec(`ALTER TABLE usage ADD COLUMN ${name} INTEGER NOT NULL DEFAULT 0`);
  return db;
}
export type DB = ReturnType<typeof openDatabase>;
export type User = { id: number; username: 'demo' | 'aziz'; language: 'bm' | 'en' };
