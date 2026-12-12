const snow = document.querySelector(".snow");
const ctx = snow.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let flakes = [];
let frame;
let previousTime;

function resize() {
  // Render on a two-pixel grid to match the landscape.
  snow.width = Math.ceil(snow.clientWidth / 2);
  snow.height = Math.ceil(snow.clientHeight / 2);
  flakes = Array.from({ length: Math.ceil(snow.width * snow.height / 1100) }, () => ({
    x: Math.random() * snow.width,
    y: Math.random() * snow.height,
    depth: Math.random(),
    phase: Math.random() * Math.PI * 2,
  }));
  restart();
}

function draw(time) {
  const dt = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  const wind = 6 + 9 * Math.sin(time / 4200);
  ctx.clearRect(0, 0, snow.width, snow.height);
  ctx.fillStyle = "#e4eaff";

  for (const flake of flakes) {
    const { depth, phase } = flake;
    const sway = Math.sin(time / 1300 + phase);
    flake.x += (wind + 8 * sway) * (0.3 + depth) * dt;
    flake.y += (6 + 22 * depth) * dt;
    if (flake.x < -2) flake.x = snow.width + 2;
    if (flake.x > snow.width + 2) flake.x = -2;
    if (flake.y > snow.height + 2) flake.y = -2;

    const x = Math.round(flake.x);
    const y = Math.round(flake.y);
    ctx.globalAlpha = 0.22 + 0.63 * depth + 0.12 * sway;
    if (depth > 0.94) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    } else {
      const size = depth > 0.8 ? 2 : 1;
      ctx.fillRect(x, y, size, size);
    }
  }
  if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
}

function restart() {
  cancelAnimationFrame(frame);
  previousTime = performance.now();
  draw(previousTime);
}

window.addEventListener("resize", resize);
reducedMotion.addEventListener("change", restart);
resize();
