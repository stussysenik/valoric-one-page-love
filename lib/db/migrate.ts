// ============================================================
// Valoric Database — Migration Runner
// Applies Drizzle migrations on startup
// ============================================================

import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { db, sqlite } from './index'

let migrated = false

export function runMigrations(): void {
  if (migrated) return
  migrate(db, { migrationsFolder: './drizzle' })
  migrated = true
}
