/* ============================================================
   answer-pdf.js — AI පිළිතුරු PDF කිරීම (පොත්ගුල පිටුව සහ api/mcp.js හි library_pdf කාඩ්පත දෙකම භාවිත කරයි)
   සිංහල බැඳි අකුරු (්‍ය, ්‍ර, ෙ…) හරියටම පෙන්වන්නේ browser එකේ අකුරු එන්ජිමයි. එබැවින් පිටු canvas මත ඇඳ A4 PDF එකකට දමයි;
   ඊට උඩින් නොපෙනෙන පෙළක් සහ සබැඳි තබන නිසා PDF එක තුළ සෙවිය, පිටපත් කළ, සබැඳි එබිය හැක. කිසිවක් server එකකට නොයයි.
   අදහස රූපසිද්ධි ඇප් එකේ js/pada-pdf.js, js/pdf-md.js අනුවයි. මෙහි import යොදන්න එපා: කාඩ්පතට මේ ගොනුව එලෙසම ඇතුළත් වේ.
     build({ title, items: [{ q, a, src: [{ n, text, url, note }] }], en }, { onPage(canvas, n), logo }) → { blob, pages }
   ============================================================ */

/* ---------- Markdown → කොටස් ---------- */
const PDF_JUNK = /【[^】]*】|:contentReference\[[^\]]*\](?:\{[^}]*\})?|\[cite(?:_start|_end)?(?::[^\]]*)?\]/g;
// [මූ1] වැනි ලකුණු (src හි ඇති ඒවා), **තද**, *ඇල*, `කේත`, [නම](සබැඳිය), https://… → [[පෙළ, {b, url}], …]
function pdfRuns(t, refs) {
  const out = [], put = (s, st) => { if (s) out.push([s, st]); };
  const plain = (s, b) => {
    s = s.replace(/\\([\\*_#|`>~[\]()-])/g, "$1");
    let at = 0; for (const m of s.matchAll(/https?:\/\/[^\s<>"“”|]+|\[මූ\s*\d+(?:\s*,\s*(?:මූ\s*)?\d+)*\]/g)) {
      let x = m[0]; put(s.slice(at, m.index), { b });
      if (x[0] === "h") { x = x.replace(/[).,;:!?’”'\]]+$/, ""); put(pdfShort(x), { b, url: x }); }
      else for (const y of x.replace(/\s+/g, "\u00a0").split(/(\d+)/)) put(y, { b, url: /^\d+$/.test(y) ? refs && refs[y] : "", ref: 1 });
      at = m.index + x.length;
    }
    put(s.slice(at), { b });
  };
  const em = (s, b) => plain(s.replace(/(^|[\s(“"‘])([*_])([^*_\s](?:[^*_]*[^*_\s])?)\2(?=[\s).,;:”"’?!]|$)/g, "$1$3").replace(/`([^`]*)`/g, "$1"), b);
  const link = /!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)(?:\s+"[^"]*")?\)/g;
  for (const [i, part] of t.replace(/<br\s*\/?>/gi, "\n").split(/\*\*(?=\S)([\s\S]+?)\*\*/).entries()) {
    const b = i % 2; let at = 0;
    for (const m of part.matchAll(link)) { em(part.slice(at, m.index), b); const name = m[1].replace(/\*\*|`/g, "").trim(); put(/^https?:/.test(name) || !name ? pdfShort(m[2]) : name, { b, url: m[2] }); at = m.index + m[0].length; }
    em(part.slice(at), b);
  }
  return out.length ? out : [["", {}]];
}
const pdfFlat = (t) => pdfRuns(t).map((r) => r[0]).join("");
const pdfShort = (u) => { try { return decodeURI(u); } catch { return u; } };
// AI පිළිතුරේ LaTeX (\text{න + අසි} \rightarrow \text{නසි}) → සරල පෙළ
function pdfTex(s) {
  if (!/\\[a-zA-Z([]|\$\$/.test(s)) return s;
  const one = (t) => { t = t.replace(/\\x?(?:long)?(?:right|Right)arrow(?![a-z])|\\(?:to|implies|mapsto)(?![a-zA-Z])/g, " → ").replace(/\\(?:long)?(?:left|Left)arrow(?![a-z])/g, " ← "); for (let i = 0; i < 5; i++) t = t.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2").replace(/\\(?:text|math|operatorname|boxed|underline|overline)[a-z]*\s*\{([^{}]*)\}/g, "$1"); return t.replace(/\\(?:times|cdot)(?![a-zA-Z])/g, "×").replace(/\\[lc]?dots(?![a-zA-Z])/g, "…").replace(/\\[,;:! ]/g, " ").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}]/g, "").replace(/[ \t]+/g, " ").trim(); };
  return s.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, (m, a, b) => "\n" + one(a || b) + "\n").replace(/\\\((.*?)\\\)/g, (m, a) => one(a)).replace(/\$([^$\n]*\\[a-zA-Z][^$\n]*)\$/g, (m, a) => one(a));
}
const PDF_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
function toBlocks(md, refs) {
  const R = (t) => pdfRuns(t.trim(), refs), L = pdfTex(String(md || "").normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u200b\u200c\ufeff]/g, "").replace(/\u00a0/g, " ").replace(PDF_JUNK, "")).split("\n"), B = [];
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(R), tabs = (l) => l && /\S\t+\S/.test(l);
  const depth = (s) => Math.min(3, Math.floor(s.replace(/\t/g, "    ").length / 2)), special = (l) => !l.trim() || /^\s*(#{1,6}\s|>|[-*•●]\s|\d{1,3}[.)]\s|```|\|)/.test(l) || /^\s*([-*_])(\s*\1){2,}\s*$/.test(l) || tabs(l);
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if (!l.trim() || /^\s*```/.test(l)) continue;
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { B.push({ t: "hr" }); continue; }
    if ((m = l.match(/^\s*(#{1,6})\s+(.*?)\s*#*$/))) { B.push({ t: "h", d: m[1].length, text: pdfFlat(m[2]) }); continue; }
    if (/^\s*\|.*\|/.test(l) || (/\|/.test(l) && PDF_SEP.test(L[i + 1] || ""))) { const rows = []; for (; i < L.length && /\|/.test(L[i]); i++) if (!PDF_SEP.test(L[i])) rows.push(cells(L[i])); i--; if (rows.length) B.push({ t: "table", rows }); continue; }
    if (tabs(l) && tabs(L[i + 1])) { const rows = []; for (; i < L.length && tabs(L[i]); i++) rows.push(L[i].split("\t").map(R)); i--; B.push({ t: "table", rows }); continue; }   // පිටුවකින් තෝරා පිටපත් කළ වගුව
    if (/^\s*>/.test(l)) { const q = []; for (; i < L.length && /^\s*>/.test(L[i]); i++) q.push(L[i].replace(/^\s*>\s?/, "")); i--; B.push({ t: "quote", runs: R(q.join("\n")) }); continue; }
    if ((m = l.match(/^(\s*)([-*•●]|\d{1,3}[.)])\s+(.*)$/))) { let t = m[3]; while (i + 1 < L.length && /^\s{2,}\S/.test(L[i + 1]) && !special(L[i + 1])) t += "\n" + L[++i].trim(); B.push({ t: "li", d: depth(m[1]), no: /\d/.test(m[2]) ? m[2] : "", runs: R(t) }); continue; }
    if (/^\s*\*\*[^*]{1,90}\*\*\s*[:：]?\s*$/.test(l)) { B.push({ t: "h", d: 4, text: pdfFlat(l) }); continue; }
    const p = [l.trim()]; while (i + 1 < L.length && !special(L[i + 1]) && !/^\s*\*\*[^*]{1,90}\*\*\s*[:：]?\s*$/.test(L[i + 1])) p.push(L[++i].trim());
    B.push({ t: "p", runs: R(p.join("\n")) });
  }
  return B.filter((b, i) => b.t !== "hr" || (i && i < B.length - 1 && B[i + 1].t !== "h"));
}
/** පිටුවකින් (Gemini, ChatGPT …) තෝරා පිටපත් කළ HTML → Markdown: මාතෘකා, ලැයිස්තු, වගු රැකගැනීමට */
function htmlToMd(html) {
  const doc = new DOMParser().parseFromString(html, "text/html"); doc.querySelectorAll("script,style,button,svg,img,head").forEach((x) => x.remove());
  const line = (n) => [...n.childNodes].map((c) => {
    if (c.nodeType === 3) return c.data.replace(/\s+/g, " "); if (c.nodeType !== 1) return "";
    const g = c.tagName, t = line(c); if (g === "BR") return "\n"; if (/^(B|STRONG)$/.test(g) && t.trim() && !/^H\d$/.test(n.tagName)) return `**${t.trim()}**` + (/\s$/.test(t) ? " " : "");
    if (g === "A" && /^https?:/.test(c.href) && t.trim()) return `[${t.trim()}](${c.href})`; return t;
  }).join("");
  const BL = /^(P|DIV|SECTION|ARTICLE|MAIN|BODY|UL|OL|LI|TABLE|H[1-6]|BLOCKQUOTE|PRE|HR)$/, has = (n) => [...n.children].some((c) => BL.test(c.tagName) || has(c));
  const block = (n, d, pre) => {
    let out = "", txt = ""; const flush = () => { if (txt.trim()) out += pre + txt.trim().replace(/\n/g, "\n" + pre) + "\n\n"; txt = ""; };
    for (const c of n.childNodes) {
      const g = c.nodeType === 1 ? c.tagName : ""; if (!g || (!BL.test(g) && !has(c))) { const w = document.createElement("i"); w.append(c.cloneNode(true)); txt += line(w); continue; }
      flush();
      if (/^H\d$/.test(g)) out += "#".repeat(+g[1]) + " " + line(c).trim() + "\n\n";
      else if (g === "HR") out += "---\n\n";
      else if (g === "TABLE") { const r = [...c.rows].map((x) => "| " + [...x.cells].map((y) => line(y).trim().replace(/\n+/g, "<br>").replace(/\|/g, "\\|")).join(" | ") + " |"); if (r.length) out += [r[0], "|" + " --- |".repeat(c.rows[0].cells.length), ...r.slice(1)].join("\n") + "\n\n"; }
      else if (g === "BLOCKQUOTE") out += block(c, d, "").trim().split("\n").filter(Boolean).map((x) => "> " + x).join("\n") + "\n\n";
      else if (g === "UL" || g === "OL") { let k = c.start || 1; for (const li of c.children) { const s = block(li, d + 1, "").trim().split(/\n+/); out += "  ".repeat(d) + (g === "OL" ? `${k++}. ` : "- ") + s[0] + "\n" + s.slice(1).map((x) => (/^\s*([-*]|\d+\.)\s/.test(x) ? "" : "  ".repeat(d + 1)) + x + "\n").join(""); } out += d ? "" : "\n"; }
      else out += block(c, d, pre);
    }
    flush(); return out;
  };
  return block(doc.body, 0, "").replace(/\n{3,}/g, "\n\n").trim();
}
// "මූලාශ්‍ර" කොටස AI එක ලියා ඇත්නම්: එහි ඇත්තේ අප දුන් [මූN] පමණක් නම්, පොත්ගුලේ නිවැරදි ලැයිස්තුව එතැනට දමයි
function pdfSources(a, src) {
  const all = src || []; if (!all.length) return { a, list: [] };
  const L = a.split("\n"); let cut = -1; L.forEach((l, i) => { if (/^\s*(#{1,6}\s*)?(\*\*)?\s*(\d+[.)]\s*)?(භාවිත\S*\s+(කළ\s+)?)?(මූලාශ්‍ර|Sources|References)\S*\s*(\*\*)?\s*[:：]?\s*(\*\*)?\s*$/i.test(l)) cut = i; });
  const nums = (t) => [...t.matchAll(/\[මූ\s*([\d,\sමූ]+)\]/g)].flatMap((m) => m[1].match(/\d+/g) || []).map(Number), byNum = (n) => all.find((s) => s.n === n);
  if (cut >= 0) { const rest = L.slice(cut + 1), items = rest.filter((l) => /මූ\s*\d+/.test(l)), others = rest.filter((l) => l.trim() && !/මූ\s*\d+|https?:|^\s{2,}|^\s*(---|\|[\s|:-]+\|?$)/.test(l)); if (!items.length || others.length || items.some((l) => !byNum(+l.match(/මූ\s*(\d+)/)[1]))) return { a, list: nums(a).length ? [] : null }; a = L.slice(0, cut).join("\n").replace(/\n\s*([-*_])(\s*\1){2,}\s*$/, ""); const used = new Set([...nums(a), ...items.map((l) => +l.match(/මූ\s*(\d+)/)[1])]); return { a, list: all.filter((s) => used.has(s.n)) }; }
  const used = new Set(nums(a)); return { a, list: used.size ? all.filter((s) => used.has(s.n)) : all, given: !used.size && !all[0].mark };
}

/* ---------- පිටු ඇඳීම ---------- */
const PDF_W = 1240, PDF_H = 1754, PDF_X = 112, PDF_TOP = 104, PDF_BOT = 1754 - 110, PDF_CW = 1240 - 224, PDF_K = 595.28 / 1240;
const PDF_FONT = "'Noto Serif Sinhala', 'Noto Serif', 'Noto Sans Sinhala', 'Iskoola Pota', 'Nirmala UI', 'Sinhala MN', serif";
// ā ī ṃ ñ සහිත රෝමානු වචන: Noto Serif Sinhala හි මේවායේ ලකුණු පිහිටන්නේ වැරදි තැනයි, එබැවින් Noto Serif වලින්
const PDF_ROMAN = /([A-Za-z]*[\u00c0-\u024f\u1e00-\u1eff\u0300-\u036f][A-Za-z\u00c0-\u024f\u1e00-\u1eff\u0300-\u036f]*)/;
const PDF_INK = { text: "#1F1B18", head: "#4A0D1B", mute: "#6A625B", link: "#1A5596", line: "#D9D0C5", fill: "#F6F1E9", gold: "#B9822B" };
const PDF_FONTS = "https://fonts.googleapis.com/css2?family=Noto+Serif+Sinhala:wght@400;700&family=Noto+Serif:wght@400;700&display=swap";
async function pdfFonts() {
  if (!document.querySelector("link[data-pdf-fonts]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = PDF_FONTS; l.dataset.pdfFonts = "1"; await new Promise((ok) => { l.onload = l.onerror = ok; setTimeout(ok, 6000); document.head.append(l); }); }
  const need = ["400", "700"].flatMap((w) => [document.fonts.load(`${w} 25px 'Noto Serif Sinhala'`, "සිංහල ක්‍ර"), document.fonts.load(`${w} 25px 'Noto Serif'`, "aāṃñḷ→")]);
  await Promise.race([Promise.allSettled(need), new Promise((ok) => setTimeout(ok, 9000))]);   // අන්තර්ජාලය නැත්නම් උපාංගයේ සිංහල අකුරු
}
function pdfPainter(onPage, sc, foot) {
  const pages = [], jobs = []; let cv, g, y, pg;
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("si", { granularity: "grapheme" }) : null;
  const clusters = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : s.match(/[^\u0dca-\u0ddf\u200d][\u0dca-\u0ddf\u200d]*(?:\u200d.[\u0dca-\u0ddf]*)*/g) || [s]);
  const font = (px, b, lat) => { g.font = `${b ? 700 : 400} ${px}px ${lat ? "'Noto Serif', " : ""}${PDF_FONT}`; }, wide = (s) => g.measureText(s).width;
  const close = () => {
    if (!cv) return; const c = cv, p = pg; if (onPage) onPage(c, pages.length); cv = null;
    jobs.push(new Promise((ok, no) => c.toBlob((b) => (b ? b.arrayBuffer().then((x) => { p.jpg = new Uint8Array(x); c.width = c.height = 0; ok(); }, no) : no(new Error("canvas"))), "image/jpeg", .86)));
  };
  const page = () => { close(); cv = document.createElement("canvas"); cv.width = Math.round(PDF_W * sc); cv.height = Math.round(PDF_H * sc); g = cv.getContext("2d"); g.scale(sc, sc); g.fillStyle = "#FFF"; g.fillRect(0, 0, PDF_W, PDF_H); g.textBaseline = "alphabetic"; pg = { w: cv.width, h: cv.height, text: [], links: [], nums: [] }; pages.push(pg); y = PDF_TOP; line([{ s: foot, st: {} }], PDF_X, PDF_H - 62, 19, PDF_INK.mute); };
  const need = (h) => { if (y + h > PDF_BOT && y > PDF_TOP) page(); };
  // පේළිවලට කැඩීම → [[{ s, st, w }], …]
  function wrap(runs, px, width, bold) {
    const out = [[]]; let x = 0;
    const put = (s, st, w) => { const l = out[out.length - 1], p = l[l.length - 1]; if (p && p.st === st) { p.s += s; p.w += w; } else l.push({ s, st, w }); x += w; }, nl = () => { out.push([]); x = 0; };
    // විරාම ලකුණක් හෝ [මූ1] වැනි කොටස් කිහිපයක් වෙන් පේළිවලට නොයන සේ, හිස් තැනින් හිස් තැනට ගනී
    const words = [[]]; for (const [t, st] of runs) for (const tok of t.split(/(\n|[ \t]+)/)) { if (!tok) continue; if (/^[\n \t]/.test(tok)) words.push([[tok, st]], []); else for (const [i, q] of tok.split(PDF_ROMAN).entries()) if (q) words[words.length - 1].push([q, i % 2 ? { ...st, lat: 1 } : st]); }
    for (const w of words) {
      if (!w.length) continue; if (w[0][0] === "\n") { nl(); continue; }
      const ms = w.map(([s, st]) => { font(px, bold || st.b, st.lat); return wide(s); }), sum = ms.reduce((a, b) => a + b, 0);
      if (/^[ \t]/.test(w[0][0])) { if (x > 0) put(" ", w[0][1], (font(px, bold || w[0][1].b), wide(" "))); continue; }
      if (x + sum > width && x > 0) nl();
      if (sum <= width) { w.forEach(([s, st], i) => put(s, st, ms[i])); continue; }
      for (const [s, st] of w) { font(px, bold || st.b, st.lat); let cur = ""; for (const c of clusters(s)) { if ((cur || x) && x + wide(cur + c) > width) { if (cur) put(cur, st, wide(cur)); nl(); cur = c; } else cur += c; } if (cur) put(cur, st, wide(cur)); }   // පේළියකට වඩා දිගු වචනය
    }
    for (const l of out) while (l.length && !l[l.length - 1].s.trim()) l.pop();
    return out;
  }
  function line(l, x, base, px, color, bold) {
    for (const r of l) {
      font(px, bold || r.st.b, r.st.lat); const w = wide(r.s); g.fillStyle = r.st.url ? PDF_INK.link : r.st.ref ? PDF_INK.mute : color || PDF_INK.text; g.fillText(r.s, x, base);
      let at = ""; for (const t of r.s.match(/\S+\s*|\s+/g) || []) { const a = wide(at); at += t; if (t.trim()) pg.text.push([t, x + a, base, px, wide(at) - a]); }
      if (r.st.url) pg.links.push([x, base - px * 1.05, w, px * 1.5, r.st.url]);
      x += w;
    }
    pg.text.push(["\n"]); return x;
  }
  function para(runs, o) {
    o = { px: 27, lh: 1.7, x: PDF_X, w: PDF_CW, after: 14, ...o }; const h = o.px * o.lh, ls = wrap(runs, o.px, o.w, o.bold);
    ls.forEach((l, i) => {
      const left = ls.length - i, room = Math.floor((PDF_BOT - y) / h); if (!room || (!i && left > 1 && room < 2) || (left === 2 && room === 1 && i > 1)) page();   // තනි පේළියක් වෙන් නොවේ
      if (o.mark && !i) { if (o.mark === "•") { g.fillStyle = PDF_INK.head; g.beginPath(); g.arc(o.x - 22, y + h * .53, 4.6, 0, 7); g.fill(); pg.text.push(["• ", o.x - 28, y + h * .7, o.px, 12]); } else { font(o.px, 1); g.fillStyle = PDF_INK.head; const w = wide(o.mark); g.fillText(o.mark, o.x - 12 - w, y + h * .7); pg.text.push([o.mark + " ", o.x - 12 - w, y + h * .7, o.px, w + 8]); } }
      if (o.bar) { const a = i ? 0 : 10, b = left > 1 ? 1 : 10; g.fillStyle = PDF_INK.fill; g.fillRect(o.x - 30, y - a, o.w + 30, h + a + b); g.fillStyle = PDF_INK.gold; g.fillRect(o.x - 30, y - a, 5, h + a + b); }
      line(l, o.x, y + h * .7, o.px, o.color, o.bold); y += h;
    });
    y += o.after;
  }
  const rule = (c, h) => { g.fillStyle = c; g.fillRect(PDF_X, y, PDF_CW, h); y += h; };
  const head = (text, px, before, after, keep) => { if (y > PDF_TOP) y += before; need(px * 1.6 * 2 + keep); para([[text, {}]], { px, lh: 1.58, bold: 1, color: PDF_INK.head, after }); };
  function table(rows) {
    const n = Math.max(...rows.map((r) => r.length)), pad = 14; rows = rows.map((r) => Array.from({ length: n }, (_, i) => r[i] || [["", {}]]));
    let px = n > 5 ? 20 : 23, min, max; const inner = PDF_CW - pad * 2 * n;
    for (;;) { min = Array(n).fill(30); max = Array(n).fill(30); rows.forEach((r, k) => r.forEach((c, i) => { for (const [t, st] of c) { font(px, !k || st.b); for (const w of t.split(/\s+/)) min[i] = Math.max(min[i], wide(w) + 2); } font(px, !k); for (const q of c.map((z) => z[0]).join("").split("\n")) max[i] = Math.max(max[i], wide(q) + 6); })); if (min.reduce((a, b) => a + b) <= inner || px <= 16) break; px--; }
    const sm = min.reduce((a, b) => a + b), sx = max.reduce((a, b) => a + b); let ws;
    if (sm > inner) ws = min.map((x) => x * inner / sm); else if (sx <= inner) ws = max.map((x) => x * inner / sx); else { const c = max.map((x, i) => Math.sqrt(x) * Math.sqrt(Math.max(0, x - min[i]))), sc2 = c.reduce((a, b) => a + b) || 1; ws = min.map((x, i) => x + (inner - sm) * c[i] / sc2); }
    const h = px * 1.66;
    const row = (r, k) => {
      const ls = r.map((c, i) => wrap(c, px, ws[i], !k)), m = Math.max(...ls.map((l) => l.length)), tall = m * h + 16; let at = 0;
      const last = k > 1 && k === rows.length - 2 ? Math.max(...rows[k + 1].map((c, i) => wrap(c, px, ws[i]).length)) * h + 16 : 0;   // අවසාන පේළිය තනිව ඊළඟ පිටුවට නොයයි
      if (y + tall + last > PDF_BOT && tall + last < (PDF_BOT - PDF_TOP) * .6) { page(); if (k) row(rows[0], 0); }
      while (at < m) {
        let q = Math.min(m - at, Math.floor((PDF_BOT - y - 16) / h)); if (q < 1) { page(); if (k) row(rows[0], 0); continue; }
        const H = q * h + 16; let x = PDF_X; ws.forEach((w, i) => { const cw = w + pad * 2; if (!k) { g.fillStyle = PDF_INK.fill; g.fillRect(x, y, cw, H); } g.strokeStyle = PDF_INK.line; g.lineWidth = 1.5; g.strokeRect(x, y, cw, H); for (let j = 0; j < q; j++) if (ls[i][at + j]) line(ls[i][at + j], x + pad, y + 8 + j * h + h * .7, px, k ? "" : PDF_INK.head, !k); x += cw; }); y += H; at += q; if (at < m) { page(); if (k) row(rows[0], 0); }
      }
    };
    if (y > PDF_TOP) y += 4; need(h * 4); rows.forEach(row); y += 22;
  }
  const draw = {
    hr: () => { need(50); y += 10; rule(PDF_INK.line, 1.5); y += 20; },
    h: (b) => (b.d < 3 ? head(b.text, 32, 20, 10, 90) : b.d === 3 ? head(b.text, 29, 14, 8, 80) : head(b.text, 27.5, 8, 6, 70)),
    p: (b) => para(b.runs), quote: (b) => { y += 10; para(b.runs, { x: PDF_X + 30, w: PDF_CW - 30, bar: 1, after: 30 }); },
    li: (b) => { const x = PDF_X + 48 + b.d * 40; para(b.runs, { x, w: PDF_X + PDF_CW - x, mark: b.no || "•", after: 7 }); },
    table: (b) => table(b.rows)
  };
  return { pages, page, close, need, para, rule, head, draw, wrap, line, jobs, font, wide, move: (d) => { y += d; }, get y() { return y; }, set y(v) { y = v; }, get g() { return g; }, get pg() { return pg; }, settle: () => Promise.all(jobs.splice(0)) };
}
function pdfWheel(g, x, y, r) { g.save(); g.translate(x, y); g.scale(r / 12, r / 12); g.strokeStyle = PDF_INK.gold; g.lineWidth = 1.7; g.lineCap = "round"; g.stroke(new Path2D("M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0")); g.restore(); }

/* ---------- PDF ගොනුව ---------- */
// නොපෙනෙන පෙළට හිස් අකුරක් පමණක් ඇති ඉතා කුඩා font එකක් (zlib, base64) සහ සියලු අකුරු එයට යොමු කරන සිතියම
const PDF_BLANK = "eNqFUT1LA0EQfXt3xhg0Whhbr7CwMAZErARJJLUQW0E38Uwgd0nMh2gjFkEEEe38Exb+ATsLEVEL/4Ag6A+IrfHt3qmXCPpgZt+bmd2Z3YUAEMMBTNgrq6m57M3yJSCmGd0oeLKGYTSoz6jni+7eFjTEnXIlR24mH2bj5Be0hRID5iFuyV9oUyWvuSs6uv6ILuJWCzLYf620J3dr7GtQR6ntivSc+3xim/qR+qpWbTSZJwzV34aalTZxcny6Prr4DtN8U9nXtZ3z8BpAn+y3o2h/PJF0fiI9EDpifGsD/TBFh68wAAv/o+f0JUJPb/szmG0x01dvhybze6tbj9MLvVqqgt7S2u52fd99/nUP6N/cD+KC835NY2CQSgQvI/ivPrdCNRFEMaKy1hAjMSQCbiCOyYCrV00G3ArVRDCGVMaVlXLOKbZcWc9nsmmtkYELiQrKyMFBES2t68gzk0U6lA9u/gc+Acx0S5E=";
const PDF_MAP = "eNrtwgEJAAAAAqD6fzpoh2gaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgBsA/wAQ";
async function pdfFile(pages, title) {
  const enc = new TextEncoder(), parts = [], off = [0]; let len = 0;
  const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; }, bin = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const obj = (n, body) => { off[n] = len; put(`${n} 0 obj\n`); body(); put("\nendobj\n"); }, n2 = (v) => +v.toFixed(2), hex = (s) => { let o = ""; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(4, "0"); return o.toUpperCase(); };
  const stream = (n, dict, u) => obj(n, () => { put(`<< ${dict} /Length ${u.length} >>\nstream\n`); put(u); put("\nendstream"); });
  const zip = async (s) => { const u = enc.encode(s); if (typeof CompressionStream === "undefined") return ["", u]; try { return ["/Filter /FlateDecode", new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer())]; } catch { return ["", u]; } };
  const Y = (v) => n2(841.89 - v * PDF_K), P = (i) => 11 + i * 3; let next = P(pages.length);
  put("%PDF-1.5\n"); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, () => put("<< /Type /Catalog /Pages 2 0 R /Lang (si) /ViewerPreferences << /DisplayDocTitle true >> >>"));
  obj(2, () => put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => P(i) + " 0 R").join(" ")}] >>`));
  obj(3, () => put(`<< /Title <FEFF${hex(title)}> /Producer <FEFF${hex("බෞද්ධ ධර්ම පුස්තකාලය")}> >>`));
  obj(4, () => put("<< /Type /Font /Subtype /Type0 /BaseFont /BEABlank /Encoding /Identity-H /DescendantFonts [5 0 R] /ToUnicode 8 0 R >>"));
  obj(5, () => put("<< /Type /Font /Subtype /CIDFontType2 /BaseFont /BEABlank /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor 6 0 R /DW 500 /CIDToGIDMap 9 0 R >>"));
  obj(6, () => put("<< /Type /FontDescriptor /FontName /BEABlank /Flags 4 /FontBBox [0 -300 500 900] /ItalicAngle 0 /Ascent 900 /Descent -300 /CapHeight 700 /StemV 80 /FontFile2 7 0 R >>"));
  stream(7, "/Filter /FlateDecode /Length1 688", bin(PDF_BLANK));
  stream(8, "", enc.encode("/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n1 beginbfrange\n<0000> <FFFF> <0000>\nendbfrange\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend"));
  stream(9, "/Filter /FlateDecode", bin(PDF_MAP));
  obj(10, () => put("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"));
  for (const [i, p] of pages.entries()) {
    const n = P(i), links = p.links.map((l) => [next++, l]);
    const nums = [...p.nums.map(([t, x, b, px]) => [String(t), x, b, px]), [`${i + 1} / ${pages.length}`, PDF_X + PDF_CW, PDF_H - 62, 19]];
    const hw = (t) => [...t].reduce((a, c) => a + (/\d/.test(c) ? .556 : .278), 0);
    const ops = ["q 595.28 0 0 841.89 0 0 cm /I Do Q", "BT 3 Tr"]; let size = 0; for (const t of p.text) if (t[0] !== "\n") { if (t[3] !== size) ops.push(`/F ${n2((size = t[3]) * PDF_K)} Tf`); ops.push(`${n2(t[4] / (t[0].length * t[3] * .5) * 100)} Tz 1 0 0 1 ${n2(t[1] * PDF_K)} ${Y(t[2])} Tm <${hex(t[0])}> Tj`); }
    ops.push("ET", "BT 0 Tr 100 Tz 0.42 0.38 0.36 rg"); for (const [t, x, b, px] of nums) ops.push(`/N ${n2(px * PDF_K)} Tf 1 0 0 1 ${n2((x - hw(t) * px) * PDF_K)} ${Y(b)} Tm (${t}) Tj`); ops.push("ET");
    obj(n, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /I ${n + 1} 0 R >> /Font << /F 4 0 R /N 10 0 R >> >> /Contents ${n + 2} 0 R${links.length ? ` /Annots [${links.map((l) => l[0] + " 0 R").join(" ")}]` : ""} >>`));
    stream(n + 1, `/Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, p.jpg); p.jpg = null;
    const [f, u] = await zip(ops.join("\n")); stream(n + 2, f, u);
    for (const [k, [x, t, w, h, url]] of links) { const to = typeof url === "number" ? `/Dest [${P(url)} 0 R /FitH 842]` : `/A << /S /URI /URI (${encodeURI(pdfShort(url)).replace(/[\\()]/g, (c) => "\\" + c)}) >>`; obj(k, () => put(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${n2(x * PDF_K)} ${Y(t + h)} ${n2((x + w) * PDF_K)} ${Y(t)}] ${to} >>`)); }
  }
  const x = len; put(`xref\n0 ${next}\n0000000000 65535 f \n` + off.slice(1).map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")); put(`trailer\n<< /Size ${next} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

/* ---------- ලේඛනය ---------- */
// \u200d ඉවත් කරන්නේ Chrome එය ගොනු නමේ "_" කරන නිසා
const pdfName = (t) => (String(t).normalize("NFC").replace(/\u200d/g, "").replace(/[\\/:*?"<>|%~\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60).replace(/[\s.]+$/, "") || "pothgula") + ".pdf";
async function build(doc, o = {}) {
  await pdfFonts();
  const T = (si, e) => (doc.en ? e : si), items = doc.items.filter((x) => String(x.a || "").trim()), many = items.length > 1, size = items.reduce((a, x) => a + x.a.length, 0);
  const d = new Date(), date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`, title = (doc.title || "").trim() || (many ? T("ප්‍රශ්න හා පිළිතුරු", "Questions and answers") : (items[0].q || "").trim() || T("පිළිතුර", "Answer"));
  const D = pdfPainter(o.onPage, size > 60000 ? 1.15 : 1.4, T("AI පිළිතුරකි; වැරදි තිබිය හැක, පොත් සමඟ සසඳා බලන්න · buddhistapps.vercel.app", "AI answer, may contain mistakes: check it against the books · buddhistapps.vercel.app")); D.page();
  pdfWheel(D.g, PDF_X - 4, 74, 24); D.font(21, 1); D.g.fillStyle = PDF_INK.head; D.line([{ s: T("බෞද්ධ ධර්ම පුස්තකාලය · පොත්ගුල", "Buddhist Dhamma Library"), st: {} }], PDF_X + 54, 105, 21, PDF_INK.head, 1); D.font(20, 0); D.line([{ s: date, st: {} }], PDF_X + PDF_CW - D.wide(date), 105, 20, PDF_INK.mute);
  D.y = 138; D.rule(PDF_INK.gold, 3); D.move(26); D.para([[title, {}]], { px: title.length > 110 ? 33 : 41, lh: 1.52, bold: 1, color: PDF_INK.head, after: many ? 20 : 24 });
  const toc = [];
  if (many) { for (const [i, x] of items.entries()) { const ls = D.wrap([[(x.q || "").trim() || title, {}]], 25, PDF_CW - 150); D.need(44 * ls.length); toc.push([D.pg, D.y + 44 * (ls.length - 1) + 31, D.y, ls.length]); D.font(25, 1); D.line([{ s: `${i + 1}.`, st: {} }], PDF_X, D.y + 31, 25, PDF_INK.head, 1); for (const l of ls) { D.line(l, PDF_X + 52, D.y + 31, 25, PDF_INK.text); D.move(44); } } D.move(14); }
  for (const [i, x] of items.entries()) {
    const q = (x.q || "").trim() || (many ? `${T("ප්‍රශ්නය", "Question")} ${i + 1}` : title), s = pdfSources(x.a.normalize("NFC").replace(/\r\n?/g, "\n"), x.src), refs = Object.fromEntries((x.src || []).map((z) => [z.n, z.url]));
    if (many) { if (D.y > PDF_TOP) { D.move(26); D.need(420); } if (D.y > PDF_TOP) { D.rule(PDF_INK.gold, 2); D.move(16); } toc[i].push(D.pages.length - 1); D.para([[`${i + 1}. ${q}`, {}]], { px: 34, lh: 1.56, bold: 1, color: PDF_INK.head, after: 16 }); }
    const B = toBlocks(s.a, refs), same = (t) => t.replace(/[\s?*.:。]+/g, "").replace(/^ප්‍රශ්නය/, ""); while (B[0] && B[0].t === "h" && same(B[0].text) === same(q)) B.shift();   // ප්‍රශ්නය දෙවරක් නොපෙන්වයි
    for (const [j, b] of B.entries()) { if (j && B[j - 1].t === "li" && b.t !== "li") D.move(8); if (b.t === "p" && B[j + 1] && /[:：]$/.test(b.runs.map((r) => r[0]).join("").trim())) D.need(170); D.draw[b.t](b); await D.settle(); }
    if (s.list && s.list.length) {
      D.head(s.given ? T("මේ ප්‍රශ්නයට දුන් පොත් කොටස්", "Book passages given for this question") : T("මූලාශ්‍ර", "Sources"), 28, 18, 8, 80);
      for (const z of s.list) { const k = z.mark || `[මූ${z.n}]`; D.para([[k + " ", { b: 1 }], [z.text, {}], ...(z.note ? [[` (${z.note})`, { ref: 1 }]] : []), ...(z.url ? [["\n" + pdfShort(z.url), { url: z.url }]] : [])], { px: 23, lh: 1.64, after: 10 }); await D.settle(); }
    }
  }
  for (const t of toc) { t[0].nums.push([t[4] + 1, PDF_X + PDF_CW, t[1], 22]); t[0].links.push([PDF_X, t[2], PDF_CW, 44 * t[3], t[4]]); }
  D.close(); await D.settle();
  return { blob: await pdfFile(D.pages, title), pages: D.pages.length, title, name: pdfName(title) };
}
export { build, htmlToMd, toBlocks, pdfName };
