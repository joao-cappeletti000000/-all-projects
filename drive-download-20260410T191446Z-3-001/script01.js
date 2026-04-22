// Configuração do jogo
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.style.imageRendering = "pixelated";

const sprite = new Image();
sprite.src = "sprites.png";

const tileSize = 40;     // tamanho no canvas
const spriteTile = 16;   // tamanho dentro da sprite

const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const levelElement = document.getElementById("level");
const messageElement = document.getElementById("game-message");

const player = {
  x: 1,
  y: 1,
  dx: 1,
  dy: 0,
  nextDx: 1,
  nextDy: 0,
  direction: "right",
  frame: 0,
  frameCounter: 0
};

const ghosts = [];

const levels = [
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,3,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,3,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,2,1],
    [1,2,1,0,0,1,2,1,0,0,0,0,0,0,0,0,0,1,2,1,0,0,1,2,1,0,2,1],
    [1,2,1,0,0,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,0,0,1,2,1,0,2,1],
    [1,2,1,1,1,1,2,1,0,1,2,2,2,2,2,1,0,1,2,1,1,1,1,2,1,1,2,1],
    [1,2,2,2,2,2,2,1,0,1,2,1,1,0,2,1,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,2,1,0,1,2,1,1,0,2,1,0,1,2,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,1,0,0,0,0,0,0,0,0,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,1,0,0,0,0,0,0,0,0,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,2,1],
    [0,3,2,2,2,2,2,2,0,1,0,0,0,0,0,1,0,2,2,2,2,2,2,2,2,2,3,0],
    [1,1,1,1,1,1,2,1,0,1,0,1,1,1,0,1,0,1,2,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,1,0,1,0,1,1,1,0,1,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,0,1,0,0,0,0,0,1,0,1,1,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,0,0,0,1,1,0,0,0,0,0,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,1,0,0,0,0,0,0,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,1,2,2,2,0,2,2,2,2,2,0,2,2,2,1,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,1,0,0,0,0,0,0,0,0,0,1,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,2,1],
    [1,3,2,2,2,2,2,2,0,1,0,0,0,0,0,1,0,2,2,2,2,2,2,2,2,2,3,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
];

let currentMap = [];
let score = 0;
let lives = 3;
let levelIndex = 0;
let powerMode = false;
let powerTimer = 0;
let gameOver = false;
let gameMessage = "";
let ghostMoveCounter = 0;

const startPlayer = { x: 13, y: 20 };
// Estados dos fantasmas
const startGhosts = [
  { x: 10, y: 14, dirX: 1, dirY: 0, direction: "right", sprite: 0, homeX: 10, homeY: 14, state: "normal" },
  { x: 14, y: 14, dirX: -1, dirY: 0, direction: "left", sprite: 1, homeX: 14, homeY: 14, state: "normal" },
  { x: 10, y: 15, dirX: 0, dirY: 1, direction: "down", sprite: 2, homeX: 10, homeY: 15, state: "normal" },
  { x: 14, y: 15, dirX: 0, dirY: 1, direction: "down", sprite: 3, homeX: 14, homeY: 15, state: "normal" }
];

document.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
  }

  if (e.key === "ArrowUp") {
    player.nextDx = 0;
    player.nextDy = -1;
    player.direction = "up";
  }

  if (e.key === "ArrowDown") {
    player.nextDx = 0;
    player.nextDy = 1;
    player.direction = "down";
  }

  if (e.key === "ArrowLeft") {
    player.nextDx = -1;
    player.nextDy = 0;
    player.direction = "left";
  }

  if (e.key === "ArrowRight") {
    player.nextDx = 1;
    player.nextDy = 0;
    player.direction = "right";
  }
});

canvas.width = levels[0][0].length * tileSize;
canvas.height = levels[0].length * tileSize;

function cloneLevel(level) {
  return level.map(row => row.slice());
}

function resetLevel() {
  currentMap = cloneLevel(levels[levelIndex]);
  player.x = startPlayer.x;
  player.y = startPlayer.y;
  player.dx = 1;
  player.dy = 0;
  player.nextDx = 1;
  player.nextDy = 0;
  player.direction = "right";
  player.frame = 0;
  player.frameCounter = 0;
  powerMode = false;
  powerTimer = 0;
  gameOver = false;
  gameMessage = "";
  ghostMoveCounter = 0;

  ghosts.length = 0;
  startGhosts.forEach((ghost) => {
    ghosts.push({ ...ghost });
  });
}

function isWall(x, y) {
  return currentMap[y][x] === 1;
}

function isValidCell(x, y) {
  return x >= 0 && x < currentMap[0].length && y >= 0 && y < currentMap.length && !isWall(x, y);
}

function hasPellets() {
  return currentMap.some(row => row.includes(2) || row.includes(3));
}

function drawMap() {
  for (let row = 0; row < currentMap.length; row++) {
    for (let col = 0; col < currentMap[row].length; col++) {
      const x = col * tileSize;
      const y = row * tileSize;
      const tile = currentMap[row][col];

      if (tile === 1) {
        if (sprite.complete && sprite.naturalWidth > 0) {
          ctx.drawImage(sprite, 0, 192, spriteTile, spriteTile, x, y, tileSize, tileSize);
        } else {
          ctx.fillStyle = "#0033cc";
          ctx.fillRect(x, y, tileSize, tileSize);
        }
      } else {
        ctx.fillStyle = "#070707";
        ctx.fillRect(x, y, tileSize, tileSize);

        if (tile === 2) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(x + tileSize / 2, y + tileSize / 2, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        if (tile === 3) {
          ctx.fillStyle = "#ffff66";
          ctx.beginPath();
          ctx.arc(x + tileSize / 2, y + tileSize / 2, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function getPacmanFrame() {
  const frames = {
    right: [ { x: 0, y: 0 }, { x: 16, y: 0 } ],
    left:  [ { x: 32, y: 0 }, { x: 48, y: 0 } ],
    up:    [ { x: 64, y: 0 }, { x: 80, y: 0 } ],
    down:  [ { x: 96, y: 0 }, { x: 112, y: 0 } ]
  };
  return frames[player.direction][player.frame];
}

function drawGhosts() {
  const ghostColors = ["#ff3333", "#ff99ff", "#66ccff", "#ff9933"];

  ghosts.forEach((ghost) => {
    const x = ghost.x * tileSize;
    const y = ghost.y * tileSize;
    const width = tileSize;
    const height = tileSize;
    const bodyTop = y + height * 0.3;
    const bodyBottom = y + height * 0.9;
    const normalColor = ghostColors[ghost.sprite % ghostColors.length];
    const bodyColor = ghost.state === "eaten" ? "#ffffff" : powerMode && ghost.state === "frightened" ? "#66b3ff" : normalColor;

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.2, bodyBottom);
    ctx.lineTo(x + width * 0.2, bodyTop + 2);
    ctx.arc(x + width * 0.5, bodyTop + 2, width * 0.3, Math.PI, 0, false);
    ctx.lineTo(x + width * 0.8, bodyBottom);
    ctx.quadraticCurveTo(x + width * 0.7, bodyBottom - 8, x + width * 0.6, bodyBottom);
    ctx.quadraticCurveTo(x + width * 0.5, bodyBottom - 6, x + width * 0.4, bodyBottom);
    ctx.quadraticCurveTo(x + width * 0.3, bodyBottom - 8, x + width * 0.2, bodyBottom);
    ctx.closePath();
    ctx.fill();

    // Eyes
    const leftEyeX = x + width * 0.35;
    const rightEyeX = x + width * 0.65;
    const eyeY = y + height * 0.35;
    const eyeRadius = width * 0.08;
    const pupilRadius = eyeRadius * 0.45;
    const pupilShift = width * 0.06;

    if (ghost.state === "eaten") {
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, eyeRadius, 0, Math.PI * 2);
      ctx.arc(rightEyeX, eyeY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.arc(rightEyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    let pupilX = ghost.direction === "left" ? -pupilShift : ghost.direction === "right" ? pupilShift : 0;
    let pupilY = ghost.direction === "up" ? -pupilShift : ghost.direction === "down" ? pupilShift : 0;

    ctx.beginPath();
    ctx.arc(leftEyeX + pupilX, eyeY + pupilY, pupilRadius, 0, Math.PI * 2);
    ctx.arc(rightEyeX + pupilX, eyeY + pupilY, pupilRadius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlayer() {
  const x = player.x * tileSize;
  const y = player.y * tileSize;
  const centerX = x + tileSize / 2;
  const centerY = y + tileSize / 2;
  const radius = tileSize / 2 - 4;
  const openMouth = player.frame === 0;
  const mouthAngle = openMouth ? Math.PI / 4 : 0.05;

  let startAngle;
  let endAngle;
  switch (player.direction) {
    case "right":
      startAngle = mouthAngle;
      endAngle = Math.PI * 2 - mouthAngle;
      break;
    case "left":
      startAngle = Math.PI + mouthAngle;
      endAngle = Math.PI - mouthAngle;
      break;
    case "up":
      startAngle = Math.PI * 1.5 + mouthAngle;
      endAngle = Math.PI * 1.5 - mouthAngle;
      break;
    case "down":
      startAngle = Math.PI / 2 + mouthAngle;
      endAngle = Math.PI / 2 - mouthAngle;
      break;
    default:
      startAngle = mouthAngle;
      endAngle = Math.PI * 2 - mouthAngle;
  }

  ctx.fillStyle = "#ffff00";
  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.arc(centerX, centerY, radius, startAngle, endAngle, false);
  ctx.closePath();
  ctx.fill();

  // olho
  ctx.fillStyle = "#000";
  let eyeX = centerX;
  let eyeY = centerY;
  const eyeOffset = radius / 2;
  if (player.direction === "right") {
    eyeX += eyeOffset / 1.5;
    eyeY -= eyeOffset / 1.5;
  } else if (player.direction === "left") {
    eyeX -= eyeOffset / 1.5;
    eyeY -= eyeOffset / 1.5;
  } else if (player.direction === "up") {
    eyeX -= eyeOffset / 1.5;
    eyeY -= eyeOffset * 1.1;
  } else {
    eyeX += eyeOffset / 1.5;
    eyeY -= eyeOffset / 3;
  }
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 3, 0, Math.PI * 2);
  ctx.fill();
}

function updateUI() {
  scoreElement.textContent = `Pontos: ${score}`;
  livesElement.textContent = `Vidas: ${lives}`;
  levelElement.textContent = `Nível: ${levelIndex + 1}`;
  messageElement.textContent = gameMessage;
}

function drawHUD() {
  updateUI();
}

function updatePlayer() {
  const desiredX = player.x + player.nextDx;
  const desiredY = player.y + player.nextDy;
  if (isValidCell(desiredX, desiredY)) {
    player.dx = player.nextDx;
    player.dy = player.nextDy;
  }

  const nextX = player.x + player.dx;
  const nextY = player.y + player.dy;
  if (isValidCell(nextX, nextY)) {
    player.x = nextX;
    player.y = nextY;
  }

  const tile = currentMap[player.y][player.x];
  if (tile === 2) {
    currentMap[player.y][player.x] = 0;
    score += 10;
  }

  if (tile === 3) {
    currentMap[player.y][player.x] = 0;
    score += 50;
    powerMode = true;
    powerTimer = 80;
    gameMessage = "Fantasmas vulneráveis";
    ghosts.forEach((ghost) => {
      if (ghost.state !== "eaten") {
        ghost.state = "frightened";
      }
    });
  }
}

function chooseGhostDirection(ghost) {
  if (ghost.state === "eaten") {
    const dx = ghost.homeX - ghost.x;
    const dy = ghost.homeY - ghost.y;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const preferred = horizontal ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
    const alternate = horizontal ? { x: 0, y: Math.sign(dy) } : { x: Math.sign(dx), y: 0 };
    const reverse = { x: -ghost.dirX, y: -ghost.dirY };

    if (isValidCell(ghost.x + preferred.x, ghost.y + preferred.y) && !(preferred.x === reverse.x && preferred.y === reverse.y)) {
      return preferred;
    }
    if (isValidCell(ghost.x + alternate.x, ghost.y + alternate.y) && !(alternate.x === reverse.x && alternate.y === reverse.y)) {
      return alternate;
    }
    if (isValidCell(ghost.x + reverse.x, ghost.y + reverse.y)) {
      return reverse;
    }
  }

  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];

  const choices = directions.filter((dir) => {
    const nextX = ghost.x + dir.x;
    const nextY = ghost.y + dir.y;
    const reverse = dir.x === -ghost.dirX && dir.y === -ghost.dirY;
    return isValidCell(nextX, nextY) && !reverse;
  });

  if (choices.length === 0) {
    return { x: -ghost.dirX, y: -ghost.dirY };
  }

  if (ghost.state === "frightened") {
    return choices[Math.floor(Math.random() * choices.length)];
  }

  return choices[Math.floor(Math.random() * choices.length)];
}

function updateGhosts() {
  ghostMoveCounter = (ghostMoveCounter + 1) % 3;
  if (ghostMoveCounter !== 0) {
    return;
  }

  ghosts.forEach((ghost) => {
    const nextX = ghost.x + ghost.dirX;
    const nextY = ghost.y + ghost.dirY;
    const turnChance = ghost.state === "frightened" ? 0.4 : 0.12;

    if (!isValidCell(nextX, nextY) || Math.random() < turnChance) {
      const nextDirection = chooseGhostDirection(ghost);
      ghost.dirX = nextDirection.x;
      ghost.dirY = nextDirection.y;
    }

    if (isValidCell(ghost.x + ghost.dirX, ghost.y + ghost.dirY)) {
      ghost.x += ghost.dirX;
      ghost.y += ghost.dirY;
    }

    if (ghost.dirX === 1) ghost.direction = "right";
    else if (ghost.dirX === -1) ghost.direction = "left";
    else if (ghost.dirY === 1) ghost.direction = "down";
    else if (ghost.dirY === -1) ghost.direction = "up";

    if (ghost.state === "eaten" && ghost.x === ghost.homeX && ghost.y === ghost.homeY) {
      ghost.state = "normal";
      ghost.dirX = 1;
      ghost.dirY = 0;
      ghost.direction = "right";
    }
  });
}

function resetGhost(ghost) {
  ghost.x = ghost.homeX;
  ghost.y = ghost.homeY;
  ghost.dirX = 1;
  ghost.dirY = 0;
}

function checkGhostCollisions() {
  ghosts.forEach((ghost) => {
    if (ghost.x === player.x && ghost.y === player.y) {
      if (ghost.state === "eaten") {
        return;
      }

      // Colisão com fantasma
      if (powerMode && ghost.state === "frightened") {
        score += 200;
        ghost.state = "eaten";
        ghost.dirX = Math.sign(ghost.homeX - ghost.x);
        ghost.dirY = ghost.dirX === 0 ? Math.sign(ghost.homeY - ghost.y) : 0;
        ghost.direction = ghost.dirX === 1 ? "right" : ghost.dirX === -1 ? "left" : ghost.dirY === 1 ? "down" : "up";
        gameMessage = "Fantasma comido";
      } else if (ghost.state === "normal") {
        lives -= 1;
        gameMessage = lives > 0 ? "Perdeu vida" : "Fim de jogo";
        player.x = startPlayer.x;
        player.y = startPlayer.y;
        player.dx = 1;
        player.dy = 0;
        player.nextDx = 1;
        player.nextDy = 0;
        if (lives <= 0) {
          gameOver = true;
        }
      }
    }
  });
}

function updatePowerMode() {
  if (!powerMode) {
    return;
  }

  powerTimer -= 1;
  if (powerTimer <= 0) {
    powerMode = false;
    powerTimer = 0;
    ghosts.forEach((ghost) => {
      if (ghost.state === "frightened") {
        ghost.state = "normal";
      }
    });
    gameMessage = "";
  }
}

function advanceLevel() {
  levelIndex += 1;
  if (levelIndex >= levels.length) {
    levelIndex = 0;
  }
  gameMessage = `Nível ${levelIndex + 1}`;
  resetLevel();
}

function gameLoop() {
  if (gameOver) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMap();
    drawGhosts();
    drawPlayer();
    drawHUD();
    return;
  }

  updatePlayer();
  updateGhosts();
  checkGhostCollisions();
  updatePowerMode();

  if (!hasPellets()) {
    advanceLevel();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawGhosts();
  drawPlayer();
  updateUI();

  player.frameCounter = (player.frameCounter + 1) % 10;
  if (player.frameCounter === 0) {
    player.frame = (player.frame + 1) % 2;
  }

  setTimeout(gameLoop, 120);
}

resetLevel();
sprite.onload = () => {
  gameLoop();
};