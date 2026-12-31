/* පොත්ගුලේ සෙවුම් සුචි සෑදීම. අලුත් පොතක් එක් කළ හෝ පොතක පෙළ වෙනස් කළ පසු එක් වරක් දුවවන්න:
     node books-data/build-index.mjs            (සියලු පොත්)
     node books-data/build-index.mjs <id> …     (ඒ පොත් පමණක්)
   කරන දේ: 1) books-data/<id>.json එක පේළියකට පිටුවක් ලෙස නැවත ලියයි (පෙළ වෙනස් නොවේ)
           2) books-data/idx/<id>.bin සාදයි   3) index.json හි pages ගණන සහ api/_books.js හි ගොනු ලැයිස්තුව අලුත් කරයි
   අමතර packages අවශ්‍ය නැත. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildIndex } from "../library-core.js";

const at = (p) => new URL(p, import.meta.url), read = (p) => JSON.parse(readFileSync(at(p), "utf8"));
const only = process.argv.slice(2), rows = read("index.json").books, len = (s) => Buffer.byteLength(s);
mkdirSync(at("idx/"), { recursive: true });
let text = readFileSync(at("index.json"), "utf8");
for (const m of rows) {
  if (only.length && !only.includes(m.id)) continue;
  const b = read(m.id + ".json"), pages = [];
  b.pages.forEach((p, i) => { if (p.n !== i + 1) throw new Error(`${m.id}: පිටු අංක අනුපිළිවෙළට නැත (${p.n})`); });
  const { toc, pages: _, ...rest } = b, T = JSON.stringify(toc);
  let out = JSON.stringify(rest).slice(0, -1) + ',\n"toc":', o = len(out);
  const tocAt = [o, o + len(T)]; let head = out + T + ',\n"pages":[\n'; o = len(head);
  const lines = b.pages.map((p) => { const s = JSON.stringify(p), z = o + len(s); pages.push([o, z]); o = z + 2; return s; });
  const file = head + lines.join(",\n") + "\n]}\n", old = readFileSync(at(m.id + ".json"), "utf8");
  if (file !== old) writeFileSync(at(m.id + ".json"), file);
  writeFileSync(at(`idx/${m.id}.bin`), buildIndex(b, { size: len(file), toc: tocAt, pages }));
  if (m.pages !== b.pages.length) text = text.replace(new RegExp(`("id":\\s*"${m.id}"[^{}]*?"pages":\\s*)\\d+`), `$1${b.pages.length}`);
  console.log(m.id, b.pages.length);
}
if (text !== readFileSync(at("index.json"), "utf8")) writeFileSync(at("index.json"), text);
const names = ["index.json", ...rows.flatMap((m) => [m.id + ".json", `idx/${m.id}.bin`])];
for (const n of names) if (!existsSync(at(n))) throw new Error("ගොනුව නැත: " + n);
const api = readFileSync(at("../api/_books.js"), "utf8"), A = "const FILES = {\n", Z = "\n};";
const i = api.indexOf(A) + A.length, z = api.indexOf(Z, i);
writeFileSync(at("../api/_books.js"), api.slice(0, i) + names.map((n) => `  "${n}": new URL("../books-data/${n}", import.meta.url)`).join(",\n") + api.slice(z));
