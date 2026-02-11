
/** ==============================
 *  QUICK CUSTOMIZE (edit me)
 *  ============================== */
const SETTINGS = {
  herName: "Melissa",
  yourName: "Karol",
  // Optional: if you know an anniversary date, set it like "2021-06-10"
  // If blank, we'll just show "∞"
  anniversaryISO: "",
  typewriterLines: [
    "You’re one of a kind.",
    "Your smile brightens my days.",
    "Your loyalty.",
    "You showed me what true love is.",
  ],
  // How hard the NO button tries to escape (1 = chill, 3 = chaotic)
  noButtonChaos: 2
};

/** ==============================
 *  DOM helpers
 *  ============================== */
const $ = (sel) => document.querySelector(sel);

const herNameEl = $("#herName");
const yourNameEl = $("#yourName");
const datePill = $("#datePill");
const typeEl = $("#typewriter");
const daysTogetherEl = $("#daysTogether");

const noBtn = $("#noBtn");
const yesBtn = $("#yesBtn");

const modal = $("#modal");
const closeModal = $("#closeModal");
const againBtn = $("#againBtn");
const shareBtn = $("#shareBtn");

const confettiCanvas = $("#confetti");
const song = $("#song");
const musicBtn = $("#musicBtn");
const sparkleBtn = $("#sparkleBtn");

const floatLayer = $("#floatLayer");
const starsCanvas = $("#stars");
const photo = $("#photo");

/** ==============================
 *  Init text
 *  ============================== */
herNameEl.textContent = SETTINGS.herName;
yourNameEl.textContent = SETTINGS.yourName;

/** ==============================
 *  Date pill (uses local date)
 *  ============================== */
(() => {
  const d = new Date();
  const opts = { month: "short", day: "numeric" };
  const nice = d.toLocaleDateString(undefined, opts);
  datePill.textContent = `${nice} • Valentine Mode`;
})();

/** ==============================
 *  Days together (optional)
 *  ============================== */
(() => {
  if (!SETTINGS.anniversaryISO) return;
  const start = new Date(SETTINGS.anniversaryISO + "T00:00:00");
  const now = new Date();
  const ms = now - start;
  const days = Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
  daysTogetherEl.textContent = days.toLocaleString();
})();

/** ==============================
 *  Typewriter
 *  ============================== */
async function typeLine(line) {
  typeEl.textContent = "";
  for (let i = 0; i < line.length; i++) {
    typeEl.textContent += line[i];
    await sleep(28 + Math.random() * 32);
  }
}

async function eraseLine() {
  const text = typeEl.textContent;
  for (let i = text.length; i >= 0; i--) {
    typeEl.textContent = text.slice(0, i);
    await sleep(12 + Math.random() * 18);
  }
}

async function runTypewriter() {
  let idx = 0;
  while (true) {
    const line = SETTINGS.typewriterLines[idx % SETTINGS.typewriterLines.length];
    await typeLine(line);
    await sleep(900);
    await eraseLine();
    await sleep(220);
    idx++;
  }
}

/** ==============================
 *  Floating hearts
 *  ============================== */
function spawnHeart() {
  const h = document.createElement("div");
  h.className = "floatHeart";
  const size = 10 + Math.random() * 18;
  const left = Math.random() * 100;
  const dur = 3.2 + Math.random() * 3.4;

  h.style.left = `${left}vw`;
  h.style.width = `${size}px`;
  h.style.height = `${size}px`;
  h.style.animationDuration = `${dur}s`;
  // subtle color variety
  const colors = [
    "rgba(255,79,216,.55)",
    "rgba(255,42,109,.52)",
    "rgba(255,211,107,.45)"
  ];
  h.style.background = colors[Math.floor(Math.random() * colors.length)];

  floatLayer.appendChild(h);
  setTimeout(() => h.remove(), dur * 1000);
}

setInterval(spawnHeart, 240);

/** ==============================
 *  "No" button dodge
 *  ============================== */
function dodgeNoButton() {
  const chaos = Math.min(3, Math.max(1, SETTINGS.noButtonChaos));
  const amp = 110 * chaos;

  const rect = noBtn.getBoundingClientRect();
  const safePad = 14;

  const maxX = Math.min(window.innerWidth - rect.width - safePad, rect.left + amp);
  const minX = Math.max(safePad, rect.left - amp);

  const maxY = Math.min(window.innerHeight - rect.height - safePad, rect.top + amp);
  const minY = Math.max(safePad, rect.top - amp);

  const x = rand(minX, maxX);
  const y = rand(minY, maxY);

  // Use fixed positioning trick so it can move freely
  noBtn.style.position = "fixed";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
}

noBtn.addEventListener("mouseenter", dodgeNoButton);
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  dodgeNoButton();
}, { passive: false });

/** ==============================
 *  YES -> celebrate
 *  ============================== */
yesBtn.addEventListener("click", () => {
  openModal();
  burstConfetti();
  sparkleBurst(18);
  tryPlaySong();
});

function openModal(){
  modal.classList.add("show");
}
function close(){
  modal.classList.remove("show");
}
closeModal.addEventListener("click", close);
modal.addEventListener("click", (e) => {
  if (e.target === modal) close();
});

againBtn.addEventListener("click", () => {
  burstConfetti();
  sparkleBurst(22);
});

shareBtn.addEventListener("click", async () => {
  const msg = `YES 💘 I’m your Valentine! — ${SETTINGS.herName}`;
  try {
    await navigator.clipboard.writeText(msg);
    shareBtn.textContent = "Copied 😌";
    setTimeout(() => (shareBtn.textContent = "Copy a cute message"), 1200);
  } catch {
    alert(msg);
  }
});

/** ==============================
 *  Confetti (canvas)
 *  ============================== */
let confettiRunning = false;

function burstConfetti() {
  confettiCanvas.classList.add("show");
  const ctx = confettiCanvas.getContext("2d");

  resizeCanvas(confettiCanvas);

  const W = confettiCanvas.width;
  const H = confettiCanvas.height;

  const pieces = Array.from({ length: 180 }, () => ({
    x: Math.random() * W,
    y: -20 - Math.random() * H * 0.25,
    w: 6 + Math.random() * 8,
    h: 10 + Math.random() * 10,
    vy: 2 + Math.random() * 5,
    vx: -2 + Math.random() * 4,
    rot: Math.random() * Math.PI,
    vr: -0.12 + Math.random() * 0.24,
    color: pick([
      "rgba(255,79,216,.95)",
      "rgba(255,42,109,.95)",
      "rgba(255,211,107,.95)",
      "rgba(255,255,255,.95)"
    ])
  }));

  const start = performance.now();
  const duration = 3200;

  confettiRunning = true;

  function frame(t) {
    if (!confettiRunning) return;
    const elapsed = t - start;

    ctx.clearRect(0, 0, W, H);

    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.vy += 0.02; // gravity

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (elapsed < duration) {
      requestAnimationFrame(frame);
    } else {
      confettiRunning = false;
      confettiCanvas.classList.remove("show");
      ctx.clearRect(0, 0, W, H);
    }
  }

  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => resizeCanvas(confettiCanvas));

/** ==============================
 *  Stars background (canvas)
 *  ============================== */
function initStars() {
  const ctx = starsCanvas.getContext("2d");
  resizeCanvas(starsCanvas);

  const W = starsCanvas.width;
  const H = starsCanvas.height;

  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.8,
    a: 0.25 + Math.random() * 0.6,
    tw: 0.004 + Math.random() * 0.01
  }));

  function draw() {
    resizeCanvas(starsCanvas, true);
    const w = starsCanvas.width;
    const h = starsCanvas.height;

    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.a += s.tw;
      if (s.a > 0.95 || s.a < 0.2) s.tw *= -1;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${s.a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

window.addEventListener("resize", () => resizeCanvas(starsCanvas));

/** ==============================
 *  Photo auto-show if exists
 *  ============================== */
photo.addEventListener("load", () => {
  // If photo loads, show it and hide placeholder via CSS stacking.
  photo.style.display = "block";
});
photo.addEventListener("error", () => {
  // Leave placeholder visible
});

/** ==============================
 *  Music toggle (optional song.mp3)
 *  ============================== */
let musicOn = false;

async function tryPlaySong() {
  if (!song) return;
  try {
    await song.play();
    musicOn = true;
    musicBtn.classList.add("on");
  } catch {
    // autoplay may be blocked until user clicks Music
  }
}

musicBtn.addEventListener("click", async () => {
  if (!song) return;
  try {
    if (!musicOn) {
      await song.play();
      musicOn = true;
      musicBtn.querySelector(".label").textContent = "Music: On";
    } else {
      song.pause();
      musicOn = false;
      musicBtn.querySelector(".label").textContent = "Music";
    }
  } catch {
    alert("Add a file named song.mp3 into this folder to enable music 🙂");
  }
});

/** ==============================
 *  Sparkle button
 *  ============================== */
sparkleBtn.addEventListener("click", () => sparkleBurst(22));

function sparkleBurst(n = 18) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.textContent = pick(["✦","✧","✨","⋆"]);
    s.style.position = "fixed";
    s.style.left = `${Math.random() * 100}vw`;
    s.style.top = `${Math.random() * 100}vh`;
    s.style.fontSize = `${14 + Math.random() * 18}px`;
    s.style.opacity = "0";
    s.style.pointerEvents = "none";
    s.style.zIndex = "30";
    s.style.filter = "drop-shadow(0 10px 18px rgba(255,211,107,.18))";
    document.body.appendChild(s);

    const life = 700 + Math.random() * 700;
    const driftX = -30 + Math.random() * 60;
    const driftY = -40 + Math.random() * 60;

    s.animate([
      { transform: "translate(0,0) scale(.8)", opacity: 0 },
      { transform: "translate(0,0) scale(1.15)", opacity: 1, offset: 0.2 },
      { transform: `translate(${driftX}px,${driftY}px) scale(.9)`, opacity: 0 }
    ], { duration: life, easing: "cubic-bezier(.2,.8,.2,1)" });

    setTimeout(() => s.remove(), life + 50);
  }
}

/** ==============================
 *  Utilities
 *  ============================== */
function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }
function rand(min, max){ return Math.random() * (max - min) + min; }
function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

function resizeCanvas(canvas, skipReinit=false){
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  // If canvas is not laid out (e.g., display:none), fall back to window size
  const w = rect.width || window.innerWidth;
  const h = rect.height || window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/** ==============================
 *  Start
 *  ============================== */
initStars();
runTypewriter();


/** ==============================
 *  Cursor hearts (tiny trail)
 *  ============================== */
let lastHeart = 0;
window.addEventListener("pointermove", (e) => {
  const now = performance.now();
  if (now - lastHeart < 35) return; // throttle
  lastHeart = now;
  spawnCursorHeart(e.clientX, e.clientY);
});

function spawnCursorHeart(x, y){
  const h = document.createElement("div");
  h.className = "cursorHeart";
  h.style.left = `${x}px`;
  h.style.top = `${y}px`;
  document.body.appendChild(h);

  const life = 650 + Math.random() * 450;
  const dx = -18 + Math.random() * 36;
  const dy = -22 + Math.random() * 44;
  const scale = 0.8 + Math.random() * 0.8;

  h.animate([
    { transform: "translate(0,0) rotate(45deg) scale(.7)", opacity: 0 },
    { transform: "translate(0,0) rotate(45deg) scale(1)", opacity: 1, offset: 0.2 },
    { transform: `translate(${dx}px,${dy}px) rotate(45deg) scale(${scale})`, opacity: 0 }
  ], { duration: life, easing: "cubic-bezier(.2,.8,.2,1)" });

  setTimeout(() => h.remove(), life + 40);
}
