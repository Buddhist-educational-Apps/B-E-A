/* ============================================================
   library.js — පොත්ගුල පිටුව: සෙවීම, ප්‍රතිඵල, පිටු කියවීම, පටුන
   buddhistapps.vercel.app මත /api/library භාවිත කරයි (දුරකථනයට වේගවත්).
   GitHub Pages වැනි api නැති තැනක books-data/ ගොනු browser එකටම ගෙන එම වැඩේම කරයි.
   ලිපිනය: library?q=සෙවුම[&b=පොත] · library?b=පොත&p=PDF පිටුව[&q=ඉස්මතු] · library?b=පොත (පොතේ පිටුව) · library?b=පොත&toc=1 · library?q=සෙවුම&g=කාණ්ඩය හෝ ෆෝල්ඩරය · library?f=ෆෝල්ඩරය · library?a=ප්‍රශ්නය[&b= | &g=] (AI එකකින් අසන්න) · library?a#pdf (පිළිතුර PDF කිරීම)
   ============================================================ */
import * as Core from "./library-core.js?v=7";

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const en = () => document.documentElement.lang === "en";
const L = (si, e) => (en() ? e : si);
const num = (n) => Number(n).toLocaleString("en-US");

const whole = new Map();
Core.setLoader(async (name) => {
  const r = await fetch("books-data/" + name);
  if (!r.ok) throw new Error(name + " " + r.status);
  return r.json();
}, async (name, from, to) => {
  const part = to !== undefined, cut = (u) => ({ data: part ? u.subarray(from, to) : u });
  if (whole.has(name)) return cut(whole.get(name));
  const r = await fetch("books-data/" + name, part ? { headers: { Range: `bytes=${from}-${to - 1}` } } : {});
  if (!r.ok) throw new Error(name + " " + r.status);
  const u = new Uint8Array(await r.arrayBuffer()); if (part && r.status === 206) return { data: u };
  if (part) whole.set(name, u);                      // server එක කොටස් නොදේ නම් ගොනුව මතකයේ තබාගනී
  return cut(u);
});

/* ---------- දත්ත: api, නැත්නම් browser තුළම ---------- */
let useApi = !/\.github\.io$/.test(location.hostname);
async function api(params, local) {
  if (useApi) {
    try {
      const r = await fetch("/api/library?" + new URLSearchParams(params));
      if (r.ok && /json/.test(r.headers.get("content-type") || "")) return await r.json();
      if (r.status !== 404 && r.status !== 405 && r.status < 500) throw new Error("api " + r.status);
    } catch (e) { if (!navigator.onLine) throw e; }
    useApi = false;
  }
  return local();
}
const isG = (b) => b && b.startsWith("g:");          // තේරීම: පොතක් හෝ "g:කාණ්ඩය"
const getHits = (q, b, o) => { const f = isG(b) ? { g: b.slice(2) } : b ? { b } : {}; return api({ q, ...f, ...(o && { o }) }, () => Core.search(q, { book: f.b, group: f.g, limit: 20, offset: o || 0 })); };
const getAsk = (a, b) => { const f = isG(b) ? { g: b.slice(2) } : b ? { b } : {}; return api({ a, ...f }, () => Core.ask(a, { book: f.b, group: f.g })); };
const getWord = (w) => api({ w }, () => Core.lookup(w, { limit: 6 }));
const getPage = (b, p) => api({ b, p }, async () => { const r = await Core.readPages(b, p); return { page: r.pages[0], of: r.meta.pages }; });
const getToc = (b) => api({ b, toc: 1 }, async () => ({ toc: await Core.getToc(b) }));

/* ---------- තත්ත්වය ---------- */
let BOOKS = [], FOLDERS = [], IX = null, seq = 0, last = null, drawn = null;
const state = () => { const u = new URLSearchParams(location.search); return { q: (u.get("q") || "").trim(), b: u.get("b") || "", p: parseInt(u.get("p"), 10) || 0, toc: u.has("toc"), g: u.get("g") || "", f: u.get("f") || "", a: u.has("a") ? u.get("a").trim() : null }; };
function href(s) {
  const u = new URLSearchParams();
  if (s.b) u.set("b", s.b); if (s.g) u.set("g", s.g); if (s.f) u.set("f", s.f); if (s.p) u.set("p", s.p); if (s.toc) u.set("toc", 1); if (s.q) u.set("q", s.q); if (s.a != null) u.set("a", s.a);
  return location.pathname + (u.size || [...u].length ? "?" + u : "");
}
// ආපසු (back) ගිය විට පිටුවේ සිටි තැනම පෙන්වීමට, එක් එක් පියවරේ scroll තැන history හි තබාගනී
let restoring = false, timer = 0;
const keep = () => { clearTimeout(timer); if (document.documentElement.classList.contains("set-lock")) return; history.replaceState({ ...history.state, y: Math.round(scrollY) }, ""); };
const visit = (url) => { keep(); history.pushState(null, "", url); render(true); };
const go = (s) => visit(href(s));
const back = async (y) => { clearTimeout(timer); restoring = true; const my = seq + 1; await render(false); if (my !== seq) return; window.scrollTo({ top: y || 0, behavior: "instant" }); requestAnimationFrame(() => { if (my === seq) restoring = false; }); };

/* ---------- පෙළ → HTML ---------- */
function mark(t, r) {
  if (!r || !r.keys || !r.keys.length) return esc(t);
  return t.split(/([\u0d80-\u0dff\u200d]+|[A-Za-zĀ-ỹ]+)/).map((w, i) => (i % 2 && Core.wordHit(w, r.keys, r.loose) ? `<mark>${esc(w)}</mark>` : esc(w))).join("");
}
function textHtml(t, r) {
  const out = []; let rows = [];
  const fmt = (x) => x.split("**").map((y, i) => (i % 2 ? `<b>${mark(y, r)}</b>` : mark(y, r))).join("").replace(/\x03([^\x03]*)\x03/g, '<span class="nm">$1</span>');
  const flush = () => { if (rows.length) out.push(`<div class="lib-tbl" tabindex="0"><table>${rows.join("")}</table></div>`); rows = []; };
  for (const l of t.split("\n")) {
    if (l.startsWith("| ")) { rows.push("<tr>" + l.trim().slice(1, -1).split("|").map((c) => `<td>${fmt(c.trim())}</td>`).join("") + "</tr>"); continue; }
    flush();
    if (l === "---") out.push("<hr>");
    else if (l.startsWith("## ")) out.push(`<h2>${fmt(l.slice(3))}</h2>`);
    else if (l[0] === "\x02") out.push(`<p class="ent">${fmt(l.slice(1))}</p>`);
    else if (l.trim()) out.push(`<p${l[0] === "\t" ? ' class="v"' : ""}>${fmt(l)}</p>`);
  }
  flush(); return out.join("");
}
const label = (p, n, l) => (l ? esc(l) + (p ? L(`, පිටුව ${p}`, `, page ${p}`) : "") : p ? L(`පිටුව ${p}`, `Page ${p}`) + ` (PDF ${n})` : L(`PDF පිටුව ${n}`, `PDF page ${n}`));
const size = (b) => (b.pdf ? L(`පිටු ${num(b.pages)}`, `${num(b.pages)} pages`) : L(`කොටස් ${num(b.pages)}`, `${num(b.pages)} sections`));
const NOTE_EN = { "පැරණි පිටපත, පාඨාන්තර සටහන් සමඟ. සෙවීමේදී පෙන්වන්නේ සෝදුපත් බැලූ සංස්කරණයයි": "Older copy, with its variant readings. Searches show the proofread edition", "සංස්කරණය කර අවසන් නැත": "Editing of this text is not finished" };
/* ෆෝල්ඩර: books-data/index.json හි folders. පොත් නැති ෆෝල්ඩර නොපෙන්වයි; පොතක් දැමූ විට ඉබේම පෙනේ. */
const az = new Intl.Collator("si"), folder = (id) => FOLDERS.find((f) => f.id === id);
const fname = (f) => L(f.name, f.en || f.name), byName = (k) => (a, b) => az.compare(a[k], b[k]);
const inside = (id) => BOOKS.filter((b) => Core.inGroup(IX, b, id));                       // ඇතුළත ෆෝල්ඩරවල පොත් ද සමඟ
const subs = (id) => FOLDERS.filter((f) => (f.parent || "") === id && inside(f.id).length).sort(byName("name"));
const direct = (id) => BOOKS.filter((b) => (folder(b.folder) ? b.folder : "") === id).sort(byName("title"));
const path = (id) => { const p = []; for (let f = folder(id); f && p.length < 9; f = folder(f.parent)) p.unshift(f); return p; };
const nBooks = (n) => L(`පොත් ${num(n)}`, `${num(n)} ${n === 1 ? "book" : "books"}`);
const book = (id) => BOOKS.find((b) => b.id === id);
const pdf = (b, n) => Core.pdfUrl(b, n, ".").replace("./", "");

/* ---------- දර්ශන ---------- */
const meta = (b) => [b.author, b.year].filter(Boolean).map(esc).join(" · ");
const noteText = (b) => (b.note ? esc(L(b.note, NOTE_EN[b.note] || b.note)) : "");
const svg = (d, c) => `<svg class="${c}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${d}</svg>`;
const ICON = {
  folder: svg('<path fill="currentColor" d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2.1 2.3h8.3A1.5 1.5 0 0 1 21 8.8v8.7a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>', "ic-f"),
  pdf: svg('<rect x="2.5" y="4" width="19" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="12" y="15" text-anchor="middle" font-size="7.6" font-weight="700" font-family="Arial, sans-serif" fill="currentColor">PDF</text>', "ic-b"),
  text: svg('<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M12 6.6C10 5.2 7 4.9 3.5 5.2v13c3.5-.3 6.5 0 8.5 1.4 2-1.4 5-1.7 8.5-1.4v-13C17 4.9 14 5.2 12 6.6zm0 0v13"/>', "ic-b")
};
const OCR = "ස්කෑන් කළ පොතකින් ගත් පෙළකි; අකුරු වැරදි තිබිය හැක.", ocr = (b) => (b.ocr ? `<p class="lib-src">${L(OCR, "This text was taken from a scanned book and may have misread letters.")}</p>` : "");
const source = (b) => (b.source ? `<p class="lib-src">${L("පෙළ ලබාගත්තේ", "Text from")}: <a href="${esc(b.source)}" target="_blank" rel="noopener">${esc(Core.SRC)}</a></p>` : "");
/** ෆෝල්ඩරයක ඇති දේ: මුලින් ෆෝල්ඩර, ඊළඟට පොත්; අකාරාදි පිළිවෙළට ("" = මුල) */
function list(id) {
  const f = folder(id), n = f ? inside(id).length : BOOKS.length;
  $("libBooks").innerHTML = `<h${f ? 1 : 2} class="lib-h" id="booksT">${f ? esc(fname(f)) : L("ෆෝල්ඩර", "Folders")} <small>${nBooks(n)}</small></h${f ? 1 : 2}><ul class="lib-list">`
    + subs(id).map((x) => `<li><a class="row-f" data-go href="${href({ f: x.id })}">${ICON.folder}<span><strong>${esc(fname(x))}</strong><small>${nBooks(inside(x.id).length)}</small></span></a></li>`).join("")
    + direct(id).map((b) => `<li><a data-go href="${href({ b: b.id })}">${b.pdf ? ICON.pdf : ICON.text}<span><strong lang="si">${esc(b.title)}</strong>${meta(b) ? `<small>${meta(b)}</small>` : ""}${b.note ? `<small class="lib-tag">${noteText(b)}</small>` : ""}</span></a></li>`).join("") + "</ul>";
}
/** පොත් ගණන: index.json හි ඇති දෙයින්ම ගණනය වේ. මුළු ගණන, කියවා සෙවිය හැකි ගණන, PDF පමණක් ඇති ගණන; තට්ටු කළ විට ෆෝල්ඩර අනුව */
function counts() {
  const c = (a) => { const p = a.filter((b) => b.file).length; return [a.length, a.length - p, p]; }, all = c(BOOKS), loose = direct(""), old = BOOKS.filter((b) => b.alt).length;
  const tr = (name, a, d = 0) => `<tr${d ? ' class="sub"' : ""}><th scope="row">${name}</th>${c(a).map((n) => `<td>${n ? num(n) : "–"}</td>`).join("")}</tr>`;
  const rows = (id, d) => subs(id).map((f) => tr(`<a data-go href="${href({ f: f.id })}">${esc(fname(f))}</a>`, inside(f.id), d) + rows(f.id, d + 1)).join("");
  const el = $("libCount"); el.hidden = false;
  el.firstElementChild.innerHTML = `<span><strong>${L(`මුළු පොත් ${num(all[0])}`, `${num(all[0])} books in all`)}</strong><small><i>${L(`කියවීමට සහ සෙවීමට ${num(all[1])}`, `${num(all[1])} to read and search`)}</i> <i>${L(`PDF පමණක් ${num(all[2])}`, `${num(all[2])} PDF only`)}</i></small></span>`;
  el.lastElementChild.innerHTML = `<table><thead><tr><th scope="col">${L("ෆෝල්ඩරය", "Folder")}</th><th scope="col">${L("පොත්", "Books")}</th><th scope="col">${L("කියවිය හැකි", "Readable")}</th><th scope="col">${L("PDF පමණක්", "PDF only")}</th></tr></thead>
    <tbody>${rows("", 0)}${loose.length ? tr(L("ෆෝල්ඩරයක් නැති", "Not in a folder"), loose) : ""}</tbody><tfoot>${tr(L("මුළු ගණන", "Total"), BOOKS)}</tfoot></table>
    <p>${L("ඇතුළත ෆෝල්ඩරවල ගණන උඩ ෆෝල්ඩරයටත් අයත්.", "A folder’s count includes the folders inside it.")}${old ? " " + L(`සංස්කරණ දෙකක් ඇති පොතක පැරණි පිටපත ද වෙනම ගණන් කර ඇත (${num(old)}).`, `An older copy kept beside its newer edition is counted separately (${num(old)}).`) : ""}</p>`;
}
// එක පොතක් පිළිබඳ සියල්ල: කියවීම, පටුන, PDF, මේ පොත තුළ සෙවීම, මූලාශ්‍රය
function about(b) {
  const first = b.offset + 1, src = [b.title, b.author, b.year].filter(Boolean).join(", ") + "\n" + Core.readUrl(b, first).replace(/&p=\d+$/, "");
  $("libView").innerHTML = `<section class="lib-one" aria-labelledby="oneT"><h1 id="oneT" lang="si">${esc(b.title)}</h1>
    <p class="lib-meta">${[meta(b), size(b)].filter(Boolean).join(" · ")}</p>${b.file ? `<p class="lib-meta">${L("මේ පොත ඇත්තේ PDF ලෙස පමණයි.", "This book is a PDF only.")}</p>` : ""}${b.note ? `<p class="lib-warn">${noteText(b)}</p>` : ""}${ocr(b)}${source(b)}
    <div class="lib-acts">${b.file ? "" : `<a class="lib-btn lib-go" data-go href="${href({ b: b.id, p: first })}">${L("කියවන්න", "Read")}</a>
      <a class="lib-btn" data-go href="${href({ b: b.id, toc: 1 })}">${L("පටුන", "Contents")}</a>`}
      ${b.pdf ? `<a class="lib-btn" href="${esc(b.pdf)}" target="_blank" rel="noopener">${L("PDF කියවන්න", "Open PDF")}</a>
      <a class="lib-btn" href="${esc(b.pdf)}" download="${esc(b.title)}.pdf" data-count="${esc(b.count || "")}">${L("PDF බාගන්න", "Download PDF")}${b.size ? ` (${esc(b.size)})` : ""}</a>` : ""}
      <button type="button" class="lib-btn" data-copy="${esc(src)}">${L("මූලාශ්‍රය පිටපත් කරන්න", "Copy source")}</button></div>
    ${b.count ? '<p class="lib-meta" id="libDl" hidden></p>' : ""}
    ${b.file ? "" : `<form class="lib-in" id="libIn" role="search"><label for="libInQ">${L("මේ පොත තුළ සොයන්න", "Search inside this book")}</label>
      <div><input type="search" id="libInQ" autocomplete="off" enterkeyhint="search" maxlength="200"><button type="submit" class="lib-btn">${L("සොයන්න", "Search")}</button></div></form>`}</section>`;
  if (b.count) showCount(b.count);
  if (!b.file) $("libIn").onsubmit = (e) => { e.preventDefault(); const q = $("libInQ").value.trim(); if (q) go({ b: b.id, q }); };
}
const noteOf = (id) => { const n = (book(id) || {}).note; return n ? `<small class="lib-tag">${esc(L(n, NOTE_EN[n] || n))}</small>` : ""; };
const hitHtml = (h, r, q) => `<li><a data-go href="${href({ b: h.book, p: h.page, q })}"><strong>${esc(h.title)}</strong>${noteOf(h.book)}
  <small>${label(h.printed, h.page, h.label)}${h.chapter ? " · " + esc(h.chapter) : ""}</small><p>${mark(h.snippet, r)}</p></a></li>`;
const wordHtml = (w, q) => `<section class="lib-dict" aria-label="${L("ශබ්දකෝෂ අරුත", "Dictionary")}"><h2>${L("ශබ්දකෝෂවල", "In the dictionaries")}${w.exact ? "" : `: ${esc(w.key)}`}</h2><ul>${w.entries.map((e) => `<li><a data-go href="${href({ b: e.book, p: e.page, q })}"><p>${esc(e.text)}</p><small>${esc(e.title)}</small></a></li>`).join("")}</ul></section>`;
async function results(s, my) {
  const f = s.b || (s.g && "g:" + s.g), wq = !s.b && (!s.g || s.g === Core.DICT) && s.q.split(/\s+/).length <= 2 ? getWord(s.q).catch(() => null) : null;
  const v = $("libView"); v.innerHTML = `<p class="lib-msg" role="status">${L("සොයමින්…", "Searching…")}</p>`;
  const r = await getHits(s.q, f, 0), w = await wq; if (my !== seq) return; last = r;
  const dict = w && w.entries.length ? wordHtml(w, s.q) : "";
  if (!r.total && !dict) {
    v.innerHTML = `<p class="lib-sum"><b>“${esc(s.q)}”</b> ${L("හමු නොවීය.", "was not found.")}</p><p class="lib-warn">${L("වචන අඩු කර, හෝ සිංහල වචනය වෙනුවට පාළි වචනය (ප්‍රත්‍යය → පච්චය) යොදා බලන්න.", "Try fewer words, or the Pāli word instead of the Sinhala one (ප්‍රත්‍යය → පච්චය).")}</p>
      <p><a class="lib-btn" data-go href="${href({ a: s.q, b: s.b, g: s.g })}">${L("මෙය AI එකකින් අසන්න", "Ask an AI about this")}</a></p>`; return;
  }
  const n = r.partial ? r.total : r.full;
  v.innerHTML = `<p class="lib-sum"><b>“${esc(s.q)}”</b> — ${L(`තැන් ${num(n)}ක`, `${num(n)} ${n === 1 ? "place" : "places"}`)}</p>${dict}
    ${r.partial ? `<p class="lib-warn">${L("සියලු වචන එකම පිටුවක නැත. මේ ඇත්තේ වචන කිහිපයක් පමණක් ගැළපෙන පිටු ය.", "No page has all the words. These pages match only some of them.")}</p>` : ""}
    <ul class="lib-hits" id="libHits">${r.hits.map((h) => hitHtml(h, r, s.q)).join("")}</ul><div class="lib-more"></div>`;
  let shown = r.hits.length; const m = v.querySelector(".lib-more");
  const btn = () => { m.innerHTML = shown < r.total ? `<button type="button" class="lib-btn">${L("තවත් පෙන්වන්න", "Show more")}</button>` : ""; if (m.firstChild) m.firstChild.onclick = async () => { m.firstChild.disabled = true; const x = await getHits(s.q, f, shown); if (my !== seq) return; shown += x.hits.length || r.total; $("libHits").insertAdjacentHTML("beforeend", x.hits.map((h) => hitHtml(h, r, s.q)).join("")); btn(); }; };
  btn();
}
/* ---------- AI එකකින් අසන්න: ගැළපෙන කොටස් පෙන්වා, ප්‍රශ්නයත් කොටසුත් පිටපත් කර AI එක විවෘත කරයි ---------- */
const AIS = [["Gemini", "https://gemini.google.com/app"], ["ChatGPT", "https://chatgpt.com/"], ["Claude", "https://claude.ai/new"]];
const EXAMPLES = ["මෛත්‍රී භාවනාව වැඩීමේ ආනිසංස මොනවාද?", "නිරෝධ සමාපත්තියට සමවැදිය හැක්කේ කාටද?", "මළවුන්ට පින් දීමෙන් ඔවුන්ට ලැබෙනවාද?"];
const copyNow = (t) => { const a = document.createElement("textarea"); a.value = t; a.readOnly = true; a.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0"; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand("copy"); } catch { /* පහත clipboard */ } a.remove(); return ok; };
async function asking(s, my) {
  const v = $("libView"), f = s.b || (s.g && "g:" + s.g);
  if (!s.a) {
    v.innerHTML = `<ol class="lib-how"><li>${L("ඔබේ ප්‍රශ්නය සාමාන්‍ය සිංහලෙන් ලියන්න.", "Write your question in Sinhala, in your own words.")}</li><li>${L("පොත්ගුල ඊට ගැළපෙන කොටස් සොයා පෙන්වයි.", "The library finds the passages that fit it.")}</li><li>${L("Gemini, ChatGPT හෝ Claude ඔබා, විවෘත වන කොටුවේ අලවා (Paste) යවන්න. පිළිතුර ලැබෙන්නේ ඒ කොටස්වලින්, පොත සහ සබැඳිය සමඟයි.", "Press Gemini, ChatGPT or Claude, paste into the box that opens and send. The answer comes from those passages, with the book and link.")}</li></ol>
      <p class="lib-meta">${L("උදාහරණ", "Examples")}:</p><ul class="lib-ex">${EXAMPLES.map((q) => `<li><a data-go lang="si" href="${href({ a: q, b: s.b, g: s.g })}">${q}</a></li>`).join("")}</ul>`; answers(v, "", () => []); return;
  }
  v.innerHTML = `<p class="lib-msg" role="status">${L("ප්‍රශ්නයට ගැළපෙන කොටස් සොයමින්…", "Finding the passages…")}</p>`;
  const r = await getAsk(s.a, f); if (my !== seq) return;
  if (!r.hits.length) { v.innerHTML = `<p class="lib-warn">${L("මේ ප්‍රශ්නයට ගැළපෙන කොටසක් හමු නොවුණා. වෙනත් වචනවලින් අසා බලන්න.", "No passage was found for this question. Try other words.")}</p>`; return; }
  const words = r.missing.map((w) => `“${esc(w)}”`).join(", ");
  v.innerHTML = `<h2 class="lib-h">${L("ප්‍රශ්නයට ගැළපෙන කොටස්", "Passages for your question")}</h2>
    ${words ? `<p class="lib-warn">${L(`${words} යන වචනය පොත්වල හමු නොවුණා.`, `${words} was not found in the books.`)}</p>` : r.weak ? `<p class="lib-warn">${L("සෘජුවම ගැළපෙන කොටසක් හමු නොවුණා විය හැක. කියවා බලා අසන්න.", "There may be no direct match. Read the passages before you ask.")}</p>` : ""}
    <p class="lib-meta">${L("AI එකට යවන්නේ ලකුණු කළ කොටස් පමණයි. අවශ්‍ය නැති ඒවා ඉවත් කරන්න.", "Only the ticked passages go to the AI. Untick what you do not need.")}</p>
    <ul class="lib-src-list">${r.hits.map((h, i) => `<li><label><input type="checkbox" data-hit="${i}"${h.use ? " checked" : ""}><span><strong lang="si">${esc(h.title)}</strong>${noteOf(h.book)}<small>${label(h.printed, h.page, h.label)}${h.chapter ? " · " + esc(h.chapter) : ""}</small></span></label>
      <details><summary>${L("කියවන්න", "Read")}</summary><p lang="si">${esc(h.text)}</p><a data-go href="${href({ b: h.book, p: h.page })}">${L("පොතේ මේ තැනට යන්න", "Open in the book")}</a></details></li>`).join("")}</ul>
    <div class="lib-ai" role="group" aria-labelledby="aiSay"><p id="aiSay" role="status"></p><div>${AIS.map(([n, u]) => `<a class="lib-btn lib-go" data-ai="${n}" href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join("")}<button type="button" class="lib-btn" data-ai="">${L("පිටපත් කරන්න", "Copy")}</button><button type="button" class="lib-btn" data-pdf>${L("පිළිතුර PDF කරන්න", "Answer to PDF")}</button></div></div>`;
  const box = v.querySelector(".lib-ai"), picked = () => [...v.querySelectorAll("[data-hit]:checked")].map((x) => r.hits[+x.dataset.hit]), say = (t) => { $("aiSay").textContent = t; };
  const count = () => { const n = picked().length; box.classList.remove("done"); say(n ? L(`ප්‍රශ්නය සහ කොටස් ${n} සමඟ අසන්න:`, `Ask with ${n} ${n === 1 ? "passage" : "passages"}:`) : L("අඩුම තරමින් එක් කොටසක් ලකුණු කරන්න.", "Tick at least one passage.")); box.querySelectorAll("[data-ai]").forEach((x) => { x.setAttribute("aria-disabled", String(!n)); x.tabIndex = n ? 0 : -1; }); };
  v.querySelector(".lib-src-list").onchange = count; count();
  const A = answers(v, s.a, () => picked().map((h, i) => ({ n: i + 1, text: Core.cite({ ...h, title: h.title }, { l: h.label, p: h.printed, n: h.page }), url: Core.readUrl({ id: h.book }, h.page), note: h.note || "" })));
  box.onclick = async (e) => {
    if (e.target.closest("[data-pdf]")) { A.show(); return; }
    const x = e.target.closest("[data-ai]"); if (!x) return; const h = picked(); if (!h.length) { e.preventDefault(); return; }
    A.sent(); const t = Core.askMessage(s.a, h), n = x.dataset.ai, fine = () => { box.classList.add("done"); say(n ? L(`✓ පිටපත් විය. ${n} කොටුවේ අලවා (Paste) යවන්න.`, `✓ Copied. Paste it into ${n} and send.`) : L("✓ පිටපත් විය. ඕනෑම AI එකක අලවා (Paste) යවන්න.", "✓ Copied. Paste it into any AI and send.")); };
    if (copyNow(t)) return fine();                     // පිටපත් කිරීම සැණින් සිදු වන නිසා සබැඳිය සාමාන්‍ය ලෙස අලුත් tab එකක විවෘත වේ
    e.preventDefault();
    try { await navigator.clipboard.writeText(t); fine(); if (n) window.open(x.href, "_blank", "noopener"); }
    catch { window.prompt(L("පිටපත් කරගන්න:", "Copy this:"), t); }
  };
}
/* ---------- පිළිතුර PDF එකකට: AI එකෙන් පිටපත් කළ පිළිතුරු අලවා එක PDF එකක් (answer-pdf.js). පිළිතුරු රැඳෙන්නේ මේ උපාංගයේ localStorage හි පමණි ---------- */
const DRAFT = "bea_answers", pdfKit = () => import("./answer-pdf.js?v=2");
let draft = []; try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (Array.isArray(d)) draft = d.filter((x) => x && typeof x.a === "string").slice(-40); } catch { /* හිස් */ }
const saveDraft = () => { try { localStorage.setItem(DRAFT, JSON.stringify(draft.filter((x) => x.a.trim() || x.src.length))); } catch { /* ඉඩ නැත */ } };
const auto = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 420) + "px"; };
/** පිටපත් කළ දේ: තේරූ පිටුවකින් නම් (HTML) මාතෘකා, ලැයිස්තු, වගු රැකෙන සේ Markdown කරයි; AI එකේ Copy බොත්තමේ Markdown එලෙසම */
const pasted = async (html, plain) => (html && /<(h[1-6]|li|table|strong|b|blockquote)[\s>]/i.test(html) && !/\*\*\S|^\s*#{1,6}\s|^\s*\|?\s*:?-{3,}/m.test(plain) ? (await pdfKit()).htmlToMd(html) || plain : plain);
function answers(v, q, sources) {
  draft = draft.filter((x) => x.a.trim() || (q && x.q === q));
  let cur = q && draft.find((x) => x.q === q); if (!cur) { draft.forEach((x) => { if (x.made) x.on = false; }); cur = { q, a: "", src: [], on: true }; draft.push(cur); }
  let open = cur, busy = false, made = null; const canFile = (() => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }); } catch { return false; } })();
  v.insertAdjacentHTML("beforeend", `<section class="lib-ans" id="libAns" aria-labelledby="ansT"><h2 class="lib-h" id="ansT">${L("පිළිතුර PDF එකකට", "Answer to PDF")}</h2>
    <p class="lib-meta">${L("Gemini, ChatGPT හෝ Claude දුන් පිළිතුර එහි පිටපත් (Copy) බොත්තමෙන් පිටපත් කර මෙහි අලවන්න. ප්‍රශ්න කිහිපයක් එකම PDF එකකට දැමිය හැක. පිළිතුරු මේ උපාංගයෙන් පිටතට නොයයි.", "Copy the answer with the Copy button in Gemini, ChatGPT or Claude and paste it here. Several questions can go in one PDF. The answers stay on this device.")}</p>
    <div id="ansList"></div><div class="lib-acts"><button type="button" class="lib-btn lib-go" data-act="make">${L("PDF බාගන්න", "Download PDF")}</button><button type="button" class="lib-btn" data-act="share" hidden>${L("බෙදාගන්න", "Share")}</button><button type="button" class="lib-btn" data-act="add">${L("+ තවත් ප්‍රශ්නයක්", "+ Another question")}</button></div><p class="lib-ans-say" id="ansSay" role="status"></p></section>`);
  const box = $("libAns"), list = $("ansList"), say = (t, bad) => { $("ansSay").textContent = t; $("ansSay").classList.toggle("bad", !!bad); }, chosen = () => draft.filter((x) => x.on && x.a.trim());
  const buttons = () => { box.querySelector('[data-act="make"]').disabled = busy || !chosen().length; box.querySelector('[data-act="share"]').hidden = !made || !canFile || busy; const r = list.querySelector('[data-act="drop"]'); if (r) r.hidden = draft.length < 2 && !open.a && !open.q; const t = list.querySelector(".ans-title"); if (t) t.hidden = chosen().length < 2; };
  const changed = () => { made = null; saveDraft(); buttons(); };
  const draw = () => {
    list.innerHTML = draft.map((x, i) => (x === open
      ? `<div class="ans open" data-i="${i}"><label>${L("ප්‍රශ්නය", "Question")}<textarea rows="1" class="ans-q" maxlength="500" placeholder="${L("PDF එකේ මාතෘකාව වන්නේ මෙයයි", "This becomes the heading")}">${esc(x.q)}</textarea></label>
        <label>${L("AI එකේ පිළිතුර", "The AI’s answer")}<textarea rows="5" class="ans-a" placeholder="${L("පිළිතුර මෙහි අලවන්න", "Paste the answer here")}">${esc(x.a)}</textarea></label>
        <div class="ans-row">${navigator.clipboard && navigator.clipboard.readText ? `<button type="button" class="lib-btn" data-act="paste">${L("අලවන්න", "Paste")}</button>` : ""}<button type="button" class="lib-btn" data-act="drop">${L("ඉවත් කරන්න", "Remove")}</button></div></div>`
      : `<div class="ans" data-i="${i}"><label><input type="checkbox"${x.on ? " checked" : ""}><span>${esc(x.q || L("මාතෘකාවක් නැති පිළිතුරක්", "Answer without a question"))}</span></label><button type="button" class="lib-btn" data-act="edit">${L("විවෘත කරන්න", "Open")}</button></div>`)).join("")
      + `<label class="ans-title" hidden>${L("PDF එකේ මාතෘකාව (කැමති නම්)", "Title of the PDF (optional)")}<input type="text" id="ansName" maxlength="120" value="${esc(name)}" placeholder="${L("ප්‍රශ්න හා පිළිතුරු", "Questions and answers")}"></label>`;
    list.querySelectorAll("textarea").forEach(auto); buttons();
  };
  let name = ""; const put = (t) => { open.a = t; const a = list.querySelector(".ans-a"); a.value = t; auto(a); changed(); say(""); };
  list.oninput = (e) => { const t = e.target; if (t.id === "ansName") { name = t.value; made = null; buttons(); return; } if (t.type === "checkbox") { draft[+t.closest(".ans").dataset.i].on = t.checked; changed(); return; } if (t.classList.contains("ans-q")) open.q = t.value.replace(/\n/g, " "); else open.a = t.value; auto(t); say(""); changed(); };
  list.addEventListener("paste", async (e) => { const t = e.target, d = e.clipboardData; if (!t.classList.contains("ans-a") || !d) return; const html = d.getData("text/html"), plain = d.getData("text/plain"); if (!html) return; e.preventDefault(); const md = await pasted(html, plain); t.setRangeText(md, t.selectionStart, t.selectionEnd, "end"); put(t.value); });
  box.onclick = async (e) => {
    const b = e.target.closest("[data-act]"); if (!b || busy) return; const act = b.dataset.act, i = b.closest(".ans") && +b.closest(".ans").dataset.i;
    if (act === "edit") { open = draft[i]; open.on = true; draw(); list.querySelector(".ans-a").focus(); }
    else if (act === "drop") { draft.splice(i, 1); if (!draft.length) draft.push({ q: "", a: "", src: [], on: true }); open = draft[draft.length - 1]; changed(); draw(); }
    else if (act === "add") { if (!open.a.trim()) { say(L("මුලින් මේ ප්‍රශ්නයේ පිළිතුර අලවන්න.", "Paste the answer to this question first."), 1); list.querySelector(".ans-a").focus(); return; } open = { q: "", a: "", src: [], on: true }; draft.push(open); draw(); list.querySelector(".ans-q").focus(); }
    else if (act === "paste") {
      try {
        let html = "", plain = ""; if (navigator.clipboard.read) { for (const it of await navigator.clipboard.read()) { if (it.types.includes("text/html")) html = await (await it.getType("text/html")).text(); if (it.types.includes("text/plain")) plain = await (await it.getType("text/plain")).text(); } } else plain = await navigator.clipboard.readText();
        const t = (await pasted(html, plain)).trim(); if (!t) say(L("පිටපත් කළ පෙළක් හමු නොවුණා. AI එකේ පිළිතුර යටින් ඇති පිටපත් (Copy) බොත්තම ඔබා එන්න.", "Nothing was copied. Press Copy under the AI’s answer first."), 1);
        else if (t.startsWith("පහත ප්‍රශ්නයට, මෙහි දී ඇති")) say(L("මෙය ඔබ AI එකට යැවූ ප්‍රශ්නයයි. AI එකේ පිළිතුර පිටපත් කරගෙන එන්න.", "This is the question you sent to the AI. Copy its answer instead."), 1); else put(t);
      } catch { say(L("කොටුව මත ඇඟිල්ල තද කර අල්ලාගෙන සිට Paste (අලවන්න) තෝරන්න.", "Press and hold in the box, then choose Paste."), 1); list.querySelector(".ans-a").focus(); }
    } else if (act === "share") { try { await navigator.share({ files: [new File([made.blob], made.name, { type: "application/pdf" })], title: made.title }); } catch (x) { if (x.name !== "AbortError") say(L("බෙදාගත නොහැකි විය. බාගත් PDF එක යවන්න.", "Could not share. Send the downloaded PDF instead."), 1); } }
    else if (act === "make") {
      const items = chosen(); if (!items.length) return; busy = true; buttons(); say(L("PDF එක සකසමින්…", "Making the PDF…"));
      try {
        if (!cur.src.length && /\[මූ\s*\d/.test(cur.a)) cur.src = sources();
        const kit = await pdfKit(), all = items.map((x) => x.q + x.a).join(" "); made = await kit.build({ title: items.length > 1 ? name : "", items, en: !/[\u0d80-\u0dff]/.test(all) }, { onPage: (c, n) => say(L(`පිටුව ${n} සකසමින්…`, `Making page ${n}…`)) });
        const a = document.createElement("a"), u = URL.createObjectURL(made.blob); a.href = u; a.download = made.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
        items.forEach((x) => { x.made = 1; }); saveDraft(); say(L(`✓ PDF එක බාගත විය: පිටු ${made.pages}. දුරකථනයේ නම් Downloads තුළ බලන්න.`, `✓ PDF downloaded: ${made.pages} ${made.pages === 1 ? "page" : "pages"}. Look in Downloads.`));
      } catch (x) { console.error(x); made = null; say(L("PDF එක සෑදිය නොහැකි විය. නැවත උත්සාහ කරන්න.", "Could not make the PDF. Try again."), 1); }
      busy = false; buttons();
    }
  };
  draw(); const show = () => { box.scrollIntoView({ behavior: "smooth", block: "start" }); list.querySelector(".ans-a").focus({ preventScroll: true }); };
  if (location.hash === "#pdf") requestAnimationFrame(() => box.scrollIntoView({ behavior: "instant", block: "start" }));
  return { show, sent: () => { cur.src = sources(); cur.a = cur.a || ""; saveDraft(); } };
}
/** AI ඇප් එකේ PDF කාඩ්පතෙන් (api/_card.html) එන සබැඳිය: library?a#pdf=<deflate+base64url>. # කොටස server එකට නොයයි */
async function fromCard() {
  const m = location.hash.match(/^#pdf=([\w-]+)/); if (!m) return;
  try { const u = Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), d = JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate"))).text()); draft.forEach((x) => { x.on = false; }); for (const x of d.items.slice(0, 20)) { const e = { q: String(x.q || ""), a: String(x.a || ""), src: Array.isArray(x.src) ? x.src : [], on: true }; draft = draft.filter((y) => y.q !== e.q || y.a !== e.a); draft.push(e); } saveDraft(); } catch (e) { console.error(e); }
  history.replaceState(history.state, "", location.pathname + "?a#pdf");
}
async function reader(s, my) {
  const b = book(s.b), n = Math.max(1, Math.min(s.p, b.pages)), v = $("libView");
  if (!v.querySelector(".lib-read")) v.innerHTML = `<p class="lib-msg" role="status">${L("පිටුව පූරණය වේ…", "Loading the page…")}</p>`;
  const { page: g } = await getPage(b.id, n); if (my !== seq) return;
  let r = null; if (s.q) { r = last && last.query === s.q ? last : null; if (!r) { try { r = last = await getHits(s.q, "", 0); } catch { /* ඉස්මතු කිරීම පමණි */ } if (my !== seq) return; } }
  const nav = (k, t) => `<a class="lib-btn" data-go ${k < 1 || k > b.pages ? 'aria-disabled="true"' : ""} href="${href({ b: b.id, p: k, q: s.q })}">${t}</a>`;
  v.innerHTML = `<div class="lib-bar">${nav(n - 1, "← " + L("පෙර", "Prev"))}
      <form class="lib-pg" id="libPg"><label for="libN">${b.pdf ? "PDF" : L("කොටස", "Section")}</label><input id="libN" type="number" inputmode="numeric" min="1" max="${b.pages}" value="${n}"><span>/ ${b.pages}</span></form>${nav(n + 1, L("ඊළඟ", "Next") + " →")}</div>
    <div class="lib-acts"><a class="lib-btn" data-go href="${href({ b: b.id, toc: 1 })}">${L("පටුන", "Contents")}</a>${b.pdf ? `<a class="lib-btn" href="${pdf(b, n)}" target="_blank" rel="noopener">${L("PDF පිටුව", "PDF page")}</a>` : ""}
      <button type="button" class="lib-btn" data-copy="${esc(Core.cite(b, g) + "\n" + Core.readUrl(b, n))}">${L("මූලාශ්‍රය පිටපත් කරන්න", "Copy source")}</button></div>
    <article class="lib-read" lang="si">${g.c ? `<p class="ch">${esc(g.c)}</p>` : ""}<p class="no">${label(g.p, n, g.l)}</p>${b.note ? `<p class="lib-warn">${esc(L(b.note, NOTE_EN[b.note] || b.note))}</p>` : ""}
      ${g.x && b.source ? `<p class="lib-warn">${L("මුල් පොතේ මේ කොටසේ පින්තූර ඇත. ඒවා මෙහි නැත; පහත මූලාශ්‍රයෙන් බලන්න.", "The original has pictures in this section. They are not shown here; see the source below.")}</p>` : ""}
      ${g.x && b.pdf ? `<p class="lib-warn">${L("මෙම පිටුවේ වගු හෝ රූප සටහන් ඇත. ඒවා හරියටම බැලීමට “PDF පිටුව” විවෘත කරන්න.", "This page has tables or diagrams. Open “PDF page” to see them as printed.")}</p>` : ""}
      ${g.t ? textHtml(g.t, r) : `<p class="lib-msg">${b.pdf ? L("මෙම පිටුවේ කියවිය හැකි අකුරු නැත. PDF පිටුව බලන්න.", "This page has no readable text. See the PDF page.") : L("මූලාශ්‍රයේ මේ මාතෘකාව යටතේ පෙළක් නැත.", "The source has no text under this heading.")}</p>`}
      ${g.f ? `<details class="lib-ed"><summary>${L("සංස්කාරක සටහන්", "Editor’s notes")} (${g.f.length})</summary>${g.f.map((x) => `<p>${esc(x)}</p>`).join("")}</details>` : ""}${ocr(b)}${source(b)}</article>
    <div class="lib-more">${nav(n - 1, "← " + L("පෙර පිටුව", "Previous page"))}&nbsp;${nav(n + 1, L("ඊළඟ පිටුව", "Next page") + " →")}</div>`;
  $("libPg").onsubmit = (e) => { e.preventDefault(); const k = parseInt($("libN").value, 10); if (k >= 1 && k <= b.pages) go({ b: b.id, p: k, q: s.q }); };
  $("libN").onchange = () => $("libPg").requestSubmit();
}
async function contents(s, my) {
  const b = book(s.b), v = $("libView"); v.innerHTML = `<p class="lib-msg" role="status">${L("පටුන පූරණය වේ…", "Loading the contents…")}</p>`;
  const { toc } = await getToc(b.id); if (my !== seq) return;
  v.innerHTML = `<div class="lib-toc"><h2 class="lib-h">${esc(b.title)}: ${L("පටුන", "contents")}</h2>${b.note ? `<p class="lib-warn">${esc(L(b.note, NOTE_EN[b.note] || b.note))}</p>` : ""}<ol>${toc.map(([n, t, k]) => `<li${k > 1 ? ` class="sub"${k > 2 ? ` style="--d:${k - 1}"` : ""}` : ""}><a data-go href="${href({ b: b.id, p: n })}"><span>${esc(t)}</span><span>${b.pdf ? n - b.offset : ""}</span></a></li>`).join("")}</ol></div>`;
}

async function render(move) {
  const my = ++seq, s = state(), b = book(s.b), f = folder(s.f); drawn = location.search;
  if (s.b && !b) s.b = "";
  if (b && b.file) { s.p = 0; s.toc = false; s.q = ""; }   // PDF පමණක් ඇති පොත (index.json හි files): පෙළ සෙවිය නොහැක
  const askOn = s.a != null && !(b && s.p) && !(b && b.file); if (!askOn) s.a = null;
  [["modeFind", L("වචන සොයන්න", "Search words"), !askOn], ["modeAsk", L("AI එකකින් අසන්න", "Ask an AI"), askOn]].forEach(([id, t, on]) => { $(id).textContent = t; $(id).setAttribute("aria-pressed", String(on)); });
  $("libModes").setAttribute("aria-label", L("සොයන ආකාරය", "How to search"));
  $("libForm").classList.toggle("asking", askOn); $("libQ").hidden = askOn; $("libA").hidden = !askOn;
  $("libA").placeholder = L("ඔබේ ප්‍රශ්නය මෙහි ලියන්න", "Write your question here"); $("libA").setAttribute("aria-label", L("ඔබේ ප්‍රශ්නය", "Your question")); if (askOn) $("libA").value = s.a;
  $("libQ").placeholder = L("සොයන්න: හේතු ප්‍රත්‍යය, තදාරම්මණ, hetupaccayo", "Search: hetupaccayo, tadārammaṇa, හේතු ප්‍රත්‍යය");
  $("libQ").setAttribute("aria-label", L("පොත් තුළ සොයන්න", "Search inside the books"));
  $("libGo").textContent = askOn ? L("කොටස් සොයන්න", "Find passages") : L("සොයන්න", "Search");
  $("libBook").setAttribute("aria-label", L("පොත", "Book"));
  // තේරීම: සියලු පොත්, ෆෝල්ඩර; (පොතක් තුළ සොයන විට ඒ පොතත්). පොතක් තුළ සෙවීම පොතේ පිටුවෙන්.
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`, tree = (id, d) => subs(id).filter((x) => inside(x.id).some((y) => !y.file)).map((x) => opt("g:" + x.id, "\u2003".repeat(d) + fname(x)) + tree(x.id, d + 1)).join("");
  $("libBook").innerHTML = opt("", L("සියලු පොත්", "All books")) + (b ? opt(b.id, b.title) : "") + (s.g && !folder(s.g) ? opt("g:" + s.g, s.g) : "") + tree("", 0);
  const one = b && !s.p && !s.toc && !s.q && !askOn;               // පොතේ පිටුව: ඉහළ සෙවුම සියලු පොත් සඳහා
  $("libBook").value = (!one && s.b) || (s.g && "g:" + s.g) || ""; $("libQ").value = s.q;
  $("libLede").textContent = L(`පොත් ${IX.books.length}ක් තුළ සිංහලෙන් හෝ පාළියෙන් සොයන්න, කියවන්න, Gemini, ChatGPT වැනි AI එකකින් අසන්න.`, `Search ${IX.books.length} books in Sinhala or Pāli, read them, or ask Gemini, ChatGPT or Claude about them.`);
  const isHome = !s.q && !s.b && !askOn;
  $("libHome").hidden = !isHome; $("libHead").hidden = !isHome || !!f;
  const up = path(b ? b.folder : f ? f.id : "");       // මාර්ගය: පොත්ගුල / ෆෝල්ඩරය / … / පොත
  $("crumbMore").innerHTML = [...up.map((x) => [fname(x), x === f && !b ? "" : href({ f: x.id })]), ...(b ? [[b.title, one ? "" : href({ b: b.id })]] : [])]
    .map(([t, h]) => `<span class="sep">/</span>${h ? `<a data-go href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}`).join("");
  if (isHome) { if (!f) counts(); list(f ? f.id : ""); $("libView").innerHTML = ""; }
  if (move) { restoring = false; window.scrollTo({ top: 0, behavior: "instant" }); }
  try {
    if (askOn) await asking(s, my);
    else if (b && s.p) await reader(s, my);
    else if (b && s.toc) await contents(s, my);
    else if (s.q) await results(s, my);
    else if (b) about(b);
  } catch (e) {
    console.error(e);
    if (my === seq) $("libView").innerHTML = `<p class="lib-msg" role="alert">${L("පූරණය කළ නොහැකි විය. අන්තර්ජාලය බලා නැවත උත්සාහ කරන්න.", "Could not load. Check your connection and try again.")}</p>`;
  }
}

/* ---------- PDF බාගත කිරීම් ගණන (මුල් පිටුවේ පෙර තිබූ ගණනම; data.js හි firebaseConfig) ---------- */
const DB = { apiKey: "AIzaSyDEjIe7xsjQCqcPp2dHpWZufZ-SIM9BXCo", databaseURL: "https://buddhist-apps-default-rtdb.asia-southeast1.firebasedatabase.app", projectId: "buddhist-apps", appId: "1:59827119271:web:522edb63f4bed3191de782" };
const putCount = (n) => { const p = $("libDl"); if (p && n > 0) { p.hidden = false; p.textContent = L(`PDF බාගත කිරීම්: ${num(n)}`, `PDF downloads: ${num(n)}`); } };
const showCount = (k) => fetch(`${DB.databaseURL}/downloads/${encodeURIComponent(k)}.json`).then((r) => (r.ok ? r.json() : 0)).then((n) => putCount(n)).catch(() => {});
const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
let fb = null;
const addCount = (k) => (fb ||= (async () => { const u = "https://www.gstatic.com/firebasejs/10.7.1/firebase-"; await script(u + "app-compat.js"); await script(u + "database-compat.js"); window.firebase.initializeApp(DB); return window.firebase.database(); })())
  .then((db) => db.ref("downloads/" + k).transaction((n) => (n || 0) + 1)).then((r) => { if (r.committed) putCount(r.snapshot.val()); }).catch(() => { fb = null; });

/* ---------- සිදුවීම් ---------- */
const scope = () => { const b = $("libBook").value; return isG(b) ? { g: b.slice(2) } : { b }; };
const askGo = () => { $("libA").blur(); go({ a: $("libA").value.trim(), ...scope() }); };
$("libA").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); askGo(); } });
$("modeAsk").addEventListener("click", () => { if (state().a == null || $("libA").hidden) { const s = state(); go({ a: $("libQ").value.trim(), ...(s.b && !(book(s.b) || {}).file ? { b: s.b } : scope()) }); if (!$("libQ").value.trim()) $("libA").focus(); } });
$("modeFind").addEventListener("click", () => { if ($("libQ").hidden) { go({ q: "", f: "" }); $("libQ").focus(); } });
$("libForm").addEventListener("submit", (e) => { e.preventDefault(); if (!$("libA").hidden) { askGo(); return; } const q = $("libQ").value.trim(), b = $("libBook").value; $("libQ").blur(); const f = isG(b) ? { g: b.slice(2) } : { b }; if (q) go({ q, ...f }); else if (b) go(f.g ? { f: folder(f.g) ? f.g : "" } : { b }); else go({}); });
document.addEventListener("click", async (e) => {
  const a = e.target.closest("a[data-go], #crumbLib");
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) { e.preventDefault(); visit(a.id === "crumbLib" ? location.pathname : a.getAttribute("href")); return; }
  const d = e.target.closest("[data-count]"); if (d && d.dataset.count) addCount(d.dataset.count);
  const c = e.target.closest("[data-copy]"); if (!c) return;
  const text = c.dataset.copy;
  try { await navigator.clipboard.writeText(text); } catch { window.prompt(L("පිටපත් කරගන්න:", "Copy this:"), text); return; }
  if (!c.dataset.html) c.dataset.html = c.innerHTML;
  c.textContent = L("පිටපත් විය ✓", "Copied ✓"); setTimeout(() => { c.innerHTML = c.dataset.html; }, 1800);
});
document.addEventListener("keydown", (e) => {
  const s = state(); if (!s.p || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, b = book(s.b);
  if (d && b && s.p + d >= 1 && s.p + d <= b.pages) go({ b: s.b, p: s.p + d, q: s.q });
});
history.scrollRestoration = "manual";
window.addEventListener("scroll", () => { if (restoring) return; clearTimeout(timer); timer = setTimeout(keep, 150); }, { passive: true });
window.addEventListener("popstate", (e) => {
  const y = e.state && e.state.y;
  if (location.search !== drawn) back(y);              // සැකසුම් කවුළුව (#settings, #ai) පමණක් වෙනස් වූයේ නම් පිටුව නැවත සාදන්නේ නැත
  else if (y != null && !/^#(settings|ai)$/.test(location.hash)) window.scrollTo({ top: y, behavior: "instant" });
});
document.addEventListener("languagechange", () => render(false));

Core.getIndex().then((i) => { IX = i; BOOKS = [...i.books, ...(i.files || []).map((x) => ({ ...x, file: 1, offset: 0 }))]; FOLDERS = i.folders || []; return fromCard().then(() => back(history.state && history.state.y)); })
  .catch((e) => { console.error(e); $("libView").innerHTML = '<p class="lib-msg" role="alert">පොත් ලැයිස්තුව පූරණය කළ නොහැකි විය.</p>'; });
