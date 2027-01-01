/* ============================================================
   settings.js — හෙඩර් එකේ "සැකසුම්" බොත්තම සහ එහි කවුළුව (සියලු පිටු සඳහා)
   භාෂාව (i18n.js) · අඳුරු තිරය (theme.js) · AI සම්බන්ධ කිරීම
   සෘජු ලිපින: ඕනෑම පිටුවක් + #settings, හෝ AI පියවර සඳහා #ai (උදා: /library#ai)
   වැසීම: ✕, Escape, පිටත ඔබීම, දුරකථනයේ back
   ============================================================ */
(function () {
  "use strict";
  var AI = `
<h4><span data-lang="si">සම්බන්ධ නොකර අසන්න</span><span data-lang="en">Ask without connecting</span></h4>
<p><span data-lang="si">ඕනෑම කෙනෙකුට, දුරකථනයෙන් ද කළ හැක. පොත්ගුලේ <a href="library.html?a">AI එකකින් අසන්න</a> තෝරා ප්‍රශ්නය ලියන්න. ගැළපෙන කොටස් සොයා දෙන අතර, ඒවා Gemini, ChatGPT හෝ Claude වෙත අලවා යැවිය හැක.</span><span data-lang="en">Anyone can do this, on a phone too. Choose <a href="library.html?a">Ask an AI</a> in the library and write your question. It finds the passages for you to paste into Gemini, ChatGPT or Claude.</span></p>
<h4><span data-lang="si">පිළිතුර PDF එකකට</span><span data-lang="en">Answer to PDF</span></h4>
<p><span data-lang="si">AI එකේ පිළිතුර පිටපත් කර පොත්ගුලේ <a href="library.html?a#pdf">පිළිතුර PDF එකකට</a> යන තැන අලවා PDF එක බාගන්න. පහත පරිදි කෙලින්ම සම්බන්ධ කළ AI එකකට නම් “මේ පිළිතුර PDF එකක් කර දෙන්න” යැයි කිව හැක.</span><span data-lang="en">Copy the AI’s answer, paste it under <a href="library.html?a#pdf">Answer to PDF</a> in the library and download it. An AI connected as below can also be told “Make a PDF of this answer”.</span></p>
<h4><span data-lang="si">AI එකට කෙලින්ම සම්බන්ධ කරන්න</span><span data-lang="en">Connect the AI itself</span></h4>
<p><span data-lang="si">පහත ලිපිනය එක් කළ විට AI එකම පොත්ගුලේ සොයා, පොත සහ පිටුව හෝ කොටස සමඟ පිළිතුරු දෙයි. මෙම අඩවියට ගිණුමක් හෝ මුරපදයක් අවශ්‍ය නැත.</span><span data-lang="en">Add the address below and the AI searches the library itself, and answers with the book and its page or section. This site needs no account or password.</span></p>
    <div class="set-addr"><code>https://buddhistapps.vercel.app/api/mcp</code><button type="button" class="set-b" data-copy="https://buddhistapps.vercel.app/api/mcp"><span data-lang="si">පිටපත් කරන්න</span><span data-lang="en">Copy</span></button></div>

    <details id="setClaude">
      <summary>Claude</summary>
      <div data-lang="si"><ol>
        <li><a href="https://claude.ai/customize/connectors?modal=add-custom-connector&amp;connectorName=BEA%20Library&amp;connectorUrl=https%3A%2F%2Fbuddhistapps.vercel.app%2Fapi%2Fmcp" target="_blank" rel="noopener noreferrer">Claude වෙත සම්බන්ධ කරන්න</a> ඔබා, ඔබේ Claude ගිණුමට පිවිසෙන්න.</li>
        <li>කවුළුවක් ඉබේම විවෘත නොවුණොත්, <a href="https://claude.ai/customize/connectors" target="_blank" rel="noopener noreferrer">Connectors</a> පිටුවේ <b>Add</b> › <b>Add custom connector</b> තෝරා, නම <b>BEA Library</b> ලෙසත් ඉහත ලිපිනයත් දෙන්න.</li>
        <li>Sign-in method <b>No sign-in</b> දැයි බලා <b>Add</b> ඔබන්න. <b>Connect</b> පෙනේ නම් එය ද ඔබන්න.</li>
        <li>අලුත් chat එකක <b>+</b> › <b>Connectors</b> හි BEA Library ක්‍රියාත්මක කර ප්‍රශ්නය අසන්න.</li>
      </ol><p class="set-note">නොමිලේ Claude ගිණුමකට එක් කළ හැක්කේ custom connector එකක් පමණි.</p></div>
      <div data-lang="en"><ol>
        <li>Press <a href="https://claude.ai/customize/connectors?modal=add-custom-connector&amp;connectorName=BEA%20Library&amp;connectorUrl=https%3A%2F%2Fbuddhistapps.vercel.app%2Fapi%2Fmcp" target="_blank" rel="noopener noreferrer">Connect to Claude</a> and sign in to your Claude account.</li>
        <li>If no window opens, go to <a href="https://claude.ai/customize/connectors" target="_blank" rel="noopener noreferrer">Connectors</a>, choose <b>Add</b> › <b>Add custom connector</b>, name it <b>BEA Library</b> and give the address above.</li>
        <li>Check that the sign-in method is <b>No sign-in</b> and press <b>Add</b>. If you see <b>Connect</b>, press it too.</li>
        <li>In a new chat, turn on BEA Library under <b>+</b> › <b>Connectors</b> and ask.</li>
      </ol><p class="set-note">A free Claude account can add only one custom connector.</p></div>
    </details>

    <details>
      <summary>ChatGPT</summary>
      <div data-lang="si"><p class="set-note">OpenAI උපදෙස්වල මේ පහසුකම සඳහන් වන්නේ Business, Enterprise හා Edu ගිණුම්වලටයි. පහත <b>Add custom MCP server</b> නොපෙනේ නම්, ඔබේ ගිණුමට මේ පහසුකම නැත; ඉහත “සම්බන්ධ නොකර අසන්න” ක්‍රමය යොදාගන්න.</p><ol>
        <li>බ්‍රව්සරයෙන් ChatGPT <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">Plugins</a> පිටුවට යන්න. ජංගම ඇප් එකෙන් එක් කළ නොහැක.</li>
        <li><b>+</b> › <b>Add custom MCP server</b> තෝරා, නම <b>BEA Library</b> ලෙස දෙන්න.</li>
        <li><b>Connection</b> යටතේ Server URL තැනට ඉහත ලිපිනය අලවා, Authentication <b>No authentication</b> තෝරන්න.</li>
        <li>පෙන්වන අනතුරු ඇඟවීම කියවා <b>I understand and want to continue</b> ලකුණු කර, <b>Create as a plugin</b> සහ <b>Install</b> ඔබන්න.</li>
        <li>අලුත් chat එකක <b>@</b> ලියා BEA Library තෝරා අසන්න.</li>
      </ol></div>
      <div data-lang="en"><p class="set-note">OpenAI's help lists this for Business, Enterprise and Edu accounts. If you do not see <b>Add custom MCP server</b>, your account does not have it; use “Ask without connecting” above.</p><ol>
        <li>In a browser, open the ChatGPT <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">Plugins</a> page. This can't be done in the mobile app.</li>
        <li>Choose <b>+</b> › <b>Add custom MCP server</b> and name it <b>BEA Library</b>.</li>
        <li>Under <b>Connection</b>, paste the address above as the Server URL and set Authentication to <b>No authentication</b>.</li>
        <li>Read the warning, tick <b>I understand and want to continue</b>, then press <b>Create as a plugin</b> and <b>Install</b>.</li>
        <li>In a new chat, type <b>@</b>, choose BEA Library and ask.</li>
      </ol></div>
    </details>

    <details>
      <summary>Gemini</summary>
      <div data-lang="si"><p class="set-note">Google මෙය දෙන්නේ ඇමෙරිකාවේ සිටින, වයස 18ට වැඩි අයගේ පෞද්ගලික ගිණුම්වලට පමණයි; භාෂාව ඉංග්‍රීසි විය යුතුයි. ශ්‍රී ලංකාවේ සිට Gemini භාවිත කරන්නේ නම් ඉහත “සම්බන්ධ නොකර අසන්න” ක්‍රමය යොදාගන්න.</p><ol>
        <li>පරිගණකයේ <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">Gemini</a> විවෘත කර <b>Settings</b> › <b>Connected Apps</b> වෙත යන්න.</li>
        <li><b>Custom apps</b> යටතේ ඉහත ලිපිනය අලවා <b>Next</b> ඔබන්න.</li>
        <li>chat එකේ <b>@</b> ලියා එය තෝරා අසන්න.</li>
      </ol></div>
      <div data-lang="en"><p class="set-note">Google offers this only to people over 18 in the United States with a personal account, in English. Elsewhere, use “Ask without connecting” above.</p><ol>
        <li>On a computer, open <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">Gemini</a> and go to <b>Settings</b> › <b>Connected Apps</b>.</li>
        <li>Under <b>Custom apps</b>, paste the address above and press <b>Next</b>.</li>
        <li>In the chat, type <b>@</b>, choose it and ask.</li>
      </ol></div>
    </details>

    <details>
      <summary>Antigravity</summary>
      <div data-lang="si"><ol>
        <li>Antigravity ඇති පරිගණකයේදී <button type="button" class="set-link" data-copy-from="agSi">මේ උපදෙස පිටපත් කරන්න</button>.</li>
        <li>Antigravity විවෘත කර, chat එකට එය අලවා යවන්න. අවසර ඉල්ලුවොත්, එක් කරන්නේ <b>bea-library</b> පමණක් දැයි බලා අවසර දෙන්න.</li>
        <li>Antigravity සම්පූර්ණයෙන් වසා නැවත විවෘත කර, අලුත් සංවාදයක අසන්න.</li>
      </ol><pre id="agSi">මගේ Antigravity එකට MCP server එකක් එක් කරන්න.
නම: bea-library
වර්ගය: HTTP (Streamable HTTP), sign-in අවශ්‍ය නැත
ලිපිනය: https://buddhistapps.vercel.app/api/mcp
mcp_config.json හි "mcpServers" තුළට "bea-library": { "serverUrl": "https://buddhistapps.vercel.app/api/mcp" } පමණක් එක් කරන්න. දැනට ඇති වෙනත් servers හෝ සැකසුම් වෙනස් නොකරන්න. අවසානයේ එක් කළ දේ මට පෙන්වන්න.</pre></div>
      <div data-lang="en"><ol>
        <li>On the computer that has Antigravity, <button type="button" class="set-link" data-copy-from="agEn">copy this instruction</button>.</li>
        <li>Open Antigravity, paste it into the chat and send it. If it asks for permission, check that it adds only <b>bea-library</b>, then allow it.</li>
        <li>Quit Antigravity completely, open it again and ask in a new conversation.</li>
      </ol><pre id="agEn">Add an MCP server to my Antigravity.
Name: bea-library
Type: HTTP (Streamable HTTP), no sign-in
URL: https://buddhistapps.vercel.app/api/mcp
In mcp_config.json add only "bea-library": { "serverUrl": "https://buddhistapps.vercel.app/api/mcp" } inside "mcpServers". Do not change any other server or setting. Show me what you added.</pre></div>
    </details>

    <details>
      <summary><span data-lang="si">අසා බලන්න: උදාහරණ</span><span data-lang="en">Try asking: examples</span></summary>
    <ul class="set-ask">
      <li><span data-lang="si">පොත්ගුලෙන් සොයා, නිරෝධසමාපත්තියට සමවැදිය හැක්කේ කාටද, කොපමණ කලක් ද කියා පිටු අංක සමඟ පහදන්න.</span><span data-lang="en">From the library, who can enter nirodhasamāpatti and for how long? Give page numbers.</span></li>
      <li><span data-lang="si">හේතු ප්‍රත්‍යය ගැන පොත්ගුලේ ඇති කරුණු වලින් මූලාශ්‍ර සහිත කෙටි සටහනක් හදන්න.</span><span data-lang="en">Make short notes with sources on hetu-paccaya from the library.</span></li>
      <li><span data-lang="si">කුසල ත්‍රිකයේ පද තුනේ ස්වරූපාර්ථ පොත්ගුලේ දැක්වෙන සැටි වගුවකින් පෙන්වන්න.</span><span data-lang="en">Show in a table how the library explains the three terms of the kusala tika.</span></li>
    </ul>
    </details>
    <p class="set-note"><span data-lang="si">AI පිළිතුරක වැරදි තිබිය හැක. දී ඇති පිටුව විවෘත කර තහවුරු කරගන්න.</span><span data-lang="en">An AI can make mistakes. Open the cited page and check.</span></p>`;

  var dlg = document.createElement("dialog");
  dlg.className = "set-dlg"; dlg.id = "setDlg"; dlg.setAttribute("aria-labelledby", "setT");
  dlg.innerHTML = `<div class="set-in">
    <div class="set-head"><h2 id="setT"><span data-lang="si">සැකසුම්</span><span data-lang="en">Settings</span></h2>
      <button type="button" class="set-x" id="setX"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="set-sr"><span data-lang="si">වසන්න</span><span data-lang="en">Close</span></span></button></div>
    <div class="set-body">
      <div class="set-row"><span id="setL"><span data-lang="si">භාෂාව</span><span data-lang="en">Language</span></span>
        <div class="lang-switch" role="group" aria-labelledby="setL"><button type="button" data-set-lang="si" lang="si">සිංහල</button><button type="button" data-set-lang="en" lang="en">English</button></div></div>
      <label class="set-row"><span><span data-lang="si">අඳුරු තිරය</span><span data-lang="en">Dark screen</span></span>
        <input type="checkbox" role="switch" id="setDark"></label>
      <section class="set-ai" id="setAi" aria-labelledby="setAiT"><h3 id="setAiT"><span data-lang="si">AI එකකින් ඇසීම</span><span data-lang="en">Asking an AI</span></h3>${AI}</section>
    </div></div>`;
  document.body.appendChild(dlg);

  var root = document.documentElement, dark = dlg.querySelector("#setDark"), $ = function (id) { return document.getElementById(id); };
  var ours = function () { return location.hash === "#settings" || location.hash === "#ai"; };

  function show() {
    dark.checked = !root.classList.contains("light");
    if (!dlg.open) { dlg.showModal(); root.classList.add("set-lock"); dlg.querySelector(".set-body").scrollTop = 0; }
    if (location.hash === "#ai") { $("setClaude").open = true; $("setAi").scrollIntoView({ block: "start", behavior: "instant" }); }
  }
  // ලිපිනයේ #settings / #ai ඇත්නම් විවෘතයි, නැත්නම් වසා ඇත: එබැවින් back බොත්තමත් එය වසයි
  function sync() { if (ours()) show(); else if (dlg.open) dlg.close(); }

  $("setOpen").addEventListener("click", function () {
    history.replaceState(Object.assign({}, history.state, { y: Math.round(scrollY) }), "");
    history.pushState({ y: Math.round(scrollY), set: 1 }, "", "#settings"); show();
  });
  dlg.addEventListener("close", function () {
    root.classList.remove("set-lock");
    if (!ours()) return;
    if (history.state && history.state.set) history.back();
    else history.replaceState(history.state, "", location.pathname + location.search);
  });
  $("setX").addEventListener("click", function () { dlg.close(); });
  var down = null;
  dlg.addEventListener("pointerdown", function (e) { down = e.target; });
  dlg.addEventListener("click", function (e) { if (e.target === dlg && down === dlg) dlg.close(); });
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);

  dark.addEventListener("change", function () { if (dark.checked === root.classList.contains("light")) window.toggleTheme(); });

  dlg.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copy], [data-copy-from]"); if (!c) return;
    e.stopPropagation();
    var en = root.lang === "en", text = c.dataset.copy || $(c.dataset.copyFrom).textContent;
    Promise.resolve().then(function () { return navigator.clipboard.writeText(text); }).then(function () {
      if (!c.dataset.html) c.dataset.html = c.innerHTML;
      c.textContent = en ? "Copied ✓" : "පිටපත් විය ✓"; setTimeout(function () { c.innerHTML = c.dataset.html; }, 1800);
    }, function () { window.prompt(en ? "Copy this:" : "පිටපත් කරගන්න:", text); });
  });

  if (window.I18N) window.I18N.apply();
  sync();
})();
