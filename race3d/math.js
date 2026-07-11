export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function approach(current, target, rate, dt) {
  return current + clamp(target - current, -rate * dt, rate * dt);
}
