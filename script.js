const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function drawGrid(gridSize = 40) {
  ctx.strokeStyle = "#263349";
  ctx.lineWidth = 1;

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
}

function render() {
  // Clear screen
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Background grid
  drawGrid();

  // Title & status overlay
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FLEET LOGISTICS", canvas.width / 2, canvas.height / 2 - 16);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.fillText("Canvas Ready — Phase 1 Setup Complete", canvas.width / 2, canvas.height / 2 + 20);
}

render();
