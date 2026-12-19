# Bricks 3D

### **▶ Play Live: [https://bricks-3d.nihitk.workers.dev](https://bricks-3d.nihitk.workers.dev)**

> Play directly in your desktop or mobile browser—deployed on **Cloudflare Workers**.

A classic arcade brick-breaker reimagined in **3D** with Three.js, **cannon-es** 3D rigid-body shattering physics, **9 Blender-authored `.glb` assets**, procedural Web Audio sound effects, mobile touch controls, three live-toggleable worlds with unique 3D mechanics, explosive TNT chain reactions, and a Level 3 Boss Core.

## Environments & World Mechanics (Press `1`, `2`, `3` anytime)
1. **Nature Glade (`1`)** — Sunlit clearing with rolling hills, stone archway, swaying Blender pine trees, fireflies, **bouncy 3D Mushroom Bumpers**, and **forest wind gusts**.
2. **Neon Mall (`2`)** — Retro 2-story glass atrium with checkered terrazzo flooring, pulsing neon arches, Blender palm planters, and **paired Neon Warp Portals**.
3. **Orbital Station (`3`)** — Starfield, ringed alien planet, warp gate, asteroids, orbiting Blender satellites, **Low-G 3D ball arcs**, and a **central Gravity Well**.

## Special Bricks, Power-Ups & Boss Round
- **Difficulty Modes** — `Easy` (5 lives, wider paddle, calmer hazards, 1x score), `Medium` (3 lives, classic pace, 1.5x score), and `Hard` (2 lives, fast ball, 3-HP armor, 18-HP Boss, 2.5x score).
- **Explosive TNT Bricks** — Detonate with a 3D shockwave and chain-reaction physics blasts.
- **6 Power-Ups** — `Multi-Ball`, `Wide Paddle`, `Fireball`, `Twin Lasers`, `Magnet Catch`, and `Slow-Mo`.
- **Level 3 Boss: Prism Overlord** — Rotating Blender Boss Core with orbiting armored shields, plasma hazards, and a live HUD health bar.

## Controls
- **Desktop**: `←` `→` `↑` `↓` (or `W` `A` `S` `D`) move paddle in 3D · `Space` launch/fire · `1`/`2`/`3` switch world · `Q`/`E` orbit camera · `C` camera presets · `P` pause · `M` mute · `R` restart
- **Mobile**: Drag anywhere on screen to slide the 3D paddle · Tap to launch · On-screen `◀`, `LAUNCH`, `▶` thumb controls

## Regenerating Blender 3D Assets
```bash
/Applications/Blender.app/Contents/MacOS/Blender --background --python scripts/generate_assets.py
```

## Deploying to Cloudflare
Pushes to `main` auto-deploy via Cloudflare Workers Builds (`wrangler.jsonc`), or run `npx wrangler deploy`.

## Local run and menu smoke test

From the repository root run `python3 -m http.server 8743 --bind 127.0.0.1` and open http://127.0.0.1:8743 in a WebGL 2 browser. No build, API, or environment variables are required. Three.js and cannon-es are vendored.

1. Fresh loads open in **2D Arcade**. Press Space or tap to launch. R restarts in the current mode. Choose a 3D world, then select **2D Arcade** beside Orbital Station. Check the overhead court and single active selection. Selecting Arcade again should leave play unchanged.
2. Select Neon Mall and verify its 3D scene returns. Test V to toggle dimensions and 1–3 to return to each world. Switching dimensions rebuilds the current level.
3. Check all four choices fit at phone width. Run `node --check src/game.js && node --check sw.js` with Node 22+ for syntax.

The controls in index.html share mode and world handlers in src/game.js. setViewMode rebuilds the court and switchWorld applies the scene from src/environments.js. styles.css controls the responsive bar. Sensitivity persists locally under bricks3d_sensitivity. For static asset changes bump CACHE_NAME in sw.js. If an installed copy looks stale, reopen online and reload after the service worker updates.

## Input and rendering checks

In each world and Arcade, tap Right briefly, then double-tap and hold for the 2.25× boost. Release to stop, press A to reverse and switch windows while holding it. Returning should leave the paddle stationary. Use sensitivity settings for finer movement.

The animation loop consumes short keyboard presses once and polls held keys each frame. When directions overlap, the newest press wins. Releasing it resumes the held direction. A reversal cancels the double-tap sequence. The 3D camera stays centered during paddle movement.

- **Arcade** uses src/arcade.js to draw the court, pickups, bursts, paddle and balls from shared gameplay coordinates on Canvas 2D. The white ball has a dark outline and a larger visual diameter than its collision circle. Fireball adds an orange center. Check contrast over bright bricks, the paddle and the empty court. Keep announcements above the court and avoid scanlines. The original canvas still captures pointer input. WebGL and the Blender assets are required at startup. Arcade skips WebGL rendering and Cannon simulation during play.
- **3D** limits the drawing buffer to 1.6 million pixels and twice CSS resolution. The HUD stays native. Dynamic shadows and backdrop blur are off. Fragment physics in src/physics.js reserves capacity before allocation, with up to 32 shards, 36 sparks and 10 dust puffs. Shards bounce off the arena and pass through each other. Large displays may look softer.

### Browser regression test

With the local server above running on port 8743, use Node 22+, npm and installed Google Chrome. Run from the project root in a second terminal. Playwright is only needed for this test. Keep dependencies outside the static deployment directory.

```sh
test_dir=$(mktemp -d)
npm install --prefix "$test_dir" playwright
NODE_PATH="$test_dir/node_modules" node scripts/check-game.cjs
```

The test injects touch and keyboard events, forces a miss and level clears, exercises pickups and explosions, checks Arcade skips WebGL frames and returns to each 3D world. Frame timing is diagnostic and varies by machine. It does not measure physical key-to-display latency. For stutter, compare the same viewport and world in browser Performance tools and include the first TNT blast.
