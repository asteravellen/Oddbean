# Oddbean Cloud Sync

Cloud Sync is an optional account feature for keeping chats, Projects, and project files available across devices.

## Privacy-first behavior

- Cloud Sync is **off by default**.
- A user must sign in, enable Cloud Sync in Settings, then explicitly choose **Upload local data** or **Restore from cloud**.
- Choosing Upload writes the current browser workspace to the signed-in account's Supabase row. If a cloud copy already exists, the app asks before replacing it.
- Choosing Restore replaces local chats, Projects, and project files with the cloud snapshot after a separate confirmation.
- Once initialized, local workspace changes are uploaded automatically while sync remains enabled and the same account is signed in.
- Disabling Cloud Sync pauses uploads but does not delete the cloud copy.
- **Delete cloud copy** removes the account's cloud snapshot only; it does not delete local browser data.

## What is synchronized

- Chat history and message content.
- Projects, descriptions, instructions, and the active project selection.
- Project files for the personal workspace and each project.

Provider API keys, OAuth tokens, extension secrets, and temporary attachments are not part of the workspace snapshot.

## Limits and conflict handling

- The client limits a serialized workspace to 3.5 MiB; the database independently rejects payloads larger than 4 MiB.
- Sync uses a single versioned snapshot per account, not real-time collaborative editing.
- Each write includes the expected revision. If another device has changed or deleted the cloud copy, a stale write is rejected and automatic sync pauses.
- After a conflict, review the local and cloud versions, then choose Restore to use the cloud copy or Upload to replace it with the local copy. Each action is explicit.
- If a browser is offline or a request fails, local storage remains the active copy; the app reports the sync pause/error rather than claiming the upload succeeded.

## Security and privacy boundaries

- The browser uses the signed-in user's Supabase access token and publishable/anon key. The service-role key is never sent to the browser.
- Row-level security restricts reads and deletes to `auth.uid()`.
- A server-side database function checks the authenticated user, required JSON structure, size limit, and revision before writing.
- The feature is **not end-to-end encrypted**. Data is stored as JSONB in the operator's Supabase project. Project/database operators with sufficient privileges can access it.
- Supabase project region, backups, retention, logs, and processor terms remain the deployment operator's responsibility.
- Users should not sync sensitive information to an instance unless they trust its operator and have reviewed its privacy notice.

## Runtime verification status

The database migration and GitHub automated checks are in place. Real sign-in, cross-device browser testing, restore, deletion, and concurrent-device conflict scenarios still need to be tested on the deployed application before describing Cloud Sync as production-verified.
