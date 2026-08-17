## ADDED Requirements

### Requirement: User can deploy a generated page to a URL
The system SHALL allow authenticated users to deploy any generated app to a public URL at `{slug}.valoric.app`.

#### Scenario: Deploy with valid slug
- **WHEN** a user submits `POST /api/deploy` with appId and a valid slug
- **THEN** the system marks the app as `deployed`, stores the slug, and returns the public URL

#### Scenario: Slug format validation
- **WHEN** a user submits a slug with invalid characters (spaces, uppercase, special chars)
- **THEN** the system returns 400 with error `slug_invalid`

#### Scenario: Duplicate slug rejected
- **WHEN** a user submits a slug that is already taken
- **THEN** the system returns 400 with error `slug_taken`

### Requirement: Deployed pages are publicly accessible
The system SHALL serve deployed pages at `/api/showcase/{slug}` with the full generated HTML.

#### Scenario: Visit deployed page
- **WHEN** anyone visits `https://valoric.app/api/showcase/{slug}`
- **THEN** the system returns the deployed HTML with proper content-type headers

#### Scenario: Non-existent slug
- **WHEN** anyone visits a slug that doesn't exist
- **THEN** the system returns 404

### Requirement: Slug constraints
Slugs SHALL be 3-64 characters, lowercase alphanumeric with hyphens only. They SHALL be globally unique.

#### Scenario: Valid slugs accepted
- **WHEN** a user submits `my-product`, `acme-corp-2026`, `x-y-z`
- **THEN** the system accepts and deploys

#### Scenario: Invalid slugs rejected
- **WHEN** a user submits `My Product`, `a`, `way-too-long-slug-that-exceeds-the-sixty-four-character-limit-for-sure`
- **THEN** the system returns `slug_invalid`
