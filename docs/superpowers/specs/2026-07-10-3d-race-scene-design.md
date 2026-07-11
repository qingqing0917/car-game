# 3D Race Scene Upgrade Design

Date: 2026-07-10
Status: Approved in conversation, pending written-spec review

## 1. Objective

Replace the existing SVG road and rear-view vehicle sprites with a true Three.js race scene that targets the readable, cinematic realism of a modern arcade racing game.

The first delivery is a focused vertical slice:

- Desktop browser and keyboard controls only.
- One daylight road course.
- One player car based on a Porsche 911.
- One opponent car based on a Nissan GT-R.
- Continuous steering, controllable drifting, nitro, collisions, and off-road slowdown.
- A complete race flow that returns results to the existing trophy and durability systems.

The goal is not photorealistic simulation. It is credible 3D materials, lighting, space, motion, and sound with approachable arcade handling.

## 2. Current-State Diagnosis

The current race uses an SVG pseudo-perspective road, DOM vehicle images, CSS effects, and discrete lane changes. It contains many individual effects, but the vehicle, road, scenery, lighting, and camera are not rendered in a shared 3D space. This creates the impression that the car is pasted onto a moving background.

Adding more speed lines or particles to the current renderer cannot solve that structural limitation. The race renderer must be replaced while the garage, engine draw, trophies, persistence, and result flow remain intact.

## 3. Approaches Considered

### 3.1 Improve the existing 2.5D scene

Keep SVG roads and vehicle sprites, then add higher-quality backgrounds, lighting overlays, camera shake, and particles.

This is the smallest change, but it retains the paper-like vehicle appearance during steering and drifting. It does not meet the agreed realism target.

### 3.2 Build a true Three.js vertical slice

Replace only the race renderer with a modular Three.js scene. Use 3D vehicle models, PBR materials, a real road surface, dynamic lighting, an arcade physics layer, and a chase camera. Preserve the surrounding game systems.

This is the selected approach. It directly addresses the visual root cause without discarding the existing game.

### 3.3 Rebuild the race in Unity or Godot

Create a separate game build and embed it in the web application.

This provides mature editor tooling but creates a second application, increases download size, and complicates save data and UI integration. It is outside the scope of this project.

## 4. Visual Design

### 4.1 Track

The vertical slice contains one daylight countryside road with:

- A starting straight for acceleration and camera settling.
- Several broad bends for high-speed steering.
- One linked corner sequence designed for drifting.
- Asphalt with visible aggregate, subtle cracks, tire marks, and roughness variation.
- Road shoulders, guardrails, signs, utility poles, trees, and restrained roadside detail.
- Distant terrain, sky, and atmospheric fog to create depth without excessive geometry.

The road must remain easy to read at speed. Decoration cannot obscure the drivable surface or the next corner.

### 4.2 Vehicles

The player vehicle is a Porsche 911-style sports car and the opponent is a Nissan GT-R-style sports car. Each model requires separate materials for paint, glass, tires, wheels, lights, and interior-darkening surfaces.

Vehicle models must be glTF/GLB assets with a documented license that permits project use. If correctly licensed branded models are not available, the vertical slice will first use high-quality unbranded sports cars with comparable proportions. Unverified models will not be included.

### 4.3 Lighting and atmosphere

One directional sun, a licensed HDR environment map processed for image-based lighting, contact shadows, and light atmospheric fog affect the track and vehicles together. A procedural daylight sky is the explicit fallback if the HDR asset fails to load. Shadows and reflections use bounded quality settings so they can be reduced without changing gameplay.

The daylight baseline intentionally exposes material and geometry problems. Night lighting and rain are deferred until the scene looks convincing in clear conditions.

### 4.4 HUD

The in-race HUD shows only:

- Speed.
- Position.
- Race progress.
- Nitro amount.

It stays near the screen edges and does not overlap the player vehicle or the road's primary vanishing point.

## 5. Camera Design

The default camera is a low rear chase camera. The player vehicle occupies roughly the lower quarter of the frame.

- Acceleration gradually widens the field of view.
- Steering adds a small delayed lateral camera response to communicate vehicle weight.
- Drifting shifts the camera toward the outside of the turn so the slip angle remains visible.
- Nitro increases field of view and motion feedback without making steering unreadable.
- Collisions cause one short impulse, not continuous shake.
- Camera collision and minimum-distance constraints prevent clipping through the vehicle, road, or guardrails.

Camera changes use damped interpolation. No state transition may instantaneously change position, rotation, or field of view.

## 6. Driving and Race Rules

### 6.1 Controls

- `W` or Up Arrow: throttle.
- `S` or Down Arrow: brake and reverse at low speed.
- `A`/`D` or Left/Right Arrow: continuous steering.
- `Space`: nitro.

### 6.2 Arcade handling

The handling target is accessible arcade racing rather than simulation.

- Steering is responsive at low speed and automatically reduced at high speed.
- Releasing the throttle or braking while turning reduces rear grip and can initiate a drift.
- Counter-steering stabilizes the vehicle and restores grip on corner exit.
- Stability assistance prevents small inputs from producing unrecoverable spins.
- Leaving the asphalt adds drag, reduces available grip, and triggers terrain-specific particles and vibration.
- Guardrail impacts remove speed and apply a short visual and audio impulse.
- Complex body deformation is not included.

Rapier 3D handles collision detection and rigid-body integration. Vehicle behavior is tuned through steering curves, tire forces, grip transitions, and stability assistance rather than a hand-built general physics engine.

### 6.3 Nitro

Nitro provides a bounded acceleration increase and consumes a finite meter. It coordinates:

- Engine pitch and wind noise.
- Exhaust visuals.
- Field-of-view change.
- Screen-edge motion feedback.

Nitro cannot override the maximum safe simulation speed or make steering numerically unstable.

### 6.4 Opponent AI

The opponent follows the same road and collision rules as the player. It uses a spline-based racing line with target speeds per segment, braking before corners, recovery behavior after impacts, and small bounded mistakes.

The AI must finish the course without teleporting. Catch-up assistance, if used, is limited and cannot create visibly impossible acceleration.

### 6.5 Race format

The vertical slice is a single sprint lasting approximately 90 to 120 seconds. Crossing the finish line ends the race, reports position and elapsed time, and returns control to the existing result and reward flow.

## 7. Audio and Feedback

The race uses sampled or layered vehicle audio instead of only simple oscillator beeps.

- Engine sound changes continuously with RPM and load.
- Tire slip, off-road driving, guardrail impacts, nitro, and wind have separate channels.
- Opponent audio changes with relative distance and direction.
- Drift, overtake, and finish feedback are short and do not stack indefinitely.
- Background music is excluded from the vertical slice so vehicle and road audio can be evaluated clearly.

Audio starts only after a user gesture and resumes cleanly after browser tab suspension.

## 8. Architecture

The existing garage and progression code remains the owner of vehicle selection, trophies, wear, damage, and persistence. A new race module owns the 3D session.

Suggested module boundaries:

- `race3d/scene`: renderer, scene, environment, lights, fog, and post-processing.
- `race3d/assets`: asset manifest, loading, caching, license metadata, and disposal.
- `race3d/track`: visual road, terrain, roadside props, collision geometry, and racing line.
- `race3d/physics`: Rapier world initialization, fixed-step updates, collision events, and disposal.
- `race3d/vehicle`: model binding, wheel transforms, rigid body, and handling state.
- `race3d/camera`: chase, drift, nitro, and collision response.
- `race3d/input`: keyboard state and control mapping.
- `race3d/opponent`: AI target selection, braking, recovery, and finish logic.
- `race3d/effects`: tire smoke, dust, skid marks, exhaust, and speed feedback.
- `race3d/audio`: engine layers, surface sounds, spatial opponent audio, and lifecycle.
- `race3d/hud`: race-only user interface.
- `race3d/session`: lifecycle coordinator and adapter to the existing game.

Each module exposes a narrow interface and owns its cleanup. Rendering objects, physics bodies, audio nodes, listeners, and animation frames must be disposed when the race ends or restarts.

## 9. Data Flow

The existing game creates an immutable race configuration containing player car, opponent car, engine levels, and selected track. The 3D session loads the corresponding asset manifest, initializes the track and vehicles, and starts the simulation only after required assets are ready.

During the race:

1. Input is sampled.
2. Player and AI controls are converted to vehicle commands.
3. Physics advances using a fixed simulation step.
4. Vehicle transforms update visual models, effects, audio, camera, and HUD.
5. Progress and finish conditions are evaluated.

At completion, the session emits a plain result object containing winner, position, elapsed time, and completion status. The existing game applies trophies and durability updates. The 3D module does not write directly to local storage.

## 10. Loading and Failure Handling

The race screen displays deterministic loading progress for required models, textures, audio, and physics initialization. Optional scenery may load later only if it cannot change collision or race rules.

- A missing required vehicle or track asset stops initialization and shows a specific error.
- A WebGL initialization failure explains that the browser or GPU cannot start the 3D race.
- A lost WebGL context pauses the race and attempts one controlled recovery; repeated failure returns to the garage.
- Audio failure does not stop the race but is reported and leaves the session playable.
- Physics or update-loop exceptions stop the session, dispose resources, and return to a recoverable error screen.
- A failed or cancelled load never leaves an animation loop, audio node, or physics worker running.

## 11. Performance Targets

The primary target is a common desktop browser at 1920x1080 with performance close to 60 FPS.

- Physics uses a fixed time step and a bounded catch-up count.
- Device pixel ratio is capped by the selected quality level.
- Shadow resolution, reflection quality, particles, and post-processing have quality presets.
- Static scenery uses instancing and shared materials where appropriate.
- Textures and meshes use practical budgets rather than maximum source resolution.
- The session must run for two minutes without sustained memory growth or an increasing number of render objects.

## 12. Verification

### 12.1 Focused automated tests

- Steering reduction as speed increases.
- Drift entry and grip recovery thresholds.
- Nitro consumption and speed cap.
- Race progress and finish ordering.
- AI target-speed and recovery decisions.
- Race result adapter behavior, including trophies and durability integration.
- Cleanup of animation, physics, and audio resources on finish, restart, and load failure.

### 12.2 Browser and visual verification

- The WebGL canvas contains non-background pixels after loading.
- Player and opponent vehicles remain inside the expected camera frame.
- The camera does not clip into the vehicle, road, or guardrails during representative turns and impacts.
- HUD elements fit at desktop and smaller desktop window sizes without overlapping the vehicle or each other.
- Network inspection shows no unexpected asset 404 responses.
- Screenshots cover start, normal driving, drift, nitro, off-road, impact, and finish states.
- A two-minute performance run records frame pacing and checks for sustained resource growth.

### 12.3 End-to-end flow

The final acceptance flow is:

1. Select the Porsche 911-style player car and Nissan GT-R-style opponent in the existing garage.
2. Start the 3D race.
3. Complete the sprint using throttle, brake, steering, drifting, and nitro.
4. Reach the result screen.
5. Verify trophies and durability are updated exactly once.
6. Return to the garage and start a second race without stale objects, audio, or controls.

## 13. Out of Scope

- Migrating all existing vehicles.
- Multiple tracks or weather variants.
- Night racing or rain.
- Police pursuits.
- Open-world navigation.
- Online multiplayer.
- Mobile and touch controls.
- Complex vehicle damage or detachable body parts.
- Background music.

These items can be evaluated only after the daylight vertical slice meets visual, handling, performance, and integration targets.

## 14. Acceptance Criteria

The vertical slice is accepted when:

- The car, road, scenery, lighting, shadows, fog, and effects visibly share one 3D space.
- The race supports throttle, braking, continuous steering, drifting, off-road driving, collision, and nitro.
- The chase camera remains readable and free of clipping during all required states.
- The AI completes the track under the same collision rules.
- The complete garage-to-race-to-result flow works with existing rewards and durability.
- Required assets have documented usage rights.
- The target desktop experience runs close to 60 FPS at 1080p and remains stable for a two-minute race.
- Automated and browser-based verification passes without unexpected asset errors.
