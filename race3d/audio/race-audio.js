function createNoiseBuffer(context, seconds = 2) {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  return buffer;
}

function ramp(param, value, context, seconds = 0.04) {
  const now = context.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(value, now + seconds);
}

export function createRaceAudio(providedContext) {
  const AudioCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!providedContext && !AudioCtor) {
    return { resume: async () => {}, updatePlayer() {}, updateOpponent() {}, impact() {}, dispose() {} };
  }
  const context = providedContext || new AudioCtor();
  const ownsContext = !providedContext;
  const master = context.createGain();
  master.gain.value = 0.56;
  master.connect(context.destination);

  const low = context.createOscillator();
  low.type = 'sawtooth';
  const lowGain = context.createGain();
  lowGain.gain.value = 0;
  low.connect(lowGain).connect(master);

  const mid = context.createOscillator();
  mid.type = 'square';
  const midFilter = context.createBiquadFilter();
  midFilter.type = 'lowpass';
  midFilter.frequency.value = 900;
  const midGain = context.createGain();
  midGain.gain.value = 0;
  mid.connect(midFilter).connect(midGain).connect(master);

  const noise = context.createBufferSource();
  noise.buffer = createNoiseBuffer(context);
  noise.loop = true;
  const noiseFilter = context.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 650;
  const windGain = context.createGain();
  windGain.gain.value = 0;
  noise.connect(noiseFilter).connect(windGain).connect(master);

  const opponent = context.createOscillator();
  opponent.type = 'sawtooth';
  const opponentGain = context.createGain();
  opponentGain.gain.value = 0;
  const opponentPanner = context.createPanner();
  opponentPanner.distanceModel = 'inverse';
  opponentPanner.refDistance = 3;
  opponentPanner.maxDistance = 80;
  opponent.connect(opponentGain).connect(opponentPanner).connect(master);

  [low, mid, noise, opponent].forEach((source) => source.start());
  let disposed = false;

  return {
    async resume() { if (context.state === 'suspended') await context.resume(); },
    updatePlayer({ rpm = 900, load = 0, speed = 0, slip = 0, offRoad = false, nitroActive = false }) {
      if (disposed) return;
      const base = 34 + rpm / 55;
      ramp(low.frequency, base, context);
      ramp(mid.frequency, base * 2.03, context);
      ramp(lowGain.gain, 0.035 + load * 0.055 + (nitroActive ? 0.03 : 0), context);
      ramp(midGain.gain, 0.008 + load * 0.018, context);
      ramp(noiseFilter.frequency, 450 + speed * 22, context);
      ramp(windGain.gain, Math.min(0.15, speed / 700 + slip * 0.06 + (offRoad ? 0.05 : 0)), context);
    },
    updateOpponent({ rpm = 900, load = 0, relativePosition = { x: 0, y: 0, z: -10 } }) {
      if (disposed) return;
      ramp(opponent.frequency, 32 + rpm / 58, context);
      ramp(opponentGain.gain, 0.018 + load * 0.035, context);
      opponentPanner.positionX.value = relativePosition.x;
      opponentPanner.positionY.value = relativePosition.y;
      opponentPanner.positionZ.value = relativePosition.z;
    },
    impact(strength) {
      if (disposed) return;
      const source = context.createBufferSource();
      source.buffer = createNoiseBuffer(context, 0.16);
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      const gain = context.createGain();
      gain.gain.setValueAtTime(Math.min(0.35, strength * 0.28), context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);
      source.connect(filter).connect(gain).connect(master);
      source.start();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      [low, mid, noise, opponent].forEach((source) => { try { source.stop(); } catch {} source.disconnect(); });
      master.disconnect();
      if (ownsContext) context.close();
    },
  };
}
