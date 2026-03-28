const avatars = (window.PLAYROOM_PHOTOS || []).slice(0, 4).map((photo, index) => ({
  id: index + 1,
  title: photo.title,
  spokenName: photo.title,
  vibe: `${photo.title} power`,
  src: photo.src,
}));

const celebrationMessages = [
  "איזה יופי.",
  "מהלך יפה.",
  "סיבוב מעולה.",
  "כל הכבוד.",
  "התקדמות יפה.",
  "בחרת טוב.",
  "יופי של סיבוב.",
  "שיחקת מצוין.",
  "מעולה.",
  "עוד סיבוב?",
];

const tieMessages = [
  "תיקו נחמד.",
  "תיקו!",
  "עוד סיבוב.",
  "זה היה צמוד.",
  "סיבוב יפה.",
  "שניכם שיחקתם יפה.",
  "הלוח התמלא.",
];

const turnMessages = [
  "התור שלך!",
  "בחר משבצת.",
  "קדימה.",
  "לך על זה.",
  "מהלך שלך.",
  "איפה הבראולר שלך נכנס?",
  "עוד מהלך אחד.",
  "קח את הזמן.",
  "בחר משבצת נעימה.",
  "ממשיכים.",
];

const setupMessages = [
  "בחר בראולר ונתחיל.",
  "כל שחקן בוחר דמות.",
  "בחר בראולר ולחץ להתחיל.",
  "סיבוב חדש מוכן.",
];

const starterMessages = [
  "הסיבוב מתחיל עכשיו.",
  "לוח חדש מוכן.",
  "המשחק מוכן.",
  "עוד סיבוב יוצא לדרך.",
];

const supportiveMessages = [
  "שניכם שיחקתם יפה.",
  "גם בלי לנצח זה היה סיבוב טוב.",
  "הסיבוב הבא מחכה.",
  "שני השחקנים הסתדרו יפה.",
];

const spokenTurnTemplates = [
  "{name}, התור שלך. בחר משבצת.",
  "עכשיו {name}. בחר מקום.",
  "{name}, תעלה את הבראולר שלך ללוח.",
  "התור שלך {name}. איפה אתה נכנס?",
];

const spokenWinTemplates = [
  "{name} סיים את הסיבוב יפה.",
  "{name} הצליח בסיבוב הזה.",
  "{name} השלים את הלוח.",
  "{name} שיחק מצוין.",
];

const spokenTieTemplates = [
  "תיקו. יש עוד סיבוב.",
  "זה היה צמוד. מתחילים שוב.",
  "אין הכרעה. ממשיכים לעוד משחק.",
];

const spokenSetupTemplates = [
  "בוחרים בראולר ומתחילים.",
  "כל שחקן בוחר בראולר ואז המשחק מתחיל.",
  "משחק חדש מוכן.",
];

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const setupPanel = document.getElementById("setup-panel");
const gamePanel = document.getElementById("game-panel");
const avatarGridOne = document.getElementById("avatar-grid-one");
const avatarGridTwo = document.getElementById("avatar-grid-two");
const startGameButton = document.getElementById("start-game");
const musicToggle = document.getElementById("music-toggle");
const boardEl = document.getElementById("board");
const messageBox = document.getElementById("message-box");
const turnLabel = document.getElementById("turn-label");
const turnCopy = document.getElementById("turn-copy");
const playAgainButton = document.getElementById("play-again");
const newMatchButton = document.getElementById("new-match");
const modalReplay = document.getElementById("modal-replay");
const modalClose = document.getElementById("modal-close");
const winnerModal = document.getElementById("winner-modal");
const winnerAvatar = document.getElementById("winner-avatar");
const winnerTitle = document.getElementById("winner-title");
const winnerSubtitle = document.getElementById("winner-subtitle");
const celebrationLayer = document.getElementById("celebration-layer");
const fireworksLayer = document.getElementById("fireworks-layer");
const confettiLayer = document.getElementById("confetti-layer");
const playerOneNameInput = document.getElementById("player-one-name");
const playerTwoNameInput = document.getElementById("player-two-name");
const playerTwoLabel = document.getElementById("player-two-label");
const playerTwoTitle = document.getElementById("player-two-title");
const playerOneChoiceCopy = document.getElementById("player-one-choice-copy");
const playerTwoChoiceCopy = document.getElementById("player-two-choice-copy");
const playerChipOne = document.getElementById("player-chip-one");
const playerChipTwo = document.getElementById("player-chip-two");
const scoreAvatarOne = document.getElementById("score-avatar-one");
const scoreAvatarTwo = document.getElementById("score-avatar-two");
const scoreNameOne = document.getElementById("score-name-one");
const scoreNameTwo = document.getElementById("score-name-two");
const scoreboardAvatarOne = document.getElementById("scoreboard-avatar-one");
const scoreboardAvatarTwo = document.getElementById("scoreboard-avatar-two");
const scoreboardNameOne = document.getElementById("scoreboard-name-one");
const scoreboardNameTwo = document.getElementById("scoreboard-name-two");
const scoreCountOne = document.getElementById("score-count-one");
const scoreCountTwo = document.getElementById("score-count-two");

const setupState = {
  mode: "duo",
  selectedAvatarIds: [1, 2],
  names: ["שחקן 1", "שחקן 2"],
};

const gameState = {
  board: Array(9).fill(null),
  players: [],
  currentIndex: 0,
  isOver: false,
  winningCells: [],
  scores: [0, 0],
  nextStarterIndex: 0,
  lastMoveIndex: null,
};

const audioState = {
  enabled: false,
  context: null,
  loopTimer: null,
};

const speechState = {
  enabled: false,
  voice: null,
  hasLoadedVoices: false,
};

function pickHebrewVoice() {
  if (!("speechSynthesis" in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    return null;
  }

  return (
    voices.find((voice) => voice.lang?.toLowerCase().startsWith("he")) ||
    voices.find((voice) => voice.lang?.toLowerCase().includes("il")) ||
    voices[0]
  );
}

function loadVoices() {
  if (!("speechSynthesis" in window)) {
    return;
  }
  speechState.voice = pickHebrewVoice();
  speechState.hasLoadedVoices = true;
}

function speakText(text, options = {}) {
  if (!speechState.enabled || !("speechSynthesis" in window) || !text) {
    return;
  }

  if (!speechState.hasLoadedVoices) {
    loadVoices();
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "he-IL";
  utterance.voice = speechState.voice;
  utterance.rate = options.rate || 0.95;
  utterance.pitch = options.pitch || 1.2;
  utterance.volume = options.volume || 1;
  window.speechSynthesis.speak(utterance);
}

function fillNameTemplate(template, name) {
  return template.replaceAll("{name}", name);
}

function fallbackAvatar(id, title) {
  const palettes = [
    ["#ffc3e6", "#fff0b0", "#d9f7ff"],
    ["#ffd9c0", "#fff7c8", "#dcd2ff"],
    ["#ffc5df", "#c9f3dd", "#cbe9ff"],
    ["#ffe6ef", "#ffe39d", "#d8f0ff"],
    ["#f9d3ff", "#ffe3c0", "#d0f5ff"],
  ];
  const palette = palettes[(id - 1) % palettes.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <defs>
        <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${palette[0]}"/>
          <stop offset="50%" stop-color="${palette[1]}"/>
          <stop offset="100%" stop-color="${palette[2]}"/>
        </linearGradient>
      </defs>
      <rect width="140" height="140" rx="70" fill="url(#bg${id})"/>
      <circle cx="70" cy="74" r="34" fill="#fff5fb"/>
      <path d="M34 52c7-22 29-34 51-28 13 3 25 13 31 27-7-4-17-5-28-2-12 4-23 1-29-5-4 10-13 17-25 18Z" fill="#ff89be"/>
      <path d="M58 78c5-4 19-4 24 0" stroke="#8a5da7" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="58" cy="68" r="4" fill="#8a5da7"/>
      <circle cx="82" cy="68" r="4" fill="#8a5da7"/>
      <circle cx="49" cy="84" r="5" fill="#ffb0ca" opacity="0.7"/>
      <circle cx="91" cy="84" r="5" fill="#ffb0ca" opacity="0.7"/>
      <path d="M54 29 70 9l16 20" fill="#fff3ac"/>
      <path d="M70 9l7 20H63Z" fill="#ffcf6c"/>
      <text x="70" y="120" text-anchor="middle" font-family="Verdana" font-size="14" fill="#7c5a95">${title}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getAvatarData(avatarId) {
  const avatar = avatars.find((entry) => entry.id === avatarId) || avatars[0];
  return {
    ...avatar,
    src: avatar.src || fallbackAvatar(avatar.id, avatar.title),
    fallback: fallbackAvatar(avatar.id, avatar.title),
  };
}

function createAvatarOption(avatar, playerIndex) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "avatar-option";
  button.dataset.avatarId = String(avatar.id);
  button.dataset.playerIndex = String(playerIndex);

  const image = document.createElement("img");
  image.src = avatar.src;
  image.alt = avatar.title;
  image.addEventListener("error", () => {
    image.src = avatar.fallback;
  });

  const title = document.createElement("strong");
  title.textContent = avatar.title;

  const vibe = document.createElement("span");
  vibe.textContent = avatar.vibe;

  button.append(image, title, vibe);
  button.addEventListener("click", () => selectAvatar(playerIndex, avatar.id));
  return button;
}

function renderAvatarSelectors() {
  avatarGridOne.innerHTML = "";
  avatarGridTwo.innerHTML = "";

  avatars.forEach((avatar) => {
    avatarGridOne.appendChild(createAvatarOption(getAvatarData(avatar.id), 0));
    avatarGridTwo.appendChild(createAvatarOption(getAvatarData(avatar.id), 1));
  });

  refreshSelectionStyles();
}

function refreshSelectionStyles() {
  const selectedByPlayer = setupState.selectedAvatarIds;
  document.querySelectorAll(".avatar-option").forEach((option) => {
    const avatarId = Number(option.dataset.avatarId);
    const playerIndex = Number(option.dataset.playerIndex);
    option.classList.toggle("selected", selectedByPlayer[playerIndex] === avatarId);
    option.classList.toggle(
      "taken",
      playerIndex === 1 &&
        setupState.mode === "duo" &&
        selectedByPlayer[0] === avatarId &&
        selectedByPlayer[1] !== avatarId
    );
  });
}

function selectAvatar(playerIndex, avatarId) {
  if (setupState.mode === "duo" && playerIndex === 1 && setupState.selectedAvatarIds[0] === avatarId) {
    showMessage("בחרו שתי דמויות שונות.");
    speakText("בואו נבחר שתי דמויות שונות.");
    return;
  }

  if (setupState.mode === "duo" && playerIndex === 0 && setupState.selectedAvatarIds[1] === avatarId) {
    const alternative = avatars.find((avatar) => avatar.id !== avatarId)?.id || avatarId;
    setupState.selectedAvatarIds[1] = alternative;
  }

  setupState.selectedAvatarIds[playerIndex] = avatarId;
  refreshSelectionStyles();
  updateSetupCopy();
}

function updateSetupCopy() {
  const firstAvatar = getAvatarData(setupState.selectedAvatarIds[0]);
  const secondAvatar = getAvatarData(setupState.selectedAvatarIds[1]);
  playerOneChoiceCopy.textContent = `${firstAvatar.title}`;
  playerTwoChoiceCopy.textContent =
    setupState.mode === "computer"
      ? `${secondAvatar.title}`
      : `${secondAvatar.title}`;
}

function updateModeButtons() {
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === setupState.mode);
  });

  const isComputerMode = setupState.mode === "computer";
  playerTwoLabel.textContent = isComputerMode ? "שם המחשב" : "שם שחקן";
  playerTwoTitle.textContent = isComputerMode ? "המחשב" : "שחקן 2";
  playerTwoNameInput.disabled = isComputerMode;
  if (isComputerMode) {
    playerTwoNameInput.value = "Bot Brawler";
  } else if (playerTwoNameInput.value === "Bot Brawler") {
    playerTwoNameInput.value = "";
  }
  playerTwoNameInput.placeholder = isComputerMode ? "Bot Brawler" : "למשל עומר";
  updateSetupCopy();
}

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function buildPlayers() {
  const firstName = playerOneNameInput.value.trim() || "שחקן 1";
  const secondName =
    setupState.mode === "computer"
      ? "Bot Brawler"
      : playerTwoNameInput.value.trim() || "שחקן 2";

  setupState.names = [firstName, secondName];

  return [0, 1].map((index) => {
    const avatar = getAvatarData(setupState.selectedAvatarIds[index]);
    return {
      id: index,
      name: setupState.names[index],
      spokenName: avatar.spokenName || setupState.names[index],
      avatarId: avatar.id,
      avatarTitle: avatar.title,
      avatarSrc: avatar.src,
      avatarFallback: avatar.fallback,
      isComputer: setupState.mode === "computer" && index === 1,
    };
  });
}

function syncScoreStrip() {
  const [first, second] = gameState.players;
  scoreNameOne.textContent = first.name;
  scoreNameTwo.textContent = second.name;
  scoreAvatarOne.src = first.avatarSrc;
  scoreAvatarTwo.src = second.avatarSrc;
  scoreAvatarOne.alt = first.avatarTitle;
  scoreAvatarTwo.alt = second.avatarTitle;
  scoreAvatarOne.onerror = () => {
    scoreAvatarOne.src = first.avatarFallback;
  };
  scoreAvatarTwo.onerror = () => {
    scoreAvatarTwo.src = second.avatarFallback;
  };
  scoreboardNameOne.textContent = first.name;
  scoreboardNameTwo.textContent = second.name;
  scoreboardAvatarOne.src = first.avatarSrc;
  scoreboardAvatarTwo.src = second.avatarSrc;
  scoreboardAvatarOne.alt = first.avatarTitle;
  scoreboardAvatarTwo.alt = second.avatarTitle;
  scoreboardAvatarOne.onerror = () => {
    scoreboardAvatarOne.src = first.avatarFallback;
  };
  scoreboardAvatarTwo.onerror = () => {
    scoreboardAvatarTwo.src = second.avatarFallback;
  };
  updateScoreboard();
}

function updateScoreboard() {
  scoreCountOne.textContent = String(gameState.scores[0]);
  scoreCountTwo.textContent = String(gameState.scores[1]);
}

function renderBoard() {
  boardEl.innerHTML = "";
  gameState.board.forEach((cell, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "board-cell";
    button.dataset.index = String(index);
    button.disabled = gameState.isOver || Boolean(cell);

    if (!gameState.isOver && !cell) {
      button.classList.add("playable");
    }

    if (gameState.winningCells.includes(index)) {
      button.classList.add("winning");
    }

    if (gameState.lastMoveIndex === index) {
      button.classList.add("just-played");
    }

    if (cell) {
      const image = document.createElement("img");
      image.className = "cell-avatar";
      image.src = cell.avatarSrc;
      image.alt = cell.avatarTitle;
      image.addEventListener("error", () => {
        image.src = cell.avatarFallback;
      });

      const label = document.createElement("span");
      label.className = "cell-label";
      label.textContent = cell.name;
      button.append(image, label);
    }

    button.addEventListener("click", () => handleCellClick(index));
    boardEl.appendChild(button);
  });
}

function updateTurnUI() {
  const currentPlayer = gameState.players[gameState.currentIndex];
  playerChipOne.classList.toggle("active", gameState.currentIndex === 0);
  playerChipTwo.classList.toggle("active", gameState.currentIndex === 1);
  turnLabel.textContent = currentPlayer.name;
  turnCopy.textContent = currentPlayer.isComputer ? "כוכב חושב" : randomFrom(turnMessages);
}

function checkResult(board) {
  for (const line of winningLines) {
    const [a, b, c] = line;
    if (board[a] && board[a].id === board[b]?.id && board[a].id === board[c]?.id) {
      return { winner: board[a], line };
    }
  }

  if (board.every(Boolean)) {
    return { winner: null, line: [] };
  }

  return null;
}

function showMessage(text) {
  messageBox.textContent = text;
}

function announceTurn() {
  const currentPlayer = gameState.players[gameState.currentIndex];
  if (!currentPlayer || currentPlayer.isComputer) {
    return;
  }
  playTurnSound();
  speakText(fillNameTemplate(randomFrom(spokenTurnTemplates), currentPlayer.spokenName), {
    pitch: 1.28,
    rate: 0.96,
  });
}

function makeMove(index) {
  if (gameState.board[index] || gameState.isOver) {
    return;
  }

  const currentPlayer = gameState.players[gameState.currentIndex];
  gameState.board[index] = currentPlayer;
  gameState.lastMoveIndex = index;
  playPopSound();

  const result = checkResult(gameState.board);
  if (result) {
    gameState.isOver = true;
    gameState.winningCells = result.line;
    renderBoard();

    if (result.winner) {
      handleWin(result.winner);
      return;
    }

    handleTie();
    return;
  }

  gameState.currentIndex = gameState.currentIndex === 0 ? 1 : 0;
  renderBoard();
  updateTurnUI();
  showMessage(randomFrom(turnMessages));
  announceTurn();

  if (gameState.players[gameState.currentIndex].isComputer) {
    const thinkingDelay = 1100 + Math.floor(Math.random() * 700);
    window.setTimeout(playComputerTurn, thinkingDelay);
  }
}

function handleCellClick(index) {
  const currentPlayer = gameState.players[gameState.currentIndex];
  if (currentPlayer.isComputer) {
    return;
  }
  makeMove(index);
}

function openRoundModal({ title, subtitle, badge, avatarSrc, avatarAlt, avatarFallback }) {
  winnerTitle.textContent = title;
  winnerSubtitle.textContent = subtitle;
  const badgeEl = winnerModal.querySelector(".winner-badge");
  if (badgeEl) {
    badgeEl.textContent = badge;
  }
  winnerAvatar.src = avatarSrc;
  winnerAvatar.alt = avatarAlt;
  winnerAvatar.onerror = () => {
    winnerAvatar.src = avatarFallback;
  };
  winnerModal.classList.remove("hidden");
}

function handleTie() {
  const leadAvatar = gameState.players[0];
  showMessage(randomFrom(tieMessages));
  turnLabel.textContent = "תיקו";
  turnCopy.textContent = "הלוח התמלא. אפשר לשחק שוב.";
  gameState.nextStarterIndex = gameState.currentIndex === 0 ? 1 : 0;
  openRoundModal({
    title: "איזה יופי!",
    subtitle: "השלמת את הלוח עד הסוף. רוצה לשחק עוד סיבוב?",
    badge: "כל הכבוד",
    avatarSrc: leadAvatar.avatarSrc,
    avatarAlt: leadAvatar.avatarTitle,
    avatarFallback: leadAvatar.avatarFallback,
  });
  playTieCelebration();
}

function handleWin(winner) {
  gameState.scores[winner.id] += 1;
  gameState.nextStarterIndex = winner.id;
  updateScoreboard();
  showMessage(randomFrom(celebrationMessages));
  turnLabel.textContent = winner.name;
  turnCopy.textContent = "הסיבוב הסתיים יפה";
  openRoundModal({
    title: `${winner.name} סיים את הסיבוב`,
    subtitle: "יופי של משחק. אפשר להמשיך לעוד סיבוב.",
    badge: "מעולה",
    avatarSrc: winner.avatarSrc,
    avatarAlt: winner.avatarTitle,
    avatarFallback: winner.avatarFallback,
  });
  playVictoryCelebration();
  window.setTimeout(() => {
    speakText(fillNameTemplate(randomFrom(spokenWinTemplates), winner.spokenName), {
      pitch: 1.3,
      rate: 0.92,
    });
  }, 220);
}

function emptyCells(board) {
  return board
    .map((cell, index) => (cell ? null : index))
    .filter((index) => index !== null);
}

function minimax(board, maximizingPlayerId, currentPlayerId, depth = 0) {
  const result = checkResult(board);
  if (result) {
    if (!result.winner) {
      return { score: 0 };
    }
    return {
      score: result.winner.id === maximizingPlayerId ? 10 - depth : depth - 10,
    };
  }

  const possibleMoves = emptyCells(board);
  const isMaximizing = currentPlayerId === maximizingPlayerId;
  let bestMove = { score: isMaximizing ? -Infinity : Infinity, index: possibleMoves[0] };

  for (const index of possibleMoves) {
    const nextBoard = board.slice();
    nextBoard[index] = gameState.players[currentPlayerId];
    const nextPlayerId = currentPlayerId === 0 ? 1 : 0;
    const evaluation = minimax(nextBoard, maximizingPlayerId, nextPlayerId, depth + 1);

    if (isMaximizing && evaluation.score > bestMove.score) {
      bestMove = { score: evaluation.score, index };
    }

    if (!isMaximizing && evaluation.score < bestMove.score) {
      bestMove = { score: evaluation.score, index };
    }
  }

  return bestMove;
}

function playComputerTurn() {
  if (gameState.isOver) {
    return;
  }
  const move = minimax(gameState.board.slice(), 1, 1);
  makeMove(move.index);
}

function resetRound() {
  gameState.board = Array(9).fill(null);
  gameState.currentIndex = gameState.nextStarterIndex;
  gameState.isOver = false;
  gameState.winningCells = [];
  gameState.lastMoveIndex = null;
  winnerModal.classList.add("hidden");
  stopCelebration();
  renderBoard();
  updateTurnUI();
  showMessage(randomFrom(starterMessages));
  announceTurn();

  if (gameState.players[gameState.currentIndex]?.isComputer) {
    const thinkingDelay = 1100 + Math.floor(Math.random() * 700);
    window.setTimeout(playComputerTurn, thinkingDelay);
  }
}

function startGame() {
  gameState.players = buildPlayers();
  gameState.scores = [0, 0];
  gameState.nextStarterIndex = 0;
  syncScoreStrip();
  setupPanel.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  startMusicLoop();
  const [firstPlayer, secondPlayer] = gameState.players;
  speakText(
    `${randomFrom(spokenSetupTemplates)} ${firstPlayer.spokenName} מול ${secondPlayer.spokenName}. בהצלחה.`,
    { pitch: 1.22, rate: 0.95 }
  );
  resetRound();
}

function backToSetup() {
  gamePanel.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  winnerModal.classList.add("hidden");
  stopCelebration();
  showMessage("בחרו שוב שמות ודמויות, ואז נתחיל עוד סיבוב.");
  speakText("בוחרים שוב דמויות ושמות.");
}

function stopCelebration() {
  celebrationLayer.classList.remove("active");
  fireworksLayer.innerHTML = "";
  confettiLayer.innerHTML = "";
}

function launchConfetti(count = 42) {
  confettiLayer.innerHTML = "";
  const colors = ["#ff8ec2", "#ffd766", "#8de8ff", "#d7b6ff", "#b8f2cb"];
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.right = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 160}ms`;
    piece.style.setProperty("--drift", `${Math.random() * 200 - 100}px`);
    confettiLayer.appendChild(piece);
  }
}

function launchFireworks(count = 7) {
  const colors = ["#ff8ec2", "#ffd766", "#8de8ff", "#d7b6ff", "#b8f2cb", "#ffffff"];
  for (let index = 0; index < count; index += 1) {
    const burst = document.createElement("span");
    burst.className = "firework";
    burst.style.right = `${8 + Math.random() * 84}%`;
    burst.style.top = `${10 + Math.random() * 50}%`;
    burst.style.color = colors[index % colors.length];
    burst.style.animationDelay = `${index * 120}ms`;
    fireworksLayer.appendChild(burst);
  }
}

function playTieCelebration() {
  celebrationLayer.classList.add("active");
  launchConfetti(40);
  playTieSound();
  window.setTimeout(() => launchConfetti(24), 900);
  window.setTimeout(() => {
    speakText(`${randomFrom(spokenTieTemplates)} ${randomFrom(supportiveMessages)}`, {
      pitch: 1.14,
      rate: 0.9,
    });
  }, 180);
  window.setTimeout(() => {
    celebrationLayer.classList.remove("active");
  }, 3200);
}

function playVictoryCelebration() {
  celebrationLayer.classList.add("active");
  fireworksLayer.innerHTML = "";
  launchConfetti(72);
  launchFireworks(8);
  window.setTimeout(() => launchFireworks(6), 650);
  window.setTimeout(() => launchConfetti(36), 900);
  window.setTimeout(() => launchFireworks(5), 1300);
  window.setTimeout(() => launchConfetti(28), 1700);
  playVictoryFanfare();
  window.setTimeout(() => {
    celebrationLayer.classList.remove("active");
  }, 4200);
}

function getAudioContext() {
  if (!audioState.context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    audioState.context = new AudioContextClass();
  }
  return audioState.context;
}

function playTone(frequency, duration, volume, type = "sine", when = 0) {
  if (!audioState.enabled) {
    return;
  }

  const context = getAudioContext();
  if (!context) {
    return;
  }

  if (context.state === "suspended") {
    context.resume();
  }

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

function playPopSound() {
  [
    [620, 0, 0.04, "triangle"],
    [830, 0.08, 0.03, "sine"],
  ].forEach(([frequency, when, volume, type]) => {
    playTone(frequency, 0.16, volume, type, when);
  });
}

function playTurnSound() {
  [
    [740, 0, 0.032],
    [988, 0.14, 0.028],
    [1174.66, 0.28, 0.024],
  ].forEach(([frequency, when, volume]) => {
    playTone(frequency, 0.2, volume, "sine", when);
  });
}

function playTieSound() {
  [
    [659.25, 0],
    [783.99, 0.16],
    [698.46, 0.34],
    [880, 0.54],
  ].forEach(([frequency, when]) => {
    playTone(frequency, 0.42, 0.05, "triangle", when);
  });
}

function playVictoryFanfare() {
  [
    [523.25, 0, 0.12, "triangle"],
    [659.25, 0.12, 0.1, "triangle"],
    [783.99, 0.24, 0.12, "triangle"],
    [1046.5, 0.38, 0.13, "triangle"],
    [1318.51, 0.56, 0.12, "sine"],
    [1567.98, 0.76, 0.12, "sine"],
    [2093, 0.96, 0.14, "square"],
    [1567.98, 1.18, 0.1, "triangle"],
    [1760, 1.36, 0.12, "triangle"],
    [2093, 1.58, 0.16, "square"],
  ].forEach(([frequency, when, volume, type]) => {
    playTone(frequency, 0.5, volume, type, when);
  });

  [
    [220, 0.18],
    [246.94, 0.58],
    [261.63, 0.98],
    [293.66, 1.38],
  ].forEach(([frequency, when]) => {
    playTone(frequency, 0.18, 0.05, "square", when);
  });
}

function startMusicLoop() {
  if (!audioState.enabled || audioState.loopTimer) {
    return;
  }

  const phrases = [
    [
      [392, 0, 0.02],
      [523.25, 0.18, 0.018],
      [659.25, 0.36, 0.022],
    ],
    [
      [440, 0, 0.02],
      [587.33, 0.18, 0.018],
      [698.46, 0.36, 0.022],
    ],
    [
      [392, 0, 0.02],
      [587.33, 0.18, 0.018],
      [659.25, 0.36, 0.022],
    ],
    [
      [349.23, 0, 0.02],
      [523.25, 0.18, 0.018],
      [587.33, 0.36, 0.022],
    ],
  ];
  let phraseIndex = 0;

  const playNextPhrase = () => {
    if (!audioState.enabled) {
      return;
    }
    phrases[phraseIndex % phrases.length].forEach(([frequency, when, volume]) => {
      playTone(frequency, 0.34, volume, "sine", when);
    });
    phraseIndex += 1;
  };

  playNextPhrase();
  audioState.loopTimer = window.setInterval(playNextPhrase, 980);
}

function stopMusicLoop() {
  if (audioState.loopTimer) {
    window.clearInterval(audioState.loopTimer);
    audioState.loopTimer = null;
  }
}

function toggleMusic() {
  audioState.enabled = !audioState.enabled;
  loadVoices();
  const label = musicToggle.querySelector(".button-label");
  if (label) {
    label.textContent = audioState.enabled ? "מוזיקה פועלת" : "מוזיקה כבויה";
  } else {
    musicToggle.textContent = audioState.enabled ? "מוזיקה פועלת" : "מוזיקה כבויה";
  }
  if (audioState.enabled) {
    startMusicLoop();
  } else {
    stopMusicLoop();
  }
}

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => {
    setupState.mode = button.dataset.mode;
    if (setupState.mode === "computer" && setupState.selectedAvatarIds[0] === setupState.selectedAvatarIds[1]) {
      setupState.selectedAvatarIds[1] = 2;
    }
    updateModeButtons();
    refreshSelectionStyles();
  });
});

startGameButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", resetRound);
modalReplay.addEventListener("click", resetRound);
modalClose.addEventListener("click", () => {
  winnerModal.classList.add("hidden");
  stopCelebration();
});
newMatchButton.addEventListener("click", backToSetup);
musicToggle.addEventListener("click", toggleMusic);

renderAvatarSelectors();
updateModeButtons();
renderBoard();
loadVoices();
if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
}
showMessage(randomFrom(setupMessages));
