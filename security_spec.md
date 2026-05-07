# Security Specification for Lexi-Learn

## Data Invariants
1. **Identity**: Users can only access and modify their own documents (`users/{userId}/**/*`).
2. **Global Access**: All authenticated users can read the `words` collection, but only admins (if any) or system can write.
3. **Relational Integrity**: `UserWord` documents must have a `userId` matching the request auth UID and a valid `wordId`.
4. **Validation**: All word reviews must update `nextReview` and `lastReview` based on server time.

## The Dirty Dozen Payloads (Rejection Tests)

1. **Identity Spoofing (User Profile)**: Update another user's profile points.
2. **Identity Spoofing (UserWord)**: Create a `UserWord` for another user.
3. **Privilege Escalation**: Update own profile to set `isAdmin: true` (if it existed).
4. **Invalid Schema**: Create a `Word` in the global dictionary as a regular user.
5. **Resource Poisoning**: Create a `UserWord` with a 1MB string as `wordId`.
6. **State Shortcutting**: Update a `UserWord` status to 'mastered' without going through reviews.
7. **Timestamp Spoofing**: Set `lastReview` to a future date from the client.
8. **Shadow Field Injection**: Add a `isVerified: true` field to a user profile update.
9. **Orphaned Writes**: Create a `UserWord` for a `wordId` that doesn't exist in the global dictionary.
10. **Query Scraping**: Attempt to list all `UserWord` documents across all users.
11. **Negative Intervals**: Set SRS `interval` to -1.
12. **Mass Delete**: Attempt to delete the `words` collection.

## Test Runner (firestore.rules_test.ts - Conceptual)
The tests will verify that all the above "Dirty Dozen" payloads return `PERMISSION_DENIED`.
Since I don't have a local test runner, I will rely on manual verification and ESLint.

## Conflict Report
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning |
|------------|-------------------|--------------------|-------------------|
| users      | Blocked (UID match)| N/A                | size() check      |
| words      | Blocked (Read-only)| N/A                | Blocked (Write forbidden) |
| userWords  | Blocked (UID match)| Validated in update| size() check      |
| activity   | Blocked (UID match)| N/A                | size() check      |
