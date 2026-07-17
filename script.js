const colors = {
  black: "#02040a",
  blue: "#1388ff",
  deepBlue: "#08285c",
  yellow: "#ffd84a",
  white: "#f8fbff",
};

function drawGrid(ctx, width, height) {
  ctx.fillStyle = colors.black;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(248, 251, 255, 0.08)";
  ctx.lineWidth = 1;

  for (let x = 0; x < width; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function makeDodgeGame() {
  const canvas = document.getElementById("dodgeGame");
  const ctx = canvas.getContext("2d");
  const startButton = document.getElementById("dodgeStart");
  const scoreText = document.getElementById("dodgeScore");
  const keys = new Set();
  const skinColors = [colors.blue, "#20d6ff", "#ffd84a", "#f8fbff"];
  const player = { x: 260, y: 292, width: 42, height: 26, cooldown: 0, lives: 3 };
  let invaders = [];
  let playerShots = [];
  let enemyShots = [];
  let score = 0;
  let level = 1;
  let damage = 1;
  let skin = 0;
  let direction = 1;
  let enemyFireTimer = 1.2;
  let running = false;
  let choosingUpgrade = false;
  let lastTime = 0;

  function makePlayerShot(x, vx = 0, type = "laser") {
    return {
      x,
      y: player.y - 20,
      vx,
      speed: 340,
      damage,
      type,
      size: 1 + Math.min(3, damage - 1) * 0.22,
    };
  }

  function makeInvaders() {
    invaders = [];
    const rows = Math.min(4, 2 + Math.floor(level / 2));
    const cols = Math.min(8, 5 + level);
    const startX = (canvas.width - (cols - 1) * 48) / 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        invaders.push({
          x: startX + col * 48,
          y: 54 + row * 34,
          width: 28,
          height: 20,
          health: 1 + Math.floor(level / 3),
        });
      }
    }
    direction = 1;
    enemyFireTimer = Math.max(0.45, 1.4 - level * 0.08);
  }

  function reset() {
    player.x = 260;
    player.lives = 3;
    player.cooldown = 0;
    playerShots = [];
    enemyShots = [];
    score = 0;
    level = 1;
    damage = 1;
    skin = 0;
    choosingUpgrade = false;
    running = true;
    startButton.textContent = "Play";
    scoreText.textContent = "Level 1 | Damage 1";
    makeInvaders();
    lastTime = performance.now();
    requestAnimationFrame(update);
  }

  function drawShip() {
    ctx.fillStyle = skinColors[skin];
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - player.height / 2);
    ctx.lineTo(player.x - player.width / 2, player.y + player.height / 2);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors.white;
    ctx.fillRect(player.x - 6, player.y + 2, 12, 6);
    if (skin > 0) {
      ctx.fillStyle = colors.yellow;
      ctx.fillRect(player.x - 20, player.y + 12, 40, 4);
    }
  }

  function drawInvader(invader) {
    ctx.fillStyle = colors.yellow;
    ctx.fillRect(invader.x - invader.width / 2, invader.y - invader.height / 2, invader.width, invader.height);
    ctx.fillStyle = colors.black;
    ctx.fillRect(invader.x - 8, invader.y - 4, 5, 5);
    ctx.fillRect(invader.x + 3, invader.y - 4, 5, 5);
    ctx.fillStyle = colors.white;
    ctx.fillRect(invader.x - 17, invader.y + 9, 6, 6);
    ctx.fillRect(invader.x + 11, invader.y + 9, 6, 6);
  }

  function draw() {
    drawGrid(ctx, canvas.width, canvas.height);
    ctx.fillStyle = colors.yellow;
    ctx.font = "900 15px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Level ${level}`, 14, 25);
    ctx.fillText(`Lives ${player.lives}`, 14, 45);

    invaders.forEach(drawInvader);

    playerShots.forEach(drawPlayerShot);
    enemyShots.forEach(drawEnemyShot);
    drawShip();
  }

  function drawPlayerShot(shot) {
    const length = 16 + damage * 3;
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.scale(shot.size, shot.size);

    if (shot.type === "laser") {
      ctx.fillStyle = colors.white;
      ctx.fillRect(-2, -length, 4, length);
      ctx.fillStyle = colors.blue;
      ctx.fillRect(-5, -length + 6, 10, 5);
    } else if (shot.type === "bolt") {
      ctx.fillStyle = "#20d6ff";
      ctx.beginPath();
      ctx.moveTo(0, -length);
      ctx.lineTo(8, -8);
      ctx.lineTo(2, -8);
      ctx.lineTo(5, 4);
      ctx.lineTo(-8, -12);
      ctx.lineTo(-2, -12);
      ctx.closePath();
      ctx.fill();
    } else if (shot.type === "diamond") {
      ctx.fillStyle = colors.yellow;
      ctx.beginPath();
      ctx.moveTo(0, -length);
      ctx.lineTo(9, -8);
      ctx.lineTo(0, 4);
      ctx.lineTo(-9, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.white;
      ctx.fillRect(-2, -12, 4, 10);
    } else {
      ctx.fillStyle = colors.white;
      ctx.beginPath();
      ctx.arc(0, -8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.blue;
      ctx.fillRect(-12, -10, 24, 5);
    }

    ctx.restore();
  }

  function drawEnemyShot(shot) {
    ctx.save();
    ctx.translate(shot.x, shot.y);
    if (shot.type === "comet") {
      ctx.fillStyle = colors.yellow;
      ctx.beginPath();
      ctx.arc(0, 8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 216, 74, 0.45)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9, -18);
      ctx.lineTo(9, -18);
      ctx.closePath();
      ctx.fill();
    } else if (shot.type === "zig") {
      ctx.strokeStyle = colors.white;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.lineTo(5, 7);
      ctx.lineTo(-5, 16);
      ctx.lineTo(5, 25);
      ctx.stroke();
    } else {
      ctx.fillStyle = colors.yellow;
      ctx.fillRect(-7, 0, 14, 7);
      ctx.fillStyle = colors.white;
      ctx.fillRect(-3, 7, 6, 13);
    }
    ctx.restore();
  }

  function drawUpgradeScreen() {
    draw();
    ctx.fillStyle = "rgba(2, 4, 10, 0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colors.white;
    ctx.font = "900 30px Arial Black, Arial";
    ctx.textAlign = "center";
    ctx.fillText("Level Clear", canvas.width / 2, 92);
    ctx.fillStyle = colors.yellow;
    ctx.font = "900 17px Arial";
    ctx.fillText("Choose one upgrade", canvas.width / 2, 122);

    ctx.fillStyle = colors.blue;
    ctx.fillRect(58, 158, 180, 88);
    ctx.fillStyle = colors.yellow;
    ctx.fillRect(282, 158, 180, 88);

    ctx.fillStyle = colors.white;
    ctx.font = "900 21px Arial Black, Arial";
    ctx.fillText("Better Skin", 148, 194);
    ctx.fillStyle = colors.black;
    ctx.fillText("More Damage", 372, 194);

    ctx.font = "800 14px Arial";
    ctx.fillStyle = colors.white;
    ctx.fillText("Left side", 148, 222);
    ctx.fillStyle = colors.black;
    ctx.fillText(`Damage ${damage + 1}`, 372, 222);
  }

  function startNextLevel(upgrade) {
    if (upgrade === "skin") skin = Math.min(skin + 1, skinColors.length - 1);
    if (upgrade === "damage") damage += 1;
    level += 1;
    playerShots = [];
    enemyShots = [];
    choosingUpgrade = false;
    running = true;
    makeInvaders();
    scoreText.textContent = `Level ${level} | Damage ${damage}`;
    lastTime = performance.now();
    requestAnimationFrame(update);
  }

  function endGame() {
    running = false;
    choosingUpgrade = false;
    startButton.textContent = "Play";
    ctx.fillStyle = "rgba(2, 4, 10, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colors.white;
    ctx.font = "900 34px Arial Black, Arial";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);
    ctx.fillStyle = colors.yellow;
    ctx.font = "900 18px Arial";
    ctx.fillText(`Final Score ${score}`, canvas.width / 2, canvas.height / 2 + 26);
  }

  function update(now) {
    if (!running) return;
    const delta = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;

    if (keys.has("ArrowLeft") || keys.has("a")) player.x -= 280 * delta;
    if (keys.has("ArrowRight") || keys.has("d")) player.x += 280 * delta;
    player.x = Math.max(30, Math.min(canvas.width - 30, player.x));

    player.cooldown -= delta;
    if ((keys.has(" ") || keys.has("arrowup") || keys.has("w")) && player.cooldown <= 0) {
      const shotType = ["laser", "bolt", "diamond", "pulse"][skin];
      playerShots.push(makePlayerShot(player.x, 0, shotType));
      if (damage >= 3) {
        playerShots.push(makePlayerShot(player.x - 13, -24, "bolt"));
        playerShots.push(makePlayerShot(player.x + 13, 24, "bolt"));
      }
      if (damage >= 5) {
        playerShots.push(makePlayerShot(player.x, 0, "diamond"));
      }
      player.cooldown = Math.max(0.12, 0.28 - skin * 0.025);
    }

    let edgeHit = false;
    invaders.forEach((invader) => {
      invader.x += direction * (34 + level * 8) * delta;
      if (invader.x > canvas.width - 24 || invader.x < 24) edgeHit = true;
    });
    if (edgeHit) {
      direction *= -1;
      invaders.forEach((invader) => {
        invader.y += 14;
      });
    }

    enemyFireTimer -= delta;
    if (enemyFireTimer <= 0 && invaders.length > 0) {
      const shooter = invaders[Math.floor(Math.random() * invaders.length)];
      const enemyTypes = ["comet", "zig", "drill"];
      enemyShots.push({
        x: shooter.x,
        y: shooter.y + 12,
        speed: 120 + level * 12,
        type: enemyTypes[(level + Math.floor(Math.random() * enemyTypes.length)) % enemyTypes.length],
      });
      enemyFireTimer = Math.max(0.38, 1.35 - level * 0.08);
    }

    playerShots.forEach((shot) => {
      shot.x += shot.vx * delta;
      shot.y -= shot.speed * delta;
    });
    enemyShots.forEach((shot) => {
      shot.y += shot.speed * delta;
    });

    playerShots.forEach((shot) => {
      invaders.forEach((invader) => {
        if (
          !shot.used
          && Math.abs(shot.x - invader.x) < invader.width / 2 + 3
          && Math.abs(shot.y - invader.y) < invader.height / 2 + 12
        ) {
          shot.used = true;
          invader.health -= shot.damage;
          if (invader.health <= 0) {
            invader.dead = true;
            score += 10 * level;
          }
        }
      });
    });

    const playerHit = enemyShots.some((shot) => (
      Math.abs(shot.x - player.x) < player.width / 2
      && Math.abs(shot.y - player.y) < player.height / 2 + 8
    ));
    if (playerHit) {
      player.lives -= 1;
      enemyShots = [];
      if (player.lives <= 0) {
        draw();
        endGame();
        return;
      }
    }

    playerShots = playerShots.filter((shot) => shot.y > -20 && !shot.used);
    enemyShots = enemyShots.filter((shot) => shot.y < canvas.height + 20);
    invaders = invaders.filter((invader) => !invader.dead);
    scoreText.textContent = `Level ${level} | Score ${score}`;
    draw();

    if (invaders.some((invader) => invader.y > player.y - 32)) {
      endGame();
      return;
    }

    if (invaders.length === 0) {
      running = false;
      choosingUpgrade = true;
      scoreText.textContent = `Level ${level} clear`;
      drawUpgradeScreen();
      return;
    }

    requestAnimationFrame(update);
  }

  window.addEventListener("keydown", (event) => keys.add(event.key.toLowerCase()));
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    player.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener("click", (event) => {
    if (!choosingUpgrade) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    startNextLevel(x < canvas.width / 2 ? "skin" : "damage");
  });
  startButton.addEventListener("click", reset);
  draw();
  ctx.fillStyle = colors.yellow;
  ctx.font = "900 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Press Play, then move and shoot with arrow keys or WASD", canvas.width / 2, 178);
}

function makeCatchGame() {
  const canvas = document.getElementById("catchGame");
  const ctx = canvas.getContext("2d");
  const startButton = document.getElementById("catchStart");
  const scoreText = document.getElementById("catchScore");
  const basket = { x: 260, y: 300, width: 86, height: 18 };
  let stars = [];
  let score = 0;
  let misses = 0;
  let running = false;
  let lastTime = 0;
  let spawnTimer = 0;

  function drawStar(x, y, radius) {
    ctx.fillStyle = colors.yellow;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const pointRadius = i % 2 === 0 ? radius : radius * 0.45;
      ctx.lineTo(x + Math.cos(angle) * pointRadius, y + Math.sin(angle) * pointRadius);
    }
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    drawGrid(ctx, canvas.width, canvas.height);
    stars.forEach((star) => drawStar(star.x, star.y, star.radius));
    ctx.fillStyle = colors.blue;
    ctx.fillRect(basket.x - basket.width / 2, basket.y, basket.width, basket.height);
    ctx.fillStyle = colors.white;
    ctx.fillRect(basket.x - basket.width / 2 + 8, basket.y - 7, basket.width - 16, 7);
    ctx.fillStyle = colors.yellow;
    ctx.font = "900 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`Misses ${misses}/3`, 14, 28);
  }

  function reset() {
    stars = [];
    score = 0;
    misses = 0;
    spawnTimer = 0;
    running = true;
    startButton.textContent = "Play";
    scoreText.textContent = "Score 0";
    lastTime = performance.now();
    requestAnimationFrame(update);
  }

  function endGame() {
    running = false;
    startButton.textContent = "Play";
    ctx.fillStyle = "rgba(2, 4, 10, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colors.white;
    ctx.font = "900 34px Arial Black, Arial";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);
    ctx.fillStyle = colors.yellow;
    ctx.font = "900 18px Arial";
    ctx.fillText(`Stars Caught ${score}`, canvas.width / 2, canvas.height / 2 + 26);
  }

  function update(now) {
    if (!running) return;
    const delta = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    spawnTimer -= delta;

    if (spawnTimer <= 0) {
      stars.push({
        x: 24 + Math.random() * (canvas.width - 48),
        y: -16,
        radius: 12,
        speed: 92 + Math.random() * 82 + score * 2,
      });
      spawnTimer = Math.max(0.26, 0.9 - score * 0.025);
    }

    stars.forEach((star) => {
      star.y += star.speed * delta;
    });

    stars = stars.filter((star) => {
      const caught = star.y + star.radius >= basket.y
        && star.y - star.radius <= basket.y + basket.height
        && Math.abs(star.x - basket.x) < basket.width / 2 + star.radius;
      if (caught) {
        score += 1;
        scoreText.textContent = `Score ${score}`;
        return false;
      }
      if (star.y - star.radius > canvas.height) {
        misses += 1;
        return false;
      }
      return true;
    });

    draw();
    if (misses >= 3) {
      endGame();
      return;
    }
    requestAnimationFrame(update);
  }

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    basket.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    basket.x = Math.max(basket.width / 2, Math.min(canvas.width - basket.width / 2, basket.x));
    if (!running) draw();
  });
  startButton.addEventListener("click", reset);
  draw();
}

makeDodgeGame();
makeCatchGame();
