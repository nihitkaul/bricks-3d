// Flat court in the same x/z coordinates as the collision code.
const cssColor = hex => "#" + hex.toString(16).padStart(6, "0");
const pickupLabels = { MULTIBALL: "3", WIDE: "W", LASER: "L", MAGNET: "M", FIREBALL: "F", SLOWMO: "S" };

export class ArcadeCourt {
  constructor(canvas, arena) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.arena = arena;
    this.bursts = [];
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const mobile = matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const top = mobile ? 128 : 146;
    const bottom = mobile ? 80 : 54;
    const { halfW, halfD } = this.arena;
    const scale = Math.min(w / (2 * halfW + 0.8), Math.max(80, h - top - bottom) / (2 * halfD + 0.6));
    const ratio = Math.min(devicePixelRatio, 2);
    // Size the backing store to the court alone, leaving the margins to CSS.
    const width = (2 * halfW + 0.8) * scale, height = (2 * halfD + 0.6) * scale;
    this.canvas.width = Math.ceil(width * ratio);
    this.canvas.height = Math.ceil(height * ratio);
    Object.assign(this.canvas.style, {
      width: width + "px", height: height + "px",
      top: (top + (h - top - bottom - height) / 2) + "px",
    });
    this.ctx.setTransform(scale * ratio, 0, 0, scale * ratio, this.canvas.width / 2, this.canvas.height / 2);
  }

  burst(pos, color) {
    if (this.bursts.length < 8) this.bursts.push({ x: pos.x, z: pos.z, color: cssColor(color), age: 0 });
  }

  draw(game, dt) {
    const c = this.ctx;
    const { halfW: w, halfD: d, ballRadius, paddleDepth } = this.arena;
    c.fillStyle = "#070b12";
    c.fillRect(-w - 1, -d - 1, 2 * w + 2, 2 * d + 2);
    c.fillStyle = "#0b1524";
    c.fillRect(-w, -d, 2 * w, 2 * d);
    c.strokeStyle = "#38bdf8";
    c.lineWidth = 0.12;
    c.beginPath();
    c.moveTo(-w, d);
    c.lineTo(-w, -d);
    c.lineTo(w, -d);
    c.lineTo(w, d);
    c.stroke();

    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 0.55px monospace";
    for (const b of game.bricks) {
      const x = b.x - b.halfW, y = b.z - b.halfD;
      c.fillStyle = b.hitFlash > 0 ? "#ffffff" : cssColor(b.colorHex);
      c.fillRect(x, y, b.halfW * 2, 0.9);
      c.fillStyle = "#ffffff66";
      c.fillRect(x, y, b.halfW * 2, 0.09);
      c.fillStyle = "#080b2080";
      c.fillRect(x, y + 0.78, b.halfW * 2, 0.12);
      if (b.tnt || b.armored) {
        c.fillStyle = "#0b1524";
        c.fillText(b.tnt ? "TNT" : String(b.hp), b.x, b.z);
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const s = this.bursts[i];
      s.age += dt;
      if (s.age >= 0.25) { this.bursts.splice(i, 1); continue; }
      c.globalAlpha = 0.45 * (1 - s.age * 4);
      c.fillStyle = s.color;
      for (let j = 0; j < 4; j++) {
        const a = j * Math.PI / 2;
        c.fillRect(s.x + Math.cos(a) * s.age * 6, s.z + Math.sin(a) * s.age * 5, 0.14, 0.14);
      }
    }
    c.globalAlpha = 1;
    for (const p of game.powerUps) {
      c.fillStyle = cssColor(p.spec.color);
      c.fillRect(p.x - 0.46, p.z - 0.38, 0.92, 0.76);
      c.fillStyle = "#070b12";
      c.fillText(pickupLabels[p.spec.type], p.x, p.z);
    }
    c.fillStyle = "#fb476a";
    for (const l of game.lasers) c.fillRect(l.x - 0.08, l.z - 0.45, 0.16, 0.9);
    const x = game.paddleX - game.paddleWidth / 2, y = game.paddleZ - paddleDepth / 2;
    c.fillStyle = game.magnetTimer > 0 ? "#c084fc" : game.laserTimer > 0 ? "#fb476a" : "#38bdf8";
    c.fillRect(x, y, game.paddleWidth, paddleDepth);
    c.fillStyle = "#e0faff";
    c.fillRect(x + 0.28, y, game.paddleWidth - 0.56, paddleDepth * 0.72);
    // Keep a steady white silhouette across brick colors and power-ups.
    // The extra visual margin does not change the collision radius.
    c.strokeStyle = "#02050c";
    c.lineWidth = 0.12;
    for (const b of game.balls) {
      c.beginPath();
      c.arc(b.x, b.z, ballRadius + 0.15, 0, Math.PI * 2);
      c.fillStyle = "#ffffff";
      c.fill();
      c.stroke();
      if (game.fireballTimer > 0) {
        c.beginPath();
        c.arc(b.x, b.z, 0.28, 0, Math.PI * 2);
        c.fillStyle = "#ff6500";
        c.fill();
      }
    }
  }
}
