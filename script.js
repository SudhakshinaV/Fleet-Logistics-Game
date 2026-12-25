const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudShips = document.getElementById("hudShips");

const homePort = {
  x: 0,
  y: 120,
  width: 140,
  height: 320,
  label: "HOME PORT"
};

const destinations = [
  { x: 800, y: 55, width: 130, height: 110, label: "PORT ALPHA", color: "#22c55e" },
  { x: 800, y: 225, width: 130, height: 110, label: "PORT BETA", color: "#f59e0b" },
  { x: 800, y: 395, width: 130, height: 110, label: "PORT GAMMA", color: "#a855f7" }
];

const ships = [
  { id: "SHIP-01", x: 148, y: 180, width: 46, height: 22, color: "#38bdf8", status: "DOCKED" },
  { id: "SHIP-02", x: 148, y: 280, width: 46, height: 22, color: "#fb923c", status: "DOCKED" },
  { id: "SHIP-03", x: 148, y: 380, width: 46, height: 22, color: "#34d399", status: "DOCKED" }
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

  ctx.restore();
}

function drawShips() {
  ships.forEach(drawShip);
}

function updateHUD() {
  if (hudShips) {
    hudShips.textContent = ships.length;
  }
}

function render() {
  drawOcean();
  drawHomePort();
  drawDestinations();
  drawShips();
  updateHUD();
}

render();
