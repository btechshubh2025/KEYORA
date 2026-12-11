const passages = {
  easy: [
    "Great things are done by a series of small things brought together. Focus on the next word, trust your rhythm, and let steady practice shape your progress.",
    "A quiet mind and a clear goal can take you a long way. Keep your hands relaxed, look ahead, and enjoy the simple rhythm of typing.",
    "Every expert was once a beginner. Take your time, build good habits, and remember that accuracy is the foundation of lasting speed."
  ],
  medium: [
    "Productivity is rarely about doing more; it is about directing your attention toward the work that matters. Consistency turns deliberate practice into effortless performance.",
    "Technology moves quickly, but thoughtful execution remains valuable. Strong fundamentals, clear communication, and curiosity create room for meaningful progress.",
    "The best way to improve a skill is to practice with intention, measure the outcome, and make small adjustments. Progress compounds when the process is repeatable."
  ],
  hard: [
    "Precision, adaptability, and disciplined execution distinguish competent work from exceptional work. Optimize the process, evaluate the evidence, and iterate without losing sight of the objective.",
    "In a world of constant notifications, sustained concentration is a competitive advantage. Prioritize meaningful tasks, eliminate unnecessary friction, and protect your attention.",
    "Reliable systems are built through deliberate experimentation: establish a baseline, isolate variables, interpret results, and refine the implementation with measurable criteria."
  ]
};

const $ = (id) => document.getElementById(id);
const wordsEl = $("words"), input = $("typingInput");
let duration = 15, level = "easy", text = "", started = false, finished = false;
let startTime = 0, timer = null, typed = "", errors = 0, correct = 0, elapsed = 0;

function makePassage() {
  const pool = passages[level];
  let result = pool[Math.floor(Math.random() * pool.length)];
  while (result.length < 420) result += " " + pool[Math.floor(Math.random() * pool.length)];
  return result;
}
function renderText() {
  wordsEl.innerHTML = "";
  [...text].forEach((char, i) => {
    const span = document.createElement("span");
    span.className = "char" + (i === 0 ? " current" : "");
    span.textContent = char;
    wordsEl.appendChild(span);
  });
}
function resetTest() {
  clearInterval(timer);
  started = false; finished = false; startTime = 0; typed = ""; errors = 0; correct = 0; elapsed = 0;
  text = makePassage(); input.value = "";
  $("resultPanel").classList.add("hidden");
  $("startHint").style.display = "block";
  $("statusText").innerHTML = '<span class="status-dot"></span> Ready when you are';
  $("timeLeft").innerHTML = `${duration}<span class="unit">s</span>`;
  $("wpm").textContent = "0"; $("accuracy").innerHTML = '100<span class="unit">%</span>';
  $("errors").textContent = "0"; $("progressFill").style.width = "0%";
  renderText();
}
function begin() {
  if (started || finished) return;
  started = true; startTime = Date.now();
  $("startHint").style.display = "none";
  $("statusText").innerHTML = '<span class="status-dot"></span> In the zone · keep going';
  timer = setInterval(updateClock, 100);
}
function updateClock() {
  elapsed = Math.min((Date.now() - startTime) / 1000, duration);
  const remaining = Math.max(0, Math.ceil(duration - elapsed));
  $("timeLeft").innerHTML = `${remaining}<span class="unit">s</span>`;
  $("progressFill").style.width = `${(elapsed / duration) * 100}%`;
  updateStats();
  if (elapsed >= duration) finishTest();
}
function updateStats() {
  const minutes = Math.max(elapsed, 0.1) / 60;
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  $("wpm").textContent = wpm;
  $("accuracy").innerHTML = `${accuracy}<span class="unit">%</span>`;
  $("errors").textContent = errors;
}
function onType() {
  if (finished) return;
  const value = input.value.slice(0, text.length);
  if (!started && value.length) begin();
  typed = value; errors = 0; correct = 0;
  const spans = wordsEl.children;
  [...text].forEach((char, i) => {
    spans[i].className = "char";
    if (i < value.length) {
      if (value[i] === char) { spans[i].classList.add("correct"); correct++; }
      else { spans[i].classList.add("incorrect"); errors++; }
    } else if (i === value.length) spans[i].classList.add("current");
  });
  if (value.length >= text.length) {
    text += " " + makePassage();
    [...text.slice(value.length)].forEach((char) => {
      const span = document.createElement("span"); span.className = "char"; span.textContent = char; wordsEl.appendChild(span);
    });
  }
  updateStats();
}
function finishTest() {
  if (finished) return;
  finished = true; clearInterval(timer); input.blur();
  const minutes = duration / 60;
  const netWpm = Math.max(0, Math.round((correct / 5) / minutes));
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 0;
  $("finalWpm").textContent = netWpm;
  $("finalAccuracy").textContent = `${accuracy}%`;
  $("finalChars").textContent = typed.length;
  $("finalErrors").textContent = errors;
  $("resultMessage").textContent = netWpm >= 60 ? "Excellent rhythm. Your speed and control are working together." : netWpm >= 35 ? "Strong session. Keep your accuracy high and build from here." : "Every session is progress. Keep showing up and your rhythm will grow.";
  $("statusText").innerHTML = '<span class="status-dot"></span> Session complete';
  $("progressFill").style.width = "100%";
  $("resultPanel").classList.remove("hidden");
  $("resultPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
}
$("typingArea").addEventListener("click", () => { if (!finished) input.focus(); });
input.addEventListener("input", onType);
$("restartBtn").addEventListener("click", resetTest);
$("tryAgainBtn").addEventListener("click", () => { resetTest(); $("test").scrollIntoView({behavior:"smooth"}); input.focus(); });
document.querySelectorAll("[data-time]").forEach(btn => btn.addEventListener("click", () => {
  duration = Number(btn.dataset.time);
  document.querySelectorAll("[data-time]").forEach(b => b.classList.toggle("active", b === btn));
  resetTest();
}));
document.querySelectorAll("[data-level]").forEach(btn => btn.addEventListener("click", () => {
  level = btn.dataset.level;
  document.querySelectorAll("[data-level]").forEach(b => b.classList.toggle("active", b === btn));
  resetTest();
}));
$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  $("themeIcon").textContent = document.body.classList.contains("light") ? "☾" : "☼";
});
document.addEventListener("keydown", e => {
  if (e.key === "Tab" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); resetTest(); input.focus(); }
});
$("year").textContent = new Date().getFullYear();
resetTest();
