/* books-data/ කියවීම (server පැත්ත). ගොනු ලැයිස්තුව මෙසේ පැහැදිලිව ලියා ඇත්තේ
   Vercel විසින් ඒවා function එකට ඇතුළත් කරගැනීමටයි. ලැයිස්තුව ලියන්නේ books-data/build-index.mjs; අතින් වෙනස් නොකරන්න. */
import { open, readFile } from "node:fs/promises";
import { SITE, setLoader } from "../library-core.js";

const FILES = {
  "index.json": new URL("../books-data/index.json", import.meta.url),
  "matika.json": new URL("../books-data/matika.json", import.meta.url),
  "idx/matika.bin": new URL("../books-data/idx/matika.bin", import.meta.url),
  "cittaveeti.json": new URL("../books-data/cittaveeti.json", import.meta.url),
  "idx/cittaveeti.bin": new URL("../books-data/idx/cittaveeti.bin", import.meta.url),
  "dhatukata.json": new URL("../books-data/dhatukata.json", import.meta.url),
  "idx/dhatukata.bin": new URL("../books-data/idx/dhatukata.bin", import.meta.url),
  "patthanathree.json": new URL("../books-data/patthanathree.json", import.meta.url),
  "idx/patthanathree.bin": new URL("../books-data/idx/patthanathree.bin", import.meta.url),
  "patthanaa.json": new URL("../books-data/patthanaa.json", import.meta.url),
  "idx/patthanaa.bin": new URL("../books-data/idx/patthanaa.bin", import.meta.url),
  "patthanas.json": new URL("../books-data/patthanas.json", import.meta.url),
  "idx/patthanas.bin": new URL("../books-data/idx/patthanas.bin", import.meta.url),
  "patthanamps.json": new URL("../books-data/patthanamps.json", import.meta.url),
  "idx/patthanamps.bin": new URL("../books-data/idx/patthanamps.bin", import.meta.url),
  "abhidharmaya.json": new URL("../books-data/abhidharmaya.json", import.meta.url),
  "idx/abhidharmaya.bin": new URL("../books-data/idx/abhidharmaya.bin", import.meta.url),
  "kaccayana-viggaha.json": new URL("../books-data/kaccayana-viggaha.json", import.meta.url),
  "idx/kaccayana-viggaha.bin": new URL("../books-data/idx/kaccayana-viggaha.bin", import.meta.url),
  "sandehavighatani.json": new URL("../books-data/sandehavighatani.json", import.meta.url),
  "idx/sandehavighatani.bin": new URL("../books-data/idx/sandehavighatani.bin", import.meta.url),
  "tatvadipika.json": new URL("../books-data/tatvadipika.json", import.meta.url),
  "idx/tatvadipika.bin": new URL("../books-data/idx/tatvadipika.bin", import.meta.url),
  "balavatara-puccha.json": new URL("../books-data/balavatara-puccha.json", import.meta.url),
  "idx/balavatara-puccha.bin": new URL("../books-data/idx/balavatara-puccha.bin", import.meta.url),
  "kaccayana-shadakara.json": new URL("../books-data/kaccayana-shadakara.json", import.meta.url),
  "idx/kaccayana-shadakara.bin": new URL("../books-data/idx/kaccayana-shadakara.bin", import.meta.url),
  "saddasaratthajalini.json": new URL("../books-data/saddasaratthajalini.json", import.meta.url),
  "idx/saddasaratthajalini.bin": new URL("../books-data/idx/saddasaratthajalini.bin", import.meta.url),
  "nipataratanakara.json": new URL("../books-data/nipataratanakara.json", import.meta.url),
  "idx/nipataratanakara.bin": new URL("../books-data/idx/nipataratanakara.bin", import.meta.url),
  "pada-sambandhaya.json": new URL("../books-data/pada-sambandhaya.json", import.meta.url),
  "idx/pada-sambandhaya.bin": new URL("../books-data/idx/pada-sambandhaya.bin", import.meta.url),
  "abhidhana-suci.json": new URL("../books-data/abhidhana-suci.json", import.meta.url),
  "idx/abhidhana-suci.bin": new URL("../books-data/idx/abhidhana-suci.bin", import.meta.url),
  "abhidhana-vocabulary.json": new URL("../books-data/abhidhana-vocabulary.json", import.meta.url),
  "idx/abhidhana-vocabulary.bin": new URL("../books-data/idx/abhidhana-vocabulary.bin", import.meta.url),
  "dhatvattha.json": new URL("../books-data/dhatvattha.json", import.meta.url),
  "idx/dhatvattha.bin": new URL("../books-data/idx/dhatvattha.bin", import.meta.url),
  "dhatupatha.json": new URL("../books-data/dhatupatha.json", import.meta.url),
  "idx/dhatupatha.bin": new URL("../books-data/idx/dhatupatha.bin", import.meta.url),
  "amara-sabdavali.json": new URL("../books-data/amara-sabdavali.json", import.meta.url),
  "idx/amara-sabdavali.bin": new URL("../books-data/idx/amara-sabdavali.bin", import.meta.url),
  "padyavabodhini.json": new URL("../books-data/padyavabodhini.json", import.meta.url),
  "idx/padyavabodhini.bin": new URL("../books-data/idx/padyavabodhini.bin", import.meta.url),
  "pansiya-panas-jathaka.json": new URL("../books-data/pansiya-panas-jathaka.json", import.meta.url),
  "idx/pansiya-panas-jathaka.bin": new URL("../books-data/idx/pansiya-panas-jathaka.bin", import.meta.url),
  "dhammapada.json": new URL("../books-data/dhammapada.json", import.meta.url),
  "idx/dhammapada.bin": new URL("../books-data/idx/dhammapada.bin", import.meta.url),
  "mahavanshaya.json": new URL("../books-data/mahavanshaya.json", import.meta.url),
  "idx/mahavanshaya.bin": new URL("../books-data/idx/mahavanshaya.bin", import.meta.url),
  "dipavanshaya.json": new URL("../books-data/dipavanshaya.json", import.meta.url),
  "idx/dipavanshaya.bin": new URL("../books-data/idx/dipavanshaya.bin", import.meta.url),
  "sampinditha-mahanidanaya.json": new URL("../books-data/sampinditha-mahanidanaya.json", import.meta.url),
  "idx/sampinditha-mahanidanaya.bin": new URL("../books-data/idx/sampinditha-mahanidanaya.bin", import.meta.url),
  "buddha-charithaya.json": new URL("../books-data/buddha-charithaya.json", import.meta.url),
  "idx/buddha-charithaya.bin": new URL("../books-data/idx/buddha-charithaya.bin", import.meta.url),
  "satipattana-vipassana.json": new URL("../books-data/satipattana-vipassana.json", import.meta.url),
  "idx/satipattana-vipassana.bin": new URL("../books-data/idx/satipattana-vipassana.bin", import.meta.url),
  "vishuddhi-margaya.json": new URL("../books-data/vishuddhi-margaya.json", import.meta.url),
  "idx/vishuddhi-margaya.bin": new URL("../books-data/idx/vishuddhi-margaya.bin", import.meta.url),
  "milinda-prashnaya.json": new URL("../books-data/milinda-prashnaya.json", import.meta.url),
  "idx/milinda-prashnaya.bin": new URL("../books-data/idx/milinda-prashnaya.bin", import.meta.url),
  "atuwakathawasthu.json": new URL("../books-data/atuwakathawasthu.json", import.meta.url),
  "idx/atuwakathawasthu.bin": new URL("../books-data/idx/atuwakathawasthu.bin", import.meta.url),
  "bhavana-margaya.json": new URL("../books-data/bhavana-margaya.json", import.meta.url),
  "idx/bhavana-margaya.bin": new URL("../books-data/idx/bhavana-margaya.bin", import.meta.url),
  "bauddhayage-athpotha.json": new URL("../books-data/bauddhayage-athpotha.json", import.meta.url),
  "idx/bauddhayage-athpotha.bin": new URL("../books-data/idx/bauddhayage-athpotha.bin", import.meta.url),
  "dharma-winishchaya.json": new URL("../books-data/dharma-winishchaya.json", import.meta.url),
  "idx/dharma-winishchaya.bin": new URL("../books-data/idx/dharma-winishchaya.bin", import.meta.url),
  "paramitha-prakaranaya.json": new URL("../books-data/paramitha-prakaranaya.json", import.meta.url),
  "idx/paramitha-prakaranaya.bin": new URL("../books-data/idx/paramitha-prakaranaya.bin", import.meta.url),
  "suvisi-gunaya.json": new URL("../books-data/suvisi-gunaya.json", import.meta.url),
  "idx/suvisi-gunaya.bin": new URL("../books-data/idx/suvisi-gunaya.bin", import.meta.url),
  "abhidharmaye-mulika-karunu.json": new URL("../books-data/abhidharmaye-mulika-karunu.json", import.meta.url),
  "idx/abhidharmaye-mulika-karunu.bin": new URL("../books-data/idx/abhidharmaye-mulika-karunu.bin", import.meta.url),
  "abhidharma-margaya.json": new URL("../books-data/abhidharma-margaya.json", import.meta.url),
  "idx/abhidharma-margaya.bin": new URL("../books-data/idx/abhidharma-margaya.bin", import.meta.url),
  "chathurarya-sathya.json": new URL("../books-data/chathurarya-sathya.json", import.meta.url),
  "idx/chathurarya-sathya.bin": new URL("../books-data/idx/chathurarya-sathya.bin", import.meta.url),
  "punyopadeshaya.json": new URL("../books-data/punyopadeshaya.json", import.meta.url),
  "idx/punyopadeshaya.bin": new URL("../books-data/idx/punyopadeshaya.bin", import.meta.url),
  "shasanavatharanaya.json": new URL("../books-data/shasanavatharanaya.json", import.meta.url),
  "idx/shasanavatharanaya.bin": new URL("../books-data/idx/shasanavatharanaya.bin", import.meta.url),
  "bodhi-pakshika-dharma.json": new URL("../books-data/bodhi-pakshika-dharma.json", import.meta.url),
  "idx/bodhi-pakshika-dharma.bin": new URL("../books-data/idx/bodhi-pakshika-dharma.bin", import.meta.url),
  "patichcha-samuppada-vivaranaya.json": new URL("../books-data/patichcha-samuppada-vivaranaya.json", import.meta.url),
  "idx/patichcha-samuppada-vivaranaya.bin": new URL("../books-data/idx/patichcha-samuppada-vivaranaya.bin", import.meta.url),
  "upasampada-sheelaya.json": new URL("../books-data/upasampada-sheelaya.json", import.meta.url),
  "idx/upasampada-sheelaya.bin": new URL("../books-data/idx/upasampada-sheelaya.bin", import.meta.url),
  "ubhaya-prathimokshaya.json": new URL("../books-data/ubhaya-prathimokshaya.json", import.meta.url),
  "idx/ubhaya-prathimokshaya.bin": new URL("../books-data/idx/ubhaya-prathimokshaya.bin", import.meta.url),
  "wanchaka-dharma.json": new URL("../books-data/wanchaka-dharma.json", import.meta.url),
  "idx/wanchaka-dharma.bin": new URL("../books-data/idx/wanchaka-dharma.bin", import.meta.url),
  "vidarshana-bhavana-kramaya.json": new URL("../books-data/vidarshana-bhavana-kramaya.json", import.meta.url),
  "idx/vidarshana-bhavana-kramaya.bin": new URL("../books-data/idx/vidarshana-bhavana-kramaya.bin", import.meta.url),
  "keles-1500.json": new URL("../books-data/keles-1500.json", import.meta.url),
  "idx/keles-1500.bin": new URL("../books-data/idx/keles-1500.bin", import.meta.url),
  "pohoya-dinaya.json": new URL("../books-data/pohoya-dinaya.json", import.meta.url),
  "idx/pohoya-dinaya.bin": new URL("../books-data/idx/pohoya-dinaya.bin", import.meta.url),
  "bodhi-poojawa.json": new URL("../books-data/bodhi-poojawa.json", import.meta.url),
  "idx/bodhi-poojawa.bin": new URL("../books-data/idx/bodhi-poojawa.bin", import.meta.url),
  "chaththalisakara-vipassana.json": new URL("../books-data/chaththalisakara-vipassana.json", import.meta.url),
  "idx/chaththalisakara-vipassana.bin": new URL("../books-data/idx/chaththalisakara-vipassana.bin", import.meta.url),
  "vinaya-karma.json": new URL("../books-data/vinaya-karma.json", import.meta.url),
  "idx/vinaya-karma.bin": new URL("../books-data/idx/vinaya-karma.bin", import.meta.url),
  "sathipttana-bhavana-kramaya.json": new URL("../books-data/sathipttana-bhavana-kramaya.json", import.meta.url),
  "idx/sathipttana-bhavana-kramaya.bin": new URL("../books-data/idx/sathipttana-bhavana-kramaya.bin", import.meta.url),
  "nirvana-vinishchaya.json": new URL("../books-data/nirvana-vinishchaya.json", import.meta.url),
  "idx/nirvana-vinishchaya.bin": new URL("../books-data/idx/nirvana-vinishchaya.bin", import.meta.url),
  "pattana-pakarana-sannaya.json": new URL("../books-data/pattana-pakarana-sannaya.json", import.meta.url),
  "idx/pattana-pakarana-sannaya.bin": new URL("../books-data/idx/pattana-pakarana-sannaya.bin", import.meta.url),
  "mangala-dharma-vistharaya.json": new URL("../books-data/mangala-dharma-vistharaya.json", import.meta.url),
  "idx/mangala-dharma-vistharaya.bin": new URL("../books-data/idx/mangala-dharma-vistharaya.bin", import.meta.url),
  "pohoya-varnanava.json": new URL("../books-data/pohoya-varnanava.json", import.meta.url),
  "idx/pohoya-varnanava.bin": new URL("../books-data/idx/pohoya-varnanava.bin", import.meta.url),
  "karma-vipaka.json": new URL("../books-data/karma-vipaka.json", import.meta.url),
  "idx/karma-vipaka.bin": new URL("../books-data/idx/karma-vipaka.bin", import.meta.url),
  "rasawahini.json": new URL("../books-data/rasawahini.json", import.meta.url),
  "idx/rasawahini.bin": new URL("../books-data/idx/rasawahini.bin", import.meta.url),
  "sihala-vaththu.json": new URL("../books-data/sihala-vaththu.json", import.meta.url),
  "idx/sihala-vaththu.bin": new URL("../books-data/idx/sihala-vaththu.bin", import.meta.url),
  "atuwa-tika-pali.json": new URL("../books-data/atuwa-tika-pali.json", import.meta.url),
  "idx/atuwa-tika-pali.bin": new URL("../books-data/idx/atuwa-tika-pali.bin", import.meta.url),
  "palibhashavatharanaya-1.json": new URL("../books-data/palibhashavatharanaya-1.json", import.meta.url),
  "idx/palibhashavatharanaya-1.bin": new URL("../books-data/idx/palibhashavatharanaya-1.bin", import.meta.url),
  "abhidharma-chandrikava.json": new URL("../books-data/abhidharma-chandrikava.json", import.meta.url),
  "idx/abhidharma-chandrikava.bin": new URL("../books-data/idx/abhidharma-chandrikava.bin", import.meta.url),
  "abhidharmartha-pradeepika.json": new URL("../books-data/abhidharmartha-pradeepika.json", import.meta.url),
  "idx/abhidharmartha-pradeepika.bin": new URL("../books-data/idx/abhidharmartha-pradeepika.bin", import.meta.url),
  "amawathura.json": new URL("../books-data/amawathura.json", import.meta.url),
  "idx/amawathura.bin": new URL("../books-data/idx/amawathura.bin", import.meta.url),
  "anagatha-vanshaya.json": new URL("../books-data/anagatha-vanshaya.json", import.meta.url),
  "idx/anagatha-vanshaya.bin": new URL("../books-data/idx/anagatha-vanshaya.bin", import.meta.url),
  "jinakalamali-prakaranaya.json": new URL("../books-data/jinakalamali-prakaranaya.json", import.meta.url),
  "idx/jinakalamali-prakaranaya.bin": new URL("../books-data/idx/jinakalamali-prakaranaya.bin", import.meta.url),
  "kunala-jathaka.json": new URL("../books-data/kunala-jathaka.json", import.meta.url),
  "idx/kunala-jathaka.bin": new URL("../books-data/idx/kunala-jathaka.bin", import.meta.url),
  "pujawaliya.json": new URL("../books-data/pujawaliya.json", import.meta.url),
  "idx/pujawaliya.bin": new URL("../books-data/idx/pujawaliya.bin", import.meta.url),
  "saddharma-rathnavaliya.json": new URL("../books-data/saddharma-rathnavaliya.json", import.meta.url),
  "idx/saddharma-rathnavaliya.bin": new URL("../books-data/idx/saddharma-rathnavaliya.bin", import.meta.url)
};

const host = process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : SITE;
const web = async (name, headers) => {               // function එක තුළ ගොනුව නැත්නම් අඩවියෙන්ම (static) ගනියි
  for (const base of new Set([host, SITE])) {
    const r = await fetch(`${base}/books-data/${name}`, { headers }).catch(() => null);
    if (r && r.ok && !/html/.test(r.headers.get("content-type") || "")) return r;
  }
  throw new Error("books-data/" + name + " not found");
};
const open1 = new Map();                              // විවෘත කළ පොත් ගොනු (පිටුවක් කියවීමට ගොනුව සම්පූර්ණයෙන් කියවන්නේ නැත)
const handle = (name) => { if (!open1.has(name)) open1.set(name, open(FILES[name]).then(async (h) => ({ h, size: (await h.stat()).size })).catch((e) => { open1.delete(name); throw e; })); return open1.get(name); };

setLoader(async (name) => {
  if (FILES[name]) {
    try { return JSON.parse(await readFile(FILES[name], "utf8")); }
    catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  return (await web(name)).json();
}, async (name, from, to) => {
  if (FILES[name]) {
    try {
      if (to === undefined) return { data: await readFile(FILES[name]) };
      const { h, size } = await handle(name), data = Buffer.alloc(to - from);
      await h.read(data, 0, to - from, from);
      return { data, size };
    } catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  const r = await web(name, to === undefined ? {} : { Range: `bytes=${from}-${to - 1}` }), data = new Uint8Array(await r.arrayBuffer());
  return { data: to !== undefined && r.status !== 206 ? data.subarray(from, to) : data };
});
