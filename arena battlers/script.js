const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("statusText");
const restartButton = document.getElementById("restartButton");
const brawlersLeftText = document.getElementById("brawlersLeft");
const roundBadge = document.getElementById("roundBadge");
const modeBadge = document.getElementById("modeBadge");
const mapBadge = document.getElementById("mapBadge");
const timeBadge = document.getElementById("timeBadge");
const scoreRibbon = document.getElementById("scoreRibbon");
const healthFill = document.getElementById("healthFill");
const healthText = document.getElementById("healthText");
const ammoText = document.getElementById("ammoText");
const ammoRow = document.getElementById("ammoRow");
const gadgetButton = document.getElementById("gadgetButton");
const gadgetCooldownText = document.getElementById("gadgetCooldown");
const superButton = document.getElementById("superButton");
const superCooldownText = document.getElementById("superCooldown");
const currentBrawlerName = document.getElementById("currentBrawlerName");
const powerText = document.getElementById("powerText");
const terrainText = document.getElementById("terrainText");
const trophyText = document.getElementById("trophyText");
const progressScreen = document.getElementById("progressScreen");
const resultTitle = document.getElementById("resultTitle");
const resultSummary = document.getElementById("resultSummary");
const playAgainButton = document.getElementById("playAgainButton");
const progressCoins = document.getElementById("progressCoins");
const modeChoices = document.getElementById("modeChoices");
const brawlerChoices = document.getElementById("brawlerChoices");
const powerButton = document.getElementById("powerButton");
const powerLevelText = document.getElementById("powerLevelText");
const powerDescription = document.getElementById("powerDescription");

const keys = new Set();
const mouse = { x: 720, y: 360, worldX: 720, worldY: 360, aiming: false };
const camera = { x: 0, y: 0 };
const viewport = { width: canvas.width, height: canvas.height };
const world = { width: 2400, height: 1600, padding: 44 };
const maxAmmo = 3;
const smokeDamagePerSecond = 9;
const bouncerChargeTime = 1.5;
const soccerRespawnTime = 5;

const modeDefs = {
  showdown: {
    id: "showdown",
    name: "Showdown",
    description: "Solo survival. Finish in the top 4 or win it all.",
    summary: "Free-for-all with 10 brawlers and a shrinking smoke ring.",
  },
  knockout: {
    id: "knockout",
    name: "Knockout",
    description: "3v3 on skinny maps. Best of three rounds.",
    summary: "If you are defeated, your teammates can still clutch the round.",
  },
  soccer: {
    id: "soccer",
    name: "Brawl Soccer",
    description: "3v3 soccer. First to 2 goals in 2:30 wins.",
    summary: "1 minute sudden-death overtime if tied, then the match ends in a draw.",
  },
};

const brawlerDefs = [
  {
    id: "bolt",
    name: "Bolt",
    species: "robot",
    color: "#69afd8",
    accent: "#f3d06d",
    face: "visor",
    role: "Robot marksman",
    weapon: "Pulse carbine",
    speed: 154,
    health: 112,
    damage: 20,
    reload: 1.12,
    range: 720,
    gadgetName: "Guard Field",
    gadgetType: "protection",
    superName: "Pulse Barrage",
    superType: "barrage",
    waterWalker: false,
    unlockCost: 0,
  },
  {
    id: "patch",
    name: "Patch",
    species: "plant",
    color: "#69be66",
    accent: "#d8f3a6",
    face: "mask",
    role: "Plant control support",
    weapon: "Seed launcher",
    speed: 144,
    health: 122,
    damage: 18,
    reload: 0.98,
    range: 650,
    gadgetName: "Sap Freeze",
    gadgetType: "freeze",
    superName: "Bloom Burst",
    superType: "spray",
    waterWalker: true,
    unlockCost: 0,
  },
  {
    id: "nova",
    name: "Nova",
    species: "human",
    color: "#8f7de0",
    accent: "#e4dbff",
    face: "glow",
    role: "Human sniper",
    weapon: "Rail rifle",
    speed: 138,
    health: 100,
    damage: 24,
    reload: 1.34,
    range: 860,
    gadgetName: "Overclock",
    gadgetType: "charge",
    superName: "Pierce Beam",
    superType: "beam",
    waterWalker: false,
    unlockCost: 0,
  },
  {
    id: "slash",
    name: "Slash",
    species: "human",
    color: "#d46963",
    accent: "#f4e6da",
    face: "visor",
    role: "Blade duelist",
    weapon: "Carbon sabre",
    speed: 170,
    health: 132,
    damage: 30,
    reload: 0.82,
    range: 94,
    gadgetName: "Concussive Feint",
    gadgetType: "stun",
    superName: "Whirlwind",
    superType: "whirlwind",
    waterWalker: false,
    unlockCost: 28,
  },
  {
    id: "rivet",
    name: "Rivet",
    species: "robot",
    color: "#cd8552",
    accent: "#fff2b4",
    face: "visor",
    role: "Heavy cannon tank",
    weapon: "Shell driver",
    speed: 128,
    health: 152,
    damage: 34,
    reload: 1.58,
    range: 700,
    gadgetName: "Service Jump",
    gadgetType: "jump",
    superName: "Siege Shell",
    superType: "shell",
    waterWalker: false,
    unlockCost: 50,
  },
  {
    id: "kira",
    name: "Kira",
    species: "human",
    color: "#4cd0c4",
    accent: "#d8fff8",
    face: "mask",
    role: "Skirmish runner",
    weapon: "Twin pistols",
    speed: 176,
    health: 110,
    damage: 18,
    reload: 0.86,
    range: 760,
    gadgetName: "Cover Screen",
    gadgetType: "protection",
    superName: "Star Fan",
    superType: "fan",
    waterWalker: false,
    unlockCost: 72,
  },
  {
    id: "reed",
    name: "Reed",
    species: "plant",
    color: "#8cb752",
    accent: "#eff8b2",
    face: "mask",
    role: "Wetland trapper",
    weapon: "Thorn staff",
    speed: 146,
    health: 118,
    damage: 19,
    reload: 1.02,
    range: 690,
    gadgetName: "Bog Spring",
    gadgetType: "jump",
    superName: "Root Ring",
    superType: "root",
    waterWalker: true,
    unlockCost: 92,
  },
  {
    id: "tide",
    name: "Tide",
    species: "human",
    color: "#4ea0e9",
    accent: "#f5f8ff",
    face: "visor",
    role: "Water runner",
    weapon: "Jet wave",
    speed: 162,
    health: 114,
    damage: 21,
    reload: 1.08,
    range: 710,
    gadgetName: "Cryo Spray",
    gadgetType: "freeze",
    superName: "Tidal Rush",
    superType: "wave",
    waterWalker: true,
    unlockCost: 110,
  },
  {
    id: "atlas",
    name: "Atlas",
    species: "robot",
    color: "#9ba8b8",
    accent: "#ffe38d",
    face: "glow",
    role: "Command robot",
    weapon: "Drone launcher",
    speed: 142,
    health: 126,
    damage: 23,
    reload: 1.16,
    range: 740,
    gadgetName: "Quick Sync",
    gadgetType: "charge",
    superName: "Drone Sweep",
    superType: "drone",
    waterWalker: false,
    unlockCost: 130,
  },
];

const mapThemes = [
  {
    name: "Dust Bowl",
    sky: "#f4d0a5",
    ground: "#d9a97a",
    groundShade: "#c28f61",
    grit: "#9e6d45",
    wallTop: "#a97756",
    wallSide: "#6d462d",
    bush1: "#61a84c",
    bush2: "#285c29",
    water: "#2f79ad",
    smoke: "rgba(112, 170, 49, 0.48)",
  },
  {
    name: "Mirage Flats",
    sky: "#e7c58f",
    ground: "#c69664",
    groundShade: "#a8774c",
    grit: "#7b5333",
    wallTop: "#936646",
    wallSide: "#573720",
    bush1: "#6cc95a",
    bush2: "#2f6b2f",
    water: "#327fb9",
    smoke: "rgba(104, 165, 53, 0.47)",
  },
  {
    name: "Neon Mire",
    sky: "#96c9b7",
    ground: "#8d7b5b",
    groundShade: "#6f6147",
    grit: "#5a4734",
    wallTop: "#6f655a",
    wallSide: "#41362c",
    bush1: "#78c95f",
    bush2: "#2a5d2f",
    water: "#286c98",
    smoke: "rgba(118, 176, 50, 0.5)",
  },
  {
    name: "Copper Yard",
    sky: "#d1b0a2",
    ground: "#b38a67",
    groundShade: "#8c694d",
    grit: "#69472d",
    wallTop: "#8d654b",
    wallSide: "#543625",
    bush1: "#72a74f",
    bush2: "#305c2d",
    water: "#2d729f",
    smoke: "rgba(108, 168, 52, 0.48)",
  },
];

let roster;
let coinBank = 0;
let selectedBrawlerId = "bolt";
let selectedModeId = "showdown";
let round = 1;
let player = null;
let units = [];
let bullets = [];
let particles = [];
let walls = [];
let bushes = [];
let waterZones = [];
let bouncers = [];
let currentMap = null;
let arenaTexture = null;
let ball = null;
let gameState = "menu";
let lastTime = 0;
let messageTimer = 0;
let playerRank = 10;
let roundCoinReward = 0;
let matchState = null;
let transitionTimer = 0;
let followUnit = null;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function syncCanvasSize() {
  const rect = canvas.getBoundingClientRect();
  const pixelRatio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  const nextWidth = Math.max(1, Math.round(rect.width * pixelRatio));
  const nextHeight = Math.max(1, Math.round(rect.height * pixelRatio));
  if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
    canvas.width = nextWidth;
    canvas.height = nextHeight;
  }
  viewport.width = canvas.width;
  viewport.height = canvas.height;
  mouse.worldX = mouse.x + camera.x;
  mouse.worldY = mouse.y + camera.y;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function angleTo(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

function rectContains(rect, point) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function circleRectHit(circle, rect, extra = 0) {
  const closestX = clamp(circle.x, rect.x - extra, rect.x + rect.w + extra);
  const closestY = clamp(circle.y, rect.y - extra, rect.y + rect.h + extra);
  return Math.hypot(circle.x - closestX, circle.y - closestY) < circle.radius;
}

function segmentIntersectsRect(a, b, rect) {
  const steps = Math.max(1, Math.ceil(distance(a, b) / 18));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    if (rectContains(rect, p)) return true;
  }
  return false;
}

function bushNoise(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function powerCost(level) {
  return 5 + level * 3;
}

function damageMultiplier(powerLevel) {
  return 1 + (powerLevel - 1) * 0.04;
}

function centerVector(point) {
  return angleTo(point, { x: world.width / 2, y: world.height / 2 });
}

function livingUnits() {
  return units.filter((unit) => unit.alive);
}

function teamMatesOf(unit) {
  if (selectedModeId === "showdown") return [];
  return livingUnits().filter((other) => other.team === unit.team && other !== unit);
}

function enemiesOf(unit) {
  if (selectedModeId === "showdown") {
    return livingUnits().filter((other) => other !== unit);
  }
  return livingUnits().filter((other) => other.team !== unit.team && other !== unit);
}

function nearestEnemy(unit) {
  return enemiesOf(unit)
    .filter((target) => canSee(unit, target))
    .sort((a, b) => distance(unit, a) - distance(unit, b))[0] ?? null;
}

function nearestSearchTarget(unit) {
  return enemiesOf(unit)
    .filter((target) => target.alive && hasLineOfSight(unit, target))
    .sort((a, b) => distance(unit, a) - distance(unit, b))[0] ?? null;
}

function isInBush(unit) {
  return bushes.some((bush) => rectContains(bush, unit));
}

function isInWater(unit) {
  return waterZones.some((zone) => circleRectHit(unit, zone));
}

function hasLineOfSight(a, b) {
  return !walls.some((wall) => segmentIntersectsRect(a, b, wall));
}

function canSee(observer, target) {
  if (!target.alive || !hasLineOfSight(observer, target)) return false;
  if (target.air) return true;
  if (isInBush(target) && distance(observer, target) > 175) return false;
  return true;
}

function blockedTerrain(unit) {
  return walls.concat(unit.def.waterWalker ? [] : waterZones);
}

function movementScale(unit) {
  if (unit.stun > 0) return 0;
  if (unit.freeze > 0) return 0.34;
  if (unit.air) return 0;
  return 1;
}

function bumpOutOfBlocked(unit) {
  blockedTerrain(unit).forEach((rect) => {
    if (!circleRectHit(unit, rect)) return;
    const centerX = clamp(unit.x, rect.x, rect.x + rect.w);
    const centerY = clamp(unit.y, rect.y, rect.y + rect.h);
    const dx = unit.x - centerX || 0.001;
    const dy = unit.y - centerY || 0.001;
    const mag = Math.hypot(dx, dy);
    const push = unit.radius - mag + 1;
    unit.x += (dx / mag) * push;
    unit.y += (dy / mag) * push;
  });
}

function moveUnit(unit, dx, dy) {
  if (!unit.alive || unit.air) return;
  const speedScale = movementScale(unit);
  if (speedScale <= 0) return;

  const nextX = clamp(unit.x + dx * speedScale, world.padding, world.width - world.padding);
  const probeX = { x: nextX, y: unit.y, radius: unit.radius };
  if (!blockedTerrain(unit).some((rect) => circleRectHit(probeX, rect))) unit.x = nextX;

  const nextY = clamp(unit.y + dy * speedScale, world.padding, world.height - world.padding);
  const probeY = { x: unit.x, y: nextY, radius: unit.radius };
  if (!blockedTerrain(unit).some((rect) => circleRectHit(probeY, rect))) unit.y = nextY;
}

function safeSpawnFor(def, x, y) {
  const spot = { x, y, radius: 24, def };
  if (!blockedTerrain({ def }).some((rect) => circleRectHit(spot, rect, 10))) return { x, y };
  return { x: world.width / 2, y: world.height / 2 };
}

function drawRectShadow(gfx, x, y, w, h, alpha = 0.18) {
  gfx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  gfx.fillRect(x + 8, y + 10, w, h);
}

function drawWallOn(gfx, wall) {
  drawRectShadow(gfx, wall.x, wall.y, wall.w, wall.h, 0.16);
  const gradient = gfx.createLinearGradient(wall.x, wall.y, wall.x, wall.y + wall.h);
  gradient.addColorStop(0, currentMap.theme.wallTop);
  gradient.addColorStop(0.5, currentMap.theme.wallTop);
  gradient.addColorStop(1, currentMap.theme.wallSide);
  gfx.fillStyle = gradient;
  gfx.fillRect(wall.x, wall.y, wall.w, wall.h);
  gfx.fillStyle = "rgba(255, 237, 200, 0.18)";
  gfx.fillRect(wall.x + 6, wall.y + 6, wall.w - 12, Math.min(8, wall.h * 0.22));
  gfx.strokeStyle = "rgba(57, 32, 20, 0.55)";
  gfx.lineWidth = 3;
  gfx.strokeRect(wall.x + 1.5, wall.y + 1.5, wall.w - 3, wall.h - 3);
}

function drawBushOn(gfx, bush) {
  const centerX = bush.x + bush.w / 2;
  const centerY = bush.y + bush.h / 2;
  const gradient = gfx.createRadialGradient(centerX, centerY, 8, centerX, centerY, Math.max(bush.w, bush.h) * 0.58);
  gradient.addColorStop(0, currentMap.theme.bush1);
  gradient.addColorStop(1, currentMap.theme.bush2);
  gfx.fillStyle = gradient;
  gfx.beginPath();
  gfx.roundRect(bush.x, bush.y, bush.w, bush.h, 22);
  gfx.fill();
  gfx.fillStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 20; i += 1) {
    const x = bush.x + 8 + bushNoise(i * 7 + bush.x) * (bush.w - 16);
    const y = bush.y + 8 + bushNoise(i * 11 + bush.y) * (bush.h - 16);
    gfx.beginPath();
    gfx.ellipse(x, y, 14, 8, bushNoise(i * 13) * Math.PI, 0, Math.PI * 2);
    gfx.fill();
  }
}

function drawWaterOn(gfx, zone) {
  const gradient = gfx.createLinearGradient(zone.x, zone.y, zone.x + zone.w, zone.y + zone.h);
  gradient.addColorStop(0, currentMap.theme.water);
  gradient.addColorStop(1, "#6cb2dd");
  gfx.fillStyle = gradient;
  gfx.beginPath();
  gfx.roundRect(zone.x, zone.y, zone.w, zone.h, 28);
  gfx.fill();
  gfx.strokeStyle = "rgba(255,255,255,0.34)";
  gfx.lineWidth = 2;
  gfx.stroke();
  gfx.fillStyle = "rgba(255,255,255,0.16)";
  for (let i = 0; i < 16; i += 1) {
    const x = zone.x + 12 + bushNoise(zone.x * 0.12 + i * 3.1) * (zone.w - 24);
    const y = zone.y + 10 + bushNoise(zone.y * 0.13 + i * 4.7) * (zone.h - 20);
    gfx.beginPath();
    gfx.ellipse(x, y, 14, 4, 0, 0, Math.PI * 2);
    gfx.fill();
  }
}

function drawBouncerOn(gfx, pad) {
  const glow = gfx.createRadialGradient(pad.x, pad.y, 6, pad.x, pad.y, pad.radius + 12);
  glow.addColorStop(0, "rgba(255,245,181,0.82)");
  glow.addColorStop(1, "rgba(255,164,81,0.16)");
  gfx.fillStyle = glow;
  gfx.beginPath();
  gfx.arc(pad.x, pad.y, pad.radius + 8, 0, Math.PI * 2);
  gfx.fill();
  gfx.fillStyle = "#f1a45d";
  gfx.beginPath();
  gfx.arc(pad.x, pad.y, pad.radius, 0, Math.PI * 2);
  gfx.fill();
  gfx.strokeStyle = "#fff6b6";
  gfx.lineWidth = 4;
  gfx.beginPath();
  gfx.arc(pad.x, pad.y, pad.radius - 7, 0, Math.PI * 2);
  gfx.stroke();
}

function drawGoalOn(gfx, goal) {
  const leftGoal = goal.team === "enemy";
  const frameX = leftGoal ? goal.x : goal.x - goal.depth;
  const frameY = goal.y;
  const frameW = goal.w + goal.depth;
  const frameH = goal.h;

  gfx.fillStyle = "rgba(231, 240, 247, 0.1)";
  gfx.fillRect(frameX, frameY, frameW, frameH);

  gfx.strokeStyle = "rgba(247, 245, 233, 0.92)";
  gfx.lineWidth = 6;
  gfx.beginPath();
  if (leftGoal) {
    gfx.moveTo(goal.x + goal.w, goal.y);
    gfx.lineTo(goal.x, goal.y);
    gfx.lineTo(goal.x, goal.y + goal.h);
    gfx.lineTo(goal.x + goal.w, goal.y + goal.h);
    gfx.moveTo(goal.x, goal.y);
    gfx.lineTo(goal.x - goal.depth, goal.y + 18);
    gfx.lineTo(goal.x - goal.depth, goal.y + goal.h - 18);
    gfx.lineTo(goal.x, goal.y + goal.h);
  } else {
    gfx.moveTo(goal.x, goal.y);
    gfx.lineTo(goal.x + goal.w, goal.y);
    gfx.lineTo(goal.x + goal.w, goal.y + goal.h);
    gfx.lineTo(goal.x, goal.y + goal.h);
    gfx.moveTo(goal.x + goal.w, goal.y);
    gfx.lineTo(goal.x + goal.w + goal.depth, goal.y + 18);
    gfx.lineTo(goal.x + goal.w + goal.depth, goal.y + goal.h - 18);
    gfx.lineTo(goal.x + goal.w, goal.y + goal.h);
  }
  gfx.stroke();

  gfx.strokeStyle = "rgba(240, 248, 255, 0.34)";
  gfx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const y = goal.y + (goal.h / 6) * i;
    gfx.beginPath();
    if (leftGoal) {
      gfx.moveTo(goal.x, y);
      gfx.lineTo(goal.x - goal.depth, y + 6);
    } else {
      gfx.moveTo(goal.x + goal.w, y);
      gfx.lineTo(goal.x + goal.w + goal.depth, y + 6);
    }
    gfx.stroke();
  }
  for (let i = 1; i < 4; i += 1) {
    const depthT = i / 4;
    const x = leftGoal
      ? goal.x - goal.depth * depthT
      : goal.x + goal.w + goal.depth * depthT;
    gfx.beginPath();
    gfx.moveTo(x, goal.y + 10);
    gfx.lineTo(x, goal.y + goal.h - 10);
    gfx.stroke();
  }
}

function renderArenaTexture() {
  const texture = document.createElement("canvas");
  texture.width = world.width;
  texture.height = world.height;
  const gfx = texture.getContext("2d");

  gfx.fillStyle = currentMap.theme.ground;
  gfx.fillRect(0, 0, texture.width, texture.height);

  for (let x = 0; x < world.width; x += 52) {
    for (let y = 0; y < world.height; y += 52) {
      const seed = bushNoise(x * 0.08 + y * 0.11 + round * 3.7);
      gfx.fillStyle = seed > 0.72 ? "rgba(255,255,255,0.05)" : currentMap.theme.groundShade;
      gfx.globalAlpha = seed > 0.72 ? 0.22 : 0.13;
      gfx.beginPath();
      gfx.ellipse(
        x + 16 + seed * 18,
        y + 18 + seed * 14,
        14 + seed * 20,
        6 + seed * 9,
        seed * Math.PI,
        0,
        Math.PI * 2,
      );
      gfx.fill();
    }
  }
  gfx.globalAlpha = 1;

  gfx.strokeStyle = "rgba(90, 59, 36, 0.18)";
  gfx.lineWidth = 1;
  for (let y = 30; y < world.height; y += 88) {
    gfx.beginPath();
    gfx.moveTo(24, y);
    gfx.lineTo(world.width - 24, y + Math.sin(y * 0.012) * 8);
    gfx.stroke();
  }

  waterZones.forEach((zone) => drawWaterOn(gfx, zone));
  bushes.forEach((bush) => drawBushOn(gfx, bush));
  walls.forEach((wall) => drawWallOn(gfx, wall));
  bouncers.forEach((pad) => drawBouncerOn(gfx, pad));
  currentMap.goals.forEach((goal) => drawGoalOn(gfx, goal));

  gfx.strokeStyle = "rgba(255, 236, 180, 0.42)";
  gfx.lineWidth = 6;
  gfx.strokeRect(22, 22, world.width - 44, world.height - 44);
  arenaTexture = texture;
}

function createShowdownLayout(seed) {
  const width = 2400;
  const height = 1600;
  const variant = seed % 3;
  const base = {
    width,
    height,
    walls: [],
    bushes: [],
    water: [],
    bouncers: [],
    goals: [],
    spawns: [
      [140, 140], [1200, 130], [2260, 130],
      [2260, 800], [2260, 1460], [1220, 1460],
      [140, 1460], [140, 800], [520, 380], [1880, 1200],
    ],
  };

  if (variant === 0) {
    base.walls.push(
      { x: 350, y: 210, w: 240, h: 52 },
      { x: 800, y: 220, w: 72, h: 240 },
      { x: 1120, y: 280, w: 240, h: 54 },
      { x: 1510, y: 180, w: 72, h: 250 },
      { x: 220, y: 820, w: 72, h: 220 },
      { x: 640, y: 860, w: 250, h: 52 },
      { x: 1080, y: 700, w: 72, h: 280 },
      { x: 1510, y: 980, w: 300, h: 54 },
      { x: 1920, y: 400, w: 80, h: 250 },
      { x: 480, y: 1220, w: 310, h: 52 },
    );
    base.bushes.push(
      { x: 70, y: 82, w: 170, h: 130 },
      { x: 760, y: 70, w: 190, h: 130 },
      { x: 1540, y: 560, w: 210, h: 150 },
      { x: 110, y: 1110, w: 230, h: 170 },
      { x: 770, y: 1150, w: 200, h: 150 },
      { x: 1850, y: 1080, w: 230, h: 170 },
    );
    base.water.push(
      { x: 990, y: 1080, w: 210, h: 120 },
      { x: 1650, y: 1260, w: 180, h: 94 },
    );
    base.bouncers.push(
      { id: "pad-1", x: 1180, y: 820, radius: 30 },
      { id: "pad-2", x: 2000, y: 860, radius: 28 },
    );
  } else if (variant === 1) {
    base.walls.push(
      { x: 300, y: 420, w: 330, h: 56 },
      { x: 910, y: 180, w: 60, h: 280 },
      { x: 910, y: 1020, w: 60, h: 280 },
      { x: 1430, y: 300, w: 300, h: 56 },
      { x: 1430, y: 1220, w: 300, h: 56 },
      { x: 1930, y: 680, w: 70, h: 250 },
      { x: 540, y: 1180, w: 260, h: 54 },
    );
    base.bushes.push(
      { x: 120, y: 190, w: 220, h: 180 },
      { x: 1100, y: 520, w: 180, h: 140 },
      { x: 1100, y: 900, w: 180, h: 140 },
      { x: 1930, y: 160, w: 210, h: 160 },
      { x: 1920, y: 1210, w: 220, h: 150 },
    );
    base.water.push(
      { x: 660, y: 640, w: 230, h: 140 },
      { x: 1450, y: 700, w: 230, h: 140 },
    );
    base.bouncers.push(
      { id: "pad-1", x: 1200, y: 240, radius: 28 },
      { id: "pad-2", x: 1200, y: 1360, radius: 28 },
      { id: "pad-3", x: 1200, y: 800, radius: 32 },
    );
  } else {
    base.walls.push(
      { x: 250, y: 250, w: 70, h: 310 },
      { x: 250, y: 1020, w: 70, h: 310 },
      { x: 790, y: 330, w: 310, h: 54 },
      { x: 790, y: 1220, w: 310, h: 54 },
      { x: 1330, y: 300, w: 70, h: 330 },
      { x: 1330, y: 970, w: 70, h: 330 },
      { x: 1800, y: 700, w: 290, h: 56 },
    );
    base.bushes.push(
      { x: 530, y: 120, w: 210, h: 170 },
      { x: 530, y: 1310, w: 210, h: 170 },
      { x: 1030, y: 630, w: 190, h: 150 },
      { x: 1540, y: 110, w: 190, h: 150 },
      { x: 1540, y: 1330, w: 190, h: 150 },
      { x: 2050, y: 920, w: 180, h: 150 },
    );
    base.water.push(
      { x: 1080, y: 220, w: 220, h: 120 },
      { x: 1080, y: 1240, w: 220, h: 120 },
    );
    base.bouncers.push(
      { id: "pad-1", x: 1210, y: 790, radius: 30 },
      { id: "pad-2", x: 2110, y: 290, radius: 28 },
    );
  }
  return base;
}

function createKnockoutLayout(seed) {
  const width = 1960;
  const height = 1120;
  const variant = seed % 2;
  const base = {
    width,
    height,
    walls: [],
    bushes: [],
    water: [],
    bouncers: [],
    goals: [],
    playerSpawns: [
      [220, 330], [220, 560], [220, 790],
    ],
    enemySpawns: [
      [1740, 330], [1740, 560], [1740, 790],
    ],
  };

  if (variant === 0) {
    base.walls.push(
      { x: 540, y: 210, w: 72, h: 210 },
      { x: 540, y: 700, w: 72, h: 210 },
      { x: 930, y: 160, w: 110, h: 310 },
      { x: 930, y: 650, w: 110, h: 310 },
      { x: 1340, y: 240, w: 70, h: 220 },
      { x: 1340, y: 660, w: 70, h: 220 },
    );
    base.bushes.push(
      { x: 330, y: 180, w: 150, h: 120 },
      { x: 330, y: 820, w: 150, h: 120 },
      { x: 1480, y: 180, w: 150, h: 120 },
      { x: 1480, y: 820, w: 150, h: 120 },
      { x: 860, y: 490, w: 240, h: 120 },
    );
    base.water.push(
      { x: 700, y: 490, w: 110, h: 120 },
      { x: 1150, y: 490, w: 110, h: 120 },
    );
    base.bouncers.push(
      { id: "ko-pad-1", x: 980, y: 250, radius: 24 },
      { id: "ko-pad-2", x: 980, y: 870, radius: 24 },
    );
  } else {
    base.walls.push(
      { x: 510, y: 300, w: 220, h: 52 },
      { x: 510, y: 760, w: 220, h: 52 },
      { x: 1140, y: 300, w: 220, h: 52 },
      { x: 1140, y: 760, w: 220, h: 52 },
      { x: 930, y: 460, w: 110, h: 200 },
    );
    base.bushes.push(
      { x: 250, y: 480, w: 180, h: 120 },
      { x: 1530, y: 480, w: 180, h: 120 },
      { x: 760, y: 130, w: 160, h: 120 },
      { x: 1040, y: 870, w: 160, h: 120 },
    );
    base.water.push(
      { x: 865, y: 130, w: 230, h: 90 },
      { x: 865, y: 900, w: 230, h: 90 },
    );
    base.bouncers.push(
      { id: "ko-pad-1", x: 710, y: 560, radius: 24 },
      { id: "ko-pad-2", x: 1250, y: 560, radius: 24 },
    );
  }
  return base;
}

function createSoccerLayout(seed) {
  const width = 2000;
  const height = 1180;
  const variant = seed % 2;
  const goalHeight = 250;
  const base = {
    width,
    height,
    walls: [],
    bushes: [],
    water: [],
    bouncers: [],
    goals: [
      { team: "enemy", x: 18, y: height / 2 - goalHeight / 2, w: 42, h: goalHeight, depth: 34 },
      { team: "player", x: width - 60, y: height / 2 - goalHeight / 2, w: 42, h: goalHeight, depth: 34 },
    ],
    playerSpawns: [
      [340, 330], [340, 590], [340, 850],
    ],
    enemySpawns: [
      [1660, 330], [1660, 590], [1660, 850],
    ],
  };

  if (variant === 0) {
    base.walls.push(
      { x: 650, y: 160, w: 70, h: 220 },
      { x: 650, y: 800, w: 70, h: 220 },
      { x: 1280, y: 160, w: 70, h: 220 },
      { x: 1280, y: 800, w: 70, h: 220 },
    );
    base.bushes.push(
      { x: 180, y: 180, w: 130, h: 140 },
      { x: 180, y: 860, w: 130, h: 140 },
      { x: 1690, y: 180, w: 130, h: 140 },
      { x: 1690, y: 860, w: 130, h: 140 },
      { x: 905, y: 100, w: 190, h: 100 },
      { x: 905, y: 980, w: 190, h: 100 },
    );
    base.water.push(
      { x: 820, y: 320, w: 120, h: 110 },
      { x: 1060, y: 750, w: 120, h: 110 },
    );
    base.bouncers.push(
      { id: "soc-pad-1", x: 1000, y: 210, radius: 24 },
      { id: "soc-pad-2", x: 1000, y: 970, radius: 24 },
    );
  } else {
    base.walls.push(
      { x: 720, y: 260, w: 170, h: 52 },
      { x: 720, y: 860, w: 170, h: 52 },
      { x: 1110, y: 260, w: 170, h: 52 },
      { x: 1110, y: 860, w: 170, h: 52 },
    );
    base.bushes.push(
      { x: 250, y: 480, w: 150, h: 120 },
      { x: 1600, y: 480, w: 150, h: 120 },
      { x: 870, y: 120, w: 260, h: 80 },
      { x: 870, y: 980, w: 260, h: 80 },
    );
    base.water.push(
      { x: 520, y: 500, w: 120, h: 100 },
      { x: 1360, y: 500, w: 120, h: 100 },
    );
    base.bouncers.push(
      { id: "soc-pad-1", x: 810, y: 590, radius: 24 },
      { id: "soc-pad-2", x: 1190, y: 590, radius: 24 },
    );
  }
  return base;
}

function buildMapForMode(modeId, seed) {
  const theme = mapThemes[seed % mapThemes.length];
  const layout = modeId === "showdown"
    ? createShowdownLayout(seed)
    : modeId === "knockout"
      ? createKnockoutLayout(seed)
      : createSoccerLayout(seed);

  world.width = layout.width;
  world.height = layout.height;
  world.padding = 44;

  walls = layout.walls;
  bushes = layout.bushes;
  waterZones = layout.water;
  bouncers = layout.bouncers;
  currentMap = {
    name: theme.name,
    theme,
    goals: layout.goals,
    playerSpawns: layout.playerSpawns ?? [],
    enemySpawns: layout.enemySpawns ?? [],
    spawns: layout.spawns ?? [],
  };
  renderArenaTexture();
}

function statPowerLevel(defId) {
  return roster[defId]?.powerLevel ?? 1;
}

function makeUnit(def, options) {
  const powerLevel = options.powerLevel ?? 1;
  const damage = Math.round(def.damage * damageMultiplier(powerLevel) + (options.difficulty ?? 0) * 1.3);
  const maxHealth = Math.round(def.health + (options.difficulty ?? 0) * 9);
  return {
    id: options.id,
    team: options.team,
    isPlayer: options.isPlayer ?? false,
    def,
    x: options.x,
    y: options.y,
    radius: 18,
    spawnPoint: { x: options.x, y: options.y },
    speed: def.speed + (options.difficulty ?? 0) * 1.4,
    health: maxHealth,
    maxHealth,
    damage,
    reloadTime: Math.max(0.72, def.reload - (powerLevel - 1) * 0.01),
    range: def.range,
    ammo: maxAmmo,
    reload: 0,
    shotCooldown: 0,
    gadgetCooldown: 1.2 + Math.random() * 1.8,
    gadgetMax: 7.5,
    superCharge: options.isPlayer ? 0 : Math.random() * 26,
    superRate: def.id === "slash" ? 0.55 : 0.38,
    invulnerable: 0,
    aimAngle: options.team === "player" ? 0 : Math.PI,
    wander: Math.random() * Math.PI * 2,
    alive: true,
    placement: null,
    lastHit: 99,
    lastShot: 99,
    healRate: 4.8,
    hidden: false,
    stun: 0,
    freeze: 0,
    shield: 0,
    smokeClock: 0,
    bouncerId: null,
    bouncerTime: 0,
    air: null,
    moveCycle: Math.random() * Math.PI * 2,
    moveAmount: 0,
    powerLevel,
    goalSide: options.goalSide ?? (options.team === "player" ? "right" : "left"),
    respawnTimer: 0,
  };
}

function initRun() {
  syncCanvasSize();
  roster = {};
  brawlerDefs.forEach((def) => {
    roster[def.id] = {
      trophies: 0,
      coins: 0,
      unlocked: def.unlockCost === 0,
      powerLevel: 1,
    };
  });
  coinBank = 0;
  selectedBrawlerId = "bolt";
  selectedModeId = "showdown";
  round = 1;
  player = null;
  units = [];
  bullets = [];
  particles = [];
  walls = [];
  bushes = [];
  waterZones = [];
  bouncers = [];
  ball = null;
  followUnit = null;
  currentMap = null;
  matchState = null;
  camera.x = 0;
  camera.y = 0;
  buildProgressScreen("Arena Ready", "Choose your mode and brawler, then start the next match.");
}

function createShowdownUnits() {
  const selected = brawlerDefs.find((def) => def.id === selectedBrawlerId);
  const playerSpawn = safeSpawnFor(selected, world.width / 2, world.height / 2);
  player = makeUnit(selected, {
    id: "player",
    team: "player",
    isPlayer: true,
    x: playerSpawn.x,
    y: playerSpawn.y,
    powerLevel: statPowerLevel(selected.id),
  });
  units.push(player);

  currentMap.spawns.forEach((spawn, index) => {
    const def = brawlerDefs[(index + round) % brawlerDefs.length];
    const pos = safeSpawnFor(def, spawn[0], spawn[1]);
    units.push(makeUnit(def, {
      id: `enemy-${index}`,
      team: "enemy",
      x: pos.x,
      y: pos.y,
      difficulty: round * 0.6 + index * 0.12,
      powerLevel: clamp(1 + Math.floor((round + index) / 2), 1, 11),
    }));
  });
}

function createTeamUnits() {
  const playerTeam = [
    brawlerDefs.find((def) => def.id === selectedBrawlerId),
    brawlerDefs.find((def) => def.id === "patch") ?? brawlerDefs[1],
    brawlerDefs.find((def) => def.id === "atlas") ?? brawlerDefs[8],
  ];
  const enemyPool = ["slash", "rivet", "tide", "nova", "kira", "reed"]
    .map((id) => brawlerDefs.find((def) => def.id === id))
    .filter(Boolean);

  currentMap.playerSpawns.forEach((spawn, index) => {
    const def = playerTeam[index];
    const pos = safeSpawnFor(def, spawn[0], spawn[1]);
    const unit = makeUnit(def, {
      id: index === 0 ? "player" : `ally-${index}`,
      team: "player",
      isPlayer: index === 0,
      x: pos.x,
      y: pos.y,
      powerLevel: index === 0 ? statPowerLevel(def.id) : clamp(statPowerLevel(def.id) + round - 1, 1, 11),
      difficulty: index * 0.18 + round * 0.15,
      goalSide: "right",
    });
    if (index === 0) player = unit;
    units.push(unit);
  });

  currentMap.enemySpawns.forEach((spawn, index) => {
    const def = enemyPool[(round + index) % enemyPool.length];
    const pos = safeSpawnFor(def, spawn[0], spawn[1]);
    units.push(makeUnit(def, {
      id: `enemy-${index}`,
      team: "enemy",
      x: pos.x,
      y: pos.y,
      powerLevel: clamp(2 + round + index, 1, 11),
      difficulty: round * 0.5 + index * 0.25,
      goalSide: "left",
    }));
  });
}

function resetBall() {
  if (selectedModeId !== "soccer") {
    ball = null;
    return;
  }
  ball = {
    x: world.width / 2,
    y: world.height / 2,
    vx: 0,
    vy: 0,
    radius: 22,
    lastTouch: null,
  };
}

function startMatch() {
  syncCanvasSize();
  bullets = [];
  particles = [];
  units = [];
  roundCoinReward = 0;
  followUnit = null;
  transitionTimer = 0;
  gameState = "playing";
  progressScreen.classList.add("hidden");

  if (selectedModeId === "showdown") {
    matchState = {
      mode: "showdown",
      elapsed: 0,
      resolved: false,
      intermission: false,
    };
  } else if (selectedModeId === "knockout") {
    matchState = {
      mode: "knockout",
      elapsed: 0,
      roundIndex: 1,
      wins: { player: 0, enemy: 0 },
      resolved: false,
      intermission: false,
    };
  } else {
    matchState = {
      mode: "soccer",
      elapsed: 0,
      score: { player: 0, enemy: 0 },
      timer: 150,
      overtime: false,
      overtimeLeft: 60,
      resolved: false,
      intermission: false,
    };
  }

  setupBattlefield(true);
}

function setupBattlefield(isNewMatch = false) {
  syncCanvasSize();
  const seed = round + (matchState.roundIndex ?? 0) + (selectedModeId === "soccer" ? 2 : 0);
  buildMapForMode(selectedModeId, seed);
  bullets = [];
  particles = [];
  units = [];
  resetBall();
  matchState.elapsed = 0;
  matchState.resolved = false;
  matchState.intermission = false;
  messageTimer = 2;

  if (selectedModeId === "showdown") {
    createShowdownUnits();
    statusText.textContent = `Round ${round}: survive the smoke and finish in the top 4.`;
  } else if (selectedModeId === "knockout") {
    createTeamUnits();
    statusText.textContent = `Knockout round ${matchState.roundIndex}: first team to win two rounds takes the match.`;
  } else {
    createTeamUnits();
    statusText.textContent = isNewMatch
      ? "Brawl Soccer: score 2 goals before time runs out."
      : "Kickoff reset. First team to 2 goals wins.";
  }
  followUnit = player;
  updateCamera();
  updateHud();
}

function screenToWorld(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x, y, worldX: x + camera.x, worldY: y + camera.y };
}

function updateAmmo(unit, dt) {
  if (unit.ammo < maxAmmo) {
    unit.reload += dt;
    while (unit.reload >= unit.reloadTime && unit.ammo < maxAmmo) {
      unit.ammo += 1;
      unit.reload -= unit.reloadTime;
    }
  } else {
    unit.reload = 0;
  }
}

function updateAirborne(unit, dt) {
  if (!unit.air) return;
  unit.air.elapsed += dt;
  const t = clamp(unit.air.elapsed / unit.air.duration, 0, 1);
  unit.x = lerp(unit.air.startX, unit.air.endX, t);
  unit.y = lerp(unit.air.startY, unit.air.endY, t);
  if (t >= 1) {
    unit.air = null;
    unit.invulnerable = Math.max(unit.invulnerable, 0.15);
    bumpOutOfBlocked(unit);
  }
}

function updateBouncer(unit, dt) {
  if (!unit.alive || unit.air) return;
  const pad = bouncers.find((entry) => distance(unit, entry) <= entry.radius);
  if (!pad) {
    unit.bouncerId = null;
    unit.bouncerTime = 0;
    return;
  }
  if (unit.bouncerId !== pad.id) {
    unit.bouncerId = pad.id;
    unit.bouncerTime = 0;
  }
  unit.bouncerTime += dt;
  if (unit.bouncerTime >= bouncerChargeTime) {
    const inwardAngle = centerVector(unit) + (Math.random() - 0.5) * 1.2;
    launchUnit(unit, inwardAngle, 220 + Math.random() * 70, 0.72);
    unit.bouncerTime = 0;
    burst(unit.x, unit.y, "#fff2a5", 18, 2.2);
    if (unit === player) flashMessage("Bouncer launch!");
  }
}

function updateSmoke(unit, dt) {
  if (selectedModeId === "soccer") return;
  if (!unit.alive) return;
  const safe = safeZoneRect();
  const inside = rectContains({ x: safe.x + 6, y: safe.y + 6, w: safe.w - 12, h: safe.h - 12 }, unit);
  if (inside) {
    unit.smokeClock = 0;
    return;
  }
  unit.smokeClock += dt;
  if (unit.smokeClock >= 1) {
    unit.smokeClock -= 1;
    damageUnit(unit, smokeDamagePerSecond, null, true);
    if (unit === player) flashMessage("Move out of the smoke!");
  }
}

function updateTimers(unit, dt) {
  if (!unit.alive) return;
  updateAirborne(unit, dt);
  unit.shotCooldown = Math.max(0, unit.shotCooldown - dt);
  unit.gadgetCooldown = Math.max(0, unit.gadgetCooldown - dt);
  unit.invulnerable = Math.max(0, unit.invulnerable - dt);
  unit.stun = Math.max(0, unit.stun - dt);
  unit.freeze = Math.max(0, unit.freeze - dt);
  unit.shield = Math.max(0, unit.shield - dt);
  unit.lastHit += dt;
  unit.lastShot += dt;
  unit.hidden = isInBush(unit);
  updateAmmo(unit, dt);
  updateBouncer(unit, dt);
  updateSmoke(unit, dt);
  if (!unit.air && unit.health < unit.maxHealth && unit.lastHit >= 2.4 && unit.lastShot >= 1.8) {
    unit.health = clamp(unit.health + unit.healRate * dt, 0, unit.maxHealth);
  }
}

function respawnSoccerUnit(unit) {
  const spawn = safeSpawnFor(unit.def, unit.spawnPoint.x, unit.spawnPoint.y);
  unit.x = spawn.x;
  unit.y = spawn.y;
  unit.alive = true;
  unit.health = unit.maxHealth;
  unit.ammo = maxAmmo;
  unit.reload = 0;
  unit.shotCooldown = 0;
  unit.invulnerable = 1;
  unit.stun = 0;
  unit.freeze = 0;
  unit.shield = 0;
  unit.air = null;
  unit.respawnTimer = 0;
  unit.bouncerId = null;
  unit.bouncerTime = 0;
  unit.smokeClock = 0;
  unit.hidden = false;
  unit.lastHit = 99;
  unit.lastShot = 99;
  burst(unit.x, unit.y, "#f5f6f0", 18, 2);
}

function updateRespawns(dt) {
  if (selectedModeId !== "soccer" || gameState !== "playing" || !matchState || matchState.resolved) return;
  units.forEach((unit) => {
    if (unit.alive || unit.respawnTimer <= 0) return;
    unit.respawnTimer = Math.max(0, unit.respawnTimer - dt);
    if (unit.respawnTimer <= 0) {
      respawnSoccerUnit(unit);
      if (unit === player) flashMessage("Back in!");
    }
  });
}

function updatePlayer(dt) {
  if (!player || !player.alive) return;
  updateTimers(player, dt);
  let dx = 0;
  let dy = 0;
  if (keys.has("w")) dy -= 1;
  if (keys.has("s")) dy += 1;
  if (keys.has("a")) dx -= 1;
  if (keys.has("d")) dx += 1;
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    const moveX = (dx / length) * player.speed * dt;
    const moveY = (dy / length) * player.speed * dt;
    moveUnit(player, moveX, moveY);
    player.moveCycle += dt * 8.5;
    player.moveAmount = 1;
  } else {
    player.moveAmount = 0;
  }
  player.aimAngle = angleTo(player, { x: mouse.worldX, y: mouse.worldY });
}

function aiObjective(unit) {
  const enemy = nearestEnemy(unit);
  if (selectedModeId === "soccer" && ball) {
    const ballDistance = distance(unit, ball);
    if (ballDistance < 250 || !enemy) return { type: "ball", target: ball };
  }
  if (enemy) return { type: "enemy", target: enemy };
  const searchTarget = nearestSearchTarget(unit);
  if (searchTarget) return { type: "search", target: searchTarget };
  return { type: "wander", target: null };
}

function maybeUseGadget(unit, objective) {
  if (unit.gadgetCooldown > 0 || !unit.alive) return;
  if (unit.def.gadgetType === "protection" && unit.health < unit.maxHealth * 0.58) useGadget(unit);
  if (unit.def.gadgetType === "charge" && unit.superCharge < 70 && Math.random() < 0.01) useGadget(unit);
  if ((unit.def.gadgetType === "freeze" || unit.def.gadgetType === "stun") && objective.target && distance(unit, objective.target) < 170) useGadget(unit);
  if (unit.def.gadgetType === "jump" && objective.target && distance(unit, objective.target) > unit.range * 0.8 && Math.random() < 0.015) useGadget(unit);
}

function updateAi(unit, dt) {
  if (!unit.alive) return;
  updateTimers(unit, dt);
  const objective = aiObjective(unit);
  unit.wander += dt * 1.4;

  if (objective.type === "wander") {
    moveUnit(unit, Math.cos(unit.wander) * unit.speed * 0.35 * dt, Math.sin(unit.wander) * unit.speed * 0.35 * dt);
    unit.moveCycle += dt * 4;
    unit.moveAmount = 0.4;
    return;
  }

  const target = objective.target;
  const d = distance(unit, target);
  unit.aimAngle = angleTo(unit, target);

  if (selectedModeId === "soccer" && ball && d < 54 && target === ball) {
    const goalCenter = unit.team === "player"
      ? { x: world.width - 20, y: world.height / 2 }
      : { x: 20, y: world.height / 2 };
    if (Math.random() < 0.045) {
      kickBall(unit, goalCenter, 1.1);
    }
  }

  let moveAngle = unit.aimAngle;
  if (objective.type === "enemy") {
    if (d < Math.max(120, unit.range * 0.28)) moveAngle += Math.PI;
    if (d >= 180 && d <= unit.range * 0.72) moveAngle += Math.sin(unit.wander) * 0.65;
    if (d < unit.range && unit.ammo > 0 && unit.shotCooldown <= 0 && Math.random() < 0.08) {
      tryShoot(unit, target);
    }
    if (unit.superCharge >= 100 && d < unit.range * 1.1 && Math.random() < 0.02) {
      useSuper(unit, target);
    }
  }
  if (objective.type === "search") {
    moveAngle += Math.sin(unit.wander) * 0.28;
    if (d < 165 && unit.ammo > 0 && unit.shotCooldown <= 0 && Math.random() < 0.04) {
      tryShoot(unit, target);
    }
  }

  maybeUseGadget(unit, objective);
  moveUnit(unit, Math.cos(moveAngle) * unit.speed * dt, Math.sin(moveAngle) * unit.speed * dt);
  unit.moveCycle += dt * 8.2;
  unit.moveAmount = 1;
}

function launchUnit(unit, angle, distanceAmount, duration = 0.7) {
  const targetX = clamp(unit.x + Math.cos(angle) * distanceAmount, world.padding, world.width - world.padding);
  const targetY = clamp(unit.y + Math.sin(angle) * distanceAmount, world.padding, world.height - world.padding);
  let endX = targetX;
  let endY = targetY;

  for (let step = 1; step <= 8; step += 1) {
    const probe = {
      x: lerp(targetX, unit.x, step / 8),
      y: lerp(targetY, unit.y, step / 8),
      radius: unit.radius,
    };
    if (!blockedTerrain(unit).some((rect) => circleRectHit(probe, rect))) {
      endX = probe.x;
      endY = probe.y;
      break;
    }
  }

  unit.air = {
    startX: unit.x,
    startY: unit.y,
    endX,
    endY,
    duration,
    elapsed: 0,
    height: 64,
  };
  unit.invulnerable = Math.max(unit.invulnerable, duration * 0.5);
}

function burst(x, y, color, count, speedScale = 1.8) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (35 + Math.random() * 105) * speedScale;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.3 + Math.random() * 0.35,
      maxLife: 0.65,
      color,
    });
  }
}

function shoot(source, angle, options = {}) {
  if (!source.alive || source.air) return;
  source.lastShot = 0;
  bullets.push({
    x: source.x + Math.cos(angle) * (source.radius + 12),
    y: source.y + Math.sin(angle) * (source.radius + 12),
    vx: Math.cos(angle) * (options.speed ?? 610),
    vy: Math.sin(angle) * (options.speed ?? 610),
    radius: options.radius ?? 5,
    damage: options.damage ?? source.damage,
    rangeLeft: options.range ?? source.range,
    owner: source,
    pierce: options.pierce ?? 0,
    color: options.color ?? (source.team === "player" ? "#f0c94f" : "#ff8b72"),
    slow: options.slow ?? 0,
    stun: options.stun ?? 0,
  });
}

function swordArc(source, angle, options = {}) {
  const range = options.range ?? source.range;
  const arc = options.arc ?? 0.82;
  const damage = options.damage ?? source.damage;
  source.lastShot = 0;
  enemiesOf(source).forEach((target) => {
    if (!target.alive || distance(source, target) > range + target.radius || !hasLineOfSight(source, target)) return;
    const diff = Math.abs(Math.atan2(Math.sin(angleTo(source, target) - angle), Math.cos(angleTo(source, target) - angle)));
    if (diff > arc / 2) return;
    damageUnit(target, damage, source);
    if (options.stun) target.stun = Math.max(target.stun, options.stun);
    const push = angleTo(source, target);
    moveUnit(target, Math.cos(push) * 28, Math.sin(push) * 28);
  });
  burst(source.x + Math.cos(angle) * range * 0.45, source.y + Math.sin(angle) * range * 0.45, source.def.accent, 16, 2.2);
}

function kickBall(unit, targetPoint, power = 1) {
  if (!ball || distance(unit, ball) > unit.radius + ball.radius + 20) return false;
  const angle = angleTo(unit, targetPoint);
  ball.vx = Math.cos(angle) * 520 * power;
  ball.vy = Math.sin(angle) * 520 * power;
  ball.lastTouch = unit.team;
  burst(ball.x, ball.y, "#fff4cc", 10, 1.7);
  return true;
}

function tryShoot(unit, targetPoint) {
  if (gameState !== "playing" || !unit.alive || unit.ammo < 1 || unit.shotCooldown > 0 || unit.stun > 0 || unit.air) return false;
  if (selectedModeId === "soccer" && kickBall(unit, targetPoint, unit.isPlayer ? 1.24 : 1.08)) {
    unit.shotCooldown = 0.18;
    unit.lastShot = 0;
    unit.aimAngle = angleTo(unit, targetPoint);
    return true;
  }

  const angle = angleTo(unit, targetPoint);
  unit.ammo -= 1;
  unit.reload = Math.max(unit.reload, 0.01);
  unit.shotCooldown = 0.18;
  unit.aimAngle = angle;

  switch (unit.def.id) {
    case "slash":
      swordArc(unit, angle);
      break;
    case "patch":
      [-0.09, 0.09].forEach((spread) => shoot(unit, angle + spread, {
        damage: unit.damage * 0.76,
        radius: 4,
        speed: 560,
        range: unit.range * 0.92,
        color: unit.def.accent,
      }));
      break;
    case "rivet":
      shoot(unit, angle, {
        damage: unit.damage + 8,
        radius: 10,
        speed: 520,
        range: unit.range,
        color: unit.def.accent,
      });
      break;
    case "kira":
      [-0.13, 0.13].forEach((spread) => shoot(unit, angle + spread, {
        damage: unit.damage,
        radius: 4,
        speed: 760,
        range: unit.range,
        color: "#9efff2",
      }));
      break;
    case "reed":
      shoot(unit, angle, {
        damage: unit.damage,
        radius: 5,
        speed: 580,
        range: unit.range,
        color: "#eff8b2",
        slow: 0.8,
      });
      break;
    case "tide":
      shoot(unit, angle, {
        damage: unit.damage,
        radius: 6,
        speed: 620,
        range: unit.range,
        color: "#dff7ff",
        slow: 1.1,
      });
      break;
    default:
      shoot(unit, angle);
      break;
  }

  burst(unit.x, unit.y, unit.def.color, 6);
  updateHud();
  return true;
}

function applyAreaStatus(source, radius, fn) {
  enemiesOf(source).forEach((target) => {
    if (distance(source, target) > radius || !hasLineOfSight(source, target)) return;
    fn(target);
  });
}

function useGadget(unit = player) {
  if (gameState !== "playing" || !unit || !unit.alive || unit.gadgetCooldown > 0 || unit.air) return;
  unit.gadgetCooldown = unit.gadgetMax;
  unit.lastShot = 0;

  switch (unit.def.gadgetType) {
    case "stun":
      applyAreaStatus(unit, 155, (target) => {
        target.stun = Math.max(target.stun, 1.1);
        damageUnit(target, Math.round(unit.damage * 0.35), unit);
      });
      burst(unit.x, unit.y, "#fff3c2", 26, 2.2);
      break;
    case "freeze":
      applyAreaStatus(unit, 170, (target) => {
        target.freeze = Math.max(target.freeze, 1.6);
        damageUnit(target, Math.round(unit.damage * 0.28), unit);
      });
      burst(unit.x, unit.y, "#baf1ff", 28, 2.4);
      break;
    case "jump":
      launchUnit(unit, unit.aimAngle || centerVector(unit), 260, 0.72);
      burst(unit.x, unit.y, "#ffe3a8", 20, 2.1);
      break;
    case "charge":
      unit.superCharge = clamp(unit.superCharge + 45, 0, 100);
      unit.ammo = clamp(unit.ammo + 1, 0, maxAmmo);
      burst(unit.x, unit.y, "#efe3ff", 22, 2.0);
      break;
    default:
      unit.shield = Math.max(unit.shield, 2.1);
      unit.health = clamp(unit.health + 12, 0, unit.maxHealth);
      burst(unit.x, unit.y, "#d6ffd6", 24, 1.8);
      break;
  }

  if (unit === player) flashMessage(`${unit.def.gadgetName}!`);
  updateHud();
}

function useSuper(unit = player, target = null) {
  if (gameState !== "playing" || !unit || !unit.alive || unit.superCharge < 100 || unit.stun > 0 || unit.air) return;
  if (selectedModeId === "soccer" && ball && distance(unit, ball) <= unit.radius + ball.radius + 28) {
    unit.superCharge = 0;
    unit.lastShot = 0;
    const targetPoint = target ?? { x: mouse.worldX, y: mouse.worldY };
    kickBall(unit, targetPoint, unit.isPlayer ? 1.95 : 1.65);
    unit.shotCooldown = 0.22;
    unit.aimAngle = angleTo(unit, targetPoint);
    if (unit === player) flashMessage(`${unit.def.superName} boot!`);
    updateHud();
    return;
  }

  unit.superCharge = 0;
  unit.lastShot = 0;
  const baseAngle = target ? angleTo(unit, target) : unit.aimAngle;

  switch (unit.def.superType) {
    case "beam":
      shoot(unit, baseAngle, {
        damage: unit.damage + 18,
        radius: 9,
        speed: 860,
        range: unit.range + 340,
        pierce: 4,
        color: "#e4dbff",
      });
      break;
    case "whirlwind":
      for (let i = 0; i < 4; i += 1) {
        swordArc(unit, baseAngle + i * (Math.PI / 2), {
          damage: unit.damage + 11,
          range: unit.range + 42,
          arc: 1.18,
          stun: 0.25,
        });
      }
      break;
    case "shell":
      shoot(unit, baseAngle, {
        damage: unit.damage + 34,
        radius: 15,
        speed: 560,
        range: unit.range + 190,
        pierce: 2,
        color: "#ffe08e",
      });
      break;
    case "fan":
      for (let i = 0; i < 9; i += 1) {
        shoot(unit, baseAngle + (i - 4) * 0.18, {
          damage: unit.damage + 6,
          radius: 5,
          speed: 820,
          range: unit.range + 140,
          pierce: 1,
          color: "#9efff2",
        });
      }
      break;
    case "root":
      for (let i = 0; i < 8; i += 1) {
        shoot(unit, baseAngle + i * (Math.PI / 4), {
          damage: unit.damage + 4,
          radius: 5,
          speed: 640,
          range: unit.range * 0.85,
          color: "#eff8b2",
          slow: 1.5,
        });
      }
      break;
    case "wave":
      launchUnit(unit, baseAngle, 170, 0.48);
      applyAreaStatus(unit, 165, (enemy) => {
        damageUnit(enemy, unit.damage + 8, unit);
        enemy.freeze = Math.max(enemy.freeze, 1.1);
      });
      burst(unit.x, unit.y, "#dff7ff", 28, 2.4);
      break;
    case "drone":
      for (let i = -1; i <= 1; i += 1) {
        shoot(unit, baseAngle + i * 0.16, {
          damage: unit.damage + 14,
          radius: 8,
          speed: 700,
          range: unit.range + 220,
          pierce: 1,
          color: "#ffe38d",
        });
      }
      break;
    case "spray":
      for (let i = 0; i < 7; i += 1) {
        shoot(unit, baseAngle + (i - 3) * 0.18, {
          damage: unit.damage + 8,
          radius: 6,
          speed: 640,
          range: unit.range + 90,
          pierce: 1,
          color: "#d8f3a6",
        });
      }
      break;
    default:
      for (let i = 0; i < 5; i += 1) {
        shoot(unit, baseAngle + (i - 2) * 0.12, {
          damage: unit.damage + 10,
          radius: 7,
          speed: 720,
          range: unit.range + 120,
          pierce: 1,
          color: unit.team === "player" ? "#87d5ff" : "#ffc067",
        });
      }
      break;
  }

  burst(unit.x, unit.y, "#87d5ff", 24, 2.4);
  if (unit === player) flashMessage(unit.def.superName);
  updateHud();
}

function damageUnit(target, amount, source, fromSmoke = false) {
  if (!target.alive || target.invulnerable > 0) return;
  const shieldScale = target.shield > 0 ? 0.55 : 1;
  target.health = clamp(target.health - amount * shieldScale, 0, target.maxHealth);
  target.lastHit = 0;
  target.invulnerable = fromSmoke ? 0 : 0.08;
  burst(target.x, target.y, fromSmoke ? "#c9ff6b" : "#ffffff", 6);

  if (source && source.alive) {
    source.superCharge = clamp(source.superCharge + amount * source.superRate, 0, 100);
  }

  if (target.health <= 0) eliminate(target, source);
}

function aliveTeams() {
  return {
    player: units.some((unit) => unit.alive && unit.team === "player"),
    enemy: units.some((unit) => unit.alive && unit.team === "enemy"),
  };
}

function applyMatchTrophies(delta) {
  roster[selectedBrawlerId].trophies = Math.max(0, roster[selectedBrawlerId].trophies + delta);
}

function placementCoinReward(rank) {
  if (rank === 1) return 12;
  if (rank === 2) return 9;
  if (rank === 3) return 7;
  if (rank === 4) return 5;
  return 0;
}

function trophyDelta(rank) {
  if (rank === 1) return 12;
  if (rank === 2) return 10;
  if (rank === 3) return 8;
  if (rank === 4) return 6;
  return -4;
}

function endMatch(title, summary, trophyDeltaValue, coinReward) {
  if (gameState === "matchOver") return;
  gameState = "matchOver";
  mouse.aiming = false;
  roundCoinReward += coinReward;
  coinBank += coinReward;
  roster[selectedBrawlerId].coins += coinReward;
  applyMatchTrophies(trophyDeltaValue);
  statusText.textContent = summary;
  setTimeout(() => {
    buildProgressScreen(title, summary);
  }, 650);
  updateHud();
}

function resolveShowdown(source) {
  if (matchState.resolved) return;
  matchState.resolved = true;
  const delta = trophyDelta(playerRank);
  const placementCoins = placementCoinReward(playerRank);
  const topText = playerRank <= 4 ? `Top ${playerRank}!` : `Placed ${playerRank}th`;
  endMatch(
    topText,
    `${topText} ${delta >= 0 ? "+" : ""}${delta} trophies, +${roundCoinReward + placementCoins} coins.`,
    delta,
    placementCoins,
  );
}

function resolveKnockoutRound(winner) {
  if (matchState.resolved || matchState.intermission) return;
  matchState.wins[winner] += 1;
  flashMessage(winner === "player" ? "Round won!" : "Round lost!");

  if (matchState.wins[winner] >= 2) {
    matchState.resolved = true;
    const win = winner === "player";
    const trophyChange = win ? 10 : -5;
    const coins = win ? 10 : 4;
    endMatch(
      win ? "Knockout Victory" : "Knockout Defeat",
      `${matchState.wins.player}-${matchState.wins.enemy} final. ${trophyChange >= 0 ? "+" : ""}${trophyChange} trophies, +${roundCoinReward + coins} coins.`,
      trophyChange,
      coins,
    );
    return;
  }

  matchState.intermission = true;
  transitionTimer = 1.4;
}

function resolveSoccerMatch(result) {
  if (matchState.resolved) return;
  matchState.resolved = true;
  if (result === "tie") {
    endMatch(
      "Full Time Draw",
      `${matchState.score.player}-${matchState.score.enemy}. Match ends in a tie, so no trophies or rewards change hands.`,
      0,
      0,
    );
    return;
  }
  const win = result === "player";
  const trophyChange = win ? 10 : -5;
  const coins = win ? 10 : 4;
  endMatch(
    win ? "Brawl Soccer Victory" : "Brawl Soccer Defeat",
    `${matchState.score.player}-${matchState.score.enemy} final. ${trophyChange >= 0 ? "+" : ""}${trophyChange} trophies, +${roundCoinReward + coins} coins.`,
    trophyChange,
    coins,
  );
}

function eliminate(unit, source = null) {
  if (!unit.alive) return;
  unit.alive = false;
  unit.placement = livingUnits().length + 1;
  unit.air = null;
  unit.respawnTimer = 0;
  burst(unit.x, unit.y, unit.def.color, 30, 2.8);

  if (unit.team === "enemy" && source === player) {
    const reward = 3;
    roundCoinReward += reward;
    coinBank += reward;
    roster[selectedBrawlerId].coins += reward;
    flashMessage(`${unit.def.name} defeated +${reward} coins`);
  }

  if (selectedModeId === "showdown") {
    if (unit === player) {
      playerRank = unit.placement;
      resolveShowdown(source);
      return;
    }
    if (livingUnits().length === 1 && player.alive) {
      playerRank = 1;
      resolveShowdown(player);
    }
    return;
  }

  if (selectedModeId === "soccer") {
    unit.respawnTimer = soccerRespawnTime;
    if (unit === player) flashMessage("Respawning in 5...");
    return;
  }

  if (unit === player) flashMessage("You are out, your team is still fighting.");
  const teams = aliveTeams();
  if (!teams.player) resolveKnockoutOrSoccer("enemy");
  else if (!teams.enemy) resolveKnockoutOrSoccer("player");
}

function resolveKnockoutOrSoccer(winner) {
  if (selectedModeId === "knockout") {
    resolveKnockoutRound(winner);
  } else if (selectedModeId === "soccer") {
    resolveSoccerMatch(winner);
  }
}

function updateBullets(dt) {
  bullets.forEach((bullet) => {
    const prev = { x: bullet.x, y: bullet.y };
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    const traveled = distance(prev, bullet);
    bullet.rangeLeft -= traveled;

    if (walls.some((wall) => segmentIntersectsRect(prev, bullet, wall))) {
      bullet.rangeLeft = 0;
      burst(bullet.x, bullet.y, "#c9ced6", 5);
      return;
    }

    enemiesOf(bullet.owner).forEach((target) => {
      if (!target.alive || bullet.rangeLeft <= 0 || distance(bullet, target) > bullet.radius + target.radius) return;
      damageUnit(target, bullet.damage, bullet.owner);
      if (bullet.slow) target.freeze = Math.max(target.freeze, bullet.slow);
      if (bullet.stun) target.stun = Math.max(target.stun, bullet.stun);
      bullet.pierce -= 1;
      if (bullet.pierce < 0) bullet.rangeLeft = 0;
    });
  });

  bullets = bullets.filter((bullet) => (
    bullet.rangeLeft > 0 &&
    bullet.x > -80 &&
    bullet.x < world.width + 80 &&
    bullet.y > -80 &&
    bullet.y < world.height + 80
  ));
}

function updateBall(dt) {
  if (!ball) return;
  const prevX = ball.x;
  const prevY = ball.y;
  const leftGoal = currentMap.goals.find((goal) => goal.team === "enemy");
  const rightGoal = currentMap.goals.find((goal) => goal.team === "player");
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= 0.992;
  ball.vy *= 0.992;

  if (ball.y < ball.radius || ball.y > world.height - ball.radius) {
    ball.y = clamp(ball.y, ball.radius, world.height - ball.radius);
    ball.vy *= -0.8;
  }

  const withinLeftGoalLane = leftGoal && ball.y >= leftGoal.y && ball.y <= leftGoal.y + leftGoal.h;
  const withinRightGoalLane = rightGoal && ball.y >= rightGoal.y && ball.y <= rightGoal.y + rightGoal.h;
  if (ball.x < ball.radius && !withinLeftGoalLane) {
    ball.x = ball.radius;
    ball.vx = Math.abs(ball.vx) * 0.82;
  }
  if (ball.x > world.width - ball.radius && !withinRightGoalLane) {
    ball.x = world.width - ball.radius;
    ball.vx = -Math.abs(ball.vx) * 0.82;
  }

  const probe = { x: ball.x, y: ball.y, radius: ball.radius };
  walls.forEach((wall) => {
    if (!circleRectHit(probe, wall)) return;
    const closestX = clamp(ball.x, wall.x, wall.x + wall.w);
    const closestY = clamp(ball.y, wall.y, wall.y + wall.h);
    const dx = ball.x - closestX || (prevX < wall.x ? -1 : 1);
    const dy = ball.y - closestY || (prevY < wall.y ? -1 : 1);
    const dist = Math.hypot(dx, dy) || 1;
    const overlap = ball.radius - dist + 1;
    const normalX = dx / dist;
    const normalY = dy / dist;
    ball.x += normalX * overlap;
    ball.y += normalY * overlap;

    if (Math.abs(normalX) > Math.abs(normalY)) {
      ball.vx = -ball.vx * 0.88;
      ball.vy *= 0.94;
    } else {
      ball.vy = -ball.vy * 0.88;
      ball.vx *= 0.94;
    }
  });

  livingUnits().forEach((unit) => {
    if (unit.air) return;
    const minDistance = unit.radius + ball.radius + 2;
    const d = distance(unit, ball);
    if (d > minDistance) return;
    const angle = angleTo(unit, ball);
    ball.x = unit.x + Math.cos(angle) * minDistance;
    ball.y = unit.y + Math.sin(angle) * minDistance;
    ball.vx += Math.cos(unit.aimAngle) * 28;
    ball.vy += Math.sin(unit.aimAngle) * 28;
    ball.lastTouch = unit.team;
  });

  const goal = currentMap.goals.find((entry) => rectContains(entry, ball));
  if (goal) {
    const scorer = goal.team === "player" ? "enemy" : "player";
    matchState.score[scorer] += 1;
    burst(ball.x, ball.y, "#fff0af", 26, 2.6);
    flashMessage(scorer === "player" ? "Goal!" : "They scored!");

    if (matchState.overtime) {
      resolveSoccerMatch(scorer);
      return;
    }

    if (matchState.score.player >= 2 || matchState.score.enemy >= 2) {
      resolveSoccerMatch(matchState.score.player > matchState.score.enemy ? "player" : "enemy");
      return;
    }

    ball = null;
    matchState.intermission = true;
    transitionTimer = 1.2;
  }
}

function updateParticles(dt) {
  particles.forEach((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.92;
    particle.vy *= 0.92;
    particle.life -= dt;
  });
  particles = particles.filter((particle) => particle.life > 0);
}

function focusUnit() {
  if (player?.alive) return player;
  return livingUnits().find((unit) => unit.team === "player") ?? livingUnits()[0] ?? player;
}

function safeZoneRect() {
  const elapsed = matchState?.elapsed ?? 0;
  const startDelay = selectedModeId === "soccer" ? 30 : selectedModeId === "knockout" ? 14 : 18;
  const shrinkRate = selectedModeId === "showdown" ? 7 : 5.2;
  const maxMargin = Math.min(world.width, world.height) * (selectedModeId === "showdown" ? 0.28 : 0.18);
  const margin = clamp(Math.max(0, elapsed - startDelay) * shrinkRate, 0, maxMargin);
  return {
    x: 24 + margin,
    y: 24 + margin,
    w: world.width - (48 + margin * 2),
    h: world.height - (48 + margin * 2),
  };
}

function updateMatchTimer(dt) {
  if (!matchState) return;
  matchState.elapsed += dt;

  if (selectedModeId === "soccer" && !matchState.resolved) {
    if (!matchState.overtime) {
      matchState.timer = Math.max(0, matchState.timer - dt);
      if (matchState.timer <= 0) {
        if (matchState.score.player === matchState.score.enemy) {
          matchState.overtime = true;
          flashMessage("Overtime! Sudden death.");
        } else {
          resolveSoccerMatch(matchState.score.player > matchState.score.enemy ? "player" : "enemy");
        }
      }
    } else {
      matchState.overtimeLeft = Math.max(0, matchState.overtimeLeft - dt);
      if (matchState.overtimeLeft <= 0 && !matchState.resolved) resolveSoccerMatch("tie");
    }
  }

  if (transitionTimer > 0) {
    transitionTimer -= dt;
    if (transitionTimer <= 0 && selectedModeId === "knockout" && matchState.intermission && !matchState.resolved) {
      matchState.intermission = false;
      matchState.roundIndex += 1;
      setupBattlefield(false);
    } else if (transitionTimer <= 0 && selectedModeId === "soccer" && matchState.intermission && !matchState.resolved) {
      matchState.intermission = false;
      const saved = { ...matchState };
      setupBattlefield(false);
      matchState.score = saved.score;
      matchState.timer = saved.timer;
      matchState.overtime = saved.overtime;
      matchState.overtimeLeft = saved.overtimeLeft;
    }
  }
}

function update(dt) {
  if (gameState === "playing") {
    updateRespawns(dt);
    updateMatchTimer(dt);
    updatePlayer(dt);
    units.filter((unit) => unit !== player).forEach((unit) => updateAi(unit, dt));
    updateBullets(dt);
    updateBall(dt);
  }
  updateParticles(dt);

  if (messageTimer > 0) {
    messageTimer -= dt;
    if (messageTimer <= 0 && gameState === "playing") {
      if (selectedModeId === "showdown") {
        statusText.textContent = `Round ${round}: survive the smoke and finish in the top 4.`;
      } else if (selectedModeId === "knockout") {
        statusText.textContent = `Knockout round ${matchState.roundIndex}: first team to win two rounds takes the match.`;
      } else {
        statusText.textContent = matchState.overtime
          ? "Overtime: next goal wins."
          : "Brawl Soccer: score 2 goals before time runs out.";
      }
    }
  }

  updateCamera();
  updateHud();
}

function updateCamera() {
  const focus = focusUnit();
  if (!focus) return;
  followUnit = focus;
  camera.x = clamp(focus.x - viewport.width / 2, 0, Math.max(0, world.width - viewport.width));
  camera.y = clamp(focus.y - viewport.height / 2, 0, Math.max(0, world.height - viewport.height));
  mouse.worldX = mouse.x + camera.x;
  mouse.worldY = mouse.y + camera.y;
}

function worldToScreen(point) {
  return { x: point.x - camera.x, y: point.y - camera.y };
}

function drawArena() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!arenaTexture) {
    ctx.fillStyle = "#111714";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (arenaTexture) {
    ctx.drawImage(
      arenaTexture,
      camera.x,
      camera.y,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  }
  drawSmokeOverlay();
}

function drawSmokeOverlay() {
  if (!currentMap || selectedModeId === "soccer") return;
  const safe = safeZoneRect();
  const smokeColor = currentMap.theme.smoke;
  ctx.save();
  ctx.fillStyle = smokeColor;

  const smokeRects = [
    { x: 0, y: 0, w: world.width, h: safe.y },
    { x: 0, y: safe.y, w: safe.x, h: safe.h },
    { x: safe.x + safe.w, y: safe.y, w: world.width - (safe.x + safe.w), h: safe.h },
    { x: 0, y: safe.y + safe.h, w: world.width, h: world.height - (safe.y + safe.h) },
  ];

  ctx.translate(-camera.x, -camera.y);
  smokeRects.forEach((rect) => {
    if (rect.w <= 0 || rect.h <= 0) return;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    for (let i = 0; i < 24; i += 1) {
      const x = rect.x + bushNoise(rect.x * 0.1 + i * 7.3) * rect.w;
      const y = rect.y + bushNoise(rect.y * 0.1 + i * 5.9) * rect.h;
      ctx.fillStyle = "rgba(168, 221, 86, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x, y, 52, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = smokeColor;
    }
    for (let i = 0; i < 8; i += 1) {
      const skullX = rect.x + bushNoise(rect.x * 0.06 + i * 8.4 + 12) * rect.w;
      const skullY = rect.y + bushNoise(rect.y * 0.08 + i * 6.7 + 4) * rect.h;
      drawSmokeSkull(skullX, skullY, 0.5 + bushNoise(i * 5.3 + rect.x) * 0.35);
    }
  });

  ctx.strokeStyle = "rgba(194, 239, 99, 0.82)";
  ctx.lineWidth = 5;
  ctx.strokeRect(safe.x, safe.y, safe.w, safe.h);
  ctx.restore();
}

function drawSmokeSkull(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(72, 103, 28, 0.22)";
  ctx.beginPath();
  ctx.arc(0, -3, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, 4, 12, 7);
  ctx.fillStyle = "rgba(47, 63, 18, 0.2)";
  ctx.beginPath();
  ctx.arc(-3, -4, 2.2, 0, Math.PI * 2);
  ctx.arc(3, -4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(-2, 3);
  ctx.lineTo(2, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRespawnOverlay() {
  if (selectedModeId !== "soccer" || gameState !== "playing" || !player || player.alive || player.respawnTimer <= 0) return;
  ctx.fillStyle = "rgba(7, 10, 12, 0.58)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f1e7";
  ctx.font = "900 30px Trebuchet MS";
  ctx.fillText(`Respawning in ${Math.ceil(player.respawnTimer)}...`, canvas.width / 2, canvas.height / 2);
}

function airborneOffset(unit) {
  if (!unit.air) return 0;
  const t = clamp(unit.air.elapsed / unit.air.duration, 0, 1);
  return Math.sin(t * Math.PI) * unit.air.height;
}

function drawLegs(unit, bob) {
  const swing = Math.sin(unit.moveCycle) * 8 * unit.moveAmount;
  const lift = Math.cos(unit.moveCycle * 2) * 2 * unit.moveAmount;
  ctx.strokeStyle = unit.def.species === "robot" ? "#e2dccf" : "#32261d";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-6, 10 + bob);
  ctx.lineTo(-6 + swing, 24 + lift + bob);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(6, 10 + bob);
  ctx.lineTo(6 - swing, 24 - lift + bob);
  ctx.stroke();
}

function drawTorso(unit, bob) {
  ctx.fillStyle = unit.def.color;
  ctx.strokeStyle = "#151920";
  ctx.lineWidth = 3;
  if (unit.def.species === "robot") {
    ctx.beginPath();
    ctx.roundRect(-13, -10 + bob, 26, 28, 7);
    ctx.fill();
    ctx.stroke();
  } else if (unit.def.species === "plant") {
    ctx.beginPath();
    ctx.moveTo(0, -14 + bob);
    ctx.quadraticCurveTo(16, -6 + bob, 14, 15 + bob);
    ctx.quadraticCurveTo(0, 22 + bob, -14, 15 + bob);
    ctx.quadraticCurveTo(-16, -6 + bob, 0, -14 + bob);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(-12, -12 + bob, 24, 30, 10);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = unit.def.accent;
  ctx.fillRect(-10, 2 + bob, 20, 5);
}

function drawHead(unit, bob) {
  ctx.fillStyle = unit.def.species === "robot" ? "#c9cfd5" : unit.def.species === "plant" ? "#7c9f59" : "#f3d7c0";
  ctx.strokeStyle = "#151920";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -17 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (unit.def.face === "visor") {
    ctx.fillStyle = "#0c1418";
    ctx.fillRect(-8, -21 + bob, 16, 6);
  } else if (unit.def.face === "glow") {
    ctx.fillStyle = unit.def.accent;
    ctx.beginPath();
    ctx.arc(-4, -19 + bob, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -19 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = unit.def.face === "mask" ? unit.def.accent : "#151920";
    ctx.fillRect(-8, -20 + bob, 16, 6);
  }
}

function drawWeapon(unit, bob) {
  ctx.save();
  ctx.rotate(unit.aimAngle);
  ctx.fillStyle = unit.team === "player" ? unit.def.accent : "#ffc389";
  if (unit.def.id === "slash") {
    ctx.fillRect(8, -2, unit.radius + 24, 4);
    ctx.fillStyle = "#402c1b";
    ctx.fillRect(4, -7, 9, 14);
  } else if (unit.def.id === "reed") {
    ctx.fillRect(12, -2, 6, 26);
    ctx.beginPath();
    ctx.arc(16, 24, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (unit.def.id === "kira") {
    ctx.fillRect(9, -8, unit.radius + 11, 4);
    ctx.fillRect(9, 4, unit.radius + 11, 4);
  } else if (unit.def.id === "rivet") {
    ctx.fillRect(8, -8, unit.radius + 20, 16);
  } else {
    ctx.fillRect(8, -5, unit.radius + 16, 10);
  }
  ctx.restore();
}

function drawBrawler(unit) {
  if (!unit.alive && unit !== player) return;
  const screen = worldToScreen(unit);
  if (screen.x < -80 || screen.x > canvas.width + 80 || screen.y < -80 || screen.y > canvas.height + 80) return;
  if (unit.invulnerable > 0 && Math.floor(unit.invulnerable * 24) % 2 === 0) return;

  const float = airborneOffset(unit);
  const bob = Math.sin(unit.moveCycle * 2) * 1.8 * unit.moveAmount - float;
  const hiddenAlpha = unit.hidden && unit.team !== "player" ? 0.38 : 1;

  ctx.save();
  ctx.globalAlpha = hiddenAlpha;
  ctx.translate(screen.x, screen.y);

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 24, 18 + unit.moveAmount * 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawLegs(unit, bob);
  drawTorso(unit, bob);
  drawHead(unit, bob);
  drawWeapon(unit, bob);

  if (unit.shield > 0) {
    ctx.strokeStyle = "rgba(190, 255, 205, 0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -2, unit.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (unit.freeze > 0) {
    ctx.strokeStyle = "rgba(186, 241, 255, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -2, unit.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (unit.team === "player") {
    ctx.strokeStyle = "#f5f6f0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -2, unit.radius + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawHealthBar(unit, screen, float);
  if (unit.hidden && unit === player) drawFloatingText("HIDDEN", screen.x, screen.y - 42 - float, "#9ae78d");
}

function drawHealthBar(unit, screen, float = 0) {
  const width = unit.team === "player" ? 58 : 44;
  const pct = clamp(unit.health / unit.maxHealth, 0, 1);
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(screen.x - width / 2, screen.y - unit.radius - 18 - float, width, 6);
  ctx.fillStyle = unit.team === "player" ? "#73d17a" : "#f06961";
  ctx.fillRect(screen.x - width / 2, screen.y - unit.radius - 18 - float, width * pct, 6);
}

function drawFloatingText(text, x, y, color) {
  ctx.font = "800 13px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawAimLine() {
  if (!mouse.aiming || gameState !== "playing" || !player?.alive) return;
  const playerScreen = worldToScreen(player);
  ctx.strokeStyle = "rgba(240,201,79,0.62)";
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(playerScreen.x, playerScreen.y - airborneOffset(player));
  ctx.lineTo(mouse.x, mouse.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawBullets() {
  bullets.forEach((bullet) => {
    const screen = worldToScreen(bullet);
    ctx.fillStyle = bullet.color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawBall() {
  if (!ball) return;
  const screen = worldToScreen(ball);
  ctx.fillStyle = "#f7f6f0";
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#59524a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, ball.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#3f3a35";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(screen.x - ball.radius * 0.45, screen.y);
  ctx.lineTo(screen.x + ball.radius * 0.45, screen.y);
  ctx.moveTo(screen.x, screen.y - ball.radius * 0.45);
  ctx.lineTo(screen.x, screen.y + ball.radius * 0.45);
  ctx.stroke();

  ctx.fillStyle = "#2f2c29";
  const panelRadius = ball.radius * 0.22;
  [
    { x: 0, y: 0 },
    { x: -ball.radius * 0.42, y: -ball.radius * 0.12 },
    { x: ball.radius * 0.36, y: -ball.radius * 0.16 },
    { x: -ball.radius * 0.18, y: ball.radius * 0.36 },
    { x: ball.radius * 0.2, y: ball.radius * 0.32 },
  ].forEach((panel) => {
    ctx.beginPath();
    ctx.arc(screen.x + panel.x, screen.y + panel.y, panelRadius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawParticles() {
  particles.forEach((particle) => {
    const screen = worldToScreen(particle);
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawEndScreen() {
  if (gameState !== "matchOver") return;
  ctx.fillStyle = "rgba(7, 9, 13, 0.5)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function render() {
  drawArena();
  drawAimLine();
  drawBullets();
  drawBall();
  units.forEach(drawBrawler);
  drawParticles();
  drawRespawnOverlay();
  drawEndScreen();
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = `${total % 60}`.padStart(2, "0");
  return `${mins}:${secs}`;
}

function updateHud() {
  modeBadge.textContent = modeDefs[selectedModeId].name;
  mapBadge.textContent = currentMap?.name ?? "Arena";
  roundBadge.textContent = `Round ${round}`;

  if (selectedModeId === "soccer" && matchState) {
    timeBadge.textContent = matchState.overtime ? `OT ${formatTime(matchState.overtimeLeft)}` : `Time ${formatTime(matchState.timer)}`;
    scoreRibbon.textContent = `${matchState.score.player}-${matchState.score.enemy}`;
  } else if (selectedModeId === "knockout" && matchState) {
    timeBadge.textContent = `Set ${matchState.roundIndex}`;
    scoreRibbon.textContent = `${matchState.wins.player}-${matchState.wins.enemy}`;
  } else {
    timeBadge.textContent = `Alive ${livingUnits().length}`;
    scoreRibbon.textContent = "SHOWDOWN";
  }

  if (!player) {
    progressCoins.textContent = `Coins: ${coinBank}`;
    return;
  }

  const healthPct = clamp(player.health / player.maxHealth, 0, 1) * 100;
  healthFill.style.width = `${healthPct}%`;
  healthText.textContent = `${Math.ceil(player.health)} / ${player.maxHealth}`;
  brawlersLeftText.textContent = livingUnits().length;
  ammoText.textContent = `${player.ammo} / ${maxAmmo}`;
  currentBrawlerName.textContent = player.def.name;
  powerText.textContent = `Power ${roster[selectedBrawlerId].powerLevel}`;
  trophyText.textContent = `${roster[selectedBrawlerId].trophies} trophies • ${coinBank} coins`;
  terrainText.textContent = !player.alive && player.respawnTimer > 0
    ? `Respawn ${player.respawnTimer.toFixed(1)}s`
    : isInWater(player)
      ? (player.def.waterWalker ? "Surfing water" : "Water blocked")
      : player.hidden
        ? "Hidden in brush"
        : player.shield > 0
          ? "Shielded"
          : "Grounded";

  ammoRow.innerHTML = "";
  for (let i = 0; i < maxAmmo; i += 1) {
    const cell = document.createElement("div");
    const fill = document.createElement("span");
    cell.className = "ammo-cell";
    if (i < player.ammo) fill.style.width = "100%";
    else if (i === player.ammo && player.ammo < maxAmmo) fill.style.width = `${clamp(player.reload / player.reloadTime, 0, 1) * 100}%`;
    else fill.style.width = "0%";
    cell.appendChild(fill);
    ammoRow.appendChild(cell);
  }

  gadgetButton.disabled = player.gadgetCooldown > 0 || gameState !== "playing" || !player.alive;
  gadgetCooldownText.textContent = player.gadgetCooldown > 0 ? `${player.gadgetCooldown.toFixed(1)}s` : "Ready";
  const superReady = player.superCharge >= 100;
  superButton.disabled = !superReady || gameState !== "playing" || !player.alive;
  superCooldownText.textContent = superReady ? "Ready" : `${Math.floor(player.superCharge)}%`;
  progressCoins.textContent = `Coins: ${coinBank}`;
}

function buildProgressScreen(title, summary) {
  gameState = "menu";
  progressScreen.classList.remove("hidden");
  resultTitle.textContent = title;
  resultSummary.textContent = summary;
  playAgainButton.textContent = player ? "Play Again" : "Start Match";
  renderModeChoices();
  renderBrawlerChoices();
  renderPowerPanel();
  updateHud();
}

function renderModeChoices() {
  modeChoices.innerHTML = "";
  Object.values(modeDefs).forEach((mode) => {
    const button = document.createElement("button");
    button.className = `mode-choice${mode.id === selectedModeId ? " selected" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <strong>${mode.name}</strong>
      <span>${mode.description}</span>
      <small>${mode.summary}</small>
    `;
    button.addEventListener("click", () => {
      selectedModeId = mode.id;
      resultSummary.textContent = mode.summary;
      renderModeChoices();
    });
    modeChoices.appendChild(button);
  });
}

function renderBrawlerChoices() {
  brawlerChoices.innerHTML = "";
  brawlerDefs.forEach((def) => {
    const state = roster[def.id];
    const locked = !state.unlocked;
    const button = document.createElement("button");
    const canUnlock = locked && coinBank >= def.unlockCost;
    button.className = `brawler-choice${def.id === selectedBrawlerId ? " selected" : ""}${locked ? " locked" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <span class="mini-brawler" style="--brawler:${def.color}; --accent:${def.accent};">
        <i class="body ${def.species}"></i>
        <i class="face ${def.face}"></i>
        <i class="weapon ${def.id === "reed" ? "staff" : ""}"></i>
      </span>
      <strong>${def.name}</strong>
      <span>${def.role}</span>
      <span>Weapon: ${def.weapon}</span>
      <span>Gadget: ${def.gadgetName}</span>
      <span>Super: ${def.superName}</span>
      <span>Water access: ${def.waterWalker ? "Yes" : "No"}</span>
      <span>Power ${state.powerLevel} • ${state.trophies} trophies</span>
      ${locked ? `<em>${canUnlock ? "Unlock now" : `Locked: ${def.unlockCost} coins`}</em>` : "<em>Unlocked</em>"}
    `;
    button.addEventListener("click", () => {
      if (locked) {
        if (!canUnlock) {
          resultSummary.textContent = `${def.name} needs ${def.unlockCost} coins. You have ${coinBank}.`;
          return;
        }
        coinBank -= def.unlockCost;
        state.unlocked = true;
        selectedBrawlerId = def.id;
        resultSummary.textContent = `${def.name} unlocked. ${coinBank} coins left.`;
      } else {
        selectedBrawlerId = def.id;
      }
      renderBrawlerChoices();
      renderPowerPanel();
      updateHud();
    });
    brawlerChoices.appendChild(button);
  });
}

function renderPowerPanel() {
  const state = roster[selectedBrawlerId];
  const cost = powerCost(state.powerLevel);
  powerLevelText.textContent = `Power ${state.powerLevel}${state.powerLevel < 11 ? ` • Next costs ${cost} coins` : " • Maxed"}`;
  powerDescription.textContent = state.powerLevel < 11
    ? `Each power level lightly increases ${brawlerDefs.find((def) => def.id === selectedBrawlerId).name}'s damage. Water-capable brawlers are still rare, so map control matters.`
    : "This brawler is already at Power 11. Their damage is fully maxed for this build.";
  powerButton.disabled = state.powerLevel >= 11 || coinBank < cost;
}

function upgradePower() {
  const state = roster[selectedBrawlerId];
  if (state.powerLevel >= 11) return;
  const cost = powerCost(state.powerLevel);
  if (coinBank < cost) return;
  coinBank -= cost;
  state.powerLevel += 1;
  resultSummary.textContent = `${brawlerDefs.find((def) => def.id === selectedBrawlerId).name} reached Power ${state.powerLevel}.`;
  renderBrawlerChoices();
  renderPowerPanel();
  updateHud();
}

function flashMessage(text) {
  statusText.textContent = text;
  messageTimer = 1.35;
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.033);
  lastTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "g", " "].includes(key)) event.preventDefault();
  if (["w", "a", "s", "d"].includes(key)) keys.add(key);
  if (key === "g") useGadget(player);
  if (key === " ") useSuper(player);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("resize", () => {
  syncCanvasSize();
  updateCamera();
  render();
});

canvas.addEventListener("mousemove", (event) => {
  Object.assign(mouse, screenToWorld(event));
});

canvas.addEventListener("mousedown", (event) => {
  if (event.button !== 0) return;
  Object.assign(mouse, screenToWorld(event));
  mouse.aiming = true;
});

window.addEventListener("mouseup", (event) => {
  if (!mouse.aiming || event.button !== 0 || !player) return;
  if (event.target === canvas) Object.assign(mouse, screenToWorld(event));
  mouse.aiming = false;
  tryShoot(player, { x: mouse.worldX, y: mouse.worldY });
});

canvas.addEventListener("mouseleave", () => {
  if (mouse.aiming) flashMessage("Release to shoot");
});

gadgetButton.addEventListener("click", () => useGadget(player));
superButton.addEventListener("click", () => useSuper(player));
restartButton.addEventListener("click", initRun);
playAgainButton.addEventListener("click", () => {
  if (player) round += 1;
  startMatch();
});
powerButton.addEventListener("click", upgradePower);

initRun();
requestAnimationFrame(loop);
