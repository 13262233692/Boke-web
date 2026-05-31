import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = process.env.DB_PATH || './data/deblog.db'

let db: Database.Database

export function initDb(): Database.Database {
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  db = new Database(DB_PATH)

  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      cid TEXT PRIMARY KEY,
      author TEXT NOT NULL,
      title TEXT NOT NULL,
      tags TEXT DEFAULT '[]',
      timestamp INTEGER NOT NULL,
      tx_hash TEXT NOT NULL,
      block_number INTEGER NOT NULL,
      content TEXT,
      pinned_at INTEGER,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS authors (
      address TEXT PRIMARY KEY,
      article_count INTEGER DEFAULT 0,
      subscriber_count INTEGER DEFAULT 0,
      last_active INTEGER
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subscriber TEXT NOT NULL,
      author TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      tx_hash TEXT NOT NULL,
      UNIQUE(subscriber, author)
    );

    CREATE TABLE IF NOT EXISTS pin_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cid TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at INTEGER DEFAULT (strftime('%s','now')),
      pinned_at INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_articles_author ON articles(author);
    CREATE INDEX IF NOT EXISTS idx_articles_timestamp ON articles(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_subscriptions_subscriber ON subscriptions(subscriber);
    CREATE INDEX IF NOT EXISTS idx_subscriptions_author ON subscriptions(author);
    CREATE INDEX IF NOT EXISTS idx_pin_queue_status ON pin_queue(status);
  `)

  return db
}

export function getDb(): Database.Database {
  if (!db) {
    return initDb()
  }
  return db
}
