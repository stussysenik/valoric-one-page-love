// ============================================================
// Valoric Database — Connection Singleton
// better-sqlite3 + Drizzle ORM
// ============================================================

import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import * as schema from './schema'

const dbPath = process.env.DATABASE_URL || './data/valoric.db'

// Ensure the data directory exists
const dir = path.dirname(dbPath)
if (dir && dir !== '.') {
  mkdirSync(dir, { recursive: true })
}

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite, { schema })
export { sqlite }
export { schema }
