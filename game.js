/* ═══════════════════════════════════════════════
   赛车场 —— 游戏逻辑
   ═══════════════════════════════════════════════ */

/* ---------- 车辆固定等级 ---------- */
function carPower(carId) {
  const car = carById(carId);
  const offroadBoost = (car.offroad || 0) >= 8 ? 1 : 0;
  return Math.min(16, 8 + Math.round(car.bonus * 1.5) + offroadBoost);
}

function carPowerLabel(carId) {
  return `等级 ${carPower(carId)}`;
}

const TRACK_MAPS = [
  {
    id: 'race',
    emoji: '🏎️',
    name: '赛车地图',
    desc: '柏油赛道，弯道快，只有一小段泥地。',
    bg: 'linear-gradient(155deg, #35893c 0%, #2b7331 55%, #245f2a 100%)',
    land: 'grass',
    waves: 2.5,
    ampScale: 1,
    road: ['#e8ecf0', '#d5232d', '#2b3038', '#3a414d'],
    dirt: ['#6b4020', '#8d5b2f', '#b67d41'],
    segments: [{ from: 0.42, to: 0.53 }],
    obstacles: 0,
    obstacleTypes: ['🚧', '🛢️', '🪨'],
    tip: '赛车地图：柏油路很快，只有一小段泥地要小心。',
  },
  {
    id: 'road',
    emoji: '🛣️',
    name: '马路地图',
    desc: '城市马路，有太阳、大楼和街道障碍。',
    bg: 'radial-gradient(circle at 82% 14%, #ffe27a 0 32px, rgba(255,226,122,.45) 33px 58px, transparent 60px), linear-gradient(155deg, #8db7d7 0%, #617b91 48%, #3e4c5a 100%)',
    land: 'city',
    waves: 1.55,
    ampScale: 0.72,
    road: ['#c7ced6', '#79838f', '#252b33', '#343c47'],
    dirt: ['#4a515c', '#66707c', '#7f8a97'],
    segments: [],
    obstacles: 0,
    obstacleTypes: ['🚧', '🚦', '🕳️'],
    tip: '马路地图：太阳照着城市大楼，道路比较直，可以放开跑！',
  },
  {
    id: 'highway',
    emoji: '🛤️',
    name: '高速公路地图',
    desc: '宽阔多车道高速，有护栏、水泥隔离带、路牌和施工区。',
    bg: 'linear-gradient(180deg, #b8c9d4 0%, #d4d0c5 46%, #aaa296 100%)',
    land: 'highway',
    waves: 1.15,
    ampScale: 0.46,
    road: ['#c8ccd0', '#9ca3aa', '#242a31', '#343b43'],
    dirt: ['#b7a27d', '#c6b18c', '#d6c39d'],
    segments: [{ from: 0.50, to: 0.62 }],
    obstacles: 0,
    obstacleTypes: ['🚧', '🛢️', '⚠️'],
    tip: '高速公路地图：路又宽又直，全场速度最快！',
  },
  {
    id: 'offroad',
    emoji: '⛰️',
    name: '越野地图',
    desc: '泥地山路，越野等级越高越稳。',
    bg: 'linear-gradient(155deg, #31592c 0%, #4d3f25 55%, #2a3d24 100%)',
    land: 'forest',
    waves: 3.1,
    ampScale: 1.18,
    road: ['#5a3b23', '#6a4628', '#805632', '#9b6a3c'],
    dirt: ['#513016', '#78491f', '#a16d35'],
    segments: [{ from: 0.08, to: 0.34 }, { from: 0.42, to: 0.66 }, { from: 0.74, to: 0.94 }],
    obstacles: 0,
    obstacleTypes: ['🪨', '🪵', '🌲'],
    tip: '越野地图：泥地很多，坦克和越野车会更占优势。',
  },
  {
    id: 'desert',
    emoji: '🏜️',
    name: '沙漠地图',
    desc: '沙地拉力，路面松软，障碍更多。',
    bg: 'linear-gradient(155deg, #cfa763 0%, #b8823d 55%, #8d5c28 100%)',
    land: 'desert',
    waves: 2.2,
    ampScale: 0.92,
    road: ['#e2bd76', '#c58a3f', '#9f6b32', '#c8904d'],
    dirt: ['#8c5b29', '#b57a39', '#d09a52'],
    segments: [{ from: 0.12, to: 0.36 }, { from: 0.48, to: 0.88 }],
    obstacles: 0,
    obstacleTypes: ['🪨', '🌵', '🛢️'],
    weather: 'sand',
    stormChance: 0.38,
    tip: '沙漠地图：沙地会拖慢普通车，越野等级高更好跑。',
  },
  {
    id: 'snow',
    emoji: '❄️',
    name: '雪地地图',
    desc: '冰雪路面，视觉更冷，弯道更滑。',
    bg: 'linear-gradient(155deg, #d9e9f5 0%, #9bb7c9 55%, #6d879b 100%)',
    land: 'snow',
    waves: 2.9,
    ampScale: 1.05,
    road: ['#f4fbff', '#8dc5e8', '#5f7f91', '#8eaabd'],
    dirt: ['#7b98aa', '#a8c5d6', '#d9edf7'],
    segments: [{ from: 0.22, to: 0.40 }, { from: 0.58, to: 0.78 }],
    obstacles: 0,
    obstacleTypes: ['🧊', '🪨', '🚧'],
    weather: 'snow',
    snowCover: true,
    tip: '雪地地图：冰雪路段也会考验抓地力，越野等级高更稳。',
  },
  {
    id: 'lake',
    emoji: '🌊',
    name: '湖水地图',
    desc: '有几段浅水路，水陆车可以直接冲过去。',
    bg: 'linear-gradient(155deg, #78c6df 0%, #3f88a8 48%, #25647d 100%)',
    land: 'water',
    waves: 2.35,
    ampScale: 0.9,
    road: ['#d8edf5', '#71b8c9', '#28536a', '#3f7c91'],
    dirt: ['#2c9fbe', '#55c3dc', '#9ee9f4'],
    segments: [{ from: 0.20, to: 0.36 }, { from: 0.58, to: 0.78 }],
    waterSegments: [{ from: 0.20, to: 0.36 }, { from: 0.58, to: 0.78 }],
    obstacles: 0,
    obstacleTypes: ['🌊', '🪨', '🚧'],
    weather: 'mist',
    tip: '湖水地图：普通车进水会变慢，水陆豹 Panther XL 可以在水里开。',
  },
];

/* ---------- 存档 ---------- */
const SAVE_KEY = 'engine-battle-save-v1';
let state = {
  trophies: 0,
  ownedCars: ['porsche'],
  myCar: 'porsche',
  oppCar: 'random',
  trackMap: 'race',
  carWear: {},
  carDamage: {},
};

const REPAIR_COST = 1;
const DAMAGE_AFTER_RACES = 50;
const DAMAGE_PARTS = ['发动机', '左前轮', '右后轮', '前保险杠', '后保险杠', '车灯', '刹车', '悬挂'];

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) Object.assign(state, JSON.parse(raw));
  } catch (e) { /* 存档坏了就重新开始 */ }
  const validCarIds = CARS.map(car => car.id);
  state.ownedCars = state.ownedCars.filter(id => validCarIds.includes(id));
  if (!state.ownedCars.length) state.ownedCars = ['porsche'];
  state.carWear = state.carWear && typeof state.carWear === 'object' ? state.carWear : {};
  state.carDamage = state.carDamage && typeof state.carDamage === 'object' ? state.carDamage : {};
  Object.keys(state.carWear).forEach(id => { if (!validCarIds.includes(id)) delete state.carWear[id]; });
  Object.keys(state.carDamage).forEach(id => { if (!validCarIds.includes(id)) delete state.carDamage[id]; });
  if (!state.ownedCars.includes(state.myCar)) state.myCar = state.ownedCars[0];
  if (state.oppCar !== 'random' && !validCarIds.includes(state.oppCar)) state.oppCar = 'random';
  if (!TRACK_MAPS.some(m => m.id === state.trackMap)) state.trackMap = 'race';
}
function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }

/* ---------- 小工具 ---------- */
const $ = (sel) => document.querySelector(sel);
function carById(id) { return CARS.find(c => c.id === id); }
function mapById(id) { return TRACK_MAPS.find(m => m.id === id) || TRACK_MAPS[0]; }
function damageFor(id) { return state.carDamage[id] || null; }
function wearFor(id) { return Math.max(0, Math.min(DAMAGE_AFTER_RACES, state.carWear[id] || 0)); }
function isCarDamaged(id) { return !!damageFor(id); }
function randomDamagePart() { return DAMAGE_PARTS[Math.floor(Math.random() * DAMAGE_PARTS.length)]; }
function ensureRaceReady() {
  if (!isCarDamaged(state.myCar)) return true;
  const car = carById(state.myCar);
  const damage = damageFor(state.myCar);
  $('#modal-body').innerHTML = `
    <div class="result-emoji">🔧</div>
    <div class="result-title lose">赛车坏了！</div>
    <div class="result-sub">${car.name} 的 ${damage.part} 坏了，不能出战。</div>
    <div class="result-sub">去汽车修理站花 ${REPAIR_COST} 个奖杯修好。</div>
    <div class="modal-btns">
      <button class="big-btn" id="modal-garage">🔧 去修理站</button>
    </div>`;
  $('#modal').classList.remove('hidden');
  $('#modal-garage').addEventListener('click', () => {
    $('#modal').classList.add('hidden');
    renderGarage();
    showScreen('#screen-garage');
    document.getElementById('repair-station')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  return false;
}

const RACE_REAR_IMAGES = {
  porsche: { src: 'assets/cars/porsche-rear.png', x: 0, y: 0, width: 300, height: 450 },
  gtr: { src: 'assets/cars/gtr-rear.png', x: 0, y: 0, width: 300, height: 450 },
  benzsedan: { src: 'assets/cars/benzsedan-rear.png', x: 0, y: 0, width: 300, height: 450 },
  mclaren: { src: 'assets/cars/mclaren-rear.png', x: 0, y: 0, width: 300, height: 450 },
  wrangler: { src: 'assets/cars/wrangler-rear.png', x: 0, y: 0, width: 300, height: 450 },
  huracan: { src: 'assets/cars/huracan-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank300: { src: 'assets/cars/tank300-rear.png', x: 0, y: 0, width: 300, height: 450 },
  ferrari: { src: 'assets/cars/ferrari-rear.png', x: 0, y: 0, width: 300, height: 450 },
  bronco: { src: 'assets/cars/bronco-rear.png', x: 0, y: 0, width: 300, height: 450 },
  lambo: { src: 'assets/cars/lambo-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank400: { src: 'assets/cars/tank400-rear.png', x: 0, y: 0, width: 300, height: 450 },
  f40: { src: 'assets/cars/f40-rear.png', x: 0, y: 0, width: 300, height: 450 },
  defender: { src: 'assets/cars/defender-rear.png', x: 0, y: 0, width: 300, height: 450 },
  koenig: { src: 'assets/cars/koenig-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank500: { src: 'assets/cars/tank500-rear.png', x: 0, y: 0, width: 300, height: 450 },
  wenjie: { src: 'assets/cars/wenjie-rear.png', x: 0, y: 0, width: 300, height: 450 },
  raptor: { src: 'assets/cars/raptor-rear.png?v=2', x: 0, y: 0, width: 300, height: 450 },
  xiangjie: { src: 'assets/cars/xiangjie-rear.png', x: 0, y: 0, width: 300, height: 450 },
  benzg63: { src: 'assets/cars/benzg63-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank600: { src: 'assets/cars/tank600-rear.png', x: 0, y: 0, width: 300, height: 450 },
  bugatti: { src: 'assets/cars/bugatti-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank700: { src: 'assets/cars/tank700-rear.png', x: 0, y: 0, width: 300, height: 450 },
  zunjie: { src: 'assets/cars/zunjie-rear.png', x: 0, y: 0, width: 300, height: 450 },
  tank800: { src: 'assets/cars/tank800-rear.png', x: 0, y: 0, width: 300, height: 450 },
  mammoth: { src: 'assets/cars/mammoth-rear.png', x: 0, y: 0, width: 300, height: 450 },
  trex: { src: 'assets/cars/trex-rear.png', x: 0, y: 0, width: 300, height: 450 },
  fordf50: { src: 'assets/cars/fordf50-rear.png', x: 0, y: 0, width: 300, height: 450 },
  jaguarcx75: { src: 'assets/cars/jaguarcx75-race-top.png', x: 0, y: 0, width: 300, height: 450 },
  tomahawk: { src: 'assets/cars/porsche-rear.png', x: 0, y: 0, width: 300, height: 450 },
  panther: { src: 'assets/cars/wrangler-rear.png', x: 0, y: 0, width: 300, height: 450 },
  hellcat: { src: 'assets/cars/gtr-rear.png', x: 0, y: 0, width: 300, height: 450 },
  viper: { src: 'assets/cars/ferrari-rear.png', x: 0, y: 0, width: 300, height: 450 },
  silverghost: { src: 'assets/cars/benzsedan-rear.png', x: 0, y: 0, width: 300, height: 450 },
};

function raceCarSVG(carId) {
  const rear = RACE_REAR_IMAGES[carId];
  if (rear && race && race.driveMode) {
    return `<svg class="car-svg car-rear-photo" viewBox="0 0 300 450" xmlns="http://www.w3.org/2000/svg">
      <image href="${rear.src}" x="${rear.x}" y="${rear.y}" width="${rear.width}" height="${rear.height}" preserveAspectRatio="xMidYMid meet"/>
    </svg>`;
  }
  return carSVG(carId);
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

function updateTrophyBar(pop) {
  $('#trophy-count').textContent = state.trophies;
  if (pop) {
    const box = $('.trophy-box');
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
  }
}

/* ---------- 音效（WebAudio 小合成器） ---------- */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function beep(freq, dur = 0.12, type = 'square', vol = 0.15, when = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function vroom() {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(60, t);
  osc.frequency.exponentialRampToValueAtTime(280, t + 0.7);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + 0.9);
}
function winFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 'triangle', 0.2, i * 0.15));
}
function loseTone() {
  [330, 262, 196].forEach((f, i) => beep(f, 0.25, 'triangle', 0.15, i * 0.2));
}

/* ═══════════ 车库界面 ═══════════ */

function renderGarage() {
  // 我的车
  const grid = $('#my-cars');
  grid.innerHTML = '';
  CARS.forEach(car => {
    const owned = state.ownedCars.includes(car.id);
    const damage = damageFor(car.id);
    const wear = wearFor(car.id);
    const el = document.createElement('div');
    el.className = 'car-card' + (owned ? '' : ' locked') + (state.myCar === car.id ? ' selected' : '') + (damage ? ' damaged' : '');
    el.innerHTML = `
      ${['f40', 'koenig'].includes(car.id) ? `<button class="btn-3d" data-car-3d="${car.id}">🧊 看 3D 模型</button>` : ''}
      ${damage ? `<div class="damage-ribbon">⚠ ${damage.part} 损坏</div>` : ''}
      ${carSVG(car.id)}
      <div class="car-name">${car.name}</div>
      <div class="car-brand">${car.brand.toUpperCase()}${car.offroad ? ` <span class="terrain-badge">越野 ${car.offroad}</span>` : ''}${car.amphibious ? ` <span class="terrain-badge amphibious-badge">水陆</span>` : ''}</div>
      ${owned ? `<div class="wear-meter ${damage ? 'broken' : ''}">
        <span>耐久 ${wear}/${DAMAGE_AFTER_RACES}</span>
        <i style="width:${(wear / DAMAGE_AFTER_RACES * 100).toFixed(0)}%"></i>
      </div>` : ''}
      <div class="car-meta">
        <span class="car-stars">${'★'.repeat(car.bonus + 1)}${'☆'.repeat(6 - car.bonus - 1)}</span>
        ${owned
          ? `<span class="${damage ? 'car-broken-label' : 'owned-label'}">${damage ? '需修理' : '已拥有'}</span>`
          : `<button class="buy-btn" data-buy-car="${car.id}" ${state.trophies < car.price ? 'disabled' : ''}>🏆 ${car.price} 买</button>`}
      </div>`;
    if (owned) {
      el.addEventListener('click', () => { ensureAudio(); beep(700, .08); state.myCar = car.id; save(); renderGarage(); });
    }
    grid.appendChild(el);
  });

  grid.querySelectorAll('[data-buy-car]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      buyCar(btn.dataset.buyCar);
    });
  });

  renderRepairStation();
  grid.querySelectorAll('[data-car-3d]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      ensureAudio();
      beep(880, .1, 'triangle', .2);
      open3D(btn.getAttribute('data-car-3d'));
    });
  });

  // 对手的车
  const row = $('#opp-cars');
  row.innerHTML = '';
  const randomChip = document.createElement('div');
  randomChip.className = 'opp-chip random-chip' + (state.oppCar === 'random' ? ' selected' : '');
  randomChip.innerHTML = `<div class="dice">🎲</div><div class="chip-name">随机</div>`;
  randomChip.addEventListener('click', () => { ensureAudio(); beep(500, .08); state.oppCar = 'random'; save(); renderGarage(); });
  row.appendChild(randomChip);
  CARS.forEach(car => {
    const el = document.createElement('div');
    el.className = 'opp-chip' + (state.oppCar === car.id ? ' selected' : '');
    el.innerHTML = `${carSVG(car.id)}<div class="chip-name">${car.name}</div>`;
    el.addEventListener('click', () => { ensureAudio(); beep(500, .08); state.oppCar = car.id; save(); renderGarage(); });
    row.appendChild(el);
  });

  // 地图选择
  const maps = $('#track-maps');
  maps.innerHTML = '';
  TRACK_MAPS.forEach(map => {
    const el = document.createElement('button');
    el.className = 'map-card' + (state.trackMap === map.id ? ' selected' : '');
    el.type = 'button';
    el.innerHTML = `
      <span class="map-emoji">${map.emoji}</span>
      <span class="map-info">
        <span class="map-name">${map.name}</span>
        <span class="map-desc">${map.desc}</span>
      </span>`;
    el.addEventListener('click', () => {
      ensureAudio();
      beep(620, .08, 'triangle', .16);
      state.trackMap = map.id;
      save();
      renderGarage();
    });
    maps.appendChild(el);
  });

  updateTrophyBar();
}

function renderRepairStation() {
  const list = $('#repair-list');
  if (!list) return;
  const damagedCars = state.ownedCars
    .filter(id => isCarDamaged(id))
    .map(id => ({ car: carById(id), damage: damageFor(id) }))
    .filter(item => item.car);

  if (!damagedCars.length) {
    list.innerHTML = `
      <div class="repair-empty">
        <span class="repair-icon">🔧</span>
        <span>现在没有坏车。每台车跑满 ${DAMAGE_AFTER_RACES} 局后，可能会随机坏一个部位。</span>
      </div>`;
    return;
  }

  list.innerHTML = damagedCars.map(({ car, damage }) => `
    <div class="repair-card">
      <div class="repair-car">
        ${carSVG(car.id)}
        <div>
          <div class="repair-name">${car.name}</div>
          <div class="repair-damage">坏了：${damage.part}</div>
        </div>
      </div>
      <button class="buy-btn repair-btn" data-repair-car="${car.id}" ${state.trophies < REPAIR_COST ? 'disabled' : ''}>🏆 ${REPAIR_COST} 修好</button>
    </div>`).join('');

  list.querySelectorAll('[data-repair-car]').forEach(btn => {
    btn.addEventListener('click', () => repairCar(btn.dataset.repairCar));
  });
}

function repairCar(id) {
  if (!isCarDamaged(id) || state.trophies < REPAIR_COST) return;
  ensureAudio();
  state.trophies -= REPAIR_COST;
  delete state.carDamage[id];
  state.carWear[id] = 0;
  save();
  beep(780, .12, 'triangle', .18);
  beep(1040, .14, 'triangle', .14, .08);
  renderGarage();
  updateTrophyBar(true);
}

function buyCar(id) {
  const car = carById(id);
  if (state.trophies < car.price || state.ownedCars.includes(id)) return;
  ensureAudio();
  state.trophies -= car.price;
  state.ownedCars.push(id);
  state.myCar = id;
  save();
  winFanfare();
  renderGarage();
  updateTrophyBar(true);
}

/* ═══════════ 开始比赛 ═══════════ */

let race = null; // 本局数据
let activeRace3D = null;
let race3dInputActive = false;

function isRace3DConfig(currentRace) {
  return currentRace.myCar === 'porsche'
    && currentRace.oppCar === 'gtr'
    && currentRace.mapId === 'race';
}

function startSelectedRace() {
  ensureAudio();
  if (!ensureRaceReady()) return;
  const oppId = state.oppCar === 'random'
    ? CARS[Math.floor(Math.random() * CARS.length)].id
    : state.oppCar;
  race = {
    myCar: state.myCar,
    oppCar: oppId,
    mapId: state.trackMap,
    myV: carPower(state.myCar),
    oppV: carPower(oppId),
    driveMode: true,   // 所有地图都用高速公路式竖向驾驶
  };
  if (isRace3DConfig(race)) gotoRace3D();
  else gotoRace();
}

/* ═══════════ 比赛 ═══════════ */

const CRASH_TIME = 0.9;             // 撞到障碍后打滑时间（秒）
const DRIVE_DISTANCE = 3600;        // 高速驾驶赛程
const DRIVE_VIEW_SCALE = 0.34;      // 进度差换算成屏幕距离

/* ── 弯道曲率 ── 每局随机生成一串路段，玩家和对手共用同一条路（绝对公平） */
const CURVE_SHARP_MAG = 3.2;        // 急弯保持的曲率大小
const CURVE_SHARP_EASE = 140;       // 急弯首尾缓入缓出的长度
const DRIFT_AMP = 3.4;              // 漂移大 S 的摆幅
const DRIFT_PERIOD = 190;           // 漂移大 S 的周期（越小摆得越密）

// 生成随机路段表，覆盖 [0, DRIVE_DISTANCE]
function buildCurveTrack() {
  const secs = [];
  let d = 0;
  // 开局一段直路缓冲，让 3-2-1 起步不在弯上
  secs.push({ type: 'straight', start: 0, len: 400 });
  d = 400;
  const rand = (a, b) => a + Math.random() * (b - a);
  while (d < DRIVE_DISTANCE) {
    const roll = Math.random();
    let sec;
    if (roll < 0.34) {
      sec = { type: 'straight', start: d, len: rand(500, 800) };
    } else if (roll < 0.74) {
      const dir = Math.random() < 0.5 ? 1 : -1;   // + / − 两个方向
      sec = { type: 'sharp', start: d, len: rand(400, 650), dir };
    } else {
      sec = { type: 'driftS', start: d, len: rand(900, 1300), phase: Math.random() < 0.5 ? 1 : -1 };
    }
    secs.push(sec);
    d += sec.len;
  }
  return secs;
}

// 某进度处的有符号曲率：0 直路，正负代表左右
function curveAt(dist) {
  const track = race && race.drive && race.drive.curveTrack;
  if (!track) return 0;
  for (const s of track) {
    if (dist < s.start || dist >= s.start + s.len) continue;
    const local = dist - s.start;
    if (s.type === 'straight') return 0;
    if (s.type === 'sharp') {
      // 首尾用 cos 缓入缓出，中间保持满曲率
      let k = 1;
      if (local < CURVE_SHARP_EASE) k = 0.5 - 0.5 * Math.cos(Math.PI * local / CURVE_SHARP_EASE);
      else if (local > s.len - CURVE_SHARP_EASE) k = 0.5 - 0.5 * Math.cos(Math.PI * (s.len - local) / CURVE_SHARP_EASE);
      return s.dir * CURVE_SHARP_MAG * k;
    }
    if (s.type === 'driftS') {
      // 正弦左右摆动，首尾稍微衰减避免突变
      let env = 1;
      const ease = 120;
      if (local < ease) env = local / ease;
      else if (local > s.len - ease) env = (s.len - local) / ease;
      return s.phase * Math.sin(local / DRIFT_PERIOD * Math.PI * 2) * DRIFT_AMP * env;
    }
  }
  return 0;
}

// 是否处在漂移大 S 路段内
function isDriftAt(dist) {
  const track = race && race.drive && race.drive.curveTrack;
  if (!track) return false;
  for (const s of track) {
    if (s.type === 'driftS' && dist >= s.start && dist < s.start + s.len) return true;
  }
  return false;
}

function isWaterAt(dist) {
  const map = race ? mapById(race.mapId) : null;
  if (!map || !map.waterSegments) return false;
  const ratio = dist / DRIVE_DISTANCE;
  return map.waterSegments.some(seg => ratio >= seg.from && ratio <= seg.to);
}

function applyWaterSurface(r, sel, dt) {
  const inWater = isWaterAt(r.progress);
  const el = $(sel);
  el.classList.toggle('water-running', inWater && r.amphibious);
  el.classList.toggle('water-slow', inWater && !r.amphibious);
  if (!inWater) return;
  if (r.amphibious) {
    r.speed = Math.min(r.maxSpeed + 28, r.speed + 18 * dt);
    return;
  }
  const waterMax = r.maxSpeed * 0.48;
  r.speed = Math.min(r.speed, waterMax);
  r.speed *= Math.pow(0.62, dt);
}

let raceLoop = null;
let cdTimer = null;
const driveKeys = { up: false, down: false, left: false, right: false, nitro: false };

function nudgeDriveLane(dir) {
  if (!race || !race.driveMode || !race.you || !race.drive) return;
  race.you.lane = Math.max(0, Math.min(race.drive.laneCount - 1, race.you.lane + dir));
  placeDriveCar('#racer-you', race.you, race.drive.playerY);
}

function setupRacer(elId, carId, v) {
  const el = $(elId);
  const useRearImage = !!(RACE_REAR_IMAGES[carId] && race && race.driveMode);
  el.classList.toggle('rear-view', useRearImage);
  el.querySelector('.car-holder').innerHTML = raceCarSVG(carId);
  // 侧面照片车的轮子是"死"的，比赛时盖一层旋转光影让轮子转起来；车尾图不盖轮子光影
  const svg = el.querySelector('.car-holder svg');
  if (!useRearImage && svg && typeof wheelSpinOverlay === 'function') {
    svg.insertAdjacentHTML('beforeend', wheelSpinOverlay(carId));
  }
  const tag = el.querySelector('.tag-score, .tag-engine');
  if (tag) tag.textContent = '等级 ' + v;
  el.style.transform = 'translate(0px, 0px)';
  el.classList.remove('boosting', 'thrusting', 'jumping', 'crashed', 'offroad', 'water-running', 'water-slow');
}

function setupWeather(map) {
  const layer = $('#weather-layer');
  layer.innerHTML = '';
  layer.className = '';
  if (map.weather === 'snow') {
    layer.classList.add('snow-weather');
    for (let i = 0; i < 64; i++) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.style.left = Math.random() * 100 + '%';
      flake.style.animationDuration = (4 + Math.random() * 5).toFixed(2) + 's';
      flake.style.animationDelay = (-Math.random() * 7).toFixed(2) + 's';
      flake.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
      flake.style.setProperty('--drift', ((Math.random() - 0.5) * 90).toFixed(0) + 'px');
      layer.appendChild(flake);
    }
  }
  if (map.weather === 'sand') {
    layer.classList.add('sand-weather');
    for (let i = 0; i < 38; i++) {
      const grain = document.createElement('span');
      grain.className = 'sand-grain';
      grain.style.top = Math.random() * 100 + '%';
      grain.style.animationDuration = (2.4 + Math.random() * 2.4).toFixed(2) + 's';
      grain.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
      grain.style.opacity = (0.22 + Math.random() * 0.46).toFixed(2);
      layer.appendChild(grain);
    }
    if (Math.random() < map.stormChance) {
      layer.classList.add('sandstorm');
      const label = document.createElement('div');
      label.className = 'weather-alert';
      label.textContent = '沙尘暴！';
      layer.appendChild(label);
    }
  }
  if (map.weather === 'mist') {
    layer.classList.add('mist-weather');
    for (let i = 0; i < 18; i++) {
      const mist = document.createElement('span');
      mist.className = 'mist-bank';
      mist.style.top = (8 + Math.random() * 82).toFixed(1) + '%';
      mist.style.animationDuration = (8 + Math.random() * 7).toFixed(2) + 's';
      mist.style.animationDelay = (-Math.random() * 8).toFixed(2) + 's';
      mist.style.opacity = (0.16 + Math.random() * 0.22).toFixed(2);
      layer.appendChild(mist);
    }
  }
}

/* 轮子转起来：车速越快转越快（车图翻转过，所以角度取负） */
function spinWheels(sel, r, speed, dt) {
  r.wheelAngle = (r.wheelAngle - speed * dt * 2.4) % 360;
  $(sel).querySelectorAll('.spokes-rot, .wheel-spin').forEach(g => {
    g.setAttribute('transform',
      `translate(${g.dataset.cx},${g.dataset.cy || 94}) rotate(${r.wheelAngle.toFixed(1)})`);
  });
}

/* 排气烟（新能源车不冒烟！） */
const EV_IDS = ['wenjie', 'xiangjie', 'zunjie'];
function makeSmoke(x, y, big, down, driftX, driftY) {
  const s = document.createElement('div');
  s.className = 'smoke' + (big ? ' big' : '');
  s.style.left = x + 'px';
  s.style.top = y + 'px';
  if (down) {
    s.classList.add('down');
  }
  s.style.setProperty('--smoke-x', driftX);
  s.style.setProperty('--smoke-y', driftY);
  $('#race-track').appendChild(s);
  setTimeout(() => s.remove(), 1000);
}

function spawnFire(x, y, big) {
  const f = document.createElement('div');
  f.className = 'exhaust-fire' + (big ? ' big' : '');
  f.style.left = x + 'px';
  f.style.top = y + 'px';
  f.style.setProperty('--fire-x', ((Math.random() - 0.5) * 7).toFixed(1) + 'px');
  f.style.setProperty('--fire-y', (big ? 48 + Math.random() * 16 : 28 + Math.random() * 10).toFixed(1) + 'px');
  $('#race-track').appendChild(f);
  setTimeout(() => f.remove(), big ? 360 : 260);
}

function spawnExhaustBurst(r, mode = 'smoke') {
  const big = mode === 'nitro';
  const fiery = mode === 'fire' || mode === 'nitro';
  const jitter = big ? 9 : 5;
  if (race && race.driveMode) {
    const spread = r.exhaustSpread || 15;
    [-spread, spread].forEach(offset => {
      const x = (r.exhaustX ?? r.px) + offset + (Math.random() - 0.5) * jitter;
      const y = (r.exhaustY ?? r.py) + (Math.random() - 0.5) * jitter;
      makeSmoke(
        x,
        y,
        big,
        true,
        ((Math.random() - 0.5) * 24).toFixed(1) + 'px',
        (big ? 58 + Math.random() * 22 : 36 + Math.random() * 18).toFixed(1) + 'px'
      );
      if (fiery) spawnFire(x, y + 2, big);
    });
    return;
  }
  const x = (r.exhaustX ?? r.px) + (Math.random() - 0.5) * jitter;
  const y = (r.exhaustY ?? r.py) + (Math.random() - 0.5) * jitter;
  makeSmoke(
    x,
    y,
    big,
    false,
    ((r.smokeDriftX ?? -36) + (Math.random() - 0.5) * 10).toFixed(1) + 'px',
    ((r.smokeDriftY ?? -16) + (Math.random() - 0.5) * 8).toFixed(1) + 'px'
  );
  if (fiery) spawnFire(x, y, big);
}

function spawnSmoke(r, big) {
  spawnExhaustBurst(r, big ? 'nitro' : 'smoke');
}

function clearRaceLayers() {
  $('#track-svg').innerHTML = '';
  $('#weather-layer').innerHTML = '';
  $('#weather-layer').className = '';
  $('#obstacle-layer').innerHTML = '';
  document.querySelectorAll('.smoke').forEach(s => s.remove());
}

function buildHighwayDriveTrack() {
  const track = $('#race-track');
  const W = track.clientWidth;
  const H = track.clientHeight;
  const svg = $('#track-svg');
  const map = mapById(race.mapId);
  const land = map.land;
  // 每种地形的地面色 / 路肩色 / 路面色 / 路缘线色（其余通用件不变）
  const THEME = {
    grass:   { ground: '#4f8f46', shoulder: '#b7a878', asphalt: '#2b3038', edge: 'rgba(255,255,255,.86)' },
    city:    { ground: '#5b636f', shoulder: '#8a8f98', asphalt: '#252b33', edge: 'rgba(255,255,255,.82)' },
    highway: { ground: '#7f9a72', shoulder: '#aaa494', asphalt: '#293039', edge: 'rgba(255,255,255,.86)' },
    forest:  { ground: '#3f6a3a', shoulder: '#79663f', asphalt: '#4a3a28', edge: 'rgba(240,232,210,.7)' },
    desert:  { ground: '#cfa25a', shoulder: '#b98f52', asphalt: '#8a5f30', edge: 'rgba(255,244,214,.72)' },
    snow:    { ground: '#dce9f0', shoulder: '#b9c6cf', asphalt: '#566d78', edge: 'rgba(255,255,255,.9)' },
    water:   { ground: '#3c9fbd', shoulder: '#87d4dc', asphalt: '#2e6072', edge: 'rgba(219,251,255,.92)' },
  };
  const theme = THEME[land] || THEME.highway;
  track.classList.remove('map-grass', 'map-forest', 'map-desert', 'map-snow', 'map-city', 'map-highway', 'map-water');
  track.classList.add(`map-${land}`, 'drive-highway');
  track.style.background = map.bg;
  clearRaceLayers();
  setupWeather(map);   // 沙漠扬沙、雪地飘雪跟着地图走
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    svg.appendChild(e);
    return e;
  };

  /* ── 低机位追车视角：下方道路更宽，上方收窄到远处 ── */
  const laneCount = 4;
  const roadBottomW = Math.max(260, Math.min(W * 0.78, 560));
  const roadTopW = roadBottomW * 0.46;
  const roadLeft = (W - roadBottomW) / 2;
  const roadRight = roadLeft + roadBottomW;
  const roadW = roadBottomW;
  const roadLeftAt = (y) => (W - (roadTopW + (roadBottomW - roadTopW) * (y / H))) / 2;
  const roadWidthAt = (y) => roadTopW + (roadBottomW - roadTopW) * (y / H);
  const laneXAt = (lane, y) => roadLeftAt(y) + roadWidthAt(y) * ((lane + 0.5) / laneCount);
  const boundsAt = (y) => ({ left: roadLeftAt(y), width: roadWidthAt(y) });
  const laneXs = Array.from({ length: laneCount }, (_, i) => laneXAt(i, H * 0.76));

  // 两侧：路肩 + 地面（颜色随地形变）
  el('rect', { x: 0, y: 0, width: W, height: H, fill: theme.ground });
  el('polygon', {
    points: `${roadLeftAt(0) - 16},0 ${roadLeftAt(0)},0 ${roadLeftAt(H)},${H} ${roadLeftAt(H) - 42},${H}`,
    fill: theme.shoulder,
  });
  el('polygon', {
    points: `${roadLeftAt(0) + roadWidthAt(0)},0 ${roadLeftAt(0) + roadWidthAt(0) + 16},0 ${roadLeftAt(H) + roadWidthAt(H) + 42},${H} ${roadLeftAt(H) + roadWidthAt(H)},${H}`,
    fill: theme.shoulder,
  });

  // ── 路边风景：每种地形画不同的东西 ──
  const drawBuilding = (x0b, x1b, y) => {
    const w = Math.min(x1b - x0b - 16, 30 + Math.random() * 34);
    const h = 42 + Math.random() * 32;
    const x = x0b + 8 + Math.random() * Math.max(4, x1b - x0b - w - 16);
    el('rect', { x, y, width: w, height: h, rx: 2, fill: 'rgba(96,104,116,.62)', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 1 });
    for (let yy = y + 8; yy < y + h - 6; yy += 12) {
      for (let xx = x + 5; xx < x + w - 7; xx += 11) {
        el('rect', { x: xx, y: yy, width: 5, height: 4, rx: .6, fill: 'rgba(196,224,236,.5)' });
      }
    }
  };
  const drawTree = (cx, cy) => {
    el('ellipse', { cx: cx + 3, cy: cy + 6, rx: 13, ry: 5, fill: 'rgba(0,0,0,.18)' });
    el('circle', { cx, cy, r: 11 + Math.random() * 6, fill: '#4d8b50', stroke: '#38623b', 'stroke-width': 2 });
  };
  const drawPine = (cx, cy, snow) => {
    el('ellipse', { cx: cx + 3, cy: cy + 16, rx: 12, ry: 4, fill: 'rgba(0,0,0,.18)' });
    el('rect', { x: cx - 3, y: cy + 4, width: 6, height: 12, rx: 2, fill: '#5b4733' });
    el('path', { d: `M${cx} ${cy - 22} L${cx - 15} ${cy + 4} L${cx + 15} ${cy + 4} Z`, fill: '#23522e' });
    el('path', { d: `M${cx} ${cy - 34} L${cx - 12} ${cy - 8} L${cx + 12} ${cy - 8} Z`, fill: '#2d6a37' });
    if (snow) el('path', { d: `M${cx} ${cy - 34} L${cx - 7} ${cy - 18} L${cx + 7} ${cy - 18} Z`, fill: 'rgba(255,255,255,.85)' });
  };
  const drawCactus = (cx, cy) => {
    el('ellipse', { cx, cy: cy + 14, rx: 16, ry: 5, fill: 'rgba(105,72,36,.28)' });
    el('rect', { x: cx - 5, y: cy - 16, width: 10, height: 30, rx: 5, fill: '#4f7a3c' });
    el('path', { d: `M${cx} ${cy - 2} q -13 -1 -13 -13 M${cx} ${cy - 10} q 13 -1 13 -12`, stroke: '#4f7a3c', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' });
  };
  const drawRock = (cx, cy) => {
    el('ellipse', { cx, cy: cy + 12, rx: 15, ry: 5, fill: 'rgba(0,0,0,.16)' });
    el('path', { d: `M${cx - 14} ${cy + 10} L${cx - 8} ${cy - 8} L${cx + 4} ${cy - 11} L${cx + 15} ${cy + 2} L${cx + 12} ${cy + 11} Z`, fill: '#8a827a', stroke: '#5f5952', 'stroke-width': 1.5 });
  };
  const decoAt = (x0d, x1d, y) => {
    const cx = x0d + 16 + Math.random() * Math.max(8, x1d - x0d - 32);
    const cy = y + 14;
    switch (land) {
      case 'city':
      case 'highway':
        if (Math.random() < .5) drawBuilding(x0d, x1d, y); else drawTree(cx, cy);
        break;
      case 'forest':
        drawPine(cx, cy, false);
        if (Math.random() < .35) drawRock(cx + 20, cy + 8);
        break;
      case 'desert':
        if (Math.random() < .5) drawCactus(cx, cy); else drawRock(cx, cy);
        break;
      case 'snow':
        if (Math.random() < .6) drawPine(cx, cy, true); else drawRock(cx, cy);
        break;
      case 'water':
        if (Math.random() < .55) drawTree(cx, cy); else drawRock(cx, cy);
        break;
      default:   // grass 赛车地图
        drawTree(cx, cy);
    }
  };
  const sideDeco = (x0, x1) => {
    if (x1 - x0 < 44) return;
    for (let y = 12; y < H - 70; y += 74 + Math.random() * 52) decoAt(x0, x1, y);
  };
  sideDeco(0, roadLeft - 54);
  sideDeco(roadRight + 54, W);

  // 沥青主路 + 路缘实线（颜色随地形变）——都做成多段折线，每帧按曲率重画成弯的
  const asphalt = el('polygon', { fill: theme.asphalt });
  const waterPatches = (map.waterSegments || []).map(() => el('polygon', {
    fill: 'rgba(60, 201, 232, .78)',
    stroke: 'rgba(214, 252, 255, .82)',
    'stroke-width': 2,
  }));
  const edgeL = el('path', { fill: 'none', stroke: theme.edge, 'stroke-width': 4 });
  const edgeR = el('path', { fill: 'none', stroke: theme.edge, 'stroke-width': 4 });

  // 车道虚线（3 条）+ 护栏（2 根柱 + 2 根滚动条）：也都是多段折线
  const laneDashes = [];
  for (let i = 1; i < laneCount; i++) {
    laneDashes.push(el('path', {
      fill: 'none',
      stroke: i === 2 ? 'rgba(255,214,82,.75)' : 'rgba(255,255,255,.6)',
      'stroke-width': i === 2 ? 4 : 3,
      'stroke-dasharray': '38 30',
      'data-frac': i / laneCount,
    }));
  }
  const railPosts = [el('path', { fill: 'none', stroke: '#8d9299', 'stroke-width': 4 }),
    el('path', { fill: 'none', stroke: '#8d9299', 'stroke-width': 4 })];
  const railScrolls = [
    el('path', { fill: 'none', stroke: '#c9ced4', 'stroke-width': 10, 'stroke-dasharray': '6 64' }),
    el('path', { fill: 'none', stroke: '#c9ced4', 'stroke-width': 10, 'stroke-dasharray': '6 64' }),
  ];
  const scrollEls = [...laneDashes, ...railScrolls];

  const layer = $('#obstacle-layer');
  race.drive = {
    W, H, laneCount, laneW: roadBottomW / laneCount, roadLeft, roadW, laneXs,
    laneXAt,
    boundsAt,
    playerY: H * 0.76,
    scale: DRIVE_VIEW_SCALE,
    scrollEls,
    // 弯道相关
    curveTrack: buildCurveTrack(),
    roadTopW, roadBottomW,
    roadLeftAt, roadWidthAt,
    offsets: null,            // 每帧算出的每行 center 偏移查找
    centerOffsetAtY: () => 0, // 每帧被 updateDriveRoad 替换
    waterSegments: map.waterSegments || [],
    els: { asphalt, waterPatches, edgeL, edgeR, laneDashes, railPosts, railScrolls },
    skidMarks: [],            // 漂移胎痕元素池
  };
  // 让 laneXAt / boundsAt 感知弯道中心偏移
  race.drive.laneXAt = (lane, y) => {
    const off = race.drive.centerOffsetAtY(y);
    return roadLeftAt(y) + off + roadWidthAt(y) * ((lane + 0.5) / laneCount);
  };
  race.drive.boundsAt = (y) => {
    const off = race.drive.centerOffsetAtY(y);
    return { left: roadLeftAt(y) + off, width: roadWidthAt(y) };
  };
  race.obstacles = [];   // 所有地图都不放障碍物
  race.obsEls = { drive: [] };
  race.obstacles.forEach(o => {
    const s = document.createElement('span');
    s.className = 'obs drive-obs';
    s.textContent = o.type;
    layer.appendChild(s);
    race.obsEls.drive.push(s);
  });
  race.finishEl = document.createElement('div');
  race.finishEl.className = 'drive-finish';
  layer.appendChild(race.finishEl);
}

function placeDriveCar(sel, r, y) {
  const d = race.drive;
  // lane → 屏幕 x（竖条车道），y 由 progress 差决定
  const targetX = d.laneXAt ? d.laneXAt(r.lane, y) : d.roadLeft + d.laneW * (r.lane + 0.5);
  r.x += (targetX - r.x) * 0.20;
  const el = $(sel);
  const rearView = el.classList.contains('rear-view');
  const perspectiveScale = rearView ? Math.max(0.58, Math.min(1.12, 0.54 + (y / d.H) * 0.72)) : 1;
  r.px = r.x;            // 排气口在车尾（车尾朝下）
  r.py = y + (rearView ? 142 : 52);   // 车尾图更高，烟要从保险杠下面冒
  r.exhaustX = r.x;
  r.exhaustY = y + (rearView ? 154 : 58);
  r.exhaustSpread = rearView ? 18 * perspectiveScale : 0;
  const angle = rearView ? r.steerTilt : -90 + r.steerTilt;
  el.style.transform =
    `translate(${(r.x - 65).toFixed(1)}px, ${(y - 46).toFixed(1)}px) rotate(${angle.toFixed(2)}deg) scale(${perspectiveScale.toFixed(3)})`;
}

// 每帧根据玩家前方曲率把整条路重画成弯的（经典伪 3D 双重积分累积）
function updateDriveRoad() {
  const d = race.drive;
  const W = d.W, H = d.H, playerY = d.playerY;
  const SLICES = 18;
  // 从玩家所在行往上（远处）采样，曲率 → 斜率增量 → 位置增量，越远弯得越多
  // 先算出每个采样 y 的 center 偏移，存进查找表
  const ys = [];
  for (let s = 0; s <= SLICES; s++) ys.push(H - (H / SLICES) * s);   // H(近) → 0(远)
  const offAtIndex = new Array(ys.length).fill(0);
  // 玩家行对应的采样序号：找最接近 playerY 的位置
  let dx = 0, ddx = 0;
  // 累积：从近往远遍历，玩家行以下（更近）用较小偏移
  for (let s = 0; s < ys.length; s++) {
    const y = ys[s];
    // 该行对应的赛程距离（越远进度越大）
    const dist = race.you.progress + (playerY - y) / d.scale;
    const c = curveAt(Math.max(0, dist)) * DRIVE_CURVE_BEND;   // 曲率缩放到像素手感
    // 远处（y<playerY）正常累积；近处（y>playerY）偏移收敛到 0
    if (y <= playerY) {
      ddx += c;
      dx += ddx;
      offAtIndex[s] = dx;
    } else {
      offAtIndex[s] = 0;   // 玩家行及以下贴近中心
    }
  }
  // 生成按 y 插值的偏移函数（ys 从大到小）
  d.centerOffsetAtY = (yy) => {
    // 线性插值查表
    if (yy >= ys[0]) return offAtIndex[0];
    if (yy <= ys[ys.length - 1]) return offAtIndex[ys.length - 1];
    for (let s = 0; s < ys.length - 1; s++) {
      const yHi = ys[s], yLo = ys[s + 1];
      if (yy <= yHi && yy >= yLo) {
        const t = (yHi - yy) / (yHi - yLo);
        return offAtIndex[s] + (offAtIndex[s + 1] - offAtIndex[s]) * t;
      }
    }
    return 0;
  };
  // 用偏移重画路面多边形、路缘线、车道虚线、护栏
  const roadLeftAt = d.roadLeftAt, roadWidthAt = d.roadWidthAt;
  const off = d.centerOffsetAtY;
  // 左右边界折线点（从远到近）
  const leftPts = [], rightPts = [];
  const centerPts = { }; // 车道用比例
  for (let s = ys.length - 1; s >= 0; s--) {
    const y = ys[s];
    const o = off(y);
    const l = roadLeftAt(y) + o;
    const w = roadWidthAt(y);
    leftPts.push([l, y]);
    rightPts.push([l + w, y]);
  }
  // 路面多边形 = 左边线（远→近）+ 右边线（近→远）
  const polyPts = leftPts.concat(rightPts.slice().reverse())
    .map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  d.els.asphalt.setAttribute('points', polyPts);
  const toPath = (pts) => 'M' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  d.els.edgeL.setAttribute('d', toPath(leftPts.map(p => [p[0] + 2, p[1]])));
  d.els.edgeR.setAttribute('d', toPath(rightPts.map(p => [p[0] - 2, p[1]])));
  // 车道虚线
  d.els.laneDashes.forEach(dash => {
    const frac = parseFloat(dash.getAttribute('data-frac'));
    const pts = [];
    for (let s = ys.length - 1; s >= 0; s--) {
      const y = ys[s];
      pts.push([roadLeftAt(y) + off(y) + roadWidthAt(y) * frac, y]);
    }
    dash.setAttribute('d', toPath(pts));
  });
  // 护栏柱 + 滚动条（在路面外侧）
  const railOffsets = [-34, 34];
  for (let ri = 0; ri < 2; ri++) {
    const pts = [];
    for (let s = ys.length - 1; s >= 0; s--) {
      const y = ys[s];
      const base = ri === 0 ? roadLeftAt(y) + off(y) : roadLeftAt(y) + off(y) + roadWidthAt(y);
      // 护栏离路面越近越窄（跟着透视）
      const spread = railOffsets[ri] * (0.45 + 0.55 * (y / H));
      pts.push([base + spread, y]);
    }
    d.els.railPosts[ri].setAttribute('d', toPath(pts));
    d.els.railScrolls[ri].setAttribute('d', toPath(pts));
  }
  d.els.waterPatches.forEach((patch, i) => {
    const seg = d.waterSegments[i];
    const start = seg.from * DRIVE_DISTANCE;
    const end = seg.to * DRIVE_DISTANCE;
    const yStart = playerY - (start - race.you.progress) * d.scale;
    const yEnd = playerY - (end - race.you.progress) * d.scale;
    const yTop = Math.max(0, Math.min(H, Math.min(yStart, yEnd)));
    const yBottom = Math.max(0, Math.min(H, Math.max(yStart, yEnd)));
    if (yBottom <= 0 || yTop >= H || yBottom - yTop < 4) {
      patch.setAttribute('points', '');
      return;
    }
    const left = [];
    const right = [];
    const steps = 8;
    for (let n = 0; n <= steps; n++) {
      const y = yTop + (yBottom - yTop) * (n / steps);
      const l = roadLeftAt(y) + off(y) + 6;
      const w = roadWidthAt(y) - 12;
      left.push([l, y]);
      right.push([l + w, y]);
    }
    patch.setAttribute('points', left.concat(right.reverse())
      .map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
  });
}

function renderDriveObjects() {
  const d = race.drive;
  updateDriveRoad();   // 先把路按曲率重画成弯的
  race.obstacles.forEach((o, i) => {
    const x = d.laneXs[o.lane];
    const y = d.playerY - (o.progress - race.you.progress) * d.scale;
    const el = race.obsEls.drive[i];
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.opacity = o.hit || y < -80 || y > d.H + 100 ? '.18' : '1';
  });
  // 终点线从上方压下来（横条）
  const finishY = d.playerY - (DRIVE_DISTANCE - race.you.progress) * d.scale;
  const finishBounds = d.boundsAt ? d.boundsAt(Math.max(0, Math.min(d.H, finishY))) : { left: d.roadLeft, width: d.roadW };
  race.finishEl.style.left = (finishBounds.left - 10) + 'px';
  race.finishEl.style.width = (finishBounds.width + 20) + 'px';
  race.finishEl.style.top = finishY + 'px';
  race.finishEl.style.height = '26px';
  // 车道虚线和护栏柱向后滚动，滚多快取决于你开多快
  const off = (race.you.progress * d.scale) % 2380;  // 2380 = 虚线周期 68 和护栏周期 70 的公倍数
  d.scrollEls.forEach(p => p.setAttribute('stroke-dashoffset', off.toFixed(1)));

  // 漂移胎痕：跟着赛程往后退，出屏就回收
  if (d.skidMarks && d.skidMarks.length) {
    for (let i = d.skidMarks.length - 1; i >= 0; i--) {
      const s = d.skidMarks[i];
      const prog = parseFloat(s.dataset.prog);
      const y = d.playerY - (prog - race.you.progress) * d.scale;
      if (y < -80 || y > d.H + 100) { s.remove(); d.skidMarks.splice(i, 1); continue; }
      // 用记录的 lane 比例 + 当前行的弯道偏移，让胎痕跟着路弯
      const lx = d.roadLeftAt(y) + d.centerOffsetAtY(y) + d.roadWidthAt(y) * parseFloat(s.dataset.frac) + parseFloat(s.dataset.dx);
      const sc = 0.5 + 0.5 * (y / d.H);   // 远处小
      s.style.left = lx.toFixed(1) + 'px';
      s.style.top = y.toFixed(1) + 'px';
      s.style.transform = `translate(-50%,-50%) scale(${sc.toFixed(2)})`;
      s.style.opacity = Math.max(0, Math.min(0.55, 0.55 - Math.max(0, (race.you.progress - prog) / 900))).toFixed(2);
    }
  }
}

function gotoRace() {
  $('#race3d-stage').hidden = true;
  $('#legacy-race').hidden = false;
  race3dInputActive = false;
  showScreen('#screen-race');
  $('#race-scene').classList.add('drive-mode');
  setupRacer('#racer-you', race.myCar, race.myV);
  setupRacer('#racer-opp', race.oppCar, race.oppV);
  $('.race-tip').textContent = `💡 ${mapById(race.mapId).tip} 像极品飞车一样开：↑/W 油门，↓/S 刹车，←/→ 或 A/D 变道，Space 氮气。`;
  $('#boost-you').innerHTML = '🚀 油门 / 氮气<small>(按住加速)</small>';
  $('#boost-opp').innerHTML = '🕹️ 键盘驾驶<small>↑↓←→ 或 WASD</small>';
  $('#boost-opp').disabled = true;

  const mkDriveRunner = (v, car, lane, speedRatio) => ({
    v,
    bonus: car.bonus,
    offroad: car.offroad || 0,
    amphibious: !!car.amphibious,
    progress: 0,
    speed: 0,
    maxSpeed: (250 + v * 20 + car.bonus * 18) * speedRatio,
    accel: 115 + v * 8 + car.bonus * 10,
    brake: 260,
    handling: 5.2 + car.bonus * .38,
    lane,
    x: 0,
    steerTilt: 0,
    nitro: 1,
    nitroT: 0,
    crashT: 0,
    finished: false,
    finishTime: 0,
    wheelAngle: 0,
    smokeT: 0,
    ev: EV_IDS.includes(car.id),
  });
  race.you = mkDriveRunner(race.myV, carById(race.myCar), 2, 1);
  race.opp = mkDriveRunner(race.oppV, carById(race.oppCar), 1, .93 + Math.random() * .08);
  Object.assign(race.opp, { launchT: 0, targetLane: race.opp.lane, laneTimer: 1.25 });
  race.running = false;
  race.ended = false;
  race.driveMode = true;
  race.carCollisionCooldown = 0;
  Object.assign(driveKeys, { up: false, down: false, left: false, right: false, nitro: false });
  cancelAnimationFrame(raceLoop);
  clearTimeout(cdTimer);

  buildHighwayDriveTrack();
  race.you.x = race.drive.laneXs[race.you.lane];
  race.opp.x = race.drive.laneXs[race.opp.lane];
  placeDriveCar('#racer-you', race.you, race.drive.playerY);
  placeDriveCar('#racer-opp', race.opp, race.drive.playerY);
  renderDriveObjects();

  const cd = $('#countdown');
  const seq = ['3', '2', '1', 'GO!'];
  let i = 0;
  const next = () => {
    if (i < seq.length) {
      cd.textContent = seq[i];
      cd.classList.remove('show');
      void cd.offsetWidth;
      cd.classList.add('show');
      beep(i === 3 ? 1047 : 523, i === 3 ? 0.4 : 0.15, 'triangle', 0.25);
      if (i === 3) { startHighwayDrive(); vroom(); }
      i++;
      cdTimer = setTimeout(next, i === 4 ? 700 : 850);
    } else {
      cd.classList.remove('show');
    }
  };
  cdTimer = setTimeout(next, 400);
}

function destroyRace3D() {
  activeRace3D?.destroy();
  activeRace3D = null;
  race3dInputActive = false;
  const stage = $('#race3d-stage');
  if (stage) stage.hidden = true;
}

function returnFromRace3D() {
  destroyRace3D();
  $('#legacy-race').hidden = false;
  renderGarage();
  showScreen('#screen-garage');
}

async function gotoRace3D() {
  showScreen('#screen-race');
  const stage = $('#race3d-stage');
  stage.hidden = false;
  $('#legacy-race').hidden = true;
  race3dInputActive = true;
  try {
    const raceModule = await window.race3dReady;
    activeRace3D = await raceModule.startRace3D({
      mount: stage,
      config: {
        playerId: race.myCar,
        opponentId: race.oppCar,
        playerLevel: race.myV,
        opponentLevel: race.oppV,
      },
      onFinish: settleRace3D,
      onExit: returnFromRace3D,
      onError: (error) => console.error('3D race failed', error),
    });
  } catch (error) {
    console.error('3D race module failed to load', error);
    destroyRace3D();
    $('#legacy-race').hidden = false;
    gotoRace();
  }
}

function startHighwayDrive() {
  cancelAnimationFrame(raceLoop);
  race.running = true;
  race.startTime = performance.now();
  $('#race-scene').classList.add('racing', 'drive-mode');
  let last = performance.now();

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (now - race.startTime) / 1000;
    updateDrivePlayer(race.you, dt);
    updateDriveOpponent(race.opp, dt);
    checkDriveCollisions(race.you, '#racer-you');
    updateDriveFinish(race.you, t);
    updateDriveFinish(race.opp, t);

    const oppY = race.drive.playerY - (race.opp.progress - race.you.progress) * race.drive.scale;
    placeDriveCar('#racer-you', race.you, race.drive.playerY);
    placeDriveCar('#racer-opp', race.opp, oppY);
    race.carCollisionCooldown = Math.max(0, race.carCollisionCooldown - dt);
    resolveDriveCarCollision();
    spinWheels('#racer-you', race.you, race.you.speed, dt);
    spinWheels('#racer-opp', race.opp, race.opp.speed, dt);
    renderDriveObjects();
    driveSpeedFx(race.you, dt);

    [race.you, race.opp].forEach((r, idx) => {
      const racerEl = idx === 0 ? $('#racer-you') : $('#racer-opp');
      const throttleLike = idx === 0 ? driveKeys.up : r.speed > 120;
      racerEl.classList.toggle('thrusting', r.nitroT === 0 && throttleLike && r.speed > 70);
      if (r.speed > 60) {
        r.smokeT -= dt;
        if (r.smokeT <= 0) {
          spawnExhaustBurst(r, r.nitroT > 0 ? 'nitro' : (throttleLike && r.speed > 110 ? 'fire' : 'smoke'));
          r.smokeT = r.nitroT > 0 ? .045 : (throttleLike ? .075 : .13);
        }
      }
    });

    if (race.you.finished || race.opp.finished) {
      endRace();
      return;
    }
    raceLoop = requestAnimationFrame(frame);
  };
  raceLoop = requestAnimationFrame(frame);
}

function updateDrivePlayer(r, dt) {
  if (r.finished) return;
  r.crashT = Math.max(0, r.crashT - dt);
  if (driveKeys.left) r.lane = Math.max(0, r.lane - r.handling * dt);
  if (driveKeys.right) r.lane = Math.min(race.drive.laneCount - 1, r.lane + r.handling * dt);
  if (!driveKeys.left && !driveKeys.right) {
    const targetLane = Math.round(r.lane);
    r.lane += Math.sign(targetLane - r.lane)
      * Math.min(Math.abs(targetLane - r.lane), r.handling * dt);
  }
  r.lane = Math.max(0, Math.min(race.drive.laneCount - 1, r.lane));
  const laneIndex = Math.round(r.lane);
  if (Math.abs(r.lane - laneIndex) < .08) r.lane = laneIndex;

  const throttle = driveKeys.up ? 1 : 0;
  const braking = driveKeys.down ? 1 : 0;
  r.nitro = Math.min(1, r.nitro + dt * .11);
  r.nitroT = Math.max(0, r.nitroT - dt);
  if (driveKeys.nitro && r.nitro > .18 && r.speed > 90) {
    r.nitroT = .18;
    r.nitro = Math.max(0, r.nitro - dt * .55);
    $('#racer-you').classList.add('boosting');
  }
  if (r.nitroT === 0) $('#racer-you').classList.remove('boosting');

  let accel = throttle * r.accel - braking * r.brake - 48;
  if (r.nitroT > 0) accel += 250;
  if (r.crashT > 0) accel -= 180;
  r.speed = Math.max(0, Math.min(r.maxSpeed + (r.nitroT > 0 ? 95 : 0), r.speed + accel * dt));
  if (!throttle && !braking) r.speed *= Math.pow(.86, dt);
  applyWaterSurface(r, '#racer-you', dt);
  r.progress += r.speed * dt;

  const curve = curveAt(r.progress);
  // 玩家主动开到最外道并高速过弯时会轻微刮蹭（不爆炸）。
  const atEdge = (r.lane <= 0.001 || r.lane >= race.drive.laneCount - 1.001);
  if (atEdge && Math.abs(curve) > 1 && r.speed > 150 && r.crashT <= 0) {
    r.crashT = 0.25;
    r.speed *= 0.9;
    const el = $('#racer-you');
    el.classList.remove('crashed'); void el.offsetWidth; el.classList.add('crashed');
    beep(140, 0.08, 'sawtooth', 0.18);
  }

  // ── 漂移大 S：够快就进入漂移态，甩尾 + 胎痕 + 白烟 + 小奖励 ──
  driveDrift(r, '#racer-you', curve, dt);

  r.steerTilt = (driveKeys.left ? -6 : driveKeys.right ? 6 : 0) + (r.nitroT > 0 ? -1.5 : 0) + (r.driftYaw || 0);
}

const DRIVE_CENTRIFUGAL = 1.5;   // 离心力强度（温和：满曲率顶速下的推力也低于玩家转向速度，保证小朋友一定能把车拉回赛道）
const DRIFT_MIN_SPEED = 170;     // 进入漂移的最低速度
const DRIVE_CURVE_BEND = 0.62;   // 曲率累积成像素偏移的系数（越大弯得越夸张）

// 漂移态处理：视觉甩尾 + 胎痕 + 白烟 + 微小速度保持奖励，玩家/对手共用
function driveDrift(r, sel, curve, dt) {
  const el = $(sel);
  const drifting = isDriftAt(r.progress) && r.speed > DRIFT_MIN_SPEED;
  el.classList.toggle('drifting', drifting);
  if (drifting) {
    // 朝滑动方向多甩一点（曲率符号决定方向）
    const target = -Math.sign(curve || 1) * 14;
    r.driftYaw = (r.driftYaw || 0) + (target - (r.driftYaw || 0)) * Math.min(1, dt * 6);
    // 小奖励：漂移时松油也少掉点速度（保持惯性）
    r.speed = Math.min(r.maxSpeed + 20, r.speed + 8 * dt);
    // 铺胎痕
    r.skidT = (r.skidT || 0) - dt;
    if (r.skidT <= 0) { spawnSkidMark(r); r.skidT = 0.03; }
    // 额外白烟
    r.driftSmokeT = (r.driftSmokeT || 0) - dt;
    if (r.driftSmokeT <= 0) { spawnExhaustBurst(r, 'smoke'); r.driftSmokeT = 0.05; }
  } else {
    r.driftYaw = (r.driftYaw || 0) * Math.pow(0.02, dt);
    if (Math.abs(r.driftYaw) < 0.2) r.driftYaw = 0;
  }
}

// 在车尾铺一段黑色胎痕（带 spawn 进度，之后每帧跟着后退）
function spawnSkidMark(r) {
  const d = race.drive;
  const marks = d.skidMarks;
  const layer = $('#obstacle-layer');
  const frac = (r.lane + 0.5) / d.laneCount;   // 车在路面上的横向比例，胎痕跟着弯走
  [-9, 9].forEach(dx => {
    const s = document.createElement('div');
    s.className = 'drive-skid';
    s.dataset.prog = r.progress;
    s.dataset.dx = dx;
    s.dataset.frac = frac;
    layer.appendChild(s);
    marks.push(s);
  });
  // 限量回收，避免 DOM 泄漏
  while (marks.length > 80) marks.shift().remove();
}

/* 速度线特效：车越快，屏幕两侧的风驰线越明显；氮气时变蓝加密。
   纯视觉叠加层，只在驾驶模式下显示（CSS 用 #race-scene.drive-mode 控制可见性）。 */
function driveSpeedFx(you, dt) {
  let fx = document.getElementById('drive-speed-fx');
  if (!fx) {
    fx = document.createElement('div');
    fx.id = 'drive-speed-fx';
    fx.className = 'drive-speed-fx';
    $('#race-scene').appendChild(fx);
  }
  const ratio = Math.min(1, you.speed / (you.maxSpeed || 1));
  const vis = ratio > 0.45 ? (ratio - 0.45) / 0.55 : 0;    // 慢速不显示，超 45% 上限才渐显
  const nitro = you.nitroT > 0;
  fx.style.opacity = (vis * (nitro ? 1 : 0.7)).toFixed(2);
  fx.classList.toggle('nitro', nitro);
  fx._off = ((fx._off || 0) + you.speed * dt * (nitro ? 2.1 : 1.4)) % 300;
  fx.style.backgroundPosition = `0 ${fx._off.toFixed(1)}px`;
}

function updateDriveOpponent(r, dt) {
  if (r.finished) return;
  r.launchT = (r.launchT || 0) + dt;
  // 对手每隔一会儿随机换条道，像真的在跟你飙车（不作弊：速度上限还是它自己引擎决定的）
  r.laneTimer = (r.laneTimer || 0) - dt;
  if (r.targetLane == null || r.laneTimer <= 0) {
    r.targetLane = Math.floor(Math.random() * race.drive.laneCount);
    r.laneTimer = 1.6 + Math.random() * 2.2;
  }
  const curve = curveAt(r.progress);
  // 对手在弯道时把目标道往内侧偏，主动对抗离心力（同一条路、同样物理，公平）
  const bias = -Math.sign(curve) * Math.min(1, Math.abs(curve) / CURVE_SHARP_MAG) * 0.9;
  const targetLane = Math.max(0, Math.min(race.drive.laneCount - 1, r.targetLane + bias));
  r.lane += Math.sign(targetLane - r.lane) * Math.min(Math.abs(targetLane - r.lane), r.handling * .5 * dt);
  const launchFactor = Math.max(0, Math.min(1, (r.launchT - .35) / .65));
  const targetSpeed = r.maxSpeed * .97 * launchFactor;
  r.speed += Math.sign(targetSpeed - r.speed) * Math.min(Math.abs(targetSpeed - r.speed), r.accel * .6 * dt);
  applyWaterSurface(r, '#racer-opp', dt);
  r.progress += r.speed * dt;

  // 对手同样受离心力，也会漂移
  r.crashT = Math.max(0, r.crashT - dt);
  const push = curve * DRIVE_CENTRIFUGAL * (r.speed / 260) * dt;
  r.lane = Math.max(0, Math.min(race.drive.laneCount - 1, r.lane + push));
  // 对手在最外道高速过弯也一样刮蹭减速（和玩家同规则，绝对公平）
  const atEdge = (r.lane <= 0.001 || r.lane >= race.drive.laneCount - 1.001);
  if (atEdge && Math.abs(curve) > 1 && r.speed > 150 && r.crashT <= 0) {
    r.crashT = 0.25;
    r.speed *= 0.9;
  }
  driveDrift(r, '#racer-opp', curve, dt);
  r.steerTilt = Math.sign(targetLane - r.lane) * 4 + (r.driftYaw || 0);
}

function checkDriveCollisions(r, sel) {
  race.obstacles.forEach((o, i) => {
    if (o.hit) return;
    const dx = o.progress - r.progress;
    if (dx > -26 && dx < 44 && Math.abs(o.lane - Math.round(r.lane)) < .52) {
      o.hit = true;
      r.speed *= .38;
      r.crashT = CRASH_TIME;
      const el = $(sel);
      el.classList.remove('crashed');
      void el.offsetWidth;
      el.classList.add('crashed');
      crashSound();
      const boomEl = document.createElement('span');
      boomEl.className = 'boom';
      boomEl.textContent = '💥';
      boomEl.style.left = race.obsEls.drive[i].style.left;
      boomEl.style.top = race.obsEls.drive[i].style.top;
      $('#obstacle-layer').appendChild(boomEl);
      setTimeout(() => boomEl.remove(), 750);
    }
  });
}

function driveCarBodyRect(sel) {
  const rect = $(`${sel} .car-holder`).getBoundingClientRect();
  return {
    left: rect.left,
    right: rect.right,
    top: rect.top,
    bottom: rect.bottom,
  };
}

function driveCarsSnapshot() {
  return {
    you: {
      rect: driveCarBodyRect('#racer-you'),
      speed: race.you.speed,
      progress: race.you.progress,
      lane: race.you.lane,
    },
    opponent: {
      rect: driveCarBodyRect('#racer-opp'),
      speed: race.opp.speed,
      progress: race.opp.progress,
      lane: race.opp.lane,
    },
  };
}

function placeBothDriveCars() {
  const oppY = race.drive.playerY - (race.opp.progress - race.you.progress) * race.drive.scale;
  placeDriveCar('#racer-you', race.you, race.drive.playerY);
  placeDriveCar('#racer-opp', race.opp, oppY);
}

function resolveDriveCarCollision() {
  if (!race?.you || !race?.opp || !race.driveMode) return false;
  if (Math.abs(race.you.lane - race.opp.lane) >= 0.7) return false;
  const youRect = driveCarBodyRect('#racer-you');
  const oppRect = driveCarBodyRect('#racer-opp');
  const overlapX = Math.min(youRect.right, oppRect.right) - Math.max(youRect.left, oppRect.left);
  const overlapY = Math.min(youRect.bottom, oppRect.bottom) - Math.max(youRect.top, oppRect.top);
  if (overlapX <= 0 || overlapY <= 0) return false;

  const playerIsFront = race.you.progress > race.opp.progress;
  const front = playerIsFront ? race.you : race.opp;
  const rear = playerIsFront ? race.opp : race.you;
  const relativeSpeed = Math.max(0, rear.speed - front.speed);
  rear.progress = Math.max(0, rear.progress - (overlapY + 10) / race.drive.scale);
  rear.speed = Math.min(rear.speed, Math.max(0, front.speed * 0.82));
  front.speed = Math.min(front.maxSpeed, front.speed + relativeSpeed * 0.08);
  rear.crashT = Math.max(rear.crashT || 0, 0.35);
  front.crashT = Math.max(front.crashT || 0, 0.18);
  placeBothDriveCars();

  if (race.carCollisionCooldown <= 0) {
    ['#racer-you', '#racer-opp'].forEach((sel) => {
      const el = $(sel);
      el.classList.remove('crashed');
      void el.offsetWidth;
      el.classList.add('crashed');
    });
    crashSound();
    race.carCollisionCooldown = 0.45;
  }
  return true;
}

function updateDriveFinish(r, t) {
  if (r.finished) return;
  if (r.progress >= DRIVE_DISTANCE) {
    r.progress = DRIVE_DISTANCE;
    r.finished = true;
    r.finishTime = t;
  }
}

/* 撞击音效：闷响 + 低鸣 */
function crashSound() {
  beep(150, 0.18, 'sawtooth', 0.3);
  beep(70, 0.3, 'square', 0.25, 0.05);
}

function endRace() {
  if (race.ended) return; // 防止一局比赛重复结算、重复发奖杯
  race.running = false;
  Object.assign(driveKeys, { up: false, down: false, left: false, right: false, nitro: false });
  cancelAnimationFrame(raceLoop);
  $('#race-scene').classList.remove('racing', 'drive-mode');
  $('#boost-opp').disabled = false;

  const youWin = race.you.finished && (!race.opp.finished || race.you.finishTime <= race.opp.finishTime);
  settleRaceResult({ youWin });
}

function settleRace3D(result) {
  if (race.ended) return;
  destroyRace3D();
  settleRaceResult({ youWin: result.youWin });
}

function settleRaceResult({ youWin }) {
  if (race.ended) return;
  race.ended = true;
  const underdog = youWin && race.myV < race.oppV;

  let gained;
  if (youWin) gained = underdog ? 5 : 3;
  else gained = 1;
  state.trophies += gained;
  race.damageEvent = applyRaceWear(race.myCar);
  save();
  updateTrophyBar(true);

  setTimeout(() => showResult(youWin, underdog, gained), 600);
}

function applyRaceWear(carId) {
  if (isCarDamaged(carId)) return null;
  const nextWear = wearFor(carId) + 1;
  state.carWear[carId] = nextWear;
  if (nextWear < DAMAGE_AFTER_RACES) return null;
  const damage = { part: randomDamagePart(), at: Date.now() };
  state.carWear[carId] = DAMAGE_AFTER_RACES;
  state.carDamage[carId] = damage;
  return damage;
}

/* ═══════════ 结果 & 系统购买提示 ═══════════ */

function affordableSuggestion() {
  // 儿子的设计：奖杯攒够了，系统主动问要不要买
  const car = CARS.filter(c => !state.ownedCars.includes(c.id) && c.price <= state.trophies)
                  .sort((a, b) => b.price - a.price)[0];
  if (car) return { type: 'car', item: car };
  return null;
}

function showResult(youWin, underdog, gained) {
  if (youWin) { winFanfare(); confetti(); } else { loseTone(); }

  const winnerCar = carById(youWin ? race.myCar : race.oppCar);
  const sug = affordableSuggestion();
  const damageEvent = race.damageEvent;

  let html = `
    <div class="result-emoji">${youWin ? '🏆' : '💨'}</div>
    <div class="result-title ${youWin ? 'win' : 'lose'}">${youWin ? '你赢啦！' : '对手赢了！'}</div>
    <div class="result-sub">${carById(race.myCar).name} ${carPowerLabel(race.myCar)} VS ${carById(race.oppCar).name} ${carPowerLabel(race.oppCar)}</div>
    <div class="result-sub">冠军：${winnerCar.name}</div>
    ${underdog ? '<div class="underdog">⚡ 以弱胜强！低等级赛车打败高等级赛车！</div>' : ''}
    <div class="result-trophy">+${gained} 🏆 （现在有 ${state.trophies} 个奖杯）</div>`;

  if (damageEvent) {
    html += `
      <div class="repair-alert">
        <div class="repair-alert-title">🔧 ${carById(race.myCar).name} 跑满 ${DAMAGE_AFTER_RACES} 局，${damageEvent.part} 坏了！</div>
        <div>回车库到汽车修理站，花 ${REPAIR_COST} 个奖杯修好才能继续用它。</div>
      </div>`;
  }

  if (sug) {
    html += `
      <div class="suggest-box">
        <div class="sq">💰 你的奖杯够买 ${sug.item.name} 了！要买吗？</div>
        ${carSVG(sug.item.id)}
        <button class="buy-btn" id="modal-buy">🏆 ${sug.item.price} 买下它！</button>
      </div>`;
  }

  html += `
    <div class="modal-btns">
      <button class="big-btn go" id="modal-again">🏁 再来一局</button>
      <button class="big-btn" id="modal-garage">🚗 回车库</button>
    </div>`;

  $('#modal-body').innerHTML = html;
  $('#modal').classList.remove('hidden');

  const buyBtn = $('#modal-buy');
  if (buyBtn) buyBtn.addEventListener('click', () => {
    buyCar(sug.item.id);
    buyBtn.textContent = '✓ 买好啦！';
    buyBtn.disabled = true;
    confetti();
  });
  $('#modal-again').addEventListener('click', () => {
    destroyRace3D();
    $('#modal').classList.add('hidden');
    startSelectedRace();
  });
  $('#modal-garage').addEventListener('click', () => {
    destroyRace3D();
    $('#modal').classList.add('hidden');
    renderGarage();
    showScreen('#screen-garage');
  });
}

function confetti() {
  const box = $('#confetti');
  const emojis = ['🏆', '🎉', '⭐', '🏁', '✨'];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
    s.style.animationDelay = Math.random() * 0.5 + 's';
    box.appendChild(s);
    setTimeout(() => s.remove(), 4200);
  }
}

/* ═══════════ 输入绑定 ═══════════ */

$('#btn-to-draw').addEventListener('click', startSelectedRace);
$('#viewer3d-close').addEventListener('click', close3D);
$('#viewer3d').addEventListener('click', (e) => { if (e.target.id === 'viewer3d') close3D(); });

function bindDriveHoldButton(id, key) {
  const btn = $(id);
  const release = () => {
    driveKeys[key] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (!race || !race.driveMode) return;
    nudgeDriveLane(key === 'left' ? -1 : 1);
    driveKeys[key] = true;
    btn.classList.add('pressed');
    btn.setPointerCapture?.(e.pointerId);
  });
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('lostpointercapture', release);
}
bindDriveHoldButton('#steer-left', 'left');
bindDriveHoldButton('#steer-right', 'right');

$('#boost-you').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  driveKeys.up = true;
  driveKeys.nitro = true;
  flashBtn('#boost-you');
});
$('#boost-opp').addEventListener('pointerdown', (e) => {
  e.preventDefault();   // 对手由键盘/爸爸驾驶，按钮在驾驶模式下禁用
});
document.addEventListener('pointerup', () => {
  driveKeys.up = false;
  driveKeys.nitro = false;
  driveKeys.left = false;
  driveKeys.right = false;
});
document.addEventListener('pointercancel', () => {
  driveKeys.up = false;
  driveKeys.nitro = false;
  driveKeys.left = false;
  driveKeys.right = false;
});

document.addEventListener('keydown', (e) => {
  if (race3dInputActive) return;
  if (!$('#screen-race').classList.contains('active') || e.repeat) return;
  const key = e.key.toLowerCase();
  if (race && race.driveMode) {
    if (key === 'arrowup' || key === 'w') driveKeys.up = true;
    if (key === 'arrowdown' || key === 's') driveKeys.down = true;
    if (key === 'arrowleft' || key === 'a') {
      nudgeDriveLane(-1);
      driveKeys.left = true;
    }
    if (key === 'arrowright' || key === 'd') {
      nudgeDriveLane(1);
      driveKeys.right = true;
    }
    if (key === ' ') {
      driveKeys.nitro = true;
      flashBtn('#boost-you');
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(key)) e.preventDefault();
  }
});
document.addEventListener('keyup', (e) => {
  if (race3dInputActive) return;
  const key = e.key.toLowerCase();
  if (key === 'arrowup' || key === 'w') driveKeys.up = false;
  if (key === 'arrowdown' || key === 's') driveKeys.down = false;
  if (key === 'arrowleft' || key === 'a') driveKeys.left = false;
  if (key === 'arrowright' || key === 'd') driveKeys.right = false;
  if (key === ' ') driveKeys.nitro = false;
});
function flashBtn(sel) {
  const b = $(sel);
  b.classList.add('pressed');
  setTimeout(() => b.classList.remove('pressed'), 90);
}

/* ═══════════ 启动 ═══════════ */
loadSave();
renderGarage();

if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
  window.__legacyRaceDebug = {
    setPlayerLane(lane) {
      race.you.lane = Math.max(0, Math.min(race.drive.laneCount - 1, lane));
      placeDriveCar('#racer-you', race.you, race.drive.playerY);
      return driveCarsSnapshot();
    },
    forceOverlap() {
      cancelAnimationFrame(raceLoop);
      clearTimeout(cdTimer);
      race.running = false;
      Object.assign(race.you, { lane: 1, progress: 900, speed: 220 });
      Object.assign(race.opp, { lane: 1, targetLane: 1, progress: 930, speed: 100 });
      race.you.x = race.drive.laneXs[1];
      race.opp.x = race.drive.laneXs[1];
      placeBothDriveCars();
      return driveCarsSnapshot();
    },
    resolveCollision: resolveDriveCarCollision,
    snapshot: driveCarsSnapshot,
  };
}
