## ADDED Requirements

### Requirement: Welcome email on registration
The system SHALL send a welcome email to new users upon successful registration.

#### Scenario: Registration triggers welcome
- **WHEN** a user completes registration
- **THEN** the system sends a welcome email via Resend to the user's email address

### Requirement: Payment receipt email
The system SHALL send a payment confirmation email after successful one-time or subscription payment.

#### Scenario: One-time purchase receipt
- **WHEN** a user completes a $19 checkout
- **THEN** the system sends a receipt email with amount, date, and what they received

#### Scenario: Subscription receipt
- **WHEN** a user subscribes to Pro
- **THEN** the system sends a receipt email with plan details and billing period

### Requirement: Team invite email
The system SHALL send an invitation email when a Pro user invites a teammate.

#### Scenario: Invite sent
- **WHEN** a Pro user invites `colleague@company.com`
- **THEN** the system sends an email with an accept link to that address

### Requirement: Email templates use React Email
The system SHALL use React Email templates for all transactional emails, ensuring consistent rendering across email clients.

#### Scenario: Consistent branding
- **WHEN** any email is sent
- **THEN** it uses the Valoric design system (colors, typography, logo)

### Requirement: Email failures are non-blocking
The system SHALL NOT fail the user-facing operation if email sending fails. Errors SHALL be logged but not shown to the user.

#### Scenario: Email service down
- **WHEN** Resend API is unreachable during registration
- **THEN** the user still gets registered and sees the success page; the error is logged server-side
