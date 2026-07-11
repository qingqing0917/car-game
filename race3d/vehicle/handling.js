import { approach, clamp } from '../math.js';

export function computeHandling(state, input, dt) {
  const speedRatio = clamp(Math.abs(state.forwardSpeed) / 80, 0, 1);
  const steeringAuthority = 1 - speedRatio * 0.62;
  const drifting = Math.abs(input.steer) > 0.35
    && input.brake > 0.2
    && state.forwardSpeed > 18;
  const grip = state.onRoad ? (drifting ? 1.35 : 5.8) : 2.2;
  const drag = state.onRoad ? 0.9 : 3.4;
  const drive = input.throttle * 22 - input.brake * 30;
  const nitroActive = input.nitro && state.nitro > 0.02 && state.forwardSpeed > 20;
  const speedCap = nitroActive ? 88 : 76;

  return {
    forwardSpeed: clamp(
      state.forwardSpeed + (drive + (nitroActive ? 18 : 0) - drag) * dt,
      -12,
      speedCap,
    ),
    lateralSpeed: approach(
      state.lateralSpeed,
      0,
      grip * Math.max(1, Math.abs(state.lateralSpeed)),
      dt,
    ),
    yawRate: approach(
      state.yawRate,
      -input.steer * steeringAuthority * (drifting ? 1.7 : 1.15),
      4.5,
      dt,
    ),
    nitro: clamp(state.nitro + (nitroActive ? -0.32 : 0.055) * dt, 0, 1),
    drifting,
    nitroActive,
  };
}
