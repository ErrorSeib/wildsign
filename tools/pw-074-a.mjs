import fs from "node:fs";
import zlib from "node:zlib";

const parts = fs
  .readdirSync("tools")
  .filter((f) => /^pw-074-\d+\.b64$/.test(f))
  .sort();
const b64 = parts.map((f) => fs.readFileSync(`tools/${f}`, "utf8").trim()).join("");
const P = JSON.parse(zlib.gunzipSync(Buffer.from(b64, "base64")).toString("utf8"));

const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s);
function swap(file, oldText, newText, label) {
  const s = read(file);
  if (!s.includes(oldText)) throw new Error(`anchor missing (${label})`);
  if (s.split(oldText).length - 1 !== 1) throw new Error(`anchor not unique (${label})`);
  write(file, s.replace(oldText, newText));
  console.log("ok", label);
}

for (const f of P.families) swap("src/game/creatures.ts", f.old, f.new, `family ${f.base}`);
swap("scripts/content-audit.ts", P.audit.old, P.audit.new, "audit list");
swap("scripts/content-audit.ts", P.audit.floorOld, P.audit.floorNew, "audit floor");
for (const [i, z] of P.zones.entries()) swap("src/game/zones.ts", z.old, z.new, `zone edit ${i}`);
swap("package.json", P.package.old, P.package.new, "version");
swap("CHANGELOG.md", P.changelog.anchor, P.changelog.insert + P.changelog.anchor, "changelog");
swap(
  "docs/DEVELOPMENT_LOG.md",
  P.devlog.anchor,
  "---\n\n" + P.devlog.entry + P.devlog.anchor.slice(5),
  "devlog",
);
swap("HANDOFF.md", P.handoff.stampOld, P.handoff.stampNew, "handoff stamp");
swap("HANDOFF.md", P.handoff.old, P.handoff.new, "handoff release block");
swap("HANDOFF.md", P.handoff.nextOld, P.handoff.nextNew, "handoff next actions");
for (const [i, row] of P.backlog.entries()) swap("docs/BACKLOG.md", row.old, row.new, `backlog ${i}`);
swap("docs/README.md", P.readme.old, P.readme.new, "docs map");
for (const [path, body] of Object.entries(P.files)) {
  fs.mkdirSync(path.split("/").slice(0, -1).join("/"), { recursive: true });
  write(path, body);
  console.log("wrote", path);
}

for (const f of parts) fs.rmSync(`tools/${f}`);
if (fs.existsSync("tools/pw-074-go.txt")) fs.rmSync("tools/pw-074-go.txt");
console.log("payloads removed");
