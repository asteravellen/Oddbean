import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const required = [
  "index.html", "app.js", "extensions.js", "workspace.js", "project-files.js",
  "style.css", "api/chat.js", "api/extensions.js", "lib/extensions.js"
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
if (!vercel.builds.some(build => build.src === "api/extensions.js" && build.use === "@vercel/node")) {
  throw new Error("Vercel build configuration is missing the extensions API function.");
}
if (!vercel.routes.some(route => route.src === "/api/extensions" && route.dest === "/api/extensions.js")) {
  throw new Error("Vercel route configuration is missing /api/extensions.");
}
const checked = ["app.js", "workspace.js", "project-files.js"];
const selectors = new Set();
for (const file of checked) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of source.matchAll(/\$\(["']#([A-Za-z][A-Za-z0-9_-]*)["']\)/g)) selectors.add(match[1]);
}
const missing = [...selectors].filter(id => !ids.includes(id));
if (missing.length) throw new Error("JavaScript selectors missing from HTML: " + missing.join(", "));
console.log("Oddbean build verification passed: required files, routes, scripts, unique IDs, and static selectors.");
