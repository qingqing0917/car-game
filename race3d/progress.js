export function racePosition(player, opponent) {
  if (player.finished && opponent.finished) {
    return player.finishTime <= opponent.finishTime ? 1 : 2;
  }
  if (player.finished) return 1;
  if (opponent.finished) return 2;
  return player.progress >= opponent.progress ? 1 : 2;
}

export function createRaceResult(player, opponent) {
  return {
    youWin: racePosition(player, opponent) === 1,
    playerFinishTime: player.finished ? player.finishTime : null,
    opponentFinishTime: opponent.finished ? opponent.finishTime : null,
    completed: Boolean(player.finished || opponent.finished),
  };
}
