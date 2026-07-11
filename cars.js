/* ═══════════════════════════════════════════════
   超跑 SVG 绘图库 v2 —— 更逼真的手绘侧视图
   车头朝左；比赛时用 CSS 翻转朝右
   viewBox: 0 0 300 125，地面 y=113
   前轮 cx=78，后轮 cx=226，轮心 cy=94，轮胎 r=19
   ═══════════════════════════════════════════════ */

const CARS = [
  { id: 'porsche',  brand: 'Porsche',     name: '保时捷 911 GT3',   price: 0,  bonus: 0 },
  { id: 'gtr',      brand: 'Nissan',      name: 'GT-R 东瀛战神',    price: 6,  bonus: 1 },
  { id: 'benzsedan', brand: 'Mercedes-Benz', name: '奔驰 小轿车',    price: 7,  bonus: 2 },
  { id: 'mclaren',  brand: 'McLaren',     name: '迈凯伦 720S',      price: 8,  bonus: 2 },
  { id: 'wrangler', brand: 'Jeep',        name: '牧马人 Rubicon',    price: 9,  bonus: 2, offroad: 5 },
  { id: 'huracan',  brand: 'Lamborghini', name: '兰博基尼 小牛',    price: 10, bonus: 3 },
  { id: 'tank300',  brand: 'TANK',        name: '坦克 300',          price: 11, bonus: 3, offroad: 6 },
  { id: 'ferrari',  brand: 'Ferrari',     name: '法拉利 拉法',      price: 12, bonus: 3 },
  { id: 'bronco',   brand: 'Ford',        name: 'Bronco 荒地版',    price: 13, bonus: 3, offroad: 5 },
  { id: 'lambo',    brand: 'Lamborghini', name: '兰博基尼 大牛',    price: 14, bonus: 4 },
  { id: 'tank400',  brand: 'TANK',        name: '坦克 400',          price: 15, bonus: 4, offroad: 7 },
  { id: 'f40',      brand: 'Ferrari',     name: '法拉利 F40',       price: 16, bonus: 4 },
  { id: 'defender', brand: 'Land Rover',  name: '卫士 110',          price: 17, bonus: 4, offroad: 4 },
  { id: 'koenig',   brand: 'Koenigsegg',  name: '柯尼塞格 Jesko',   price: 18, bonus: 5 },
  { id: 'tank500',  brand: 'TANK',        name: '坦克 500',          price: 19, bonus: 4, offroad: 7 },
  { id: 'wenjie',   brand: 'AITO',        name: '问界 M9',          price: 20, bonus: 4 },
  { id: 'raptor',   brand: 'Ford',        name: '福特 猛禽',         price: 21, bonus: 4, offroad: 5 },
  { id: 'xiangjie', brand: 'STELATO',     name: '享界 S9',          price: 22, bonus: 4 },
  { id: 'benzg63',  brand: 'Mercedes-AMG', name: '奔驰 大G G63',     price: 23, bonus: 5, offroad: 6 },
  { id: 'tank600',  brand: 'TANK',        name: '坦克 600',          price: 24, bonus: 5, offroad: 8 },
  { id: 'bugatti',  brand: 'Bugatti',     name: '布加迪 Chiron',    price: 25, bonus: 5 },
  { id: 'tank700',  brand: 'TANK',        name: '坦克 700',          price: 28, bonus: 5, offroad: 9 },
  { id: 'zunjie',   brand: 'MAEXTRO',     name: '尊界 S800',        price: 30, bonus: 5 },
  { id: 'tank800',  brand: 'TANK',        name: '坦克 800',          price: 35, bonus: 5, offroad: 10 },
  { id: 'mammoth',  brand: 'MAMMOTH',     name: '猛犸象 重装版',     price: 38, bonus: 5, offroad: 11 },
  { id: 'trex',     brand: 'Dodge',       name: '道奇 霸王龙皮卡',   price: 40, bonus: 5, offroad: 10 },
  { id: 'fordf50',  brand: 'Ford',        name: '福特 F50',          price: 42, bonus: 5, offroad: 8 },
  { id: 'jaguarcx75', brand: 'Jaguar',    name: '小豹子 C-X75',      price: 44, bonus: 5 },
  { id: 'tomahawk', brand: 'Dodge',       name: '道奇 战斧',         price: 46, bonus: 5 },
  { id: 'panther',  brand: 'H2O',         name: '水陆豹 Panther XL', price: 48, bonus: 5, offroad: 7, amphibious: true },
  { id: 'hellcat',  brand: 'Dodge',       name: '道奇 地狱猫',       price: 50, bonus: 5 },
  { id: 'viper',    brand: 'Dodge',       name: '道奇 蝰蛇',         price: 52, bonus: 5 },
  { id: 'silverghost', brand: 'Rolls-Royce', name: '劳斯莱斯 银魅',  price: 55, bonus: 5 },
];

const CAR_IMAGES = {
  porsche: {
    src: 'assets/cars/porsche-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  gtr: {
    src: 'assets/cars/gtr-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  benzsedan: {
    src: 'assets/cars/benzsedan-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  mclaren: {
    src: 'assets/cars/mclaren-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  wrangler: {
    src: 'assets/cars/wrangler-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  huracan: {
    src: 'assets/cars/huracan-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  ferrari: {
    src: 'assets/cars/ferrari-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  bronco: {
    src: 'assets/cars/bronco-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  lambo: {
    src: 'assets/cars/lambo-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  f40: {
    src: 'assets/cars/f40-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  defender: {
    src: 'assets/cars/defender-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  koenig: {
    src: 'assets/cars/koenig-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  benzg63: {
    src: 'assets/cars/benzg63-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank300: {
    src: 'assets/cars/tank300-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank400: {
    src: 'assets/cars/tank400-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank500: {
    src: 'assets/cars/tank500-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank600: {
    src: 'assets/cars/tank600-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank700: {
    src: 'assets/cars/tank700-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tank800: {
    src: 'assets/cars/tank800-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  raptor: {
    src: 'assets/cars/raptor-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  wenjie: {
    src: 'assets/cars/wenjie-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  xiangjie: {
    src: 'assets/cars/xiangjie-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  zunjie: {
    src: 'assets/cars/zunjie-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  bugatti: {
    src: 'assets/cars/bugatti-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  mammoth: {
    src: 'assets/cars/mammoth-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[66, 100, 19], [226, 100, 19]],
  },
  trex: {
    src: 'assets/cars/trex-realistic-v7.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[75, 97, 16], [221, 97, 16]],
  },
  fordf50: {
    src: 'assets/cars/fordf50-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[69, 101, 18], [226, 101, 18]],
  },
  jaguarcx75: {
    src: 'assets/cars/jaguarcx75-realistic-v7.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
  },
  tomahawk: {
    src: 'assets/cars/tomahawk-realistic-v7.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[81, 95, 16], [219, 95, 16]],
  },
  panther: {
    src: 'assets/cars/panther-realistic-v2.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[82, 97, 16], [221, 97, 16]],
  },
  hellcat: {
    src: 'assets/cars/hellcat-realistic-v7.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[78, 97, 16], [220, 97, 16]],
  },
  viper: {
    src: 'assets/cars/viper-realistic-v7.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[77, 96, 16], [220, 96, 16]],
  },
  silverghost: {
    src: 'assets/cars/silverghost-realistic-v9.png',
    x: 10,
    y: -5,
    width: 280,
    height: 140,
    wheels: [[78, 97, 16], [220, 97, 16]],
  },
};

/* ═══════════ 通用零件 ═══════════ */

const FW = 78, RW = 226, WY = 94, TIRE_R = 19, ARCH_R = 23;

/* 轮子：轮胎 + 刹车盘 + 卡钳 + 10 辐轮毂 */
function wheelSVG(cx, caliper = '#e0b400') {
  let spokes = '';
  for (let i = 0; i < 10; i++) {
    spokes += `<rect x="-1.1" y="-13.5" width="2.2" height="13.5" rx="1.1" fill="#b9bdc6" transform="rotate(${i * 36})"/>`;
  }
  return `
  <circle cx="${cx}" cy="${WY}" r="${TIRE_R}" fill="#141416"/>
  <circle cx="${cx}" cy="${WY}" r="${TIRE_R - .8}" fill="none" stroke="#2c2c30" stroke-width="1.6"/>
  <circle cx="${cx}" cy="${WY}" r="13.8" fill="#1c1e22" stroke="#3a3d44" stroke-width="1"/>
  <circle cx="${cx}" cy="${WY}" r="9" fill="#54575e"/>
  <circle cx="${cx}" cy="${WY}" r="9" fill="none" stroke="#787c85" stroke-width="1"/>
  <rect x="${cx + 4.5}" y="${WY - 4}" width="4.6" height="8" rx="2.2" fill="${caliper}"/>
  <g class="spokes-rot" data-cx="${cx}" transform="translate(${cx},${WY})">${spokes}<circle r="3.4" fill="#e8ebf1"/><circle r="1.6" fill="#666a72"/></g>`;
}

/* 越野轮胎：更厚的胎壁 + 齿状胎纹 */
function offroadWheelSVG(cx, accent = '#e0b400') {
  let tread = '';
  for (let i = 0; i < 12; i++) {
    tread += `<rect x="-2" y="-23.5" width="4" height="7" rx="1.5" fill="#262629" transform="rotate(${i * 30})"/>`;
  }
  return `
  <g transform="translate(${cx},${WY})">
    ${tread}
    <circle r="22.5" fill="#111214"/>
    <circle r="19" fill="#202226" stroke="#373b42" stroke-width="2"/>
    <circle r="11.5" fill="#59606b" stroke="#aab0bb" stroke-width="1.2"/>
    <circle r="5" fill="${accent}"/>
  </g>`;
}

/* 轮拱内的黑色轮舱（露在轮拱缝隙里） */
function wellsSVG() {
  return `<circle cx="${FW}" cy="${WY}" r="${ARCH_R - .5}" fill="#08080a"/>
          <circle cx="${RW}" cy="${WY}" r="${ARCH_R - .5}" fill="#08080a"/>`;
}

function shadowSVG() {
  return `<ellipse cx="152" cy="113" rx="138" ry="6.5" fill="rgba(0,0,0,.38)"/>`;
}

/* 轮拱开口 mask：把车身在轮子处挖出圆洞 */
function archMask(uid) {
  return `<mask id="${uid}-arch">
    <rect x="0" y="0" width="300" height="125" fill="#fff"/>
    <circle cx="${FW}" cy="${WY}" r="${ARCH_R}" fill="#000"/>
    <circle cx="${RW}" cy="${WY}" r="${ARCH_R}" fill="#000"/>
  </mask>`;
}

/* 车漆渐变：顶部受光 → 本色 → 暗部 → 底裙 */
function paintDefs(uid, c) {
  return `
  <linearGradient id="${uid}-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c.lite}"/>
    <stop offset=".38" stop-color="${c.main}"/>
    <stop offset=".72" stop-color="${c.dark}"/>
    <stop offset="1" stop-color="${c.deep}"/>
  </linearGradient>
  <linearGradient id="${uid}-glass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c8e8ff" stop-opacity=".9"/>
    <stop offset=".2" stop-color="#31506b"/>
    <stop offset="1" stop-color="#0a1119"/>
  </linearGradient>`;
}

/* 车窗上的斜向反光 */
function glassShine(points) {
  return `<path d="${points}" fill="#fff" opacity=".16"/>`;
}

/* 后视镜：细支架 + 椭圆镜壳（挂在 A 柱前方、腰线上方） */
function mirrorSVG(x, y, color) {
  return `
  <path d="M${x} ${y} L${x - 8} ${y - 2}" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="${x - 11} " cy="${y - 2.5}" rx="4.6" ry="3" fill="${color}" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>
  <ellipse cx="${x - 12.5}" cy="${y - 2.5}" rx="2" ry="1.8" fill="#0d141c"/>`;
}

/* 排气管 */
function exhaustSVG(x, y, n = 2, r = 3) {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${x + i * (r * 2 + 2)}" cy="${y}" r="${r}" fill="#0c0c0e" stroke="#8b8f98" stroke-width="1.3"/>`;
  }
  return s;
}

/* 门缝等钣金线 */
function seam(d) {
  return `<path d="${d}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1"/>`;
}

/* ═══════════ 车标 ═══════════ */

const BADGES = {
  ferrari: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <rect x="0" y="0" width="8" height="11.5" rx="1.6" fill="#ffd51e" stroke="#151515" stroke-width=".6"/>
      <path d="M4 1.6 c1.3 .5 1.9 1.5 1.7 2.8 l1 .6 l-1.2 .9 c.5 1 .4 2 -.2 2.9 l-1.3 -.6 l-1.6 1.4 l-.7 -1.6 l1.2 -1.4 l-1.4 -.9 l1.5 -.7 l-.4 -1.9 z" fill="#111"/>
      <rect x="0" y="0" width="8" height="1.6" fill="#009246" opacity=".9"/>
    </g>`,
  lambo: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 .8 h9 v7 l-4.5 3.6 l-4.5 -3.6 z" fill="#0d0d0d" stroke="#caa53d" stroke-width=".8"/>
      <path d="M2 4.6 l2.2 -2 l1.6 .6 l1.6 2.6 l-2.2 1.6 l-2.4 -.6 z" fill="#caa53d"/>
    </g>`,
  porsche: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 h9 v6 l-4.5 4.5 l-4.5 -4.5 z" fill="#d4af37" stroke="#3a2c00" stroke-width=".7"/>
      <rect x="1.3" y="1.2" width="2.7" height="2.6" fill="#a00"/>
      <rect x="5" y="1.2" width="2.7" height="2.6" fill="#151515"/>
      <rect x="3.1" y="4.6" width="2.8" height="2.6" fill="#151515"/>
    </g>`,
  mclaren: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 5 q6.5 -6.5 15 -3.6 q-7.5 .4 -10.2 4.6 z" fill="#ff4d00"/>
    </g>`,
  bugatti: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="5.5" cy="5.5" rx="5.5" ry="5.5" fill="#c00" stroke="#fff" stroke-width=".9"/>
      <text x="5.5" y="8" font-size="7" font-weight="900" text-anchor="middle" fill="#fff" font-family="Georgia,serif">B</text>
    </g>`,
  koenig: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <path d="M0 0 h8.5 v7 l-4.2 3.8 l-4.3 -3.8 z" fill="#16305e" stroke="#c47a1e" stroke-width=".8"/>
      <path d="M1.4 1.4 l2.9 2.3 l2.8 -2.3 v2.8 l-2.8 2.3 l-2.9 -2.3 z" fill="#e8a33d"/>
    </g>`,
  gtr: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <circle cx="5.5" cy="5.5" r="5.5" fill="#17181c" stroke="#9aa0ab" stroke-width="1"/>
      <text x="5.5" y="8" font-size="5.6" font-weight="900" text-anchor="middle" fill="#e33" font-family="Arial,sans-serif" font-style="italic">GTR</text>
    </g>`,
  aito: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <rect x="0" y="0" width="17" height="7" rx="3.5" fill="#0d0e12" stroke="#aeb6c2" stroke-width=".7"/>
      <text x="8.5" y="5.4" font-size="4.6" font-weight="800" text-anchor="middle" fill="#e8ecf2" font-family="Arial,sans-serif">AITO</text>
    </g>`,
  stelato: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <rect x="0" y="0" width="19" height="7" rx="3.5" fill="#0d0e12" stroke="#aeb6c2" stroke-width=".7"/>
      <text x="9.5" y="5.2" font-size="3.4" font-weight="800" text-anchor="middle" fill="#e8ecf2" font-family="Arial,sans-serif" letter-spacing=".3">STELATO</text>
    </g>`,
  maextro: (x, y, s = 1) => `
    <g transform="translate(${x},${y}) scale(${s})">
      <circle cx="5" cy="5" r="5" fill="#14100a" stroke="#d8b96a" stroke-width="1"/>
      <path d="M5 1.6 L8.2 8 L5 6.4 L1.8 8 Z" fill="#d8b96a"/>
    </g>`,
};

/* ═══════════ 每台车 ═══════════ */

const CAR_BODIES = {

  /* ── 法拉利 拉法 LaFerrari ──
     极低的鼻锥、前翼子板峰、水滴座舱、高耸的后轮拱 */
  ferrari(uid) {
    const c = { lite: '#ff7d6e', main: '#e8180d', dark: '#a80d05', deep: '#570502' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#ffd51e')}${wheelSVG(RW, '#ffd51e')}
    <g mask="url(#${uid}-arch)">
      <path d="M12 88 C13 84 18 81 26 79
               C36 74 50 69 64 67
               C69 63 75 61 82 61
               C90 61 96 63 101 66
               C110 65 118 64 126 62
               C136 53 150 47 166 47
               C182 47 194 52 202 60
               C212 61 220 63 227 66
               C236 62 246 62 254 66
               C268 69 280 74 285 80
               C288 84 287 89 283 92
               L276 96 C260 100 240 102 214 102
               L86 102 C60 102 36 100 22 96
               C15 94 11 92 12 88 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 88 C40 96 90 100 152 100 C214 100 262 96 285 86
               L285 88 C287 91 285 94 280 96 C258 101 230 102 200 102
               L86 102 C58 102 34 100 20 95 C13 93 11 91 12 88 Z"
            fill="rgba(0,0,0,.42)"/>
      <path d="M126 62 C136 54 150 48.5 166 48.5 C180 48.5 191 53 199 60
               L193 63 C176 68 148 68 130 64 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M133 61 L152 50 L160 50 L140 63 Z')}
      <path d="M126 62 L130 64 C148 68 176 68 193 63 L199 60 L202 62
               C186 69 146 70 124 64 Z" fill="${c.dark}"/>
      <path d="M101 66 C110 65 118 64 126 62 L124 64 C130 70 128 78 118 82
               C108 85 98 84 92 78 C90 72 94 68 101 66 Z"
            fill="rgba(0,0,0,.14)"/>
      <path d="M26 79 C40 74 54 70 66 68 L98 66 C80 70 58 76 44 82 L28 84 Z"
            fill="rgba(255,255,255,.10)"/>
      <path d="M28 76 L60 68 L62 72 L32 80 Z" fill="#151b22"/>
      <path d="M30 77 L58 70" stroke="#cfe8ff" stroke-width="2" fill="none" opacity=".85"/>
      <path d="M255 67 C266 69 276 73 282 78 L280 83 C272 77 262 72 252 70 Z"
            fill="rgba(255,255,255,.12)"/>
      <circle cx="278" cy="82" r="4.2" fill="#2a0300" stroke="#ff2d23" stroke-width="2"/>
      ${seam('M110 66 C112 78 112 90 108 101')}
      ${seam('M196 61 C200 74 202 88 200 101')}
      <path d="M148 101 h34 l-3 -6 h-28 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.ferrari(72, 68, .9)}
    </g>
    ${mirrorSVG(130, 61, c.main)}
    ${exhaustSVG(262, 97, 1, 3.6)}`;
  },

  /* ── 法拉利 F40 ──
     楔形车头、翻灯、百叶窗后窗、贯穿式大尾翼 */
  f40(uid) {
    const c = { lite: '#ff6f61', main: '#dc1408', dark: '#9c0c04', deep: '#4e0401' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#c9c9cf')}${wheelSVG(RW, '#c9c9cf')}
    <g mask="url(#${uid}-arch)">
      <path d="M232 58 L292 55 L292 62 L238 64 Z" fill="#b00d03"/>
      <path d="M286 55 L292 55 L292 88 L286 88 Z" fill="#8c0a02"/>
      <path d="M12 86 C13 81 20 77 30 75
               C44 70 60 67 74 66
               C86 62 100 60 112 60
               C120 52 134 47 150 47
               C166 47 178 51 186 58
               C198 60 210 62 220 64
               C242 66 266 71 280 78
               C286 82 286 88 280 91
               L272 95 C254 99 234 101 210 101
               L88 101 C60 101 36 99 22 94
               C14 92 11 89 12 86 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 86 C44 94 100 98 158 98 C216 98 260 94 284 84
               L284 87 C285 90 282 93 276 95 C254 100 228 101 204 101
               L88 101 C58 101 34 99 20 93 C13 91 11 89 12 86 Z"
            fill="rgba(0,0,0,.40)"/>
      <path d="M112 60 C120 53 134 48.5 149 48.5 C160 48.5 170 51 177 56
               L172 59 C156 64 130 64 116 61 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M120 59 L138 50 L146 50 L128 61 Z')}
      <path d="M177 56 L186 58 C193 59 199 60 205 61 L200 64 L180 62 L172 59 Z"
            fill="#20242b"/>
      <path d="M182 60 l3 -4 M187 61 l3 -4 M192 62 l3 -4 M197 63 l3 -4"
            stroke="#0d0f13" stroke-width="1.6" fill="none"/>
      <rect x="34" y="70" width="16" height="4.5" rx="2" fill="#8c0a02" stroke="rgba(0,0,0,.3)"/>
      <path d="M16 80 L42 76 L43 80 L18 84 Z" fill="#1a2028"/>
      <path d="M96 78 l16 -1.5 l4 4 l-16 1.5 z" fill="rgba(0,0,0,.35)"/>
      <path d="M180 76 l14 -1.5 l4 4 l-14 1.5 z" fill="rgba(0,0,0,.35)"/>
      <path d="M262 74 C270 76 277 79 281 83 L279 87 C272 82 264 78 258 76 Z"
            fill="rgba(255,255,255,.10)"/>
      <circle cx="277" cy="84" r="3.8" fill="#2a0300" stroke="#ff2d23" stroke-width="1.8"/>
      ${seam('M106 62 C108 74 108 88 105 100')}
      ${seam('M178 58 C184 72 186 86 184 100')}
      <path d="M140 100 h36 l-3 -5.5 h-30 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.ferrari(56, 68, .9)}
    </g>
    ${mirrorSVG(116, 59, c.main)}
    ${exhaustSVG(256, 96, 3, 3)}`;
  },

  /* ── 兰博基尼 大牛 Aventador ──
     极端楔形、锋利折线、大尾翼、Y 形进气 */
  lambo(uid) {
    const c = { lite: '#ffe45e', main: '#f4bc00', dark: '#b07f00', deep: '#5c4100' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#ff5b00')}${wheelSVG(RW, '#ff5b00')}
    <g mask="url(#${uid}-arch)">
      <path d="M226 46 L290 40 L292 46 L232 52 Z" fill="#121210"/>
      <path d="M252 46 L256 60 L250 60 L246 47 Z" fill="#121210"/>
      <path d="M12 88 L14 80 L36 74 L84 65 L120 51 L158 46 L192 52
               L216 62 L252 66 L278 72 L286 80 L284 90 L272 96
               L226 100 L86 100 L24 95 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 88 L48 94 L152 97 L252 95 L284 87 L284 90 L272 96
               L226 100 L86 100 L24 95 Z" fill="rgba(0,0,0,.42)"/>
      <path d="M122 52 L156 47.5 L182 52 L188 57 L146 61 L124 58 Z"
            fill="url(#${uid}-glass)"/>
      ${glassShine('M128 56 L148 49 L156 49 L134 58 Z')}
      <path d="M188 57 L216 62 L212 66 L184 61 Z" fill="#15150f"/>
      <path d="M190 60 l4 -5 M196 61 l4 -5 M202 62 l4 -5" stroke="#0a0a08" stroke-width="1.8" fill="none"/>
      <path d="M158 62 L196 66 L206 78 L168 74 Z" fill="rgba(0,0,0,.38)"/>
      <path d="M162 66 l30 3 M164 70 l30 3" stroke="#151510" stroke-width="2.2" fill="none"/>
      <path d="M84 65 L120 52 L124 58 L92 68 Z" fill="rgba(255,255,255,.14)"/>
      <path d="M16 80 L44 74 L46 79 L18 85 Z" fill="#171d24"/>
      <path d="M18 81 L42 76" stroke="#dff2ff" stroke-width="1.8" fill="none" opacity=".9"/>
      <path d="M262 72 L282 77 L281 84 L258 78 Z" fill="rgba(255,255,255,.10)"/>
      <path d="M272 78 l8 2 l-1 5 l-8 -2 z" fill="#2a0300" stroke="#ff4d23" stroke-width="1.6"/>
      ${seam('M114 60 L112 76 L110 99')}
      ${seam('M186 58 L192 76 L192 99')}
      <path d="M138 99 h40 l-3 -5.5 h-34 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.lambo(52, 68, .95)}
    </g>
    ${mirrorSVG(126, 55, c.main)}
    ${exhaustSVG(258, 94, 1, 4.2)}`;
  },

  /* ── 兰博基尼 小牛 Huracán ──
     一条直线从车头劈到车顶，紧凑锋利，六边形元素 */
  huracan(uid) {
    const c = { lite: '#8fe867', main: '#39c40e', dark: '#1f8206', deep: '#0d4302' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#111')}${wheelSVG(RW, '#111')}
    <g mask="url(#${uid}-arch)">
      <path d="M12 88 L15 81 L40 74 L96 62 L138 50 L172 48 L204 55
               L236 63 L268 69 L284 77 L283 89 L270 95
               L224 100 L86 100 L24 95 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 88 L50 94 L152 97 L250 94 L283 85 L283 89 L270 95
               L224 100 L86 100 L24 95 Z" fill="rgba(0,0,0,.42)"/>
      <path d="M140 52 L170 49.5 L196 55 L200 59 L156 62 L142 58 Z"
            fill="url(#${uid}-glass)"/>
      ${glassShine('M146 57 L164 51 L172 51 L152 59 Z')}
      <path d="M200 59 L226 63 L222 67 L196 62 Z" fill="#101510"/>
      <path d="M172 63 L204 67 L212 78 L180 74 Z" fill="rgba(0,0,0,.36)"/>
      <path d="M96 62 L138 51 L142 58 L104 66 Z" fill="rgba(255,255,255,.13)"/>
      <path d="M17 81 L46 75 L48 80 L19 86 Z" fill="#161c23"/>
      <path d="M19 82 L44 77" stroke="#dff2ff" stroke-width="1.8" fill="none" opacity=".9"/>
      <path d="M258 70 L280 76 L279 83 L255 76 Z" fill="rgba(255,255,255,.10)"/>
      <path d="M269 77 l9 2.5 l-1.2 5 l-9 -2.5 z" fill="#2a0300" stroke="#ff4d23" stroke-width="1.6"/>
      ${seam('M128 60 L126 76 L124 99')}
      ${seam('M198 60 L204 76 L204 99')}
      <path d="M136 99 h40 l-3 -5.5 h-34 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.lambo(54, 68, .95)}
    </g>
    ${mirrorSVG(144, 56, c.main)}
    ${exhaustSVG(254, 94, 2, 3.2)}`;
  },

  /* ── 保时捷 911 GT3 ──
     圆头灯趴在翼子板上、一条不断的弧线车顶、鹅颈大尾翼 */
  porsche(uid) {
    const c = { lite: '#ffffff', main: '#e9edf3', dark: '#b6bec9', deep: '#6f7885' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#d5001c')}${wheelSVG(RW, '#d5001c')}
    <g mask="url(#${uid}-arch)">
      <path d="M212 52 C220 46 232 43 244 43 L288 41 L289 46 L246 48 C234 48 224 51 218 55 Z"
            fill="#15171b"/>
      <rect x="282" y="41" width="4" height="18" fill="#15171b"/>
      <path d="M12 86 C13 80 20 76 32 73
               C42 66 56 61 72 59
               C80 55 90 52 100 51
               C112 42 128 37 144 37
               C162 37 178 43 190 53
               C204 56 220 60 236 65
               C254 70 272 76 280 82
               C285 86 284 91 278 93
               L268 96 C250 100 228 101 204 101
               L88 101 C60 101 36 99 22 94
               C14 91 11 89 12 86 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 86 C44 95 100 99 158 99 C216 99 262 94 282 85
               L282 88 C283 91 280 93 274 95 C252 100 226 101 202 101
               L88 101 C58 101 34 99 20 93 C13 91 11 88 12 86 Z"
            fill="rgba(0,0,0,.30)"/>
      <path d="M102 52 C112 44 128 39.5 143 39.5 C158 39.5 172 45 182 53
               L176 57 C156 62 124 61 106 55 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M110 53 L130 42 L138 42 L118 56 Z')}
      <path d="M182 53 C190 59 196 65 200 72 L194 74 C190 66 184 60 176 57 Z"
            fill="url(#${uid}-glass)"/>
      <circle cx="42" cy="66" r="7" fill="#f4f8ff" stroke="#9aa2ad" stroke-width="1.6"/>
      <circle cx="40" cy="64.5" r="2.6" fill="#fff" opacity=".9"/>
      <path d="M14 82 L34 79 L35 83 L16 86 Z" fill="#1a2028"/>
      <path d="M238 66 C252 70 266 75 275 80 L272 85 C262 79 248 73 236 70 Z"
            fill="rgba(255,255,255,.14)"/>
      <path d="M268 78 l10 3.5 l-1.5 5 l-10 -3.5 z" fill="#2a0300" stroke="#ff2d23" stroke-width="1.6"/>
      ${seam('M104 55 C104 70 103 86 101 100')}
      ${seam('M180 56 C186 70 190 85 190 100')}
      <path d="M60 59 C90 55 130 53 160 55" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="1.2"/>
      ${BADGES.porsche(60, 62, .95)}
    </g>
    ${mirrorSVG(108, 53, c.main)}
    ${exhaustSVG(146, 100, 2, 3)}`;
  },

  /* ── 日产 GT-R R35 东瀛战神 ──
     高大威猛的战斗轿跑、宽体轮拱、粗 C 柱、圆形四尾灯 */
  gtr(uid) {
    const c = { lite: '#9aa7b8', main: '#5e6b7d', dark: '#39434f', deep: '#1b2129' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#c22')}${wheelSVG(RW, '#c22')}
    <g mask="url(#${uid}-arch)">
      <path d="M236 51 C248 47 262 46 274 47 L288 48 L288 53 L272 52 C260 51 248 52 240 55 Z"
            fill="#242a33"/>
      <path d="M12 80 C13 74 18 70 28 67
               C38 62 52 58 66 56
               C74 50 86 45 100 43
               C110 34 126 29 142 29
               C158 29 172 34 182 42
               C196 45 208 49 218 54
               C236 58 258 63 272 69
               C282 73 284 79 279 84
               L270 89 C252 96 230 99 206 99
               L88 99 C60 99 36 97 22 92
               C14 89 11 85 12 80 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 80 C44 90 100 95 158 95 C216 95 262 90 281 80
               L281 83 C282 86 278 89 272 91 C252 97 226 99 202 99
               L88 99 C58 99 34 97 20 91 C13 88 11 84 12 80 Z"
            fill="rgba(0,0,0,.34)"/>
      <path d="M102 44 C112 36 126 31.5 141 31.5 C155 31.5 167 36 176 43
               L170 48 C150 53 120 52 104 47 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M110 45 L130 34 L138 34 L118 48 Z')}
      <path d="M176 43 C186 48 194 54 200 62 L192 65 C186 56 178 50 170 48 Z"
            fill="url(#${uid}-glass)"/>
      <path d="M176 43 C186 48 194 54 200 62 L204 60 C198 52 190 46 182 42 Z"
            fill="${c.dark}"/>
      <path d="M14 74 L44 68 L46 74 L16 80 Z" fill="#10151c"/>
      <path d="M16 75 L42 70" stroke="#e8f4ff" stroke-width="2.2" fill="none" opacity=".9"/>
      <path d="M66 56 C74 54 84 52 92 51 L98 55 C88 56 76 58 68 60 Z"
            fill="rgba(0,0,0,.20)"/>
      <circle cx="277" cy="72" r="4.6" fill="#2a0300" stroke="#ff2018" stroke-width="2.2"/>
      <circle cx="277" cy="82" r="4.6" fill="#2a0300" stroke="#ff2018" stroke-width="2.2"/>
      <path d="M240 62 C254 66 268 71 276 76 L273 81 C262 74 248 68 236 65 Z"
            fill="rgba(255,255,255,.10)"/>
      ${seam('M100 47 C100 64 99 82 97 98')}
      ${seam('M174 47 C180 64 184 82 184 98')}
      <path d="M56 60 C60 74 60 88 58 98" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1"/>
      ${BADGES.gtr(36, 60, .9)}
    </g>
    ${mirrorSVG(106, 46, c.main)}
    ${exhaustSVG(240, 96, 4, 3.4)}`;
  },

  /* ── 迈凯伦 720S ──
     水滴形全景座舱、"眼窝"大灯、贴地滑翔的曲面 */
  mclaren(uid) {
    const c = { lite: '#ffb066', main: '#ff7b1c', dark: '#c24f00', deep: '#5e2500' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#111')}${wheelSVG(RW, '#111')}
    <g mask="url(#${uid}-arch)">
      <path d="M12 88 C13 83 19 79 28 77
               C40 71 54 67 68 65
               C76 61 86 59 96 59
               C104 51 118 45 134 44
               C152 43 168 48 178 56
               C190 58 202 61 212 64
               C230 66 252 70 268 75
               C280 79 283 85 278 89
               L268 94 C252 99 232 101 208 101
               L88 101 C60 101 36 99 22 94
               C14 92 11 90 12 88 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 88 C44 96 100 100 158 100 C216 100 260 95 280 86
               L280 88 C281 91 277 93 271 95 C252 100 228 101 204 101
               L88 101 C58 101 34 99 20 94 C13 92 11 90 12 88 Z"
            fill="rgba(0,0,0,.40)"/>
      <path d="M98 59 C106 52 118 46.5 133 45.5 C150 44.5 164 49 174 56
               L180 61 C158 66 120 66 100 61 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M106 59 L126 48 L134 48 L114 61 Z')}
      <path d="M174 56 L180 61 C186 62 192 63 198 65 L192 68 L176 63 Z"
            fill="#1c2129"/>
      <path d="M96 66 C110 78 108 88 96 94 C86 88 84 76 90 68 Z"
            fill="rgba(0,0,0,.18)"/>
      <path d="M148 64 C162 62 176 63 186 67 L196 78 C182 72 164 70 152 72 Z"
            fill="rgba(0,0,0,.35)"/>
      <path d="M30 74 C40 70 52 67 62 66 L58 74 C48 76 38 78 32 80 Z"
            fill="rgba(0,0,0,.30)"/>
      <path d="M34 75 C42 72 50 70 56 69 L54 73 C46 75 40 76 36 78 Z"
            fill="#0e1218"/>
      <path d="M252 72 C264 75 274 79 279 84 L276 88 C268 82 258 77 248 75 Z"
            fill="rgba(255,255,255,.12)"/>
      <path d="M266 79 l10 3 l-1.5 5 l-10 -3 z" fill="#2a0300" stroke="#ff4d23" stroke-width="1.6"/>
      ${seam('M104 62 C104 76 103 90 101 100')}
      ${seam('M176 60 C182 74 186 88 186 100')}
      <path d="M142 100 h36 l-3 -5.5 h-30 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.mclaren(30, 66, .9)}
    </g>
    ${mirrorSVG(104, 57, c.main)}
    ${exhaustSVG(256, 95, 2, 3.4)}`;
  },

  /* ── 柯尼塞格 Jesko ──
     包裹式风挡、深侧刃、中置支柱巨型尾翼、橙色拉花 */
  koenig(uid) {
    const c = { lite: '#ffffff', main: '#eef1f6', dark: '#b9c2cf', deep: '#707a89' };
    return `
    <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#e8781e')}${wheelSVG(RW, '#e8781e')}
    <g mask="url(#${uid}-arch)">
      <path d="M228 36 L296 32 L297 38 L234 42 Z" fill="#1c1f24"/>
      <path d="M292 32 L297 32 L297 44 L292 44 Z" fill="#1c1f24"/>
      <path d="M252 38 L258 60 L250 60 L245 39 Z" fill="#1c1f24"/>
      <path d="M12 86 C13 81 19 77 29 75
               C41 69 55 65 70 63
               C78 58 88 55 98 54
               C106 47 120 42 136 42
               C152 42 166 47 176 55
               C188 57 200 60 210 63
               C228 65 250 69 266 74
               C278 78 281 84 276 88
               L266 93 C250 98 230 100 206 100
               L88 100 C60 100 36 98 22 93
               C14 91 11 89 12 86 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 86 C44 94 100 98 158 98 C216 98 258 94 278 85
               L278 87 C279 90 275 92 269 94 C250 99 226 100 202 100
               L88 100 C58 100 34 98 20 93 C13 91 11 88 12 86 Z"
            fill="rgba(0,0,0,.36)"/>
      <path d="M40 70 C100 60 190 56 250 64 L252 69 C192 61 102 65 44 75 Z"
            fill="#e8781e"/>
      <path d="M100 54 C108 48 120 44 135 44 C150 44 162 49 172 56
               L178 60 C156 65 120 64 102 58 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M108 56 L128 46 L136 46 L116 59 Z')}
      <path d="M150 62 C164 61 178 63 188 67 L196 78 C182 72 164 70 152 71 Z"
            fill="rgba(0,0,0,.32)"/>
      <path d="M15 80 L40 75 L42 80 L17 85 Z" fill="#161c23"/>
      <path d="M17 81 L38 77" stroke="#dff2ff" stroke-width="1.8" fill="none" opacity=".9"/>
      <path d="M250 71 L274 78 L272 84 L246 77 Z" fill="rgba(255,255,255,.14)"/>
      <path d="M264 77 l9 2.8 l-1.4 5 l-9 -2.8 z" fill="#2a0300" stroke="#ff4d23" stroke-width="1.6"/>
      ${seam('M104 58 C104 72 103 86 101 99')}
      ${seam('M176 58 C182 72 186 86 186 99')}
      <path d="M140 99 h38 l-3 -5.5 h-32 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.koenig(54, 64, .95)}
    </g>
    ${mirrorSVG(106, 56, '#dde3ec')}
    ${exhaustSVG(258, 94, 1, 4)}`;
  },

  /* ── 布加迪 Chiron ──
     马蹄形格栅、标志性银色 C 型线、双色车身、贯穿尾灯 */
  bugatti(uid) {
    const c = { lite: '#6c8ff2', main: '#2a4fd0', dark: '#16307f', deep: '#0a1540' };
    return `
    <defs>
      ${paintDefs(uid, c)}${archMask(uid)}
      <linearGradient id="${uid}-front" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3d55a8"/><stop offset="1" stop-color="#141d4a"/>
      </linearGradient>
    </defs>
    ${shadowSVG()}${wellsSVG()}
    ${wheelSVG(FW, '#4a90ff')}${wheelSVG(RW, '#4a90ff')}
    <g mask="url(#${uid}-arch)">
      <path d="M12 84 C13 78 20 74 32 71
               C44 64 60 60 76 58
               C84 53 94 50 104 49
               C114 41 130 36 146 36
               C164 36 180 42 192 52
               C206 55 220 59 232 63
               C250 68 268 74 276 80
               C281 84 280 89 274 91
               L264 95 C248 99 228 100 204 100
               L88 100 C60 100 36 98 22 93
               C14 90 11 87 12 84 Z"
            fill="url(#${uid}-body)"/>
      <path d="M12 84 C13 78 20 74 32 71 C44 64 60 60 76 58
               C84 53 94 50 104 49 C114 41 130 36 146 36 L150 40
               C142 58 138 78 140 100 L88 100 C60 100 36 98 22 93
               C14 90 11 87 12 84 Z" fill="url(#${uid}-front)"/>
      <path d="M12 84 C44 93 100 97 158 97 C214 97 258 93 278 84
               L278 86 C279 89 275 92 269 93 C250 98 226 100 202 100
               L88 100 C58 100 34 98 20 92 C13 90 11 87 12 84 Z"
            fill="rgba(0,0,0,.34)"/>
      <path d="M106 50 C116 42 130 38 145 38 C160 38 174 44 184 52
               L178 56 C158 61 126 60 108 54 Z" fill="url(#${uid}-glass)"/>
      ${glassShine('M114 51 L134 40 L142 40 L122 54 Z')}
      <path d="M196 50 C178 58 168 74 176 96 L168 96 C158 74 168 54 190 45 Z"
            fill="#ccd6e4"/>
      <path d="M196 50 C178 58 168 74 176 96 L173 96 C164 74 173 55 193 47 Z"
            fill="#8a97aa"/>
      <ellipse cx="17.5" cy="76" rx="5.5" ry="8" fill="#0a102c" stroke="#aab6c6" stroke-width="1.6"/>
      <path d="M20 64 L44 59 L46 64 L22 69 Z" fill="#dff0ff" opacity=".95"/>
      <path d="M244 66 C256 70 268 75 274 80 L271 85 C262 78 250 72 240 69 Z"
            fill="rgba(255,255,255,.10)"/>
      <path d="M272 76 l6 2.5 l-1.5 8 l-6 -2.5 z" fill="#2a0300" stroke="#ff2018" stroke-width="1.8"/>
      ${seam('M108 54 C108 68 107 84 105 99')}
      <path d="M136 99 h40 l-3 -5.5 h-34 Z" fill="rgba(0,0,0,.5)"/>
      ${BADGES.bugatti(36, 65, .7)}
    </g>
    ${mirrorSVG(112, 52, '#ccd6e4')}
    ${exhaustSVG(250, 95, 2, 3.6)}`;
  },
};

CAR_BODIES.wrangler = function (uid) {
  /* ── 牧马人 Rubicon ── 方盒子越野车：可拆车顶、外露备胎、红色拖车钩 */
  const c = { lite: '#f0c967', main: '#d69b23', dark: '#8d5f12', deep: '#3d2609' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${offroadWheelSVG(FW, '#d43b2a')}${offroadWheelSVG(RW, '#d43b2a')}
  <g mask="url(#${uid}-arch)">
    <path d="M24 82 L24 56 L48 49 L76 49 L84 36 L204 36
             C218 36 230 43 238 55 L266 60 C276 64 282 71 281 80
             L270 88 L28 88 Z"
          fill="url(#${uid}-body)"/>
    <path d="M24 80 L278 78 L270 88 L28 88 Z" fill="rgba(0,0,0,.48)"/>
    <path d="M86 38 L132 38 L132 57 L76 57 Z" fill="url(#${uid}-glass)"/>
    <path d="M138 38 L196 38 C208 38 218 44 226 55 L138 56 Z" fill="url(#${uid}-glass)"/>
    <rect x="133" y="36" width="5" height="22" fill="#171a20"/>
    <rect x="80" y="32" width="136" height="5" rx="2.5" fill="#16181d"/>
    <rect x="98" y="28" width="94" height="5" rx="2.5" fill="#242832"/>
    <path d="M26 59 L50 54 L50 60 L27 65 Z" fill="#f5fbff"/>
    <path d="M258 62 L274 66 L272 73 L256 69 Z" fill="#ff2f28"/>
    <circle cx="246" cy="67" r="17" fill="#141416" stroke="#30333a" stroke-width="4"/>
    <circle cx="246" cy="67" r="8" fill="#565d69"/>
    <rect x="18" y="84" width="42" height="7" rx="3" fill="#16181d"/>
    <rect x="36" y="88" width="13" height="5" rx="2" fill="#d43b2a"/>
    <path d="M104 58 h36 v26 h-36 Z M146 58 h44 v26 h-44 Z" fill="rgba(0,0,0,.12)"/>
    ${seam('M98 57 L98 87')}
    ${seam('M144 57 L144 87')}
    ${seam('M198 57 L202 87')}
  </g>
  ${mirrorSVG(82, 55, '#15171b')}`;
};

CAR_BODIES.bronco = function (uid) {
  /* ── Ford Bronco 荒地版 ── 短前悬、白色车顶、硬派轮眉 */
  const c = { lite: '#88c2d5', main: '#3f8da5', dark: '#1f5d72', deep: '#0d2e38' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${offroadWheelSVG(FW, '#f4f4ef')}${offroadWheelSVG(RW, '#f4f4ef')}
  <g mask="url(#${uid}-arch)">
    <path d="M20 82 C20 72 25 62 38 57
             L72 52 L86 39 L198 39
             C214 39 228 47 238 59
             L268 64 C278 69 281 77 274 84
             L260 90 L28 90 Z"
          fill="url(#${uid}-body)"/>
    <path d="M86 36 L200 36 C216 36 230 45 240 59 L82 58 Z" fill="#f4f1e8"/>
    <path d="M92 41 L132 41 L132 57 L82 57 Z" fill="url(#${uid}-glass)"/>
    <path d="M138 41 L194 41 C207 41 218 46 226 57 L138 57 Z" fill="url(#${uid}-glass)"/>
    <rect x="133" y="39" width="5" height="20" fill="#26313a"/>
    <path d="M21 78 C45 86 102 88 156 88 C210 88 252 85 276 78
             L274 84 L260 90 L28 90 Z" fill="rgba(0,0,0,.42)"/>
    <path d="M25 61 L52 57 L52 64 L25 68 Z" fill="#f7fcff"/>
    <path d="M254 65 L270 69 L268 76 L252 72 Z" fill="#ff342b"/>
    <rect x="16" y="84" width="48" height="7" rx="3" fill="#15181e"/>
    <rect x="36" y="87" width="12" height="5" rx="2" fill="#ff6c2f"/>
    <path d="M106 60 h38 v27 h-38 Z M150 60 h42 v27 h-42 Z" fill="rgba(0,0,0,.12)"/>
    ${seam('M102 58 L102 88')}
    ${seam('M148 58 L148 88')}
    ${seam('M202 59 L206 88')}
  </g>
  ${mirrorSVG(88, 55, '#f4f1e8')}`;
};

CAR_BODIES.defender = function (uid) {
  /* ── Land Rover Defender 110 ── 长轴硬派 SUV：悬浮车顶、侧窗小天窗、车顶行李架 */
  const c = { lite: '#d9e1d2', main: '#9dad91', dark: '#65745d', deep: '#2f382d' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${offroadWheelSVG(FW, '#cfd5d8')}${offroadWheelSVG(RW, '#cfd5d8')}
  <g mask="url(#${uid}-arch)">
    <path d="M18 82 C18 71 24 62 38 57
             L74 51 L88 37 L214 37
             C230 37 244 48 250 60
             L270 66 C278 72 278 80 270 86
             L258 91 L26 91 Z"
          fill="url(#${uid}-body)"/>
    <path d="M88 36 L214 36 C230 36 244 47 250 59 L86 58 Z" fill="#eef2ea"/>
    <path d="M94 40 L132 40 L132 58 L84 58 Z" fill="url(#${uid}-glass)"/>
    <path d="M138 40 L176 40 L176 58 L138 58 Z" fill="url(#${uid}-glass)"/>
    <path d="M182 40 L212 40 C225 40 236 48 242 58 L182 58 Z" fill="url(#${uid}-glass)"/>
    <rect x="134" y="38" width="5" height="22" fill="#2d342f"/>
    <rect x="178" y="38" width="5" height="22" fill="#2d342f"/>
    <rect x="100" y="29" width="112" height="4" rx="2" fill="#20242a"/>
    <rect x="118" y="25" width="72" height="4" rx="2" fill="#363c44"/>
    <path d="M19 79 C45 87 104 89 160 89 C218 89 254 86 276 79
             L270 86 L258 91 L26 91 Z" fill="rgba(0,0,0,.40)"/>
    <path d="M24 61 L52 58 L52 65 L24 69 Z" fill="#f7fcff"/>
    <path d="M258 67 L272 70 L270 78 L256 74 Z" fill="#ff342b"/>
    <rect x="15" y="84" width="46" height="8" rx="3" fill="#171a1f"/>
    <rect x="238" y="84" width="36" height="7" rx="3" fill="#171a1f"/>
    ${seam('M102 59 L102 89')}
    ${seam('M148 59 L148 89')}
    ${seam('M190 59 L192 89')}
  </g>
  ${mirrorSVG(90, 55, '#eef2ea')}`;
};

function tankSUVBody(uid, cfg) {
  const c = cfg.color;
  const roofY = cfg.roofY || 35;
  const bodyY = cfg.bodyY || 86;
  const nose = cfg.nose || 34;
  const tail = cfg.tail || 266;
  const rearBox = cfg.rearBox || false;
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${offroadWheelSVG(FW, cfg.accent)}${offroadWheelSVG(RW, cfg.accent)}
  <g mask="url(#${uid}-arch)">
    <path d="M14 ${bodyY - 4} C14 72 20 62 ${nose} 57
             L74 50 L90 ${roofY} L206 ${roofY}
             C226 ${roofY + 1} 240 45 250 58
             L270 64 C281 70 283 79 274 ${bodyY}
             L260 92 L24 92 Z"
          fill="url(#${uid}-body)"/>
    <path d="M90 ${roofY - 1} L206 ${roofY - 1} C224 ${roofY} 239 46 250 58
             L86 58 Z" fill="${cfg.roof || '#f2f0e8'}"/>
    <path d="M94 ${roofY + 4} L134 ${roofY + 4} L134 58 L84 58 Z" fill="url(#${uid}-glass)"/>
    <path d="M140 ${roofY + 4} L176 ${roofY + 4} L176 58 L140 58 Z" fill="url(#${uid}-glass)"/>
    <path d="M182 ${roofY + 4} L206 ${roofY + 4} C222 ${roofY + 5} 233 48 242 58 L182 58 Z" fill="url(#${uid}-glass)"/>
    <rect x="135" y="${roofY + 2}" width="5" height="22" fill="#222830"/>
    <rect x="177" y="${roofY + 2}" width="5" height="22" fill="#222830"/>
    <path d="M18 79 C48 88 104 91 158 91 C216 91 252 87 280 80
             L274 ${bodyY} L260 92 L24 92 Z" fill="rgba(0,0,0,.42)"/>
    <path d="M20 61 L54 58 L54 66 L20 70 Z" fill="#f7fcff"/>
    <path d="M22 62 L52 59.5" stroke="${cfg.light || '#b8efff'}" stroke-width="1.8" fill="none" opacity=".9"/>
    <path d="M258 66 L274 70 L272 78 L256 74 Z" fill="#ff342b"/>
    <rect x="12" y="84" width="55" height="8" rx="3" fill="#15181e"/>
    <rect x="230" y="84" width="48" height="8" rx="3" fill="#15181e"/>
    <rect x="104" y="28" width="100" height="4" rx="2" fill="#20242a"/>
    <rect x="122" y="24" width="64" height="4" rx="2" fill="#38404a"/>
    ${rearBox ? '<circle cx="246" cy="68" r="16" fill="#111317" stroke="#3a4048" stroke-width="4"/><circle cx="246" cy="68" r="7" fill="#5c6570"/>' : ''}
    <path d="M38 57 L60 55 L60 61 L38 63 Z" fill="rgba(0,0,0,.22)"/>
    <path d="M102 60 h38 v28 h-38 Z M146 60 h38 v28 h-38 Z M190 60 h34 v28 h-34 Z" fill="rgba(0,0,0,.10)"/>
    <text x="54" y="77" font-size="9" font-weight="900" fill="${cfg.accent}" font-family="Arial,sans-serif">T${cfg.num}</text>
    ${seam('M102 58 L102 91')}
    ${seam('M146 58 L146 91')}
    ${seam('M188 58 L190 91')}
  </g>
  ${mirrorSVG(90, 55, cfg.roof || c.lite)}`;
}

CAR_BODIES.tank300 = function (uid) {
  const c = { lite: '#e5ce86', main: '#b79a4e', dark: '#6f5a2a', deep: '#302513' };
  return `
  ${shadowSVG()}
  <defs>
    ${paintDefs(uid, c)}${archMask(uid)}
    <linearGradient id="${uid}-tank300-black" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2c323b"/><stop offset="1" stop-color="#0d1015"/>
    </linearGradient>
    <linearGradient id="${uid}-tank300-trim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#15191f"/><stop offset=".5" stop-color="#343b45"/><stop offset="1" stop-color="#111419"/>
    </linearGradient>
  </defs>
  ${wellsSVG()}
  ${offroadWheelSVG(FW, '#d7b34a')}${offroadWheelSVG(RW, '#d7b34a')}
  <g mask="url(#${uid}-arch)">
    <path d="M15 84 C15 72 22 62 36 58
             L63 53 L81 38 L205 38
             C225 39 240 48 249 60
             L270 65 C282 70 285 79 276 87
             L264 94 L26 94 Z"
          fill="url(#${uid}-body)"/>
    <path d="M81 36 L204 36 C225 37 240 47 249 60
             L84 60 L70 53 Z"
          fill="url(#${uid}-tank300-black)"/>
    <path d="M88 42 L126 42 L130 58 L76 58 Z" fill="url(#${uid}-glass)"/>
    <path d="M136 42 H174 V58 H136 Z" fill="url(#${uid}-glass)"/>
    <path d="M184 42 H204 C220 43 232 49 241 58 H184 Z" fill="url(#${uid}-glass)"/>
    ${glassShine('M92 56 L113 43 L122 43 L101 58 Z')}
    <rect x="129" y="39" width="6" height="23" rx="1.5" fill="#15191f"/>
    <rect x="176" y="39" width="7" height="23" rx="1.5" fill="#15191f"/>

    <path d="M20 80 C50 89 106 92 158 92 C214 92 253 88 281 80
             L276 87 L264 94 L26 94 Z" fill="rgba(0,0,0,.42)"/>
    <path d="M17 74 L25 61 L55 57 L60 64 L52 78 Z" fill="url(#${uid}-tank300-trim)"/>
    <rect x="28" y="61" width="28" height="20" rx="5" fill="#141920" stroke="#3b414b" stroke-width="1.5"/>
    <rect x="34" y="63" width="5" height="16" rx="2.5" fill="#4b535d"/>
    <rect x="44" y="63" width="5" height="16" rx="2.5" fill="#4b535d"/>
    <circle cx="24" cy="70" r="7.3" fill="#f6fbff" stroke="#15191f" stroke-width="3"/>
    <circle cx="24" cy="70" r="3.2" fill="#ffe680"/>
    <path d="M16 63 L30 61 L28 66 L16 69 Z" fill="#edf8ff" opacity=".82"/>

    <path d="M248 62 L270 67 L267 78 L245 73 Z" fill="#141920"/>
    <path d="M260 66 L274 70 L272 78 L258 75 Z" fill="#ff3830"/>
    <circle cx="247" cy="69" r="17" fill="#111317" stroke="#333a43" stroke-width="4"/>
    <circle cx="247" cy="69" r="10.5" fill="#20252d" stroke="#59616b" stroke-width="1.6"/>
    <circle cx="247" cy="69" r="4.3" fill="#d7b34a"/>

    <path d="M63 53 L82 39 L88 42 L72 57 Z" fill="rgba(255,255,255,.14)"/>
    <path d="M84 61 H132 V89 H84 Z M137 61 H181 V89 H137 Z M186 61 H227 V89 H186 Z"
          fill="rgba(0,0,0,.08)"/>
    <path d="M95 64 H126 M148 64 H176 M198 64 H224"
          stroke="rgba(255,255,255,.16)" stroke-width="1.4" fill="none"/>
    <rect x="112" y="67" width="9" height="3" rx="1.5" fill="#20242b"/>
    <rect x="157" y="67" width="9" height="3" rx="1.5" fill="#20242b"/>
    <path d="M36 84 H260" stroke="#1c2027" stroke-width="6" stroke-linecap="round"/>
    <path d="M70 82 H224" stroke="#343b45" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="12" y="84" width="56" height="9" rx="3" fill="#15181e"/>
    <rect x="226" y="84" width="55" height="9" rx="3" fill="#15181e"/>
    <path d="M84 28 H208" stroke="#15191f" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M103 24 H187" stroke="#39414c" stroke-width="5" stroke-linecap="round"/>
    <path d="M110 26 V36 M184 26 V36" stroke="#15191f" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M57 54 C64 48 73 42 82 38" stroke="#1c2027" stroke-width="2.3" fill="none"/>
    <path d="M101 59 L100 92 M137 59 L137 92 M183 59 L184 92 M228 61 L230 91"
          stroke="rgba(0,0,0,.34)" stroke-width="1.2" fill="none"/>
    <path d="M52 76 H77" stroke="#d7b34a" stroke-width="3.5" stroke-linecap="round"/>
    <text x="55" y="76" font-size="10" font-weight="900" fill="#f0d06e" font-family="Arial,sans-serif">T300</text>
  </g>
  <path d="M92 56 L82 54" stroke="#161a20" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="78" cy="53" rx="5.4" ry="3.6" fill="#20252d" stroke="#080a0d" stroke-width=".8"/>
  <path d="M57 48 C52 39 46 36 39 35" stroke="#15191f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="38" cy="35" r="3.6" fill="#15191f"/>
  `;
};

CAR_BODIES.tank400 = function (uid) {
  return tankSUVBody(uid, {
    num: '400',
    accent: '#ff7a2f',
    color: { lite: '#aeb8c4', main: '#66717e', dark: '#38424d', deep: '#171d24' },
    roof: '#15191f',
    roofY: 34,
    bodyY: 87,
    nose: 30,
    rearBox: true,
  });
};

CAR_BODIES.tank500 = function (uid) {
  return tankSUVBody(uid, {
    num: '500',
    accent: '#d8b96a',
    color: { lite: '#f1ead8', main: '#c7b58e', dark: '#88754f', deep: '#3c2f1a' },
    roof: '#f3efe4',
    roofY: 33,
    bodyY: 86,
    tail: 272,
  });
};

CAR_BODIES.tank600 = function (uid) {
  return tankSUVBody(uid, {
    num: '600',
    accent: '#78d9ff',
    color: { lite: '#6e8196', main: '#384a5e', dark: '#1f2d3b', deep: '#0b1118' },
    roof: '#e8eef5',
    roofY: 32,
    bodyY: 86,
    nose: 28,
  });
};

CAR_BODIES.tank700 = function (uid) {
  return tankSUVBody(uid, {
    num: '700',
    accent: '#d9bd72',
    color: { lite: '#3d4450', main: '#191d24', dark: '#0d1016', deep: '#050609' },
    roof: '#11151c',
    roofY: 31,
    bodyY: 87,
    nose: 26,
    rearBox: true,
  });
};

CAR_BODIES.tank800 = function (uid) {
  return tankSUVBody(uid, {
    num: '800',
    accent: '#f3d37a',
    color: { lite: '#f1efe8', main: '#d6c7aa', dark: '#8b7858', deep: '#332817' },
    roof: '#141820',
    roofY: 30,
    bodyY: 87,
    nose: 24,
    rearBox: true,
    light: '#ffe9a8',
  });
};

function dodgeMuscleBody(uid, cfg) {
  const c = cfg.color;
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${wheelSVG(FW, cfg.accent)}${wheelSVG(RW, cfg.accent)}
  <g mask="url(#${uid}-arch)">
    <path d="M14 84 C15 77 22 72 34 69
             C47 62 64 58 82 56
             C94 48 110 43 128 42
             L186 42 C204 43 220 50 232 60
             C248 63 266 68 278 75
             C285 79 286 86 280 91
             L268 96 C248 101 226 103 198 103
             L88 103 C58 103 34 100 22 94
             C15 91 12 88 14 84 Z"
          fill="url(#${uid}-body)"/>
    <path d="M14 84 C48 94 104 99 158 99 C218 99 260 95 282 85
             L280 91 L268 96 C248 101 226 103 198 103
             L88 103 C58 103 34 100 22 94 C15 91 12 88 14 84 Z"
          fill="rgba(0,0,0,.43)"/>
    <path d="M94 57 C104 49 118 45 132 45 L178 45
             C194 46 208 52 220 61 L206 63 C178 66 130 65 98 60 Z"
          fill="url(#${uid}-glass)"/>
    ${glassShine('M104 58 L126 47 L136 47 L114 61 Z')}
    <path d="M20 76 L56 69 L58 76 L22 82 Z" fill="#10151d"/>
    <path d="M23 77 L54 71" stroke="#e9f7ff" stroke-width="2.4" fill="none" opacity=".9"/>
    <path d="M238 66 C254 70 270 76 279 82 L276 88 C264 81 250 75 236 70 Z"
          fill="rgba(255,255,255,.12)"/>
    <path d="M268 78 l10 3 l-1.4 6 l-10 -3 z" fill="#2a0300" stroke="#ff2d23" stroke-width="1.8"/>
    <rect x="18" y="88" width="56" height="8" rx="3" fill="#11151b"/>
    <rect x="226" y="88" width="50" height="8" rx="3" fill="#11151b"/>
    <path d="M78 62 C105 58 176 57 226 62" stroke="rgba(255,255,255,.18)" stroke-width="1.6" fill="none"/>
    ${cfg.stripe ? `<path d="M34 64 C94 54 178 53 244 62" stroke="${cfg.stripe}" stroke-width="5" fill="none" opacity=".86"/>` : ''}
    ${seam('M100 60 C100 75 99 90 97 102')}
    ${seam('M186 58 C192 73 196 90 196 102')}
    <text x="145" y="82" font-size="10" font-weight="900" text-anchor="middle" fill="${cfg.text || '#111'}" font-family="Arial,sans-serif">${cfg.label}</text>
  </g>
  ${mirrorSVG(98, 58, c.main)}
  ${exhaustSVG(250, 98, cfg.pipes || 2, 3.4)}`;
}

function bikeWheelSVG(cx, cy, accent) {
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    spokes += `<line x1="0" y1="0" x2="0" y2="-23" stroke="#aeb5bd" stroke-width="1.2" transform="rotate(${i * 30})"/>`;
  }
  return `
  <g transform="translate(${cx},${cy})">
    <circle r="27" fill="#101114"/>
    <circle r="23" fill="#1d2026" stroke="#3a4048" stroke-width="2"/>
    ${spokes}
    <circle r="9" fill="#5c6570" stroke="#d7dde3" stroke-width="1.2"/>
    <circle r="4" fill="${accent}"/>
  </g>`;
}

CAR_BODIES.dodge = function (uid) {
  return dodgeMuscleBody(uid, {
    label: 'DODGE',
    accent: '#d23a2f',
    stripe: '#20242b',
    color: { lite: '#f4f5f7', main: '#cfd4dc', dark: '#8d96a3', deep: '#3d444f' },
    text: '#c01820',
    pipes: 2,
  });
};

CAR_BODIES.hellcat = function (uid) {
  return dodgeMuscleBody(uid, {
    label: 'HELLCAT',
    accent: '#f0b21a',
    stripe: '#f0b21a',
    color: { lite: '#313841', main: '#141820', dark: '#090b10', deep: '#020305' },
    text: '#f0b21a',
    pipes: 4,
  });
};

CAR_BODIES.viper = function (uid) {
  const c = { lite: '#ff5e58', main: '#d3121b', dark: '#86080f', deep: '#3b0206' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${wheelSVG(FW, '#f4f4f4')}${wheelSVG(RW, '#f4f4f4')}
  <g mask="url(#${uid}-arch)">
    <path d="M12 86 C13 80 20 76 32 73
             C50 66 72 62 96 60
             C106 52 122 47 142 46
             C162 46 180 51 194 60
             C218 62 248 67 270 75
             C282 80 284 86 278 91
             L266 96 C244 101 218 102 190 102
             L88 102 C58 102 34 100 22 94
             C14 91 11 88 12 86 Z"
          fill="url(#${uid}-body)"/>
    <path d="M12 86 C48 96 106 100 158 100 C216 100 258 95 280 86
             L278 91 L266 96 C244 101 218 102 190 102 L88 102
             C58 102 34 100 22 94 C14 91 11 88 12 86 Z"
          fill="rgba(0,0,0,.42)"/>
    <path d="M106 60 C116 53 128 49 142 49 C160 49 176 53 188 60
             L182 64 C160 68 126 67 108 63 Z" fill="url(#${uid}-glass)"/>
    <path d="M138 48 C143 64 143 84 138 102" stroke="#f7f7f7" stroke-width="5" fill="none" opacity=".92"/>
    <path d="M158 48 C163 64 163 84 158 102" stroke="#f7f7f7" stroke-width="5" fill="none" opacity=".92"/>
    ${glassShine('M114 60 L134 51 L142 51 L122 63 Z')}
    <path d="M18 80 L52 74 L54 80 L20 86 Z" fill="#10151d"/>
    <path d="M22 80 L50 75" stroke="#e9f7ff" stroke-width="2.2" fill="none" opacity=".9"/>
    <path d="M256 74 L278 80 L276 87 L252 81 Z" fill="rgba(255,255,255,.12)"/>
    <path d="M270 79 l8 2.8 l-1.4 5.5 l-8 -2.8 z" fill="#2a0300" stroke="#ff2d23" stroke-width="1.8"/>
    ${seam('M106 63 C106 77 105 90 103 101')}
    ${seam('M188 62 C194 76 196 90 196 101')}
    <path d="M142 101 h38 l-3 -5.5 h-32 Z" fill="rgba(0,0,0,.5)"/>
    <text x="70" y="70" font-size="9" font-weight="900" fill="#fff" font-family="Arial,sans-serif">VIPER</text>
  </g>
  ${mirrorSVG(110, 59, c.main)}
  ${exhaustSVG(250, 97, 2, 3.6)}`;
};

CAR_BODIES.jaguarcx75 = function (uid) {
  const c = { lite: '#6af0c6', main: '#14b88c', dark: '#087055', deep: '#023629' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${wheelSVG(FW, '#12e0a2')}${wheelSVG(RW, '#12e0a2')}
  <g mask="url(#${uid}-arch)">
    <path d="M12 88 C13 83 19 79 30 76
             C46 69 66 65 88 63
             C100 54 118 48 140 47
             C162 46 180 51 194 60
             C216 62 244 67 266 74
             C278 78 282 84 278 89
             L266 94 C248 99 226 101 202 101
             L88 101 C58 101 34 99 22 94 C14 92 11 90 12 88 Z"
          fill="url(#${uid}-body)"/>
    <path d="M12 88 C48 96 104 100 158 100 C216 100 258 95 280 86
             L278 89 L266 94 C248 99 226 101 202 101 L88 101
             C58 101 34 99 22 94 C14 92 11 90 12 88 Z"
          fill="rgba(0,0,0,.42)"/>
    <path d="M98 63 C110 55 126 50 144 50 C164 50 180 54 192 61
             L198 65 C170 69 128 68 100 65 Z" fill="url(#${uid}-glass)"/>
    ${glassShine('M108 62 L130 52 L140 52 L118 65 Z')}
    <path d="M150 66 C166 64 184 66 198 70 L208 80 C190 74 170 72 154 74 Z" fill="rgba(0,0,0,.34)"/>
    <path d="M24 76 L58 70 L58 76 L26 82 Z" fill="#10151d"/>
    <path d="M28 76 L54 72" stroke="#dffcff" stroke-width="2.1" fill="none" opacity=".95"/>
    <path d="M252 72 C264 75 274 79 280 84 L276 88 C268 82 258 78 248 75 Z"
          fill="rgba(255,255,255,.12)"/>
    <path d="M268 79 l9 2.5 l-1.4 5 l-9 -2.5 z" fill="#2a0300" stroke="#ff4d23" stroke-width="1.6"/>
    ${seam('M106 65 C106 78 105 90 103 100')}
    ${seam('M194 63 C200 76 202 90 202 100')}
    <text x="63" y="70" font-size="8" font-weight="900" fill="#eafff8" font-family="Arial,sans-serif">C-X75</text>
  </g>
  ${mirrorSVG(106, 61, c.main)}
  ${exhaustSVG(254, 95, 2, 3.2)}`;
};

CAR_BODIES.tomahawk = function (uid) {
  const c = { lite: '#dfe5ec', main: '#9aa4b1', dark: '#515b68', deep: '#1b2028' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}</defs>
  <g>
    <ellipse cx="152" cy="112" rx="124" ry="6" fill="rgba(0,0,0,.35)"/>
    ${bikeWheelSVG(58, 92, '#e2302a')}
    ${bikeWheelSVG(238, 92, '#e2302a')}
    <path d="M54 78 C82 64 116 57 150 58 C182 58 212 65 244 78
             L236 88 C196 84 112 84 64 88 Z"
          fill="url(#${uid}-body)" stroke="#11151b" stroke-width="2"/>
    <path d="M96 68 L136 45 L176 46 L204 68 L178 71 L132 70 Z" fill="#151a22"/>
    <path d="M136 45 C150 34 170 33 184 44 L176 48 L138 48 Z" fill="url(#${uid}-glass)"/>
    <path d="M78 76 C110 68 184 68 224 76" stroke="#e2302a" stroke-width="5" fill="none"/>
    <path d="M46 82 L30 75 M254 82 L272 75" stroke="#1a2028" stroke-width="5" stroke-linecap="round"/>
    <rect x="128" y="79" width="44" height="10" rx="4" fill="#11151b"/>
    <text x="150" y="65" font-size="9" font-weight="900" text-anchor="middle" fill="#f2f5f8" font-family="Arial,sans-serif">TOMAHAWK</text>
  </g>`;
};

CAR_BODIES.silverghost = function (uid) {
  const c = { lite: '#ffffff', main: '#e6e8e8', dark: '#aeb5b8', deep: '#5e666b' };
  return `
  ${shadowSVG()}
  <defs>${paintDefs(uid, c)}${archMask(uid)}</defs>
  ${wellsSVG()}
  ${wheelSVG(FW, '#cfd5d8')}${wheelSVG(RW, '#cfd5d8')}
  <g mask="url(#${uid}-arch)">
    <path d="M18 82 C19 73 28 67 42 64
             L70 59 C80 48 98 41 122 40
             L206 40 C226 41 242 50 252 63
             L270 68 C280 73 282 81 276 88
             L264 94 C242 99 218 101 188 101
             L86 101 C58 101 34 98 24 92 C19 89 17 86 18 82 Z"
          fill="url(#${uid}-body)"/>
    <path d="M18 82 C50 92 106 97 158 97 C214 97 258 93 278 84
             L276 88 L264 94 C242 99 218 101 188 101 L86 101
             C58 101 34 98 24 92 C19 89 17 86 18 82 Z"
          fill="rgba(0,0,0,.28)"/>
    <path d="M80 59 C90 50 104 44 122 44 L202 44 C218 45 232 52 242 63
             L226 65 C184 68 126 67 84 62 Z" fill="url(#${uid}-glass)"/>
    ${glassShine('M92 60 L118 46 L130 46 L104 63 Z')}
    <rect x="25" y="60" width="16" height="29" rx="2" fill="#d7dce0" stroke="#5f6870" stroke-width="1.6"/>
    <rect x="28" y="55" width="10" height="8" rx="2" fill="#f4f5f5" stroke="#879099" stroke-width="1"/>
    <circle cx="34" cy="53" r="3" fill="#f8f8f8" stroke="#8b9298" stroke-width=".8"/>
    <path d="M44 68 L66 64 L66 70 L44 74 Z" fill="#f8fcff"/>
    <path d="M254 69 L272 74 L270 82 L252 78 Z" fill="#ff342b"/>
    <rect x="18" y="88" width="55" height="8" rx="3" fill="#15181e"/>
    <rect x="226" y="88" width="50" height="8" rx="3" fill="#15181e"/>
    <path d="M116 66 h40 v28 h-40 Z M162 66 h46 v28 h-46 Z" fill="rgba(0,0,0,.08)"/>
    ${seam('M112 64 L112 100')}
    ${seam('M160 64 L160 100')}
    ${seam('M210 64 L212 100')}
    <text x="62" y="83" font-size="9" font-weight="900" fill="#707a82" font-family="Georgia,serif">RR</text>
  </g>
  ${mirrorSVG(84, 59, '#e6e8e8')}`;
};

let _svgUid = 0;
function carSVG(carId) {
  const uid = 'c' + (_svgUid++);
  const image = CAR_IMAGES[carId];
  if (image) {
    return `<svg class="car-svg car-photo" viewBox="0 0 300 125" xmlns="http://www.w3.org/2000/svg">
      <image href="${image.src}" x="${image.x}" y="${image.y}" width="${image.width}" height="${image.height}" preserveAspectRatio="xMidYMid meet"/>
    </svg>`;
  }
  return `<svg class="car-svg" viewBox="0 0 300 125" xmlns="http://www.w3.org/2000/svg">${CAR_BODIES[carId](uid)}</svg>`;
}

/* 比赛时盖在照片轮子上的"旋转光影"——照片里的轮子是死的，
   加一层半透明的光斑高速旋转，看起来轮子就在飞转。
   如果某台车照片的轮子位置不标准，可在 CAR_IMAGES 里加
   wheels: [[前轮x, y, 半径], [后轮x, y, 半径]] 来微调 */
function wheelSpinOverlay(carId) {
  const img = CAR_IMAGES[carId];
  if (!img) return '';
  const wheels = img.wheels || [[FW, WY, 15], [RW, WY, 15]];
  return wheels.map(([x, y, r]) => {
    let streaks = '';
    for (let i = 0; i < 4; i++) {
      streaks += `<rect x="-1.6" y="${-r}" width="3.2" height="${r * 2}" rx="1.6" fill="rgba(235,240,248,.30)" transform="rotate(${i * 45})"/>`;
    }
    return `<g class="wheel-spin" data-cx="${x}" data-cy="${y}" transform="translate(${x},${y})">
      ${streaks}<circle r="${(r * .2).toFixed(1)}" fill="rgba(255,255,255,.45)"/>
    </g>`;
  }).join('');
}
