/* books-data/ කියවීම (server පැත්ත). ගොනු ලැයිස්තුව මෙසේ පැහැදිලිව ලියා ඇත්තේ
   Vercel විසින් ඒවා function එකට ඇතුළත් කරගැනීමටයි. අලුත් පොතක් එක් කරන විට මෙහි පේළියක් එක් කරන්න. */
import { readFile } from "node:fs/promises";
import { SITE, setLoader } from "../library-core.js";

const FILES = {
  "index.json": new URL("../books-data/index.json", import.meta.url),
  "matika.json": new URL("../books-data/matika.json", import.meta.url),
  "cittaveeti.json": new URL("../books-data/cittaveeti.json", import.meta.url),
  "dhatukata.json": new URL("../books-data/dhatukata.json", import.meta.url),
  "patthanathree.json": new URL("../books-data/patthanathree.json", import.meta.url),
  "patthanaa.json": new URL("../books-data/patthanaa.json", import.meta.url),
  "patthanas.json": new URL("../books-data/patthanas.json", import.meta.url),
  "patthanamps.json": new URL("../books-data/patthanamps.json", import.meta.url),
  "abhidharmaya.json": new URL("../books-data/abhidharmaya.json", import.meta.url),
  "kaccayana-viggaha.json": new URL("../books-data/kaccayana-viggaha.json", import.meta.url),
  "sandehavighatani.json": new URL("../books-data/sandehavighatani.json", import.meta.url),
  "tatvadipika.json": new URL("../books-data/tatvadipika.json", import.meta.url),
  "balavatara-puccha.json": new URL("../books-data/balavatara-puccha.json", import.meta.url),
  "kaccayana-shadakara.json": new URL("../books-data/kaccayana-shadakara.json", import.meta.url),
  "saddasaratthajalini.json": new URL("../books-data/saddasaratthajalini.json", import.meta.url),
  "nipataratanakara.json": new URL("../books-data/nipataratanakara.json", import.meta.url),
  "pada-sambandhaya.json": new URL("../books-data/pada-sambandhaya.json", import.meta.url),
  "abhidhana-suci.json": new URL("../books-data/abhidhana-suci.json", import.meta.url),
  "abhidhana-vocabulary.json": new URL("../books-data/abhidhana-vocabulary.json", import.meta.url),
  "dhatvattha.json": new URL("../books-data/dhatvattha.json", import.meta.url),
  "dhatupatha.json": new URL("../books-data/dhatupatha.json", import.meta.url),
  "amara-sabdavali.json": new URL("../books-data/amara-sabdavali.json", import.meta.url),
  "padyavabodhini.json": new URL("../books-data/padyavabodhini.json", import.meta.url)
};

setLoader(async (name) => {
  if (FILES[name]) {
    try { return JSON.parse(await readFile(FILES[name], "utf8")); }
    catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  // function එක තුළ ගොනුව නැත්නම් අඩවියෙන්ම (static) ගනියි
  const host = process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : SITE;
  for (const base of new Set([host, SITE])) {
    const r = await fetch(`${base}/books-data/${name}`).catch(() => null);
    if (r && r.ok && /json/.test(r.headers.get("content-type") || "")) return r.json();
  }
  throw new Error("books-data/" + name + " not found");
});
