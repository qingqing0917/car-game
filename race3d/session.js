import * as THREE from 'three';
import { QUALITY } from './config.js';
import { createOpponentController } from './ai/opponent.js';
import { ASSETS } from './assets/manifest.js';
import { loadRaceAssets } from './assets/load-assets.js';
import { createRaceAudio } from './audio/race-audio.js';
import { createChaseCamera } from './camera/chase-camera.js';
import { createRaceEffects } from './effects/race-effects.js';
import { createRaceHud } from './hud/race-hud.js';
import { createKeyboardInput } from './input/keyboard.js';
import { createPhysicsWorld } from './physics/world.js';
import { createRaceResult, racePosition } from './progress.js';
import { createScene } from './scene/create-scene.js';
import { buildTrack } from './track/build-track.js';
import { locateOnTrack } from './track/definition.js';
import { createVehicle } from './vehicle/create-vehicle.js';

export function createDisposalStack() {
  const resources = [];
  let disposed = false;
  return {
    use(resource) {
      if (disposed) throw new Error('session already disposed');
      resources.push(resource);
      return resource;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const resource of resources.reverse()) resource.dispose?.();
      resources.length = 0;
    },
  };
}

function startPose(sample, lateralOffset) {
  const position = sample.center.clone().addScaledVector(sample.right, lateralOffset);
  return {
    position,
    yaw: Math.atan2(-sample.tangent.x, -sample.tangent.z),
  };
}

function finishRacer(state, elapsedSeconds) {
  if (state.finished) return;
  state.finished = true;
  state.finishTime = elapsedSeconds;
  state.progress = 1;
}

function screenBounds(object, camera, canvas) {
  const bounds = new THREE.Box3().setFromObject(object);
  const rect = canvas.getBoundingClientRect();
  const projected = [];
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        const point = new THREE.Vector3(x, y, z).project(camera);
        projected.push({
          x: rect.left + (point.x + 1) * rect.width / 2,
          y: rect.top + (1 - point.y) * rect.height / 2,
        });
      }
    }
  }
  const left = Math.min(...projected.map((point) => point.x));
  const right = Math.max(...projected.map((point) => point.x));
  const top = Math.min(...projected.map((point) => point.y));
  const bottom = Math.max(...projected.map((point) => point.y));
  return { left, right, top, bottom };
}

export async function startRace3D({ mount, config, onFinish, onExit, onError }) {
  const stack = createDisposalStack();
  let disposed = false;
  let finished = false;
  let running = false;
  let paused = false;
  let contextLosses = 0;
  let frameId = 0;
  let frames = 0;
  let elapsedSeconds = 0;
  let lastFrame = performance.now();
  const timers = new Set();
  const timerResource = stack.use({
    dispose() { for (const timer of timers) clearTimeout(timer); timers.clear(); },
  });
  const schedule = (callback, delay) => {
    const timer = setTimeout(() => { timers.delete(timer); callback(); }, delay);
    timers.add(timer);
    return timer;
  };
  const hud = stack.use(createRaceHud(mount, onExit));
  hud.loading(0, '初始化 3D 场景');

  let sceneRuntime;
  let assets;
  let physics;
  let track;
  let player;
  let opponent;
  let effects;
  let playerState;
  let opponentState;

  const destroy = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    if (globalThis.window?.__race3dDebug) delete window.__race3dDebug;
    stack.dispose();
  };

  try {
    sceneRuntime = stack.use(createScene({
      mount,
      quality: QUALITY.high,
      onContextLost() {
        contextLosses += 1;
        paused = true;
        if (contextLosses > 1) hud.error('图形上下文重复丢失，请返回车库后重试。');
      },
      onContextRestored() { if (contextLosses === 1) paused = false; },
    }));
    assets = stack.use(await loadRaceAssets(sceneRuntime.renderer, (value) => hud.loading(value, '加载车辆与赛道材质')));
    sceneRuntime.scene.environment = assets.environment;
    sceneRuntime.scene.background = assets.background;
    sceneRuntime.scene.backgroundBlurriness = 0.015;
    sceneRuntime.scene.environmentIntensity = 0.9;
    physics = stack.use(await createPhysicsWorld());
    track = stack.use(buildTrack({ RAPIER: physics.RAPIER, world: physics.world, textures: assets.textures }));
    sceneRuntime.scene.add(track.group);

    player = stack.use(createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model: assets.playerModel,
      adapter: ASSETS.playerCar,
      start: startPose(track.samples[2], -2.1),
      tuning: { steeringScale: 1 },
    }));
    opponent = stack.use(createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model: assets.opponentModel,
      adapter: ASSETS.opponentCar,
      start: startPose(track.samples[2], 2.1),
      tuning: { steeringScale: 0.94 },
    }));
    sceneRuntime.scene.add(player.visual, opponent.visual);

    const input = stack.use(createKeyboardInput());
    const ai = stack.use(createOpponentController(track.samples));
    const chase = stack.use(createChaseCamera(sceneRuntime.camera, track.group));
    effects = stack.use(createRaceEffects(sceneRuntime.scene, hud.overlay, QUALITY.high));
    const audio = stack.use(createRaceAudio());
    audio.resume();

    playerState = { progress: 0, finished: false, finishTime: null, hint: 2 };
    opponentState = { progress: 0, finished: false, finishTime: null, hint: 2 };
    let playerLocation = locateOnTrack(player.getTelemetry().position, track.samples, playerState.hint);
    let opponentLocation = locateOnTrack(opponent.getTelemetry().position, track.samples, opponentState.hint);
    let currentInput = input.read();

    const completeRace = () => {
      if (finished) return;
      finished = true;
      running = false;
      onFinish?.(createRaceResult(playerState, opponentState));
    };

    const frame = (now) => {
      if (disposed) return;
      const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      frames += 1;
      currentInput = input.read();

      if (running && !paused && !finished) {
        elapsedSeconds += dt;
        const opponentInput = ai.update(dt, opponentLocation, opponent.getTelemetry());
        physics.step(dt, (fixedDt) => {
          player.update(currentInput, fixedDt, playerLocation);
          opponent.update(opponentInput, fixedDt, opponentLocation);
        });
        player.syncVisual();
        opponent.syncVisual();
        playerLocation = locateOnTrack(player.getTelemetry().position, track.samples, playerState.hint);
        opponentLocation = locateOnTrack(opponent.getTelemetry().position, track.samples, opponentState.hint);
        Object.assign(playerState, { progress: playerLocation.progress, hint: playerLocation.index });
        Object.assign(opponentState, { progress: opponentLocation.progress, hint: opponentLocation.index });
        if (playerState.progress >= 0.995) finishRacer(playerState, elapsedSeconds);
        if (opponentState.progress >= 0.995) finishRacer(opponentState, elapsedSeconds);
        if (playerState.finished || opponentState.finished) {
          completeRace();
          return;
        }
      }

      const playerTelemetry = player.getTelemetry();
      const opponentTelemetry = opponent.getTelemetry();
      chase.update(playerTelemetry, currentInput, dt || 1 / 60);
      effects.update({ player: playerTelemetry, steer: currentInput.steer }, dt);
      audio.updatePlayer({
        rpm: 900 + playerTelemetry.speed * 92,
        load: currentInput.throttle,
        speed: playerTelemetry.speed,
        slip: playerTelemetry.drifting ? 1 : 0,
        offRoad: !playerTelemetry.onRoad,
        nitroActive: playerTelemetry.nitroActive,
      });
      audio.updateOpponent({
        rpm: 900 + opponentTelemetry.speed * 88,
        load: 0.8,
        relativePosition: opponentTelemetry.position.clone().sub(playerTelemetry.position),
      });
      hud.update({
        speed: playerTelemetry.speed,
        position: racePosition(playerState, opponentState),
        progress: playerState.progress,
        nitro: playerTelemetry.nitro,
      });
      sceneRuntime.render();
      frameId = requestAnimationFrame(frame);
    };

    chase.update(player.getTelemetry(), { steer: 0 }, 1);
    hud.ready();
    const sequence = ['3', '2', '1', 'GO!'];
    sequence.forEach((text, index) => schedule(() => {
      hud.countdown(text);
      if (text === 'GO!') {
        running = true;
        schedule(() => hud.countdown(''), 600);
      }
    }, 450 + index * 720));
    frameId = requestAnimationFrame(frame);

    const debugDrive = (command, seconds) => {
      currentInput = command;
      const steps = Math.ceil(Math.max(0, seconds) * 60);
      for (let index = 0; index < steps; index += 1) {
        physics.step(1 / 60, (fixedDt) => player.update(command, fixedDt, playerLocation));
        player.syncVisual();
        playerLocation = locateOnTrack(player.getTelemetry().position, track.samples, playerState.hint);
        Object.assign(playerState, { progress: playerLocation.progress, hint: playerLocation.index });
        effects.update({ player: player.getTelemetry(), steer: command.steer }, 1 / 60);
      }
    };

    if (import.meta.env.DEV) {
      window.__race3dDebug = {
        finishPlayer() { finishRacer(playerState, elapsedSeconds); completeRace(); },
        playerScreenBounds() {
          return screenBounds(player.visual, sceneRuntime.camera, sceneRuntime.renderer.domElement);
        },
        drive(command, seconds) {
          debugDrive(command, seconds);
        },
        driveCurrent(seconds) {
          debugDrive(input.read(), seconds);
        },
        stress(seconds) {
          const telemetry = player.getTelemetry();
          telemetry.onRoad = false;
          const steps = Math.ceil(Math.max(0, seconds) * 10);
          for (let index = 0; index < steps; index += 1) {
            effects.update({ player: telemetry, steer: 1 }, 0.1);
          }
        },
        telemetry() {
          const playerTelemetry = player.getTelemetry();
          const opponentTelemetry = opponent.getTelemetry();
          const playerYaw = new THREE.Euler().setFromQuaternion(playerTelemetry.rotation, 'YXZ').y;
          return {
            player: {
              speed: playerTelemetry.speed,
              nitro: playerTelemetry.nitro,
              onRoad: playerTelemetry.onRoad,
              drifting: playerTelemetry.drifting,
              position: playerTelemetry.position.toArray(),
              yaw: playerYaw,
              yawRate: playerTelemetry.yawRate,
              colliderSize: playerTelemetry.colliderSize,
            },
            opponent: {
              speed: opponentTelemetry.speed,
              position: opponentTelemetry.position.toArray(),
            },
            playerProgress: playerState.progress,
            opponentProgress: opponentState.progress,
            input: { ...currentInput },
          };
        },
        stats() {
          return {
            frames,
            objectCount: sceneRuntime.scene.children.length,
            physicsBodies: physics.world.bodies.len(),
            particleActive: effects.activeCount(),
            disposed,
            paused,
            contextLosses,
          };
        },
      };
    }
  } catch (error) {
    hud.error(error.message);
    onError?.(error);
  }

  return { destroy };
}
