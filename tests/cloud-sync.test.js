import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("workspace cloud sync migration scopes data to the authenticated owner", () => {
  const migration = read("supabase/migrations/20261205082302_workspace_cloud_sync.sql");
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /auth\.uid\(\) = user_id/i);
  assert.match(migration, /grant select, delete on table public\.workspace_sync to authenticated/i);
  assert.match(migration, /from public, anon/i);
  assert.match(migration, /to authenticated/i);
  assert.match(migration, /4194304/);
});

test("workspace cloud sync revision guard rejects stale writes and stale first inserts", () => {
  const migration = read("supabase/migrations/20261205082730_workspace_sync_revision_guard.sql");
  assert.match(migration, /if p_expected_revision = 0 then/i);
  assert.match(migration, /on conflict \(user_id\) do nothing/i);
  assert.match(migration, /where user_id = v_user_id and revision = p_expected_revision/i);
  assert.match(migration, /workspace sync conflict/i);
});

test("client cloud sync stays opt-in and requires an explicit initial choice", () => {
  const source = read("cloud-sync.js");
  assert.match(source, /enabled:false/);
  const html = read("index.html");
  assert.match(html, /Upload local data/i);
  assert.match(html, /Restore from cloud/i);
  assert.match(html, /Nothing is uploaded until you enable it/i);
  assert.match(source, /MAX_BYTES = 3\.5 \* 1024 \* 1024/);
  assert.match(source, /oddbean:local-data-changed/);
  assert.match(read("app.js"), /\.map\(message => \(\{\.\.\.message, role:message\.role, content:message\.content\}\)\)/);
  assert.match(html, /not end-to-end encrypted/i);
});

test("workspace cloud sync rejects missing JSON sections", () => {
  const migration = read("supabase/migrations/20261205083109_workspace_sync_payload_validation.sql");
  assert.match(migration, /is distinct from 'object'/i);
  assert.match(migration, /is distinct from 'array'/i);
});


test("project files UI accurately describes optional cloud sync", () => {
  const html = read("index.html");
  assert.match(html, /Data tersimpan lokal secara default; Cloud Sync opsional tersedia di Settings/);
  assert.match(html, /File ikut Cloud Sync hanya jika fitur tersebut diaktifkan dan kamu memilih Upload/);
  assert.doesNotMatch(html, /File belum disinkronkan ke cloud/);
});


test("cloud sync binds upload, restore, auto-sync, and delete to the active account", () => {
  const source = read("cloud-sync.js");
  assert.match(source, /function assertContextUser\(context\)/);
  assert.match(source, /context\.user\.id !== currentUser\?\.id \|\| context\.user\.id !== state\.userId/);
  assert.match(source, /const context = await authContext\(\);\s*assertContextUser\(context\);\s*const payload = collectLocal\(\);/);
  assert.match(source, /const context = await authContext\(\);\s*assertContextUser\(context\);\s*const remote = await fetchRemote\(context\);/);
  assert.match(source, /Akun berubah\. Penghapusan dibatalkan\./);
  assert.match(source, /state = \{ \.\.\.DEFAULT \};\s*writeState\(\);\s*status\("Salinan cloud dihapus\. Data lokal tetap tersimpan\."/);
});

test("cloud sync rechecks account identity before applying or recording remote results", () => {
  const source = read("cloud-sync.js");
  assert.match(source, /await saveRemote\(context, payload, revision\);\s*assertContextUser\(context\);/);
  assert.match(source, /if \(!confirm\([\s\S]*?\) return;\s*assertContextUser\(context\);\s*status\("Memulihkan workspace dari cloud/);
  assert.match(source, /await saveRemote\(context, payload, Number\(state\.revision \|\| 0\)\);\s*assertContextUser\(context\);/);
  assert.match(source, /method:"DELETE" \}\);\s*if \(context\.user\.id !== currentUser\?\.id\) throw new Error\("Akun berubah\. Status lokal tidak diubah\."/);
});


test("cloud sync pauses on sign-out and resets local sync state on account switch", () => {
  const source = read("cloud-sync.js");
  assert.match(source, /function handleAuthSession\(session\)/);
  assert.match(source, /else if \(!nextUser && previousUserId\)[\s\S]*?state\.ready = false/);
  assert.match(source, /state = \{ \.\.\.DEFAULT \};/);
  assert.match(source, /Cloud Sync dijeda\. Pilih Restore atau Upload untuk melanjutkan dengan aman/);
  assert.match(source, /onChange\?\.\(handleAuthSession\)/);
  assert.match(source, /async function checkRemoteRevision\(\)[\s\S]*?assertContextUser\(context\);[\s\S]*?assertContextUser\(context\);/);
});


test("cloud sync checks remote revisions when a tab becomes active or connectivity returns", () => {
  const source = read("cloud-sync.js");
  assert.match(source, /let checkingRemote = false/);
  assert.match(source, /if \(checkingRemote \|\| !state\.enabled \|\| !state\.ready/);
  assert.match(source, /window\.addEventListener\("focus", checkRemoteRevision\)/);
  assert.match(source, /window\.addEventListener\("online", checkRemoteRevision\)/);
  assert.match(source, /document\.addEventListener\("visibilitychange", \(\) => \{\s*if \(document\.visibilityState === "visible"\) checkRemoteRevision\(\)/);
  assert.match(source, /Sync dijeda agar data lokal tidak tertimpa/);
});

test("workspace restore rolls back project and active-project keys if either write fails", () => {
  const source = read("workspace.js");
  assert.ok(source.includes("previousStoredProjects = localStorage.getItem(PROJECTS_KEY)"));
  assert.ok(source.includes("localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));"));
  assert.ok(source.includes("localStorage.setItem(ACTIVE_KEY, activeId);"));
  assert.ok(source.includes("previousStoredActive === null"));
});

test("project-file restore guards rollback when browser storage remains unavailable", () => {
  const source = read("project-files.js");
  assert.ok(source.includes("catch {\n        try {"));
  assert.ok(source.includes("Object.entries(previous)) localStorage.setItem(key,value);"));
});

test("project file export bundles can be validated and restored through the import control", () => {
  const source = read("project-files.js");
  assert.match(source, /format === "oddbean-project-files-v1"/);
  assert.match(source, /payload\.files\.length > 500/);
  assert.match(source, /item\.content\.length > MAX_FILE_CHARS/);
  assert.match(source, /Backup project berhasil diimpor/);
  assert.match(source, /if \(next\.some\(file => file\.id === item\.id\)\) item\.id = crypto\.randomUUID\(\)/);
});

test("project file download keeps the object URL alive briefly for mobile browsers", () => {
  const source = read("project-files.js");
  assert.match(source, /window\.setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1000\)/);
  assert.doesNotMatch(source, /anchor\.remove\(\); URL\.revokeObjectURL\(url\);/);
});

test("full workspace backup exports chats, Projects, active project, and all project files", () => {
  const source = read("workspace-backup.js");
  assert.match(source, /format:FORMAT/);
  assert.match(source, /chats:window\.OddbeanChatStore\.getAll\(\)/);
  assert.match(source, /projects:window\.OddbeanWorkspace\.getProjects\(\)/);
  assert.match(source, /activeProjectId:window\.OddbeanWorkspace\.getActiveProject/);
  assert.match(source, /projectFiles:window\.OddbeanProjectFiles\.getAll\(\)/);
  assert.match(source, /oddbean-workspace-/);
});

test("full workspace restore validates backup schema and limits before replacing local data", () => {
  const source = read("workspace-backup.js");
  assert.match(source, /MAX_BYTES = 20 \* 1024 \* 1024/);
  assert.match(source, /MAX_CHATS = 5000/);
  assert.match(source, /MAX_PROJECTS = 500/);
  assert.match(source, /function validate\(payload\)/);
  assert.match(source, /function apply\(data\)/);
  assert.match(source, /window\.confirm\("Restore backup akan mengganti semua chat/);
  assert.match(source, /Pemulihan otomatis data sebelumnya juga gagal/);
});

test("full workspace backup controls load after all workspace stores", () => {
  const html = read("index.html");
  assert.match(html, /id="workspaceBackupExport"/);
  assert.match(html, /id="workspaceBackupImportBtn"/);
  assert.match(html, /id="workspaceBackupImport"/);
  assert.match(html, /id="workspaceBackupStatus"/);
  assert.match(html, /<script src="\/workspace-backup\.js"><\/script>/);
  assert.ok(html.indexOf('src="/project-files.js"') < html.indexOf('src="/workspace-backup.js"'));
});
