export function createRaceHud(mount, onExit) {
  const root = document.createElement('div');
  root.className = 'race3d-hud';
  root.innerHTML = `
    <div class="race3d-position">1 / 2</div>
    <div class="race3d-progress"><i></i></div>
    <div class="race3d-speed"><strong>0</strong><span>KM/H</span></div>
    <div class="race3d-nitro" aria-label="氮气"><i></i></div>
    <div class="race3d-loading"><strong>准备比赛</strong><i></i></div>
    <div class="race3d-countdown" hidden></div>
    <div class="race3d-error" hidden><strong>3D 比赛无法启动</strong><p></p><button type="button">返回车库</button></div>`;
  const overlay = document.createElement('div');
  overlay.className = 'race3d-speed-overlay';
  mount.append(root, overlay);

  const speed = root.querySelector('.race3d-speed strong');
  const position = root.querySelector('.race3d-position');
  const progress = root.querySelector('.race3d-progress i');
  const nitro = root.querySelector('.race3d-nitro i');
  const loading = root.querySelector('.race3d-loading');
  const loadingLabel = loading.querySelector('strong');
  const loadingBar = loading.querySelector('i');
  const countdownNode = root.querySelector('.race3d-countdown');
  const error = root.querySelector('.race3d-error');
  error.querySelector('button').addEventListener('click', () => onExit?.());

  return {
    overlay,
    loading(value, label) {
      loading.hidden = false;
      loadingLabel.textContent = label;
      loadingBar.style.width = `${Math.round(value * 100)}%`;
    },
    ready() { loading.hidden = true; },
    countdown(text) {
      countdownNode.hidden = !text;
      countdownNode.textContent = text || '';
    },
    update(telemetry) {
      speed.textContent = String(Math.round(telemetry.speed * 3.6));
      position.textContent = `${telemetry.position} / 2`;
      progress.style.width = `${Math.round(telemetry.progress * 100)}%`;
      nitro.style.width = `${Math.round(telemetry.nitro * 100)}%`;
    },
    error(message) {
      loading.hidden = true;
      countdownNode.hidden = true;
      error.hidden = false;
      error.querySelector('p').textContent = message;
    },
    dispose() { root.remove(); overlay.remove(); },
  };
}
