// server.js — сервер + страница с котом, озвучка через браузерный speechSynthesis (без ключей)
import express from "express";

const PORT = process.env.PORT || 3000;
const app = express();

const HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Кот-объяснятор</title>
<style>
  :root { --bg:#f6f8ff; --card:#fff; --accent:#4c6ef5; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
         background:var(--bg); color:#1c2333; min-height:100vh;
         display:flex; flex-direction:column; align-items:center; padding:32px 16px; }
  h1 { font-size:22px; margin:0 0 8px; }
  .sub { color:#6b7280; font-size:14px; margin-bottom:24px; }
  .cat { font-size:120px; line-height:1; cursor:pointer; user-select:none;
         transition:transform .2s ease; filter:drop-shadow(0 8px 16px rgba(0,0,0,.12)); }
  .cat.talking { animation:bounce .5s infinite alternate; }
  @keyframes bounce { from { transform:scale(1) } to { transform:scale(1.12) } }
  .bubble { max-width:560px; width:100%; background:var(--card); border-radius:16px;
            padding:16px 20px; box-shadow:0 6px 20px rgba(0,0,0,.08);
            font-size:18px; line-height:1.5; margin-bottom:20px; min-height:56px; }
  .row { display:flex; gap:10px; width:100%; max-width:560px; }
  input { flex:1; padding:12px 14px; border-radius:10px; border:1px solid #d1d5db;
          font-size:16px; outline:none; }
  input:focus { border-color:var(--accent); box-shadow:0 0 0 3px rgba(76,110,245,.15); }
  button { padding:12px 18px; border:none; border-radius:10px; background:var(--accent);
           color:#fff; font-size:16px; cursor:pointer; }
  button:disabled { opacity:.5; cursor:default; }
  .hint { color:#9ca3af; font-size:12px; margin-top:12px; text-align:center; }
  select { padding:10px; border-radius:10px; border:1px solid #d1d5db; font-size:14px; }
</style>
</head>
<body>
  <h1>🐱 Кот-объяснятор</h1>
  <div class="sub">Говорит голосом «Николая» (браузерный TTS, без ключей)</div>
  <div class="cat" id="cat" title="Нажми, чтобы повторить">🐱</div>
  <div class="bubble" id="bubble">Привет! Я кот. Напиши фразу — и я озвучу её.</div>

  <div class="row">
    <input id="text" placeholder="Например: Ребята, давайте повторим таблицу умножения!"/>
    <button id="btn">Сказать</button>
  </div>

  <div class="row" style="margin-top:12px; max-width:560px;">
    <select id="voiceSel" style="flex:1"></select>
  </div>
  <div class="hint">Enter — озвучить. Клик по коту — повторить. Голос можно выбрать в списке.</div>

<script>
  const cat = document.getElementById("cat");
  const bubble = document.getElementById("bubble");
  const input = document.getElementById("text");
  const btn = document.getElementById("btn");
  const voiceSel = document.getElementById("voiceSel");

  let lastText = "";
  let voices = [];

  function pickVoices() {
    voices = speechSynthesis.getVoices();
    // Сначала русские мужские, потом все русские, потом остальные
    const ru = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith("ru"));
    const ruMale = ru.filter(v => /male|муж|nikol|nikolai|yuri|pavel|dmitry|aleks|maks/i.test(v.name));
    const ordered = [...ruMale, ...ru.filter(v => !ruMale.includes(v)), ...voices.filter(v => !v.lang.toLowerCase().startsWith("ru"))];

    voiceSel.innerHTML = "";
    ordered.forEach(v => {
      const opt = document.createElement("option");
      opt.value = v.name;
      opt.textContent = v.name + " (" + v.lang + ")";
      voiceSel.appendChild(opt);
    });

    // Автовыбор лучшего кандидата
    const best = ruMale[0] || ru[0] || voices[0];
    if (best) voiceSel.value = best.name;
  }

  speechSynthesis.onvoiceschanged = pickVoices;
  pickVoices();

  function getVoice() {
    return voices.find(v => v.name === voiceSel.value) || voices[0];
  }

  function say(text) {
    text = (text || "").trim();
    if (!text) return;
    lastText = text;
    bubble.textContent = text;

    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = getVoice();
    if (v) u.voice = v;
    u.lang = (v && v.lang) || "ru-RU";
    u.rate = 0.95;   // чуть медленнее — «объясняющая» интонация
    u.pitch = 0.85;  // ниже — ближе к мужскому «Николаю»
    u.volume = 1;

    cat.classList.add("talking");
    u.onend = () => cat.classList.remove("talking");
    u.onerror = () => cat.classList.remove("talking");

    speechSynthesis.speak(u);
  }

  btn.addEventListener("click", () => say(input.value));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") say(input.value); });
  cat.addEventListener("click", () => { if (lastText) say(lastText); });
</script>
</body>
</html>`;

app.get("/", (_req, res) => res.type("html").send(HTML));

app.listen(PORT, () => {
  console.log(`Кот говорит на http://localhost:${PORT}`);
});
