## ADDED Requirements

### Requirement: User can register with email and password
The system SHALL allow new users to create an account using an email address and password. Passwords SHALL be hashed with bcrypt before storage. The system SHALL send a welcome email on successful registration.

#### Scenario: Successful registration
- **WHEN** a user submits a valid email and password (min 8 chars) at `/register`
- **THEN** the system creates a user record, starts a session, and redirects to `/dashboard`

#### Scenario: Duplicate email rejected
- **WHEN** a user submits an email that already exists
- **THEN** the system returns 409 with error `email_taken` without creating a duplicate account

#### Scenario: Weak password rejected
- **WHEN** a user submits a password shorter than 8 characters
- **THEN** the system returns 400 with error `password_too_short`

### Requirement: User can log in
The system SHALL authenticate users via email and password. On success, it SHALL create a session and redirect to the intended page.

#### Scenario: Successful login
- **WHEN** a user submits valid credentials at `/login`
- **THEN** the system creates a session and redirects to `/dashboard`

#### Scenario: Invalid credentials
- **WHEN** a user submits an incorrect password
- **THEN** the system returns 401 with error `invalid_credentials` without revealing whether the email exists

### Requirement: Protected routes require authentication
The system SHALL redirect unauthenticated users to `/login` when accessing protected routes (`/dashboard`, `/tool`, `/settings`).

#### Scenario: Unauthenticated access to dashboard
- **WHEN** a user without a session visits `/dashboard`
- **THEN** the system redirects to `/login`

#### Scenario: Authenticated access granted
- **WHEN** a user with a valid session visits `/dashboard`
- **THEN** the system renders the dashboard page

### Requirement: User can log out
The system SHALL terminate the session and redirect to `/` when the user logs out.

#### Scenario: Logout
- **WHEN** an authenticated user clicks "Log out"
- **THEN** the session is destroyed and the user is redirected to the landing page

### Requirement: User can reset password
The system SHALL allow users to request a password reset link via email.

#### Scenario: Reset request
- **WHEN** a user submits their email at `/forgot-password`
- **THEN** the system sends a reset email (if the email exists) and shows a confirmation message regardless of existence (no enumeration)
