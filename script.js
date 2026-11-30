
/**
 * HOLIDAY ADVENT CALENDAR 2026
 * Complete Website Script
 *
 * Train: 1 locomotive + 3 matching passenger carriages
 * Train: 22s crossing + 18s off-screen (40s cycle)
 * All original graphics and chapter interactions preserved
 */

'use strict';

const ASSET = 'assets/';

// ==========================================
// WEBSITE ELEMENTS
// ==========================================

const scene = document.getElementById('mountainScene');
const music = document.getElementById('backgroundMusic');
const musicButton = document.getElementById('musicButton');

const trainCanvas = document.getElementById('trainCanvas');
const trainHotspot = document.getElementById('trainHotspot');
const snowCanvas = document.getElementById('snowCanvas');

const motionReduced = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
);

let lastTimestamp = 0;
let trainProgress = 0;
let trainCycleElapsed = 0;
let trainX = 0;
let trainY = 0;
let trainWidth = 0;
let trainHeight = 0;
let snow = [];
let soundEnabled = false;

// ==========================================
// CHAPTER INFORMATION
// ==========================================

const CHAPTERS = {
  1: {
    unlocked: true,
    title: 'Chapter 1',
    guideTitle: 'The Holiday Express',
    image: 'Chapter1Conductor.jpg',
    imageDescription: 'The LEGO Holiday Express in a snowy landscape',

    story: [
      'Every holiday season, the employees of the LEGO Workshop gather for a very special tradition. Together, they board the candy-fueled Holiday Express and begin their journey through the snowy landscape to the top of Mount “Julefest”.',

      'At the top, a magical holiday celebration awaits, filled with lights, music, laughter, and LEGO holiday spirit.'
    ],

    brief: 'With only 10 elements from the stock (NO REDBRICK ELEMENTS) build your own characters who will join us on this magical trip!'
  },

  2: {
    unlocked: false,
    title: 'Chapter 2',
    unlockMessage: 'Unlocks Week 2'
  },

  3: {
    unlocked: false,
    title: 'Chapter 3',
    unlockMessage: 'Unlocks Week 3'
  }
};

// ==========================================
// CHAPTER CONTROLS
// ==========================================

function makeElement(tag, className, text) {
  const elem = document.createElement(tag);

  if (className) elem.className = className;
  if (text) elem.textContent = text;

  return elem;
}

const coverStage = document.getElementById('coverStage');
const bookCover = document.getElementById('bookCover');
const beginAdventure = document.getElementById('beginAdventure');
const storybook = document.getElementById('storybook');
const closeBook = document.getElementById('closeBook');
const bookSpread = document.getElementById('bookSpread');
const worldPage = document.getElementById('worldPage');
const pageContent = document.getElementById('pageContent');
const previousPage = document.getElementById('previousPage');
const nextPage = document.getElementById('nextPage');
const cornerPrevious = document.getElementById('cornerPrevious');
const cornerNext = document.getElementById('cornerNext');
const pageNumber = document.getElementById('pageNumber');
const compactBook = matchMedia('(max-width: 700px)');
const chapterButtons = document.querySelectorAll('[data-chapter]');
const roman = ['I', 'II', 'III'];
const lastPage = roman.length + 1;
let currentPage = 0;
let returnToCover = beginAdventure;
let touchStart = null;
const soundPreference = 'holiday-advent-sound';

function wantsSound() {
  try {
    return localStorage.getItem(soundPreference) === 'on';
  } catch {
    return false;
  }
}

for (const button of chapterButtons) {
  const number = Number(button.dataset.chapter);
  const chapter = CHAPTERS[number];
  button.dataset.state = chapter.unlocked ? 'available' : 'locked';
  const label = `Chapter ${roman[number - 1]}`;
  button.setAttribute('aria-label', chapter.unlocked ? label : `${label}, ${chapter.unlockMessage}`);
  button.addEventListener('click', () => showPage(number + 1));
  if (button.classList.contains('chapter-plaque')) {
    button.lastChild.textContent = roman[number - 1];
  }
}

function updateWorldVisibility() {
  worldPage.hidden = compactBook.matches && currentPage !== 1;
  if (worldPage.hidden) silenceTrainAudio();
}

function showPage(number, { focus = true, animate = true } = {}) {
  if (number < 0 || number > lastPage) return;

  if (animate && number !== currentPage) {
    playPageSound();
    if (!motionReduced.matches && typeof Element.prototype.animate === 'function') {
      const leaf = bookSpread.querySelector('.turning-leaf');
      leaf.getAnimations().forEach(animation => animation.cancel());
      const direction = number > currentPage ? -1 : 1;
      leaf.animate([
        { transform: 'rotateY(0deg)', opacity: .96 },
        { opacity: .85, offset: .65 },
        { transform: `rotateY(${direction * 165}deg)`, opacity: 0 }
      ], { duration: 630, easing: 'ease-in-out' });
    }
  }

  currentPage = number;
  pageContent.replaceChildren();
  const chapter = CHAPTERS[number - 1];
  const heading = makeElement('h2', 'page-heading');
  heading.id = 'pageHeading';
  heading.tabIndex = -1;

  if (number === 0) {
    heading.textContent = 'The Holiday Express';
    pageContent.append(heading,
      makeElement('p', 'opening-line', 'Three weeks. Three chapters. One magical journey to the top of Mount Julefest.'));
    const explore = makeElement('button', 'plaque', 'Explore Mount Julefest');
    explore.type = 'button';
    explore.addEventListener('click', () => showPage(1));
    pageContent.append(explore);
  } else if (number === 1) {
    heading.textContent = 'All aboard!';
    pageContent.append(heading);
    const board = makeElement('button', 'plaque', 'Board the Holiday Express');
    board.type = 'button';
    board.addEventListener('click', () => showPage(2));
    pageContent.append(board);
    worldPage.classList.remove('world-assembling');
    void worldPage.offsetWidth;
    worldPage.classList.add('world-assembling');
  } else {
    heading.textContent = chapter.guideTitle ?? `Chapter ${roman[number - 2]}`;
    if (chapter.guideTitle) {
      pageContent.append(makeElement('p', 'chapter-kicker', `Chapter ${roman[number - 2]}`));
    }
    pageContent.append(heading);
    if (chapter.unlocked) {
      if (chapter.image) {
        const picture = makeElement('img', 'page-illustration');
        picture.src = ASSET + chapter.image;
        picture.alt = chapter.imageDescription ?? '';
        picture.width = 1000;
        picture.height = 470;
        pageContent.append(picture);
      }

      for (const paragraph of chapter.story ?? []) {
        pageContent.append(makeElement('p', 'story-paragraph', paragraph));
      }

      if (chapter.brief) {
        const challenge = makeElement('section', 'build-challenge');
        challenge.append(makeElement('h3', '', 'Build challenge'), makeElement('p', '', chapter.brief));
        pageContent.append(challenge);
      }
    } else {
      pageContent.append(makeElement('p', 'lock-seal', 'Coming soon'),
        makeElement('p', 'unlock-note', chapter.unlockMessage));
    }
  }

  previousPage.disabled = cornerPrevious.disabled = number === 0;
  nextPage.disabled = cornerNext.disabled = number === lastPage;
  pageNumber.textContent = `${number + 1} / ${lastPage + 1}`;
  for (const button of chapterButtons) {
    if (Number(button.dataset.chapter) === number - 1) {
      button.setAttribute('aria-current', 'page');
    } else {
      button.removeAttribute('aria-current');
    }
  }
  updateWorldVisibility();

  if (focus) {
    const target = number === 1 && compactBook.matches
      ? worldPage.querySelector('h2') : heading;
    target.tabIndex = -1;
    target.focus();
  }
}

function openBook(event) {
  if (coverStage.classList.contains('opening')) return;
  returnToCover = event.currentTarget;
  coverStage.classList.add('opening');
  coverStage.inert = true;
  if (!soundEnabled && wantsSound()) toggleSound(false);
  playPageSound();
  const finishOpening = () => {
    coverStage.hidden = true;
    storybook.hidden = false;
    showPage(0, { animate: false });
    lastTimestamp = 0;
    animationId = requestAnimationFrame(frame);
  };
  if (motionReduced.matches) finishOpening();
  else setTimeout(finishOpening, 1050);
}

function shutBook() {
  storybook.hidden = true;
  cancelAnimationFrame(animationId);
  silenceTrainAudio();
  coverStage.hidden = false;
  coverStage.inert = false;
  coverStage.classList.remove('opening');
  returnToCover.focus();
}

bookCover.addEventListener('click', openBook);
beginAdventure.addEventListener('click', openBook);
closeBook.addEventListener('click', shutBook);
previousPage.addEventListener('click', () => showPage(currentPage - 1));
nextPage.addEventListener('click', () => showPage(currentPage + 1));
cornerPrevious.addEventListener('click', () => showPage(currentPage - 1));
cornerNext.addEventListener('click', () => showPage(currentPage + 1));
trainHotspot.addEventListener('click', () => showPage(2));
compactBook.addEventListener('change', updateWorldVisibility);

storybook.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    shutBook();
    return;
  }
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  showPage(currentPage + direction);
});

bookSpread.addEventListener('touchstart', event => {
  if (event.touches.length !== 1 || event.target.closest('button')) {
    touchStart = null;
    return;
  }
  const touch = event.touches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

bookSpread.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showPage(currentPage + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

bookSpread.addEventListener('touchcancel', () => {
  touchStart = null;
});

const pageSound = new Audio(ASSET + 'storybook/page-turn.wav');
pageSound.preload = 'none';
function playPageSound() {
  if (!soundEnabled) return;
  pageSound.currentTime = 0;
  pageSound.volume = .35;
  pageSound.play().catch(() => {});
}

// ==========================================
// SCENE AUDIO
// ==========================================

const TRAIN_APPROACH_MS = 3600;
const TRAIN_FADE_OUT_MS = 2800;
let trainAudio;

function updateSoundButtons() {
  const status = soundEnabled ? 'Sound on' : 'Sound off';
  musicButton.setAttribute('aria-pressed', String(soundEnabled));
  musicButton.querySelector('.music-label').textContent = status;
}

async function loadTrainAudioBuffer(context, filename) {
  const response = await fetch(ASSET + filename);
  if (!response.ok) {
    throw new Error(`${filename}: HTTP ${response.status}`);
  }
  return context.decodeAudioData(await response.arrayBuffer());
}

async function enableTrainAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    if (!trainAudio) {
      const context = new AudioContext();
      const level = context.createGain();
      const filter = context.createBiquadFilter();
      const stereo = context.createStereoPanner?.();
      level.gain.value = 0;
      filter.type = 'lowpass';
      if (stereo) {
        filter.connect(stereo).connect(level);
      } else {
        filter.connect(level);
      }
      level.connect(context.destination);
      trainAudio = { context, level, filter, stereo };
    }

    const { context, filter } = trainAudio;
    // Resume from the sound button's user gesture before loading the clips.
    await context.resume();
    if (trainAudio.loading || trainAudio.rolling) return;
    trainAudio.loading = true;
    try {
      const [rollingBuffer, whistleBuffer] = await Promise.all([
        loadTrainAudioBuffer(context, 'train-rolling.mp3'),
        loadTrainAudioBuffer(context, 'train-whistle.mp3')
      ]);
      const rolling = context.createBufferSource();
      rolling.buffer = rollingBuffer;
      rolling.loop = true;
      rolling.connect(filter);
      rolling.start();
      trainAudio.rolling = rolling;
      trainAudio.whistleBuffer = whistleBuffer;
    } finally {
      trainAudio.loading = false;
    }
  } catch (error) {
    console.warn('Train sound could not play:', error);
  }
}

function silenceTrainAudio() {
  if (!trainAudio?.audible) return;
  const { context, level, whistle } = trainAudio;
  level.gain.setTargetAtTime(0, context.currentTime, 0.025);
  trainAudio.audible = false;
  if (whistle) {
    whistle.stop(context.currentTime + 0.12);
    trainAudio.whistle = null;
  }
}

function updateTrainAudio() {
  const audio = trainAudio;
  if (!audio?.rolling || !soundEnabled || document.hidden ||
      motionReduced.matches) {
    silenceTrainAudio();
    return;
  }

  // Use the same crossing clock and scale as the canvas, extending the
  // motion beyond either edge so the train can be heard off-screen.
  const elapsed = trainCycleElapsed >= TRAIN_CYCLE_MS - TRAIN_APPROACH_MS
    ? trainCycleElapsed - TRAIN_CYCLE_MS
    : trainCycleElapsed;

  if (elapsed < -1700 || elapsed > 900) audio.whistled = false;
  if (elapsed >= TRAIN_TRAVEL_MS + TRAIN_FADE_OUT_MS) {
    silenceTrainAudio();
    return;
  }

  const trainSpan = TRAIN_TOTAL_WIDTH * TRAIN_SCREEN_WIDTH / ORIGINAL_TWO_CAR_WIDTH;
  const center = 1 + trainSpan / 2 - (1 + trainSpan) * elapsed / TRAIN_TRAVEL_MS;
  const offset = center - 0.5;
  // Listener sits beside the track at the scene center. Radial velocity
  // goes from approaching to receding as the train passes that point.
  const direction = offset / Math.hypot(offset, 0.42);
  const pitch = 1 / (1 - 0.16 * direction);
  const approach = Math.min(1, 1 + elapsed / TRAIN_APPROACH_MS);
  const departure = Math.min(1, 1 + (TRAIN_TRAVEL_MS - elapsed) / TRAIN_FADE_OUT_MS);
  const gain = 0.72 * approach * departure / (1 + 0.48 * offset ** 2);
  const cutoff = 700 + 4000 / (1 + 0.7 * offset ** 2);
  const now = audio.context.currentTime;

  audio.audible = true;
  audio.level.gain.setTargetAtTime(gain, now, 0.06);
  audio.filter.frequency.setTargetAtTime(cutoff, now, 0.06);
  audio.stereo?.pan.setTargetAtTime(0.85 * direction, now, 0.06);
  audio.rolling.playbackRate.setTargetAtTime(pitch, now, 0.06);

  if (!audio.whistled && elapsed >= -1700 && elapsed <= 900) {
    const whistle = audio.context.createBufferSource();
    whistle.buffer = audio.whistleBuffer;
    whistle.playbackRate.value = pitch;
    whistle.connect(audio.filter);
    whistle.onended = () => {
      whistle.disconnect();
      if (audio.whistle === whistle) audio.whistle = null;
    };
    whistle.start();
    audio.whistle = whistle;
    audio.whistled = true;
  }
  audio.whistle?.playbackRate.setTargetAtTime(pitch, now, 0.06);
}

function toggleSound(remember) {
  soundEnabled = !soundEnabled;
  if (remember) {
    try {
      localStorage.setItem(soundPreference, soundEnabled ? 'on' : 'off');
    } catch {
      // The control still works when storage is disabled.
    }
  }
  updateSoundButtons();
  if (soundEnabled) {
    music.play().catch(error => console.warn('Music could not play:', error));
    enableTrainAudio();
  } else {
    music.pause();
    pageSound.pause();
    silenceTrainAudio();
  }
}

musicButton.addEventListener('click', () => toggleSound(true));


// ==========================================
// TRAIN CONFIGURATION
// ==========================================

/*
 * TRAIN STRUCTURE:
 *
 * CART 1: Blue locomotive
 * CARTS 2–4: Matching brown passenger carriages
 *
 * Drawing order:
 *
 * 1. LEGO rails
 * 2. All train bodies
 * 3. Passenger carriage wheels
 * 4. Passenger carriage wheel covers
 * 5. Locomotive wheels
 * 6. Locomotive connecting rod
 *
 * Each passenger carriage uses the same wheel animation.
 */

const TRAIN_ASSETS = {
  locomotive: 'Train_2026_Wagon_1.png',
  carriage: 'Train_2026_Wagon_2.png',
  rail: 'Train_2026_Straight_Rail.png',

  carriageWheelCover:
    'Train-Animation-Layers_0025_Cart-2-Wheel-Covers.png',

  engineConnector:
    'Train-Animation-Layers_0012_Cart-1-Wheel-Connector.png'
};

// ==========================================
// TRAIN SIZE AND POSITION
// ==========================================

const ENGINE_W = 1188;
const ENGINE_H = 598;

const CARRIAGE_W = 1141;
const CARRIAGE_H = 594;

// Position of the first passenger carriage.
const PASSENGER_OFFSET_X = 1034;
const PASSENGER_OFFSET_Y = 4;

// Distance between passenger carriages.
const CARRIAGE_STEP_X = 1030;

const CARRIAGE_POSITIONS = [
  PASSENGER_OFFSET_X,
  PASSENGER_OFFSET_X + CARRIAGE_STEP_X,
  PASSENGER_OFFSET_X + 2 * CARRIAGE_STEP_X
];

const TRAIN_TOTAL_WIDTH = Math.max(
  ENGINE_W,
  CARRIAGE_POSITIONS.at(-1) + CARRIAGE_W
);

const TRAIN_IMAGE_HEIGHT = Math.max(
  ENGINE_H,
  PASSENGER_OFFSET_Y + CARRIAGE_H
);

// Keep the individual carriages the same
// size as the working two-vehicle version.
const ORIGINAL_TWO_CAR_WIDTH =
  PASSENGER_OFFSET_X + CARRIAGE_W;

// Change this to adjust train size.
const TRAIN_SCREEN_WIDTH = 1.15;

// Change this to adjust train height.
const TRAIN_BASELINE = 0.905;

// The full train takes 22s to cross from right edge to left.
// AFTER it has cleared the left edge, hold it out of view for 18s.
// Total cycle is 40s; changing hidden time never slows the train.
const TRAIN_TRAVEL_MS = 22000;
const TRAIN_HIDDEN_MS = 18000;
const TRAIN_CYCLE_MS = TRAIN_TRAVEL_MS + TRAIN_HIDDEN_MS;

// ==========================================
// LOCOMOTIVE WHEELS
// ==========================================

const ENGINE_WHEELS = [
  {
    x: 239,
    y: 354,
    w: 255,
    h: 254,
    first: 13,
    name: 'Cart-1-Wheel-1'
  },
  {
    x: 651,
    y: 354,
    w: 255,
    h: 254,
    first: 21,
    name: 'Cart-1-Wheel-3'
  },
  {
    x: 466,
    y: 374,
    w: 215,
    h: 214,
    first: 17,
    name: 'Cart-1-Wheel-2'
  }
];

// ==========================================
// PASSENGER CARRIAGE WHEELS
// ==========================================

const CARRIAGE_WHEELS = [
  {
    x: 252,
    y: 436,
    w: 166,
    h: 167,
    first: 26,
    name: 'Cart-2-Wheel-1'
  },
  {
    x: 714,
    y: 436,
    w: 166,
    h: 167,
    first: 30,
    name: 'Cart-2-Wheel-2'
  }
];

// Passenger wheel cover positioning.
const CARRIAGE_WHEEL_COVER = {
  x: 304,
  y: 399,
  w: 534,
  h: 108
};

// Locomotive connecting rod positioning.
const ENGINE_CONNECTOR = {
  x: 333,
  y: 455,
  w: 481,
  h: 50
};

// ==========================================
// LOAD TRAIN IMAGES
// ==========================================

const trainImages = new Map();
const filenames = new Set(Object.values(TRAIN_ASSETS));

for (const wheel of [
  ...ENGINE_WHEELS,
  ...CARRIAGE_WHEELS
]) {
  for (let phase = 0; phase < 4; phase++) {
    filenames.add(
      `Train-Animation-Layers_${String(
        wheel.first + phase
      ).padStart(4, '0')}_${wheel.name}_Frame-${phase + 1}.png`
    );
  }
}

for (const filename of filenames) {
  const image = new Image();
  image.decoding = 'async';
  image.src = ASSET + filename;
  trainImages.set(filename, image);
}

function loadedTrainImage(filename) {
  const image = trainImages.get(filename);

  return image && image.complete && image.naturalWidth
    ? image
    : null;
}

// ==========================================
// CANVAS SETUP
// ==========================================

function sizeCanvas(canvas) {
  const rect = scene.getBoundingClientRect();

  const pixelRatio = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  const canvasWidth = Math.max(
    1,
    Math.round(rect.width * pixelRatio)
  );

  const canvasHeight = Math.max(
    1,
    Math.round(rect.height * pixelRatio)
  );

  if (
    canvas.width !== canvasWidth ||
    canvas.height !== canvasHeight
  ) {
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  return {
    ctx,
    width: rect.width,
    height: rect.height
  };
}

// ==========================================
// DRAW ANIMATED TRAIN
// ==========================================

function drawTrain(timestamp, delta) {
  const { ctx, width, height } =
    sizeCanvas(trainCanvas);

  ctx.clearRect(0, 0, width, height);


  // Same visual scale as the previous
  // working two-vehicle train.
  const scale =
    width * TRAIN_SCREEN_WIDTH /
    ORIGINAL_TWO_CAR_WIDTH;

  const baseline = height * TRAIN_BASELINE;

  // ========================================
  // LAYER 1: STRAIGHT RAILS
  // ========================================

  const rail = loadedTrainImage(TRAIN_ASSETS.rail);

  if (rail) {
    const railHeight =
      width * (rail.naturalHeight / rail.naturalWidth);

    ctx.drawImage(
      rail,
      0,
      baseline - railHeight * 0.55,
      width,
      railHeight
    );
  }

  // ========================================
  // MOVE TRAIN RIGHT TO LEFT
  // ========================================

  const stationary = motionReduced.matches;
  if (!stationary) {
    trainCycleElapsed = (
      trainCycleElapsed + delta
    ) % TRAIN_CYCLE_MS;
  }

  trainWidth = TRAIN_TOTAL_WIDTH * scale;
  trainHeight = TRAIN_IMAGE_HEIGHT * scale;

  // 0..1 during the 22s crossing, stays at 1 while the train is absent.
  trainProgress = Math.min(trainCycleElapsed / TRAIN_TRAVEL_MS, 1);
  trainX = stationary ? width * 0.12 : width - (width + trainWidth) * trainProgress;
  trainY = baseline - trainHeight;

  // The rail stays visible during the full 18-second off-screen pause.
  // Do not waste drawing work or leave an invisible clickable hotspot.
  if (!stationary && trainCycleElapsed >= TRAIN_TRAVEL_MS) {
    trainHotspot.style.display = 'none';
    return;
  }

  const engine = loadedTrainImage(
    TRAIN_ASSETS.locomotive
  );

  const carriage = loadedTrainImage(
    TRAIN_ASSETS.carriage
  );

  const engineX = trainX;
  const engineY = trainY;

  const carriageY =
    trainY + PASSENGER_OFFSET_Y * scale;

  function carriageX(offset) {
    return trainX + offset * scale;
  }

  // ========================================
  // LAYER 2: ALL TRAIN BODIES
  // ========================================

  if (engine) {
    ctx.drawImage(
      engine,
      engineX,
      engineY,
      ENGINE_W * scale,
      ENGINE_H * scale
    );
  }

  if (carriage) {
    for (const offset of CARRIAGE_POSITIONS) {
      ctx.drawImage(
        carriage,
        carriageX(offset),
        carriageY,
        CARRIAGE_W * scale,
        CARRIAGE_H * scale
      );
    }
  }

  // ========================================
  // ANIMATION PHASE
  // ========================================

  // All wheels animate together.
  const phase = stationary ? 0 : Math.floor(timestamp / 175) % 4;

  function getWheelImage(wheel) {
    const filename =
      `Train-Animation-Layers_${String(
        wheel.first + phase
      ).padStart(4, '0')}_${wheel.name}_Frame-${phase + 1}.png`;

    return loadedTrainImage(filename);
  }

  // ========================================
  // LAYER 3: PASSENGER WHEELS
  // ========================================

  const cover = loadedTrainImage(
    TRAIN_ASSETS.carriageWheelCover
  );

  for (const offset of CARRIAGE_POSITIONS) {
    const x = carriageX(offset);

    // Wheels go above each carriage body.
    for (const wheel of CARRIAGE_WHEELS) {
      const wheelImage = getWheelImage(wheel);
      if (!wheelImage) continue;

      ctx.drawImage(
        wheelImage,
        x + wheel.x * scale,
        carriageY + wheel.y * scale,
        wheel.w * scale,
        wheel.h * scale
      );
    }

    // ======================================
    // LAYER 4: WHEEL COVERS
    // ======================================

    // Wheel cover is above the wheels.
    if (cover) {
      ctx.drawImage(
        cover,
        x + CARRIAGE_WHEEL_COVER.x * scale,
        carriageY + CARRIAGE_WHEEL_COVER.y * scale,
        CARRIAGE_WHEEL_COVER.w * scale,
        CARRIAGE_WHEEL_COVER.h * scale
      );
    }
  }

  // ========================================
  // LAYER 5: LOCOMOTIVE WHEELS
  // ========================================

  for (const wheel of ENGINE_WHEELS) {
    const wheelImage = getWheelImage(wheel);
    if (!wheelImage) continue;

    ctx.drawImage(
      wheelImage,
      engineX + wheel.x * scale,
      engineY + wheel.y * scale,
      wheel.w * scale,
      wheel.h * scale
    );
  }

  // ========================================
  // LAYER 6: LOCOMOTIVE CONNECTING ROD
  // ========================================

  const connector = loadedTrainImage(
    TRAIN_ASSETS.engineConnector
  );

  if (connector) {
    const shift = [
      { x: 0, y: -15 },
      { x: -15, y: 0 },
      { x: 0, y: 15 },
      { x: 15, y: 0 }
    ][phase];

    // Metal rod stays on top of the wheels.
    ctx.drawImage(
      connector,

      engineX +
        (ENGINE_CONNECTOR.x + shift.x) * scale,

      engineY +
        (ENGINE_CONNECTOR.y + shift.y) * scale,

      ENGINE_CONNECTOR.w * scale,
      ENGINE_CONNECTOR.h * scale
    );
  }

  // ========================================
  // CLICKABLE TRAIN AREA
  // ========================================

  const left = Math.max(0, trainX);
  const right = Math.min(width, trainX + trainWidth);

  trainHotspot.style.display =
    right > left ? 'block' : 'none';

  trainHotspot.style.left =
    left / width * 100 + '%';

  trainHotspot.style.top =
    Math.max(0, trainY) / height * 100 + '%';

  trainHotspot.style.width =
    Math.max(0, right - left) / width * 100 + '%';

  trainHotspot.style.height =
    Math.max(
      0,
      Math.min(
        height - Math.max(0, trainY),
        trainHeight
      )
    ) / height * 100 + '%';
}

// ==========================================
// SNOW ANIMATION
// ==========================================

function resetSnow(width, height) {
  const count = Math.min(
    55,
    Math.max(25, Math.round(width / 13))
  );

  snow = Array.from(
    { length: count },
    (_, index) => ({
      x:
        ((index * 0.618033988749895) % 1) *
        width,

      y:
        ((index * 0.3632713) % 1) *
        height,

      r:
        index % 8 === 0
          ? 2.3
          : 0.9 + (index % 4) * 0.21,

      speed: 10 + (index * 19) % 35,

      sway: (index % 7 - 3) * 0.65,

      opacity: 0.25 + (index % 6) * 0.1
    })
  );
}

let lastSnowWidth = 0;

function drawSnow(delta) {
  const { ctx, width, height } =
    sizeCanvas(snowCanvas);

  ctx.clearRect(0, 0, width, height);

  if (lastSnowWidth !== width) {
    resetSnow(width, height);
    lastSnowWidth = width;
  }


  for (const flake of snow) {
    if (!motionReduced.matches) {
      flake.y += flake.speed * delta / 1000;
      flake.x += flake.sway * delta / 1000;

      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }

      if (flake.x < 0) flake.x += width;
      if (flake.x > width) flake.x -= width;
    }

    ctx.fillStyle =
      `rgba(255,255,255,${flake.opacity})`;

    ctx.beginPath();

    ctx.arc(
      flake.x,
      flake.y,
      flake.r,
      0,
      Math.PI * 2
    );

    ctx.fill();

    if (flake.r > 2) {
      ctx.lineWidth = 1;

      ctx.strokeStyle =
        `rgba(255,255,255,${flake.opacity * 0.8})`;

      ctx.beginPath();

      ctx.moveTo(flake.x - 4, flake.y);
      ctx.lineTo(flake.x + 4, flake.y);

      ctx.stroke();
    }
  }
}

let animationId;

// ==========================================
// MAIN ANIMATION LOOP
// ==========================================

function frame(timestamp) {
  const delta = Math.min(
    timestamp - (lastTimestamp || timestamp),
    60
  );

  lastTimestamp = timestamp;

  if (!storybook.hidden && !worldPage.hidden && !document.hidden) {
    drawSnow(delta);
    drawTrain(timestamp, delta);
    updateTrainAudio();
  }

  if (!storybook.hidden) animationId = requestAnimationFrame(frame);
}

// ==========================================
// PAGE EVENTS
// ==========================================

window.addEventListener('pagehide', () => {
  cancelAnimationFrame(animationId);
  if (soundEnabled) toggleSound(false);
});

window.addEventListener('pageshow', event => {
  if (event.persisted && !storybook.hidden) {
    lastTimestamp = 0;
    animationId = requestAnimationFrame(frame);
  }
});

document.addEventListener('visibilitychange', () => {
  lastTimestamp = 0;
  if (document.hidden) silenceTrainAudio();
});
