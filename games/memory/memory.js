const photos = (window.PLAYROOM_PHOTOS || []).filter((photo) => photo.id);
const setupPanel = document.getElementById("setup-panel");
const gamePanel = document.getElementById("game-panel");
const memoryGrid = document.getElementById("memory-grid");
const statusTitle = document.getElementById("status-title");
const statusCopy = document.getElementById("status-copy");
const setupMessage = document.getElementById("setup-message");
const startButton = document.getElementById("start-memory");
const restartButton = document.getElementById("restart-memory");
const celebration = document.getElementById("celebration");
const celebrationButton = document.getElementById("celebration-button");
const duoScoreboard = document.getElementById("duo-scoreboard");
const duoPlayerOne = document.getElementById("duo-player-one");
const duoPlayerTwo = document.getElementById("duo-player-two");
const duoCountOne = document.getElementById("duo-count-one");
const duoCountTwo = document.getElementById("duo-count-two");
const duoPairsOne = document.getElementById("duo-pairs-one");
const duoPairsTwo = document.getElementById("duo-pairs-two");

const state = {
  playerMode: "solo",
  mode: "easy",
  count: 4,
  deck: [],
  openCards: [],
  lockBoard: false,
  matches: 0,
  steps: 0,
  selectedKeys: [],
  currentPlayer: 0,
  captures: [[], []],
  feedback: {
    type: "",
    keys: [],
  },
};

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function playTone(frequency, duration, volume, type = "sine", when = 0) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!window.memoryAudioContext) {
    window.memoryAudioContext = new AudioContextClass();
  }
  const context = window.memoryAudioContext;
  if (context.state === "suspended") context.resume();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(context.destination);
  const startAt = context.currentTime + when;
  oscillator.start(startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.stop(startAt + duration);
}

function playFlipSound() {
  playTone(740, 0.18, 0.04, "triangle");
}

function playMatchSound() {
  [
    [659, 0, 0.05],
    [880, 0.12, 0.05],
    [1174, 0.24, 0.04],
  ].forEach(([f, w, v]) => playTone(f, 0.24, v, "triangle", w));
}

function playMissSound() {
  [
    [440, 0, 0.045],
    [370, 0.14, 0.045],
  ].forEach(([f, w, v]) => playTone(f, 0.22, v, "triangle", w));
}

function playFinishSound() {
  [
    [523, 0, 0.08, "triangle"],
    [659, 0.12, 0.08, "triangle"],
    [784, 0.24, 0.1, "triangle"],
    [1046, 0.4, 0.11, "sine"],
    [1318, 0.58, 0.12, "square"],
  ].forEach(([f, w, v, t]) => playTone(f, 0.4, v, t, w));
}

function playerLabel(index) {
  return `שחקן ${index + 1}`;
}

function setStatus(title, copy) {
  statusTitle.textContent = title;
  statusCopy.textContent = copy;
}

function isDuoMode() {
  return state.playerMode === "duo";
}

function isExpertMode() {
  return state.mode === "expert";
}

function usesHiddenCards() {
  return state.mode === "hard" || isExpertMode();
}

function updateSetupSelections() {
  document.querySelectorAll(".player-mode-card").forEach((button) => {
    button.classList.toggle("active", button.dataset.playerMode === state.playerMode);
  });
  document.querySelectorAll(".mode-card").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode);
  });
  document.querySelectorAll(".count-card").forEach((button) => {
    const isMax = button.dataset.count === "max";
    button.classList.toggle("active", (isMax && state.count === photos.length * 2) || Number(button.dataset.count) === state.count);
  });
}

function createDeck() {
  const pairsNeeded = state.count / 2;
  const chosenPhotos = shuffle(photos).slice(0, pairsNeeded);
  state.deck = shuffle(
    chosenPhotos
    .flatMap((photo) => [
      { key: `${photo.id}-a`, pairId: photo.id, title: photo.title, src: photo.gameSrc, matched: false, matchedBy: null },
      { key: `${photo.id}-b`, pairId: photo.id, title: photo.title, src: photo.gameSrc, matched: false, matchedBy: null },
    ])
  );
}

function gridColumns(count) {
  if (count === 4) return 2;
  if (count === 6) return 3;
  if (count === 10) return 5;
  if (count <= 16) return 4;
  if (count <= 24) return 6;
  return 7;
}

function renderDeck() {
  memoryGrid.innerHTML = "";
  memoryGrid.style.gridTemplateColumns = `repeat(${gridColumns(state.count)}, minmax(0, 140px))`;
  state.deck.forEach((card) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `memory-card ${state.mode === "easy" ? "easy" : ""}`;
    button.disabled = card.matched;
    button.dataset.key = card.key;
    if (card.matched) button.classList.add("matched");
    if (card.matchedBy === 0) button.classList.add("captured-player-one");
    if (card.matchedBy === 1) button.classList.add("captured-player-two");
    if (state.selectedKeys.includes(card.key)) button.classList.add("selected");
    if (state.feedback.keys.includes(card.key) && state.feedback.type === "match") button.classList.add("good-pair");
    if (state.feedback.keys.includes(card.key) && state.feedback.type === "miss") button.classList.add("bad-pair");
    button.innerHTML = `
      <div class="memory-inner">
        <div class="memory-face memory-front">✦</div>
        <div class="memory-face memory-back"><img src="${card.src}" alt="${card.title}" /></div>
      </div>
    `;
    if (usesHiddenCards() && state.openCards.includes(card.key)) {
      button.classList.add("flipped");
    }
    button.addEventListener("click", () => handleCardClick(card.key));
    memoryGrid.appendChild(button);
  });
}

function renderCapturedPairs(container, captures) {
  container.innerHTML = "";
  captures.forEach((capture) => {
    const chip = document.createElement("div");
    chip.className = "duo-pair-chip";
    chip.innerHTML = `<img src="${capture.src}" alt="${capture.title}" /><span>${capture.title}</span>`;
    container.appendChild(chip);
  });
}

function updateDuoScoreboard() {
  duoScoreboard.classList.toggle("hidden", !isDuoMode());
  if (!isDuoMode()) return;

  duoCountOne.textContent = String(state.captures[0].length);
  duoCountTwo.textContent = String(state.captures[1].length);
  duoPlayerOne.classList.toggle("active", state.currentPlayer === 0);
  duoPlayerTwo.classList.toggle("active", state.currentPlayer === 1);
  renderCapturedPairs(duoPairsOne, state.captures[0]);
  renderCapturedPairs(duoPairsTwo, state.captures[1]);
}

function setReadyStatus() {
  if (isDuoMode()) {
    const turnLabel = playerLabel(state.currentPlayer);
    setStatus(
      turnLabel,
      state.mode === "easy"
        ? "בוחר שני קלפים גלויים ומנסה לתפוס זוג."
        : isExpertMode()
          ? `פותח שני קלפים ומנסה לזכור. צעדים עד עכשיו: ${state.steps}.`
          : "פותח שני קלפים ומנסה לזכור איפה הכול נמצא."
    );
    return;
  }

  setStatus(
    state.mode === "easy" ? "צדים זוגות" : isExpertMode() ? "קשה מאוד" : "פותחים קלפים",
    state.mode === "easy"
      ? "הכול גלוי. בוחר שני קלפים ובודק אם זה זוג."
      : isExpertMode()
        ? `פותח שני קלפים, זוכר טוב, וסופר צעדים. כרגע: ${state.steps}.`
        : "לוחץ על שני קלפים וזוכר איפה כל תמונה."
  );
}

function switchPlayer() {
  state.currentPlayer = state.currentPlayer === 0 ? 1 : 0;
  updateDuoScoreboard();
}

function rememberCapture(card) {
  if (!isDuoMode()) return;
  if (state.captures[state.currentPlayer].some((capture) => capture.pairId === card.pairId)) return;
  state.captures[state.currentPlayer].push({
    pairId: card.pairId,
    title: card.title,
    src: card.src,
  });
  updateDuoScoreboard();
}

function clearTransientFeedback() {
  state.feedback = { type: "", keys: [] };
  renderDeck();
}

function finishText() {
  if (!isDuoMode()) {
    return {
      title: isExpertMode() ? "השלב הושלם!" : "כל הזוגות נמצאו!",
      copy: isExpertMode() ? `השלב הסתיים ב-${state.steps} צעדים.` : "כל הבראולרים נמצאו. הלוח הושלם.",
      cardTitle: isExpertMode() ? "שלב הושלם" : "כל הזוגות נמצאו!",
      cardCopy: isExpertMode()
        ? `השלב הקשה הסתיים ב-${state.steps} צעדים.`
        : "כל הזוגות נמצאו.",
    };
  }

  const one = state.captures[0].length;
  const two = state.captures[1].length;
  if (one === two) {
    return {
      title: "שוויון",
      copy: "שני הצדדים מצאו הרבה זוגות. הסיבוב נגמר בשוויון.",
      cardTitle: "שוויון",
      cardCopy: "שני הצדדים מצאו אותו מספר זוגות.",
    };
  }

  const winner = one > two ? playerLabel(0) : playerLabel(1);
  return {
    title: `${winner} סיים ראשון!`,
    copy: "הזוגות שנאספו למעלה מראים מי התקדם יותר.",
    cardTitle: `${winner} סיים ראשון!`,
    cardCopy: "נמצאו הרבה זוגות לאורך הסיבוב.",
  };
}

function handleCardClick(key) {
  if (state.lockBoard) return;
  const card = state.deck.find((item) => item.key === key);
  if (!card || card.matched) return;
  if (state.openCards.includes(key) || state.openCards.length === 2) return;
  state.openCards.push(key);
  state.selectedKeys = state.openCards.slice();
  state.feedback = { type: "", keys: [] };
  playFlipSound();
  renderDeck();

  if (state.openCards.length === 1) {
    setStatus(
      isDuoMode() ? `${playerLabel(state.currentPlayer)} בחר קלף` : "קלף אחד נבחר",
      "עכשיו בחר עוד קלף כדי לבדוק אם זה זוג."
    );
    return;
  }

  const [firstKey, secondKey] = state.openCards;
  const first = state.deck.find((item) => item.key === firstKey);
  const second = state.deck.find((item) => item.key === secondKey);

  if (isExpertMode()) {
    state.steps += 1;
  }

  if (first.pairId === second.pairId) {
    first.matched = true;
    second.matched = true;
    first.matchedBy = state.currentPlayer;
    second.matchedBy = state.currentPlayer;
    state.matches += 1;
    state.feedback = { type: "match", keys: [firstKey, secondKey] };
    state.openCards = [];
    state.selectedKeys = [];
    rememberCapture(first);
    playMatchSound();
    setStatus(
      randomFrom([
        `${isDuoMode() ? playerLabel(state.currentPlayer) : "מעולה"} מצא זוג!`,
        "מעולה!",
        "יש התאמה!",
        "עוד זוג!",
      ]),
      isDuoMode()
        ? `הזוג עלה ללוח של השחקן.${isExpertMode() ? ` מספר הצעדים עכשיו הוא ${state.steps}.` : " אפשר לנסות לתפוס עוד זוג."}`
        : randomFrom([
            "נמצא זוג של בראולרים.",
            "הופ, שתי דמויות תואמות!",
            "עוד זוג נמצא.",
            isExpertMode() ? `כרגע נרשמו ${state.steps} צעדים.` : "המסגרת הירוקה מראה שזה זוג נכון.",
          ])
    );
    renderDeck();
    maybeFinish();
    if (!celebration.classList.contains("hidden")) return;
    window.setTimeout(() => {
      clearTransientFeedback();
      setReadyStatus();
      updateDuoScoreboard();
    }, 800);
    return;
  }

  state.lockBoard = true;
  state.feedback = { type: "miss", keys: [firstKey, secondKey] };
  playMissSound();
  setStatus(
    isDuoMode() ? "זה לא זוג" : state.mode === "easy" ? "זה לא זוג" : "לא אותו זוג",
    isDuoMode()
      ? `עוד רגע התור יעבור ל${playerLabel(state.currentPlayer === 0 ? 1 : 0)}.${isExpertMode() ? ` מספר הצעדים: ${state.steps}.` : ""}`
      : state.mode === "easy"
        ? "המסגרת הוורודה מראה שהקלפים לא מתאימים."
        : isExpertMode()
          ? `שני הקלפים לא התאימו. עד עכשיו נרשמו ${state.steps} צעדים.`
          : "שני הקלפים שסומנו לא מתאימים. עוד רגע הם יתהפכו חזרה."
  );
  renderDeck();
  window.setTimeout(() => {
    state.openCards = [];
    state.selectedKeys = [];
    state.feedback = { type: "", keys: [] };
    if (isDuoMode()) {
      switchPlayer();
    }
    state.lockBoard = false;
    renderDeck();
    setReadyStatus();
  }, 1000);
}

function maybeFinish() {
  if (state.matches === state.count / 2) {
    const finish = finishText();
    setStatus(finish.title, finish.copy);
    celebration.querySelector("h2").textContent = finish.cardTitle;
    celebration.querySelector("p").textContent = finish.cardCopy;
    playFinishSound();
    celebration.classList.remove("hidden");
  }
}

function startMemory() {
  state.currentPlayer = 0;
  state.captures = [[], []];
  state.matches = 0;
  state.steps = 0;
  state.openCards = [];
  state.selectedKeys = [];
  state.lockBoard = false;
  state.feedback = { type: "", keys: [] };
  createDeck();
  setupPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  celebration.classList.add("hidden");
  updateDuoScoreboard();
  setReadyStatus();
  renderDeck();
}

document.querySelectorAll(".player-mode-card").forEach((button) => {
  button.addEventListener("click", () => {
    state.playerMode = button.dataset.playerMode;
    updateSetupSelections();
    setupMessage.textContent =
      state.playerMode === "duo"
        ? "במצב שני שחקנים כל אחד אוסף זוגות לעצמו."
        : "משחק זיכרון לשחקן אחד.";
  });
});

document.querySelectorAll(".mode-card").forEach((button) => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    updateSetupSelections();
    setupMessage.textContent =
      state.mode === "easy"
        ? "במצב קל כל הקלפים גלויים, ובוחרים זוגות."
        : state.mode === "expert"
          ? "במצב קשה מאוד הקלפים מתחבאים, ונספרים גם צעדים."
        : "במצב קשה הקלפים מתחבאים וצריך לזכור איפה כל בראולר.";
  });
});

document.querySelectorAll(".count-card").forEach((button) => {
  button.addEventListener("click", () => {
    state.count = button.dataset.count === "max" ? photos.length * 2 : Number(button.dataset.count);
    updateSetupSelections();
    setupMessage.textContent =
      button.dataset.count === "max"
        ? `נבחרו כל ${photos.length} הבראולרים, כלומר ${state.count} קלפים.`
        : `נבחר משחק של ${state.count} קלפים.`;
  });
});

startButton.addEventListener("click", startMemory);
restartButton.addEventListener("click", () => {
  gamePanel.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  celebration.classList.add("hidden");
  updateSetupSelections();
});
celebrationButton.addEventListener("click", () => {
  celebration.classList.add("hidden");
  gamePanel.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  updateSetupSelections();
});

updateSetupSelections();
updateDuoScoreboard();
