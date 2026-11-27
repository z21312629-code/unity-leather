/**
 * Verification suite specification for the "Dirty Dozen" adversarial payloads
 * against Unity Leather Firestore security rules (security_spec.md).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update';
  path: string;
  expected: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Order Read',
    operation: 'get',
    path: '/orders/UL-1001',
    expected: 'PERMISSION_DENIED',
    rationale: 'request.auth == null fails isSignedIn() gate on orders.',
  },
  {
    id: 2,
    name: 'Cross-User Order Snooping',
    operation: 'get',
    path: '/orders/orderOwnedByUserA',
    expected: 'PERMISSION_DENIED',
    rationale: 'existing().ownerUid != request.auth.uid and caller is not admin.',
  },
  {
    id: 3,
    name: 'Blanket Order List Scraping',
    operation: 'list',
    path: '/orders',
    expected: 'PERMISSION_DENIED',
    rationale: 'allow list requires resource.data.ownerUid == request.auth.uid || isAdmin().',
  },
  {
    id: 4,
    name: 'Cross-User PII Profile Read',
    operation: 'get',
    path: '/users/userA/private/info',
    expected: 'PERMISSION_DENIED',
    rationale: 'isOwner(userA) is false and Master Gate verifies userId matches uid.',
  },
  {
    id: 5,
    name: 'Privilege Escalation via Role Injection',
    operation: 'create',
    path: '/users/userA',
    expected: 'PERMISSION_DENIED',
    rationale: "isValidUserPublic enforces data.role == 'customer'.",
  },
  {
    id: 6,
    name: 'Privilege Escalation via Admin Marker Injection',
    operation: 'create',
    path: '/admins/userA',
    expected: 'PERMISSION_DENIED',
    rationale: 'admins collection only permits writes when isAdmin() is already true.',
  },
  {
    id: 7,
    name: 'Shadow Field Update Injection',
    operation: 'update',
    path: '/users/userA/private/info',
    expected: 'PERMISSION_DENIED',
    rationale: 'affectedKeys().hasOnly(...) and isValidUserPrivate hasOnly(...) reject unknown keys.',
  },
  {
    id: 8,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: '/orders/invalid..id',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars.',
  },
  {
    id: 9,
    name: 'Array / String Flooding',
    operation: 'create',
    path: '/orders/UL-9999',
    expected: 'PERMISSION_DENIED',
    rationale: 'items.size() <= 20 and address.size() <= 400 reject oversized payloads.',
  },
  {
    id: 10,
    name: 'Order Owner Identity Spoofing',
    operation: 'create',
    path: '/orders/UL-8888',
    expected: 'PERMISSION_DENIED',
    rationale: 'incoming().ownerUid == request.auth.uid blocks spoofing another user.',
  },
  {
    id: 11,
    name: 'Delivered Terminal State Bypass',
    operation: 'update',
    path: '/orders/UL-DELIVERED-1',
    expected: 'PERMISSION_DENIED',
    rationale: "existing().status != 'Delivered' prevents non-admin edits once delivered.",
  },
  {
    id: 12,
    name: 'Unverified Admin Email Spoof',
    operation: 'create',
    path: '/products/prod-spoof',
    expected: 'PERMISSION_DENIED',
    rationale: 'isBootstrappedAdmin() mandates request.auth.token.email_verified == true.',
  },
];
