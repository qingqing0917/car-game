export function createKeyboardInput(target = window) {
  const keys = new Set();
  const prevent = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

  const down = (event) => {
    keys.add(event.code);
    if (prevent.has(event.code)) event.preventDefault();
  };
  const up = (event) => keys.delete(event.code);
  const blur = () => keys.clear();

  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  target.addEventListener('blur', blur);

  return {
    read() {
      return {
        throttle: keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0,
        brake: keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0,
        steer: (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0)
          - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0),
        nitro: keys.has('Space'),
      };
    },
    dispose() {
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      target.removeEventListener('blur', blur);
      keys.clear();
    },
  };
}
