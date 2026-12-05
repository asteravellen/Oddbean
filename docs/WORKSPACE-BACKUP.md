# Oddbean Workspace Backup

Oddbean exports a local JSON backup containing chats, Projects, the active project selection, and personal/project files.

## Format compatibility

- Current export schema: `2`.
- Schema `1` backups are accepted and migrated in memory to schema `2` before validation and restore.
- The migration preserves the original workspace data and adds version provenance; it does not rewrite the selected source file.
- Backups with a schema newer than the installed Oddbean reader are rejected without applying any data. Use a newer Oddbean release to restore them.
- Each backup includes an application version and export timestamp when created by current releases.

When changing the backup structure, add a one-step migration from the immediately previous schema version to the new version. Keep old migrations in place so older backups can move forward through the migration chain. Validate the migrated result before touching local storage.

## Restore behavior

Restore replaces all local chats, Projects, the active project selection, and Project Files after an explicit confirmation. Oddbean validates the JSON shape, IDs, file names, content limits, and 20 MiB serialized-size ceiling before applying it. If a later store rejects the restore, Oddbean attempts to roll back the earlier stores to their previous contents.

Keep backup files somewhere private: they may contain personal conversations and project content, and the JSON file is **not encrypted**. Anyone who obtains the file can read its contents. Before exporting or sharing, review chats and project files for passwords, API keys, access tokens, personal information, or other secrets that may have been pasted into them. Oddbean does not automatically detect or redact secrets in backups. The app does not intentionally persist provider API keys in browser storage, but that does not prevent a user from manually including a secret in a conversation or project file.

The export confirmation is a reminder, not a content scanner. Do not send a full workspace backup to public issue trackers, chat rooms, or people you do not fully trust. If a backup containing a live credential is exposed, revoke or rotate that credential with its provider. The backup is a portable local file; it is separate from optional Cloud Sync.

## Compatibility policy

- Never silently downgrade a backup.
- Never partially restore an unsupported schema.
- Add tests for every schema migration and for rejecting future schema versions.
- Keep a migration only when it can preserve the data represented by its source schema.
