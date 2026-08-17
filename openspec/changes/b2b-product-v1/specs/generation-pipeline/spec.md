## MODIFIED Requirements

### Requirement: /api/generate requires authentication
The `/api/generate` endpoint SHALL require a valid user session. Unauthenticated requests receive 401.

#### Scenario: Authenticated generation
- **WHEN** a logged-in user submits a brief to `/api/generate`
- **THEN** the system generates 6 variations, saves them to DB, and returns results

#### Scenario: Unauthenticated request rejected
- **WHEN** an unauthenticated request hits `/api/generate`
- **THEN** the system returns 401 with error `auth_required`

### Requirement: Generation saves to database
When a user generates pages, the system SHALL persist each version to the apps table with proper ownership.

#### Scenario: App record created
- **WHEN** a user generates 6 variations
- **THEN** each variation is saved as an app record linked to the user and their team

### Requirement: Usage limits are enforced
The system SHALL count generations per user per month and enforce plan-based limits.

#### Scenario: Free user limit
- **WHEN** a free user has used 3 generations
- **THEN** subsequent requests return 429 with error `usage_limit_reached` and upgrade URL

#### Scenario: Pro user limit
- **WHEN** a Pro user has used 50 generations in a month
- **THEN** subsequent requests return 429 with error `usage_limit_reached` and contact URL

#### Scenario: Usage resets monthly
- **WHEN** a new month begins
- **THEN** the generation count resets to 0

### Requirement: Trial endpoint remains public
The `/api/trial` endpoint SHALL remain accessible without authentication, capped at 3 runs tracked by localStorage.

#### Scenario: Trial generates without auth
- **WHEN** a visitor submits to `/api/trial`
- **THEN** the system returns 3 template-based variations without requiring login

#### Scenario: Trial cap enforced client-side
- **WHEN** a visitor exceeds 3 trial runs
- **THEN** the client prompts them to register
