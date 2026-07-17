const colors = {
  black: "#02040a",
  blue: "#4ca3dd",
  ice: "#b9efff",
  yellow: "#f0c94f",
  white: "#f5f6f0",
  red: "#e65e5e",
};

function makePenguinFlight() {
  const canvas = document.getElementById("catchGame");
  const ctx = canvas.getContext("2d");
  const playButton = document.getElementById("catchStart");
  const scoreText = document.getElementById("catchScore");
  const scale = canvas.width / 520;
  const penguinScale = 0.72;

  const penguin = {
    x: 150 * scale,
    y: canvas.height / 2,
    radius: 13 * scale,
    velocity: 0,
    angle: 0,
  };

  let pipes = [];
  let snow = [];
  let score = 0;
  let best = 0;
  let running = false;
  let gameOver = false;
  let lastTime = 0;
  let pipeTimer = 0;
  let gameClock = 0;

  function reset() {
    penguin.y = canvas.height / 2;
    penguin.velocity = 0;
    penguin.angle = 0;
    pipes = [];
    snow = Array.from({ length: 46 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: (1.2 + Math.random() * 2.5) * scale,
      speed: (14 + Math.random() * 32) * scale,
    }));
    score = 0;
    pipeTimer = 0;
    gameClock = 0;
    running = true;
    gameOver = false;
    scoreText.textContent = "Score 0";
    lastTime = performance.now();
    requestAnimationFrame(update);
  }

  function flap() {
    if (!running) {
      reset();
      return;
    }
    if (gameOver) return;
    penguin.velocity = -315 * scale;
  }

  function addPipe() {
    const gap = Math.max(108 * scale, (162 - Math.min(score, 10) * 3) * scale + Math.random() * 18 * scale);
    const margin = 46 * scale;
    const minCenter = margin + gap / 2;
    const maxCenter = canvas.height - margin - gap / 2;
    const topBandEnd = minCenter + (maxCenter - minCenter) * 0.34;
    const bottomBandStart = minCenter + (maxCenter - minCenter) * 0.66;
    const band = Math.random();
    let center;
    if (band < 0.46) {
      center = minCenter + Math.random() * (topBandEnd - minCenter);
    } else if (band < 0.92) {
      center = bottomBandStart + Math.random() * (maxCenter - bottomBandStart);
    } else {
      center = minCenter + Math.random() * (maxCenter - minCenter);
    }
    pipes.push({
      x: canvas.width + (44 + Math.random() * 92) * scale,
      width: (62 + Math.random() * 30) * scale,
      gapTop: center - gap / 2,
      gapBottom: center + gap / 2,
      wobble: (8 + Math.random() * 22) * scale,
      phase: Math.random() * Math.PI * 2,
      driftSpeed: 1.2 + Math.random() * 1.6,
      speedBonus: Math.random() * 8 * scale,
      passed: false,
    });
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#74d9ff");
    sky.addColorStop(0.58, "#9ee9ff");
    sky.addColorStop(1, "#dff9ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    snow.forEach((flake) => {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "rgba(255,255,255,0.58)";
    for (let x = 0; x < canvas.width; x += 90 * scale) {
      ctx.beginPath();
      ctx.moveTo(x, canvas.height);
      ctx.lineTo(x + 85 * scale, canvas.height);
      ctx.lineTo(x + 42 * scale, canvas.height - 72 * scale);
      ctx.closePath();
      ctx.fill();
    }
  }

  function pipeGap(pipe) {
    const drift = Math.sin(gameClock * pipe.driftSpeed + pipe.phase) * pipe.wobble;
    return {
      top: Math.max(42 * scale, pipe.gapTop + drift),
      bottom: Math.min(canvas.height - 42 * scale, pipe.gapBottom + drift),
    };
  }

  function drawPipe(pipe) {
    const gap = pipeGap(pipe);
    const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
    gradient.addColorStop(0, "#4ca3dd");
    gradient.addColorStop(0.45, "#f5f6f0");
    gradient.addColorStop(1, "#7dd8ff");
    ctx.fillStyle = gradient;
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 3 * scale;

    ctx.fillRect(pipe.x, 0, pipe.width, gap.top);
    ctx.strokeRect(pipe.x, 0, pipe.width, gap.top);
    ctx.fillRect(pipe.x, gap.bottom, pipe.width, canvas.height - gap.bottom);
    ctx.strokeRect(pipe.x, gap.bottom, pipe.width, canvas.height - gap.bottom);

    ctx.fillStyle = colors.white;
    ctx.fillRect(pipe.x - 9 * scale, gap.top - 14 * scale, pipe.width + 18 * scale, 14 * scale);
    ctx.fillRect(pipe.x - 9 * scale, gap.bottom, pipe.width + 18 * scale, 14 * scale);
  }

  function drawPenguin() {
    ctx.save();
    ctx.translate(penguin.x, penguin.y);
    ctx.rotate(penguin.angle);
    ctx.scale(penguinScale, penguinScale);

    ctx.fillStyle = "#111923";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20 * scale, 27 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.ellipse(2 * scale, 5 * scale, 12 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.yellow;
    ctx.beginPath();
    ctx.moveTo(15 * scale, -5 * scale);
    ctx.lineTo(34 * scale, 1 * scale);
    ctx.lineTo(15 * scale, 7 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.blue;
    ctx.beginPath();
    ctx.ellipse(-18 * scale, 4 * scale, 9 * scale, 17 * scale, -0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.arc(7 * scale, -11 * scale, 5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.black;
    ctx.beginPath();
    ctx.arc(9 * scale, -10 * scale, 2 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.yellow;
    ctx.fillRect(-9 * scale, 24 * scale, 12 * scale, 5 * scale);
    ctx.fillRect(5 * scale, 24 * scale, 12 * scale, 5 * scale);

    ctx.restore();
  }

  function drawText() {
    ctx.textAlign = "left";
    ctx.fillStyle = colors.yellow;
    ctx.font = `900 ${18 * scale}px "Comic Sans MS", Arial`;
    ctx.fillText(`Score ${score}`, 18 * scale, 34 * scale);
    ctx.fillText(`Best ${best}`, 18 * scale, 58 * scale);
  }

  function drawStart() {
    drawBackground();
    drawPenguin();
    ctx.textAlign = "center";
    ctx.fillStyle = colors.white;
    ctx.font = `900 ${30 * scale}px "Comic Sans MS", Arial`;
    ctx.fillText("Penguin Flight", canvas.width / 2, canvas.height / 2 - 38 * scale);
    ctx.fillStyle = colors.yellow;
    ctx.font = `900 ${17 * scale}px "Comic Sans MS", Arial`;
    ctx.fillText("Press Play, click, tap, or Space to flap", canvas.width / 2, canvas.height / 2);
  }

  function endGame() {
    running = false;
    gameOver = true;
    best = Math.max(best, score);
    scoreText.textContent = `Score ${score} | Best ${best}`;
    draw();
    ctx.fillStyle = "rgba(2, 4, 10, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.fillStyle = colors.white;
    ctx.font = `900 ${34 * scale}px "Comic Sans MS", Arial`;
    ctx.fillText("Penguin Down", canvas.width / 2, canvas.height / 2 - 14 * scale);
    ctx.fillStyle = colors.yellow;
    ctx.font = `900 ${18 * scale}px "Comic Sans MS", Arial`;
    ctx.fillText(`Score ${score} | Best ${best}`, canvas.width / 2, canvas.height / 2 + 26 * scale);
  }

  function draw() {
    drawBackground();
    pipes.forEach(drawPipe);
    drawPenguin();
    drawText();
  }

  function update(now) {
    if (!running) return;
    const delta = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    gameClock += delta;

    snow.forEach((flake) => {
      flake.x -= flake.speed * delta;
      flake.y += Math.sin((flake.x + flake.y) * 0.015) * scale;
      if (flake.x < -10 * scale) {
        flake.x = canvas.width + 10 * scale;
        flake.y = Math.random() * canvas.height;
      }
    });

    penguin.velocity += 660 * scale * delta;
    penguin.y += penguin.velocity * delta;
    penguin.angle = Math.max(-0.45, Math.min(0.75, penguin.velocity / (430 * scale)));

    pipeTimer -= delta;
    if (pipeTimer <= 0) {
      addPipe();
      pipeTimer = Math.max(0.86, 1.32 - score * 0.018 + Math.random() * 0.42);
    }

    pipes.forEach((pipe) => {
      pipe.x -= ((118 + score * 2) * scale + pipe.speedBonus) * delta;
      if (!pipe.passed && pipe.x + pipe.width < penguin.x) {
        pipe.passed = true;
        score += 1;
        scoreText.textContent = `Score ${score}`;
      }
    });
    pipes = pipes.filter((pipe) => pipe.x + pipe.width > -30 * scale);

    const hitPipe = pipes.some((pipe) => {
      const gap = pipeGap(pipe);
      return (
        penguin.x + penguin.radius > pipe.x
        && penguin.x - penguin.radius < pipe.x + pipe.width
        && (penguin.y - penguin.radius < gap.top || penguin.y + penguin.radius > gap.bottom)
      );
    });
    const hitGround = penguin.y - penguin.radius < 0 || penguin.y + penguin.radius > canvas.height;

    draw();
    if (hitPipe || hitGround) {
      endGame();
      return;
    }

    requestAnimationFrame(update);
  }

  playButton.addEventListener("click", flap);
  canvas.addEventListener("pointerdown", flap);
  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
      event.preventDefault();
      flap();
    }
  });

  drawStart();
}

makePenguinFlight();
