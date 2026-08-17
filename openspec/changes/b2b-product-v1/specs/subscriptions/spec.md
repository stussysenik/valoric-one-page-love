## ADDED Requirements

### Requirement: User can subscribe to Pro plan
The system SHALL offer a $199/month Pro subscription via Stripe Billing. Users SHALL be redirected to Stripe Checkout to complete payment.

#### Scenario: Subscribe to Pro
- **WHEN** an authenticated user clicks "Upgrade to Pro"
- **THEN** the system creates a Stripe Checkout session in subscription mode and redirects the user

#### Scenario: Subscription activates on payment
- **WHEN** Stripe sends `checkout.session.completed` for a subscription
- **THEN** the system upgrades the user's team plan to `pro` and records the Stripe subscription ID

### Requirement: Subscription lifecycle is handled
The system SHALL respond to subscription creation, cancellation, and deletion events from Stripe.

#### Scenario: Subscription cancelled
- **WHEN** Stripe sends `customer.subscription.deleted`
- **THEN** the system downgrades the team to `free` plan

#### Scenario: Subscription renewed
- **WHEN** Stripe sends `customer.subscription.updated` with active status
- **THEN** the system keeps the team at `pro` plan

### Requirement: One-time $19 purchases still work
The system SHALL continue supporting one-time $19 generation credit packs via existing Stripe Checkout flow.

#### Scenario: One-time purchase
- **WHEN** a user buys a $19 credit pack
- **THEN** the system marks the checkout complete and grants 6 generations

### Requirement: Plan-based feature gating
The system SHALL enforce feature availability based on the user's plan. Pro-only features include team invites and higher generation limits.

#### Scenario: Free user blocked from invites
- **WHEN** a free user attempts to invite a teammate
- **THEN** the system returns 402 with error `pro_required`

#### Scenario: Pro user can invite
- **WHEN** a pro user invites a teammate
- **THEN** the system sends an invite email and adds the member (up to 3 seats)

### Requirement: Stripe webhook is idempotent
The system SHALL handle duplicate webhook events safely without double-granting access.

#### Scenario: Duplicate webhook
- **WHEN** Stripe sends the same `checkout.session.completed` event twice
- **THEN** the system processes it once and ignores the duplicate
