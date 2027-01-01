/* library_pdf: AI ඇප් එක තුළ පෙනෙන PDF කාඩ්පත (MCP Apps). කාඩ්පත: api/_card.html; PDF සාදන කේතය: answer-pdf.js (පිටුවේත් එයමයි).
   PDF එක සෑදෙන්නේ පරිශීලකයාගේ උපාංගයේය; මෙහි කිසිවක් ගබඩා නොවේ. මෙහි කෙරෙන්නේ මූලාශ්‍ර id වලට පොත, පිටුව සහ සබැඳිය දීම පමණි. */
import { readFile } from "node:fs/promises";
import { SITE, cite, getMeta, readPages, readUrl } from "../library-core.js";

export const URI = "ui://bea-library/pdf-v1.html";
const MIME = "text/html;profile=mcp-app", FONTS = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"], MAX = 60000;
const KIT = new URL("../answer-pdf.js", import.meta.url), CARD = new URL("./_card.html", import.meta.url);
export const resource = { uri: URI, name: "bea-library-pdf", title: "පොත්ගුල PDF", description: "Builds a PDF of an answer with its sources", mimeType: MIME };
let html = "";
export async function read() {
  if (!html) { const [card, kit] = await Promise.all([readFile(CARD, "utf8"), readFile(KIT, "utf8")]); html = card.replace("@@SITE@@", SITE).replace("/*@@KIT@@*/", () => kit.replace(/\nexport \{[^}]*\};\s*$/, "\n").replace(/<\/script/gi, "<\\/script")); }
  return { contents: [{ uri: URI, mimeType: MIME, text: html, _meta: { ui: { csp: { resourceDomains: FONTS }, prefersBorder: false }, "openai/widgetCSP": { resource_domains: FONTS, connect_domains: [], redirect_domains: [SITE] } } }] };
}
export async function make(a, bad) {
  const items = Array.isArray(a.items) ? a.items : []; if (!items.length || items.length > 20) bad('"items" must have 1 to 20 questions with answers');
  let n = 0; const sources = [];
  for (const x of items) {
    if (!x || typeof x.question !== "string" || typeof x.answer !== "string" || !x.question.trim() || !x.answer.trim()) bad('each item needs "question" and "answer" as text');
    n += x.question.length + x.answer.length; if (n > MAX) bad(`the text is too long (at most ${MAX} characters in one PDF); make several PDFs`);
    const ids = Array.isArray(x.sources) ? [...new Set(x.sources.map(String))] : []; if (ids.length > 40) bad("at most 40 sources for one answer");
    const list = [];
    for (const s of ids) {
      const [, id, k] = s.trim().match(/^([a-z0-9-]+):(\d+)$/) || [], m = id && await getMeta(id); if (!m || m.file || +k < 1 || +k > m.pages) bad(`source “${s.slice(0, 60)}” was not found; use ids from search, e.g. "matika:60"`);
      const pg = (await readPages(id, +k)).pages[0]; list.push({ n: list.length + 1, mark: `${list.length + 1}.`, text: cite(m, pg), url: readUrl(m, +k), note: [m.note, m.ocr && "ස්කෑන් කළ පෙළ"].filter(Boolean).join("; ") });
    }
    sources.push(list);
  }
  return { content: [{ type: "text", text: `The PDF card is ready. If the user's app shows it, they press the button on the card to save the PDF. Tell them that in one short line and do not repeat the answer. If they see no card, do not make the PDF with Python or another tool, which breaks Sinhala letters. Instead tell them: copy the answer with its copy button, open ${SITE}/library?a#pdf , paste it there and press “PDF බාගන්න”. For that the full answer must be in the chat, so write it out if it is not. You cannot see whether the file was saved, so do not say that it was.` }], structuredContent: { sources } };
}
