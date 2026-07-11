import { describe, expect, it } from 'vitest';
import { createRaceResult, racePosition } from '../../race3d/progress.js';

describe('race progress', () => {
  it('orders racers by finish time before progress', () => {
    expect(racePosition(
      { finished: true, finishTime: 95 },
      { finished: true, finishTime: 96 },
    )).toBe(1);
  });

  it('emits a plain integration result', () => {
    expect(createRaceResult(
      { finished: true, finishTime: 95 },
      { finished: false, progress: 0.9 },
    )).toEqual({
      youWin: true,
      playerFinishTime: 95,
      opponentFinishTime: null,
      completed: true,
    });
  });
});
