/* ============================================================
   library-core.js — පොත්ගුලේ හරය (සෙවීම, කියවීම, මූලාශ්‍ර සබැඳි)
   ------------------------------------------------------------
   library.html (browser), api/library.js සහ api/mcp.js යන තුනම
   භාවිත කරන්නේ මෙයමයි. දත්ත: books-data/ (index.json + පොතකට
   එක් ගොනුවක්). පසුව දත්ත වෙනත් ගබඩාවකට (උදා: Turso) ගෙන
   යන්නේ නම් වෙනස් කළ යුත්තේ setLoader ට දෙන කොටස පමණි.
   ============================================================ */
export const SITE = "https://buddhistapps.vercel.app";

let load = null, index = null;
const books = new Map();

/** load(name) → JSON object. උදා: load("matika.json") */
export function setLoader(fn) { load = fn; index = null; books.clear(); }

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

const prepped = new Map();                           // පොත → සෙවීමට සැකසූ පිටු
async function prep(id) {
  const b = await getBook(id);
  if (prepped.get(id)?.src === b) return prepped.get(id);
  const m = await getMeta(id);
  const P = b.pages.map((pg) => {
    const t = " " + norm(bare(pg.t)) + " ";
    return { pg, t, c: " " + norm(pg.l ? pg.c + " " + pg.l : pg.c) + " ", len: t.length, front: pg.n <= m.offset };
  });
  const r = { src: b, meta: m, P };
  prepped.set(id, r);
  return r;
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
  const sets = await Promise.all(ids.map(prep));
  const pages = sets.flatMap((s) => s.P.map((x) => ({ x, m: s.meta })));
  const avg = pages.reduce((a, p) => a + p.x.len, 0) / (pages.length || 1);

  // වචනයක් කොහේවත් නැත්නම් එහි අග විභක්ති කොටස කෙටි කර බැලීම (චිත්තවීථියෙහි → චිත්තවීථි)
  const terms = [], missing = [];
  if (ascii) pages.forEach((p) => { p.x.l = p.x.l || loose(p.x.t); });
  words.forEach((w) => {
    const alts = [[w, "t"]];
    if (ascii) alts.unshift([loose(w), "l"]);
    if (latin) alts.push([rawOf.get(w), "t"]);       // පොත්වල ඇති ඉංග්‍රීසි පෙළ
    let hit = null;
    for (const [a, src] of alts) {
      let s = a; const min = Math.max(3, Math.ceil(a.length * 0.6));
      for (;;) {
        const f = pages.map((p) => count(p.x[src], s)), df = f.reduce((n, c) => n + (c[0] > 0), 0);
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
  const scored = [];
  pages.forEach((p, i) => {
    let s = 0, k = 0;
    for (const t of terms) {
      const [n, w] = t.f[i]; if (!n) continue; k++;
      const tf = w + (n - w) * 0.5;
      s += t.idf * (tf * 2.2) / (tf + 1.2 * (0.35 + 0.65 * p.x.len / avg));
      if (p.x.c.includes(t.key)) s += t.idf * 0.6;
    }
    if (!k) return;
    if (phrase && k > 1) {
      const n = count(p.x[src + "j"] ||= close(p.x[src]), phrase)[0];
      if (n) s *= 1.5 + Math.min(n, 5) * 0.1;
      if (n && close(p.x.c).includes(phrase)) s *= 1.4;
      if (p.x.pg.l && close(norm(p.x.pg.l)).includes(phrase)) s *= 2;   // සූත්‍රයේ නමම සෙවූ විට ඒ සූත්‍රය මුලට
    }
    if (p.m.category === DICT && !book && !group) s *= 0.3;   // ශබ්දකෝෂ: පද අරුත් වෙනම (lookup) පෙන්වයි
    if (p.x.front) s *= 0.5;                         // පෙරවදන් සහ පටුන පසුවට
    scored.push({ p, s, k });
  });
  // සියලු වචන ඇති පිටු කිහිපයක් පමණක් නම්, කොටසක් ගැළපෙන පිටු ද ඒවාට පසුව
  const whole = (h) => !missing.length && h.k === terms.length;
  const full = scored.filter(whole).length, partial = !full;
  const list = (full >= 5 ? scored.filter(whole) : scored).sort((a, b) => (whole(b) - whole(a)) || (b.k - a.k) || b.s - a.s);
  const keys = terms.map((t) => t.key);
  return {
    query: raw, total: list.length, full, partial, missing, loose: terms.some((t) => t.src === "l"),
    terms: terms.map((t) => ({ word: t.word, key: t.key, cut: t.cut })), keys,
    hits: list.slice(offset, offset + limit).map(({ p, k }) => ({
      book: p.m.id, title: p.m.title, page: p.x.pg.n, printed: p.x.pg.p, ...(p.x.pg.l && { label: p.x.pg.l }), chapter: p.x.pg.c,
      matched: k, of: words.length, snippet: snippet(p.x.pg.t, keys, terms.some((t) => t.src === "l")), figure: !!p.x.pg.x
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
  const b = await getBook(id);
  const a = Math.max(1, Math.min(from, m.pages)), z = Math.max(a, Math.min(to, m.pages));
  return { meta: m, pages: b.pages.slice(a - 1, z) };
}
/** පොතේ මුද්‍රිත පිටු අංකය → PDF පිටු අංකය */
export async function printedToPdf(id, printed) {
  const b = await getBook(id), s = String(printed).trim().toLowerCase();
  const pg = b.pages.find((x) => x.p === s) || b.pages.find((x) => { const m = String(x.p || "").match(/^(\d+)–(\d+)$/); return m && /^\d+$/.test(s) && +m[1] <= +s && +s <= +m[2]; });
  return pg ? pg.n : null;
}
export async function getToc(id) { return (await getBook(id)).toc; }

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
