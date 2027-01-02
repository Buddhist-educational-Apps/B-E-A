/* ============================================================
   library-core.js — පොත්ගුලේ හරය (සෙවීම, කියවීම, මූලාශ්‍ර සබැඳි)
   ------------------------------------------------------------
   library.html (browser), api/library.js සහ api/mcp.js යන තුනම
   භාවිත කරන්නේ මෙයමයි. දත්ත: books-data/ (index.json, පොතකට
   <id>.json, සහ එහි සෙවුම් සුචිය idx/<id>.bin). සෙවීමට පොත්
   කියවන්නේ නැත: සුචියෙන් පිටු සොයා, පෙන්වන පිටු පමණක් ගනී.
   පසුව දත්ත වෙනත් ගබඩාවකට ගෙන යන්නේ නම් වෙනස් කළ යුත්තේ
   setLoader ට දෙන කොටස පමණි.
   ============================================================ */
export const SITE = "https://buddhistapps.vercel.app";

let load = null, bytes = null, index = null;
const books = new Map(), idx = new Map();

/** load(name) → JSON object, උදා: load("matika.json") · bytes(name, from?, to?) → { data: Uint8Array, size: ගොනුවේ ප්‍රමාණය (දන්නේ නම්) } */
export function setLoader(fn, bytesFn) { load = fn; bytes = bytesFn || null; index = null; books.clear(); idx.clear(); }

export function getIndex() {
  if (!index) index = load("index.json").catch((e) => { index = null; throw e; });
  return index;
}
export async function getMeta(id) {
  return (await getIndex()).books.find((b) => b.id === id) || null;
}
/** g = විෂය කාණ්ඩයක් (category) හෝ ෆෝල්ඩරයක id එකක් (folders); ෆෝල්ඩරයකට එහි ඇතුළත ෆෝල්ඩරත් අයත් වේ */
export function inGroup(ix, b, g) {
  if (b.category === g) return true;
  for (let f = b.folder, n = 0; f && n < 9; n++) { if (f === g) return true; f = ((ix.folders || []).find((x) => x.id === f) || {}).parent; }
  return false;
}
export function getBook(id) {
  if (!books.has(id)) {
    books.set(id, load(id + ".json").catch((e) => { books.delete(id); throw e; }));
  }
  return books.get(id);
}

/* ---------- සබැඳි සහ මූලාශ්‍ර ---------- */
/* පොත් දෙවර්ගයකි: PDF ඇති පොත් (පිටු) සහ Word පෙළින් ආ පොත් (unit: "section" — සූත්‍රය, ගාථාව, අකාරාදි කාණ්ඩය) */
/** වෙනත් අඩවියකින් ගත් පෙළ (index.json හි source): මුල් පොතට සබැඳිය සමඟ දැක්විය යුතුය */
export const SRC = "Path Nirvana, pitaka.lk (CC BY-ND 4.0)";
export const pdfUrl = (b, n, base = SITE) => (b.pdf ? `${base}/${b.pdf}#page=${n}` : "");
export const readUrl = (b, n, base = SITE) => `${base}/library?b=${b.id}&p=${n}`;
export const pageLabel = (pg) => (pg.l ? pg.l + (pg.p ? `, පිටුව ${pg.p}` : "") : pg.p ? `පිටුව ${pg.p} (PDF ${pg.n})` : `PDF පිටුව ${pg.n}`);
export function cite(b, pg) {
  return [b.title, b.author, b.year, pageLabel(pg)].filter(Boolean).join(", ");
}

/** තද අකුරු, ශබ්දකෝෂ සලකුණු සහ පිටු සලකුණු නැති පෙළ (සෙවීමට හා උපුටනවලට) */
export const bare = (t) => String(t).replace(/\*\*|[\x02\x03\t]/g, "").replace(/\[පි\. [^\]]{1,7}\] ?/g, "");

/* ---------- සෙවුම් හැඩය ----------
   සිංහල සහ පාළි ලිවීමේ වෙනස්කම් නොසලකා හැරේ:
   ZWJ; ේ/ෙ, ෝ/ො; වර්ගාන්ත නාසික්‍ය හා ං (සඞ්ඛාර = සංඛාර); ණ/න, ළ/ල, ෂ/ශ */
const HAL = "\u0dca";
const FOLD = { "ේ": "ෙ", "ෝ": "ො", "ඒ": "එ", "ඕ": "ඔ", "ණ": "න", "ළ": "ල", "ෂ": "ශ" };
export function norm(s) {
  return String(s).normalize("NFC")
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
    .replace(/ඞ්(?=[කඛගඝ])|ඤ්(?=[චඡජඣ])|ණ්(?=[ටඨඩඪ])|න්(?=[තථදධ])|ම්(?=[පඵබභ])/g, "ං")
    .replace(/ර්([ක-ෆ])්\1/g, "ර්$1")                // ආර්ය්‍ය = ආර්ය, ධර්ම්ම = ධර්ම
    .replace(/[ේෝඒඕණළෂ]/g, (c) => FOLD[c])
    .toLowerCase()
    .replace(/[^\u0d80-\u0dff0-9a-zāīūṅñṭḍṇḷṃ]+/g, " ")
    .trim();
}

/* රෝම අකුරින් ලියූ පාළි → සිංහල (paccaya, hetupaccayo) */
const RC = { kh: "ඛ", gh: "ඝ", ch: "ඡ", jh: "ඣ", "ṭh": "ඨ", "ḍh": "ඪ", th: "ථ", dh: "ධ", ph: "ඵ", bh: "භ", k: "ක", g: "ග", "ṅ": "ඞ", c: "ච", j: "ජ", "ñ": "ඤ", "ṭ": "ට", "ḍ": "ඩ", "ṇ": "ණ", t: "ත", d: "ද", n: "න", p: "ප", b: "බ", m: "ම", y: "ය", r: "ර", l: "ල", v: "ව", w: "ව", s: "ස", h: "හ", "ḷ": "ළ" };
const RV = { a: ["අ", ""], "ā": ["ආ", "ා"], i: ["ඉ", "ි"], "ī": ["ඊ", "ී"], u: ["උ", "ු"], "ū": ["ඌ", "ූ"], e: ["එ", "ෙ"], o: ["ඔ", "ො"] };
export function toSinhala(s) {
  return String(s).normalize("NFC").replace(/[a-zāīūṅñṭḍṇḷṃṁ]+/gi, (w0) => {
    const w = w0.toLowerCase(); let o = "", i = 0, cons = false;
    while (i < w.length) {
      const two = w.slice(i, i + 2), c = RC[two] ? two : RC[w[i]] ? w[i] : "";
      if (c) { o += (cons ? HAL : "") + RC[c]; cons = true; i += c.length; continue; }
      if (RV[w[i]]) { o += RV[w[i]][cons ? 1 : 0]; cons = false; i++; continue; }
      if (w[i] === "ṃ" || w[i] === "ṁ") { o += "ං"; cons = false; i++; continue; }
      return w0;                                     // පාළි නොවන ඉංග්‍රීසි වචන එලෙසම
    }
    return o + (cons ? HAL : "");
  });
}

/* දීර්ඝ ලකුණු නැතිව රෝමන් අකුරින් සෙවීමට (cittavithi, patthana): a/ā, ṭ/t, ṇ/ñ/n යන වෙනස්කම් ද නොසලකයි */
const LF = { "ී": "ි", "ූ": "ු", "ා": "", "ආ": "අ", "ඊ": "ඉ", "ඌ": "උ", "ට": "ත", "ඨ": "ථ", "ඩ": "ද", "ඪ": "ධ", "ඤ": "න", "ඞ": "න", "ං": "න්" };
const loose = (t) => t.replace(/[ීූාආඊඌටඨඩඪඤඞං]/g, (c) => LF[c]);

/* ප්‍රශ්නවල එන, සෙවීමට ප්‍රයෝජනයක් නැති වචන */
const STOP = new Set(("ද ය යි සහ හා හෝ යනු යන යැයි කියා කියලා කියන ගැන පිළිබඳ පිළිබඳව සඳහා නම් වේ වෙයි වූ වන මෙම මේ එම ඒ කුමක් කුමක්ද කුමක්දැයි මොකක් මොකක්ද මොනවා මොනවාද මොනවද කවරේ කවරේද කවර කොහොමද කෙසේ කෙසේද කීයක් කීයද කීයක්ද කීය කිහිපයක් කොපමණ කොපමණද කවුද කවදා කවදාද ඇයි ඇති නැති තිබේ තිබේද තියෙන තියෙනවා තියෙනවාද පහදන්න පහදා දෙන්න විස්තර කරන්න කරන අනුව වල මගින් තුළ එක ලෙස අර්ථය තේරුම " +
  "what is are the a an of in and or how many does do which who when why about explain meaning define").split(/\s+/).map(norm));

/* ---------- සෙවුම් සුචිය ----------
   books-data/idx/<id>.bin සාදන්නේ books-data/build-index.mjs. ගොනුව: [meta, words, lens, posts] දිග (uint32 LE × 4), ඉන්පසු ඒ කොටස්.
   meta  — JSON: size (පොතේ ගොනුවේ බයිට්), toc [සිට, දක්වා], ch (පරිච්ඡේද නම්), pages [[p, l, ch අංකය, x, සිට, දක්වා, අකුරු ගණන]]
   words — පොතේ ඇති වෙනස් වචන (norm හැඩය), අකාරාදියට, "\n" අතර; අකුරකට එක් බයිටයක්
   posts — වචනයක් ඇති පිටු: varint (පිටු වෙනස × 2 + වාර 1කට වැඩි නම් 1), වාර ගණන · lens — ඒ එක් එක් කොටසේ දිග */
const RO = "āīūṅñṭḍṇḷṃ";
const ENC = (s) => s.replace(/[\u0d80-\u0dffāīūṅñṭḍṇḷṃ]/g, (c) => { const r = RO.indexOf(c); return String.fromCharCode(r < 0 ? c.charCodeAt(0) - 0x0d00 : r + 14); });
const LFE = Object.fromEntries(Object.entries(LF).map(([a, b]) => [ENC(a), ENC(b)])), LRE = new RegExp("[" + Object.keys(LFE).join("") + "]", "g");
const latin1 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 16384) s += String.fromCharCode.apply(null, u.subarray(i, i + 16384)); return s; };

/** පොතක සුචිය (Uint8Array). offsets: පිටුවක් පොතේ ගොනුවේ ඇති තැන; නැත්නම් පිටු මතකයෙන් ගනී */
export function buildIndex(b, offsets) {
  const words = new Map(), ch = [], chN = new Map(), utf8 = new TextEncoder();
  const pages = b.pages.map((pg, i) => {
    const t = norm(bare(pg.t));
    for (const w of t ? ENC(t).split(" ") : []) { let a = words.get(w); if (!a) words.set(w, a = []); if (a[a.length - 2] === i) a[a.length - 1]++; else a.push(i, 1); }
    if (!chN.has(pg.c)) { chN.set(pg.c, ch.length); ch.push(pg.c); }
    return [pg.p, pg.l || "", chN.get(pg.c), pg.x ? 1 : 0, ...(offsets ? offsets.pages[i] : [0, 0]), t.length + 2];
  });
  const keys = [...words.keys()].sort(), posts = [], lens = [];
  const vi = (a, n) => { while (n > 127) { a.push((n & 127) | 128); n = Math.floor(n / 128); } a.push(n); };
  for (const k of keys) {
    const a = words.get(k), at = posts.length; let last = 0;
    for (let i = 0; i < a.length; i += 2) { vi(posts, (a[i] - last) * 2 + (a[i + 1] > 1)); if (a[i + 1] > 1) vi(posts, a[i + 1]); last = a[i]; }
    vi(lens, posts.length - at);
  }
  const W = "\n" + keys.join("\n") + "\n", w = new Uint8Array(W.length);
  for (let i = 0; i < W.length; i++) w[i] = W.charCodeAt(i);
  const parts = [utf8.encode(JSON.stringify({ size: offsets ? offsets.size : 0, toc: offsets ? offsets.toc : [0, 0], ch, pages })), w, Uint8Array.from(lens), Uint8Array.from(posts)];
  const out = new Uint8Array(16 + parts.reduce((n, p) => n + p.length, 0)), dv = new DataView(out.buffer);
  let o = 16; parts.forEach((p, i) => { dv.setUint32(i * 4, p.length, true); out.set(p, o); o += p.length; });
  return out;
}
class Index {
  constructor(id, u) {
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength), n = [0, 4, 8, 12].map((o) => dv.getUint32(o, true));
    const at = (i) => 16 + n.slice(0, i).reduce((a, x) => a + x, 0), part = (i) => u.subarray(at(i), at(i) + n[i]);
    this.id = id; this.m = JSON.parse(new TextDecoder().decode(part(0))); this.W = latin1(part(1)); this.lens = part(2); this.posts = part(3);
  }
  /* වචන මායිම්: මුල් අකුරේ තැන සහ එහි පිටු ලැයිස්තුව ඇරඹෙන තැන */
  at() {
    if (this.S) return;
    const W = this.W, S = []; for (let i = 0, e = W.length - 1; i >= 0 && i < e; i = W.indexOf("\n", i + 1)) S.push(i + 1);
    const P = new Uint32Array(S.length + 1), L = this.lens; let o = 0;
    for (let k = 0, i = 0; k < S.length; k++) { let n = 0, m = 1, c; do { c = L[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); P[k] = o; o += n; }
    P[S.length] = o; this.S = Uint32Array.from(S); this.P = P;
  }
  /** key ඇතුළත් සියලු වචන: f(පිටුව, මුළු වාර, වචන මුලදී වාර) */
  find(key, isLoose, f) {
    this.at();
    let W = this.W, S = this.S;
    if (isLoose) {
      if (!this.L) { this.L = W.replace(LRE, (c) => LFE[c]); const s = new Uint32Array(S.length); for (let i = 0, k = 0; k < s.length; k++, i = this.L.indexOf("\n", i + 1)) s[k] = i + 1; this.LS = s; }
      W = this.L; S = this.LS;
    }
    const q = ENC(key), T = this.posts;
    for (let i = W.indexOf(q); i >= 0;) {
      let a = 0, z = S.length - 1; while (a < z) { const h = (a + z + 1) >> 1; if (S[h] <= i) a = h; else z = h - 1; }
      const end = a + 1 < S.length ? S[a + 1] - 1 : W.length - 1, st = i === S[a] ? 1 : 0;
      let c = 0; while (i >= 0 && i < end) { c++; i = W.indexOf(q, i + q.length); }
      for (let o = this.P[a], e = this.P[a + 1], pg = 0; o < e;) {
        let n = 0, m = 1, x; do { x = T[o++]; n += (x & 127) * m; m *= 128; } while (x > 127);
        pg += n >> 1; let tf = 1;
        if (n & 1) { tf = 0; m = 1; do { x = T[o++]; tf += (x & 127) * m; m *= 128; } while (x > 127); }
        f(pg, c * tf, st * tf);
      }
    }
  }
}
const parseIdx = async (id) => {
  if (bytes) try { return new Index(id, (await bytes(`idx/${id}.bin`)).data); } catch (e) { /* සුචිය නැත: පොතෙන්ම සාදයි */ }
  return new Index(id, buildIndex(await getBook(id)));
};
function getIdx(id) {
  if (!idx.has(id)) idx.set(id, parseIdx(id).catch((e) => { idx.delete(id); throw e; }));
  return idx.get(id);
}
/** පොතේ ගොනුවෙන් කොටසක් පමණක්; ගොනුව සුචියට වඩා අලුත් නම් null */
async function slice(ix, a, z) {
  if (!bytes || !z || books.has(ix.id)) return null;
  try { const r = await bytes(ix.id + ".json", a, z); return r.size && r.size !== ix.m.size ? null : JSON.parse(new TextDecoder().decode(r.data)); } catch (e) { return null; }
}
/** පිටු කිහිපයක් (n = 1 සිට) */
async function getPages(id, ns) {
  const ix = await getIdx(id);
  return Promise.all(ns.map(async (n) => {
    const m = ix.m.pages[n - 1], pg = m && await slice(ix, m[4], m[5]);
    return pg && pg.n === n ? pg : (await getBook(id)).pages[n - 1];
  }));
}
function count(t, q) {                               // [මුළු ගණන, වචන මුලදී ඇති ගණන]
  let n = 0, w = 0, i = t.indexOf(q);
  while (i >= 0) { n++; if (t[i - 1] === " ") w++; i = t.indexOf(q, i + q.length); }
  return [n, w];
}
/** වචනයක් සෙවූ වචනයකට ගැළපේද (පෙළ ඉස්මතු කිරීමට) */
export const wordHit = (w, keys, isLoose) => { const n = isLoose ? loose(norm(w)) : norm(w); return !!n && keys.some((k) => n.includes(k)); };
const isSign = (c) => /[\u0d82\u0d83\u0dca-\u0ddf]/.test(c);
const trim1 = (s) => { let n = s.length - 1; while (n > 0 && isSign(s[n])) n--; return s.slice(0, isSign(s[s.length - 1]) ? s.length - 1 : n); };

const NEAR = 250;                                   // යාබද වචන බැලීමට පෙළ කියවන උපරිම පිටු ගණන

/**
 * සෙවීම. සියලු වචන ඇති පිටු මුලින්; එවැනි පිටුවක් නැත්නම් partial: true සමඟ
 * වචන කිහිපයක් ගැළපෙන පිටු. ප්‍රතිඵලයේ matched/missing මගින් එය පැහැදිලි වේ.
 */
export async function search(query, { book, group, limit = 10, offset = 0 } = {}) {
  const raw = String(query || "").slice(0, 300), qLatin = norm(raw);
  const latin = /[a-z]/i.test(raw) && !/[\u0d80-\u0dff]/.test(raw), ascii = latin && !/[^\x00-\x7f]/.test(raw);
  const q = latin ? norm(toSinhala(raw)) : qLatin;
  let words = [...new Set(q.split(" "))].filter(Boolean);
  const rawOf = new Map(latin ? q.split(" ").map((w, i) => [w, qLatin.split(" ")[i] || w]) : []);
  const keep = words.filter((w) => !STOP.has(rawOf.get(w) || w));
  if (keep.length) words = keep;
  const empty = { query: raw, total: 0, full: 0, partial: false, terms: [], keys: [], missing: words, hits: [] };
  if (!words.length || (words.length === 1 && words[0].length < 2)) return empty;

  const ix = await getIndex(), ids = ix.books.filter((b) => (book ? b.id === book : !b.alt) && (!group || inGroup(ix, b, group))).map((b) => b.id);
  const metas = new Map(ix.books.map((b) => [b.id, b])), sets = await Promise.all(ids.map(getIdx));
  const pages = sets.flatMap((s) => s.m.pages.map((g, i) => ({ m: metas.get(s.id), n: i + 1, p: g[0], l: g[1], c: s.m.ch[g[2]], x: g[3], len: g[6] })));
  const base = []; sets.reduce((n, s, i) => ((base[i] = n), n + s.m.pages.length), 0);
  const avg = pages.reduce((a, p) => a + p.len, 0) / (pages.length || 1);
  const probe = (key, isLoose) => { const f = new Map(); sets.forEach((s, i) => s.find(key, isLoose, (pg, n, w) => { const k = base[i] + pg, a = f.get(k); if (a) { a[0] += n; a[1] += w; } else f.set(k, [n, w]); })); return f; };

  // වචනයක් කොහේවත් නැත්නම් එහි අග විභක්ති කොටස කෙටි කර බැලීම (චිත්තවීථියෙහි → චිත්තවීථි)
  const terms = [], missing = [];
  words.forEach((w) => {
    const alts = [[w, "t"]];
    if (ascii) alts.unshift([loose(w), "l"]);
    if (latin) alts.push([rawOf.get(w), "t"]);       // පොත්වල ඇති ඉංග්‍රීසි පෙළ
    let hit = null;
    for (const [a, src] of alts) {
      let s = a; const min = Math.max(3, Math.ceil(a.length * 0.6));
      for (;;) {
        const f = probe(s, src === "l"), df = f.size;
        if (df) { if (!hit || !hit.cut || s === a) hit = { word: w, key: s, src, f, df, cut: s !== a }; break; }
        const n = /[\u0d80-\u0dff]/.test(s) ? trim1(s) : s.slice(0, -1);
        if (n.length < min) break; s = n;
      }
      if (hit && !hit.cut) break;
    }
    if (hit) terms.push(hit); else missing.push(rawOf.get(w) || w);
  });
  if (!terms.length) return empty;

  const N = pages.length;
  terms.forEach((t) => { t.idf = Math.log(1 + (N - t.df + 0.5) / (t.df + 0.5)); });
  // වචන එකට යෙදී ඇති තැන්: "නිරෝධ සමාපත්තිය" ලෙස සෙවූ විට "නිරෝධසමාපත්තිවීථි" ද
  const last = words[words.length - 1], src = terms[0].src;
  const run = words.length > 1 ? words.slice(0, -1).join("") + (last.length > 3 ? trim1(last) : last) : "";
  const phrase = src === "l" ? loose(run) : run, close = (t) => t.replace(/ /g, "");
  const cand = new Set(terms.flatMap((t) => [...t.f.keys()])), scored = [];
  for (const i of [...cand].sort((a, b) => a - b)) {
    const p = pages[i]; let s = 0, k = 0, c = "";
    for (const t of terms) {
      const f = t.f.get(i); if (!f) continue; k++;
      const [n, w] = f, tf = w + (n - w) * 0.5;
      s += t.idf * (tf * 2.2) / (tf + 1.2 * (0.35 + 0.65 * p.len / avg));
      c = c || " " + norm(p.l ? p.c + " " + p.l : p.c) + " ";
      if (c.includes(t.key)) s += t.idf * 0.6;
    }
    if (p.m.category === DICT && !book && !group) s *= 0.3;   // ශබ්දකෝෂ: පද අරුත් වෙනම (lookup) පෙන්වයි
    if (p.n <= p.m.offset) s *= 0.5;                 // පෙරවදන් සහ පටුන පසුවට
    scored.push({ p, i, s, k, c });
  }
  if (phrase && terms.length > 1) {
    // එක් වචනයක් ලෙස ඇති තැන් සුචියෙන්; වචන යාබදව ඇති තැන් හොඳම පිටුවල පෙළෙන් (සියලු පිටු කියවීම වළකයි)
    const one = probe(phrase, src === "l"), two = scored.filter((h) => h.k > 1).sort((a, b) => b.k - a.k || (one.has(b.i) - one.has(a.i)) || b.s - a.s);
    const near = new Map(), by = new Map(); two.slice(0, NEAR).forEach((h) => { const a = by.get(h.p.m.id); if (a) a.push(h); else by.set(h.p.m.id, [h]); });
    await Promise.all([...by].map(async ([id, hs]) => (await getPages(id, hs.map((h) => h.p.n))).forEach((pg, j) => { const t = close(norm(bare(pg.t))); near.set(hs[j].i, count(src === "l" ? loose(t) : t, phrase)[0]); })));
    for (const h of two) {
      const n = near.has(h.i) ? near.get(h.i) : (one.get(h.i) || [0])[0];
      if (n) h.s *= 1.5 + Math.min(n, 5) * 0.1;
      if (n && close(h.c).includes(phrase)) h.s *= 1.4;
      if (h.p.l && close(norm(h.p.l)).includes(phrase)) h.s *= 2;   // සූත්‍රයේ නමම සෙවූ විට ඒ සූත්‍රය මුලට
    }
  }
  // සියලු වචන ඇති පිටු කිහිපයක් පමණක් නම්, කොටසක් ගැළපෙන පිටු ද ඒවාට පසුව
  const whole = (h) => !missing.length && h.k === terms.length;
  const full = scored.filter(whole).length, partial = !full;
  const list = (full >= 5 ? scored.filter(whole) : scored).sort((a, b) => (whole(b) - whole(a)) || (b.k - a.k) || b.s - a.s);
  const keys = terms.map((t) => t.key), isLoose = terms.some((t) => t.src === "l");
  const show = list.slice(offset, offset + limit), texts = await Promise.all(show.map(async ({ p }) => (await getPages(p.m.id, [p.n]))[0].t));
  return {
    query: raw, total: list.length, full, partial, missing, loose: isLoose,
    terms: terms.map((t) => ({ word: t.word, key: t.key, cut: t.cut })), keys,
    hits: show.map(({ p, k }, i) => ({
      book: p.m.id, title: p.m.title, page: p.n, printed: p.p, ...(p.l && { label: p.l }), chapter: p.c,
      matched: k, of: words.length, snippet: snippet(texts[i], keys, isLoose), figure: !!p.x
    }))
  };
}

/** සෙවූ වචන වැඩියෙන්ම එකට ඇති තැන අවට වචන */
export function snippet(text, keys, isLoose = false, size = 42) {
  if (text.includes("\x02")) {                       // ශබ්දකෝෂ කාණ්ඩයක: වැඩියෙන්ම ගැළපෙන පදය
    let b = "", m = 0;
    for (const l of text.split("\n")) { const n0 = norm(bare(l)), n = isLoose ? loose(n0) : n0, k = keys.reduce((a, x) => a + n.includes(x), 0); if (k > m) { m = k; b = l; } }
    if (b) text = b;
  }
  const w = bare(text).replace(/^## /gm, "").replace(/\|/g, " ").split(/\s+/).filter(Boolean);
  const h = w.map((x) => { const n0 = norm(x), n = isLoose ? loose(n0) : n0; return n ? keys.reduce((a, k, i) => (n.includes(k) ? a | (1 << i % 30) : a), 0) : 0; });
  let best = 0, bs = -1;
  for (let i = 0; i < w.length; i += 3) {
    let m = 0, c = 0;
    for (let j = i; j < Math.min(w.length, i + size - 6); j++) if (h[j]) { m |= h[j]; c++; }
    let bits = 0; for (let x = m; x; x &= x - 1) bits++;
    if (bits * 10 + Math.min(c, 6) > bs) { bs = bits * 10 + Math.min(c, 6); best = i; }
  }
  const a = Math.max(0, best - 4);
  return (a ? "… " : "") + w.slice(a, a + size).join(" ") + (a + size < w.length ? " …" : "");
}

/** පිටු කියවීම: from සිට to දක්වා (PDF පිටු හෝ කොටස් අංක) */
export async function readPages(id, from, to = from) {
  const m = await getMeta(id); if (!m) return null;
  const a = Math.max(1, Math.min(from, m.pages)), z = Math.max(a, Math.min(to, m.pages));
  return { meta: m, pages: await getPages(id, Array.from({ length: z - a + 1 }, (_, i) => a + i)) };
}
/** පොතේ මුද්‍රිත පිටු අංකය → PDF පිටු අංකය */
export async function printedToPdf(id, printed) {
  const P = (await getIdx(id)).m.pages, s = String(printed).trim().toLowerCase();
  let i = P.findIndex((x) => x[0] === s);
  if (i < 0) i = P.findIndex((x) => { const m = String(x[0] || "").match(/^(\d+)–(\d+)$/); return m && /^\d+$/.test(s) && +m[1] <= +s && +s <= +m[2]; });
  return i < 0 ? null : i + 1;
}
export async function getToc(id) { const ix = await getIdx(id); return (await slice(ix, ...ix.m.toc)) || (await getBook(id)).toc; }

/* ---------- ප්‍රශ්නයකට ගැළපෙන කොටස් (AI එකකට දීමට) ----------
   සෙවීම (search) මෙන් සියලු වචන එකම පිටුවේ තිබිය යුතු නැත: වචනවල විභක්ති කොටස හැර, සිංහල/සංස්කෘත/පාළි රූප එකට ගෙන,
   වැදගත් වචන වැඩියෙන් සහ ළඟින් ඇති කොටස් තෝරයි. */
const SAME = `නිවන නිර්වාණ නිබ්බාන|කර්ම කම්ම|ධර්ම ධම්ම දහම්|ප්‍රත්‍යය පච්චය|සත්‍යය සච්ච|මාර්ග මග්ග|ශ්‍රද්ධා සද්ධා සැදැහැ|ප්‍රඥා පඤ්ඤා නුවණ|ශීල සීල සිල්|ධ්‍යාන ඣාන දැහැන්|භික්ෂු භික්ඛු|භික්ෂුණී භික්ඛුනී මෙහෙණි|තෘෂ්ණා තණ්හා|අවිද්‍යා අවිජ්ජා|සංඥා සඤ්ඤා|විඥාන විඤ්ඤාණ|සංස්කාර සඞ්ඛාර|ස්කන්ධ ඛන්ධ|ප්‍රතීත්‍යසමුත්පාද පටිච්චසමුප්පාද සමුප්පාද|චෛතසික චෙතසික|ක්ලේශ කිලේස කෙලෙස්|කුශල කුසල|පින් පුණ්‍ය පුඤ්ඤ|අකුශල අකුසල|පාප පව්|මෛත්‍රී මෙත්තා මෙත්|උපේක්ෂා උපෙක්ඛා|අනිත්‍ය අනිච්ච|දුඃඛ දුක්ඛ දුක|අනාත්ම අනත්ත|සූත්‍ර සුත්ත|ප්‍රව්‍රජ්‍යා පබ්බජ්ජා පැවිදි මහණ|පන්සිල් පංචශීල පඤ්චසීල|සිහින ස්වප්න සිහිනය|සුදුසු සුදුසුකම්|බෝධ්‍යංග බොජ්ඣඞ්ග|ආශ්‍රව ආසව|අර්හත් අරහත් රහත්|සෝතාපන්න සෝවාන් සෝතාපත්ති|සකෘදාගාමී සකදාගාමී|ත්‍රිලක්ෂණ තිලක්ඛණ|විදර්ශනා විපස්සනා විදසුන්|සමථ ශමථ|ආනාපානසති ආනාපාන|සම්‍යක් සම්මා|ආර්ය අරිය|අෂ්ටාංගික අට්ඨඞ්ගික|ද්වේෂ දෝස|ප්‍රීති පීති|නිරෝධ නිරුද්ධ|ආනිසංස අනුසස්|වර්ග වග්ග|ප්‍රේත පෙත|දිව්‍ය දිබ්බ|චක්ෂු චක්ඛු|ප්‍රමාද පමාද|අප්‍රමාද අප්පමාද|වීර්ය විරිය|ශාසන සාසන|දුටුගැමුණු දුට්ඨගාමණී|සිවුරු චීවර|දේවදත්ත දෙව්දත්|බුදුන් බුදුරජාණන් බුදුරදුන් බුදුරජුන් බුදුහු බුද්ධ බුදුපියාණන් භාග්‍යවතුන් භාග්‍යවත් තථාගත සර්වඥ ශාස්තෲ සම්බුද්ධ|මව මවු මෑණියන් මෑණි මෑණියෝ මාතා මාතෘ අම්මා|පියා පියාණන් පියරජ පීතෘ පිතෘ තාත්තා|බිරිඳ භාර්යා බිසව බිසොව් පතිනිය|පුතා පුත් පුත්‍ර පුතණුවන්|දුව දියණිය දූ දුහිතෘ|සිදුහත් සිද්ධාර්ථ බෝසත් බෝසතා බෝසතාණන් බෝධිසත්ත්ව බොධිසත්ත|උපන් උපත උපදි උත්පත්ති උප්පත්ති ඉපදී ජාති|පිරිනිවන් පරිනිර්වාණ පරිනිබ්බාන පිරිනිවී|බුද්ධත්ව සම්බෝධි බුදුබව සම්බුද්ධත්ව බුදුවීම|මුලින් මුලින්ම පළමු පළමුවෙන් පළමුව ප්‍රථම පඨම පටන්|අන්තිම අවසාන පශ්චිම පච්ඡිම|දේශනාව දෙසූ දෙසුම දෙසුව සූත්‍ර|ආහාර ආහාරය දානය බත් භෝජන කෑම අහර පිණ්ඩපාත|වළඳ වැළඳ වැළඳූ අනුභව නොවළඳ|සවස සන්ධ්‍යා විකාල රාත්‍රී හවස|මුදල් රූපිය ජාතරූප රිදී කහවණු|පිළිගන්න පිළිගැනීම පිළිගනී ප්‍රතිග්‍රහණ|කාලය කාල කල් කලක්|වයස අවුරුදු හැවිරිදි වියස් වයස්|ආයුෂ ආයු ජීවිතකාලය|මැරෙන මරණ මරණාසන්න මිය චුති මළ|කමටහන් කර්මස්ථාන කම්මට්ඨාන|අකුරු අක්ෂර වර්ණ අක්ඛර|සිත් චිත්ත සිත්හි සිත|පෝය පොහොය උපෝසථ පොහෝ|වෙසක් වෛශාඛ වෙසඟ|ගාථා ගාථ ගී|ගිහිගෙය ගිහිගෙයි අභිනිෂ්ක්‍රමණ මහාභිනිෂ්ක්‍රමණ අභිනික්මන|මිතුරු මිත්‍ර මිතුරා මිත්ත යහළු|හටගත් හැදුන හැදුනේ හටගැනීම බිහිවූ|ඇවැත් ආපත්ති ඇවත්|සාමණේර හෙරණ|බණ ධර්මදේශනා|අග්‍ර අග අග්ග|ශ්‍රාවක සාවක සව්වන්|රජ රජු රජතුමා නිරිඳු නරපති මහරජ|තෙර ස්ථවිර තෙරුන් ථෙර|ගම ග්‍රාම|ලංකාව ලංකා ලක්දිව සිරිලක සිංහලද්වීප|හතර සතර සිව් චතුර්|දහය දස දශ|අට අෂ්ට අටක්|පහ පස පඤ්ච පංච|තුන ත්‍රිවිධ තුනක්`;
const ASKSTOP = new Set(("මට මම මගේ අපි අපට අපේ ඔබ ඔබට කරුණාකර ද්ද නැද්ද පුළුවන් පුළුවන්ද හැකි හැකිද හැක්කේ හැක්කේද හැක්කෙ හැක්කෝ යුතු යුතුයි යුතුද යුත්තේ දෙන්න දෙන කියන්න කියනවා කියනවාද කියන්නේ කියන්නෙ කියා කියලා කියලාද කීවේ කීයද ගැන ගැනත් සම්බන්ධයෙන් විදිහ විදිහට විදිය ආකාරය ආකාරයට ආකාර කෙටියෙන් කෙටි සරලව සරල විස්තරයක් විස්තර විස්තරය පැහැදිලි පැහැදිලිව කරලා කරන කරන්න කරන්නේ කරන්නෙ කිරීම කිරීමේ කිරීමට කළ කළේ කල කලේ වෙන වෙනවා වෙන්නේ වෙන්නෙ වන්නේ වන්නෙ වනුයේ වෙනවද වුණේ උනේ වූයේ වීම තියෙන්නේ තියෙන්නෙ තියනවා තිබුණේ ඇත ඇත්තේ ඇත්ද ඇද්ද නැත හේතුව ඇයි ඕන ඕනෙ ඕනෑ ඊළඟට කොහේ කොහේදී කොතැන කොතැනදී කොතනදී කොතන කවදා වෙන්න ලබන්න ලබාගත්තේ ලබාගන්න ගන්න ගත්තේ කරපු තියෙන තිබේ තිබෙන තිබෙන්නේ පෑවේ නමකට නමක් මොහොතේදී වුණු වූයේද කුමන්ද කවුරු හතර දෙදෙනා හැටි හැටියට කොයි කොහේද කොතැනද කවුරුන් කවුරුද කා කාටද කාගේද කාගෙන්ද කාට කිනම් කුමන කවරෙක්ද කෙබඳු කෙබඳුද කොපමණද කොච්චර කීදෙනෙක් කීදෙනෙක්ද කෙනෙක් කෙනෙකුට කෙනෙකුගේ කෙනා වරක් වාරයක් වාර වර්ග මොන මොනවාද මොකද අතර වෙනස අනෙක් තවත් පොතේ පොත් පොත පොත්වල පොත්ගුල පොත්ගුලෙන් සඳහන් දැක්වෙන දක්වන්න ලියන්න හදන්න පෙන්වන්න සටහනක් කාරණා කරුණු දෙක තුන හතර පහ දෙකක් තුනක් වහන්සේ වහන්සේලා හිමි උන්වහන්සේ බව ලෙසින් නිසා විසින් කෙරෙහි පිණිස " +
  "please tell me give can should does did was were his her their this that with from for on by it you we i be been between difference").split(/\s+/).map(norm));
const SUFFIX = "ෙනවාද ෙනවා ිනවාද ිනවා නවාද නවා වහන්සෙලාගෙ වහන්සෙගෙ වහන්සෙට වහන්සෙ යන්ගෙන් යන්ගෙ යන්ට යන් ෙකුගෙන් ෙකුගෙ ෙකුට ෙකු ෙක් වරුන්ගෙ වරුන් වලින් වලට වලදි වල යෙහිදි යෙහි යෙදි යෙන් යකින් යකට යකගෙ යක් යට යෙ ය වකින් වකට වක් වෙන් වෙහි වට වෙ ව න්ගෙන් න්ගෙ න්ට හුගෙ හුට ගෙන් ගෙ කින් කට කගෙ ක් ට ෙහි ෙන් ෙ න් ද".split(" ").map(norm).sort((a, b) => b.length - a.length);
// අර්ථයට එතරම් බලපෑමක් නැති, බොහෝ තැන්වල ඇති වචන: බර අඩු කර ගනී
const WEAK = "බුදුන් භික්ෂු භික්ෂුව භික්ෂූන් පාලි හිමි තෙර රජ කාලය වැදගත් පූජා හැර ගිය ගියේ දුන්නේ ගෙනාවේ වැරදි අරමුණු භාෂාවේ අංග වඩන්න වඩන්නේ හොඳ දේ සිත ආහාර පිළිගන්න ලැබීමට අග්‍ර හටගත් දෙසූ වයස";
/* ප්‍රශ්නයේ කියන්නේ නම නොව සම්බන්ධය නම් ("බුදුන්ගේ මව"), පොත්වල ඇති නම: වචන + වචන > සොයන නම් */
const FACTS = `බුදු,සිදුහත්,සිද්ධාර්ථ,ගෞතම,බෝසත්,බෝධිසත්+මව,මෑණි,මාතා,අම්මා>මහාමායා,මායාදේවි|බුදු,සිදුහත්,සිද්ධාර්ථ,ගෞතම,බෝසත්,බෝධිසත්+පියා,පීතෘ,තාත්තා>සුද්ධෝදන,සුදොවුන්,ශුද්ධෝදන|බුදු,සිදුහත්,සිද්ධාර්ථ,ගෞතම,බෝසත්+බිරි,බිසව,භාර්යා>යශෝධරා,යසෝධරා,බිම්බා|බුදු,සිදුහත්,සිද්ධාර්ථ,ගෞතම+පුතා,පුත්‍රයා,දරුවා>රාහුල|බුදු,සිදුහත්,සිද්ධාර්ථ+සුළු මව,සුළුමව,කුඩම්මා>ප්‍රජාපතී,පජාපතී,ගෝතමී|බුදු,සිදුහත්,සිද්ධාර්ථ+උපන්,උපත,ඉපදු>ලුම්බිනි|සිදුහත්,සිද්ධාර්ථ,බෝසත්,බුදු+බුද්ධත්ව,බුදු වුණ,බුදු වූ,බුදුව,සම්බෝධි>උරුවේල,නේරඤ්ජරා,බෝධිමූල,වජිරාසන,බෝමැඩ|බුදු,ගෞතම,තථාගත+පිරිනිව,පරිනිර්වාණ>කුසිනාරා,උපවත්තන|බුදු+පළමු දේශනා,ප්‍රථම දේශනා,පළමු ධර්ම,මුල්ම දේශනා,පළමු බණ>ධම්මචක්ක,ධර්මචක්‍ර,දම්සක්,ඉසිපතන|බුදු,ගෞතම+අග්‍ර ශ්‍රාවක,අග්‍රශ්‍රාවක,අගසව්>සාරිපුත්ත,සැරියුත්,ශාරිපුත්‍ර,මොග්ගල්ලාන,මුගලන්,මෞද්ගල්‍යායන|සිදුහත්,සිද්ධාර්ථ,බෝසත්,බුදු+ගිහිගෙ,අභිනිෂ්ක්‍ර>අභිනික්මන්,මහාභිනිෂ්ක්‍රමණ,එකුන්තිස්,විසිනව|භික්ෂු,හාමුදුරු,පැවිදි,මහණ,සංඝයා+සවස,රාත්‍රි,හවස,දවල්>විකාල,විකාලභෝජන|භික්ෂු,හාමුදුරු,පැවිදි,මහණ,සංඝයා+මුදල්,සල්ලි>ජාතරූප,රූපිය|මැරෙන,මරණාසන්න,මරණයේදී,මිය යන+සිත,අරමුණ,නිමිති>ගතිනිමිති,ගතිනිමිත්ත,කර්මනිමිති,කර්මනිමිත්ත|වෙසක්,වෙසඟ+වැදගත්,විශේෂ,ඇයි>තෙමඟුල,පහළවීම,බුදුවීම`;
const NUM = /(^| )(එක|දෙ|තුන|තෙ|තිස්|ත්රි|සතර|හතර|සිව්|පස්|පස|පහ|සය|හය|සත|හත|අට|නව|නම|දස|දහ|දොල|තෙල|විසි|පනස්|හැට|සැට|අසූ|අනූ|සිය|එකුන්)[^ ]{0,9}(ක්|කි|කැ|දෙනෙක්|දෙනෙකි|යි|ෙ|වැදෑරුම්)?(?= )|\d+/;
const COUNTED = new RegExp("^[^ ]{0,4} ([^ ]+ )?((" + "එක දෙ තුන තිස් සතර හතර පස් පහ සය හය සත හත අට නව නම දස දොලො දොළො තෙලෙ තුදු පසලො සොළ සොල සතළො සතලො අටළො අටලො විසි තිස පනස් පනහ හැට අසූ අනූ සිය එකුන්".split(" ").map(norm).join("|") + ")[^ ]{0,12}(කි|ක්|දෙන|දෙනෙකි|කැ)|\\d+)( |$)");
const letters = (s) => s.replace(/[\u0d82\u0d83\u0dca-\u0ddf]/g, "").length;
/** වචනයේ විභක්ති කොටස හැර ඉතිරිය (norm හැඩයෙන්): "සමාපත්තියට" → "සමාපත්ති" */
export function stem(w) {
  for (const s of SUFFIX) if (w.length > s.length && w.endsWith(s)) { const r = w.slice(0, -s.length); if (letters(r) >= 2 && r.length >= 3) return r; }
  return w;
}
let same = null;
const sameAs = (st) => {
  if (!same) { same = new Map(); SAME.split("|").forEach((g) => { const a = [...new Set(g.split(" ").map((x) => stem(norm(x))))]; a.forEach((x) => same.set(x, a)); }); }
  if (same.has(st)) return same.get(st);
  for (let n = st.length - 1; n >= Math.max(4, st.length - 3); n--) { const k = st.slice(0, n); if (letters(k) > 2 && same.has(k)) return [st, ...same.get(k)]; }   // උපන්නේ → උපන්
  return [st];
};
const SAME_D = /(බුද|වේද|ද්ද|ංද|පද)$/;
const BACK = /සූචි|පටුන|ශුද්ධි ?පත්|අධෝලිපි|අක්ෂරාදි|^හැඳින්වීම/;

/** ප්‍රශ්නයට ගැළපෙන කොටස්, හොඳම ඒවා මුලින්. use = පිළිතුරට යොදාගැනීමට යෝග්‍ය යැයි තෝරාගත් */
export async function ask(question, { book, group, limit = 12, size = 1900 } = {}) {
  const raw = String(question || "").slice(0, 600), latin = /[a-z]/i.test(raw) && !/[\u0d80-\u0dff]/.test(raw);
  const q0 = norm(raw), plain = [...new Set(q0.split(" "))].filter((w) => w && !STOP.has(w) && !ASKSTOP.has(w) && !/^\d+$/.test(w));
  const said = new Set(), terms = [], line = " " + q0 + " ", weak = new Set(WEAK.split(" ").flatMap((x) => sameAs(stem(norm(x)))));
  const count = /කී[ය-ෆ]|කොපමන|කොච්චර|කොපමණ/.test(q0), define = / (කියංනෙ|කියන්නෙ|යනු|කියල) /.test(line) || /(යනු|කියන්නෙ|කියංනෙ) (කුමක්ද|මොකක්ද|මොනවද)/.test(q0);
  for (const w0 of plain) {
    const w = w0.length > 4 && w0.endsWith("ද") && !SAME_D.test(w0) ? w0.slice(0, -1) : w0; if (STOP.has(w) || ASKSTOP.has(w)) continue;
    if (latin) { const s = norm(toSinhala(w)); const v = [[w, 0]]; if (/[\u0d80-\u0dff]/.test(s)) v.push([loose(s), 1]); terms.push({ w, v }); continue; }
    const st = stem(w); if (letters(st) < 2 && w.length < 3 || said.has(st) || ASKSTOP.has(st) || STOP.has(st)) continue;
    const v = sameAs(st); v.forEach((x) => said.add(x)); said.add(st); terms.push({ w: w0, st, v: v.map((x) => [x, 0]), ...(weak.has(st) && { weak: 1 }) });
  }
  const has = (l) => l.split(",").some((x) => line.includes(" " + norm(x)));
  for (const f of FACTS.split("|")) { const [c, names] = f.split(">"); if (c.split("+").every(has)) terms.push({ w: names.split(",")[0], st: "", fact: 1, v: names.split(",").map((x) => [norm(x), 0]) }); }
  const empty = { question: raw, terms: [], missing: plain, hits: [] };
  if (!terms.length) return empty;
  const ix = await getIndex(), ids = ix.books.filter((b) => (book ? b.id === book : !b.alt) && (!group || inGroup(ix, b, group))).map((b) => b.id);
  const metas = new Map(ix.books.map((b) => [b.id, b])), sets = await Promise.all(ids.map(getIdx)), base = [];
  const N = sets.reduce((n, s, i) => ((base[i] = n), n + s.m.pages.length), 0), avg = sets.reduce((a, s) => a + s.m.pages.reduce((x, p) => x + p[6], 0), 0) / (N || 1);
  const missing = [], P = new Map();
  terms.forEach((t, k) => {
    const run = (key, l, own) => sets.forEach((s, i) => s.find(key, !!l, (pg, n, w) => { const id = base[i] + pg, tf = (w + (n - w) * 0.35) * (own ? 1 : 0.8); let a = P.get(id); if (!a) P.set(id, a = { i, n: pg, f: [] }); a.f[k] = (a.f[k] || 0) + tf; }));
    t.v.forEach(([key, l]) => run(key, l, key === t.st || latin));
    let df = 0; for (const a of P.values()) if (a.f[k]) df++;
    if (!df && !latin) {                               // කොහේවත් නැත: වචනයේ අගින් අකුරු අඩු කර බැලීම
      let s = t.st; const min = Math.max(3, Math.ceil(t.st.length * 0.6));
      while (!df) { const n = trim1(s); if (n.length < min || letters(n) < 2) break; s = n; run(s, 0, true); for (const a of P.values()) if (a.f[k]) df++; }
      if (df) t.v = [[s, 0]];
    }
    t.idf = df ? Math.log(1 + (N - df + 0.5) / (df + 0.5)) : 0; if (t.weak) t.idf *= 0.4; if (t.fact) t.idf *= 1.3; if (!df && !t.fact) missing.push(t.w);
  });
  if (terms.every((t) => t.weak || t.fact || !t.idf)) terms.forEach((t) => { if (t.weak) t.idf *= 2.5; });
  const all = terms.reduce((a, t) => a + t.idf, 0); if (!all) return empty;
  const scored = [];
  for (const a of P.values()) {
    const s = sets[a.i], g = s.m.pages[a.n], m = metas.get(s.id), head = " " + norm((g[1] || "") + " " + (s.m.ch[g[2]] || "")) + " ", label = " " + norm(g[1] || "") + " "; let v = 0, c = 0;
    terms.forEach((t, k) => {
      const tf = a.f[k]; if (!tf) return;
      c += t.idf; v += t.idf * (tf * 2.2) / (tf + 1.2 * (0.35 + 0.65 * g[6] / avg));
      const hit = (h) => t.v.some(([x, l]) => (l ? loose(h) : h).includes(" " + x) || (!l && x.length > 4 && h.includes(/^[අආ]/.test(x) ? "ා" + x.slice(1) : x))); /* මාතෘකාවේ සමාස පද ද: චීවරාධිෂ්ඨානය */ if (hit(label)) v += t.idf * 1.1; else if (hit(head)) v += t.idf * 0.4;
    });
    v *= 0.35 + 0.65 * (c / all) ** 1.5;
    if (m.dict && !book) v *= 0.35; if (BACK.test(g[1] || "") || a.n + 1 <= m.offset) v *= 0.4;
    scored.push({ s, m, n: a.n + 1, v });
  }
  scored.sort((a, b) => b.v - a.v);
  // හොඳම පිටුවල පෙළ කියවා, ප්‍රශ්නයේ වචන ළඟින් ඇති ඡේද තෝරයි
  const top = scored.slice(0, 70), by = new Map(); top.forEach((h) => { const a = by.get(h.m.id); if (a) a.push(h); else by.set(h.m.id, [h]); });
  await Promise.all([...by].map(async ([id, hs]) => (await getPages(id, hs.map((h) => h.n))).forEach((pg, j) => { hs[j].pg = pg; })));
  for (const h of top) {
    const w = passage(h.pg.t, terms, size); h.t = w.text; h.cover = w.cover / all; h.v *= 0.45 + 0.55 * (w.cover / all) + Math.min(0.5, w.near * 0.25);
    if (count || define) h.v *= 1 + fits(norm(w.text), terms, count, define); h.key = new Set(norm(w.text).split(" ").filter((x) => x.length > 4));
  }
  top.sort((a, b) => b.v - a.v);
  const out = [], per = new Map();
  for (const h of top) {
    const k = per.get(h.m.id) || 0; if (!book && k >= 3) continue;
    if (out.some((o) => o.m.id !== h.m.id && [...h.key].filter((x) => o.key.has(x)).length > 0.55 * Math.min(h.key.size, o.key.size))) continue;   // එකම කෘතියේ වෙනත් සංස්කරණයක එම කොටසම
    per.set(h.m.id, k + 1); out.push(h); if (out.length >= limit) break;
  }
  return {
    question: raw, terms: terms.filter((t) => t.idf && !t.fact).map((t) => t.w), missing, ...(!(out[0] && out[0].cover > 0.5) && { weak: 1 }),
    hits: out.map((h, i) => ({ book: h.m.id, title: h.m.title, author: h.m.author || "", year: h.m.year || "", page: h.n, printed: h.pg.p, label: h.pg.l || "", chapter: h.pg.c || "", ...(h.m.ocr && { ocr: 1 }), ...(h.m.note && { note: h.m.note }), ...(h.m.source && { source: 1 }), text: h.t, score: Math.round(h.v * 100) / 100, use: i < 8 && h.v >= out[0].v * (i < 6 ? 0.16 : 0.45) }))
  };
}
/** AI එකකට අලවන සම්පූර්ණ පණිවිඩය: ප්‍රශ්නය, උපදෙස්, තෝරාගත් කොටස් සහ ඒවායේ සබැඳි (කොටස් 12කදී අකුරු 28,000ට අඩුයි) */
export function askMessage(question, hits) {
  const si = /[\u0d80-\u0dff]/.test(question), rules = [
    "පහත මූලාශ්‍රවල ඇති කරුණු පමණක් යොදාගන්න. ඔබේ වෙනත් දැනුම හෝ අන්තර්ජාලයේ කරුණු එක් නොකරන්න.",
    "සෑම කරුණක් අගම එය ගත් මූලාශ්‍රයේ අංකය [මූ1] ලෙස දක්වන්න. (මූලාශ්‍ර පෙළ තුළම ඇති [1] වැනි අංක ඒ පොත්වල අධෝලිපි ය.)",
    "මූලාශ්‍රවල පිළිතුර නැත්නම් හෝ කොටසක් පමණක් ඇත්නම් ඒ බව පැහැදිලිව කියන්න. අනුමානයෙන් පිළිතුරු නොදෙන්න.",
    "මූලාශ්‍ර අතර වෙනස්කම් ඇත්නම් ඒවා පොතේ නම සමඟ වෙන වෙනම දක්වන්න.",
    "උපුටා දක්වන වැකි සහ පාළි වචන මූලාශ්‍රයේ ඇති අකුරෙන්ම තබන්න.",
    ...(hits.some((h) => h.ocr) ? ["“ස්කෑන් කළ පෙළ” යැයි සඳහන් මූලාශ්‍රවල අකුරු වැරදි තිබිය හැක. අර්ථය සැක සහිත නම් ඒ බව කියන්න."] : []),
    "අවසානයේ “මූලාශ්‍ර” යටතේ ඔබ යොදාගත් ඒවායේ අංකය, පොත, කොටස හෝ පිටුව, සහ සබැඳිය ලියන්න."];
  return `පහත ප්‍රශ්නයට, මෙහි දී ඇති මූලාශ්‍ර පමණක් යොදාගෙන ${si ? "සිංහලෙන්" : "ප්‍රශ්නය අසා ඇති භාෂාවෙන්"} පිළිතුරු දෙන්න.\n\nප්‍රශ්නය: ${question}\n\nඋපදෙස්:\n${rules.map((r, i) => `${i + 1}. ${r}`).join("\n")}\n\nමූලාශ්‍ර (බෞද්ධ ධර්ම පුස්තකාලයේ පොත්ගුලෙන්):\n\n`
    + hits.map((h, i) => `[මූ${i + 1}] ${cite(h, { l: h.label, p: h.printed, n: h.page })}${h.chapter ? ` (${h.chapter})` : ""}\n${readUrl({ id: h.book }, h.page)}${h.source ? "\nපෙළ ලබාගත්තේ: " + SRC : ""}${h.note ? "\nසටහන: " + h.note : ""}${h.ocr ? "\nසටහන: ස්කෑන් කළ පෙළ" : ""}\n${h.text}`).join("\n\n") + `\n\nදැන් ඉහත උපදෙස් අනුව මේ ප්‍රශ්නයට පිළිතුරු දෙන්න: ${question}`;
}
/* "කීයද" ඇසූ විට පදය ළඟ ගණනක් ඇති, "යනු කුමක්ද" ඇසූ විට පදය පැහැදිලි කරන කොටස්වලට වැඩි බරක් */
function fits(text, terms, count, define) {
  const main = terms.filter((t) => t.idf && !t.weak && !t.fact); let b = 0;
  for (const t of main) for (const [x] of t.v) {
    let i = text.indexOf(x), n = 0;
    for (; i >= 0 && n < 12; i = text.indexOf(x, i + x.length), n++) {
      const near = text.slice(Math.max(0, i - 28), i + x.length + 34), after = text.slice(i + x.length, i + x.length + 40);
      if (count) { if (COUNTED.test(after)) b = Math.max(b, 0.7); else if (NUM.test(near.replace(x, " "))) b = Math.max(b, 0.2); }
      if (define && /^[^ ]{0,8} (යනු|නම්|යි කියනු|යයි කියනු|යනුවෙන් කියනු|යන්නෙ|යන්නෙන්|හෙවත්)/.test(after)) b = Math.max(b, 0.35);
    }
  }
  return b;
}
/* පිටුවක පෙළෙන් ප්‍රශ්නයට වැඩියෙන්ම ගැළපෙන අනුයාත ඡේද (size අකුරු පමණ) */
function passage(text, terms, size) {
  let L = String(text).split("\n").map((l) => bare(l).replace(/^## /, "").replace(/^\| ?| ?\|$/g, "").trim()).filter(Boolean);
  L = L.flatMap((l) => (l.length <= size ? [l] : l.match(new RegExp(`[\\s\\S]{1,${Math.round(size * 0.45)}}(?:[.?!]\\s|\\s|$)`, "g")) || [l]));
  const H = L.map((l) => { const n = " " + norm(l) + " ", lo = terms.some((t) => t.v.some((x) => x[1])) ? loose(n) : ""; return terms.map((t) => t.v.reduce((a, [x, l2]) => a + Math.min(3, count(l2 ? lo : n, " " + x)[0]), 0)); });
  const val = (h) => h.reduce((a, c, k) => a + (c ? terms[k].idf * (1 + 0.15 * Math.min(c, 4)) : 0), 0);
  let best = { v: -1, a: 0, z: 0 };
  for (let a = 0; a < L.length; a++) {
    const sum = terms.map(() => 0); let n = 0, single = 0;
    for (let z = a; z < L.length && (z === a || n + L[z].length <= size); z++) { n += L[z].length + 1; H[z].forEach((c, k) => { sum[k] += c; }); single = Math.max(single, val(H[z])); const v = val(sum) + single * 0.6 - n / size * 0.05; if (v > best.v) best = { v, a, z, sum: [...sum], n }; }
  }
  let { a, z, n } = best;                              // ඉඩ ඇති තරමට ඉදිරියටත් පසුපසටත් ඡේද එක් කරයි
  for (;;) { const f = z + 1 < L.length && n + L[z + 1].length <= size, b = a > 0 && n + L[a - 1].length <= size * 0.75; if (f) n += L[++z].length + 1; else if (b) n += L[--a].length + 1; else break; }
  const j = terms.map((t) => t.v[0][0]), run = " " + norm(L.slice(a, z + 1).join(" ")) + " ";   // ප්‍රශ්නයේ එක ළඟ ඇති වචන දෙකක් පෙළේත් එක ළඟ ("මහා මායා")
  const pair = j.reduce((n, x, k) => { if (!k) return n; for (let i = run.indexOf(" " + j[k - 1]); i >= 0; i = run.indexOf(" " + j[k - 1], i + 1)) { const e = run.indexOf(" ", i + 1); if (run.startsWith(x, e + 1)) return n + 1; } return n; }, 0);
  let near = pair; for (let i = a; i <= z; i++) if (H[i].filter(Boolean).length > 1) near = Math.max(near, pair + H[i].filter(Boolean).length - 1);
  return { text: (a ? "… " : "") + L.slice(a, z + 1).join("\n") + (z + 1 < L.length ? " …" : ""), cover: (best.sum || []).reduce((x, c, k) => x + (c ? terms[k].idf : 0), 0), near };
}

/* ---------- ශබ්දකෝෂ: පදය අනුව අරුත ---------- */
export const DICT = "ශබ්දකෝෂ";
let heads = null, headsFor = null;
async function headIndex() {
  const all = (await getIndex()).books.filter((b) => b.dict);
  if (heads && headsFor === index) return heads;
  const B = await Promise.all(all.map((b) => getBook(b.id))), M = new Map();
  const add = (h, e) => { for (const k of new Set([norm(h.replace(/\([^)]*\)/g, "")).replace(/ /g, ""), norm(h).replace(/ /g, "")])) if (k) { const a = M.get(k); if (a) a.push(e); else M.set(k, [e]); } };
  all.forEach((m, i) => B[i].pages.forEach((pg) => {
    if (pg.w) pg.w.forEach((h) => add(h, { m, pg, head: h, text: pg.t }));
    if (!pg.t.includes("\x02")) return;
    pg.t.split("\n").forEach((l, j, all2) => {
      if (l[0] !== "\x02") return;
      const r = l.match(/^\x02(?:\[පි[^\]]*\] ?)?[^*]{0,8}\*\*(?:[\d–\-.]+ ?)?([^*]+)\*\*/); if (!r) return;
      let t = l; for (let k = j + 1; k < all2.length && all2[k][0] !== "\x02" && all2[k] !== "---" && t.length < 900; k++) t += "\n" + all2[k];
      const e = { m, pg, text: t };
      for (const h of r[1].split("√").map((x) => x.replace(/[,.;:\s]+$/, "").trim()).filter(Boolean)) add(h, { ...e, head: h });
    });
  }));
  headsFor = index; heads = { M, keys: [...M.keys()].sort() };
  return heads;
}
/** පදයක අරුත: හරියටම ගැළපෙන පද; නැත්නම් විභක්ති කොටස හැර; near = ඒ අකුරින් ඇරඹෙන වෙනත් පද */
export async function lookup(word, { book, limit = 12 } = {}) {
  const raw = String(word || "").slice(0, 80), key = norm(/[a-z]/i.test(raw) && !/[\u0d80-\u0dff]/.test(raw) ? toSinhala(raw) : raw).replace(/ /g, "");
  const { M, keys } = await headIndex(), get = (k) => (M.get(k) || []).filter((e) => !book || e.m.id === book);
  let k = key, hit = key ? get(key) : [];
  while (!hit.length && k.length > Math.max(3, key.length * 0.6)) { const n = trim1(k); if (n === k || n.length < 3) break; k = n; hit = get(k); }
  const near = key.length > 1 ? keys.filter((x) => x !== k && x.startsWith(k) && get(x).length).slice(0, 12).map((x) => get(x)[0].head) : [];
  const out = hit.slice(0, limit).map((e) => ({ book: e.m.id, title: e.m.title, page: e.pg.n, printed: e.pg.p, label: e.pg.l, head: e.head, text: clip(bare(e.text), 700) }));
  return { word: raw, exact: k === key, key: k, entries: out, near };
}
const clip = (t, n) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n)) + " …");
