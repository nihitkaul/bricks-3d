// Run against the local server only. The test forces misses, pickups and explosions.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function check(page) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:8743");
  await page.waitForFunction(() => window.__bricks3d?.env);
  const bar = page.locator(".world-btn");
  assert.equal(await page.locator(".world-btn.active").getAttribute("data-mode"), "2d");
  assert.equal(await page.evaluate(() => window.__bricks3d.viewMode), "2d");
  await page.keyboard.press("r");
  assert.equal(await page.evaluate(() => window.__bricks3d.viewMode), "2d");
  await page.touchscreen.tap(720, 520);
  console.log(await page.evaluate(async () => {
    const g = window.__bricks3d;
    const frame = () => new Promise(requestAnimationFrame);
    const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code }));
    const verify = (ok, message) => { if (!ok) throw new Error(message); };
    verify(!g.balls[0].attached && g.viewMode === "2d", "touch launch");
    const webglFrame = g.renderer.info.render.frame;
    const lives = g.lives;
    g.balls[0].z = 15;
    await frame();
    verify(g.balls[0].attached && g.lives === lives - 1, "miss and respawn");
    const start = g.paddleX;
    key("keydown", "KeyA");
    key("keyup", "KeyA");
    await frame();
    const moved = g.paddleX;
    await frame();
    verify(moved < start && moved === g.paddleX, "one-frame tap");

    const times = [];
    for (let level = 0; level < 3; level++) {
      verify(g.levelIdx === level && g.bricks.length > 0, "level progression");
      g._launchAttachedBalls();
      for (const type of ["WIDE", "SLOWMO", "FIREBALL", "LASER", "MAGNET", "MULTIBALL"]) {
        g._applyPowerUp({ type, label: type });
      }
      verify(g.balls.length >= 3, "multiball");
      let previous = performance.now();
      for (let i = 0; i < 120; i++) {
        const right = i % 24 < 12;
        if (i % 12 === 0) key("keydown", right ? "ArrowRight" : "ArrowLeft");
        if (i % 12 === 2) key("keyup", right ? "ArrowLeft" : "ArrowRight");
        if (i === 20) {
          const index = g.bricks.findIndex(b => b.tnt);
          g._hitBrick(Math.max(0, index), { x: 1, z: 2 });
        }
        await frame();
        const now = performance.now();
        times.push(now - previous);
        previous = now;
        verify(Math.sign(g.paddleVelX) === (right ? 1 : -1), "overlapping reversal");
      }
      key("keyup", "ArrowLeft");
      for (const b of g.bricks) g.scene.remove(b.mesh);
      g.bricks.length = 0;
      await frame();
    }
    verify(g.state === "victory", "arcade victory");
    verify(g.renderer.info.render.frame === webglFrame && !g.physics.shards.length, "3D work in Arcade");
    g._restartGame();
    times.sort((a, b) => a - b);
    return { arcadeFrames: times.length, medianMs: times[180], p95Ms: times[341], maxMs: times.at(-1) };
  }));
  for (const [index, world] of ["nature", "mall", "space"].entries()) {
    await bar.nth(index).click();
    await page.waitForFunction(name => {
      const g = window.__bricks3d;
      return g.viewMode === "3d" && g.currentWorld === name;
    }, world);
    await page.keyboard.press("Space");
    await page.waitForFunction(() => !window.__bricks3d.balls[0].attached);
    await page.evaluate(() => window.__bricks3d._restartGame());
  }
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await check(await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true }));
  } finally {
    await browser.close();
  }
})();
