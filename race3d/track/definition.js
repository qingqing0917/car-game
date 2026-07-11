import * as THREE from 'three';

export const TRACK_CONTROL_POINTS = Object.freeze([
  [0, 0, 0],
  [0, 2, -180],
  [80, 5, -360],
  [-50, 9, -560],
  [-150, 12, -760],
  [-40, 8, -980],
  [120, 4, -1200],
  [65, 2, -1420],
  [0, 0, -1660],
]);

function createCurve() {
  return new THREE.CatmullRomCurve3(
    TRACK_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'centripetal',
    0.5,
  );
}

export function createTrackSamples(count = 240) {
  const curve = createCurve();
  const points = curve.getSpacedPoints(count);
  const samples = [];
  let distance = 0;

  for (let index = 0; index <= count; index += 1) {
    if (index > 0) distance += points[index].distanceTo(points[index - 1]);
    const tangent = curve.getTangentAt(index / count).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    samples.push({
      index,
      center: points[index],
      tangent,
      right,
      distance,
      progress: 0,
    });
  }

  const totalDistance = samples.at(-1).distance;
  for (const sample of samples) sample.progress = sample.distance / totalDistance;
  return samples;
}

export function locateOnTrack(position, samples, hintIndex) {
  if (!samples.length) throw new Error('track samples are required');

  const hasHint = Number.isInteger(hintIndex);
  const start = hasHint ? Math.max(0, hintIndex - 12) : 0;
  const end = hasHint ? Math.min(samples.length - 1, hintIndex + 20) : samples.length - 1;
  let best = samples[start];
  let bestDistanceSq = position.distanceToSquared(best.center);

  for (let index = start + 1; index <= end; index += 1) {
    const sample = samples[index];
    const distanceSq = position.distanceToSquared(sample.center);
    if (distanceSq < bestDistanceSq) {
      best = sample;
      bestDistanceSq = distanceSq;
    }
  }

  const delta = position.clone().sub(best.center);
  return {
    index: best.index,
    progress: best.progress,
    lateralOffset: delta.dot(best.right),
    center: best.center,
    tangent: best.tangent,
    right: best.right,
  };
}
