import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../workspace-backup.js", import.meta.url), "utf8");
function harness({ failAt = "", empty = false } = {}) {
  const elements = new Map();
  for (const id of ["workspaceBackupStatus", "workspaceBackupExport", "workspaceBackupImportBtn", "workspaceBackupImport", "toast"]) {
    elements.set("#" + id, {
      dataset: {}, textContent: "", disabled: false, value: "",
      listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; },
      click() {}, remove() {}, append() {}, classList: { add() {} }
    });
  }
  const calls = [];
  let state = empty ? {
    chats: [], projects: [], activeProjectId: "", projectFiles: { personal: [] }
  } : {
    chats: [{ id: "old-chat", messages: [] }],
    projects: [{ id: "old-project", name: "Old" }],
    activeProjectId: "old-project",
    projectFiles: { personal: [{ id: "old-file", name: "old.txt", content: "old" }] }
  };
  const clone = value => structuredClone(value);
  const stores = {
    chat: {
      getAll: () => clone(state.chats),
      replaceAll(value) { calls.push("chat"); if (failAt === "chat" && value[0]?.id !== "old-chat") return false; state.chats = clone(value); return true; }
    },
    workspace: {
      getProjects: () => clone(state.projects),
      getActiveProject: () => state.projects.find(p => p.id === state.activeProjectId) || null,
      replaceAll(value, active) { calls.push("projects"); if (failAt === "projects" && value[0]?.id !== "old-project") return false; state.projects = clone(value); state.activeProjectId = active; return true; }
    },
    files: {
      getAll: () => clone(state.projectFiles),
      replaceAll(value) { calls.push("files"); if (failAt === "files" && value.personal?.[0]?.id !== "old-file") return false; state.projectFiles = clone(value); return true; }
    }
  };
  const window = {
    OddbeanChatStore: stores.chat,
    OddbeanWorkspace: stores.workspace,
    OddbeanProjectFiles: stores.files,
    confirm: () => true,
    setTimeout,
    dispatchEvent() {}
  };
  const document = {
    querySelector: selector => elements.get(selector) || null,
    createElement: () => ({ click() {}, remove() {} })
  };
  const context = {
    window, document, TextEncoder, JSON, Set, Object, Array, Error, Date, Blob,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Event: class Event {},
    structuredClone
  };
  vm.runInNewContext(source, context);
  const valid = {
    format: "oddbean-workspace-backup", schemaVersion: 1,
    data: {
      chats: [{ id: "new-chat", messages: [{ role: "user", content: "new" }] }],
      projects: [{ id: "new-project", name: "New" }],
      activeProjectId: "new-project",
      projectFiles: { personal: [{ id: "new-file", name: "new.txt", content: "new" }] }
    }
  };
  const input = elements.get("#workspaceBackupImport");
  return { state, calls, input, valid, status: elements.get("#workspaceBackupStatus") };
}

test("restore applies all workspace stores after valid JSON and explicit confirmation", async () => {
  const h = harness();
  await h.input.listeners.change({ target: { files: [{ size: 100, text: async () => JSON.stringify(h.valid) }], value: "backup.json" } });
  assert.equal(h.state.chats[0].id, "new-chat");
  assert.equal(h.state.projects[0].id, "new-project");
  assert.equal(h.state.projectFiles.personal[0].id, "new-file");
  assert.match(h.status.textContent, /berhasil dipulihkan/);
});

test("restore rolls earlier stores back when a later store rejects due to quota", async () => {
  const h = harness({ failAt: "files" });
  await h.input.listeners.change({ target: { files: [{ size: 100, text: async () => JSON.stringify(h.valid) }], value: "backup.json" } });
  assert.equal(h.state.chats[0].id, "old-chat");
  assert.equal(h.state.projects[0].id, "old-project");
  assert.equal(h.state.projectFiles.personal[0].id, "old-file");
  assert.match(h.status.textContent, /gagal dipulihkan|gagal/i);
});

test("restore rejects oversized files before reading or mutating stores", async () => {
  const h = harness();
  let read = false;
  await h.input.listeners.change({ target: { files: [{ size: 20 * 1024 * 1024 + 1, text: async () => { read = true; return "{}"; } }], value: "large.json" } });
  assert.equal(read, false);
  assert.equal(h.state.chats[0].id, "old-chat");
  assert.match(h.status.textContent, /20 MiB/);
});

test("restore rejects invalid JSON without changing existing workspace", async () => {
  const h = harness();
  await h.input.listeners.change({ target: { files: [{ size: 10, text: async () => "{broken" }], value: "broken.json" } });
  assert.equal(h.state.chats[0].id, "old-chat");
  assert.match(h.status.textContent, /JSON|position|property/i);
});

test("restore always releases busy state and resets the file input", async () => {
  const h = harness();
  const target = { files: [{ size: 10, text: async () => "{broken" }], value: "broken.json" };
  await h.input.listeners.change({ target });
  assert.equal(target.value, "");
  assert.equal(h.input.disabled, false);
});

test("restore brings a backup onto a clean second-device workspace", async () => {
  const h = harness({ empty: true });
  await h.input.listeners.change({ target: { files: [{ size: 100, text: async () => JSON.stringify(h.valid) }], value: "backup-from-device-a.json" } });
  assert.equal(h.state.chats[0].id, "new-chat");
  assert.equal(h.state.projects[0].id, "new-project");
  assert.equal(h.state.activeProjectId, "new-project");
  assert.equal(h.state.projectFiles.personal[0].id, "new-file");
  assert.match(h.status.textContent, /berhasil dipulihkan/);
});
