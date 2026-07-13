import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createPhysicsWorld } from '../../race3d/physics/world.js';
import { buildTrack } from '../../race3d/track/build-track.js';
import { locateOnTrack } from '../../race3d/track/definition.js';
import { createVehicle } from '../../race3d/vehicle/create-vehicle.js';

describe('track physics', () => {
  it('keeps the vehicle collider close to the visible body size', async () => {
    const physics = await createPhysicsWorld();
    const model = new THREE.Group();
    model.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshBasicMaterial()));
    const vehicle = createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model,
      adapter: { scale: 1, wheels: [] },
      start: { position: new THREE.Vector3(), yaw: 0 },
    });
    const { colliderSize } = vehicle.getTelemetry();
    expect(colliderSize.halfWidth).toBeGreaterThanOrEqual(2 * 0.44);
    expect(colliderSize.halfLength).toBeGreaterThanOrEqual(4 * 0.47);
    vehicle.dispose();
    physics.dispose();
  });

  it('supports a vehicle at the starting road surface', async () => {
    const physics = await createPhysicsWorld();
    const track = buildTrack({
      RAPIER: physics.RAPIER,
      world: physics.world,
      textures: {
        diffuse: new THREE.Texture(),
        normal: new THREE.Texture(),
        roughness: new THREE.Texture(),
      },
    });
    const model = new THREE.Group();
    model.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshBasicMaterial()));
    const startSample = track.samples[2];
    const vehicle = createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model,
      adapter: { scale: 1, wheels: [] },
      start: {
        position: startSample.center.clone(),
        yaw: Math.atan2(-startSample.tangent.x, -startSample.tangent.z),
      },
    });
    let location = locateOnTrack(vehicle.getTelemetry().position, track.samples, 2);
    for (let frame = 0; frame < 180; frame += 1) {
      physics.step(1 / 60, (dt) => vehicle.update(
        { throttle: 0, brake: 0, steer: 0, nitro: false },
        dt,
        location,
      ));
      vehicle.syncVisual();
      location = locateOnTrack(vehicle.getTelemetry().position, track.samples, location.index);
    }
    expect(vehicle.getTelemetry().position.y).toBeGreaterThan(0.2);
    vehicle.dispose();
    track.dispose();
    physics.dispose();
  });

  it('keeps an accelerating vehicle above segmented road colliders', async () => {
    const physics = await createPhysicsWorld();
    const track = buildTrack({
      RAPIER: physics.RAPIER,
      world: physics.world,
      textures: { diffuse: new THREE.Texture(), normal: new THREE.Texture(), roughness: new THREE.Texture() },
    });
    const model = new THREE.Group();
    model.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshBasicMaterial()));
    const startSample = track.samples[2];
    const vehicle = createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model,
      adapter: { scale: 1, wheels: [] },
      start: {
        position: startSample.center.clone().addScaledVector(startSample.right, -1.6),
        yaw: Math.atan2(-startSample.tangent.x, -startSample.tangent.z),
      },
    });
    let location = locateOnTrack(vehicle.getTelemetry().position, track.samples, 2);
    for (let frame = 0; frame < 180; frame += 1) {
      physics.step(1 / 60, (dt) => vehicle.update(
        { throttle: 1, brake: 0, steer: 0, nitro: false },
        dt,
        location,
      ));
      vehicle.syncVisual();
      location = locateOnTrack(vehicle.getTelemetry().position, track.samples, location.index);
    }
    expect(vehicle.getTelemetry().speed).toBeGreaterThan(15);
    expect(vehicle.getTelemetry().position.y).toBeGreaterThan(0.2);
    vehicle.dispose();
    track.dispose();
    physics.dispose();
  });

  it('curves the velocity path during continuous steering', async () => {
    const physics = await createPhysicsWorld();
    const track = buildTrack({
      RAPIER: physics.RAPIER,
      world: physics.world,
      textures: { diffuse: new THREE.Texture(), normal: new THREE.Texture(), roughness: new THREE.Texture() },
    });
    const model = new THREE.Group();
    model.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshBasicMaterial()));
    const startSample = track.samples[2];
    const startPosition = startSample.center.clone();
    const vehicle = createVehicle({
      RAPIER: physics.RAPIER,
      world: physics.world,
      model,
      adapter: { scale: 1, wheels: [] },
      start: {
        position: startPosition,
        yaw: Math.atan2(-startSample.tangent.x, -startSample.tangent.z),
      },
    });
    let location = locateOnTrack(vehicle.getTelemetry().position, track.samples, 2);
    for (let frame = 0; frame < 120; frame += 1) {
      physics.step(1 / 60, (dt) => vehicle.update(
        { throttle: 1, brake: 0, steer: 1, nitro: false },
        dt,
        location,
      ));
      vehicle.syncVisual();
      location = locateOnTrack(vehicle.getTelemetry().position, track.samples, location.index);
    }
    expect(Math.abs(vehicle.getTelemetry().position.x - startPosition.x)).toBeGreaterThan(0.5);
    vehicle.dispose();
    track.dispose();
    physics.dispose();
  });
});
