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
const gameShell = document.querySelector(".game-shell");
const tutorialPanel = document.querySelector("#tutorial-panel");
const tutorialHeading = document.querySelector("#tutorial-title");
const tutorialInstruction = document.querySelector("#tutorial-instruction");
const tutorialProgress = document.querySelector("#tutorial-progress");
const tutorialNext = document.querySelector("#tutorial-next");
const tutorialSkip = document.querySelector("#tutorial-skip");
const levelObjective = document.querySelector("#level-objective");
const levelProgressMeter = document.querySelector("#level-progress-meter");
const levelProgressFill = document.querySelector("#level-progress-fill");
const levelProgressValue = document.querySelector("#level-progress-value");
const levelCondition = document.querySelector("#level-condition");
const outcomePanel = document.querySelector("#outcome-panel");
const outcomeLabel = document.querySelector("#outcome-label");
const outcomeHeading = document.querySelector("#outcome-heading");
const outcomeDescription = document.querySelector("#outcome-description");
const outcomeRestart = document.querySelector("#outcome-restart");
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
let rotorSpeed = initialRotorSpeed;
let isDashing = false;
let rotorAngle = initialRotorAngle;
let displayedRotorAngle = -1;
let displayedRotorSpeed = -1;
let lastSparkAt = -Infinity;
let audioContext = null;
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
let levelStarted = false;
let levelOutcome = null;
let levelProgress = 0;
let interruptionDuration = 0;
let displayedLevelProgress = -1;

function detectBrushContact(angle, brushAngle, polarity) {
  const relativeAngle = ((brushAngle - angle) % fullRotation + fullRotation) % fullRotation;
  const segment = Math.floor(relativeAngle / segmentAngle);
  const positionInSegment = relativeAngle % segmentAngle;
  const active = positionInSegment >= segmentGap / 2 && positionInSegment <= segmentAngle - segmentGap / 2;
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

function updateCurrentStatus(contacts) {
  const flowing = contacts.left.aligned && contacts.right.aligned;
  const touching = contacts.left.active && contacts.right.active;
  const state = flowing ? "flowing" : touching ? "misaligned" : "no-contact";
  if (currentStatus.dataset.state === state) return;

  currentStatus.dataset.state = state;
  currentStatus.classList.toggle("is-flowing", flowing);
  currentStatus.classList.toggle("is-misaligned", touching && !flowing);
  currentFlowOutput.textContent = flowing ? "CURRENT FLOW" : touching ? "MISALIGNED" : "NO CONTACT";
  currentStatus.setAttribute(
    "aria-label",
    flowing ? "Current flow active" : touching ? "Current interrupted: brush alignment incorrect" : "Current interrupted: brush contact open",
  );
}

function updateLevelProgress(elapsed, contacts) {
  if (!levelStarted || levelOutcome) return;

  const flowing = contacts.left.aligned && contacts.right.aligned;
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

  const status = flowing
    ? "CURRENT FLOWING · KEEP ALIGNMENT"
    : `CURRENT INTERRUPTED · REALIGN IN ${Math.max(0, Math.ceil(interruptionGraceSeconds - interruptionDuration))}S`;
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
  stopDash();
  outcomePanel.dataset.outcome = outcome;
  outcomeLabel.textContent = outcome === "victory" ? "LEVEL COMPLETE" : "LEVEL FAILED";
  outcomeHeading.textContent = outcome === "victory"
    ? "CURRENT SECURED"
    : reason === "collision"
      ? "ICEBERG COLLISION"
      : "CURRENT LOST";
  outcomeDescription.textContent = outcome === "victory"
    ? "Target current output reached. Level 1 complete."
    : reason === "collision"
      ? "The boat struck a dangerous iceberg. Level 1 failed."
      : `Current remained interrupted longer than the ${interruptionGraceSeconds}-second allowance.`;
  outcomePanel.hidden = false;
  outcomeRestart.focus({ preventScroll: true });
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

function flipBrush(side) {
  brushPolarities[side] *= -1;
}

function flipBothBrushes() {
  flipBrush("left");
  flipBrush("right");
}

function getBrushContacts() {
  return {
    left: detectBrushContact(rotorAngle, Math.PI, brushPolarities.left),
    right: detectBrushContact(rotorAngle, 0, brushPolarities.right),
  };
}

function playAlignmentSound(aligned) {
  if (!audioContext) audioContext = new window.AudioContext();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => console.error("Unable to resume alignment audio.", error));
  }

  const start = audioContext.currentTime;
  const duration = aligned ? 0.2 : 0.16;
  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  oscillator.type = aligned ? "sine" : "triangle";
  oscillator.frequency.setValueAtTime(aligned ? 560 : 230, start);
  oscillator.frequency.exponentialRampToValueAtTime(aligned ? 880 : 120, start + duration);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.055, start + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume);
  volume.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playAlignmentFeedback(flippedBoth = false) {
  const contacts = getBrushContacts();
  const aligned = contacts.left.aligned && contacts.right.aligned;
  playAlignmentSound(aligned);
  recordTutorialAlignment(aligned, flippedBoth);
}

function flipBrushWithFeedback(side) {
  if (levelOutcome) return;
  flipBrush(side);
  playAlignmentFeedback();
}

function flipBothBrushesWithFeedback() {
  if (levelOutcome) return;
  flipBothBrushes();
  playAlignmentFeedback(true);
}

function adjustRotorSpeed(direction) {
  if (levelOutcome) return;
  const previousSpeed = rotorSpeed;
  rotorSpeed = Math.round(
    Math.max(minimumRotorSpeed, Math.min(maximumRotorSpeed, rotorSpeed + direction * rotorSpeedStep)) * 10,
  ) / 10;
  if (tutorialActive && tutorialSavedRotorSpeed !== null && rotorSpeed !== previousSpeed) {
    tutorialSpeedAdjusted = true;
  }
}

function getEffectiveRotorSpeed() {
  const speed = isDashing ? Math.min(maximumDashSpeed, rotorSpeed * dashSpeedMultiplier) : rotorSpeed;
  return speed * (collisionSlowdownRemaining > 0 ? 0.55 : 1);
}

function startDash() {
  if (tutorialActive || levelOutcome || isDashing || batteryCells.some((cell) => cell.charge <= 0)) return;
  isDashing = true;
}

function stopDash() {
  isDashing = false;
}

function updateBatteryHUD(elapsed) {
  const draining = isDashing || rotorSpeed > highSpeedThreshold;

  for (const cell of batteryCells) {
    const rate = draining ? -cell.drainRate : cell.recoveryRate;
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
  const direction = Math.random() < 0.5 ? 1 : -1;
  const iceberg = {
    x: direction > 0 ? 0.42 : 0.58,
    y: 0.53,
    drift: direction * (0.018 + difficulty * 0.008 + Math.random() * 0.006),
    speed: 0.04 + difficulty * 0.025 + Math.random() * 0.018,
    size: 0.026 + difficulty * 0.012 + Math.random() * 0.018,
    calvingRemaining: 0.6,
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
  if (levelOutcome) return;
  levelElapsed += elapsed;
  playerBoat.x += (playerBoat.targetX - playerBoat.x) * Math.min(1, elapsed * 8);

  for (let index = icebergs.length - 1; index >= 0; index -= 1) {
    const iceberg = icebergs[index];
    iceberg.x += iceberg.drift * elapsed;
    iceberg.y += iceberg.speed * elapsed;
    iceberg.calvingRemaining = Math.max(0, iceberg.calvingRemaining - elapsed);
    if (iceberg.x < 0.42 || iceberg.x > 0.58) {
      iceberg.x = Math.max(0.42, Math.min(0.58, iceberg.x));
      iceberg.drift *= -1;
    }
    if (iceberg.y > 1.05) icebergs.splice(index, 1);
  }

  if (tutorialActive) return;

  const difficulty = Math.min(levelElapsed / 90, 1);
  const spawnInterval = 3 - difficulty * 1.5;
  const maximumIcebergs = 6 + Math.floor(difficulty * 3);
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
  if (collisionCooldown > 0 || levelOutcome) return;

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
  rotorSpeed = initialRotorSpeed;
  isDashing = false;
  playerBoat.x = 0.5;
  playerBoat.targetX = 0.5;
  icebergs = [];
  icebergSpawnTimer = 0;
  levelElapsed = 0;
  collisionCooldown = 0;
  collisionSlowdownRemaining = 0;
  collisionFlashRemaining = 0;
  impactParticles.length = 0;
  brushPolarities = { left: -1, right: -1 };
  for (const cell of batteryCells) {
    cell.charge = 100;
    cell.displayedCharge = -1;
  }
  alignmentSparks.length = 0;
  lastSparkAt = -Infinity;
  previousFrame = null;
  displayedRotorAngle = -1;
  displayedRotorSpeed = -1;
  tutorialActive = true;
  tutorialStep = 0;
  tutorialStepElapsed = 0;
  tutorialCanAdvance = false;
  tutorialSavedRotorSpeed = null;
  tutorialSpeedAdjusted = false;
  levelStarted = false;
  levelOutcome = null;
  levelProgress = 0;
  interruptionDuration = 0;
  displayedLevelProgress = -1;
  levelObjective.hidden = true;
  outcomePanel.hidden = true;
  outcomePanel.classList.remove("is-victory");
  gameShell.classList.add("is-tutorial");
  tutorialPanel.hidden = false;
  renderTutorialStep();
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

function drawCommutator(time, angle, contacts) {
  const unit = Math.min(width, height) * 0.12;
  const pulse = 0.65 + (Math.sin(time * 0.008) + 1) * 0.16;

  context.save();
  context.translate(width * 0.52, height * 0.785);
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

  drawAlignmentSparks();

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
    const start = segment * segmentAngle + segmentGap / 2;
    const end = (segment + 1) * segmentAngle - segmentGap / 2;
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

  const path = [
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
  context.fillStyle = "#e5fff9";
  context.shadowColor = "#7affeb";
  context.shadowBlur = 0.11;
  for (let indicator = 0; indicator < 4; indicator += 1) {
    const position = ((time * 0.00045 + indicator / 4) % 1) * (path.length - 1);
    const segment = Math.floor(position);
    const progress = position - segment;
    const from = path[segment];
    const to = path[Math.min(segment + 1, path.length - 1)];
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

function updateAlignmentSparks(time, elapsed, contacts) {
  const misalignedSides = [];
  if (contacts.left.active && !contacts.left.aligned) misalignedSides.push(-1);
  if (contacts.right.active && !contacts.right.aligned) misalignedSides.push(1);

  if (misalignedSides.length > 0 && time - lastSparkAt >= 65) {
    for (const side of misalignedSides) {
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
        });
      }
    }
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

function drawAlignmentSparks() {
  context.save();
  context.globalCompositeOperation = "lighter";
  context.shadowColor = "#ff4658";
  context.shadowBlur = 0.17;
  for (const spark of alignmentSparks) {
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

function drawFjord(time, angle, contacts) {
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

  drawPolyline([[0.04, 0.72], [0.13, 0.7], [0.21, 0.73], [0.27, 0.78]], "rgba(239, 250, 247, 0.55)", 2);
  drawPolyline([[0.83, 0.7], [0.91, 0.68], [0.98, 0.72]], "rgba(239, 250, 247, 0.56)", 2);
  drawPolyline([[0.1, 0.83], [0.18, 0.81], [0.24, 0.84], [0.29, 0.9]], "rgba(233, 247, 244, 0.4)", 1.5);
  drawPolyline([[0.9, 0.82], [0.82, 0.8], [0.76, 0.84], [0.71, 0.91]], "rgba(233, 247, 244, 0.4)", 1.5);

  drawIcePlatform(0.505, 0.62, 0.036, 0.012);
  drawIcePlatform(0.55, 0.72, 0.066, 0.02);
  drawIcePlatform(0.52, 0.84, 0.15, 0.045);
  drawIcebergs();
  drawCommutator(time, angle, contacts);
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

function frame(timestamp) {
  const firstFrame = previousFrame === null;
  const elapsed = firstFrame ? 0 : Math.min((timestamp - previousFrame) / 1000, 0.05);
  const delta = firstFrame ? 1 : elapsed * 60;
  previousFrame = timestamp;
  updateTutorialProgress(elapsed);
  collisionCooldown = Math.max(0, collisionCooldown - elapsed);
  collisionSlowdownRemaining = Math.max(0, collisionSlowdownRemaining - elapsed);
  collisionFlashRemaining = Math.max(0, collisionFlashRemaining - elapsed);
  updateIcebergs(elapsed);
  updateImpactParticles(elapsed);
  checkIcebergCollisions();
  const effectiveRotorSpeed = getEffectiveRotorSpeed();
  if (!levelOutcome) {
    rotorAngle = (rotorAngle + elapsed * effectiveRotorSpeed) % (Math.PI * 2);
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
  if (!levelOutcome) updateBatteryHUD(elapsed);

  const contacts = getBrushContacts();
  updateLevelProgress(elapsed, contacts);
  updateAlignmentSparks(timestamp, elapsed, contacts);
  updateBrushStatus(brushLeftStatus, contacts.left, "Left");
  updateBrushStatus(brushRightStatus, contacts.right, "Right");
  updateCurrentStatus(contacts);

  drawFjord(timestamp * (isDashing ? 1.4 : 1), rotorAngle, contacts);
  drawPlayerBoat(timestamp);
  drawCollisionEffects();
  drawSnow(delta * (isDashing ? 1.7 : 1));
  window.requestAnimationFrame(frame);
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
brushLeftStatus.addEventListener("click", () => flipBrushWithFeedback("left"));
brushRightStatus.addEventListener("click", () => flipBrushWithFeedback("right"));
window.addEventListener("keydown", (event) => {
  if (levelOutcome && event.code !== "KeyR") {
    if (event.code === "Tab") {
      event.preventDefault();
      outcomeRestart.focus();
    }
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
  if (levelOutcome) return;
  playerBoat.targetX = Math.max(0.42, Math.min(0.58, event.clientX / width));
});
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
renderTutorialStep();
window.requestAnimationFrame(frame);
