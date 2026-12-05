import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const required = [
  "index.html", "app.js", "auth.js", "extensions.js", "workspace.js", "project-files.js", "cloud-sync.js",
  "style.css", "api/chat.js", "api/extensions.js", "api/extensions-data.js",
  "api/auth-config.js", "api/mcp-oauth-start.js", "api/mcp-oauth-callback.js", "lib/extensions.js", "lib/supabase.js",
  "supabase/migrations/202612050001_extensions_backend.sql", "supabase/migrations/20261205082302_workspace_cloud_sync.sql", "supabase/migrations/20261205082730_workspace_sync_revision_guard.sql", "supabase/migrations/20261205082910_workspace_sync_payload_validation.sql"
];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) throw new Error("Missing required file: " + file);
}
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error("Duplicate HTML IDs: " + [...new Set(duplicates)].join(", "));
for (const match of html.matchAll(/<script\s+src="([^"]+)"/g)) {
  const source = match[1].startsWith("/") ? match[1].slice(1) : match[1];
  if (!fs.existsSync(path.join(root, source))) throw new Error("Missing script referenced by index.html: " + source);
}
const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
for (const route of ["/api/extensions", "/api/extensions-data", "/api/auth-config", "/api/mcp-oauth-start", "/api/mcp-oauth-callback", "/api/chat"]) {
  const name = "api/" + route.slice("/api/".length) + ".js";
  if (!vercel.builds.some(build => build.src === name && build.use === "@vercel/node")) throw new Error("Missing Vercel function build for " + route);
  if (!vercel.routes.some(item => item.src === route && item.dest === "/" + name)) throw new Error("Missing Vercel route for " + route);
}
for (const match of html.matchAll(/<script\s+src="([^"]+)"/g)) {
  const source = match[1].startsWith("/") ? match[1].slice(1) : match[1];
  if (!fs.existsSync(path.join(root, source))) throw new Error("Missing script referenced by index.html: " + source);
}
const checked = ["app.js", "extensions.js", "workspace.js", "project-files.js", "cloud-sync.js"];
const selectors = new Set();
const dynamicIds = new Set();
for (const file of checked) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of source.matchAll(/\$\(["']#([A-Za-z][A-Za-z0-9_-]*)["']\)/g)) selectors.add(match[1]);
  for (const match of source.matchAll(/\.id\s*=\s*["']([A-Za-z][A-Za-z0-9_-]*)["']/g)) dynamicIds.add(match[1]);
}
const missing = [...selectors].filter(id => !ids.includes(id) && !dynamicIds.has(id));
if (missing.length) throw new Error("JavaScript selectors missing from HTML: " + missing.join(", "));
console.log("Oddbean build verification passed: required files, Supabase migration, API routes, scripts, unique IDs, and static selectors.");
