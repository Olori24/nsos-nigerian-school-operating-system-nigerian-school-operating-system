# Enzonic Rapidfile storage migration

## Scope

This change routes **new file writes** through Rapidfile when `RAPIDFILE_SECRET_KEY` is configured. It does not copy or delete existing Manus Forge objects and does not authorize a production cutover.

## Storage behavior

- New school website media is uploaded as private Rapidfile files. Only a selected logo or hero image on a published site is exposed through the authorization-aware NSOS proxy; unselected media remains restricted to school management.
- New admission, knowledge-library, curriculum and payment-evidence objects are uploaded as private Rapidfile files.
- Private Rapidfile objects, including school website media, are addressed by a provider-neutral `/file-storage/...` URL. The server verifies the NSOS database record, active school membership and role permissions before creating a one-hour Rapidfile signed URL. Published selected logo/hero media is the only school media scope allowed without a session.
- New Rapidfile storage keys include the Rapidfile file ID in a path segment. The existing database ownership checks continue to use the full stored key.
- Existing object URLs and keys continue to work through the legacy `/manus-storage/...` route and Forge signing fallback. The old route is retained for previously stored links.

## Required staging configuration

Set `RAPIDFILE_SECRET_KEY` as a **server-only** environment variable in the isolated Enzonic/Preview environment. Create the key in the Rapidfile dashboard for a dedicated NSOS app. Never place it in Vite/client variables, source control, issue comments or browser code.

The old `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` are still required to read legacy objects until their migration is verified. They should not be removed until the inventory and migration are complete.

## Migration and cutover gates

1. Create a dedicated Rapidfile app and server key in staging.
2. Deploy this adapter to an isolated preview and run the storage unit tests.
3. Test public website images and private documents with at least two school tenants and multiple roles. Confirm anonymous and cross-tenant reads return 404.
4. Inventory legacy object keys and obtain a read-only source export or supported source credentials.
5. Confirm whether the legacy store can provide S3-compatible read-only credentials or valid HTTPS download URLs. Rapidfile supports server-to-server imports from S3-compatible sources and URL lists; do not assume Manus Forge is directly S3-compatible without evidence.
6. Import legacy objects to Rapidfile with each original object key as its stable `customId`, then reconcile every source key to its Rapidfile file ID. Do not delete the source objects.
7. Verify object counts, byte totals, MIME types, representative file hashes and download behavior.
8. Keep the legacy read fallback until all database references and user journeys have been verified against Rapidfile.
9. Remove Forge storage credentials and legacy route only in a separately reviewed change after the migration is complete.

## Known limitations

- This adapter handles the current server-side upload call sites, which upload small buffers. Rapidfile's multipart upload flow is not implemented here; any future upload larger than its single-PUT limit must use the official browser SDK or a multipart server adapter.
- Existing files are not migrated by this code change. Access to a source export or source storage credentials is still required.
- This does not remove other Manus Forge integrations used for AI, maps, voice, messaging or data services. Those need separate provider migrations and verification.
- No production database, secrets, DNS records or live traffic are changed by this PR.
