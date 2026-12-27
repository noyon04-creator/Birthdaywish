// ===== EASY SETTINGS (ekhane nijeder info bosao) =====
const GF_NAME = "My Love"; // O'r naam ba nickname ekhane likho
const TARGET_DATE_ISO = "2027-01-01T00:00:00+06:00"; // Jan 1, 2027 Bangladesh time
const TEST_MODE = false; // true korle ekhon-i 3ta slide test korte parbe!
// ======================================================

document.getElementById("gf-name").textContent = GF_NAME;

const countdownScreen = document.getElementById("countdown-screen");
const surpriseScreen = document.getElementById("surprise-screen");
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const notifyBtn = document.getElementById("notify-btn");
const reminderBtn = document.getElementById("reminder-btn");
const notifyStatus = document.getElementById("notify-status");
const toast = document.getElementById("midnight-toast");

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const stepLabel = document.getElementById("step-label");

let unlocked = false;
let timerInterval = null;
let scratchInitialized = false;

function pad(num) {
  return String(Math.max(0, num)).padStart(2, "0");
}

function goToSlide(index) {
  slides.forEach((s, i) => s.classList.toggle("active", i === index));
  dots.forEach((d, i) => d.classList.toggle("active", i === index));
  stepLabel.textContent = `Part ${index + 1} of ${slides.length}`;

  if (index === 1 && !scratchInitialized) {
    initScratchCard();
    scratchInitialized = true;
  }
  if (index === 2) {
    launchConfetti(100);
  }
}

function unlockSurprise(fromMidnight) {
  if (unlocked) return;
  unlocked = true;
  if (timerInterval) clearInterval(timerInterval);

  countdownScreen.classList.add("hidden");
  surpriseScreen.classList.remove("hidden");
  goToSlide(0);
  launchConfetti(140);

  if (fromMidnight) {
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 7000);

    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("🎉 Happy Birthday & Happy New Year!", {
        body: `It's 12:00 AM, ${GF_NAME}! Your surprise is unlocked ❤️`
      });
    }
  }
}

function updateCountdown() {
  if (TEST_MODE) {
    unlockSurprise(true);
    return;
  }

  const now = Date.now();
  const target = new Date(TARGET_DATE_ISO).getTime();
  const diff = target - now;

  if (diff <= 0) {
    unlockSurprise(true);
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);
}

// Slide navigation buttons
document.getElementById("next-to-2").addEventListener("click", () => goToSlide(1));
document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = Number(btn.getAttribute("data-go"));
    goToSlide(target);
  });
});

// Browser Notification Permission
notifyBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    notifyStatus.textContent = "Tomar browser notification support kore na — Calendar Reminder save kore rakho!";
    return;
  }

  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    notifyStatus.textContent = "✅ Alert ON! Page open thakle thik 12tai notification jabe.";
    notifyBtn.textContent = "✅ 12 AM Alert Enabled";
  } else {
    notifyStatus.textContent = "Notification blocked. Niche 'Save Phone Reminder'-e tap koro!";
  }
});

// Download .ics Phone Calendar Reminder
reminderBtn.addEventListener("click", () => {
  const siteUrl = window.location.href;
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Birthday Surprise//EN",
    "BEGIN:VEVENT",
    "DTSTART:20261231T180000Z", // 2027-01-01 00:00:00 GMT+6
    "DTEND:20261231T183000Z",
    "SUMMARY:Open Your Birthday Surprise!",
    `DESCRIPTION:Happy Birthday & Happy New Year! Open: ${siteUrl}`,
    `URL:${siteUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:It's 12:00 AM! Open your birthday surprise!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "birthday-surprise-reminder.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  notifyStatus.textContent = "📅 Reminder downloaded! File-ta open kore Calendar-e save koro.";
});

// Blow Candles (Slide 1 -> reveals Next Surprise button)
const blowBtn = document.getElementById("blow-btn");
const wishMsg = document.getElementById("wish-msg");
const nextTo2 = document.getElementById("next-to-2");

blowBtn.addEventListener("click", () => {
  document.querySelectorAll(".flame").forEach((flame) => flame.classList.add("out"));
  document.querySelectorAll(".smoke").forEach((s) => s.classList.remove("hidden"));
  blowBtn.textContent = "✨ Wishes Blown!";
  blowBtn.disabled = true;
  wishMsg.classList.remove("hidden");
  nextTo2.classList.remove("hidden");
  launchConfetti(160);
  if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
});

// Scratch Card (Slide 2)
function initScratchCard() {
  const canvas = document.getElementById("scratch-canvas");
  const revealBtn = document.getElementById("reveal-btn");
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width || 320;
  canvas.height = rect.height || 190;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#ffd166");
  gradient.addColorStop(1, "#ff6b9d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1b112c";
  ctx.font = "600 18px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Scratch Here ✨", canvas.width / 2, canvas.height / 2);

  let isDrawing = false;
  let cleared = false;

  function scratch(e) {
    if (!isDrawing || cleared) return;
    e.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = clientX - bounds.left;
    const y = clientY - bounds.top;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function revealAll() {
    if (cleared) return;
    cleared = true;
    canvas.style.opacity = "0";
    setTimeout(() => canvas.classList.add("hidden"), 450);
    revealBtn.classList.add("hidden");
    launchConfetti(100);
  }

  function checkProgress() {
    if (cleared) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < pixels.length; i += 16) {
      if (pixels[i] === 0) transparent++;
    }
    const percent = transparent / (pixels.length / 16);
    if (percent > 0.4) {
      revealAll();
    }
  }

  canvas.addEventListener("mousedown", (e) => { isDrawing = true; scratch(e); });
  canvas.addEventListener("mousemove", scratch);
  window.addEventListener("mouseup", () => { if (isDrawing) { isDrawing = false; checkProgress(); } });

  canvas.addEventListener("touchstart", (e) => { isDrawing = true; scratch(e); }, { passive: false });
  canvas.addEventListener("touchmove", scratch, { passive: false });
  canvas.addEventListener("touchend", () => { isDrawing = false; checkProgress(); });

  revealBtn.addEventListener("click", revealAll);
}

// Lightweight Confetti Engine
const confettiCanvas = document.getElementById("confetti-canvas");
const cCtx = confettiCanvas.getContext("2d");
let pieces = [];
let animId = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfetti);
resizeConfetti();

function launchConfetti(count = 120) {
  const colors = ["#ff6b9d", "#ffd166", "#ffffff", "#a8dadc", "#c77dff"];
  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 140,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: 2.5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2
    });
  }
  if (!animId) animateConfetti();
}

function animateConfetti() {
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  pieces = pieces.filter((p) => p.y < confettiCanvas.height + 20);

  for (const p of pieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vRot;
    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.rot);
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    cCtx.restore();
  }

  if (pieces.length > 0) {
    animId = requestAnimationFrame(animateConfetti);
  } else {
    animId = null;
  }
}

document.getElementById("more-confetti-btn").addEventListener("click", () => {
  launchConfetti(140);
});

// Start Timer
updateCountdown();
timerInterval = setInterval(updateCountdown, 1000);
