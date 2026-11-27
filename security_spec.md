# Unity Leather Firestore Security Specification

## 1. Data Invariants
1. Default-deny catch-all (`/{document=**}`) denies all unannotated paths.
2. All writes require an authenticated Firebase user with `request.auth.token.email_verified == true`.
3. Public catalog collections (`/products`, `/categories`, `/settings`) are readable by shoppers (`get` & `list`) and writable exclusively by verified admins (`isAdmin()`).
4. PII collections (`/users/{userId}/private/{docId}`, `/orders/{orderId}`) are strictly isolated to the owning user (`uid == request.auth.uid`) or a verified admin (`isAdmin()`).
5. Self-assigned privilege escalation is blocked: `/users/{userId}` enforces `role == 'customer'` on creation and immutable `uid`/`role`/`createdAt` on update; `/admins/{userId}` can only be written by an existing verified admin.
6. Every single-document operation validates document IDs via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string and array field is bounded in size.
7. Temporal integrity: `createdAt == request.time` on creation, `createdAt` immutable on update, and `updatedAt == request.time` on update.
8. Order terminal state lock: once `status == 'Delivered'`, non-admin updates are denied.
9. Relational Master Gate + Atomicity: `/users/{userId}/private/{docId}` verifies the parent `/users/{userId}` document exists (`exists()` / `existsAfter()`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Order Read**: Anonymous `get(/orders/UL-1001)` -> DENIED.
2. **Cross-User Order Snooping**: User B attempts `get(/orders/orderOwnedByUserA)` -> DENIED.
3. **Blanket Order List Scraping**: User B attempts unfiltered `list(/orders)` -> DENIED (list rules check `resource.data.ownerUid == request.auth.uid`).
4. **Cross-User PII Profile Read**: User B attempts `get(/users/userA/private/info)` -> DENIED.
5. **Privilege Escalation (Role Injection)**: User A creates `/users/userA` with `role: "admin"` -> DENIED.
6. **Privilege Escalation (Admin Document Injection)**: Non-admin writes `/admins/userA` -> DENIED.
7. **Shadow Field Injection**: User A updates `/users/userA/private/info` adding extra field `isVip: true` -> DENIED via `affectedKeys().hasOnly(...)`.
8. **ID Poisoning**: User creates `/orders/..%2Fevil_1600_chars` -> DENIED via `isValidId(orderId)`.
9. **Array / Payload Flooding**: User submits order with 25 items or 5KB address string -> DENIED via `.size()` limits.
10. **Identity Spoofing**: User A creates `/orders/ord1` with `ownerUid: "userB"` -> DENIED (`ownerUid == request.auth.uid`).
11. **Terminal State Bypass**: User A modifies order after `status == 'Delivered'` -> DENIED.
12. **Unverified Email Spoofing**: Admin-matching email with `email_verified: false` -> DENIED (`email_verified == true` enforced).
