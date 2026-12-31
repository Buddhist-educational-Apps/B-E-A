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
export const bare = (t) => String(t).replace(/\*\*|\x02/g, "").replace(/\[පි\. [^\]]{1,7}\] ?/g, "");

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

  const ix = await getIndex(), ids = ix.books.filter((b) => (!book || b.id === book) && (!group || inGroup(ix, b, group))).map((b) => b.id);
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
