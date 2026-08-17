## ADDED Requirements

### Requirement: Generated apps persist across restarts
The system SHALL store all generated applications in a SQLite database so data survives server restarts and deployments.

#### Scenario: App saved after generation
- **WHEN** a user generates landing pages
- **THEN** the system saves the app record (id, userId, slug, brief, html, signature, status) to the database

#### Scenario: Data survives restart
- **WHEN** the server restarts after a user generates pages
- **THEN** the user can still see their previously generated apps in the dashboard

### Requirement: Database schema supports all entities
The system SHALL maintain tables for users, teams, teamMembers, apps, and usage with proper foreign keys and constraints.

#### Scenario: User-Team relationship
- **WHEN** a user registers
- **THEN** the system creates a default free team for that user

#### Scenario: App ownership
- **WHEN** a team member generates an app
- **THEN** the app record references both the creating user and the team

### Requirement: Drizzle ORM provides type-safe queries
The system SHALL use Drizzle ORM for all database interactions, providing compile-time type safety and migration support.

#### Scenario: Type-safe queries
- **WHEN** querying apps by userId
- **THEN** the returned type matches the App schema definition

#### Scenario: Migrations are reproducible
- **WHEN** the schema changes
- **THEN** `npm run db:migrate` generates and applies a migration file

### Requirement: Registry interface is preserved
The system SHALL maintain the existing Registry interface (`set`, `get`, `findByBrief`, `list`, `count`, `delete`) backed by Drizzle instead of in-memory Map.

#### Scenario: Existing callers unchanged
- **WHEN** `/api/generate` calls `createRegistry().set(entry)`
- **THEN** the data persists to SQLite without changing the caller code
