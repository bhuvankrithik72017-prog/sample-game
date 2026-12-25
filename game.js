const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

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
let previousFrame = 0;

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

function drawFjord(time) {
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
    [[0, 0.56], [0.12, 0.37], [0.2, 0.5], [0.34, 0.28], [0.46, 0.51], [0.61, 0.31], [0.77, 0.52], [0.9, 0.36], [1, 0.49], [1, 0.78], [0, 0.78]],
    "#284e62",
  );
  drawPolygon(
    [[0, 0.61], [0.11, 0.44], [0.2, 0.56], [0.34, 0.35], [0.44, 0.55], [0.61, 0.37], [0.73, 0.58], [0.9, 0.42], [1, 0.55], [1, 0.77], [0, 0.77]],
    "#406d7e",
  );

  drawPolygon(
    [[0.29, 0.56], [0.34, 0.35], [0.37, 0.42], [0.39, 0.34], [0.45, 0.57], [0.42, 0.64], [0.34, 0.63]],
    "#d5e8e8",
  );
  drawPolygon(
    [[0.34, 0.35], [0.37, 0.42], [0.39, 0.34], [0.405, 0.56], [0.38, 0.54], [0.36, 0.58]],
    "#f0f6f2",
  );
  drawPolygon(
    [[0.61, 0.55], [0.68, 0.31], [0.73, 0.42], [0.77, 0.35], [0.84, 0.57], [0.8, 0.65], [0.68, 0.62]],
    "#c7dfe2",
  );
  drawPolygon(
    [[0.68, 0.31], [0.73, 0.42], [0.77, 0.35], [0.79, 0.56], [0.74, 0.53], [0.71, 0.58]],
    "#ecf4f1",
  );

  const water = context.createLinearGradient(0, height * 0.62, 0, height);
  water.addColorStop(0, "#588b9a");
  water.addColorStop(0.28, "#28586e");
  water.addColorStop(1, "#102e44");
  context.fillStyle = water;
  context.fillRect(0, height * 0.62, width, height * 0.38);

  const reflectionAlpha = 0.07 + Math.sin(time * 0.001) * 0.025;
  context.fillStyle = `rgba(201, 237, 231, ${reflectionAlpha})`;
  for (let line = 0; line < 18; line += 1) {
    const y = height * (0.68 + line * 0.017);
    const lineWidth = width * (0.08 + ((line * 17) % 11) * 0.012);
    const offset = Math.sin(time * 0.0003 + line) * width * 0.025;
    context.fillRect(width * 0.52 + offset, y, lineWidth, 1);
  }

  drawPolygon(
    [[0.08, 0.82], [0.17, 0.8], [0.22, 0.83], [0.19, 0.86], [0.1, 0.85]],
    "rgba(203, 229, 228, 0.72)",
  );
  drawPolygon(
    [[0.76, 0.78], [0.84, 0.77], [0.9, 0.8], [0.87, 0.83], [0.79, 0.82]],
    "rgba(213, 235, 232, 0.58)",
  );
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
  const delta = previousFrame ? Math.min((timestamp - previousFrame) / 16.67, 2) : 1;
  previousFrame = timestamp;
  drawFjord(timestamp);
  drawSnow(delta);
  window.requestAnimationFrame(frame);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(frame);
