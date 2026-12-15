# NSOS Standalone Authentication Integration

Status: PR #98 (`integration/standalone-google-auth-2026-11-25`, base `main`) implements standalone Google sign-in, passwordless email (magic link) sign-in via Resend, and explicit session-bound identity linking. Normal sessions resolve locally against the NSOS database. CI, CodeQL and secret scan have passed on the PR head. Staging auth verification and production cutover remain open gates; nothing here authorizes a merge or production change.

## How authentication works on this branch

- **Google sign-in**: `GET /api/auth/google/start?origin=<app-origin>` sets a short-lived (10 minute), browser-bound `__Host-google_oauth_state` cookie and redirects to Google. `GET /api/auth/google/callback` verifies the state, exchanges the code, requires a verified Google email, resolves or creates the NSOS user via the `authIdentities` table, creates a database session row (`userSessions`) and sets the signed session cookie.
- **Passwordless email**: `POST /api/auth/email/request` (origin must match the request `Origin` header) stores a SHA-256 hash of a random token in `authMagicLinks` with a 15-minute expiry and sends the link through Resend. `GET /api/auth/email/verify?token=…` consumes the token exactly once (unused + unexpired rows only), accepts any pending staff/guardian invitations for that verified email, then creates the session. Expired, used or unknown tokens return `400` and never create a session.
- **Identity linking**: an already-authenticated user can link Google (`/api/auth/google/link/start`) or confirm their account email (`POST /api/auth/email/link`) from Account & security. Both flows are bound to the initiating user ID and session ID, revalidated on callback, and require the verified provider email to match the account email. A provider identity already linked to a different NSOS user is rejected. Email-link tokens carry `purpose = identity_link` plus the initiating user/session (migration `0068`) and a signed browser cookie, so an email scanner opening the link cannot consume it.
- **Sessions**: the session cookie is a signed JWT (HS256, `JWT_SECRET`) carrying the user `openId` and a `sessionId`. Every authenticated request re-checks the `userSessions` row: expired or revoked rows, or a row belonging to a different user, are rejected. Expired JWTs are rejected before any database lookup. Missing local accounts fail closed; users are never imported from the legacy OAuth service.
- **Legacy recovery**: the previous-provider OAuth callback remains only as an optional, configuration-gated account-recovery bridge. It is not required for Google/email sign-in, and startup does not require its configuration. The unused legacy scheduled-task identity adapter has been removed; NSOS currently has no unattended scheduler.
- Auth routes are rate-limited (shared database limits plus `express-rate-limit` caps), and external provider calls time out after 10 seconds and fail closed.

## Integration decisions

1. Preserve existing NSOS user IDs, roles, school memberships, tenant records, and encrypted data.
2. Never auto-link a legacy account based only on a matching verified email.
3. Require an authenticated, active NSOS session before linking Google or email to an existing account.
4. Bind link attempts to the initiating user ID and session ID; revalidate both after the provider callback.
5. Reject an identity already linked to a different NSOS user.
6. Keep Google sign-in and email magic-link sign-in as the intended standalone methods.
7. Preserve the existing JWT signing/encryption key until a verified recovery or decrypt/re-encrypt plan exists.
8. Keep all work isolated to this branch. No merge, production environment changes, database migration, DNS changes, or deployment is authorized by this PR.

## Required environment variables (names only)

Never commit values. Set these in the target environment's secret store only.

| Variable                                           | Required for               | Notes                                                                                                                                 |
| -------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                     | Core                       | MySQL 8.4 (or compatible) connection string.                                                                                          |
| `JWT_SECRET`                                       | Core                       | Session signing secret. Preserve continuity with existing sessions/encrypted records; do not rotate casually.                         |
| `GOOGLE_CLIENT_ID`                                 | Google sign-in             | OAuth 2.0 web client. Without it, Google routes return `503`.                                                                         |
| `GOOGLE_CLIENT_SECRET`                             | Google sign-in             | Pair with the client ID above.                                                                                                        |
| `RESEND_API_KEY`                                   | Magic-link email           | Without it, email sign-in/link requests fail closed with `503`.                                                                       |
| `AUTH_EMAIL_FROM`                                  | Magic-link email           | Sender, e.g. `NSOS <noreply@your-verified-domain>`. Must be a Resend-verified sender/domain; CR/LF and malformed values are rejected. |
| `OWNER_OPEN_ID`                                    | Platform owner             | Optional; gates platform-owner-only procedures.                                                                                       |
| `PORT`, `NODE_ENV`                                 | Runtime                    | Standard server settings.                                                                                                             |
| `VITE_APP_ID`, `OAUTH_SERVER_URL`                  | Legacy recovery only       | Optional. Leave unset unless the legacy recovery bridge is deliberately enabled.                                                      |
| `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` | Built-in platform services | Optional; unrelated to standalone auth.                                                                                               |

## Enzonic staging setup

Staging target: `https://nsosstaging.enzonic.dev` (synthetic data only; never point staging at production data or production secrets).

1. Deploy this branch to the Enzonic staging project with a dedicated staging MySQL database; run migrations against that database only.
2. Set the staging environment variables from the table above using **staging-only** values: a staging `DATABASE_URL`, a staging `JWT_SECRET` (not the production secret), and Google/Resend credentials scoped to staging where the providers allow it.
3. In Google Cloud Console → APIs & Services → Credentials → the staging OAuth 2.0 web client, add this exact authorized redirect URI:

   ```text
   https://nsosstaging.enzonic.dev/api/auth/google/callback
   ```

   The app derives the redirect URI as `<origin>/api/auth/google/callback`, so every origin used for sign-in (staging, production, any custom school domain) needs its own exact redirect URI registered. Add the staging origin to the OAuth consent screen's authorized domains if Google requires it, and keep the consent screen in testing mode with named test users until production approval.

4. In Resend, verify the sending domain (SPF/DKIM DNS records) for the `AUTH_EMAIL_FROM` address used on staging. Until a domain is verified, Resend restricts delivery (e.g. to the account owner's address with the shared `onboarding@resend.dev` sender), so magic-link tests must use an address Resend will actually deliver to.
5. Smoke-check `GET /healthz` and `GET /healthz/db` return `200` before testing sign-in.
6. Run the verification checklist below with synthetic owner, teacher and parent accounts. Record results on the PR; do not paste tokens, links or secrets into the PR, chat or logs.

### Resend / magic-link notes

- Links expire after **15 minutes** and are single-use; only the token hash is stored.
- The request endpoint always returns the same `202` message shape whether or not the address has an account, so it cannot be used to enumerate users. A `503` means delivery or configuration failed and no usable link was sent — check `RESEND_API_KEY` and `AUTH_EMAIL_FROM` first.
- Staff setup invitations and guardian portal invitations reuse the same magic-link mechanism; accepting them happens automatically when the invited email verifies.
- If a link lands in spam or is pre-fetched by a mail scanner, sign-in links are consumed on first open; request a fresh link. Identity-link confirmations additionally require the initiating browser cookie, so scanners cannot burn them.

## Verification checklist

Automated (this branch):

- [x] Route tests: Google start/callback state binding, provider failure/timeout fail-closed, verified Google sign-in, wrong-account linking conflict.
- [x] Route tests: magic-link request/delivery failure, single-use consumption, expired link rejected without consuming or creating a session, identity-link session binding and scanner protection.
- [x] Session tests: expired JWT rejected before database lookup; revoked session rejected; missing local account fails closed.
- [x] Database tests (MySQL 8.4 in CI): mismatched email, duplicate provider identity, idempotent linking, concurrent identity claims, session ownership/revocation, expired magic-link row not resolvable/consumable, expired session row rejected, session row bound to its owner.
- [x] Authenticated journey tests: owner, teacher and parent resolve their identity, list only their own school, reach role-appropriate data (owner dashboard/academics, teacher academics, parent family portal), are refused role-inappropriate data, and are isolated from another tenant's school; unauthenticated callers are rejected.
- [x] Lint, formatting, typecheck, unit/integration tests, production build, migration validation, Gitleaks, and CodeQL on the PR head. Dependency Review was skipped because GitHub Dependency Graph is unavailable.

Staging (manual, synthetic accounts only):

- [ ] Google sign-in as a new staging user lands in the app with a session; sign out and back in.
- [ ] Magic-link sign-in delivers via Resend within the 15-minute window; reusing the same link fails; an expired link fails with the invalid/expired message.
- [ ] Existing-account linking: sign in with one method, link the other from Account & security, sign out, sign in with the newly linked method and confirm the same user/memberships.
- [ ] Owner, teacher and parent staging journeys see only their own school's data; cross-tenant URLs/IDs are refused.
- [ ] Session revocation from Account & security ends the other session on its next request.
- [ ] Rate limits return `429` under repeated sign-in attempts without locking out normal use.

Cutover gates:

- [ ] Validate schema compatibility and migrations against an isolated staging database restore.
- [ ] Verify storage migration with byte-level checks and preserve encryption-key continuity.
- [ ] Register production Google redirect URIs and verify the production Resend sending domain (owner action in provider dashboards).
- [ ] Obtain separate explicit approval before any production environment change, migration, merge, or deployment.

## Current blockers

- Production environment variables, a verified production database URL/restorable backup, and JWT/encryption-secret continuity are not established here. Do not rotate the production secret; existing session tokens and encrypted records may depend on it.
- Google OAuth production credentials and callback registration, and Resend domain verification, must be configured by the owner in the provider dashboards.
- Preview/staging secrets are not production credentials and must not be copied across environments.

## Safety boundary

This PR is an integration workspace only. It does not authorize production writes, secret rotation, data migration, deployment, domain changes, or merging to `main`.
