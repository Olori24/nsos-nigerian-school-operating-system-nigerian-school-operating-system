# NSOS Platform Admin Standard

School OS is the first proof. Replicate this standard across NSOS products.

## Access rule

- Separate admin route, for School OS `/admin`.
- Configured platform owner only: legacy identity by OWNER_OPEN_ID, standalone Google or email identity by verified OWNER_EMAIL. Email with any other login method is denied.
- Server gate on every admin route. Hiding a button is never the protection.
- Tenant owners, tenant admins, staff, teachers, parents and students cannot open the platform centre or call its routes.
- Tenant scoped admin records must not leak through general operations list or overview routes.

## The 12 controls

1. Every user list across all tenants.
2. Signup date.
3. Last login and active sessions.
4. Ban or delete users, with approval and typed confirmation for deletion.
5. Failed payments.
6. Total revenue, split by source before any total.
7. Active users today, week and month, plus dormant.
8. Most used feature, feature names only.
9. Error logs in one inbox, resolve with a note.
10. Safe support view: target consent, read only, expiry, banner, audit. Never login as the user.
11. Send notifications: in app now, external channels queue honestly until provider proof.
12. Process refunds: request, approve, record manual payout. No provider payout claimed without provider proof.

## Safety rules

- Audit every ban, deletion, refund, broadcast, error resolution and support view open.
- Owner memberships are protected from ban and deletion until ownership transfer.
- Deletion anonymises identity and retains finance and audit IDs. Wider erasure needs legal review.
- Money from customers of a tenant is not NSOS income. Show tenant money and NSOS platform money separately.
- No secrets, raw PINs, passwords or answer keys in admin lists.
- No production migration, spend or provider claim is implied by the admin centre.
