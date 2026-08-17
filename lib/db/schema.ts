// ============================================================
// Valoric Drizzle Schema — SQLite
// users, teams, teamMembers, apps, usage
// ============================================================

import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// === Users ===
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name'),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
})

// === Teams ===
export const teams = sqliteTable('teams', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  ownerId: text('owner_id').notNull().references(() => users.id),
  plan: text('plan', { enum: ['free', 'pro'] }).notNull().default('free'),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  seats: integer('seats').notNull().default(1),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
})

// === Team Members ===
export const teamMembers = sqliteTable('team_members', {
  id: text('id').primaryKey(),
  teamId: text('team_id').notNull().references(() => teams.id),
  userId: text('user_id').notNull().references(() => users.id),
  role: text('role', { enum: ['owner', 'member'] }).notNull().default('member'),
  invitedAt: integer('invited_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
  joinedAt: integer('joined_at', { mode: 'timestamp_ms' }),
}, (table) => ({
  teamUserUnique: uniqueIndex('team_members_team_user_unique').on(table.teamId, table.userId),
}))

// === Apps (generated landing pages) ===
export const apps = sqliteTable('apps', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  teamId: text('team_id').references(() => teams.id),
  slug: text('slug').unique(),
  brief: text('brief').notNull(),
  briefHash: text('brief_hash').notNull(),
  irHash: text('ir_hash').notNull(),
  htmlHash: text('html_hash').notNull(),
  signature: text('signature').notNull(),
  html: text('html').notNull(),
  status: text('status', { enum: ['draft', 'deployed', 'archived'] }).notNull().default('draft'),
  deployedUrl: text('deployed_url'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`),
}, (table) => ({
  slugUnique: uniqueIndex('apps_slug_unique').on(table.slug),
}))

// === Usage Metering ===
export const usage = sqliteTable('usage', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  month: text('month').notNull(), // '2026-08' format
  generations: integer('generations').notNull().default(0),
  deployments: integer('deployments').notNull().default(0),
}, (table) => ({
  userMonthUnique: uniqueIndex('usage_user_month_unique').on(table.userId, table.month),
}))

// === Types ===
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Team = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert
export type TeamMember = typeof teamMembers.$inferSelect
export type NewTeamMember = typeof teamMembers.$inferInsert
export type App = typeof apps.$inferSelect
export type NewApp = typeof apps.$inferInsert
export type Usage = typeof usage.$inferSelect
export type NewUsage = typeof usage.$inferInsert
