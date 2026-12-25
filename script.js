const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hudLevel");
const hudScore = document.getElementById("hudScore");
const hudFuel = document.getElementById("hudFuel");
const hudCredits = document.getElementById("hudCredits");
const hudDeliveries = document.getElementById("hudDeliveries");
const hudShips = document.getElementById("hudShips");
const hudTimer = document.getElementById("hudTimer");
const hudStatus = document.getElementById("hudStatus");
const infoShipId = document.getElementById("infoShipId");
const infoShipStatus = document.getElementById("infoShipStatus");
const infoShipFuel = document.getElementById("infoShipFuel");
const infoShipRoute = document.getElementById("infoShipRoute");
const dispatchBtn = document.getElementById("dispatchBtn");
const restartBtn = document.getElementById("restartBtn");

const homePort = {
  x: 0,
  y: 120,
  width: 140,
  height: 320,
  label: "HOME PORT"
};

const destinations = [
  { id: "alpha", x: 800, y: 55, width: 130, height: 110, label: "PORT ALPHA", color: "#22c55e" },
  { id: "beta", x: 800, y: 225, width: 130, height: 110, label: "PORT BETA", color: "#f59e0b" },
  { id: "gamma", x: 800, y: 395, width: 130, height: 110, label: "PORT GAMMA", color: "#a855f7" }
];

const routes = [
  {
    id: "route-alpha",
    destinationId: "alpha",
    name: "PORT ALPHA",
    color: "#22c55e",
    fuelCost: 45,
    reward: 250,
    points: [
      { x: 175, y: 180 },
      { x: 460, y: 120 },
      { x: 800, y: 110 }
    ]
  },
  {
    id: "route-beta",
    destinationId: "beta",
    name: "PORT BETA",
    color: "#f59e0b",
    fuelCost: 35,
    reward: 200,
    points: [
      { x: 175, y: 280 },
      { x: 480, y: 280 },
      { x: 800, y: 280 }
    ]
  },
  {
    id: "route-gamma",
    destinationId: "gamma",
    name: "PORT GAMMA",
    color: "#a855f7",
    fuelCost: 70,
    reward: 400,
    points: [
      { x: 175, y: 380 },
      { x: 460, y: 440 },
      { x: 800, y: 450 }
    ]
  }
];

let selectedRouteId = routes[0].id;
let selectedShipId = "SHIP-01";
let statusMessage = null;
let animationRunning = false;
let audioCtx = null;

function playSound(type) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === "select") {
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "dispatch") {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "deliver") {
      osc.frequency.setValueAtTime(587, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch (_) {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

let credits = 1000;
let audioCtx = null;

function playSound(type) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === "select") {
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "dispatch") {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "deliver") {
      osc.frequency.setValueAtTime(587, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch (_) {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

let credits = 1000;
let score = 0;
let deliveries = 0;
let currentLevel = 1;
let requiredDeliveries = 3;
let blockers = [];
let timeRemaining = null;
let levelFailed = false;
let lastFrameTime = null;

const ships = [
  { id: "SHIP-01", x: 148, y: 180, width: 46, height: 22, color: "#38bdf8", status: "DOCKED", fuel: 100, maxFuel: 100, assignedRouteId: null },
  { id: "SHIP-02", x: 148, y: 280, width: 46, height: 22, color: "#fb923c", status: "DOCKED", fuel: 60, maxFuel: 100, assignedRouteId: null },
  { id: "SHIP-03", x: 148, y: 380, width: 46, height: 22, color: "#34d399", status: "DOCKED", fuel: 30, maxFuel: 100, assignedRouteId: null }
];

function drawOcean() {
  const oceanGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  oceanGrad.addColorStop(0, "#0b3b5b");
  oceanGrad.addColorStop(0.5, "#09314d");
  oceanGrad.addColorStop(1, "#062338");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle maritime coordinate grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x <= canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Subtle wave highlights
  ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
  ctx.lineWidth = 2;
  for (let y = 45; y < canvas.height; y += 75) {
    for (let x = 180; x < 760; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 20, y - 6, x + 40, y);
      ctx.quadraticCurveTo(x + 60, y + 6, x + 80, y);
      ctx.stroke();
    }
  }
}

function drawHomePort() {
  // Landmass / concrete pier
  ctx.fillStyle = "#334155";
  ctx.fillRect(homePort.x, homePort.y, homePort.width, homePort.height);

  // Pier edge highlight
  ctx.fillStyle = "#475569";
  ctx.fillRect(homePort.x + homePort.width - 12, homePort.y, 12, homePort.height);

  // Loading berth markings
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(homePort.x + homePort.width - 36, homePort.y + 30, 32, homePort.height - 60);
  ctx.setLineDash([]);

  // Warehouses
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(20, homePort.y + 35, 65, 55);
  ctx.fillRect(20, homePort.y + 130, 65, 55);
  ctx.fillRect(20, homePort.y + 225, 65, 55);

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, homePort.y + 35, 65, 55);
  ctx.strokeRect(20, homePort.y + 130, 65, 55);
  ctx.strokeRect(20, homePort.y + 225, 65, 55);

  // Port label
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 13px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(homePort.label, homePort.x + homePort.width / 2, homePort.y - 12);
}

function drawRoutes() {
  routes.forEach((route) => {
    const isSelected = route.id === selectedRouteId;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(route.points[0].x, route.points[0].y);
    for (let i = 1; i < route.points.length; i++) {
      ctx.lineTo(route.points[i].x, route.points[i].y);
    }

    ctx.strokeStyle = route.color;
    ctx.lineWidth = isSelected ? 3.5 : 2;
    ctx.globalAlpha = isSelected ? 0.95 : 0.4;
    ctx.setLineDash(isSelected ? [10, 6] : [6, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Waypoint & destination markers
    route.points.forEach((pt, index) => {
      const isDest = index === route.points.length - 1;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isDest ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isDest ? route.color : "#f8fafc";
      ctx.globalAlpha = isSelected ? 1 : 0.55;
      ctx.fill();

      if (isDest && isSelected) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
        ctx.strokeStyle = route.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // Route fuel cost label at midpoint
    const mid = route.points[1];
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(mid.x - 32, mid.y - 22, 64, 18);
    ctx.strokeStyle = route.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(mid.x - 32, mid.y - 22, 64, 18);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`FUEL: ${route.fuelCost}`, mid.x, mid.y - 9);

    ctx.restore();
  });
}

function drawDestinations() {
  destinations.forEach((dest) => {
    // Island / terminal base
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(dest.x, dest.y, dest.width, dest.height, 10);
    ctx.fill();

    // Terminal border
    ctx.strokeStyle = dest.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Unloading dock zone on left edge of destination
    ctx.fillStyle = dest.color;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(dest.x + 6, dest.y + 16, 26, dest.height - 32);
    ctx.globalAlpha = 1;

    // Destination label
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 12px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(dest.label, dest.x + dest.width / 2 + 10, dest.y + dest.height / 2 + 4);
  });
}

function drawShip(ship) {
  ctx.save();
  ctx.translate(ship.x, ship.y);

  const halfW = ship.width / 2;
  const halfH = ship.height / 2;

  // Selection highlight
  if (ship.id === selectedShipId) {
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(-halfW - 6, -halfH - 6, ship.width + 12, ship.height + 12);
  }

  // Ship hull (pointed bow facing right)
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(-halfW, -halfH);
  ctx.lineTo(halfW - 10, -halfH);
  ctx.lineTo(halfW, 0);
  ctx.lineTo(halfW - 10, halfH);
  ctx.lineTo(-halfW, halfH);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cargo container
  ctx.fillStyle = ship.color;
  ctx.fillRect(-halfW + 12, -halfH + 4, 18, ship.height - 8);

  // Bridge / cabin
  ctx.fillStyle = "#334155";
  ctx.fillRect(-halfW + 3, -halfH + 5, 7, ship.height - 10);

  // Unique ship ID label
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(ship.id, 0, -halfH - 6);

  // Assigned route indicator badge
  if (ship.assignedRouteId) {
    const assignedRoute = routes.find((r) => r.id === ship.assignedRouteId);
    if (assignedRoute) {
      ctx.fillStyle = assignedRoute.color;
      ctx.beginPath();
      ctx.arc(halfW + 6, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fuel bar below ship
  const barWidth = 44;
  const barHeight = 5;
  const fuelRatio = Math.max(0, Math.min(1, ship.fuel / ship.maxFuel));
  const fuelColor = fuelRatio > 0.5 ? "#22c55e" : fuelRatio > 0.25 ? "#f59e0b" : "#ef4444";

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-barWidth / 2, halfH + 5, barWidth, barHeight);
  ctx.fillStyle = fuelColor;
  ctx.fillRect(-barWidth / 2, halfH + 5, barWidth * fuelRatio, barHeight);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "9px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${ship.fuel}/${ship.maxFuel}`, 0, halfH + 20);

  ctx.restore();
}

function drawShips() {
  ships.forEach(drawShip);
}

function assignShipToRoute(ship, route) {
  if (!ship || !route) return false;

  if (ship.status !== "DOCKED") {
    score = Math.max(0, score - 25);
    statusMessage = `INVALID (-25 PTS): ${ship.id} IS NOT DOCKED`;
    playSound("error");
    updateHUD();
    return false;
  }

  if (ship.fuel < route.fuelCost) {
    score = Math.max(0, score - 25);
    statusMessage = `INVALID (-25 PTS): ${ship.id} NEEDS ${route.fuelCost} FUEL`;
    playSound("error");
    updateHUD();
    return false;
  }

  ship.assignedRouteId = route.id;
  statusMessage = `${ship.id} ASSIGNED TO ${route.name}`;
  playSound("select");
  render();
  return true;
}

function loadLevel(level) {
  currentLevel = level;
  deliveries = 0;
  levelFailed = false;
  lastFrameTime = performance.now();
  timeRemaining = level === 1 ? null : 60;
  statusMessage = level === 1 ? "LEVEL 1: TRAINING" : "LEVEL 2: AVOID MOVING HAZARDS";

  if (level === 1) {
    requiredDeliveries = 3;
    blockers = [];
    score = 0;
    credits = 1000;

    const deltaDestIdx = destinations.findIndex((d) => d.id === "delta");
    if (deltaDestIdx !== -1) destinations.splice(deltaDestIdx, 1);

    const deltaRouteIdx = routes.findIndex((r) => r.id === "route-delta");
    if (deltaRouteIdx !== -1) routes.splice(deltaRouteIdx, 1);

    ships.length = 0;
    ships.push(
      { id: "SHIP-01", x: 148, y: 180, width: 46, height: 22, color: "#38bdf8", status: "DOCKED", fuel: 100, maxFuel: 100, assignedRouteId: null },
      { id: "SHIP-02", x: 148, y: 280, width: 46, height: 22, color: "#fb923c", status: "DOCKED", fuel: 60, maxFuel: 100, assignedRouteId: null },
      { id: "SHIP-03", x: 148, y: 380, width: 46, height: 22, color: "#34d399", status: "DOCKED", fuel: 30, maxFuel: 100, assignedRouteId: null }
    );

    selectedShipId = "SHIP-01";
    selectedRouteId = routes[0].id;
  } else if (level === 2) {
    requiredDeliveries = 4;

    if (!destinations.find((d) => d.id === "delta")) {
      destinations.push({
        id: "delta",
        x: 800,
        y: 475,
        width: 130,
        height: 70,
        label: "PORT DELTA",
        color: "#ec4899"
      });
    }

    if (!routes.find((r) => r.id === "route-delta")) {
      routes.push({
        id: "route-delta",
        destinationId: "delta",
        name: "PORT DELTA",
        color: "#ec4899",
        fuelCost: 55,
        reward: 350,
        points: [
          { x: 175, y: 420 },
          { x: 460, y: 495 },
          { x: 800, y: 510 }
        ]
      });
    }

    ships.length = 0;
    ships.push(
      { id: "SHIP-01", x: 148, y: 160, width: 46, height: 22, color: "#38bdf8", status: "DOCKED", fuel: 55, maxFuel: 100, assignedRouteId: null },
      { id: "SHIP-02", x: 148, y: 240, width: 46, height: 22, color: "#fb923c", status: "DOCKED", fuel: 40, maxFuel: 100, assignedRouteId: null },
      { id: "SHIP-03", x: 148, y: 320, width: 46, height: 22, color: "#34d399", status: "DOCKED", fuel: 60, maxFuel: 100, assignedRouteId: null },
      { id: "SHIP-04", x: 148, y: 400, width: 46, height: 22, color: "#f472b6", status: "DOCKED", fuel: 75, maxFuel: 100, assignedRouteId: null }
    );

    blockers = [
      { x: 360, y: 140, width: 32, height: 56, vy: 1.8, minY: 60, maxY: 440 },
      { x: 610, y: 380, width: 32, height: 56, vy: -2.1, minY: 60, maxY: 440 }
    ];

    selectedShipId = "SHIP-01";
    selectedRouteId = routes[0].id;

    if (!animationRunning) {
      animationRunning = true;
      requestAnimationFrame(animate);
    }
  }

  render();
}

function canDispatchShip(ship, route) {
  return ship.status === "DOCKED" && ship.fuel >= route.fuelCost;
}

function dispatchShip(ship, route) {
  if (!canDispatchShip(ship, route)) {
    statusMessage = `LOW FUEL: ${ship.id} NEEDS ${route.fuelCost}`;
    updateHUD();
    return false;
  }

  ship.fuel -= route.fuelCost;
  ship.status = "IN TRANSIT";
  ship.waypointIndex = 0;
  ship.speed = 2.4;
  ship.x = route.points[0].x;
  ship.y = route.points[0].y;
  statusMessage = `${ship.id} EN ROUTE TO ${route.name}`;
  playSound("dispatch");

  if (!animationRunning) {
    animationRunning = true;
    requestAnimationFrame(animate);
  }
  return true;
}

function checkShipBlockerCollision(ship, blocker) {
  const shipLeft = ship.x - ship.width / 2;
  const shipRight = ship.x + ship.width / 2;
  const shipTop = ship.y - ship.height / 2;
  const shipBottom = ship.y + ship.height / 2;

  return (
    shipRight > blocker.x &&
    shipLeft < blocker.x + blocker.width &&
    shipBottom > blocker.y &&
    shipTop < blocker.y + blocker.height
  );
}

function updateShips() {
  let anyInTransit = false;

  ships.forEach((ship, index) => {
    if (ship.status !== "IN TRANSIT") return;

    const hitBlocker = blockers.find((b) => checkShipBlockerCollision(ship, b));
    if (hitBlocker) {
      ship.status = "DOCKED";
      ship.x = 148;
      ship.y = currentLevel === 1 ? 180 + index * 100 : 160 + index * 80;
      ship.waypointIndex = 0;
      statusMessage = `BLOCKED! ${ship.id} HIT HAZARD & RETURNED`;
      return;
    }

    const route = routes.find((r) => r.id === ship.assignedRouteId);
    if (!route) return;

    const target = route.points[ship.waypointIndex + 1];
    if (!target) {
      ship.status = "ARRIVED";
      statusMessage = `${ship.id} ARRIVED AT ${route.name}`;
      return;
    }

    anyInTransit = true;
    const dx = target.x - ship.x;
    const dy = target.y - ship.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= ship.speed) {
      ship.x = target.x;
      ship.y = target.y;
      ship.waypointIndex += 1;

      if (ship.waypointIndex >= route.points.length - 1) {
        ship.status = "ARRIVED";
        deliveries += 1;
        credits += route.reward;
        const fuelBonus = ship.fuel * 2;
        const earnedPoints = 100 + fuelBonus;
        score += earnedPoints;
        playSound("deliver");
        statusMessage =
          deliveries >= requiredDeliveries
            ? `LEVEL ${currentLevel} COMPLETE! (+${earnedPoints} PTS)`
            : `${ship.id} DELIVERED (+${earnedPoints} PTS, +$${route.reward})`;
      }
    } else {
      ship.x += (dx / dist) * ship.speed;
      ship.y += (dy / dist) * ship.speed;
    }
  });

  return anyInTransit;
}

function updateBlockers() {
  blockers.forEach((b) => {
    b.y += b.vy;
    if (b.y <= b.minY || b.y + b.height >= b.maxY) {
      b.vy *= -1;
    }
  });
}

function drawBlockers() {
  blockers.forEach((b) => {
    ctx.save();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.width, b.height, 6);
    ctx.fill();

    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fef2f2";
    ctx.font = "bold 9px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HAZARD", b.x + b.width / 2, b.y + b.height / 2 + 3);
    ctx.restore();
  });
}

function updateTimer(now) {
  if (timeRemaining === null || levelFailed || deliveries >= requiredDeliveries) return;

  if (lastFrameTime === null) {
    lastFrameTime = now;
    return;
  }

  const dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;
  timeRemaining = Math.max(0, timeRemaining - dt);

  if (timeRemaining <= 0) {
    levelFailed = true;
    statusMessage = "TIME UP! LEVEL FAILED";
  }
}

function animate(now = performance.now()) {
  updateTimer(now);
  const anyInTransit = !levelFailed ? updateShips() : false;
  if (!levelFailed) {
    updateBlockers();
  }
  render();

  if (!levelFailed && (anyInTransit || blockers.length > 0 || timeRemaining !== null)) {
    requestAnimationFrame(animate);
  } else {
    animationRunning = false;
  }
}

function updateHUD() {
  if (hudLevel) {
    hudLevel.textContent = currentLevel;
  }
  if (hudScore) {
    hudScore.textContent = score.toLocaleString();
  }
  if (hudFuel) {
    const totalFuel = ships.reduce((sum, s) => sum + s.fuel, 0);
    hudFuel.textContent = totalFuel;
  }
  if (hudCredits) {
    hudCredits.textContent = `$${credits.toLocaleString()}`;
  }
  if (hudDeliveries) {
    hudDeliveries.textContent = `${deliveries}/${requiredDeliveries}`;
  }
  if (hudShips) {
    hudShips.textContent = ships.length;
  }
  if (hudTimer) {
    hudTimer.textContent = timeRemaining === null ? "--" : `${Math.ceil(timeRemaining)}s`;
    hudTimer.style.color = timeRemaining !== null && timeRemaining <= 10 ? "#ef4444" : "#f1f5f9";
  }
  if (hudStatus) {
    if (statusMessage) {
      hudStatus.textContent = statusMessage;
    } else {
      const activeRoute = routes.find((r) => r.id === selectedRouteId);
      hudStatus.textContent = activeRoute ? `ROUTE: ${activeRoute.name}` : "READY";
    }
  }

  const selectedShip = ships.find((s) => s.id === selectedShipId);
  if (selectedShip) {
    const assignedRoute = routes.find((r) => r.id === selectedShip.assignedRouteId);
    if (infoShipId) infoShipId.textContent = selectedShip.id;
    if (infoShipStatus) infoShipStatus.textContent = selectedShip.status;
    if (infoShipFuel) infoShipFuel.textContent = `${selectedShip.fuel}/${selectedShip.maxFuel}`;
    if (infoShipRoute) infoShipRoute.textContent = assignedRoute ? assignedRoute.name : "UNASSIGNED";
    if (dispatchBtn) dispatchBtn.disabled = !assignedRoute || selectedShip.status !== "DOCKED";
  }
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

canvas.addEventListener("click", (event) => {
  const { x, y } = getCanvasCoords(event);

  if (levelFailed) {
    loadLevel(currentLevel);
    return;
  }

  if (deliveries >= requiredDeliveries) {
    loadLevel(currentLevel === 1 ? 2 : 1);
    return;
  }

  // Check if user clicked on a destination port
  const clickedDest = destinations.find(
    (d) => x >= d.x && x <= d.x + d.width && y >= d.y && y <= d.y + d.height
  );

  if (clickedDest) {
    const matchingRoute = routes.find((r) => r.destinationId === clickedDest.id);
    if (matchingRoute) {
      selectedRouteId = matchingRoute.id;
      const selectedShip = ships.find((s) => s.id === selectedShipId);
      if (selectedShip) {
        assignShipToRoute(selectedShip, matchingRoute);
      } else {
        statusMessage = null;
        render();
      }
    }
    return;
  }

  // Check if user clicked on a ship to select it
  const clickedShip = ships.find(
    (s) =>
      x >= s.x - s.width / 2 - 6 &&
      x <= s.x + s.width / 2 + 6 &&
      y >= s.y - s.height / 2 - 6 &&
      y <= s.y + s.height / 2 + 6
  );

  if (clickedShip) {
    selectedShipId = clickedShip.id;
    statusMessage = `SELECTED ${clickedShip.id}`;
    render();
  }
});

if (dispatchBtn) {
  dispatchBtn.addEventListener("click", () => {
    const selectedShip = ships.find((s) => s.id === selectedShipId);
    if (!selectedShip || !selectedShip.assignedRouteId) return;
    const route = routes.find((r) => r.id === selectedShip.assignedRouteId);
    if (route) {
      dispatchShip(selectedShip, route);
    }
  });
}

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    loadLevel(1);
  });
}

function drawInstructions() {
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(160, 14, 620, 28);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(160, 14, 620, 28);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    currentLevel === 1
      ? "LEVEL 1 (TRAINING):  1. Click a Ship   →   2. Click a Destination Port   →   3. Click DISPATCH SHIP"
      : "LEVEL 2: Match ship fuel to route costs & time dispatches around moving hazards!",
    470,
    32
  );
  ctx.restore();
}

function drawVictoryScreen() {
  if (deliveries < requiredDeliveries) return;

  ctx.save();
  ctx.fillStyle = "rgba(6, 19, 31, 0.72)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const boxW = 420;
  const boxH = 200;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = (canvas.height - boxH) / 2;

  ctx.fillStyle = "#0f2942";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();

  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    currentLevel === 1 ? "LEVEL 1 COMPLETE!" : "ALL LEVELS COMPLETE!",
    canvas.width / 2,
    boxY + 58
  );

  ctx.fillStyle = "#f8fafc";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Deliveries: ${deliveries}/${requiredDeliveries}  |  Score: ${score.toLocaleString()}`, canvas.width / 2, boxY + 105);
  ctx.fillText(`Total Credits: $${credits.toLocaleString()}`, canvas.width / 2, boxY + 135);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    currentLevel === 1 ? "Click anywhere to start Level 2!" : "Click anywhere to play again!",
    canvas.width / 2,
    boxY + 172
  );
  ctx.restore();
}

function drawFailureScreen() {
  if (!levelFailed) return;

  ctx.save();
  ctx.fillStyle = "rgba(6, 19, 31, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const boxW = 420;
  const boxH = 190;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = (canvas.height - boxH) / 2;

  ctx.fillStyle = "#1e1b2e";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();

  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TIME UP!", canvas.width / 2, boxY + 58);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Deliveries: ${deliveries}/${requiredDeliveries}`, canvas.width / 2, boxY + 102);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px system-ui, -apple-system, sans-serif";
  ctx.fillText("Click anywhere to retry this level.", canvas.width / 2, boxY + 150);
  ctx.restore();
}

function render() {
  drawOcean();
  drawRoutes();
  drawHomePort();
  drawDestinations();
  drawBlockers();
  drawShips();
  drawInstructions();
  drawVictoryScreen();
  drawFailureScreen();
  updateHUD();
}

render();
