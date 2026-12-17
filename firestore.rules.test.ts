/**
 * Security Rules Specification Verification Tests (Dirty Dozen)
 * Run against Firebase Rules Unit Testing when emulator is active.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated Product Create',
    operation: 'create',
    path: 'products/hacked_item',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoof',
    operation: 'create',
    path: 'products/spoof_item',
    auth: { uid: 'spoof-1', email: 'samuelnetolopesdecarvalho@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Product',
    operation: 'create',
    path: 'products/shadow_item',
    payloadExtra: { isSponsored: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Oversized String Resource Poisoning',
    operation: 'create',
    path: 'products/oversized_item',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID Poisoning with Invalid Characters',
    operation: 'create',
    path: 'products/bad$id@with#chars',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Public Listing Hidden Products Without Active Filter',
    operation: 'list',
    path: 'products',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Privilege Escalation Self-Admin',
    operation: 'create',
    path: 'admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Non-Admin Scraping Admin PII List',
    operation: 'list',
    path: 'admins',
    auth: { uid: 'regular_user', email: 'user@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: 'products/forged_time',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable createdAt Tampering on Update',
    operation: 'update',
    path: 'products/prod_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Bootstrap Revocation Rollback',
    operation: 'update',
    path: 'settings/access',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphan Ownership Transfer to Non-Owner UID',
    operation: 'create',
    path: 'settings/access',
    expected: 'PERMISSION_DENIED',
  },
];
