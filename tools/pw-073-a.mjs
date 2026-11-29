import fs from "node:fs";
import zlib from "node:zlib";

function payload(name) {
  const b64 = fs.readFileSync(`tools/pw-073-${name}.b64`, "utf8").trim();
  return JSON.parse(zlib.gunzipSync(Buffer.from(b64, "base64")).toString("utf8"));
}
function read(p) { return fs.readFileSync(p, "utf8"); }
function write(p, s) { fs.writeFileSync(p, s); }
function swap(file, pair, label) {
  const s = read(file);
  if (!s.includes(pair[0])) throw new Error("anchor missing: " + label);
  if (s.includes(pair[1])) throw new Error("already applied: " + label);
  write(file, s.replace(pair[0], pair[1]));
  console.log("ok", label);
}

const h = payload("h");
swap("HANDOFF.md", h.stamp, "handoff stamp");
swap("HANDOFF.md", h.section, "handoff section");
swap("HANDOFF.md", h.open, "handoff open items");
swap("HANDOFF.md", h.next, "handoff next actions");
swap("HANDOFF.md", h.debt, "handoff doc debt");

const d = payload("d");
const dl = read("docs/DEVELOPMENT_LOG.md");
if (!dl.includes(d.anchor)) throw new Error("devlog anchor missing");
if (dl.includes("2026-11-29 (5) — staged forms")) throw new Error("devlog already applied");
write("docs/DEVELOPMENT_LOG.md", dl.replace(d.anchor, "---\n\n" + d.entry + "## 2026-11-29 (4)"));
console.log("ok devlog");

const b = payload("b");
b.rows.forEach((pair, i) => swap("docs/BACKLOG.md", pair, "backlog " + i));

const e = payload("e");
write("docs/releases/0.73.0-evidence.md", e.doc);
console.log("ok evidence");

for (const name of ["h", "d", "b", "e"]) fs.rmSync(`tools/pw-073-${name}.b64`);
if (fs.existsSync("tools/pw-073b.mjs")) fs.rmSync("tools/pw-073b.mjs");
console.log("payloads removed");
