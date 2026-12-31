/* ============================================================
   api/library.js — library.html සඳහා සෙවීම සහ පිටු කියවීම
   GET /api/library?q=හේතු ප්‍රත්‍යය[&b=matika | &g=කාණ්ඩය හෝ ෆෝල්ඩරය][&o=20]   සෙවීම
   GET /api/library?a=ප්‍රශ්නය[&b= | &g=]                  ප්‍රශ්නයකට ගැළපෙන කොටස් (AI එකකට දීමට)
   GET /api/library?w=ධම්ම                                ශබ්දකෝෂ අරුත
   GET /api/library?b=matika&p=60                        පිටුවක්
   GET /api/library?b=matika&toc=1                       පටුන
   කියවීමට පමණයි; ප්‍රශ්න ගබඩා නොකරයි.
   ============================================================ */
import "./_books.js";
import { ask, getMeta, getToc, lookup, printedToPdf, readPages, search } from "../library-core.js";

export default async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ error: "GET only" }); }
  const url = new URL(req.url, "http://x"), g = (k) => url.searchParams.get(k) || "";
  const q = g("q").trim(), b = g("b");
  try {
    if (b && !(await getMeta(b))) return res.status(404).json({ error: "book not found" });
    let out;
    if (q) out = await search(q, { book: b || undefined, group: g("g") || undefined, limit: 20, offset: Math.max(0, parseInt(g("o"), 10) || 0) });
    else if (g("a").trim()) out = await ask(g("a").trim(), { book: b || undefined, group: g("g") || undefined });
    else if (g("w")) out = await lookup(g("w"), { limit: 6 });
    else if (b && g("toc")) out = { toc: await getToc(b) };
    else if (b && g("pp")) out = { page: await printedToPdf(b, g("pp")) };
    else if (b) { const r = await readPages(b, Math.max(1, parseInt(g("p"), 10) || 1)); out = { page: r.pages[0], of: r.meta.pages }; }
    else return res.status(400).json({ error: "q, a or b is required" });
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
    return res.status(200).json(out);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "library error" });
  }
}
