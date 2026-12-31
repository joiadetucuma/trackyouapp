# Security Specification — Aura Hábitos

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document in `/users/{userId}`, `/users/{userId}/habits/{habitId}`, and `/users/{userId}/habits/{habitId}/yearLogs/{yearId}` is strictly private to the verified authenticated user matching `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's profile, habits, or year logs.
2. **Master Gate Relational Integrity**:
   - A `Habit` cannot be created unless `/users/{userId}` exists and `ownerId == request.auth.uid`.
   - A `HabitYearLog` cannot be created unless its parent `/users/{userId}/habits/{habitId}` exists and belongs to `request.auth.uid`.
3. **Immutable Fields & Strict Server Timestamps**:
   - `uid`, `ownerId`, `habitId`, `year`, and `createdAt` are immutable after creation.
   - `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
4. **Schema & Volumetric Constraints**:
   - No shadow/extra fields allowed (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).
   - Every string enforces `.size()` limits matching `firebase-blueprint.json` (`greetingName <= 60`, `name 1..60`, `reason <= 280`, `category 1..40`).
   - `completedDates` is strictly bounded (`size() <= 366`) with format check on index 0 when non-empty.
   - Document IDs are validated via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`); `yearId` must match `^[0-9]{4}$`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/alice/habits/h1` with `auth = null`.
2. **Cross-User Profile Read**: `GET /users/alice` authenticated as `bob`.
3. **Unverified Email Write**: `CREATE /users/alice` with `auth.uid = 'alice'` and `email_verified = false`.
4. **Shadow Field Injection on Profile**: `CREATE /users/alice` with extra field `isAdmin: true`.
5. **Identity Spoofing on Habit**: `CREATE /users/alice/habits/h1` as `alice` with `ownerId: 'bob'`.
6. **Oversized Name Resource Poisoning**: `CREATE /users/alice/habits/h1` with `name` of 500 characters (`> 60`).
7. **Invalid Theme Injection**: `CREATE /users/alice/habits/h1` with `themeId: 'evil-css'`.
8. **Spoofed Client Timestamp**: `CREATE /users/alice/habits/h1` with `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
9. **Immutable Owner Tampering on Update**: `UPDATE /users/alice/habits/h1` changing `ownerId` or `createdAt`.
10. **Orphaned Year Log**: `CREATE /users/alice/habits/nonexistent/yearLogs/2026` where parent habit does not exist.
11. **Array Flood on Year Log**: `UPDATE /users/alice/habits/h1/yearLogs/2026` with 400 dates (`> 366`).
12. **Poisoned Document ID**: `CREATE /users/alice/habits/bad..id$!` failing `isValidId()`.
