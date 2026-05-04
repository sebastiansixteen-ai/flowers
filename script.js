const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 🌸 Bigger flowers + timing
let flowers = [
  { x: canvas.width / 2 - 180, growth: 0, delay: 0 },
  { x: canvas.width / 2, growth: 0, delay: 30 },
  { x: canvas.width / 2 + 180, growth: 0, delay: 60 }
];

let frame = 0;

// ✨ particles
let particles = [];
for (let i = 0; i < 80; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3,
    speed: Math.random() * 0.6
  });
}

// 🌱 easing function (VERY IMPORTANT for smooth motion)
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

// 🌿 pre-generated grass blades
let grassBlades = [];
function generateGrass() {
  grassBlades = [];
  for (let i = 0; i < 60; i++) {
    let x = (i / 60) * canvas.width;
    let height = 50 + Math.random() * 40;
    let bend = (Math.random() - 0.5) * 15; // subtle permanent bend
    
    grassBlades.push({
      x: x,
      height: height,
      baseBend: bend,
      hueShift: Math.random() * 20 - 10
    });
  }
}
generateGrass();

// 🌸 draw flower
function drawFlower(flower) {
  let { x, growth } = flower;
  let baseY = canvas.height - 40;

  let g = 1 - Math.pow(1 - growth, 3); // smooth easing

  ctx.save();
  ctx.translate(x, baseY);

  // 🌱 curved stem (natural)
  let stemHeight = 240 * g;

  ctx.strokeStyle = "#6ef3d6";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(
    Math.sin(g * 3) * 20,   // slight sway
    -stemHeight / 2,
    0,
    -stemHeight
  );
  ctx.stroke();

  // 🌿 layered leaves
  ctx.fillStyle = "#2fd4b5";
  for (let i = 0; i < 4; i++) {
    let appear = g - i * 0.15;
    if (appear > 0) {
      let y = -60 - i * 45 * g;
      let size = 35 * appear;

      ctx.beginPath();
      ctx.ellipse(-20, y, size, size / 2, -0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(20, y - 15, size, size / 2, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 🌸 realistic petals (layered arcs)
  if (g > 0.6) {
    let bloom = (g - 0.6) / 0.4;
    let topY = -stemHeight;

    ctx.shadowBlur = 50;
    ctx.shadowColor = "pink";

    // outer petals
    ctx.fillStyle = "#ffd6f6";
    for (let i = 0; i < 5; i++) {
      let angle = (i / 5) * Math.PI * 2;
      let px = Math.cos(angle) * 35 * bloom;
      let py = topY + Math.sin(angle) * 20 * bloom;

      ctx.beginPath();
      ctx.ellipse(px, py, 30 * bloom, 18 * bloom, angle, 0, Math.PI * 2);
      ctx.fill();
    }

    // center glow
    ctx.fillStyle = "#fff0fa";
    ctx.beginPath();
    ctx.arc(0, topY, 25 * bloom, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
// 🌿 grass
function drawGrass() {
  grassBlades.forEach((blade, i) => {
    let sway = Math.sin(frame * 0.02 + i) * 4; // very soft motion

    let baseX = blade.x;
    let baseY = canvas.height;

    let tipX = baseX + blade.baseBend + sway;
    let tipY = baseY - blade.height;

    // 🌿 gradient (dark → bright like your image)
    let grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
    grad.addColorStop(0, "#0f3d2e");   // dark base
    grad.addColorStop(1, "#6cff9a");   // bright tip

    ctx.fillStyle = grad;
    ctx.beginPath();

    // left curve
    ctx.moveTo(baseX - 3, baseY);
    ctx.quadraticCurveTo(
      baseX - 10 + sway,
      baseY - blade.height / 2,
      tipX,
      tipY
    );

    // right curve
    ctx.quadraticCurveTo(
      baseX + 10 + sway,
      baseY - blade.height / 2,
      baseX + 3,
      baseY
    );

    ctx.closePath();
    ctx.fill();

    // ✨ glow
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#6cff9a";
  });
}



// 🎬 animation
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ✨ particles
  particles.forEach(p => {
    p.y -= p.speed;
    if (p.y < 0) p.y = canvas.height;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,200,0.8)";
    ctx.fill();
  });

  // 🌸 grow flowers
  flowers.forEach(f => {
    if (frame > f.delay && f.growth < 1) {
      f.growth += 0.015; // smoother speed
    }
    drawFlower(f);
  });

  drawGrass();

  frame++;
  requestAnimationFrame(animate);
}

animate();