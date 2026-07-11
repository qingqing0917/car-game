import * as THREE from 'three';
import { TRACK_WIDTH } from '../config.js';
import { computeHandling } from './handling.js';

const FORWARD = new THREE.Vector3(0, 0, -1);
const RIGHT = new THREE.Vector3(1, 0, 0);

function normalizedModel(model, adapter) {
  const root = model.clone(true);
  root.scale.setScalar(adapter.scale || 1);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.sub(center);
  root.rotation.y = adapter.rotationY || 0;
  root.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
  root.updateMatrixWorld(true);
  return { root, size: box.getSize(new THREE.Vector3()) };
}

export function createVehicle({ RAPIER, world, model, adapter, start, tuning = {} }) {
  const visual = new THREE.Group();
  const normalized = normalizedModel(model, adapter);
  visual.add(normalized.root);

  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(start.position.x, start.position.y + 0.9, start.position.z)
      .setRotation({ x: 0, y: Math.sin(start.yaw / 2), z: 0, w: Math.cos(start.yaw / 2) })
      .setLinearDamping(0.2)
      .setAngularDamping(2.5),
  );
  body.setEnabledRotations(false, true, false, true);

  const halfWidth = Math.max(0.82, normalized.size.x * 0.34);
  const halfHeight = Math.max(0.42, normalized.size.y * 0.34);
  const halfLength = Math.max(1.65, normalized.size.z * 0.34);
  world.createCollider(
    RAPIER.ColliderDesc.roundCuboid(halfWidth, halfHeight, halfLength, 0.12)
      .setFriction(0.01)
      .setRestitution(0.05),
    body,
  );

  const wheels = (adapter.wheels || [])
    .map((name) => normalized.root.getObjectByName(name))
    .filter(Boolean);
  let nitro = 1;
  let drifting = false;
  let nitroActive = false;
  let onRoad = true;
  let traveled = 0;
  let lastPosition = new THREE.Vector3(start.position.x, start.position.y, start.position.z);
  let disposed = false;
  let controlledYaw = start.yaw;
  let controlledYawRate = 0;

  function update(input, dt, trackLocation) {
    if (disposed) return;
    const rotation = body.rotation();
    const quaternion = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w);
    const forward = FORWARD.clone().applyQuaternion(quaternion).normalize();
    const right = RIGHT.clone().applyQuaternion(quaternion).normalize();
    const velocity = body.linvel();
    const horizontalVelocity = new THREE.Vector3(velocity.x, 0, velocity.z);
    onRoad = Math.abs(trackLocation.lateralOffset) <= TRACK_WIDTH / 2 + 0.8;

    const next = computeHandling({
      forwardSpeed: horizontalVelocity.dot(forward),
      lateralSpeed: horizontalVelocity.dot(right),
      yawRate: controlledYawRate,
      onRoad,
      nitro,
    }, input, dt);

    nitro = next.nitro;
    drifting = next.drifting;
    nitroActive = next.nitroActive;
    const nextVelocity = forward.multiplyScalar(next.forwardSpeed)
      .add(right.multiplyScalar(next.lateralSpeed));
    controlledYawRate = next.yawRate * (tuning.steeringScale || 1);
    controlledYaw += controlledYawRate * dt;
    body.setLinvel({ x: nextVelocity.x, y: velocity.y, z: nextVelocity.z }, true);
    body.setRotation({
      x: 0,
      y: Math.sin(controlledYaw / 2),
      z: 0,
      w: Math.cos(controlledYaw / 2),
    }, true);
    body.setAngvel({ x: 0, y: controlledYawRate, z: 0 }, true);
    if (body.translation().y > trackLocation.center.y + 1.6) {
      body.addForce({ x: 0, y: -18, z: 0 }, true);
    }
  }

  function syncVisual() {
    if (disposed) return;
    const position = body.translation();
    const rotation = body.rotation();
    visual.position.set(position.x, position.y, position.z);
    visual.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    const current = visual.position;
    traveled += current.distanceTo(lastPosition);
    lastPosition = current.clone();
    for (const wheel of wheels) wheel.rotation.x = -traveled / 0.34;
  }

  function getTelemetry() {
    const velocity = body.linvel();
    return {
      speed: Math.hypot(velocity.x, velocity.z),
      drifting,
      nitro,
      nitroActive,
      onRoad,
      yawRate: controlledYawRate,
      position: visual.position.clone(),
      rotation: visual.quaternion.clone(),
      body,
      colliderSize: { halfWidth, halfHeight, halfLength },
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    visual.removeFromParent();
    world.removeRigidBody(body);
  }

  syncVisual();
  return { visual, body, update, syncVisual, getTelemetry, dispose };
}
