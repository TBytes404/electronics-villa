# Spec Delta

## Purpose

Secures the single-administrator portal so only the configured administrator can manage catalogue, imports, pincodes and orders through session-protected routes, rate-limited sign-in and recorded audit actions.

## ADDED Requirements

### Requirement: Admin sign-in
The admin portal SHALL authenticate with the password configured on the server and never expose or default that password. A successful sign-in MUST create an authenticated session; an incorrect password MUST return a generic failure without revealing whether the account exists.

#### Scenario: Valid admin sign-in
- **WHEN** the administrator submits the configured password on the admin sign-in screen
- **THEN** an authenticated session is created and the administrator reaches the admin area

#### Scenario: Invalid admin sign-in
- **WHEN** a visitor submits an incorrect password
- **THEN** sign-in fails with a generic error, no session is created, and the visitor remains on the sign-in screen

#### Scenario: Missing server password configuration
- **WHEN** no admin password is configured on the server
- **THEN** admin sign-in and protected admin routes are unavailable and report a configuration error without exposing secrets

### Requirement: Protected admin routes and APIs
All admin pages, server actions and admin APIs SHALL require a valid authenticated session. Unauthenticated requests MUST be denied without exposing catalogue drafts, pincode rules, orders, customer contact details or audit records.

#### Scenario: Unauthenticated page access
- **WHEN** a visitor without a valid session requests an admin page
- **THEN** the request is redirected to the admin sign-in page and no admin data is rendered

#### Scenario: Unauthenticated API access
- **WHEN** a client calls an admin API without a valid session
- **THEN** the server responds with an authentication error and performs no data change

### Requirement: Sign-out and session expiry
The administrator SHALL be able to sign out to end the session immediately, and sessions MUST expire after a bounded lifetime so an abandoned session cannot be reused indefinitely.

#### Scenario: Signing out
- **WHEN** the authenticated administrator signs out
- **THEN** the session is invalidated and further admin page or API requests are denied

#### Scenario: Expired session
- **WHEN** an administrator attempts to use a session after its lifetime has elapsed
- **THEN** the server rejects the request and requires a fresh sign-in

### Requirement: Sign-in throttling
Repeated failed sign-in attempts SHALL be rate-limited so the admin password cannot be guessed without delay or lockout feedback that exposes secrets.

#### Scenario: Repeated failed attempts
- **WHEN** a client submits repeated incorrect passwords from the same source
- **THEN** further attempts are temporarily throttled with a clear retry message

### Requirement: Admin audit trail
Privileged events SHALL be recorded with timestamp, action, entity summary and outcome, including sign-in successes/failures, catalogue changes, import confirmations and pincode changes. Audit records MUST NOT contain passwords, session tokens or other secrets.

#### Scenario: Catalogue change recorded
- **WHEN** the administrator saves a product, confirms an import or changes a pincode rule
- **THEN** an audit record is stored with the actor, action, entity reference and timestamp

#### Scenario: Reviewing audit history
- **WHEN** the authenticated administrator opens the audit history
- **THEN** recent admin actions are listed newest first without exposing passwords or session secrets
