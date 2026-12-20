-- Farsh server database (Cloudflare D1). Run once:
--   npx wrangler d1 execute farsh --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, credits INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS purchases (tx_id TEXT PRIMARY KEY, account TEXT NOT NULL, product TEXT NOT NULL, credits INTEGER NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS usage (account TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (account, day));
CREATE TABLE IF NOT EXISTS budget (month TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER NOT NULL, uses INTEGER NOT NULL);
