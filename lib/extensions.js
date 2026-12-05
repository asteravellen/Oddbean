const ID_RE = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const VERSION_RE = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const ALLOWED_TYPES = new Set(["skill", "mcp", "integration"]);
const ALLOWED_PERMISSIONS = new Set(["read-chat-context", "read-project-files", "write-project-files", "network", "mcp-tools"]);
const MAX_SKILL_BYTES = 48 * 1024;

export function safeRelativePath(value) {
  if (typeof value !== "string" || !value || value.length > 180 || value.startsWith("/") || value.includes(String.fromCharCode(92)) || value.includes(String.fromCharCode(0))) return false;
  const parts = value.split("/");
  return parts.every(part => part && part !== "." && part !== ".." && /^[A-Za-z0-9._-]+$/.test(part));
}

export function validateManifest(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Manifest harus berupa object JSON.");
  if (input.schemaVersion !== 1) throw new Error("schemaVersion harus bernilai 1.");
  const id = String(input.id || "");
  const name = String(input.name || "").trim();
  const version = String(input.version || "");
  const description = String(input.description || "").trim();
  const type = String(input.type || "");
  if (!ID_RE.test(id)) throw new Error("Manifest id harus lowercase, angka, dan tanda hubung.");
  if (!name || name.length > 80) throw new Error("Nama extension wajib diisi (maks. 80 karakter).");
  if (!VERSION_RE.test(version)) throw new Error("Versi harus mengikuti format semver, contoh 1.0.0.");
  if (!description || description.length > 500) throw new Error("Deskripsi wajib diisi (maks. 500 karakter).");
  if (!ALLOWED_TYPES.has(type)) throw new Error("Tipe extension tidak didukung.");
  if (input.permissions !== undefined && !Array.isArray(input.permissions)) throw new Error("Permissions harus berupa array.");
  if (input.skills !== undefined && !Array.isArray(input.skills)) throw new Error("Skills harus berupa array.");
  if (input.commands !== undefined && !Array.isArray(input.commands)) throw new Error("Commands harus berupa array.");
  const permissions = Array.isArray(input.permissions) ? [...new Set(input.permissions)] : [];
  if (permissions.length > 8 || permissions.some(permission => !ALLOWED_PERMISSIONS.has(permission))) throw new Error("Manifest meminta permission yang tidak dikenal.");
  const skills = Array.isArray(input.skills) ? input.skills : [];
  if (skills.length > 10 || skills.some(path => !safeRelativePath(path) || path.split("/").length < 2 || path.split("/").at(-1) !== "SKILL.md")) throw new Error("Daftar skill tidak valid (maks. 10 file SKILL.md).");
  if (new Set(skills).size !== skills.length) throw new Error("Manifest berisi path skill duplikat.");
  const commands = Array.isArray(input.commands) ? input.commands : [];
  if (commands.length > 12) throw new Error("Maksimal 12 custom commands per extension.");
  const cleanCommands = commands.map(command => {
    const commandId = String(command?.id || "");
    const commandDescription = String(command?.description || "").trim();
    const prompt = String(command?.prompt || "");
    if (!ID_RE.test(commandId) || !commandDescription || commandDescription.length > 160 || !prompt.trim() || prompt.length > 4000) throw new Error("Custom command tidak valid.");
    return { id: commandId, description: commandDescription, prompt };
  });
  if (new Set(cleanCommands.map(command => command.id)).size !== cleanCommands.length) throw new Error("Custom command duplikat.");
  const mcp = input.mcp && typeof input.mcp === "object" ? input.mcp : null;
  if (type === "mcp" && (!mcp || typeof mcp.url !== "string" || mcp.url.length > 2048)) throw new Error("MCP extension membutuhkan URL server.");
  if (type === "skill" && (!Array.isArray(input.skills) || skills.length === 0)) throw new Error("Skill extension harus mendeklarasikan minimal satu file SKILL.md.");
  return {
    schemaVersion: 1, id, name, version, description, type,
    developer: String(input.developer || "Unknown developer").slice(0, 80),
    category: String(input.category || "Other").slice(0, 32),
    permissions, skills, commands: cleanCommands,
    mcp: mcp ? { url: mcp.url } : null
  };
}

export function parseAgentSkill(markdown, expectedDirectory = "") {
  if (typeof markdown !== "string" || !markdown.trim() || Buffer.byteLength(markdown, "utf8") > MAX_SKILL_BYTES) throw new Error("SKILL.md kosong atau melebihi 48 KB.");
  const match = markdown.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) throw new Error("SKILL.md harus diawali YAML frontmatter.");
  const frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^([a-z][a-z0-9_-]*):[ \t]*(.*?)[ \t]*$/);
    if (!item) continue;
    frontmatter[item[1]] = item[2].replace(/^["']|["']$/g, "");
  }
  const name = frontmatter.name || "";
  const description = frontmatter.description || "";
  if (!ID_RE.test(name) || name.length > 64 || name.includes("--")) throw new Error("Nama skill harus lowercase kebab-case (maks. 64 karakter).");
  if (expectedDirectory && expectedDirectory !== name) throw new Error("Nama skill harus sama dengan nama folder skill.");
  if (!description || description.length > 1024) throw new Error("Skill description wajib diisi (maks. 1024 karakter).");
  const body = markdown.slice(match[0].length).trim();
  if (!body || body.length > 42000) throw new Error("Isi skill kosong atau terlalu panjang.");
  return { name, description, instructions: body };
}

export function parseGitHubRepositoryUrl(input, selectedRef = "") {
  let url;
  try { url = new URL(String(input || "")); } catch { throw new Error("Masukkan URL repository GitHub yang valid."); }
  if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "github.com" || url.username || url.password || url.port || url.search || url.hash) throw new Error("Import hanya menerima URL HTTPS github.com tanpa query atau credential.");
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2 || parts.length > 4) throw new Error("Gunakan URL repository atau URL branch GitHub.");
  const owner = parts[0], repo = parts[1].replace(/\.git$/i, "");
  if (!/^[A-Za-z0-9-]{1,39}$/.test(owner) || !/^[A-Za-z0-9._-]{1,100}$/.test(repo)) throw new Error("Nama owner atau repository tidak valid.");
  let ref = String(selectedRef || "main").trim();
  if (parts[2] === "tree" && parts[3]) {
    if (selectedRef && selectedRef.trim() !== parts[3]) throw new Error("Branch pada URL berbeda dari field ref.");
    ref = parts[3];
  } else if (parts.length > 2) throw new Error("URL GitHub tidak dikenali.");
  if (!ref || ref.length > 120 || ref.startsWith("-") || ref.includes("..") || /[ \t\r\n?#]/.test(ref)) throw new Error("Branch atau tag tidak valid.");
  return { owner, repo, ref };
}

export { ID_RE, MAX_SKILL_BYTES };
