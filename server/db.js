import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const DATA_DIR = process.env.DATA_DIR || join(process.cwd(), 'data');
export const CLIP_DIR = join(DATA_DIR, 'clips');
mkdirSync(CLIP_DIR, { recursive: true });

export const db = new DatabaseSync(process.env.DB_PATH || join(DATA_DIR, 'bolkhata.db'));
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS shops (
  id INTEGER PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  pin_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  shop_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  upi_id TEXT,
  lang TEXT NOT NULL DEFAULT 'hi',
  consent_done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  aliases TEXT NOT NULL DEFAULT '[]',
  phone TEXT,
  lang TEXT NOT NULL DEFAULT 'hi',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('udhaar','payment')),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  items TEXT,
  status TEXT NOT NULL DEFAULT 'shop_only' CHECK (status IN ('both','shop_only','declined')),
  clip_path TEXT,
  clip_sha256 TEXT,
  transcript TEXT,
  lang TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  undone_at TEXT
);
CREATE TABLE IF NOT EXISTS pending (
  id INTEGER PRIMARY KEY,
  shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  clip_path TEXT,
  transcript TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_customers_shop ON customers(shop_id);
CREATE INDEX IF NOT EXISTS idx_entries_shop ON entries(shop_id, created_at);
CREATE INDEX IF NOT EXISTS idx_entries_customer ON entries(customer_id);
`);

// added after the first release, so existing databases get it here
if (!db.prepare("SELECT 1 FROM pragma_table_info('customers') WHERE name = 'pay_token'").get()) db.exec('ALTER TABLE customers ADD COLUMN pay_token TEXT');

const SAMPLE_CUSTOMERS = [
  { name: 'Ramesh Sharma', aliases: ['Sharma ji'], phone: '9800000001', lang: 'hi' },
  { name: 'Ramesh Verma', aliases: ['Verma ji'], phone: '9800000002', lang: 'hi' },
  { name: 'Sunita Patil', aliases: ['Sunita tai', 'Patil aunty'], phone: '9800000003', lang: 'mr' },
  { name: 'Murugan', aliases: ['Murugan anna'], phone: '9800000004', lang: 'ta' },
  { name: 'Imran Khan', aliases: ['Imran bhai'], phone: '9800000005', lang: 'hi' },
];

export function seedCustomers(shopId) {
  const stmt = db.prepare('INSERT INTO customers (shop_id, name, aliases, phone, lang) VALUES (?, ?, ?, ?, ?)');
  for (const c of SAMPLE_CUSTOMERS) stmt.run(shopId, c.name, JSON.stringify(c.aliases), c.phone, c.lang);
}

export function tx(fn) {
  db.exec('BEGIN');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
