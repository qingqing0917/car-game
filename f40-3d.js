/* ═══════════════════════════════════════════════
   法拉利 F40 · 3D 展厅 v2 —— 截面放样车身（更逼真！）
   坐标系：x 车长（-车头 +车尾），y 向上，z 车宽
   单位：和 SVG 一致（约 61 单位 = 1 米），地面 y=0
   ═══════════════════════════════════════════════ */

(function () {
  let renderer = null, scene = null, camera = null, carGroup = null, reflGroup = null, envMap = null;
  let viewerLoop = null, lastPointer = null, idleTimer = 0;
  let userRotY = -0.7, userTiltX = 0.12, autoSpin = true;
  let currentCarId = null;

  const SX = x => x - 150;
  const SY = y => 113 - y;

  /* ── 摄影棚环境贴图：黑背景 + 灯带，车漆上会有流动的反光 ── */
  function studioEnv() {
    const mk = draw => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      draw(c.getContext('2d'));
      return c;
    };
    const wall = mk(g => {
      const grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#39424f');
      grad.addColorStop(1, '#0b0e15');
      g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.fillRect(0, 34, 128, 9);                    // 主灯带
      g.fillStyle = 'rgba(160,190,255,.35)';
      g.fillRect(0, 64, 128, 4);                    // 冷色辅灯带
    });
    const top = mk(g => {
      g.fillStyle = '#11141c'; g.fillRect(0, 0, 128, 128);
      const grad = g.createRadialGradient(64, 64, 8, 64, 64, 72);
      grad.addColorStop(0, 'rgba(255,255,255,.98)');
      grad.addColorStop(.45, 'rgba(255,255,255,.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 128, 128); // 头顶大柔光箱
    });
    const bottom = mk(g => { g.fillStyle = '#07090d'; g.fillRect(0, 0, 128, 128); });
    const tex = new THREE.CubeTexture([wall, wall, top, bottom, wall, wall]);
    tex.needsUpdate = true;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ── 截面放样：把一串横截面连成光滑车身 ── */
  function loft(sections, material) {
    const rings = sections.map(s => {
      const half = s.pts;
      const ring = [];
      for (let i = 0; i < half.length; i++) ring.push([-half[i][0], half[i][1]]);
      for (let i = half.length - 2; i >= 1; i--) ring.push([half[i][0], half[i][1]]);
      return ring.map(([z, y]) => [SX(s.x), SY(y), z]);
    });
    const pos = [], idx = [];
    rings.forEach(r => r.forEach(p => pos.push(p[0], p[1], p[2])));
    const n = rings[0].length;
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < n; j++) {
        const a = i * n + j, b = i * n + (j + 1) % n;
        const c = (i + 1) * n + (j + 1) % n, d = (i + 1) * n + j;
        idx.push(a, b, d, b, c, d);
      }
    }
    // 头尾封盖（扇面）
    const capCenter = ring => {
      let cx = 0, cy = 0, cz = 0;
      ring.forEach(p => { cx += p[0]; cy += p[1]; cz += p[2]; });
      pos.push(cx / ring.length, cy / ring.length, cz / ring.length);
      return pos.length / 3 - 1;
    };
    const c0 = capCenter(rings[0]);
    for (let j = 0; j < n; j++) idx.push(c0, (j + 1) % n, j);
    const c1 = capCenter(rings[rings.length - 1]);
    const base = (rings.length - 1) * n;
    for (let j = 0; j < n; j++) idx.push(c1, base + j, base + (j + 1) % n);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.material.side = THREE.DoubleSide;
    return mesh;
  }

  /* 任意四边形面片（贴玻璃用），corners: 4 个 [x_svg, y_svg, z] */
  function quad(corners, material, lift = 0.8) {
    const p = corners.map(([x, y, z]) => [SX(x), SY(y) + lift, z]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([
      ...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3],
    ], 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.material.side = THREE.DoubleSide;
    return mesh;
  }

  function carbonTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#101318';
    g.fillRect(0, 0, 96, 96);
    for (let i = -96; i < 192; i += 8) {
      g.strokeStyle = 'rgba(255,255,255,.07)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 96, 96);
      g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.moveTo(i + 4, 0);
      g.lineTo(i + 100, 96);
      g.stroke();
    }
    for (let i = -96; i < 192; i += 12) {
      g.strokeStyle = 'rgba(255,255,255,.045)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(i + 96, 0);
      g.lineTo(i, 96);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.5, 2.5);
    return tex;
  }

  function airfoilWing(chord, thickness, span, material) {
    const section = [
      [-chord * .52, 0],
      [-chord * .35, thickness * .48],
      [chord * .12, thickness * .40],
      [chord * .50, thickness * .06],
      [chord * .46, -thickness * .18],
      [-chord * .20, -thickness * .30],
      [-chord * .52, 0],
    ];
    const pos = [];
    [-span / 2, span / 2].forEach(z => {
      section.forEach(([x, y]) => pos.push(x, y, z));
    });
    const n = section.length;
    const idx = [];
    for (let i = 0; i < n - 1; i++) idx.push(i, i + 1, n + i, i + 1, n + i + 1, n + i);
    for (let i = 1; i < n - 2; i++) {
      idx.push(0, i, i + 1);
      idx.push(n, n + i + 1, n + i);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  function buildF40(env) {
    const g = new THREE.Group();

    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xd0100a, metalness: 0.12, roughness: 0.3,
      clearcoat: 1, clearcoatRoughness: 0.08,
      envMap: env, envMapIntensity: 1.15,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x070c14, metalness: 0, roughness: 0.05,
      envMap: env, envMapIntensity: 1.7,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x141519, metalness: .2, roughness: .6, envMap: env, envMapIntensity: .35,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: 0xb8bec9, metalness: .95, roughness: .22, envMap: env, envMapIntensity: 1.2,
    });

    /* ── 车身：12 个横截面放样 ──
       每个截面 7 个半边点：底中心→底边→下侧→最宽腰线→窗台肩→车顶边→顶中心 */
    const sections = [
      { x: 10,  pts: [[0,99],[10,98.5],[15,96],[17,92.5],[14,89],[8,87.5],[0,87]] },
      { x: 26,  pts: [[0,99.5],[28,99],[38,95.5],[41,89],[34,79],[18,75.5],[0,74.5]] },
      { x: 52,  pts: [[0,100],[40,99.5],[51,95.5],[54,87],[46,72],[24,68.5],[0,67.5]] },
      { x: 78,  pts: [[0,100],[44,99.5],[56,95.5],[59,85],[50,68],[26,64.5],[0,63.5]] },
      { x: 102, pts: [[0,100],[44,99.5],[55,95.5],[56,85],[47,66],[25,60.5],[0,59.5]] },
      { x: 126, pts: [[0,100],[43,99.5],[54,95.5],[55,85],[45,62],[28,53.5],[0,52.5]] },
      { x: 150, pts: [[0,100],[43,99.5],[54,95.5],[55,85],[44,61],[29,48.5],[0,47.5]] },
      { x: 178, pts: [[0,100],[44,99.5],[55,95.5],[56,85],[45,61.5],[29,52.5],[0,51.5]] },
      { x: 205, pts: [[0,100],[46,99.5],[58,95.5],[60,83],[48,64],[30,61.5],[0,60.5]] },
      { x: 240, pts: [[0,100],[48,99.5],[59,95.5],[61,83],[52,70],[36,67],[0,66]] },
      { x: 270, pts: [[0,100],[46,99.5],[57,95.5],[58,84],[50,75],[38,72.5],[0,71.5]] },
      { x: 284, pts: [[0,99.5],[42,99],[52,96],[54,87],[46,79],[34,76],[0,75]] },
    ];
    g.add(loft(sections, paint));

    /* ── 玻璃面板（贴在车身表面上方一点点） ── */
    // 挡风玻璃
    g.add(quad([[126,60.5,-37],[126,60.5,37],[149,48.8,26],[149,48.8,-26]], glassMat));
    // 左右侧窗
    g.add(quad([[128,61,43],[186,60,44],[180,53.5,29.5],[150,49.5,28]], glassMat, 0.5));
    g.add(quad([[128,61,-43],[186,60,-44],[180,53.5,-29.5],[150,49.5,-28]], glassMat, 0.5));
    // 引擎盖上的百叶窗玻璃罩
    g.add(quad([[184,52.5,-28],[184,52.5,28],[208,60.5,31],[208,60.5,-31]], glassMat));
    for (let i = 0; i < 5; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 56 + i * 1.2), blackMat);
      louver.position.set(SX(187 + i * 4.2), SY(53.8 + i * 1.5) + 1.6, 0);
      g.add(louver);
    }

    /* ── 大尾翼（车身同色，别做得像集装箱） ── */
    const blade = new THREE.Mesh(new THREE.BoxGeometry(36, 4.5, 118), paint);
    blade.position.set(SX(257), SY(55.5), 0);
    g.add(blade);
    [-55, 55].forEach(z => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(40, 21, 4), paint);
      plate.position.set(SX(259), SY(66.5), z);
      g.add(plate);
    });

    /* ── 轮子：圆弧胎肩轮胎 + 五辐双条轮毂 + 刹车盘 ── */
    const mkWheel = (x, z) => {
      const out = Math.sign(z);   // 朝外的一面
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(13.5, 5.8, 12, 28), blackMat);
      w.add(tire);
      const sideWall = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.5, 8, 28), blackMat);
      sideWall.rotation.x = Math.PI / 2;
      w.add(sideWall);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 12.6, 9, 24), metal);
      rim.rotation.x = Math.PI / 2;
      w.add(rim);
      // 轮毂盘往里凹，辐条贴在外侧才看得见
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 5.5, 24),
        new THREE.MeshStandardMaterial({ color: 0x33383f, metalness: .6, roughness: .45, envMap: env }));
      dish.rotation.x = Math.PI / 2;
      dish.position.z = -out * 1.6;
      w.add(dish);
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(3.2, 21.5, 2.2), metal);
        spoke.rotation.z = i * 1.2566;
        spoke.position.z = out * 3.6;
        w.add(spoke);
      }
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 11.5, 14),
        new THREE.MeshStandardMaterial({ color: 0xffd51e, metalness: .4, roughness: .35, envMap: env }));
      cap.rotation.x = Math.PI / 2;
      w.add(cap);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.6, 20), metal);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = -out * 3.4;
      w.add(disc);
      w.position.set(SX(x), 19, z);
      return w;
    };
    // 轮拱暗腔（假装车身挖了个洞）
    const mkWell = (x, z) => {
      const well = new THREE.Mesh(new THREE.CylinderGeometry(23, 23, 7, 24),
        new THREE.MeshBasicMaterial({ color: 0x050608 }));
      well.rotation.x = Math.PI / 2;
      well.position.set(SX(x), 19, z);
      return well;
    };
    [[78, 52], [78, -52], [226, 52], [226, -52]].forEach(([x, z]) => g.add(mkWell(x, z)));
    g.userData.wheels = [
      mkWheel(78, 57), mkWheel(78, -57), mkWheel(226, 57), mkWheel(226, -57),
    ];
    g.userData.wheels.forEach(w => g.add(w));

    /* ── 细节 ── */
    // 前唇
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 88), blackMat);
    splitter.position.set(SX(18), 12.5, 0);
    g.add(splitter);
    // 弹出式大灯盖（亮玻璃罩）
    [-25, 25].forEach(z => {
      const cover = new THREE.Mesh(new THREE.BoxGeometry(11, 1.6, 15), glassMat);
      cover.position.set(SX(34), SY(74.5) + 1.3, z);
      g.add(cover);
    });
    // 前转向灯
    [-30, 30].forEach(z => {
      const ind = new THREE.Mesh(new THREE.BoxGeometry(2, 3.2, 12),
        new THREE.MeshBasicMaterial({ color: 0xffc966 }));
      ind.position.set(SX(13.5), SY(92), z);
      g.add(ind);
    });
    // 翼子板后的三条散热缝
    for (let i = 0; i < 3; i++) {
      [-1, 1].forEach(s => {
        const gill = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8, 1.6), blackMat);
        gill.position.set(SX(99 + i * 5.5), SY(81), s * 54.2);
        g.add(gill);
      });
    }
    // 车门侧的 NACA 进气口 + 后轮前的大侧进气口
    [-1, 1].forEach(s => {
      const naca = new THREE.Mesh(new THREE.BoxGeometry(22, 5.5, 2), blackMat);
      naca.position.set(SX(150), SY(84), s * 54.6);
      g.add(naca);
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 2.6), blackMat);
      scoop.position.set(SX(197), SY(83), s * 57.2);
      g.add(scoop);
    });
    // 后视镜
    [-1, 1].forEach(s => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 7, 8), blackMat);
      stalk.rotation.z = 0.5;
      stalk.rotation.x = s * 0.6;
      stalk.position.set(SX(124), SY(57), s * 46);
      g.add(stalk);
      const head = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.5, 3), paint);
      head.position.set(SX(122), SY(54), s * 49);
      g.add(head);
      const face = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, .8), glassMat);
      face.position.set(SX(119), SY(54), s * 49);
      g.add(face);
    });
    // 尾灯面板 + 四圆尾灯 + 三出排气
    const tailPanel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 13, 92), blackMat);
    tailPanel.position.set(SX(284.5), SY(86.5), 0);
    g.add(tailPanel);
    [-36, -18, 18, 36].forEach(z => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3, 18),
        new THREE.MeshBasicMaterial({ color: 0xe01414 }));
      lamp.rotation.z = Math.PI / 2;
      lamp.position.set(SX(286.5), SY(86.5), z);
      g.add(lamp);
    });
    [-15, 0, 15].forEach(z => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 10, 16), metal);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(SX(281), 15.5, z);
      g.add(pipe);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 11, 12),
        new THREE.MeshBasicMaterial({ color: 0x000000 }));
      hole.rotation.z = Math.PI / 2;
      hole.position.set(SX(281.5), 15.5, z);
      g.add(hole);
    });
    // 车头和车尾的法拉利小盾
    const badge = new THREE.Mesh(new THREE.BoxGeometry(6, 1.4, 4.5),
      new THREE.MeshBasicMaterial({ color: 0xffd51e }));
    badge.position.set(SX(38), SY(72.2) + 0.9, 0);
    g.add(badge);
    const badge2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.5, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd51e }));
    badge2.position.set(SX(285.8), SY(79), 0);
    g.add(badge2);

    return g;
  }

  function buildKoenig(env) {
    const g = new THREE.Group();
    const carbonMap = carbonTexture();

    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0.18, roughness: 0.1,
      clearcoat: 1, clearcoatRoughness: 0.025,
      envMap: env, envMapIntensity: 1.95,
    });
    const pearl = new THREE.MeshPhysicalMaterial({
      color: 0xf8fbff, metalness: 0.18, roughness: 0.15,
      clearcoat: 1, clearcoatRoughness: 0.035,
      envMap: env, envMapIntensity: 1.75,
    });
    const carbon = new THREE.MeshStandardMaterial({
      color: 0x0d1118, metalness: 0.5, roughness: 0.22,
      map: carbonMap, envMap: env, envMapIntensity: 1.0,
    });
    const orange = new THREE.MeshPhysicalMaterial({
      color: 0xff7a1a, metalness: 0.55, roughness: 0.16,
      clearcoat: 1, clearcoatRoughness: 0.05,
      envMap: env, envMapIntensity: 1.45,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x09111c, metalness: 0, roughness: 0.02,
      transparent: true, opacity: 0.86,
      envMap: env, envMapIntensity: 2.2,
    });
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xdff7ff });
    const redLight = new THREE.MeshBasicMaterial({ color: 0xff3b26 });
    const metal = new THREE.MeshStandardMaterial({
      color: 0xd3d9e2, metalness: 0.98, roughness: 0.16,
      envMap: env, envMapIntensity: 1.45,
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x2c333d, metalness: 0.85, roughness: 0.25,
      envMap: env, envMapIntensity: 1.0,
    });
    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xf08a24, metalness: 0.45, roughness: 0.22,
      envMap: env, envMapIntensity: 1.0,
    });

    const sections = [
      { x: 10,  pts: [[0,99],[8,98.8],[18,96.8],[25,92],[23,86],[15,81.5],[0,80.5]] },
      { x: 24,  pts: [[0,99.5],[27,99.2],[41,96],[49,89],[45,78],[27,72],[0,71]] },
      { x: 46,  pts: [[0,100],[40,99.7],[55,96.5],[63,87],[59,73],[38,66],[0,65]] },
      { x: 70,  pts: [[0,100.2],[48,99.8],[63,96],[70,84],[63,67],[39,58],[0,57]] },
      { x: 96,  pts: [[0,100.2],[51,99.8],[65,95.5],[70,82],[60,61],[37,49],[0,48]] },
      { x: 122, pts: [[0,100],[50,99.7],[64,95],[68,81],[56,55],[35,43],[0,42]] },
      { x: 150, pts: [[0,100],[49,99.7],[62,95],[66,80],[54,53],[35,41],[0,40]] },
      { x: 178, pts: [[0,100],[50,99.7],[64,95],[68,80],[57,56],[37,47],[0,46]] },
      { x: 206, pts: [[0,100.2],[53,99.8],[69,95.5],[72,82],[64,62],[43,56],[0,55]] },
      { x: 236, pts: [[0,100],[54,99.6],[70,96],[72,84],[65,68],[46,64],[0,63]] },
      { x: 262, pts: [[0,99.6],[49,99.2],[63,96],[64,87],[57,75],[39,70],[0,69]] },
      { x: 282, pts: [[0,99],[38,98.6],[50,95.5],[52,88],[46,80],[31,75],[0,74]] },
    ];
    g.add(loft(sections, paint));

    // 细长的前舱盖和车顶线条，避免大白块。
    [[67, 62, 30, -7], [91, 56, 42, -10], [184, 55, 40, 9], [215, 62, 36, 12]].forEach(([x, y, len, rz]) => {
      [-1, 1].forEach(s => {
        const crease = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 1.5), pearl);
        crease.position.set(SX(x), SY(y) + 1.2, s * 17);
        crease.rotation.z = rz * Math.PI / 180;
        g.add(crease);
      });
    });
    [-1, 1].forEach(s => {
      const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(28, 1.6, 9), carbon);
      hoodVent.position.set(SX(77), SY(67), s * 24);
      hoodVent.rotation.z = -0.14;
      g.add(hoodVent);
      const rearVent = new THREE.Mesh(new THREE.BoxGeometry(26, 1.5, 7), carbon);
      rearVent.position.set(SX(207), SY(56), s * 22);
      rearVent.rotation.z = 0.16;
      g.add(rearVent);
    });

    // 圆润的一体式玻璃座舱，比平面贴片更像 Jesko。
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 18), glassMat);
    canopy.scale.set(62, 10.5, 27);
    canopy.position.set(SX(144), SY(48.5), 0);
    canopy.rotation.z = -0.02;
    g.add(canopy);
    g.add(quad([[94,55,-38],[94,55,38],[129,43,28],[129,43,-28]], glassMat, 1.1));
    g.add(quad([[166,45,-27],[166,45,27],[184,57,42],[184,57,-42]], glassMat, 1.0));
    [-1, 1].forEach(s => {
      g.add(quad([[103,58,s * 45],[181,58,s * 47],[164,45,s * 29],[130,44,s * 31]], glassMat, 0.9));
    });
    const roofScoop = airfoilWing(36, 7, 24, carbon);
    roofScoop.position.set(SX(151), SY(40), 0);
    roofScoop.rotation.z = 0.03;
    g.add(roofScoop);
    const roofBlade = airfoilWing(82, 3.5, 44, carbon);
    roofBlade.position.set(SX(163), SY(43.5), 0);
    roofBlade.rotation.z = 0.04;
    g.add(roofBlade);

    // 贴身橙色拉花和碳纤维侧刃，不再悬浮成方条。
    [-1, 1].forEach(s => {
      g.add(quad([[39,70,s * 56.4],[108,61,s * 58.2],[210,60,s * 60.2],[252,68,s * 57.6]], orange, 0.3));
      g.add(quad([[123,75,s * 61.5],[210,72,s * 64],[232,83,s * 63],[146,87,s * 60.5]], carbon, 0.2));
      g.add(quad([[192,66,s * 62.5],[228,69,s * 65],[220,83,s * 64],[184,80,s * 61.5]], carbon, 0.25));
      for (let i = 0; i < 5; i++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(2.1, 13, 2.2), carbon);
        louver.position.set(SX(196 + i * 5.2), SY(77.5), s * 65.8);
        louver.rotation.z = -0.28;
        g.add(louver);
      }
    });

    // 薄翼型尾翼和更细的鹅颈支架。
    const wingBlade = airfoilWing(78, 8, 142, carbon);
    wingBlade.position.set(SX(257), SY(36), 0);
    wingBlade.rotation.z = -0.06;
    g.add(wingBlade);
    [-68, 68].forEach(z => {
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(5.5, 25, 13), carbon);
      endPlate.position.set(SX(260), SY(39), z);
      endPlate.rotation.z = -0.08;
      g.add(endPlate);
      const orangeEdge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 18, 14), orange);
      orangeEdge.position.set(SX(257.5), SY(39), z);
      orangeEdge.rotation.z = -0.08;
      g.add(orangeEdge);
    });
    [-16, 16].forEach(z => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 36, 3.4), carbon);
      pylon.position.set(SX(250), SY(50), z);
      pylon.rotation.z = -0.28;
      g.add(pylon);
    });

    const splitter = airfoilWing(42, 4, 98, carbon);
    splitter.position.set(SX(24), 11.7, 0);
    splitter.rotation.z = -0.03;
    g.add(splitter);
    [-1, 1].forEach(s => {
      const divePlane = airfoilWing(22, 3, 26, orange);
      divePlane.position.set(SX(42), SY(82), s * 46);
      divePlane.rotation.z = -0.14;
      divePlane.rotation.y = s * 0.22;
      g.add(divePlane);
    });
    const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(46, 5, 98), carbon);
    rearDiffuser.position.set(SX(270), 12.8, 0);
    rearDiffuser.rotation.z = 0.10;
    g.add(rearDiffuser);
    [-38, -22, -7, 7, 22, 38].forEach(z => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(38, 12, 1.8), carbon);
      fin.position.set(SX(268), 14.5, z);
      fin.rotation.z = 0.18;
      g.add(fin);
    });

    // 更锐利的灯组。
    [-1, 1].forEach(s => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 5), glassMat);
      lamp.position.set(SX(29), SY(77), s * 29);
      lamp.rotation.z = -0.20;
      g.add(lamp);
      const led = new THREE.Mesh(new THREE.BoxGeometry(18, .8, 1.1), lightMat);
      led.position.set(SX(29), SY(76.6), s * 29);
      led.rotation.z = -0.20;
      g.add(led);
      const corner = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 8), orange);
      corner.position.set(SX(19), SY(82), s * 41);
      g.add(corner);
    });
    const tailPanel = new THREE.Mesh(new THREE.BoxGeometry(4, 10, 88), carbon);
    tailPanel.position.set(SX(279), SY(83), 0);
    g.add(tailPanel);
    [-32, 32].forEach(z => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, 31), redLight);
      tail.position.set(SX(281), SY(78.5), z);
      g.add(tail);
    });
    const badge = new THREE.Mesh(new THREE.BoxGeometry(7, 1.1, 5),
      new THREE.MeshBasicMaterial({ color: 0xf08a24 }));
    badge.position.set(SX(54), SY(64) + 1.2, 0);
    g.add(badge);

    [-1, 1].forEach(s => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(.65, .65, 9, 8), carbon);
      stalk.rotation.z = 0.45;
      stalk.rotation.x = s * 0.65;
      stalk.position.set(SX(102), SY(54), s * 48);
      g.add(stalk);
      const head = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), carbon);
      head.scale.set(5.5, 3.2, 2.2);
      head.position.set(SX(98), SY(52), s * 53);
      g.add(head);
    });

    const mkWheel = (x, z) => {
      const out = Math.sign(z);
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(14.8, 5.1, 18, 44), carbon);
      w.add(tire);
      const sideWall = new THREE.Mesh(new THREE.CylinderGeometry(14.3, 14.3, 8.4, 42), carbon);
      sideWall.rotation.x = Math.PI / 2;
      w.add(sideWall);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(11.7, 11.7, 5, 36), darkMetal);
      dish.rotation.x = Math.PI / 2;
      dish.position.z = -out * 1.8;
      w.add(dish);
      for (let i = 0; i < 10; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.45, 22, 1.3), metal);
        spoke.rotation.z = i * Math.PI / 5;
        spoke.position.z = out * 4.25;
        w.add(spoke);
        const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 17, 1.1), darkMetal);
        spoke2.rotation.z = i * Math.PI / 5 + 0.08;
        spoke2.position.z = out * 4.7;
        w.add(spoke2);
      }
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 11, 18), orange);
      lock.rotation.x = Math.PI / 2;
      w.add(lock);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, 1.3, 30), metal);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = -out * 3.6;
      w.add(disc);
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(3.5, 9.5, 2.4), brakeMat);
      caliper.position.set(6.2, 2, out * 5.25);
      caliper.rotation.z = -0.35;
      w.add(caliper);
      w.position.set(SX(x), 19.2, z);
      return w;
    };
    const mkWell = (x, z) => {
      const well = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 24.5, 7, 32),
        new THREE.MeshBasicMaterial({ color: 0x050608 }));
      well.rotation.x = Math.PI / 2;
      well.position.set(SX(x), 19.2, z);
      return well;
    };
    [[78, 53], [78, -53], [226, 53], [226, -53]].forEach(([x, z]) => g.add(mkWell(x, z)));
    g.userData.wheels = [
      mkWheel(78, 58), mkWheel(78, -58), mkWheel(226, 58), mkWheel(226, -58),
    ];
    g.userData.wheels.forEach(w => g.add(w));

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 4.7, 11, 20), metal);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(SX(276), 17, 0);
    g.add(pipe);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 12, 18),
      new THREE.MeshBasicMaterial({ color: 0x000000 }));
    hole.rotation.z = Math.PI / 2;
    hole.position.set(SX(277), 17, 0);
    g.add(hole);

    // Match the PNG sprite's low, wide hypercar stance without turning it into
    // a flat image.
    g.scale.set(1.04, 0.94, 1.08);
    g.position.y = 3.2;

    return g;
  }

  function initViewer() {
    const holder = document.querySelector('#viewer3d-canvas');
    const W = holder.clientWidth, H = holder.clientHeight;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    holder.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1019);
    scene.fog = new THREE.Fog(0x0d1019, 750, 1500);

    const compact = W < 560;
    camera = new THREE.PerspectiveCamera(compact ? 42 : 36, W / H, 1, 2200);
    camera.position.set(0, compact ? 165 : 140, compact ? 690 : 440);
    camera.lookAt(0, 42, 0);

    scene.add(new THREE.HemisphereLight(0x93a7c8, 0x151a24, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(280, 420, 260);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x6f8fff, 0.55);
    rim.position.set(-320, 220, -260);
    scene.add(rim);
    const front = new THREE.DirectionalLight(0xffeedd, 0.3);
    front.position.set(-120, 120, 420);
    scene.add(front);

    envMap = studioEnv();

    // 展台：亮光地板（半透明，能看到车的倒影）+ 光圈
    const floor = new THREE.Mesh(new THREE.CircleGeometry(700, 48),
      new THREE.MeshPhongMaterial({
        color: 0x0c1018, shininess: 30, specular: 0x111622,
        transparent: true, opacity: 0.9,
      }));
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = 2;
    scene.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(220, 226, 48),
      new THREE.MeshBasicMaterial({ color: 0x24355e }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    ring.renderOrder = 3;
    scene.add(ring);

    bindPointer(renderer.domElement);
  }

  function makeReflection(model) {
    const reflection = model.clone(true);
    reflection.traverse(o => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.14;
        o.material.depthWrite = false;
        if (o.material.envMapIntensity) o.material.envMapIntensity *= 0.4;
      }
    });
    reflection.scale.y = -1;
    reflection.renderOrder = 1;
    return reflection;
  }

  function setCarModel(carId) {
    const id = carId === 'koenig' ? 'koenig' : 'f40';
    if (currentCarId === id && carGroup) return;

    if (carGroup) scene.remove(carGroup);
    if (reflGroup) scene.remove(reflGroup);

    carGroup = id === 'koenig' ? buildKoenig(envMap) : buildF40(envMap);
    reflGroup = makeReflection(carGroup);
    scene.add(carGroup);
    scene.add(reflGroup);
    currentCarId = id;
    userRotY = id === 'koenig' ? 1.25 : -0.7;
    userTiltX = id === 'koenig' ? 0.04 : 0.12;
    autoSpin = true;
    if (camera) {
      if (id === 'koenig') {
        camera.position.set(0, 82, 540);
        camera.lookAt(0, 34, 0);
      } else {
        const holder = document.querySelector('#viewer3d-canvas');
        const compact = holder && holder.clientWidth < 560;
        camera.position.set(0, compact ? 165 : 140, compact ? 690 : 440);
        camera.lookAt(0, 42, 0);
      }
    }

    const title = document.querySelector('.viewer3d-title');
    if (title) {
      title.textContent = id === 'koenig'
        ? '🧊 柯尼塞格 Jesko · 3D 展厅'
        : '🧊 法拉利 F40 · 3D 展厅';
    }
  }

  function bindPointer(dom) {
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', e => {
      lastPointer = [e.clientX, e.clientY];
      autoSpin = false;
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove', e => {
      if (!lastPointer) return;
      userRotY += (e.clientX - lastPointer[0]) * 0.012;
      userTiltX = Math.max(-0.1, Math.min(0.55, userTiltX + (e.clientY - lastPointer[1]) * 0.005));
      lastPointer = [e.clientX, e.clientY];
    });
    const up = () => { lastPointer = null; idleTimer = performance.now(); };
    dom.addEventListener('pointerup', up);
    dom.addEventListener('pointercancel', up);
    dom.addEventListener('wheel', e => {
      e.preventDefault();
      camera.position.multiplyScalar(e.deltaY > 0 ? 1.06 : 0.94);
      const d = camera.position.length();
      if (d < 270) camera.position.setLength(270);
      if (d > 900) camera.position.setLength(900);
    }, { passive: false });
  }

  function tick(now) {
    if (!autoSpin && !lastPointer && now - idleTimer > 2500) autoSpin = true;
    if (!carGroup || !reflGroup) return;
    if (autoSpin) userRotY += currentCarId === 'koenig' ? 0.0025 : 0.006;
    carGroup.rotation.y = userRotY;
    carGroup.rotation.x = userTiltX * 0.35;
    reflGroup.rotation.y = userRotY;
    reflGroup.rotation.x = -userTiltX * 0.35;
    (carGroup.userData.wheels || []).forEach(w => { w.rotation.z -= 0.05; });
    renderer.render(scene, camera);
    viewerLoop = requestAnimationFrame(tick);
  }

  window.open3D = function (carId = 'f40') {
    const overlay = document.querySelector('#viewer3d');
    overlay.classList.remove('hidden');
    try {
      if (!renderer) initViewer();
      setCarModel(carId);
    } catch (err) {
      overlay.classList.add('hidden');
      alert('这台设备打不开 3D 展厅 😢');
      return;
    }
    cancelAnimationFrame(viewerLoop);
    viewerLoop = requestAnimationFrame(tick);
  };

  window.close3D = function () {
    document.querySelector('#viewer3d').classList.add('hidden');
    cancelAnimationFrame(viewerLoop);
  };
})();
