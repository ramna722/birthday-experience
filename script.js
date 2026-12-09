/* =========================================================
   THE BIRTHDAY EXPERIENCE: script.js  (Phase 5)
   1. Setup   2. Navigation   3. Progress dots
   4. Page 2: Yes / No   5. Page 3: Gift   6. Page 4: Cake
   7. Page 5: Quiz   8. Page 6: Fortune   9. Reset
   10. Starfield + confetti   11. Start-up
   ========================================================= */

/* ---------- 1. SETUP ---------- */
const pages = document.querySelectorAll(".page");
const totalPages = pages.length;          // 7
const dotsContainer = document.getElementById("progressDots");
let currentPage = 1;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// Delayed actions are tracked so "Experience It Again" can cancel any that are waiting.
let pendingTimers = [];
function later(action, milliseconds) {
  const id = setTimeout(action, milliseconds);
  pendingTimers.push(id);
}
function cancelPendingTimers() {
  pendingTimers.forEach(clearTimeout);
  pendingTimers = [];
}

/* ---------- 2. PAGE NAVIGATION ---------- */

function goToPage(n) {
  if (n < 1 || n > totalPages) return;

  pages.forEach(function (page) {
    const isTarget = Number(page.dataset.page) === n;
    page.classList.toggle("is-active", isTarget);
    if (isTarget) page.scrollTop = 0;
  });

  currentPage = n;
  updateDots();
  moveFocusToHeading(n);
  playSound("navigate");
  onPageEnter(n);
}

// Things that happen when a page appears.
function onPageEnter(n) {
  if (n === 4) {
    later(function () { playSound("candleLight"); }, 500);
  }
  if (n === 7) {
    later(function () {
      playSound("finale");
      burstConfetti(width / 2, height * 0.35, 50, true);
    }, 600);
  }
}

function moveFocusToHeading(n) {
  const page = document.querySelector('.page[data-page="' + n + '"]');
  const heading = page.querySelector("h1, h2");
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

document.querySelectorAll("[data-goto]").forEach(function (button) {
  button.addEventListener("click", function () {
    goToPage(Number(button.dataset.goto));
  });
});

/* ---------- 3. PROGRESS DOTS ---------- */

function buildDots() {
  for (let i = 1; i <= totalPages; i++) {
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.setAttribute("aria-hidden", "true");
    dotsContainer.appendChild(dot);
  }
}

function updateDots() {
  dotsContainer.querySelectorAll(".dot").forEach(function (dot, index) {
    const number = index + 1;
    dot.classList.toggle("is-done", number < currentPage);
    dot.classList.toggle("is-current", number === currentPage);
  });
}

/* ---------- 4. PAGE 2: THE YES OR NO CHALLENGE ---------- */

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const choiceArea = document.getElementById("choiceArea");
const challengeMessage = document.getElementById("challengeMessage");

const noMessages = [
  "Are you sure? This opportunity is quite exclusive.",
  "Interesting decision. Unfortunately, NO disagrees.",
  "At this point, I admire your persistence.",
  "Your confidence is impressive. Your decision-making, questionable.",
  "Are you avoiding happiness or just testing this website?",
  "The button is clearly not cooperating with you."
];
const persistenceMessage = "Your persistence deserves recognition. Your decision, however, does not.";

let noAttempts = 0;
let lastDodgeTime = 0;

// Do the two rectangles overlap (with a little breathing room)?
function overlaps(a, b, gap) {
  return a.left < b.left + b.width + gap && a.left + a.width + gap > b.left &&
         a.top < b.top + b.height + gap && a.top + a.height + gap > b.top;
}

function moveNoButton() {
  // First time: switch the button to free movement, starting from where it sits now.
  if (!noBtn.classList.contains("is-moving")) {
    const startLeft = noBtn.offsetLeft;
    const startTop = noBtn.offsetTop;
    noBtn.style.width = "auto";
    noBtn.classList.add("is-moving");
    noBtn.style.left = startLeft + "px";
    noBtn.style.top = startTop + "px";
    void noBtn.offsetWidth;               // lets the browser register the start position
  }

  // The highest left/top the button can have and still stay inside the box.
  const maxLeft = Math.max(0, choiceArea.clientWidth - noBtn.offsetWidth);
  const maxTop = Math.max(0, choiceArea.clientHeight - noBtn.offsetHeight);

  const yesBox = { left: yesBtn.offsetLeft, top: yesBtn.offsetTop, width: yesBtn.offsetWidth, height: yesBtn.offsetHeight };
  const size = { width: noBtn.offsetWidth, height: noBtn.offsetHeight };

  // Try random spots until one is clear of the YES button and far from where NO is now.
  let best = { left: 0, top: 0 };
  for (let attempt = 0; attempt < 25; attempt++) {
    const left = Math.random() * maxLeft;
    const top = Math.random() * maxTop;
    best = { left: left, top: top };
    const farEnough = Math.hypot(left - noBtn.offsetLeft, top - noBtn.offsetTop) > 80;
    if (farEnough && !overlaps({ left: left, top: top, width: size.width, height: size.height }, yesBox, 12)) break;
  }

  noBtn.style.left = best.left + "px";
  noBtn.style.top = best.top + "px";
}

// Called whenever someone tries to reach the NO button (mouse, touch or keyboard).
function dodgeNo() {
  const now = Date.now();
  if (now - lastDodgeTime < 300) return;  // one attempt = one count, even if several events fire
  lastDodgeTime = now;

  noAttempts++;
  challengeMessage.textContent = noAttempts <= noMessages.length
    ? noMessages[noAttempts - 1]
    : persistenceMessage;

  playSound("noPop");
  moveNoButton();
}

noBtn.addEventListener("pointerenter", dodgeNo);   // mouse arrives
noBtn.addEventListener("pointerdown", dodgeNo);    // finger touches
noBtn.addEventListener("click", dodgeNo);          // keyboard (Enter or Space)

yesBtn.addEventListener("click", function () {
  yesBtn.disabled = true;
  noBtn.classList.add("is-hidden");
  challengeMessage.textContent = "Finally! A decision we can both be proud of.";
  playSound("yes");

  // Start the background music now, unless she has already used the music button herself
  if (!musicTouched) {
    musicTouched = true;
    startMusic();
  }

  burstConfetti(width / 2, height / 2, 40, true);
  later(function () { goToPage(3); }, 1700);
});

function resetChallenge() {
  noAttempts = 0;
  yesBtn.disabled = false;
  noBtn.classList.remove("is-moving", "is-hidden");
  noBtn.removeAttribute("style");
  challengeMessage.textContent = "";
}

/* ---------- 5. PAGE 3: THE GIFT ---------- */

const giftBox = document.getElementById("giftBox");
const giftHint = document.getElementById("giftHint");
const giftNextBtn = document.getElementById("giftNextBtn");

giftBox.addEventListener("click", function () {
  if (giftBox.classList.contains("is-open")) return;

  giftBox.classList.add("is-open");
  giftBox.setAttribute("aria-label", "The gift is open");
  giftHint.textContent = "Surprise!";
  playSound("giftOpen");

  const box = giftBox.getBoundingClientRect();
  burstConfetti(box.left + box.width / 2, box.top + 40, 70, false);

  later(function () {
    giftNextBtn.classList.remove("is-hidden");
    giftNextBtn.focus();
  }, 1000);
});

function resetGift() {
  giftBox.classList.remove("is-open");
  giftBox.setAttribute("aria-label", "Click to open the gift");
  giftHint.textContent = "Tap the gift to open it";
  giftNextBtn.classList.add("is-hidden");
}

/* ---------- 6. PAGE 4: THE CAKE ---------- */

const cake = document.getElementById("cake");
const blowBtn = document.getElementById("blowBtn");
const cakeNextBtn = document.getElementById("cakeNextBtn");
const cakeMessage = document.getElementById("cakeMessage");

blowBtn.addEventListener("click", function () {
  if (cake.classList.contains("is-out")) return;

  cake.classList.add("is-out");
  blowBtn.classList.add("is-hidden");
  playSound("candleBlow");

  later(function () {
    cakeMessage.textContent = "Well done. Your wish has been submitted. Processing time may vary.";
    playSound("celebrate");
    const box = cake.getBoundingClientRect();
    burstConfetti(box.left + box.width / 2, box.top + 20, 80, true);
    cakeNextBtn.classList.remove("is-hidden");
    cakeNextBtn.focus();
  }, 700);
});

function resetCake() {
  cake.classList.remove("is-out");
  blowBtn.classList.remove("is-hidden");
  cakeNextBtn.classList.add("is-hidden");
  cakeMessage.textContent = "";
}

/* ---------- 7. PAGE 5: THE QUIZ ---------- */

const quizQuestions = [
  { question: "Money or unlimited holidays?",                         a: "Money",                   b: "Unlimited holidays" },
  { question: "Time travel to the past or the future?",               a: "The past",                b: "The future" },
  { question: "Read minds or become invisible?",                      a: "Read minds",              b: "Become invisible" },
  { question: "Be ridiculously lucky or ridiculously intelligent?",   a: "Ridiculously lucky",      b: "Ridiculously intelligent" },
  { question: "Unlimited free food or unlimited free travel?",        a: "Unlimited free food",     b: "Unlimited free travel" }
];

const quizCard = document.getElementById("quizCard");
const quizQuestion = document.getElementById("quizQuestion");
const quizCounter = document.getElementById("quizCounter");
const quizBar = document.getElementById("quizBar");
const quizChosen = document.getElementById("quizChosen");
const quizResult = document.getElementById("quizResult");
const answerButtons = [document.getElementById("answerA"), document.getElementById("answerB")];

let quizIndex = 0;
let quizAnswers = [];   // kept in memory only; nothing is sent anywhere

function showQuestion(index) {
  const q = quizQuestions[index];
  quizQuestion.textContent = q.question;
  answerButtons[0].textContent = q.a;
  answerButtons[1].textContent = q.b;
  quizCounter.textContent = "Question " + (index + 1) + " of " + quizQuestions.length;
  quizBar.style.width = ((index + 1) / quizQuestions.length * 100) + "%";
  quizChosen.textContent = "";
  answerButtons.forEach(function (button) {
    button.disabled = false;
    button.classList.remove("is-selected");
  });
}

function chooseAnswer(button) {
  answerButtons.forEach(function (b) { b.disabled = true; });
  button.classList.add("is-selected");
  quizChosen.textContent = "You chose: " + button.textContent;
  quizAnswers.push(button.textContent);
  playSound("select");

  later(function () {
    quizCard.classList.add("is-changing");            // fade the old question out
    later(function () {
      quizIndex++;
      if (quizIndex < quizQuestions.length) {
        showQuestion(quizIndex);
        quizCard.classList.remove("is-changing");     // fade the new question in
      } else {
        finishQuiz();
      }
    }, 380);
  }, 1000);
}

function finishQuiz() {
  quizCard.classList.add("is-hidden");
  quizCounter.textContent = "All " + quizQuestions.length + " questions complete";
  quizResult.classList.remove("is-hidden");
  playSound("celebrate");
}

answerButtons.forEach(function (button) {
  button.addEventListener("click", function () { chooseAnswer(button); });
});

function resetQuiz() {
  quizIndex = 0;
  quizAnswers = [];
  quizCard.classList.remove("is-hidden", "is-changing");
  quizResult.classList.add("is-hidden");
  showQuestion(0);
}

/* ---------- 8. PAGE 6: DUAS ---------- */

const duas = [
  {
    arabic: "رَبِّ زِدْنِي عِلْمًا",
    wish: "May Allah increase you in knowledge.",
    source: "Qur'an 20:114"
  },
  {
    arabic: "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
    wish: "May Allah open your heart and make all your affairs easy.",
    source: "Qur'an 20:25-26"
  },
  {
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    wish: "May Allah grant you goodness in this world and in the next.",
    source: "Qur'an 2:201"
  },
  {
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",
    wish: "May Allah grant you guidance, piety, and self-sufficiency.",
    source: "Sahih Muslim"
  },
  {
    arabic: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    wish: "May Allah help you to remember Him, thank Him, and worship Him well.",
    source: "Abu Dawud"
  },
  {
    arabic: "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ",
    wish: "May Allah make you grateful for His blessings and keep you doing good that pleases Him.",
    source: "Qur'an 46:15"
  }
];

const MAX_DUAS = 4;   // how many duas he receives before the button disappears

const fortuneCard = document.getElementById("fortuneCard");
const fortuneText = document.getElementById("fortuneText");
const duaArabic = document.getElementById("duaArabic");
const duaCounter = document.getElementById("duaCounter");
const fortuneBtn = document.getElementById("fortuneBtn");
const fortuneNextBtn = document.getElementById("fortuneNextBtn");

let duaOrder = [];
let duaShown = 0;

// Shuffle the six duas and keep the first four, so none ever repeats.
function pickDuaOrder() {
  const order = duas.map(function (dua, index) { return index; });
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = order[i];
    order[i] = order[j];
    order[j] = temp;
  }
  return order.slice(0, MAX_DUAS);
}
duaOrder = pickDuaOrder();

fortuneBtn.addEventListener("click", function () {
  fortuneBtn.disabled = true;
  fortuneCard.classList.remove("is-revealed");
  duaArabic.textContent = "";
  duaCounter.textContent = "";
  fortuneText.textContent = "Receiving a dua…";
  playSound("fortuneBuild");

  later(function () {
    const dua = duas[duaOrder[duaShown]];
    duaShown++;

    duaArabic.textContent = dua.arabic;
    fortuneText.textContent = dua.wish;
    duaCounter.textContent = "Dua " + duaShown + " of " + MAX_DUAS + " · " + dua.source;
    void fortuneCard.offsetWidth;                    // lets the reveal animation replay
    fortuneCard.classList.add("is-revealed");
    playSound("fortuneReveal");

    const box = fortuneCard.getBoundingClientRect();
    burstConfetti(box.left + box.width / 2, box.top + box.height / 2, 35, true);

    fortuneNextBtn.classList.remove("is-hidden");

    if (duaShown >= MAX_DUAS) {
      fortuneBtn.classList.add("is-hidden");         // no more duas: only Continue remains
      fortuneNextBtn.focus();
    } else {
      fortuneBtn.textContent = "Receive Another Dua";
      fortuneBtn.disabled = false;
    }
  }, 1500);
});

function resetFortune() {
  duaOrder = pickDuaOrder();
  duaShown = 0;
  fortuneCard.classList.remove("is-revealed");
  duaArabic.textContent = "";
  duaCounter.textContent = "";
  fortuneText.textContent = "Tap the button to receive a dua…";
  fortuneBtn.textContent = "Receive a Dua";
  fortuneBtn.classList.remove("is-hidden");
  fortuneBtn.disabled = false;
  fortuneNextBtn.classList.add("is-hidden");
}

/* ---------- 9. RESET ("Experience It Again") ---------- */

function resetExperience() {
  cancelPendingTimers();
  resetChallenge();
  resetGift();
  resetCake();
  resetQuiz();
  resetFortune();
  confetti = [];
  goToPage(1);
}

document.getElementById("restartBtn").addEventListener("click", resetExperience);

/* ---------- 10. STARFIELD + CONFETTI ---------- */

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let stars = [];
let specks = [];
let confetti = [];
let width = 0;
let height = 0;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  createStars();
  if (prefersReducedMotion) drawFrame(0);
}

function createStars() {
  const starCount = Math.min(160, Math.floor((width * height) / 9000));
  stars = [];
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.2 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.002 + 0.0008
    });
  }

  const speckCount = width < 600 ? 14 : 28;
  specks = [];
  for (let i = 0; i < speckCount; i++) {
    specks.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.8,
      rise: Math.random() * 0.25 + 0.08,
      sway: Math.random() * Math.PI * 2
    });
  }
}

// Throw confetti from a point. goldOnly = true gives a more elegant, gold-and-white look.
function burstConfetti(x, y, count, goldOnly) {
  if (prefersReducedMotion) return;        // no confetti for people who prefer less motion
  const colours = goldOnly
    ? ["#f1dfb0", "#c9a45c", "#ffffff"]
    : ["#f1dfb0", "#c9a45c", "#b9a9e8", "#ffffff", "#8f7bd1"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const power = Math.random() * 7 + 2;
    confetti.push({
      x: x, y: y,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power - 4,
      size: Math.random() * 6 + 4,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      colour: colours[Math.floor(Math.random() * colours.length)],
      life: 1
    });
  }
}

function drawFrame(time) {
  ctx.clearRect(0, 0, width, height);

  stars.forEach(function (star) {
    const brightness = 0.35 + 0.65 * Math.abs(Math.sin(time * star.speed + star.phase));
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, " + brightness.toFixed(2) + ")";
    ctx.fill();
  });

  specks.forEach(function (speck) {
    if (!prefersReducedMotion) {
      speck.y -= speck.rise;
      speck.x += Math.sin(time * 0.0005 + speck.sway) * 0.15;
      if (speck.y < -10) {
        speck.y = height + 10;
        speck.x = Math.random() * width;
      }
    }
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, speck.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(241, 223, 176, 0.55)";
    ctx.shadowColor = "rgba(201, 164, 92, 0.9)";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // Confetti pieces: fall with gravity, slowly fade, then disappear
  confetti.forEach(function (piece) {
    piece.vy += 0.18;
    piece.vx *= 0.99;
    piece.x += piece.vx;
    piece.y += piece.vy;
    piece.rotation += piece.spin;
    piece.life -= 0.006;

    ctx.save();
    ctx.globalAlpha = Math.max(piece.life, 0);
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  });
  confetti = confetti.filter(function (piece) {
    return piece.life > 0 && piece.y < height + 30;
  });
}

function animate(time) {
  drawFrame(time);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);

/* ---------- 11. START-UP ---------- */
buildDots();
updateDots();
resizeCanvas();
showQuestion(0);
if (!prefersReducedMotion) requestAnimationFrame(animate);

/* ---------- 12. AUDIO: SOUND EFFECTS + MUSIC ---------- */

const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const muteToggle = document.getElementById("muteToggle");
const volumeSlider = document.getElementById("volumeSlider");

let audioCtx = null;
let masterGain = null;
let soundMuted = false;
let musicWanted = false;                       // does the visitor want music playing?
let musicVolume = Number(volumeSlider.value) / 100;
let fadeTimer = null;
let musicTouched = false;                      // has the visitor already chosen about music?

/* --- Sound effects (generated in code, no files needed) --- */

// Browsers only allow sound after a click, so the audio engine starts on first use.
function getAudioContext() {
  if (!audioCtx) {
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioClass) return null;
    audioCtx = new AudioClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

// One soft musical note. endFreq (optional) makes the pitch glide up or down.
function tone(freq, delay, duration, volume, type, endFreq) {
  const ac = getAudioContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

// A short burst of filtered "air" (used for swooshes, breath and match-strike sounds).
function airBurst(delay, duration, filterType, filterFreq, volume) {
  const ac = getAudioContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const length = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, t);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + duration * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(t);
}

// Musical notes (in Hz) used below
const C5 = 523.25, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5;

// Every sound in the website, by name
const sounds = {
  sparkle:       function () { [C6, E6, 1568, 2093].forEach(function (f, i) { tone(f, i * 0.08, 0.5, 0.05); }); },
  navigate:      function () { airBurst(0, 0.35, "bandpass", 1200, 0.06); tone(330, 0, 0.3, 0.04, "sine", 440); },
  noPop:         function () { tone(700, 0, 0.14, 0.08, "sine", 220); airBurst(0, 0.12, "highpass", 3000, 0.03); },
  yes:           function () { tone(C5, 0, 0.5, 0.08); tone(G5, 0.1, 0.6, 0.08); tone(C6, 0.2, 0.9, 0.07); },
  giftOpen:      function () {
                   airBurst(0, 0.6, "bandpass", 2500, 0.05);
                   [C5, E5, G5, C6, E6].forEach(function (f, i) { tone(f, 0.1 + i * 0.09, 0.9, 0.06); });
                 },
  candleLight:   function () { airBurst(0, 0.18, "highpass", 4000, 0.05); tone(180, 0.05, 0.4, 0.03, "triangle"); },
  candleBlow:    function () { airBurst(0, 0.8, "lowpass", 900, 0.18); },
  celebrate:     function () { [C5, E5, G5, C6].forEach(function (f, i) { tone(f, i * 0.12, 0.8, 0.07); }); },
  select:        function () { tone(880, 0, 0.12, 0.05, "sine", 1100); },
  fortuneBuild:  function () { tone(330, 0, 1.3, 0.04, "sine", 660); airBurst(0, 1.3, "bandpass", 3000, 0.025); },
  fortuneReveal: function () { [C5, E5, G5, C6].forEach(function (f) { tone(f, 0, 1.8, 0.045); }); tone(E6, 0.15, 1.5, 0.04); },
  finale:        function () { [C5, E5, G5, A5].forEach(function (f, i) { tone(f, i * 0.3, 2.4, 0.05); }); }
};

// The one function the rest of the website calls. It can never crash the site.
function playSound(name) {
  if (soundMuted || !sounds[name]) return;
  try {
    if (!getAudioContext()) return;
    sounds[name]();
  } catch (error) {
    console.warn("Sound could not play:", name, error);
  }
}

/* --- Background music (one optional file) --- */

// Smoothly change the music volume so nothing starts or stops abruptly.
function fadeMusicTo(target, milliseconds, whenDone) {
  clearInterval(fadeTimer);
  const startVolume = bgMusic.volume;
  const steps = 20;
  let step = 0;
  fadeTimer = setInterval(function () {
    step++;
    bgMusic.volume = Math.min(1, Math.max(0, startVolume + (target - startVolume) * step / steps));
    if (step >= steps) {
      clearInterval(fadeTimer);
      if (whenDone) whenDone();
    }
  }, milliseconds / steps);
}

function setMusicButton(isOn) {
  musicToggle.setAttribute("aria-pressed", String(isOn));
  musicToggle.setAttribute("aria-label", isOn ? "Pause music" : "Play music");
}

function startMusic() {
  musicWanted = true;
  bgMusic.volume = 0;
  const attempt = bgMusic.play();
  if (attempt && attempt.then) {
    attempt.then(function () {
      setMusicButton(true);
      fadeMusicTo(musicVolume, 1500);
    }).catch(function () {
      // Most likely the music file is missing. The website carries on silently.
      musicWanted = false;
      setMusicButton(false);
      musicToggle.title = "Music file not found";
      musicToggle.setAttribute("aria-label", "Music file not found");
      console.info("Background music not found. Add assets/audio/background-music.mp3");
    });
  }
}

function stopMusic() {
  musicWanted = false;
  setMusicButton(false);
  fadeMusicTo(0, 800, function () { bgMusic.pause(); });
}

musicToggle.addEventListener("click", function () {
  musicTouched = true;                         // her own choice now overrides the automatic start
  playSound("sparkle");
  if (musicWanted) stopMusic(); else startMusic();
});

muteToggle.addEventListener("click", function () {
  soundMuted = !soundMuted;
  bgMusic.muted = soundMuted;
  muteToggle.textContent = soundMuted ? "🔇" : "🔊";
  muteToggle.setAttribute("aria-pressed", String(soundMuted));
  muteToggle.setAttribute("aria-label", soundMuted ? "Unmute all sound" : "Mute all sound");
});

volumeSlider.addEventListener("input", function () {
  musicVolume = Number(volumeSlider.value) / 100;
  if (musicWanted) {
    clearInterval(fadeTimer);
    bgMusic.volume = musicVolume;
  }
});

