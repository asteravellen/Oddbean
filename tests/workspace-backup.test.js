import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../workspace-backup.js", import.meta.url), "utf8");
function validator() {
  const window = {};
  const context = {
    window,
    document: { querySelector: () => null },
    TextEncoder, JSON, Set, Object, Array, Error, Date
  };
  vm.runInNewContext(source, context);
  return window.OddbeanWorkspaceBackup.validate;
}
function backup() {
  return {
    format: "oddbean-workspace-backup",
    schemaVersion: 1,
    exportedAt: "2026-12-05T00:00:00.000Z",
    data: {
      chats: [{ id: "chat-1", title: "Chat", messages: [{ role: "user", content: "hello" }] }],
      projects: [{ id: "project-1", name: "Project", description: "", instructions: "" }],
      activeProjectId: "project-1",
      projectFiles: { personal: [], "project-1": [{ id: "file-1", name: "notes.txt", content: "hello" }] }
    }
  };
}

test("workspace backup validator accepts a complete valid backup", () => {
  assert.equal(validator()(backup()), true);
});

test("workspace backup validator rejects unsupported or incomplete formats", () => {
  const validate = validator();
  for (const payload of [null, {}, { ...backup(), format: "other" },
    { ...backup(), schemaVersion: 3 },
    { ...backup(), data: { ...backup().data, chats: undefined } }]) {
    assert.throws(() => validate(payload));
  }
});

test("workspace backup validator rejects duplicate chat and project identifiers", () => {
  const validate = validator();
  const duplicateChat = backup();
  duplicateChat.data.chats.push({ ...duplicateChat.data.chats[0] });
  assert.throws(() => validate(duplicateChat), /ID duplikat/);
  const duplicateProject = backup();
  duplicateProject.data.projects.push({ ...duplicateProject.data.projects[0] });
  assert.throws(() => validate(duplicateProject), /ID duplikat/);
});

test("workspace backup validator rejects invalid active project references", () => {
  const validate = validator();
  for (const activeProjectId of [null, 42, "missing-project"]) {
    const payload = backup();
    payload.data.activeProjectId = activeProjectId;
    assert.throws(() => validate(payload), /Project aktif/);
  }
});

test("workspace backup validator rejects records that restore would silently truncate", () => {
  const validate = validator();
  const longProjectName = backup();
  longProjectName.data.projects[0].name = "x".repeat(61);
  assert.throws(() => validate(longProjectName), /project yang tidak valid/);
  const longInstructions = backup();
  longInstructions.data.projects[0].instructions = "x".repeat(5001);
  assert.throws(() => validate(longInstructions), /project yang tidak valid/);
  const longChatTitle = backup();
  longChatTitle.data.chats[0].title = "x".repeat(161);
  assert.throws(() => validate(longChatTitle), /percakapan yang tidak valid/);
});

test("workspace backup validator rejects malformed messages and project files", () => {
  const validate = validator();
  const badMessage = backup();
  badMessage.data.chats[0].messages[0].role = "tool";
  assert.throws(() => validate(badMessage), /Isi pesan/);
  const badFile = backup();
  badFile.data.projectFiles.personal = [{ id: "file-1", name: "", content: "x" }];
  assert.throws(() => validate(badFile), /file project yang tidak valid/);
});

test("workspace backup validator enforces the serialized 20 MiB ceiling", () => {
  const payload = backup();
  payload.data.chats[0].messages[0].content = "x".repeat(20 * 1024 * 1024);
  assert.throws(() => validator()(payload), /20 MiB/);
});

test("workspace backup remains compatible with schema v1 files that predate app-version metadata", () => {
  const payload = backup();
  assert.equal(validator()(payload), true);
  payload.appVersion = "1.0.0";
  assert.equal(validator()(payload), true);
});

test("workspace backup rejects malformed app-version and export-date metadata", () => {
  const validate = validator();
  const badVersion = backup();
  badVersion.appVersion = "not-a-version";
  assert.throws(() => validate(badVersion), /Metadata versi/);
  const badDate = backup();
  badDate.exportedAt = "not-a-date";
  assert.throws(() => validate(badDate), /Tanggal pembuatan/);
});

test("workspace backup rejects file names that would be rewritten during import", () => {
  const payload = backup();
  payload.data.projectFiles["project-1"][0].name = "../notes.txt";
  assert.throws(() => validator()(payload), /file project yang tidak valid/);
});

test("workspace backup migrates schema v1 into the current v2 format", () => {
  const api = (() => {
    const window = {};
    vm.runInNewContext(source, { window, document:{ querySelector:() => null }, TextEncoder, JSON, Set, Object, Array, Error, Date });
    return window.OddbeanWorkspaceBackup;
  })();
  const oldBackup = backup();
  const migrated = api.migrate(oldBackup);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.migratedFromSchemaVersion, 1);
  assert.equal(migrated.appVersion, "1.0.0");
  assert.equal(api.validate(migrated), true);
  assert.equal(oldBackup.schemaVersion, 1, "migration must not mutate the imported file object");
});

test("workspace backup rejects future schema versions without modifying them", () => {
  const window = {};
  vm.runInNewContext(source, { window, document:{ querySelector:() => null }, TextEncoder, JSON, Set, Object, Array, Error, Date });
  const future = backup();
  future.schemaVersion = 99;
  assert.throws(() => window.OddbeanWorkspaceBackup.migrate(future), /lebih baru|tidak didukung/);
});

test("new workspace exports advertise schema v2 and application version", () => {
  assert.match(source, /const VERSION = 2/);
  assert.match(source, /schemaVersion:VERSION,[\s\S]*appVersion:"1\.0\.0"/);
});

test("workspace export warns that backups are unencrypted and may contain secrets", () => {
  assert.match(source, /File backup berisi seluruh chat, Projects, dan isi Project Files/);
  assert.match(source, /tidak dienkripsi/);
  assert.match(source, /password, API key, token/);
});
