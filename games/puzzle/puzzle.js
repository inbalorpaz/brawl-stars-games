const photos = (window.PLAYROOM_PHOTOS || []).filter((photo) => photo.id);
const setupPanel = document.getElementById("setup-panel");
const gamePanel = document.getElementById("game-panel");
const photoGrid = document.getElementById("photo-grid");
const startButton = document.getElementById("start-puzzle");
const puzzleBoard = document.getElementById("puzzle-board");
const piecesPool = document.getElementById("pieces-pool");
const previewImage = document.getElementById("preview-image");
const selectedTitle = document.getElementById("selected-title");
const statusTitle = document.getElementById("status-title");
const statusCopy = document.getElementById("status-copy");
const restartPuzzleButton = document.getElementById("restart-puzzle");
const celebration = document.getElementById("celebration");
const celebrationButton = document.getElementById("celebration-button");
const celebrationImage = document.getElementById("celebration-image");
const fireworksLayer = document.getElementById("fireworks-layer");

const state = {
  photoMode: "choose",
  selectedPhotoId: photos[0]?.id || null,
  size: 4,
  photo: null,
  slots: [],
  solvedCount: 0,
  audioEnabled: true,
  pieceWidth: 110,
  pieceHeight: 110,
  cols: 2,
  rows: 2,
  selectedPieceId: null,
};

function viewportWidth() {
  return Math.min(window.innerWidth || 0, document.documentElement.clientWidth || window.innerWidth || 0);
}

function assetSrc(src) {
  return src || "";
}

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function setSetupHint(message) {
  const setupMessage = document.getElementById("setup-message");
  if (setupMessage) {
    setupMessage.textContent = message;
  }
}

function playTone(frequency, duration, volume, type = "sine", when = 0) {
  if (!state.audioEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!window.puzzleAudioContext) {
    window.puzzleAudioContext = new AudioContextClass();
  }
  const context = window.puzzleAudioContext;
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

function playCorrectSound() {
  [
    [740, 0, 0.05],
    [988, 0.1, 0.04],
    [1318, 0.22, 0.05],
  ].forEach(([f, w, v]) => playTone(f, 0.25, v, "triangle", w));
}

function playFinishSound() {
  [
    [523, 0, 0.08, "triangle"],
    [659, 0.14, 0.08, "triangle"],
    [784, 0.28, 0.1, "triangle"],
    [1046, 0.44, 0.11, "sine"],
    [1318, 0.64, 0.12, "sine"],
    [1567, 0.88, 0.12, "square"],
  ].forEach(([f, w, v, t]) => playTone(f, 0.42, v, t, w));
}

function playClapSound() {
  [
    [180, 0, 0.06],
    [160, 0.16, 0.06],
    [190, 0.32, 0.06],
    [170, 0.48, 0.06],
    [200, 0.64, 0.06],
  ].forEach(([f, w, v]) => playTone(f, 0.08, v, "square", w));
}

function launchFireworks() {
  fireworksLayer.innerHTML = "";
  const colors = ["#ff8ec2", "#ffd766", "#8de8ff", "#d7b6ff", "#b8f2cb", "#ffffff"];
  for (let index = 0; index < 10; index += 1) {
    const burst = document.createElement("span");
    burst.className = "firework";
    burst.style.right = `${8 + Math.random() * 84}%`;
    burst.style.top = `${8 + Math.random() * 58}%`;
    burst.style.color = colors[index % colors.length];
    burst.style.animationDelay = `${index * 120}ms`;
    fireworksLayer.appendChild(burst);
  }
}

function buildPhotoGrid() {
  photoGrid.innerHTML = "";
  photos.forEach((photo) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "photo-card";
    button.dataset.photoId = photo.id;
    button.innerHTML = `<img src="${photo.src}" alt="${photo.title}" /><strong>${photo.title}</strong>`;
    button.addEventListener("click", () => {
      state.photoMode = "choose";
      state.selectedPhotoId = photo.id;
      document.querySelectorAll("[data-photo-mode]").forEach((el) => el.classList.remove("active"));
      document.querySelector('[data-photo-mode="choose"]').classList.add("active");
      updateSelections();
    });
    photoGrid.appendChild(button);
  });
  updateSelections();
}

function updateSelections() {
  document.querySelectorAll(".photo-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.photoId === state.selectedPhotoId && state.photoMode === "choose");
  });
  document.querySelectorAll(".size-card").forEach((card) => {
    card.classList.toggle("active", Number(card.dataset.size) === state.size);
  });
}

function getGrid(size) {
  if (size === 4) return { cols: 2, rows: 2 };
  if (size === 9) return { cols: 3, rows: 3 };
  if (size === 12) return { cols: 4, rows: 3 };
  return { cols: 6, rows: 4 };
}

function choosePhoto() {
  if (state.photoMode === "random") {
    state.photo = randomFrom(photos);
  } else {
    state.photo = photos.find((photo) => photo.id === state.selectedPhotoId) || photos[0];
  }
}

function createPiece(slot) {
  const piece = document.createElement("button");
  piece.type = "button";
  piece.className = "piece";
  piece.draggable = true;
  piece.dataset.slotId = String(slot.id);
  piece.style.width = `${state.pieceWidth}px`;
  piece.style.height = `${state.pieceHeight}px`;
  piece.innerHTML = `
    <div class="piece-crop">
      <div
        class="piece-image"
        aria-hidden="true"
        style="
          background-image: url('${assetSrc(state.photo.gameSrc)}');
          background-size: ${slot.boardWidth}px ${slot.boardHeight}px;
          background-position: -${slot.offsetX}px -${slot.offsetY}px;
        "
      ></div>
    </div>
  `;
  piece.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("text/plain", String(slot.id));
  });
  piece.addEventListener("click", () => {
    if (piece.draggable === false) return;
    state.selectedPieceId = slot.id;
    highlightSelectedPiece();
    statusTitle.textContent = "נבחר חלק";
    statusCopy.textContent = "עכשיו בחר את המקום שלו בלוח.";
  });
  return piece;
}

function highlightSelectedPiece() {
  piecesPool.querySelectorAll(".piece").forEach((piece) => {
    piece.classList.toggle("selected-piece", Number(piece.dataset.slotId) === state.selectedPieceId);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Image failed to load: ${src}`));
    image.src = assetSrc(src);
  });
}

function buildPieceLayout(image, cols, rows) {
  const boardRatio = cols / rows;
  const imageRatio = image.naturalWidth / image.naturalHeight;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;
  let sourceX = 0;
  let sourceY = 0;

  if (imageRatio > boardRatio) {
    sourceWidth = image.naturalHeight * boardRatio;
    sourceX = (image.naturalWidth - sourceWidth) / 2;
  } else {
    sourceHeight = image.naturalWidth / boardRatio;
    sourceY = (image.naturalHeight - sourceHeight) / 2;
  }

  const width = viewportWidth();
  const isPhone = width <= 620;
  const isTablet = width <= 1024;
  const horizontalPadding = isPhone ? 84 : isTablet ? 132 : 180;
  const maxBoardWidth = Math.min(540, width - horizontalPadding);
  const maxBoardHeight = isPhone ? 320 : isTablet ? 420 : 520;
  const scale = Math.max(44, Math.floor(Math.min(maxBoardWidth / cols, maxBoardHeight / rows)));
  state.pieceWidth = scale;
  state.pieceHeight = scale;
  state.cols = cols;
  state.rows = rows;
  const boardWidth = state.pieceWidth * cols;
  const boardHeight = state.pieceHeight * rows;

  return Array.from({ length: cols * rows }, (_, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      id: index,
      boardWidth,
      boardHeight,
      offsetX: col * state.pieceWidth,
      offsetY: row * state.pieceHeight,
    };
  });
}

async function startPuzzle() {
  choosePhoto();
  state.solvedCount = 0;
  state.selectedPieceId = null;
  celebration.classList.add("hidden");
  fireworksLayer.innerHTML = "";
  setSetupHint("טוענות את התמונה...");

  try {
    const { cols, rows } = getGrid(state.size);
    const loadedImage = await loadImage(state.photo.gameSrc);
    const pieceLayout = buildPieceLayout(loadedImage, cols, rows);

    setupPanel.classList.add("hidden");
    gamePanel.classList.remove("hidden");
    previewImage.src = assetSrc(state.photo.gameSrc);
    previewImage.alt = state.photo.title;
    selectedTitle.textContent = state.photo.title;
    statusTitle.textContent = "טוען פאזל";
    statusCopy.textContent = "עוד רגע כל החלקים יהיו מוכנים.";

    state.slots = [];
    puzzleBoard.innerHTML = "";
    piecesPool.innerHTML = "";
    puzzleBoard.dir = "ltr";
    piecesPool.dir = "ltr";
    puzzleBoard.style.gridTemplateColumns = `repeat(${cols}, ${state.pieceWidth}px)`;
    puzzleBoard.style.gridAutoRows = `${state.pieceHeight}px`;
    const phone = viewportWidth() <= 620;
    const poolColumns = phone ? Math.min(cols, 4) : Math.min(cols, 2);
    piecesPool.style.gridTemplateColumns = `repeat(${poolColumns}, ${state.pieceWidth}px)`;
    piecesPool.style.gridAutoRows = `${state.pieceHeight}px`;

    let slotId = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const slot = {
          id: slotId,
          cols,
          rows,
          x: cols === 1 ? 0 : (col / (cols - 1)) * 100,
          y: rows === 1 ? 0 : (row / (rows - 1)) * 100,
          boardWidth: pieceLayout[slotId].boardWidth,
          boardHeight: pieceLayout[slotId].boardHeight,
          offsetX: pieceLayout[slotId].offsetX,
          offsetY: pieceLayout[slotId].offsetY,
        };
        state.slots.push(slot);
        const slotEl = document.createElement("div");
        slotEl.className = "puzzle-slot ready";
        slotEl.dataset.slotId = String(slot.id);
        slotEl.style.width = `${state.pieceWidth}px`;
        slotEl.style.height = `${state.pieceHeight}px`;
        slotEl.addEventListener("dragover", (event) => event.preventDefault());
        slotEl.addEventListener("drop", (event) => {
          event.preventDefault();
          const draggedId = Number(event.dataTransfer.getData("text/plain"));
          handleDrop(slotEl, draggedId);
        });
        slotEl.addEventListener("click", () => {
          if (state.selectedPieceId === null) return;
          handleDrop(slotEl, state.selectedPieceId);
        });
        puzzleBoard.appendChild(slotEl);
        slotId += 1;
      }
    }

    state.slots
      .slice()
      .sort(() => Math.random() - 0.5)
      .forEach((slot) => {
        piecesPool.appendChild(createPiece(slot));
      });

    statusTitle.textContent = "מרכיב חלקים";
    statusCopy.textContent = "עכשיו מתחילים לסגור את התמונה.";
  } catch (error) {
    console.error(error);
    setupPanel.classList.remove("hidden");
    gamePanel.classList.add("hidden");
    setSetupHint("התמונה לא נטענה. אפשר לבחור תמונה אחרת ולנסות שוב.");
  }
}

function handleDrop(slotEl, draggedId) {
  if (Number(slotEl.dataset.slotId) !== draggedId || slotEl.firstChild) {
    statusTitle.textContent = "נסה שוב";
    statusCopy.textContent = "כמעט. החלק הזה לא שייך לכאן.";
    return;
  }

  const piece = piecesPool.querySelector(`[data-slot-id="${draggedId}"]`);
  if (!piece) return;
  piece.classList.add("correct-piece");
  slotEl.classList.remove("ready");
  slotEl.classList.add("correct");
  slotEl.appendChild(piece);
  piece.draggable = false;
  state.selectedPieceId = null;
  highlightSelectedPiece();
  state.solvedCount += 1;
  playCorrectSound();
  statusTitle.textContent = randomFrom(["מעולה", "חלק במקום", "בול", "יפה"]);
  statusCopy.textContent = randomFrom([
    "זה יושב בדיוק במקום.",
    "עוד חלק אחד והפוסטר נסגר.",
    "ההתקדמות טובה.",
    "החלק נכנס כמו שצריך.",
  ]);

  if (state.solvedCount === state.slots.length) {
    statusTitle.textContent = "הפאזל מושלם!";
    statusCopy.textContent = "הכול הושלם יפה, והפוסטר מוכן.";
    playFinishSound();
    playClapSound();
    celebrationImage.src = state.photo.gameSrc;
    celebrationImage.alt = state.photo.title;
    celebration.classList.remove("hidden");
    launchFireworks();
    window.setTimeout(launchFireworks, 700);
    window.setTimeout(launchFireworks, 1400);
  }
}

document.querySelectorAll("[data-photo-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    state.photoMode = button.dataset.photoMode;
    document.querySelectorAll("[data-photo-mode]").forEach((el) => el.classList.remove("active"));
    button.classList.add("active");
    setSetupHint(state.photoMode === "random" ? "המשחק יבחר בראולר רנדומלי." : "בחר את הבראולר שאתה רוצה.");
    updateSelections();
  });
});

document.querySelectorAll(".size-card").forEach((button) => {
  button.addEventListener("click", () => {
    state.size = Number(button.dataset.size);
    updateSelections();
    setSetupHint(`נבחר פאזל של ${state.size} חלקים.`);
  });
});

startButton.addEventListener("click", startPuzzle);
restartPuzzleButton.addEventListener("click", () => {
  gamePanel.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  celebration.classList.add("hidden");
  fireworksLayer.innerHTML = "";
  state.selectedPieceId = null;
});
celebrationButton.addEventListener("click", () => {
  celebration.classList.add("hidden");
  gamePanel.classList.add("hidden");
  setupPanel.classList.remove("hidden");
  fireworksLayer.innerHTML = "";
  state.selectedPieceId = null;
});

buildPhotoGrid();
