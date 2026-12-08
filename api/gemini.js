/* ============================================================
   api/gemini.js — Vercel serverless function (Gemini proxy)
   ------------------------------------------------------------
   Gemini API key එක browser එකට කිසිදා නොයයි.
   Vercel → Project → Settings → Environment Variables තුළ
   GEMINI_API_KEY ලෙස key එක ඇතුළත් කරන්න.

   භාවිතය (browser එකේ සිට):
     const r = await fetch("/api/gemini", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ prompt: "අභිධර්මය යනු කුමක්ද?" })
     });
     const { text } = await r.json();

   සැ.යු: GitHub Pages මත මෙම function එක ධාවනය නොවේ;
   buddhistapps.vercel.app මත පමණක් ක්‍රියා කරයි.
   ============================================================ */

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_PROMPT_CHARS = 4000;

const SYSTEM_PROMPT =
  "ඔබ බෞද්ධ ධර්මය, අභිධර්මය, පාලි භාෂාව සහ විනය පිළිබඳ " +
  "අධ්‍යාපනික සහායකයෙකි. පරිශීලකයා අසන භාෂාවෙන්ම (සාමාන්‍යයෙන් සිංහලෙන්) " +
  "සරලව, ගෞරවාන්විතව පිළිතුරු දෙන්න. නොදන්නා දෙයක් නම් එය අවංකව පවසන්න.";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "POST only" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const prompt = String((body && body.prompt) || "").trim();
  if (!prompt) return res.status(400).json({ error: "prompt is required" });
  if (prompt.length > MAX_PROMPT_CHARS) {
    return res.status(413).json({ error: "prompt too long" });
  }

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await r.json();
    if (!r.ok) {
      return res.status(502).json({ error: (data.error && data.error.message) || "Gemini error" });
    }
    const text = (data.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("");
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach Gemini" });
  }
}
