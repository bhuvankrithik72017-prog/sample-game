const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const rotorAngleOutput = document.querySelector("#rotor-angle");
const brushLeftStatus = document.querySelector("#brush-left");
const brushRightStatus = document.querySelector("#brush-right");
const currentStatus = document.querySelector("#current-status");
const currentFlowOutput = document.querySelector("#current-flow");
const rotorSpeedOutput = document.querySelector("#rotor-speed");
const batteryPanel = document.querySelector(".battery-panel");
const batteryModeOutput = document.querySelector("#battery-mode");
const menuButton = document.querySelector("#menu-button");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const mainMenuPanel = document.querySelector("#main-menu-panel");
const menuStartButton = document.querySelector("#menu-start");
const menuLevelsButton = document.querySelector("#menu-levels");
const menuInstructionsButton = document.querySelector("#menu-instructions");
const audioToggleButton = document.querySelector("#audio-toggle");
const levelSelectPanel = document.querySelector("#level-select-panel");
const selectLevelOneButton = document.querySelector("#select-level-one");
const selectLevelTwoButton = document.querySelector("#select-level-two");
const levelTwoLockNote = document.querySelector("#level-two-lock");
const levelSelectBackButton = document.querySelector("#level-select-back");
const instructionsPanel = document.querySelector("#instructions-panel");
const instructionsStartButton = document.querySelector("#instructions-start");
const instructionsBackButton = document.querySelector("#instructions-back");
const gameShell = document.querySelector(".game-shell");
const tutorialPanel = document.querySelector("#tutorial-panel");
const tutorialHeading = document.querySelector("#tutorial-title");
const tutorialInstruction = document.querySelector("#tutorial-instruction");
const tutorialProgress = document.querySelector("#tutorial-progress");
const tutorialNext = document.querySelector("#tutorial-next");
const tutorialSkip = document.querySelector("#tutorial-skip");
const levelStatusOutput = document.querySelector("#level-status");
const levelObjective = document.querySelector("#level-objective");
const levelObjectiveTitle = document.querySelector("#level-objective-title");
const levelProgressMeter = document.querySelector("#level-progress-meter");
const levelProgressFill = document.querySelector("#level-progress-fill");
const levelProgressValue = document.querySelector("#level-progress-value");
const levelCondition = document.querySelector("#level-condition");
const levelTimerOutput = document.querySelector("#level-timer");
const dualLaneControls = document.querySelector("#dual-lane-controls");
const laneOneAngleOutput = document.querySelector("#lane-one-angle");
const laneOneSpeedOutput = document.querySelector("#lane-one-speed");
const laneOneBrushLeftStatus = document.querySelector("#lane-one-brush-left");
const laneOneBrushRightStatus = document.querySelector("#lane-one-brush-right");
const laneOneCurrentStatus = document.querySelector("#lane-one-current");
const laneOneCurrentOutput = document.querySelector("#lane-one-current-label");
const laneTwoAngleOutput = document.querySelector("#lane-two-angle");
const laneTwoSpeedOutput = document.querySelector("#lane-two-speed");
const laneTwoBrushLeftStatus = document.querySelector("#lane-two-brush-left");
const laneTwoBrushRightStatus = document.querySelector("#lane-two-brush-right");
const laneTwoCurrentStatus = document.querySelector("#lane-two-current");
const laneTwoCurrentOutput = document.querySelector("#lane-two-current-label");
const chapterNumberOutput = document.querySelector("#chapter-number");
const outcomePanel = document.querySelector("#outcome-panel");
const outcomeLabel = document.querySelector("#outcome-label");
const outcomeHeading = document.querySelector("#outcome-heading");
const outcomeDescription = document.querySelector("#outcome-description");
const outcomeRestart = document.querySelector("#outcome-restart");
const outcomeContinue = document.querySelector("#outcome-continue");
const outcomeMenuButton = document.querySelector("#outcome-menu");
const pausePanel = document.querySelector("#pause-panel");
const resumeButton = document.querySelector("#resume-button");
const pauseRestartButton = document.querySelector("#pause-restart-button");
const pauseMenuButton = document.querySelector("#pause-menu-button");
const initialRotorSpeed = 1.8;
const minimumRotorSpeed = 0.6;
const maximumRotorSpeed = 3.6;
const maximumDashSpeed = 6;
const rotorSpeedStep = 0.3;
const highSpeedThreshold = 2.7;
const dashSpeedMultiplier = 1.75;
const initialRotorAngle = 0.2;
const targetProgressSeconds = 45;
const interruptionGraceSeconds = 3;
const levelTwoRotorSpeedMultiplier = 1.35;
const secondaryRotorSpeedMultiplier = 1.6;
const levelTwoSegmentGap = 0.3;
const levelTwoBatteryDrainMultiplier = 1.4;
const levelTwoBatteryRecoveryMultiplier = 0.6;
const alignmentSparks = [];
const batteryCells = [
  {
    charge: 100,
    drainRate: 10,
    recoveryRate: 2,
    meter: document.querySelector("#battery-a-meter"),
    fill: document.querySelector("#battery-a-fill"),
    value: document.querySelector("#battery-a-value"),
    displayedCharge: -1,
  },
  {
    charge: 100,
    drainRate: 8,
    recoveryRate: 2.5,
    meter: document.querySelector("#battery-b-meter"),
    fill: document.querySelector("#battery-b-fill"),
    value: document.querySelector("#battery-b-value"),
    displayedCharge: -1,
  },
];
const segmentCount = 8;
const segmentGap = 0.2;
const fullRotation = Math.PI * 2;
const segmentAngle = fullRotation / segmentCount;
const currentFlowPath = [
  [-0.59, 0.13],
  [-0.45, 0.12],
  [-0.36, -0.01],
  [-0.31, -0.015],
  [-0.18, -0.015],
  [-0.166, -0.084],
  [-0.127, -0.142],
  [0, -0.195],
  [0.127, -0.142],
  [0.166, -0.084],
  [0.18, -0.015],
  [0.31, -0.015],
  [0.36, -0.01],
  [0.45, 0.12],
  [0.59, 0.13],
];
const ambientMelody = [392, 440, 493.88, 587.33, 659.25, 587.33, 493.88, 392];
const splitChannelPolygons = [
  [[0.45, 0.55], [0.495, 0.55], [0.48, 0.73], [0.45, 1], [0.27, 1], [0.39, 0.73]],
  [[0.505, 0.55], [0.55, 0.55], [0.61, 0.73], [0.73, 1], [0.55, 1], [0.52, 0.73]],
];
const splitChannelDivider = [[0.495, 0.55], [0.505, 0.55], [0.55, 1], [0.45, 1]];
const tutorialSteps = [
  {
    title: "01 · ROTOR",
    instruction: "One commutator unit is active. The rotor turns automatically; watch its position and speed readouts demonstrate rotation.",
  },
  {
    title: "02 · BRUSH ALIGNMENT",
    instruction: "Brushes must match the rotor segments. Click L/R or press Q/E to flip one; Space flips both. Align until CURRENT FLOW appears.",
  },
  {
    title: "03 · DIRECT CURRENT",
    instruction: "Current flows while both brushes stay aligned. When rotation interrupts the circuit, use Space to realign both brushes.",
  },
  {
    title: "04 · ICEBERGS",
    instruction: "A slow iceberg will calve from the glacier. Move the mouse horizontally to steer the boat and avoid impacts.",
  },
];
const playerBoat = { x: 0.5, targetX: 0.5, y: 0.67, radius: 0.024 };
const impactParticles = [];

const snowflakes = Array.from({ length: 75 }, () => ({
  x: Math.random(),
  y: Math.random(),
  radius: 0.5 + Math.random() * 1.4,
  speed: 0.008 + Math.random() * 0.018,
  drift: (Math.random() - 0.5) * 0.012,
  opacity: 0.2 + Math.random() * 0.55,
}));

let width = 0;
let height = 0;
let previousFrame = null;
let animationFrameId = null;
let rotorSpeed = initialRotorSpeed;
let isDashing = false;
let rotorAngle = initialRotorAngle;
let secondaryRotorAngle = initialRotorAngle + segmentAngle;
let displayedRotorAngle = -1;
let displayedRotorSpeed = -1;
let lastSparkAt = -Infinity;
let audioContext = null;
let musicGain = null;
let musicNoteTimer = null;
let musicNoteIndex = 0;
let isAudioEnabled = true;
let icebergs = [];
let icebergSpawnTimer = 0;
let levelElapsed = 0;
let collisionCooldown = 0;
let collisionSlowdownRemaining = 0;
let collisionFlashRemaining = 0;
let tutorialActive = true;
let tutorialStep = 0;
let tutorialStepElapsed = 0;
let tutorialCanAdvance = false;
let tutorialSavedRotorSpeed = null;
let tutorialSpeedAdjusted = false;
let brushPolarities = { left: -1, right: -1 };
let secondaryBrushPolarities = { left: 1, right: 1 };
let currentLevel = 1;
let levelTwoUnlocked = false;
let gameHasStarted = false;
let isMenuOpen = true;
let isPaused = false;
let levelStarted = false;
let levelOutcome = null;
let levelProgress = 0;
let levelTimeElapsed = 0;
let interruptionDuration = 0;
let displayedLevelProgress = -1;
let displayedTimerSecond = -1;

function detectBrushContact(angle, brushAngle, polarity, gap = segmentGap) {
  const relativeAngle = ((brushAngle - angle) % fullRotation + fullRotation) % fullRotation;
  const segment = Math.floor(relativeAngle / segmentAngle);
  const positionInSegment = relativeAngle % segmentAngle;
  const active = positionInSegment >= gap / 2 && positionInSegment <= segmentAngle - gap / 2;
  const segmentPolarity = segment % 2 === 0 ? 1 : -1;
  return {
    active,
    aligned: active && polarity === segmentPolarity,
    segment,
    polarity,
  };
}

function updateBrushStatus(element, contact, side) {
  const state = `${contact.active}-${contact.aligned}-${contact.segment}-${contact.polarity}`;
  if (element.dataset.contactState === state) return;

  element.dataset.contactState = state;
  element.querySelector(".brush-polarity").textContent = contact.polarity === 1 ? "+" : "−";
  element.setAttribute("aria-pressed", String(contact.polarity === 1));
  element.classList.toggle("is-contacting", contact.active);
  element.classList.toggle("is-aligned", contact.aligned);
  element.classList.toggle("is-misaligned", contact.active && !contact.aligned);
  element.setAttribute(
    "aria-label",
    `${side} brush polarity ${contact.polarity === 1 ? "positive" : "negative"}, ${
      contact.active ? contact.aligned ? "aligned with" : "misaligned with" : "not contacting"
    } segment ${contact.segment + 1}. Click to flip.`,
  );
}

function updateCurrentStatus(contacts, statusElement = currentStatus, outputElement = currentFlowOutput) {
  const flowing = contacts.left.aligned && contacts.right.aligned;
  const touching = contacts.left.active && contacts.right.active;
  const state = flowing ? "flowing" : touching ? "misaligned" : "no-contact";
  if (statusElement.dataset.state === state) return;

  statusElement.dataset.state = state;
  statusElement.classList.toggle("is-flowing", flowing);
  statusElement.classList.toggle("is-misaligned", touching && !flowing);
  outputElement.textContent = flowing ? "CURRENT FLOW" : touching ? "MISALIGNED" : "NO CONTACT";
  statusElement.setAttribute(
    "aria-label",
    flowing ? "Current flow active" : touching ? "Current interrupted: brush alignment incorrect" : "Current interrupted: brush contact open",
  );
}

function updateLevelTimer(elapsed) {
  if (!levelStarted || levelOutcome || isPaused) return;
  levelTimeElapsed += elapsed;
  const totalSeconds = Math.floor(levelTimeElapsed);
  if (totalSeconds === displayedTimerSecond) return;

  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  levelTimerOutput.textContent = `${minutes}:${seconds}`;
  levelTimerOutput.dateTime = `PT${totalSeconds}S`;
  displayedTimerSecond = totalSeconds;
}

function updateLevelProgress(elapsed, contacts, laneTwoContacts = null) {
  if (!levelStarted || levelOutcome || isPaused || isMenuOpen) return;
  updateLevelTimer(elapsed);

  const laneOneFlowing = contacts.left.aligned && contacts.right.aligned;
  const secondContacts = currentLevel === 2 ? laneTwoContacts ?? getBrushContacts(2) : null;
  const laneTwoFlowing = currentLevel !== 2 || (secondContacts.left.aligned && secondContacts.right.aligned);
  const flowing = laneOneFlowing && laneTwoFlowing;
  if (flowing) {
    interruptionDuration = 0;
    levelProgress = Math.min(1, levelProgress + elapsed / targetProgressSeconds);
  } else {
    interruptionDuration += elapsed;
  }

  const percentage = Math.floor(levelProgress * 100);
  levelProgressFill.style.width = `${levelProgress * 100}%`;
  if (percentage !== displayedLevelProgress) {
    levelProgressValue.textContent = `${percentage}%`;
    levelProgressMeter.setAttribute("aria-valuenow", String(percentage));
    displayedLevelProgress = percentage;
  }

  const interruptionTime = Math.max(0, Math.ceil(interruptionGraceSeconds - interruptionDuration));
  const status = flowing
    ? currentLevel === 2 ? "BOTH CURRENTS FLOWING · KEEP ALIGNMENT" : "CURRENT FLOWING · KEEP ALIGNMENT"
    : currentLevel === 2 && !laneOneFlowing && !laneTwoFlowing
      ? `BOTH CURRENTS INTERRUPTED · REALIGN IN ${interruptionTime}S`
      : currentLevel === 2
        ? `LANE ${laneOneFlowing ? 2 : 1} INTERRUPTED · REALIGN IN ${interruptionTime}S`
        : `CURRENT INTERRUPTED · REALIGN IN ${interruptionTime}S`;
  if (levelCondition.textContent !== status) levelCondition.textContent = status;

  if (!flowing && interruptionDuration >= interruptionGraceSeconds) {
    finishLevel("defeat", "interruption");
  } else if (levelProgress >= 1) {
    finishLevel("victory");
  }
}

function finishLevel(outcome, reason = "") {
  if (levelOutcome) return;
  levelOutcome = outcome;
  if (outcome === "victory" && currentLevel === 1) {
    levelTwoUnlocked = true;
    updateLevelSelection();
  }
  isPaused = false;
  pausePanel.hidden = true;
  pauseButton.disabled = true;
  pauseButton.textContent = "PAUSE";
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.setAttribute("aria-pressed", "false");
  gameShell.classList.remove("is-paused");
  stopDash();
  outcomePanel.dataset.outcome = outcome;
  outcomeLabel.textContent = outcome === "victory" ? "LEVEL COMPLETE" : "LEVEL FAILED";
  outcomeHeading.textContent = outcome === "victory"
    ? currentLevel === 2 ? "BOTH CURRENTS SECURED" : "CURRENT SECURED"
    : reason === "collision"
      ? "ICEBERG COLLISION"
      : "CURRENT LOST";
  outcomeDescription.textContent = outcome === "victory"
    ? currentLevel === 2
      ? "Both commutators maintained direct current. Level 2 complete."
      : "Target current output reached. Level 1 complete."
    : reason === "collision"
      ? `The boat struck a dangerous iceberg. Level ${currentLevel} failed.`
      : currentLevel === 2
        ? `At least one current remained interrupted longer than the ${interruptionGraceSeconds}-second allowance.`
        : `Current remained interrupted longer than the ${interruptionGraceSeconds}-second allowance.`;
  const canContinue = outcome === "victory" && currentLevel === 1;
  outcomeContinue.hidden = !canContinue;
  outcomeContinue.textContent = "CONTINUE TO LEVEL 2";
  outcomeRestart.textContent = `RESTART LEVEL ${currentLevel}`;
  outcomePanel.hidden = false;
  (canContinue ? outcomeContinue : outcomeRestart).focus({ preventScroll: true });
}

function renderTutorialStep() {
  const step = tutorialSteps[tutorialStep];
  tutorialHeading.textContent = step.title;
  tutorialInstruction.textContent = step.instruction;
  tutorialProgress.textContent = `${String(tutorialStep + 1).padStart(2, "0")} / ${String(tutorialSteps.length).padStart(2, "0")}`;
  tutorialNext.textContent = tutorialStep === tutorialSteps.length - 1 ? "START LEVEL" : "CONTINUE";
  tutorialNext.disabled = !tutorialCanAdvance;
}

function enterTutorialStep(step) {
  if (tutorialStep === 0 && step === 1) {
    tutorialSavedRotorSpeed = rotorSpeed;
    tutorialSpeedAdjusted = false;
    rotorSpeed = minimumRotorSpeed;
  }
  if (step === 3) {
    restoreTutorialSpeed();
    spawnTutorialIceberg();
  }

  tutorialStep = step;
  tutorialStepElapsed = 0;
  tutorialCanAdvance = step === tutorialSteps.length - 1;
  renderTutorialStep();
}

function restoreTutorialSpeed() {
  if (tutorialSavedRotorSpeed !== null && !tutorialSpeedAdjusted) {
    rotorSpeed = tutorialSavedRotorSpeed;
  }
  tutorialSavedRotorSpeed = null;
  tutorialSpeedAdjusted = false;
}

function finishTutorial() {
  restoreTutorialSpeed();
  tutorialActive = false;
  tutorialPanel.hidden = true;
  gameShell.classList.remove("is-tutorial");
  levelStarted = true;
  levelObjective.hidden = false;
  levelElapsed = 0;
  icebergSpawnTimer = 0;
  levelProgress = 0;
  interruptionDuration = 0;
  displayedLevelProgress = -1;
  if (icebergs.length === 0) spawnCalvingIceberg(0);
  updateLevelProgress(0, getBrushContacts());
}

function updateTutorialProgress(elapsed) {
  if (!tutorialActive || tutorialStep !== 0 || tutorialCanAdvance) return;
  tutorialStepElapsed += elapsed;
  if (tutorialStepElapsed < 2) return;

  tutorialCanAdvance = true;
  tutorialInstruction.textContent = "The rotor is turning and the angle readout is changing. Continue to practice brush alignment.";
  tutorialNext.disabled = false;
}

function recordTutorialAlignment(aligned, flippedBoth) {
  if (!tutorialActive || !aligned) return;

  if (tutorialStep === 1) {
    tutorialInstruction.textContent = "Both brushes are aligned and current is flowing. Continue to learn how to maintain it.";
    tutorialCanAdvance = true;
    tutorialNext.disabled = false;
  } else if (tutorialStep === 2 && flippedBoth) {
    tutorialInstruction.textContent = "Good. When rotation interrupts current, press Space to realign both brushes. Continue to obstacles.";
    tutorialCanAdvance = true;
    tutorialNext.disabled = false;
  }
}

function flipBrush(side, lane = 1) {
  const polarities = lane === 2 ? secondaryBrushPolarities : brushPolarities;
  polarities[side] *= -1;
}

function flipBothBrushes(lane = 1) {
  flipBrush("left", lane);
  flipBrush("right", lane);
}

function getBrushContacts(lane = 1) {
  const angle = lane === 2 ? secondaryRotorAngle : rotorAngle;
  const polarities = lane === 2 ? secondaryBrushPolarities : brushPolarities;
  const contactGap = currentLevel === 2 ? levelTwoSegmentGap : segmentGap;
  return {
    left: detectBrushContact(angle, Math.PI, polarities.left, contactGap),
    right: detectBrushContact(angle, 0, polarities.right, contactGap),
  };
}

function getAudioContext() {
  if (!audioContext) audioContext = new window.AudioContext();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => console.error("Unable to resume game audio.", error));
  }
  return audioContext;
}

function scheduleAmbientNote() {
  if (!isAudioEnabled || !musicGain) {
    musicNoteTimer = null;
    return;
  }

  const start = audioContext.currentTime + 0.04;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(ambientMelody[musicNoteIndex], start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.linearRampToValueAtTime(0.2, start + 0.08);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);
  oscillator.connect(envelope);
  envelope.connect(musicGain);
  oscillator.start(start);
  oscillator.stop(start + 1.2);
  musicNoteIndex = (musicNoteIndex + 1) % ambientMelody.length;
  musicNoteTimer = window.setTimeout(scheduleAmbientNote, 1400);
}

function startBackgroundMusic() {
  if (!isAudioEnabled) return;
  const audio = getAudioContext();

  if (!musicGain) {
    musicGain = audio.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(audio.destination);
    for (const [frequency, volume, type] of [
      [110, 0.16, "sine"],
      [164.81, 0.1, "triangle"],
      [220, 0.07, "sine"],
    ]) {
      const oscillator = audio.createOscillator();
      const voiceGain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      voiceGain.gain.value = volume;
      oscillator.connect(voiceGain);
      voiceGain.connect(musicGain);
      oscillator.start();
    }
  }

  musicGain.gain.cancelScheduledValues(audio.currentTime);
  musicGain.gain.setTargetAtTime(0.035, audio.currentTime, 0.6);
  if (musicNoteTimer === null) scheduleAmbientNote();
}

function updateAudioToggle() {
  audioToggleButton.textContent = `AUDIO: ${isAudioEnabled ? "ON" : "OFF"}`;
  audioToggleButton.setAttribute("aria-pressed", String(isAudioEnabled));
}

function toggleAudio() {
  isAudioEnabled = !isAudioEnabled;
  updateAudioToggle();
  if (isAudioEnabled) {
    startBackgroundMusic();
    return;
  }

  if (musicNoteTimer !== null) {
    window.clearTimeout(musicNoteTimer);
    musicNoteTimer = null;
  }
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.2);
  }
}

function playAlignmentSound(aligned) {
  if (!isAudioEnabled) return;
  const audio = getAudioContext();

  const start = audio.currentTime;
  const duration = aligned ? 0.2 : 0.16;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = aligned ? "sine" : "triangle";
  oscillator.frequency.setValueAtTime(aligned ? 560 : 230, start);
  oscillator.frequency.exponentialRampToValueAtTime(aligned ? 880 : 120, start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.055, start + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume);
  volume.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playAlignmentFeedback(flippedBoth = false, lane = 1) {
  const contacts = getBrushContacts(lane);
  const aligned = contacts.left.aligned && contacts.right.aligned;
  playAlignmentSound(aligned);
  if (lane === 1) recordTutorialAlignment(aligned, flippedBoth);
}

function flipBrushWithFeedback(side, lane = 1) {
  if (levelOutcome || isPaused || isMenuOpen) return;
  flipBrush(side, lane);
  playAlignmentFeedback(false, lane);
}

function flipBothBrushesWithFeedback() {
  if (levelOutcome || isPaused || isMenuOpen) return;
  flipBothBrushes(1);
  if (currentLevel === 2) {
    flipBothBrushes(2);
    const laneOne = getBrushContacts(1);
    const laneTwo = getBrushContacts(2);
    playAlignmentSound(
      laneOne.left.aligned &&
      laneOne.right.aligned &&
      laneTwo.left.aligned &&
      laneTwo.right.aligned,
    );
  } else {
    playAlignmentFeedback(true);
  }
}

function adjustRotorSpeed(direction) {
  if (levelOutcome || isPaused || isMenuOpen) return;
  const previousSpeed = rotorSpeed;
  rotorSpeed = Math.round(
    Math.max(minimumRotorSpeed, Math.min(maximumRotorSpeed, rotorSpeed + direction * rotorSpeedStep)) * 10,
  ) / 10;
  if (tutorialActive && tutorialSavedRotorSpeed !== null && rotorSpeed !== previousSpeed) {
    tutorialSpeedAdjusted = true;
  }
}

function getBaseRotorSpeed(lane = 1) {
  if (currentLevel !== 2) return rotorSpeed;
  const multiplier = lane === 2 ? secondaryRotorSpeedMultiplier : levelTwoRotorSpeedMultiplier;
  return Math.min(maximumRotorSpeed, rotorSpeed * multiplier);
}

function getEffectiveRotorSpeed(lane = 1) {
  const baseSpeed = getBaseRotorSpeed(lane);
  const speed = isDashing ? Math.min(maximumDashSpeed, baseSpeed * dashSpeedMultiplier) : baseSpeed;
  return speed * (collisionSlowdownRemaining > 0 ? 0.55 : 1);
}

function startDash() {
  if (tutorialActive || isPaused || isMenuOpen || levelOutcome || isDashing || batteryCells.some((cell) => cell.charge <= 0)) return;
  isDashing = true;
}

function stopDash() {
  isDashing = false;
}

function updateBatteryHUD(elapsed) {
  const draining = isDashing || getBaseRotorSpeed() > highSpeedThreshold || getBaseRotorSpeed(2) > highSpeedThreshold;
  const drainMultiplier = currentLevel === 2 ? levelTwoBatteryDrainMultiplier : 1;
  const recoveryMultiplier = currentLevel === 2 ? levelTwoBatteryRecoveryMultiplier : 1;

  for (const cell of batteryCells) {
    const rate = draining
      ? -cell.drainRate * drainMultiplier
      : cell.recoveryRate * recoveryMultiplier;
    cell.charge = Math.max(0, Math.min(100, cell.charge + rate * elapsed));
    cell.fill.style.width = `${cell.charge}%`;
    cell.meter.classList.toggle("is-low", cell.charge <= 20);

    const percentage = Math.round(cell.charge);
    if (percentage !== cell.displayedCharge) {
      cell.value.textContent = `${percentage}%`;
      cell.meter.setAttribute("aria-valuenow", String(percentage));
      cell.displayedCharge = percentage;
    }
  }

  if (isDashing && batteryCells.some((cell) => cell.charge <= 0)) stopDash();

  const mode = collisionSlowdownRemaining > 0
    ? "impact"
    : isDashing
      ? "dash"
      : draining
        ? "high-load"
        : "recharging";
  if (batteryModeOutput.dataset.mode !== mode) {
    batteryModeOutput.dataset.mode = mode;
    batteryModeOutput.textContent =
      mode === "impact" ? "ICE IMPACT" : isDashing ? "DASH ACTIVE" : draining ? "HIGH LOAD" : "SLOW RECHARGE";
    batteryModeOutput.classList.toggle("is-draining", draining);
    batteryModeOutput.classList.toggle("is-impact", mode === "impact");
  }
  batteryPanel.classList.toggle("is-dashing", isDashing);
  batteryPanel.classList.toggle("is-collision", mode === "impact");
}

function addCalvingParticles(iceberg) {
  for (let particle = 0; particle < 7; particle += 1) {
    const angle = (Math.PI * 2 * particle) / 7 + Math.random() * 0.3;
    const speed = 25 + Math.random() * 65;
    impactParticles.push({
      x: iceberg.x * width,
      y: iceberg.y * height,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      remaining: 0.25 + Math.random() * 0.2,
      lifetime: 0.45,
    });
  }
}

function spawnCalvingIceberg(difficulty) {
  const lane = currentLevel === 2 ? (Math.random() < 0.5 ? 1 : 2) : 0;
  const direction = lane === 1 ? -1 : lane === 2 ? 1 : Math.random() < 0.5 ? 1 : -1;
  const iceberg = {
    x: lane === 1 ? 0.47 : lane === 2 ? 0.53 : direction > 0 ? 0.42 : 0.58,
    y: 0.53,
    drift: direction * (0.018 + difficulty * 0.008 + Math.random() * 0.006),
    speed: 0.04 + difficulty * 0.025 + Math.random() * 0.018,
    size: 0.026 + difficulty * 0.012 + Math.random() * 0.018,
    calvingRemaining: 0.6,
    lane,
  };
  icebergs.push(iceberg);
  addCalvingParticles(iceberg);
}

function spawnTutorialIceberg() {
  if (icebergs.length > 0) return;
  const direction = Math.random() < 0.5 ? 1 : -1;
  const iceberg = {
    x: direction > 0 ? 0.42 : 0.58,
    y: 0.53,
    drift: direction * 0.008,
    speed: 0.022,
    size: 0.026,
    calvingRemaining: 0.6,
  };
  icebergs.push(iceberg);
  addCalvingParticles(iceberg);
}

function updateIcebergs(elapsed) {
  if (isPaused || isMenuOpen || levelOutcome) return;
  levelElapsed += elapsed;
  playerBoat.x += (playerBoat.targetX - playerBoat.x) * Math.min(1, elapsed * 8);

  for (let index = icebergs.length - 1; index >= 0; index -= 1) {
    const iceberg = icebergs[index];
    iceberg.x += iceberg.drift * elapsed;
    iceberg.y += iceberg.speed * elapsed;
    iceberg.calvingRemaining = Math.max(0, iceberg.calvingRemaining - elapsed);
    const [minimumX, maximumX] = currentLevel === 2
      ? iceberg.lane === 1 ? [0.41, 0.47] : [0.53, 0.59]
      : [0.42, 0.58];
    if (iceberg.x < minimumX || iceberg.x > maximumX) {
      iceberg.x = Math.max(minimumX, Math.min(maximumX, iceberg.x));
      iceberg.drift *= -1;
    }
    if (iceberg.y > 1.05) icebergs.splice(index, 1);
  }

  if (tutorialActive) return;

  const difficulty = Math.min(levelElapsed / 90, 1);
  const spawnInterval = currentLevel === 2 ? 2.1 - difficulty * 1.25 : 3 - difficulty * 1.5;
  const maximumIcebergs = currentLevel === 2
    ? 10 + Math.floor(difficulty * 5)
    : 6 + Math.floor(difficulty * 3);
  icebergSpawnTimer += elapsed;
  if (icebergSpawnTimer >= spawnInterval && icebergs.length < maximumIcebergs) {
    icebergSpawnTimer -= spawnInterval;
    spawnCalvingIceberg(difficulty);
  }
}

function updateImpactParticles(elapsed) {
  for (let index = impactParticles.length - 1; index >= 0; index -= 1) {
    const particle = impactParticles[index];
    particle.remaining -= elapsed;
    particle.x += particle.velocityX * elapsed;
    particle.y += particle.velocityY * elapsed;
    particle.velocityY += 150 * elapsed;
    if (particle.remaining <= 0) impactParticles.splice(index, 1);
  }
}

function checkIcebergCollisions() {
  if (isMenuOpen || isPaused || collisionCooldown > 0 || levelOutcome) return;

  const unit = Math.min(width, height);
  for (let index = icebergs.length - 1; index >= 0; index -= 1) {
    const iceberg = icebergs[index];
    const offsetX = (playerBoat.x - iceberg.x) * width;
    const offsetY = (playerBoat.y - iceberg.y) * height;
    const collisionRadius = unit * (playerBoat.radius + iceberg.size * 0.8);
    if (offsetX * offsetX + offsetY * offsetY > collisionRadius * collisionRadius) continue;

    icebergs.splice(index, 1);
    batteryCells[0].charge = Math.max(0, batteryCells[0].charge - 18);
    batteryCells[1].charge = Math.max(0, batteryCells[1].charge - 15);
    collisionCooldown = 1.5;
    collisionSlowdownRemaining = 1.4;
    collisionFlashRemaining = 0.55;
    for (let particle = 0; particle < 14; particle += 1) {
      const angle = (Math.PI * 2 * particle) / 14 + Math.random() * 0.3;
      const speed = 45 + Math.random() * 95;
      impactParticles.push({
        x: playerBoat.x * width,
        y: playerBoat.y * height,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        remaining: 0.35 + Math.random() * 0.25,
        lifetime: 0.6,
      });
    }
    if (!tutorialActive) finishLevel("defeat", "collision");
    break;
  }
}

function restartLevel() {
  rotorAngle = initialRotorAngle;
  secondaryRotorAngle = initialRotorAngle + segmentAngle;
  rotorSpeed = initialRotorSpeed;
  isDashing = false;
  playerBoat.x = currentLevel === 2 ? 0.445 : 0.5;
  playerBoat.targetX = playerBoat.x;
  icebergs = [];
  icebergSpawnTimer = 0;
  levelElapsed = 0;
  collisionCooldown = 0;
  collisionSlowdownRemaining = 0;
  collisionFlashRemaining = 0;
  impactParticles.length = 0;
  brushPolarities = { left: -1, right: -1 };
  secondaryBrushPolarities = { left: 1, right: 1 };
  for (const cell of batteryCells) {
    cell.charge = 100;
    cell.displayedCharge = -1;
  }
  alignmentSparks.length = 0;
  lastSparkAt = -Infinity;
  previousFrame = null;
  displayedRotorAngle = -1;
  displayedRotorSpeed = -1;
  isPaused = false;
  tutorialActive = currentLevel === 1;
  tutorialStep = 0;
  tutorialStepElapsed = 0;
  tutorialCanAdvance = false;
  tutorialSavedRotorSpeed = null;
  tutorialSpeedAdjusted = false;
  levelStarted = currentLevel === 2;
  levelOutcome = null;
  levelProgress = 0;
  levelTimeElapsed = 0;
  interruptionDuration = 0;
  displayedLevelProgress = -1;
  displayedTimerSecond = -1;
  levelTimerOutput.textContent = "00:00";
  levelTimerOutput.dateTime = "PT0S";
  levelObjective.hidden = currentLevel === 1;
  levelObjective.setAttribute(
    "aria-label",
    currentLevel === 2 ? "Level 2 dual current objective" : "Level 1 objective",
  );
  canvas.setAttribute(
    "aria-label",
    currentLevel === 2
      ? "A split fjord with two commutators and a mouse-steered boat avoiding icebergs in separate lanes"
      : "A glacial fjord with a rotating commutator rig and a mouse-steered boat avoiding floating icebergs",
  );
  levelObjectiveTitle.textContent = currentLevel === 2 ? "DUAL CURRENT OUTPUT" : "TARGET CURRENT";
  levelProgressValue.textContent = "0%";
  levelProgressFill.style.width = "0%";
  levelProgressMeter.setAttribute("aria-valuenow", "0");
  levelStatusOutput.textContent = currentLevel === 2 ? "LEVEL 02 · SPLIT LANES" : "SYSTEM ONLINE";
  chapterNumberOutput.textContent = String(currentLevel).padStart(2, "0");
  outcomePanel.hidden = true;
  outcomeContinue.hidden = true;
  pausePanel.hidden = true;
  pauseButton.disabled = false;
  pauseButton.textContent = "PAUSE";
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.setAttribute("aria-pressed", "false");
  gameShell.classList.toggle("is-tutorial", tutorialActive);
  gameShell.classList.remove("is-paused");
  gameShell.classList.toggle("is-dual-lane", currentLevel === 2);
  dualLaneControls.hidden = currentLevel !== 2;
  tutorialPanel.hidden = currentLevel === 2;
  if (currentLevel === 1) {
    renderTutorialStep();
  } else {
    updateLevelProgress(0, getBrushContacts());
  }
  scheduleGameFrame();
}

function startLevelTwo() {
  startSelectedLevel(2);
}

function updateLevelSelection() {
  selectLevelTwoButton.disabled = !levelTwoUnlocked;
  levelTwoLockNote.hidden = levelTwoUnlocked;
  selectLevelTwoButton.setAttribute(
    "aria-label",
    levelTwoUnlocked
      ? "Start Level 2: Split Current"
      : "Level 2 locked. Complete Level 1 to unlock.",
  );
}

function showMainMenuPanel() {
  mainMenuPanel.hidden = false;
  levelSelectPanel.hidden = true;
  instructionsPanel.hidden = true;
  menuStartButton.textContent = !gameHasStarted
    ? "START EXPEDITION"
    : levelOutcome
      ? `RESTART LEVEL ${currentLevel}`
      : "RESUME EXPEDITION";
  menuStartButton.focus({ preventScroll: true });
}

function startSelectedLevel(level) {
  if (level === 2 && !levelTwoUnlocked) return;
  currentLevel = level;
  gameHasStarted = true;
  isMenuOpen = false;
  isPaused = false;
  mainMenuPanel.hidden = true;
  levelSelectPanel.hidden = true;
  instructionsPanel.hidden = true;
  pausePanel.hidden = true;
  outcomePanel.hidden = true;
  gameShell.classList.remove("is-menu", "is-paused");
  startBackgroundMusic();
  restartLevel();
  (currentLevel === 1 ? tutorialSkip : pauseButton).focus({ preventScroll: true });
}

function startOrResumeFromMenu() {
  if (gameHasStarted && !levelOutcome) {
    isMenuOpen = false;
    mainMenuPanel.hidden = true;
    gameShell.classList.remove("is-menu");
    previousFrame = null;
    startBackgroundMusic();
    pauseButton.focus({ preventScroll: true });
    scheduleGameFrame();
    return;
  }
  startSelectedLevel(currentLevel);
}

function openMainMenu() {
  startBackgroundMusic();
  isMenuOpen = true;
  isPaused = false;
  stopDash();
  pausePanel.hidden = true;
  outcomePanel.hidden = true;
  pauseButton.textContent = "PAUSE";
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.setAttribute("aria-pressed", "false");
  gameShell.classList.remove("is-paused");
  gameShell.classList.add("is-menu");
  showMainMenuPanel();
  scheduleGameFrame();
}

function openLevelSelect() {
  startBackgroundMusic();
  updateLevelSelection();
  mainMenuPanel.hidden = true;
  levelSelectPanel.hidden = false;
  instructionsPanel.hidden = true;
  selectLevelOneButton.focus({ preventScroll: true });
}

function openInstructions() {
  startBackgroundMusic();
  mainMenuPanel.hidden = true;
  levelSelectPanel.hidden = true;
  instructionsPanel.hidden = false;
  instructionsStartButton.focus({ preventScroll: true });
}

function trapFocus(event, elements) {
  const focusable = elements.filter((element) => !element.hidden && !element.disabled);
  if (focusable.length === 0) return;
  event.preventDefault();
  const focusedIndex = focusable.indexOf(document.activeElement);
  const direction = event.shiftKey ? -1 : 1;
  const nextIndex = focusedIndex < 0
    ? event.shiftKey ? focusable.length - 1 : 0
    : (focusedIndex + direction + focusable.length) % focusable.length;
  focusable[nextIndex].focus({ preventScroll: true });
}

function setPaused(paused) {
  if (levelOutcome && paused) return;
  if (isPaused === paused) return;

  isPaused = paused;
  pausePanel.hidden = !paused;
  pauseButton.textContent = paused ? "RESUME" : "PAUSE";
  pauseButton.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  pauseButton.setAttribute("aria-pressed", String(paused));
  gameShell.classList.toggle("is-paused", paused);
  if (paused) {
    stopDash();
    resumeButton.focus({ preventScroll: true });
  } else {
    previousFrame = null;
    pauseButton.focus({ preventScroll: true });
    scheduleGameFrame();
  }
}

function togglePause() {
  setPaused(!isPaused);
}

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawPolygon(points, fill) {
  context.beginPath();
  context.moveTo(points[0][0] * width, points[0][1] * height);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index][0] * width, points[index][1] * height);
  }
  context.closePath();
  context.fillStyle = fill;
  context.fill();
}

function drawPolyline(points, stroke, lineWidth = 1) {
  context.beginPath();
  context.moveTo(points[0][0] * width, points[0][1] * height);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index][0] * width, points[index][1] * height);
  }
  context.strokeStyle = stroke;
  context.lineWidth = lineWidth;
  context.stroke();
}

function drawIcePlatform(x, y, halfWidth, halfHeight) {
  drawPolygon(
    [
      [x - halfWidth * 0.72, y + halfHeight * 0.05],
      [x - halfWidth * 0.62, y + halfHeight * 0.46],
      [x + halfWidth * 0.2, y + halfHeight * 0.72],
      [x + halfWidth * 0.92, y + halfHeight * 0.2],
      [x + halfWidth * 0.87, y - halfHeight * 0.05],
    ],
    "#6795a0",
  );
  drawPolygon(
    [
      [x - halfWidth, y],
      [x - halfWidth * 0.68, y - halfHeight * 0.62],
      [x + halfWidth * 0.26, y - halfHeight],
      [x + halfWidth, y - halfHeight * 0.15],
      [x + halfWidth * 0.48, y + halfHeight * 0.3],
      [x - halfWidth * 0.25, y + halfHeight * 0.25],
    ],
    "#d9ebeb",
  );
  drawPolygon(
    [
      [x - halfWidth * 0.68, y - halfHeight * 0.62],
      [x + halfWidth * 0.26, y - halfHeight],
      [x + halfWidth * 0.02, y - halfHeight * 0.12],
      [x - halfWidth * 0.25, y + halfHeight * 0.25],
    ],
    "#f1f7f3",
  );
}

function drawIcebergs() {
  const unit = Math.min(width, height);
  for (const iceberg of icebergs) {
    drawIcePlatform(
      iceberg.x,
      iceberg.y,
      (iceberg.size * unit * 1.35) / width,
      (iceberg.size * unit * 0.9) / height,
    );
    if (iceberg.calvingRemaining > 0) {
      const progress = 1 - iceberg.calvingRemaining / 0.6;
      context.save();
      context.strokeStyle = `rgba(239, 250, 247, ${1 - progress})`;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(
        iceberg.x * width,
        iceberg.y * height,
        iceberg.size * unit * (1.2 + progress),
        0,
        Math.PI * 2,
      );
      context.stroke();
      context.restore();
    }
  }
}

function drawPlayerBoat(time) {
  const unit = Math.min(width, height) * 0.026;
  const shake = collisionSlowdownRemaining > 0 ? Math.sin(time * 0.07) * 0.09 : 0;

  context.save();
  context.translate(playerBoat.x * width, playerBoat.y * height);
  context.rotate(shake);
  context.scale(unit, unit);

  context.fillStyle = "rgba(6, 24, 36, 0.4)";
  context.beginPath();
  context.ellipse(0, 0.2, 0.62, 0.88, 0, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.moveTo(0, -0.95);
  context.lineTo(0.55, -0.22);
  context.lineTo(0.4, 0.62);
  context.quadraticCurveTo(0, 1.02, -0.4, 0.62);
  context.lineTo(-0.55, -0.22);
  context.closePath();
  context.fillStyle = collisionFlashRemaining > 0 ? "#dd786d" : "#754d39";
  context.shadowColor = collisionFlashRemaining > 0 ? "#ff705d" : "rgba(8, 28, 38, 0.5)";
  context.shadowBlur = collisionFlashRemaining > 0 ? 0.28 : 0.12;
  context.fill();
  context.strokeStyle = "#d7e9e4";
  context.lineWidth = 0.045;
  context.stroke();

  context.beginPath();
  context.moveTo(0, -0.68);
  context.lineTo(0.32, -0.18);
  context.lineTo(0.24, 0.45);
  context.lineTo(-0.24, 0.45);
  context.lineTo(-0.32, -0.18);
  context.closePath();
  context.fillStyle = "#b1d4d3";
  context.fill();

  context.beginPath();
  context.roundRect(-0.17, -0.22, 0.34, 0.34, 0.06);
  context.fillStyle = "#466c78";
  context.fill();
  context.restore();
}

function drawCollisionEffects() {
  const unit = Math.min(width, height);
  context.save();
  context.globalCompositeOperation = "lighter";

  for (const particle of impactParticles) {
    const opacity = Math.max(0, particle.remaining / particle.lifetime);
    context.strokeStyle = `rgba(238, 250, 241, ${opacity})`;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(particle.x, particle.y);
    context.lineTo(particle.x - particle.velocityX * 0.035, particle.y - particle.velocityY * 0.035);
    context.stroke();
  }

  if (collisionFlashRemaining > 0) {
    const progress = 1 - collisionFlashRemaining / 0.55;
    const opacity = Math.max(0, 1 - progress);
    context.strokeStyle = `rgba(255, 119, 96, ${opacity})`;
    context.lineWidth = 3;
    context.shadowColor = "#ff725d";
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(
      playerBoat.x * width,
      playerBoat.y * height,
      unit * (0.02 + progress * 0.1),
      0,
      Math.PI * 2,
    );
    context.stroke();
    context.fillStyle = `rgba(255, 93, 76, ${opacity * 0.035})`;
    context.fillRect(0, 0, width, height);
  }

  context.restore();
}

function drawCommutator(time, angle, contacts, centerX = 0.52, centerY = 0.785, size = 0.12, lane = 1) {
  const unit = Math.min(width, height) * size;
  const pulse = 0.65 + (Math.sin(time * 0.008) + 1) * 0.16;
  const visualSegmentGap = currentLevel === 2 ? levelTwoSegmentGap : segmentGap;

  context.save();
  context.translate(width * centerX, height * centerY);
  context.scale(unit, unit);

  context.fillStyle = "rgba(6, 24, 36, 0.34)";
  context.beginPath();
  context.ellipse(0, 0.48, 0.9, 0.14, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#203d4a";
  context.lineWidth = 0.085;
  context.beginPath();
  context.roundRect(-0.78, -0.36, 1.56, 0.72, 0.13);
  context.fillStyle = "#243d48";
  context.fill();
  context.stroke();

  const casing = context.createLinearGradient(0, -0.33, 0, 0.32);
  casing.addColorStop(0, "#e1e8df");
  casing.addColorStop(0.48, "#92a9a8");
  casing.addColorStop(1, "#536e77");
  context.beginPath();
  context.roundRect(-0.69, -0.29, 1.38, 0.57, 0.1);
  context.fillStyle = casing;
  context.fill();
  context.strokeStyle = "rgba(231, 246, 239, 0.75)";
  context.lineWidth = 0.025;
  context.stroke();

  const flowing = contacts.left.aligned && contacts.right.aligned;
  context.strokeStyle = flowing ? "#7ee8d8" : "#d89c61";
  context.lineWidth = 0.035;
  context.beginPath();
  context.moveTo(-0.58, 0.12);
  context.lineTo(-0.45, 0.12);
  context.lineTo(-0.36, -0.01);
  context.moveTo(0.58, 0.12);
  context.lineTo(0.45, 0.12);
  context.lineTo(0.36, -0.01);
  context.stroke();

  for (const side of [-1, 1]) {
    const contact = side < 0 ? contacts.left : contacts.right;
    const misaligned = contact.active && !contact.aligned;
    const terminalColor = contact.aligned
      ? "116, 242, 190"
      : misaligned
        ? "255, 73, 86"
        : side < 0
          ? "116, 232, 224"
          : "255, 190, 111";
    const terminalGlow = contact.aligned ? pulse : misaligned ? 0.72 : 0.2;

    context.save();
    context.shadowColor = contact.aligned ? "#65f2bd" : misaligned ? "#ff4858" : "transparent";
    context.shadowBlur = contact.aligned ? 0.16 + pulse * 0.08 : misaligned ? 0.12 : 0;
    context.fillStyle = "#344b52";
    context.fillRect(side * 0.43 - 0.07, -0.15, 0.14, 0.25);
    context.fillStyle = contact.aligned ? "#bdf5e9" : misaligned ? "#ff7379" : "#d99b5f";
    context.fillRect(side * 0.31 - 0.05, -0.075, 0.1, 0.12);

    context.beginPath();
    context.arc(side * 0.59, 0.13, 0.075, 0, Math.PI * 2);
    context.fillStyle = "#152f3a";
    context.fill();
    context.beginPath();
    context.arc(side * 0.59, 0.13, 0.043, 0, Math.PI * 2);
    context.fillStyle = `rgba(${terminalColor}, ${terminalGlow})`;
    context.fill();
    context.strokeStyle = `rgba(${terminalColor}, ${contact.active ? 0.45 : 0.16})`;
    context.lineWidth = 0.035;
    context.beginPath();
    context.arc(side * 0.59, 0.13, 0.105 + pulse * 0.035, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  drawAlignmentSparks(lane);

  context.beginPath();
  context.arc(0, -0.015, 0.3, 0, Math.PI * 2);
  context.fillStyle = "#385762";
  context.fill();
  context.strokeStyle = "#d4e2d9";
  context.lineWidth = 0.045;
  context.stroke();

  context.save();
  context.translate(0, -0.015);
  context.rotate(angle);
  for (let blade = 0; blade < 4; blade += 1) {
    context.rotate(Math.PI / 2);
    context.beginPath();
    context.moveTo(-0.045, -0.045);
    context.lineTo(-0.095, -0.235);
    context.lineTo(0.045, -0.27);
    context.lineTo(0.095, -0.045);
    context.closePath();
    context.fillStyle = blade % 2 === 0 ? "#d4a06a" : "#e8d2a8";
    context.fill();
    context.strokeStyle = "rgba(35, 54, 59, 0.5)";
    context.lineWidth = 0.018;
    context.stroke();
  }
  context.restore();

  context.save();
  context.translate(0, -0.015);
  context.rotate(angle);
  for (let segment = 0; segment < segmentCount; segment += 1) {
    const start = segment * segmentAngle + visualSegmentGap / 2;
    const end = (segment + 1) * segmentAngle - visualSegmentGap / 2;
    context.beginPath();
    context.arc(0, 0, 0.278, start, end);
    context.arc(0, 0, 0.218, end, start, true);
    context.closePath();
    context.fillStyle = segment % 2 === 0 ? "#d59a60" : "#87b9b8";
    context.fill();
    context.strokeStyle = "#334c53";
    context.lineWidth = 0.012;
    context.stroke();
  }
  context.restore();

  const hub = context.createRadialGradient(-0.025, -0.04, 0.01, 0, -0.015, 0.09);
  hub.addColorStop(0, "#fff0c8");
  hub.addColorStop(0.55, "#e5a85f");
  hub.addColorStop(1, "#805c43");
  context.beginPath();
  context.arc(0, -0.015, 0.09, 0, Math.PI * 2);
  context.fillStyle = hub;
  context.fill();

  context.strokeStyle = `rgba(126, 245, 232, ${contacts.left.aligned && contacts.right.aligned ? pulse : 0.16})`;
  context.lineWidth = 0.025;
  context.beginPath();
  context.moveTo(-0.28, -0.18);
  context.lineTo(-0.2, -0.24);
  context.lineTo(-0.14, -0.2);
  context.moveTo(0.28, -0.18);
  context.lineTo(0.21, -0.25);
  context.lineTo(0.15, -0.2);
  context.stroke();

  if (flowing) drawCurrentEffects(time);

  context.restore();
}

function drawCurrentEffects(time) {
  context.save();
  context.beginPath();
  context.moveTo(-0.59, 0.13);
  context.lineTo(-0.45, 0.12);
  context.lineTo(-0.36, -0.01);
  context.lineTo(-0.31, -0.015);
  context.lineTo(-0.18, -0.015);
  context.arc(0, -0.015, 0.18, Math.PI, Math.PI * 2);
  context.lineTo(0.31, -0.015);
  context.lineTo(0.36, -0.01);
  context.lineTo(0.45, 0.12);
  context.lineTo(0.59, 0.13);

  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(109, 240, 222, 0.24)";
  context.lineWidth = 0.085;
  context.shadowColor = "#6df0de";
  context.shadowBlur = 0.12;
  context.stroke();

  context.setLineDash([0.055, 0.11]);
  context.lineDashOffset = -((time * 0.00045) % 0.165);
  context.strokeStyle = "#d7fff6";
  context.lineWidth = 0.027;
  context.shadowBlur = 0.07;
  context.stroke();

  context.fillStyle = "#e5fff9";
  context.shadowColor = "#7affeb";
  context.shadowBlur = 0.11;
  for (let indicator = 0; indicator < 4; indicator += 1) {
    const position = ((time * 0.00045 + indicator / 4) % 1) * (currentFlowPath.length - 1);
    const segment = Math.floor(position);
    const progress = position - segment;
    const from = currentFlowPath[segment];
    const to = currentFlowPath[Math.min(segment + 1, currentFlowPath.length - 1)];
    context.beginPath();
    context.arc(
      from[0] + (to[0] - from[0]) * progress,
      from[1] + (to[1] - from[1]) * progress,
      0.025,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.restore();
}

function addAlignmentSparks(lane, side) {
  for (let index = 0; index < 3; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 1.2;
    const lifetime = 0.22 + Math.random() * 0.18;
    alignmentSparks.push({
      x: side * 0.59,
      y: 0.13,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      lifetime,
      remaining: lifetime,
      lane,
    });
  }
}

function updateAlignmentSparks(time, elapsed, laneOneContacts, laneTwoContacts) {
  const laneOneLeftMisaligned = laneOneContacts.left.active && !laneOneContacts.left.aligned;
  const laneOneRightMisaligned = laneOneContacts.right.active && !laneOneContacts.right.aligned;
  const laneTwoLeftMisaligned = laneTwoContacts?.left.active && !laneTwoContacts.left.aligned;
  const laneTwoRightMisaligned = laneTwoContacts?.right.active && !laneTwoContacts.right.aligned;
  const hasMisalignment =
    laneOneLeftMisaligned || laneOneRightMisaligned || laneTwoLeftMisaligned || laneTwoRightMisaligned;

  if (hasMisalignment && time - lastSparkAt >= 65) {
    if (laneOneLeftMisaligned) addAlignmentSparks(1, -1);
    if (laneOneRightMisaligned) addAlignmentSparks(1, 1);
    if (laneTwoLeftMisaligned) addAlignmentSparks(2, -1);
    if (laneTwoRightMisaligned) addAlignmentSparks(2, 1);
    lastSparkAt = time;
  }

  for (let index = alignmentSparks.length - 1; index >= 0; index -= 1) {
    const spark = alignmentSparks[index];
    spark.remaining -= elapsed;
    spark.x += spark.velocityX * elapsed;
    spark.y += spark.velocityY * elapsed;
    spark.velocityY += 2.4 * elapsed;
    if (spark.remaining <= 0) alignmentSparks.splice(index, 1);
  }
}

function drawAlignmentSparks(lane = 1) {
  context.save();
  context.globalCompositeOperation = "lighter";
  context.shadowColor = "#ff4658";
  context.shadowBlur = 0.17;
  for (const spark of alignmentSparks) {
    if (spark.lane !== lane) continue;
    const opacity = Math.max(0, spark.remaining / spark.lifetime);
    context.strokeStyle = `rgba(255, 83, 91, ${opacity})`;
    context.lineWidth = 0.024;
    context.beginPath();
    context.moveTo(spark.x, spark.y);
    context.lineTo(spark.x - spark.velocityX * 0.045, spark.y - spark.velocityY * 0.045);
    context.stroke();
    context.beginPath();
    context.arc(spark.x, spark.y, 0.018, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 218, 180, ${opacity})`;
    context.fill();
  }
  context.restore();
}

function drawSplitChannels(water, time) {
  const lanes = splitChannelPolygons;
  drawPolygon(lanes[0], water);
  drawPolygon(lanes[1], water);
  drawPolygon(splitChannelDivider, "#b9d3d9");

  const reflectionAlpha = 0.1 + Math.sin(time * 0.001) * 0.025;
  for (let laneIndex = 0; laneIndex < lanes.length; laneIndex += 1) {
    const points = lanes[laneIndex];
    context.save();
    context.beginPath();
    context.moveTo(points[0][0] * width, points[0][1] * height);
    for (let index = 1; index < points.length; index += 1) {
      context.lineTo(points[index][0] * width, points[index][1] * height);
    }
    context.closePath();
    context.clip();
    for (let line = 0; line < 24; line += 1) {
      const y = height * (0.59 + line * 0.018);
      const progress = Math.min(1, (y / height - 0.55) / 0.45);
      const centerX = laneIndex === 0 ? 0.47 - progress * 0.08 : 0.53 + progress * 0.08;
      const lineWidth = width * (0.012 + ((line * 17) % 7) * 0.004);
      const offset = Math.sin(time * 0.0003 + line + laneIndex) * width * 0.008;
      context.fillStyle = `rgba(201, 237, 231, ${reflectionAlpha})`;
      context.fillRect(width * centerX - lineWidth / 2 + offset, y, lineWidth, 1.2);
    }
    context.restore();
  }
}

function drawFjord(time, angle, contacts, secondaryContacts) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#102f45");
  sky.addColorStop(0.46, "#397185");
  sky.addColorStop(0.72, "#88b9c0");
  sky.addColorStop(1, "#356478");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const aurora = context.createRadialGradient(
    width * 0.66,
    height * 0.25,
    0,
    width * 0.66,
    height * 0.25,
    width * 0.48,
  );
  aurora.addColorStop(0, `rgba(122, 212, 196, ${0.13 + Math.sin(time * 0.0002) * 0.025})`);
  aurora.addColorStop(1, "rgba(122, 212, 196, 0)");
  context.fillStyle = aurora;
  context.fillRect(0, 0, width, height * 0.68);

  drawPolygon(
    [[0, 0.56], [0.1, 0.39], [0.18, 0.49], [0.32, 0.25], [0.46, 0.52], [0.62, 0.29], [0.76, 0.51], [0.9, 0.34], [1, 0.48], [1, 0.73], [0, 0.73]],
    "#24485c",
  );
  drawPolygon(
    [[0, 0.6], [0.1, 0.46], [0.18, 0.54], [0.32, 0.33], [0.44, 0.57], [0.62, 0.36], [0.75, 0.57], [0.9, 0.42], [1, 0.54], [1, 0.73], [0, 0.73]],
    "#456f80",
  );

  drawPolygon(
    [[0.09, 0.48], [0.1, 0.46], [0.18, 0.54], [0.32, 0.33], [0.44, 0.57], [0.4, 0.55], [0.32, 0.4], [0.18, 0.59]],
    "#b9d3d9",
  );
  drawPolygon(
    [[0.1, 0.46], [0.18, 0.54], [0.32, 0.33], [0.26, 0.47], [0.18, 0.57], [0.13, 0.49]],
    "#edf5f1",
  );
  drawPolygon(
    [[0.6, 0.55], [0.62, 0.36], [0.75, 0.57], [0.9, 0.42], [0.98, 0.53], [0.87, 0.58], [0.75, 0.63], [0.68, 0.48]],
    "#b9d3d9",
  );
  drawPolygon(
    [[0.62, 0.36], [0.75, 0.57], [0.9, 0.42], [0.82, 0.52], [0.75, 0.61], [0.68, 0.46]],
    "#eff6f2",
  );

  drawPolygon(
    [[0, 0.57], [0.13, 0.53], [0.3, 0.59], [0.42, 0.68], [0.37, 0.78], [0.3, 0.88], [0.2, 1], [0, 1]],
    "#9fc4cc",
  );
  drawPolygon(
    [[1, 0.56], [0.88, 0.53], [0.7, 0.59], [0.58, 0.68], [0.63, 0.78], [0.7, 0.88], [0.8, 1], [1, 1]],
    "#a9cbd0",
  );
  drawPolygon(
    [[0, 0.68], [0.13, 0.61], [0.3, 0.64], [0.39, 0.7], [0.31, 0.76], [0.21, 0.81], [0.08, 0.87], [0, 0.87]],
    "#c7dfe0",
  );
  drawPolygon(
    [[1, 0.65], [0.87, 0.61], [0.7, 0.65], [0.61, 0.71], [0.69, 0.77], [0.79, 0.81], [0.92, 0.88], [1, 0.87]],
    "#d1e5e3",
  );

  const water = context.createLinearGradient(0, height * 0.55, 0, height);
  water.addColorStop(0, "#6a9eaa");
  water.addColorStop(0.32, "#326c80");
  water.addColorStop(1, "#16394f");
  if (currentLevel === 2) {
    drawSplitChannels(water, time);
  } else {
    context.fillStyle = water;
    context.beginPath();
    context.moveTo(width * 0.45, height * 0.55);
    context.lineTo(width * 0.55, height * 0.55);
    context.lineTo(width * 0.65, height);
    context.lineTo(width * 0.35, height);
    context.closePath();
    context.fill();

    context.save();
    context.beginPath();
    context.moveTo(width * 0.45, height * 0.55);
    context.lineTo(width * 0.55, height * 0.55);
    context.lineTo(width * 0.65, height);
    context.lineTo(width * 0.35, height);
    context.closePath();
    context.clip();

    const reflectionAlpha = 0.1 + Math.sin(time * 0.001) * 0.025;
    for (let line = 0; line < 24; line += 1) {
      const y = height * (0.59 + line * 0.018);
      const lineWidth = width * (0.035 + ((line * 17) % 11) * 0.009);
      const offset = Math.sin(time * 0.0003 + line) * width * 0.025;
      context.fillStyle = `rgba(201, 237, 231, ${reflectionAlpha})`;
      context.fillRect(width * 0.5 - lineWidth / 2 + offset, y, lineWidth, 1.2);
    }
    context.restore();
  }

  drawPolyline([[0.04, 0.72], [0.13, 0.7], [0.21, 0.73], [0.27, 0.78]], "rgba(239, 250, 247, 0.55)", 2);
  drawPolyline([[0.83, 0.7], [0.91, 0.68], [0.98, 0.72]], "rgba(239, 250, 247, 0.56)", 2);
  drawPolyline([[0.1, 0.83], [0.18, 0.81], [0.24, 0.84], [0.29, 0.9]], "rgba(233, 247, 244, 0.4)", 1.5);
  drawPolyline([[0.9, 0.82], [0.82, 0.8], [0.76, 0.84], [0.71, 0.91]], "rgba(233, 247, 244, 0.4)", 1.5);

  if (currentLevel === 2) {
    drawIcePlatform(0.5, 0.62, 0.025, 0.012);
    drawIcePlatform(0.5, 0.73, 0.045, 0.02);
    drawIcePlatform(0.5, 0.86, 0.075, 0.03);
  } else {
    drawIcePlatform(0.505, 0.62, 0.036, 0.012);
    drawIcePlatform(0.55, 0.72, 0.066, 0.02);
    drawIcePlatform(0.52, 0.84, 0.15, 0.045);
  }
  drawIcebergs();
  if (currentLevel === 2) {
    drawCommutator(time, angle, contacts, 0.39, 0.76, 0.075, 1);
    drawCommutator(time, secondaryRotorAngle, secondaryContacts, 0.61, 0.76, 0.075, 2);
  } else {
    drawCommutator(time, angle, contacts);
  }
}

function drawSnow(delta) {
  for (const flake of snowflakes) {
    flake.x += flake.drift * delta;
    flake.y += flake.speed * delta;
    if (flake.y > 1.02) {
      flake.y = -0.02;
      flake.x = Math.random();
    }
    if (flake.x > 1.02) flake.x = -0.02;
    if (flake.x < -0.02) flake.x = 1.02;

    context.beginPath();
    context.arc(flake.x * width, flake.y * height, flake.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(237, 249, 249, ${flake.opacity})`;
    context.fill();
  }
}

function scheduleGameFrame() {
  if (animationFrameId !== null) return;
  animationFrameId = window.requestAnimationFrame(frame);
}

function frame(timestamp) {
  animationFrameId = null;
  const firstFrame = previousFrame === null;
  const elapsed = firstFrame || isPaused || isMenuOpen ? 0 : Math.min((timestamp - previousFrame) / 1000, 0.05);
  const delta = firstFrame || isPaused || isMenuOpen ? 0 : elapsed * 60;
  previousFrame = timestamp;
  updateTutorialProgress(elapsed);
  collisionCooldown = Math.max(0, collisionCooldown - elapsed);
  collisionSlowdownRemaining = Math.max(0, collisionSlowdownRemaining - elapsed);
  collisionFlashRemaining = Math.max(0, collisionFlashRemaining - elapsed);
  updateIcebergs(elapsed);
  updateImpactParticles(elapsed);
  checkIcebergCollisions();
  const effectiveRotorSpeed = getEffectiveRotorSpeed();
  if (!levelOutcome && !isPaused && !isMenuOpen) {
    rotorAngle = (rotorAngle + elapsed * effectiveRotorSpeed) % (Math.PI * 2);
    if (currentLevel === 2) {
      secondaryRotorAngle = (secondaryRotorAngle + elapsed * getEffectiveRotorSpeed(2)) % (Math.PI * 2);
    }
  }
  const angleDegrees = Math.floor((rotorAngle * 180) / Math.PI);
  if (angleDegrees !== displayedRotorAngle) {
    rotorAngleOutput.textContent = `${String(angleDegrees).padStart(3, "0")}°`;
    displayedRotorAngle = angleDegrees;
  }
  const speedDegrees = Math.round((effectiveRotorSpeed * 180) / Math.PI);
  if (speedDegrees !== displayedRotorSpeed) {
    rotorSpeedOutput.textContent = `${speedDegrees}°/S`;
    displayedRotorSpeed = speedDegrees;
  }
  if (currentLevel === 2) {
    const secondAngleDegrees = Math.floor((secondaryRotorAngle * 180) / Math.PI);
    const secondSpeedDegrees = Math.round((getEffectiveRotorSpeed(2) * 180) / Math.PI);
    laneOneAngleOutput.textContent = `${String(angleDegrees).padStart(3, "0")}°`;
    laneOneSpeedOutput.textContent = `${speedDegrees}°/S`;
    laneTwoAngleOutput.textContent = `${String(secondAngleDegrees).padStart(3, "0")}°`;
    laneTwoSpeedOutput.textContent = `${secondSpeedDegrees}°/S`;
  }
  if (!levelOutcome && !isPaused && !isMenuOpen) updateBatteryHUD(elapsed);

  const contacts = getBrushContacts();
  const secondContacts = currentLevel === 2 ? getBrushContacts(2) : null;
  updateLevelProgress(elapsed, contacts, secondContacts);
  if (!isMenuOpen) updateAlignmentSparks(timestamp, elapsed, contacts, secondContacts);
  if (currentLevel === 2) {
    updateBrushStatus(laneOneBrushLeftStatus, contacts.left, "Lane 1 left");
    updateBrushStatus(laneOneBrushRightStatus, contacts.right, "Lane 1 right");
    updateCurrentStatus(contacts, laneOneCurrentStatus, laneOneCurrentOutput);
    updateBrushStatus(laneTwoBrushLeftStatus, secondContacts.left, "Lane 2 left");
    updateBrushStatus(laneTwoBrushRightStatus, secondContacts.right, "Lane 2 right");
    updateCurrentStatus(secondContacts, laneTwoCurrentStatus, laneTwoCurrentOutput);
  } else {
    updateBrushStatus(brushLeftStatus, contacts.left, "Left");
    updateBrushStatus(brushRightStatus, contacts.right, "Right");
    updateCurrentStatus(contacts);
  }

  drawFjord(timestamp * (isDashing ? 1.4 : 1), rotorAngle, contacts, secondContacts);
  drawPlayerBoat(timestamp);
  drawCollisionEffects();
  drawSnow(delta * (isDashing ? 1.7 : 1));
  if (isMenuOpen || (!isPaused && !levelOutcome)) scheduleGameFrame();
}

tutorialNext.addEventListener("click", () => {
  if (tutorialNext.disabled) return;
  if (tutorialStep === tutorialSteps.length - 1) {
    finishTutorial();
  } else {
    enterTutorialStep(tutorialStep + 1);
  }
});
tutorialSkip.addEventListener("click", finishTutorial);
outcomeRestart.addEventListener("click", restartLevel);
outcomeContinue.addEventListener("click", startLevelTwo);
outcomeMenuButton.addEventListener("click", openMainMenu);
menuButton.addEventListener("click", openMainMenu);
menuStartButton.addEventListener("click", startOrResumeFromMenu);
menuLevelsButton.addEventListener("click", openLevelSelect);
menuInstructionsButton.addEventListener("click", openInstructions);
audioToggleButton.addEventListener("click", toggleAudio);
selectLevelOneButton.addEventListener("click", () => startSelectedLevel(1));
selectLevelTwoButton.addEventListener("click", () => startSelectedLevel(2));
levelSelectBackButton.addEventListener("click", showMainMenuPanel);
instructionsStartButton.addEventListener("click", startOrResumeFromMenu);
instructionsBackButton.addEventListener("click", showMainMenuPanel);
pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", restartLevel);
resumeButton.addEventListener("click", () => setPaused(false));
pauseRestartButton.addEventListener("click", restartLevel);
pauseMenuButton.addEventListener("click", openMainMenu);
brushLeftStatus.addEventListener("click", () => flipBrushWithFeedback("left"));
brushRightStatus.addEventListener("click", () => flipBrushWithFeedback("right"));
laneOneBrushLeftStatus.addEventListener("click", () => flipBrushWithFeedback("left", 1));
laneOneBrushRightStatus.addEventListener("click", () => flipBrushWithFeedback("right", 1));
laneTwoBrushLeftStatus.addEventListener("click", () => flipBrushWithFeedback("left", 2));
laneTwoBrushRightStatus.addEventListener("click", () => flipBrushWithFeedback("right", 2));
window.addEventListener("keydown", (event) => {
  if (isMenuOpen) {
    if (event.code === "Escape") {
      event.preventDefault();
      if (mainMenuPanel.hidden) {
        showMainMenuPanel();
      } else if (gameHasStarted && !levelOutcome) {
        startOrResumeFromMenu();
      }
    } else if (event.code === "Tab") {
      const focusTargets = !mainMenuPanel.hidden
        ? [menuStartButton, menuLevelsButton, menuInstructionsButton, audioToggleButton]
        : !levelSelectPanel.hidden
          ? [selectLevelOneButton, selectLevelTwoButton, levelSelectBackButton]
          : [instructionsStartButton, instructionsBackButton];
      trapFocus(event, focusTargets);
    }
    return;
  }
  if (levelOutcome && event.code !== "KeyR") {
    if (event.code === "Escape") {
      event.preventDefault();
      openMainMenu();
    } else if (event.code === "Tab") {
      trapFocus(event, [outcomeRestart, outcomeContinue, outcomeMenuButton]);
    }
    return;
  }
  if (isPaused) {
    if (event.code === "Escape") {
      event.preventDefault();
      togglePause();
    } else if (event.code === "KeyR") {
      restartLevel();
    } else if (event.code === "Tab") {
      trapFocus(event, [resumeButton, pauseRestartButton, pauseMenuButton]);
    }
    return;
  }
  if (event.code === "Escape") {
    event.preventDefault();
    togglePause();
    return;
  }
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
    event.preventDefault();
    if (!event.repeat) startDash();
  } else if (event.code === "ArrowUp" || event.code === "ArrowRight" || event.code === "KeyD") {
    event.preventDefault();
    adjustRotorSpeed(1);
  } else if (event.code === "ArrowDown" || event.code === "ArrowLeft" || event.code === "KeyA") {
    event.preventDefault();
    adjustRotorSpeed(-1);
  } else if (event.repeat) {
    return;
  } else if (event.code === "KeyQ") {
    flipBrushWithFeedback("left");
  } else if (event.code === "KeyE") {
    flipBrushWithFeedback("right");
  } else if (event.code === "KeyU" && currentLevel === 2) {
    flipBrushWithFeedback("left", 2);
  } else if (event.code === "KeyO" && currentLevel === 2) {
    flipBrushWithFeedback("right", 2);
  } else if (event.code === "Space") {
    event.preventDefault();
    flipBothBrushesWithFeedback();
  } else if (event.code === "KeyR") {
    restartLevel();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") stopDash();
});
window.addEventListener("blur", stopDash);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopDash();
});
window.addEventListener("pointermove", (event) => {
  if (isPaused || isMenuOpen || levelOutcome) return;
  const pointerX = event.clientX / width;
  playerBoat.targetX = currentLevel === 2
    ? pointerX < 0.5
      ? 0.41 + Math.max(0, Math.min(1, pointerX * 2)) * 0.07
      : 0.52 + Math.max(0, Math.min(1, (pointerX - 0.5) * 2)) * 0.07
    : Math.max(0.42, Math.min(0.58, pointerX));
});
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
renderTutorialStep();
updateLevelSelection();
updateAudioToggle();
showMainMenuPanel();
scheduleGameFrame();
