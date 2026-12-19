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

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000 in a WebGL 2 browser. No build, API, or environment variables are required. Three.js and cannon-es are vendored.

1. During play select **2D Arcade** beside Orbital Station. Check the overhead court and single active selection. Selecting Arcade again should leave play unchanged.
2. Select Neon Mall and verify its 3D scene returns. Test V to toggle dimensions and 1–3 to return to each world. Switching dimensions rebuilds the current level.
3. Check all four choices fit at phone width. Run `node --check src/game.js && node --check sw.js` with Node 22+ for syntax.

The controls in index.html share mode and world handlers in src/game.js. setViewMode rebuilds the court and switchWorld applies the scene from src/environments.js. styles.css controls the responsive bar. Sensitivity persists locally under bricks3d_sensitivity. For static asset changes bump CACHE_NAME in sw.js. If an installed copy looks stale, reopen online and reload after the service worker updates.

## Input and rendering checks

In each world and Arcade, tap Right briefly, then double-tap and hold for the 2.25× boost. Release to stop, press A to reverse and switch windows while holding it. Returning should leave the paddle stationary. Use sensitivity settings for finer movement.

The animation loop consumes short keyboard presses once and polls held keys each frame. TNT keeps its flash and shake without freezing play. Arcade skips hidden world animation. Cannon steps only for active shards. The renderer requests high performance, caps pixel ratio at 1.25 and uses ball contact rings without dynamic shadow maps. High-density screens may look softer. For stutter, compare frame intervals in browser Performance tools in the same world and viewport after initial loading.
