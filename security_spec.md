# Security Specification — LG Importados

## 1. Data Invariants
1. **Catalog Isolation**: Unauthenticated storefront visitors can only read `/products/{productId}` documents where `active == true`. Hidden (`active == false`) products are strictly restricted to verified administrators.
2. **Admin-Only Mutations**: Every write (`create`, `update`, `delete`) on `/products`, `/settings/store`, `/settings/access`, and `/admins` requires a verified admin (`request.auth != null && request.auth.token.email_verified == true`) present in `/admins/{uid}` with `active == true`, or the un-revoked bootstrap developer email.
3. **Permanent Developer Revocation**: Once `/settings/access.bootstrapRevoked` is set to `true` (pointing to an existing active `owner` in `/admins/{ownerUid}`), `bootstrapRevoked` can never be reverted to `false`, and the bootstrap developer email loses all administrative privileges permanently.
4. **PII Isolation**: `/admins/{adminId}` (which stores admin email addresses and UIDs) is never publicly readable; only the document owner (`request.auth.uid == adminId`) or another verified admin can read it. `/settings/store` stores only public storefront business info.
5. **Temporal & Structural Integrity**: `createdAt` and `updatedAt` must match `request.time`; `createdAt` is immutable on update; `isValidId()` guards every document path ID; every string and map key is strictly bounded with `hasAll`/`hasOnly`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Product Create**: Anonymous request creating `/products/hacked` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Signed-in user with `email: samuelnetolopesdecarvalho@gmail.com` and `email_verified: false` attempting write -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Product**: Verified admin creating a product with an extra ghost key `isSponsored: true` -> `PERMISSION_DENIED`.
4. **Oversized String / Resource Poisoning**: Verified admin attempting to write a 20KB product `name` or `specs.processor` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Attempt to write `/products/bad$id@with#chars` -> `PERMISSION_DENIED`.
6. **Public Listing Hidden Products**: Unauthenticated user querying `/products` without `active == true` constraint -> `PERMISSION_DENIED`.
7. **Privilege Escalation (Self-Admin)**: Signed-in regular user writing `/admins/{theirUid}` with `role: "owner", active: true` -> `PERMISSION_DENIED`.
8. **Admin PII Scraping**: Non-admin signed-in user listing `/admins` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Verified admin creating a product with `createdAt` set to a past client timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: Verified admin updating `createdAt` on an existing product or `uid` on `/admins/{id}` -> `PERMISSION_DENIED`.
11. **Bootstrap Revocation Rollback**: Admin attempting to set `/settings/access.bootstrapRevoked` from `true` back to `false` -> `PERMISSION_DENIED`.
12. **Orphan Ownership Transfer**: Admin setting `/settings/access.ownerUid` to a UID that does not exist as an active `owner` in `/admins` -> `PERMISSION_DENIED`.
