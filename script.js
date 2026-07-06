// Change this value to personalize every birthday message on the page.
const birthdayName = "Emma";

const totalCandles = 2;
const candlesEl = document.getElementById("candles");
const windEl = document.getElementById("wind");
const wishButton = document.getElementById("wishButton");
const cakeWrap = document.getElementById("cakeWrap");
const popupBackdrop = document.getElementById("popupBackdrop");
const closePopup = document.getElementById("closePopup");
const floatingLayer = document.getElementById("floatingLayer");
const birthdayAudio = document.getElementById("birthdayAudio");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

// Premium Upgrades DOM Element references
const openLetterBtn = document.getElementById("openLetterBtn");
const mainEnvelope = document.getElementById("mainEnvelope");
const envelopeOverlay = document.getElementById("envelopeOverlay");
const mainWebsiteContent = document.getElementById("mainWebsiteContent");

const popupDelayMs = 2000;
let musicEnabled = false;
let wishStarted = false;
let synthContext = null;
let synthTimers = [];

// Personalize static layout typography assets
document.getElementById("birthdayTitle").textContent = `Happy 20th Birthday, ${birthdayName}!`;
document.getElementById("popupTitle").textContent = `I hope you love your gift, ${birthdayName}! ✨`;
createCandles();
createFloatingBackground();
setupInteractiveGrid();

// PREMIUM ENVELOPE INTRO ENGAGEMENT MECHANISM
openLetterBtn.addEventListener("click", () => {
  mainEnvelope.classList.add("open");
  
  // Wait for the envelope pocket letter slide up animation to finalize, then reveal the site
  setTimeout(() => {
    envelopeOverlay.classList.add("fade-out");
    mainWebsiteContent.classList.remove("main-content-hidden");
    mainWebsiteContent.classList.add("main-content-visible");
    
    // Automatically initialize background sound tracking engine upon entry invitation
    playMusic();
  }, 1200);
});

wishButton.addEventListener("click", startBirthdayMagic);
closePopup.addEventListener("click", closeBirthdayPopup);
popupBackdrop.addEventListener("click", (event) => {
  if (event.target === popupBackdrop) {
    closeBirthdayPopup();
  }
});

musicToggle.addEventListener("click", async () => {
  if (!musicEnabled) {
    await playMusic();
  } else {
    pauseMusic();
  }
});

// Setup touch handlers for premium cards to flip beautifully on mobile click
function setupInteractiveGrid() {
  const cards = document.querySelectorAll(".flip-card");
  cards.forEach(card => {
    card.addEventListener("click", () => {
      card.classList.toggle("flipped");
    });
  });
}

function createCandles() {
  const candlePositions = [34, 66];
  for (let index = 0; index < totalCandles; index += 1) {
    const candle = document.createElement("span");
    candle.className = "candle";
    candle.dataset.index = index;
    candle.style.left = `${candlePositions[index]}%`;
    candle.style.height = `${92 + index * 8}px`;
    candle.style.transform = `translateX(-50%) rotate(${index === 0 ? "-4deg" : "4deg"})`;

    const flame = document.createElement("span");
    flame.className = "flame";
    flame.style.animationDelay = `${index * 0.03}s`;

    candle.appendChild(flame);
    candlesEl.appendChild(candle);
  }
}

function createFloatingBackground() {
  const shapes = ["\u2665", "\u2726", "\u2661", "\u2727", "\u{1F380}"];
  for (let index = 0; index < 26; index += 1) {
    const item = document.createElement("span");
    item.className = "floaty";
    item.textContent = shapes[index % shapes.length];
    item.style.left = `${Math.random() * 100}%`;
    item.style.setProperty("--size", `${16 + Math.random() * 24}px`);
    item.style.setProperty("--duration", `${10 + Math.random() * 10}s`);
    item.style.setProperty("--delay", `${Math.random() * 8}s`);
    floatingLayer.appendChild(item);
  }
}

async function startBirthdayMagic() {
  if (wishStarted) return;
  wishStarted = true;
  wishButton.disabled = true;
  wishButton.textContent = "Your wish is on its way...";

  if (synthContext && synthContext.state === "suspended") {
    await synthContext.resume();
  }

  playMusic();
  playBlowingSound();
  launchMagicalWind();
  blowOutCandlesInSequence();
  setTimeout(showBirthdayPopup, popupDelayMs);
}

async function playMusic() {
  try {
    birthdayAudio.volume = 0.45;
    await birthdayAudio.play();
    musicEnabled = true;
    musicLabel.textContent = "Music On";
    musicToggle.classList.add("playing");
  } catch (error) {
    const success = startFallbackMelody();
    if (success) {
      musicEnabled = true;
      musicLabel.textContent = "Music On";
      musicToggle.classList.add("playing");
    } else {
      musicEnabled = false;
      musicLabel.textContent = "Music Unavailable";
    }
  }
}

function pauseMusic() {
  birthdayAudio.pause();
  stopFallbackMelody();
  musicEnabled = false;
  musicLabel.textContent = "Music Off";
  musicToggle.classList.remove("playing");
}

function startFallbackMelody() {
  stopFallbackMelody();
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return false;

  synthContext = new AudioEngine();
  const notes = [
    264, 264, 297, 264, 352, 330,
    264, 264, 297, 264, 396, 352
  ];
  const lengths = [
    0.22, 0.22, 0.45, 0.45, 0.45, 0.82,
    0.22, 0.22, 0.45, 0.45, 0.45, 0.82
  ];
  
  const playLoop = () => {
    let offset = 0;
    notes.forEach((frequency, index) => {
      const timer = setTimeout(() => playRingtoneNote(frequency, lengths[index]), offset * 1000);
      synthTimers.push(timer);
      offset += lengths[index] + 0.08;
    });
    const loopTimer = setTimeout(playLoop, offset * 1000 + 600);
    synthTimers.push(loopTimer);
  };

  playLoop();
  return true;
}

function playRingtoneNote(frequency, duration) {
  if (!synthContext || synthContext.state === "closed") return;
  try {
    const oscillator = synthContext.createOscillator();
    const gain = synthContext.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, synthContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, synthContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, synthContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(synthContext.destination);
    oscillator.start();
    oscillator.stop(synthContext.currentTime + duration + 0.03);
  } catch (e) {}
}

function stopFallbackMelody() {
  synthTimers.forEach(timer => clearTimeout(timer));
  synthTimers = [];
  if (synthContext) {
    try { synthContext.close(); } catch(e) {}
    synthContext = null;
  }
}

function playBlowingSound() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  try {
    const context = new AudioEngine();
    const noise = context.createBufferSource();
    const buffer = context.createBuffer(1, context.sampleRate * 3.4, context.sampleRate);
    const data = buffer.getChannelData(0);
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    for (let index = 0; index < data.length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
    }

    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(720, context.currentTime);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, context.currentTime + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 3.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    noise.start();
    noise.stop(context.currentTime + 3.4);
    noise.addEventListener("ended", () => context.close());
  } catch (e) {}
}

function launchMagicalWind() {
  windEl.classList.remove("active");
  windEl.innerHTML = "";
  void windEl.offsetWidth;
  windEl.classList.add("active");

  const symbols = ["\u2665", "\u2726", "\u2661", "\u2727", "\u{1F380}"];
  const colors = ["#ff3f91", "#ffffff", "#ffe66d", "#bde7ff", "#ff95c8"];

  for (let index = 0; index < 45; index += 1) {
    const particle = document.createElement("span");
    particle.className = "wind-particle";
    particle.textContent = symbols[index % symbols.length];
    particle.style.setProperty("--x", `${-12 + Math.random() * 20}vw`);
    particle.style.setProperty("--y", `${36 + Math.random() * 28}vh`);
    particle.style.setProperty("--size", `${12 + Math.random() * 20}px`);
    particle.style.setProperty("--color", colors[index % colors.length]);
    particle.style.setProperty("--delay", `${Math.random() * 1.7}s`);
    particle.style.setProperty("--dur", `${2.6 + Math.random() * 1.8}s`);
    particle.style.setProperty("--float", `${-90 + Math.random() * 190}px`);
    document.body.appendChild(particle);
    particle.addEventListener("animationend", () => particle.remove());
  }
}

function blowOutCandlesInSequence() {
  const candles = [...document.querySelectorAll(".candle")];
  candles.forEach((candle, index) => {
    setTimeout(() => {
      candle.classList.add("out");
    }, 1650 + index * 520);
  });

  setTimeout(() => {
    cakeWrap.classList.add("glow");
    celebrate();
  }, 1650 + candles.length * 520 + 1350);
}

function celebrate() {
  document.body.classList.add("celebrating");
  wishButton.textContent = "Wish Sent With Pink Magic!";
  launchConfetti();
  launchHeartBurst();
}

function showBirthdayPopup() {
  popupBackdrop.classList.add("show");
  popupBackdrop.setAttribute("aria-hidden", "false");
}

function launchConfetti() {
  const colors = ["#ff3f91", "#ffe66d", "#baf7e6", "#bde7ff", "#ffffff"];
  for (let index = 0; index < 100; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.setProperty("--x", `${Math.random() * 100}vw`);
    piece.style.setProperty("--color", colors[index % colors.length]);
    piece.style.setProperty("--dur", `${2.5 + Math.random() * 2.2}s`);
    piece.style.transform = `rotate(${Math.random() * 180}deg) `;
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

function launchHeartBurst() {
  const symbols = ["\u2665", "\u2726", "\u2661", "\u2727"];
  const colors = ["#ff3f91", "#ffe66d", "#ffffff", "#bde7ff"];
  for (let index = 0; index < 50; index += 1) {
    const burst = document.createElement("span");
    burst.className = "burst";
    burst.textContent = symbols[index % symbols.length];
    burst.style.setProperty("--x", `${42 + Math.random() * 16}vw`);
    burst.style.setProperty("--y", `${42 + Math.random() * 18}vh`);
    burst.style.setProperty("--dx", `${-260 + Math.random() * 520}px`);
    burst.style.setProperty("--dy", `${-260 + Math.random() * 170}px`);
    burst.style.setProperty("--size", `${18 + Math.random() * 26}px`);
    burst.style.setProperty("--color", colors[index % colors.length]);
    burst.style.setProperty("--dur", `${1.8 + Math.random() * 1.4}s`);
    document.body.appendChild(burst);
    burst.addEventListener("animationend", () => burst.remove());
  }
}

function closeBirthdayPopup() {
  popupBackdrop.classList.remove("show");
  popupBackdrop.setAttribute("aria-hidden", "true");
}