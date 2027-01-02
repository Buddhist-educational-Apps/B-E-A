# B-E-A — AI සංස්කරණ උපදෙස් (Google AI Studio / Gemini / Claude)

මෙම repo එක **static වෙබ් අඩවියකි** (HTML + CSS + vanilla JS). React, TypeScript හෝ build step එකක් නැත.
AI Studio (Build) හෝ වෙනත් AI agent එකකින් සංස්කරණය කරන විට පහත නීති අනුගමනය කරන්න.

## නොකළ යුතු දේ
- ව්‍යාපෘතිය React / Vite app එකක් බවට **පරිවර්තනය නොකරන්න**. `index.tsx`, `App.tsx`, `src/` වැනි දේ එක් නොකරන්න.
- `npm run build` script එකක් හෝ `dist/` output එකක් එක් නොකරන්න — Vercel සහ GitHub Pages දෙකම root folder එකම සෘජුවම serve කරයි.
- Gemini API key එක කිසිම `.html` / `.js` ගොනුවක ලියන්න එපා. Key එක තිබිය යුත්තේ Vercel environment variable `GEMINI_API_KEY` තුළ පමණි.
- `pdfs/`, `downloads/`, `screenshots/`, `icons/` හි ගොනු මකන්න හෝ නම් වෙනස් නොකරන්න — වෙනත් ඇප් සහ Play Store සබැඳි ඒවා භාවිතා කරයි.
- `google*.html`, `robots.txt`, `sitemap.xml`, `vercel.json` වෙනස් නොකරන්න.

## ව්‍යුහය
| ගොනුව | කාර්යය |
|---|---|
| `index.html` | මුල් පිටුව (සිංහල) |
| `en.html` | ඉංග්‍රීසි මුල් පිටුව |
| `about.html`, `contact.html`, `privacy.html`, `copyright.html` | අමතර පිටු |
| `data.js` | ඇප් ලැයිස්තුව (`appsData`) — නව ඇපයක් එක් කරන්නේ මෙහි |
| `i18n.js` | සිංහල / ඉංග්‍රීසි පරිවර්තන |
| `site.js` | පොදු සැකසුම්, cookie එකඟතාව, Google Analytics |
| `main.css`, `modern.css`, `modern.js`, `theme.js`, `page.js` | පෙනුම සහ අන්තර්ක්‍රියා |
| `api/gemini.js` | Gemini proxy (Vercel serverless function) |

## පොත්ගුල (`library.html`)
| ගොනුව | කාර්යය |
|---|---|
| `library.html`, `library.css`, `library.js` | පොත්ගුල පිටුව |
| `library-core.js` හි `ask`, `askMessage` | "AI එකකින් අසන්න" (`/library?a=ප්‍රශ්නය`, `/api/library?a=`): ප්‍රශ්නයට ගැළපෙන කොටස් තේරීම සහ Gemini/ChatGPT/Claude වෙත අලවන පණිවිඩය. API key නැත. සමාන වචන `SAME` ලැයිස්තුවේ; "බුදුන්ගේ මව → මහාමායා" වැනි ප්‍රශ්න `FACTS` හි; කොටස් 12කදී පණිවිඩය අකුරු 28,000ට අඩු විය යුතුය |
| `answer-pdf.js` | AI පිළිතුරු PDF කිරීම (`/library?a#pdf` සහ AI කාඩ්පත දෙකම). පිටු canvas මත ඇඳේ, උඩින් නොපෙනෙන පෙළක් සහ සබැඳි; server එකකට කිසිවක් නොයයි. මෙහි `import` යොදන්න එපා |
| `api/_pdf.js`, `api/_card.html` | සම්බන්ධ කළ AI සඳහා `library_pdf` මෙවලම සහ එහි කාඩ්පත (MCP Apps). කාඩ්පත වෙනස් කළ විට `URI` හි අංකය (pdf-v1) වැඩි කරන්න |
| `library-core.js` | සෙවීම සහ කියවීම (පිටුව, `api/library.js`, `api/mcp.js` තුනම භාවිත කරයි) |
| `books-data/index.json` | `folders`: ෆෝල්ඩර · `books`: පොත් ලැයිස්තුව |
| `books-data/<id>.json` | පොතක පෙළ සහ පටුන |
| `books-data/idx/<id>.bin` | ඒ පොතේ සෙවුම් සුචිය (`build-index.mjs` සාදයි) |
| `books-data/build-index.mjs` | සුචි සහ `api/_books.js` ලැයිස්තුව අලුත් කරයි |
| `settings.js`, `settings.css` | හෙඩර් එකේ "සැකසුම්" (සියලු පිටු) |

**පොතක් එක් කිරීම:** `books-data/<id>.json` එක් කර, `index.json` හි `books` තුළ පේළියක් (`folder` = ෆෝල්ඩරයේ `id`) එක් කර, `node books-data/build-index.mjs <id>` දුවවන්න. පොතක පෙළ වෙනස් කළ විටත් එයම දුවවන්න. AI ලිපිනයේ පොත් ලැයිස්තුව ඉබේම අලුත් වේ. `api/_books.js` හි ලැයිස්තුව අතින් වෙනස් නොකරන්න.

**මූලාශ්‍රය:** `source` ඇති පොත් Path Nirvana (pitaka.lk, CC BY-ND 4.0) වෙතින් අවසර සහිතව ගත් ඒවා ය. ඒවායේ පෙළ වෙනස් නොකරන්න; මූලාශ්‍ර පේළිය ඉවත් නොකරන්න.

**ස්කෑන් පෙළ:** `"ocr": 1` ඇති පොත් ස්කෑන් කළ පිටපත්වලින් ගත් ඒවා ය; පිටුවේ සහ AI පිළිතුරේ ඒ බව සඳහන් වේ.

**එකම පොතේ පිටපත් දෙකක්:** `"alt": 1` ඇති පැරණි පිටපත පොත්ගුල පුරා සෙවීමට නොගනී (එකම ඡේදය දෙවරක් නොපෙන්වීමට); එහි `note` එකෙන් ඒ බව කියයි. ඒ පොත තෝරා සෙවීම සහ කියවීම සුපුරුදු පරිදි වැඩ කරයි.

**පෙළේ සලකුණු:** `**තද**`, `## මාතෘකාව`, `| වගු | පේළි |`, පේළිය මුලට `\t` = ගාථා පාදය, `\u0002` = ශබ්දකෝෂ පදය, `\u0003…\u0003` = රතු අකුරු (නම්).

**ප්‍රමාණය:** Vercel හි function එකකට දැමිය හැක්කේ 250 MB කි. දැනට `books-data/` 160 MB කි.

**ෆෝල්ඩරයක් එක් කිරීම:** `index.json` හි `folders` තුළට `{"id", "name", "en", "parent"}` පේළියක් එක් කරන්න (`parent` = එය ඇතුළත් වන ෆෝල්ඩරයේ `id`; මුල් මට්ටමේ නම් අත්හරින්න). පොත් නැති ෆෝල්ඩර පිටුවේ නොපෙනේ.

**PDF පමණක් ඇති පොත් (පෙළ සෙවිය නොහැකි):** `index.json` හි `files` තුළට `{"id", "title", "folder", "pdf", "size", "pages"}` පේළියක් එක් කරන්න. `count` = බාගත කිරීම් ගණන තබන යතුර (Firebase `downloads/<count>`); `books` හි PDF ඇති පොත්වලටත් එය දිය හැක.

පොත්ගුල උඩ "මුළු පොත්" සටහන (`library.js` › `counts`) ගණන් හදන්නේත් මේ `index.json` එකෙන්ය; අතින් වෙනස් කිරීම අවශ්‍ය නැත.

මුල් පිටුවේ "පොත්ගුල" ෆෝල්ඩර ලැයිස්තුව (`data.js` › `renderFolders`) පෙන්වන්නේත් මේ `index.json` එකමයි; එය වෙනම වෙනස් කිරීම අවශ්‍ය නැත.

## Gemini භාවිතය
Browser එකේ සිට Gemini අවශ්‍ය නම් සෘජුවම Google API එක call නොකර, `/api/gemini` endpoint එක භාවිතා කරන්න:

```js
const r = await fetch("/api/gemini", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ prompt })
});
const { text, error } = await r.json();
```

මෙය ක්‍රියා කරන්නේ `buddhistapps.vercel.app` මත පමණි (GitHub Pages මත නොවේ). GitHub Pages මත endpoint එක නොමැති විට UI එක සුමටව සැඟවිය යුතුය.

## ශෛලිය
- අන්තර්ගතය මූලිකව **සිංහලෙන්**; ඉංග්‍රීසි පෙළ `data-content-en` / `i18n.js` හරහා.
- "Na Uyane" ලෙස ඉංග්‍රීසි අක්ෂර වින්‍යාසය භාවිතා කරන්න.
- පවතින CSS variables සහ dark/light theme (`theme.js`) වලට ගැලපෙන ලෙස නව UI සාදන්න.

## Local / AI Studio preview
```
npm install
npm run dev   # http://localhost:3000
```
