/* ============================================================================
   GIÁNG SINH AN LÀNH — Three.js 3D Christmas Wonderland
   Cây thông Noel siêu chi tiết · Ông Già Noel & Đàn Tuần Lộc · Làng Tuyết
   Tối ưu cho cả Mobile và Laptop · Thuần HTML / CSS / JS / Three.js
   ============================================================================ */

/**
 * DANH SÁCH BÀI HÁT MẶC ĐỊNH
 * - Mặc định (#0): "chờ chút..." (CONGB) qua YouTube.
 * - Mẹo chạy trực tiếp từ Vercel (không qua YouTube): chỉ cần đặt file `cho-chut.mp3`
 *   vào cùng thư mục với index.html rồi push lên Git — trang sẽ tự động ưu tiên phát!
 */
const PLAYLIST = [
  {
    type: "youtube",
    youtubeId: "aiC_D5WJjGg",
    title: "chờ chút...",
    artist: "CONGB · Track Video",
  },
  {
    type: "youtube",
    youtubeId: "70r_9ENVIyE",
    title: "chờ chút... (CONGB812 ver.)",
    artist: "CONGB ft. buitruonglinh",
  },
  {
    type: "repo-mp3",
    url: "./music.mp3?v=2",
    title: "Jingle Bells",
    artist: "Kevin MacLeod · Nhạc Noel dự phòng",
  },
  {
    type: "musicbox",
    title: "Hòa âm Giáng Sinh",
    artist: "Jingle Bells & We Wish You (Offline)",
  },
];

/**
 * 3 TÔNG MÀU ĐÈN GIÁNG SINH (Mặc định là "Noel ấm" đậm chất Giáng Sinh cổ điển)
 */
const LIGHT_THEMES = [
  {
    name: "Noel ấm",
    dot: "#e54355",
    starColor: 0xffe084,
    starGlow: 0xffb84d,
    garlandColor: 0xffd778,
    swagColor: 0xc92235,
    baubles: [0xd92638, 0xf2c14e, 0x1d8a52, 0xfff3dc],
    bulbs: [0xffe08a, 0xff525e, 0xffaa44, 0x4de08a],
    treeLight: 0xffa64d,
    skyTop: 0x0d0308,
    skyHorizon: 0x290b17,
    auroraA: 0x8a1c34,
    auroraB: 0x165e44,
  },
  {
    name: "Vàng hoàng gia",
    dot: "#f5cd79",
    starColor: 0xfff0b3,
    starGlow: 0xffc95c,
    garlandColor: 0xffe6a3,
    swagColor: 0xd9a13b,
    baubles: [0xf7cf74, 0xb82436, 0xfff5e0, 0xd4852c],
    bulbs: [0xffe9a6, 0xffbf5e, 0xfff7e6, 0xff756b],
    treeLight: 0xffbf66,
    skyTop: 0x120a08,
    skyHorizon: 0x2e1b14,
    auroraA: 0x804c1d,
    auroraB: 0x5c1d2e,
  },
  {
    name: "Đêm băng tuyết",
    dot: "#9fd8ff",
    starColor: 0xebf8ff,
    starGlow: 0x8ad6ff,
    garlandColor: 0xc9ecff,
    swagColor: 0x6cb8e6,
    baubles: [0x8ed4ff, 0xf2f9ff, 0x9b8cff, 0x4aa3df],
    bulbs: [0xc4ecff, 0xffffff, 0xbba8ff, 0xffe49e],
    treeLight: 0x8ad4ff,
    skyTop: 0x050b1a,
    skyHorizon: 0x132c4f,
    auroraA: 0x175a85,
    auroraB: 0x452d7a,
  },
];

const WISH_LINES = [
  "Chờ anh chút thôi, khi mùa đông vừa sang…",
  "Ông Già Noel và đàn tuần lộc đang bay qua mang quà tới 🦌",
  "Chúc bạn một đêm Giáng Sinh rực rỡ, bình yên và thật ấm áp ✦",
  "Vẫn gần nhau thôi, dù xa cách khung trời…",
];

/* ============================================================================
   1. THREE.JS SCENE & RESPONSIVE SETUP (Mobile + Laptop)
   ============================================================================ */
const container = document.getElementById("scene-container");
const isSmallDevice = Math.min(window.innerWidth, window.innerHeight) <= 768;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x1f0c14, 0.0095);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  210
);

const renderer = new THREE.WebGLRenderer({
  antialias: !isSmallDevice,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio || 1, isSmallDevice ? 1.35 : 1.5)
);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = false;
container.appendChild(renderer.domElement);

// Hàm độ cao mặt tuyết thống nhất (giúp mọi vật thể đặt chuẩn xác trên mặt đất)
function getGroundHeight(x, z) {
  const dist = Math.hypot(x, z);
  const centerMound = Math.exp(-dist * dist * 0.025) * 0.28;
  const outerBlend = THREE.MathUtils.smoothstep(dist, 4.5, 13.0);
  const hills =
    (Math.sin(x * 0.14) * Math.cos(z * 0.13) * 0.55 +
      Math.sin((x + z) * 0.08) * 0.35) *
    outerBlend;
  return centerMound + hills - 0.12;
}

/* ============================================================================
   2. PROCEDURAL CANVAS TEXTURES (Không cần file ảnh ngoài)
   ============================================================================ */
function createGlowTexture(innerColor, midColor, outerColor) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(0.68, outerColor);
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Bông tuyết 6 cánh tinh xảo bằng Canvas
function createCrystalSnowflakeTexture() {
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const c = size / 2;

  // Soft outer halo
  const halo = ctx.createRadialGradient(c, c, 0, c, c, c);
  halo.addColorStop(0, "rgba(255,255,255,0.95)");
  halo.addColorStop(0.35, "rgba(255,248,240,0.55)");
  halo.addColorStop(0.75, "rgba(255,235,220,0.12)");
  halo.addColorStop(1, "rgba(255,235,220,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 6-arm snow crystal
  ctx.save();
  ctx.translate(c, c);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -30);
    ctx.moveTo(0, -15);
    ctx.lineTo(-7, -21);
    ctx.moveTo(0, -15);
    ctx.lineTo(7, -21);
    ctx.moveTo(0, -23);
    ctx.lineTo(-5, -27);
    ctx.moveTo(0, -23);
    ctx.lineTo(5, -27);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Họa tiết sọc chéo đỏ-trắng cho kẹo gậy (Candy Cane)
function createCandyCaneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffaf4";
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = "#d92235";
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 15, 0);
    ctx.lineTo(i + 15 + 128, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  // Thin gold pinstripe accent
  ctx.strokeStyle = "rgba(245, 200, 95, 0.55)";
  ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i + 16, 0);
    ctx.lineTo(i + 16 + 128, 128);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

// Họa tiết giấy gói quà chấm bi & sọc Giáng Sinh
function createGiftWrapTexture(bgHex, patternHex, style = "dots") {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = patternHex;

  if (style === "stripes") {
    for (let x = 0; x < 128; x += 24) {
      ctx.fillRect(x, 0, 8, 128);
    }
  } else if (style === "plaid") {
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 128; i += 32) {
      ctx.fillRect(i, 0, 10, 128);
      ctx.fillRect(0, i, 128, 10);
    }
    ctx.globalAlpha = 1;
  } else {
    for (let y = 16; y < 128; y += 32) {
      for (let x = 16; x < 128; x += 32) {
        ctx.beginPath();
        ctx.arc(x + ((y / 32) % 2) * 14, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

// Họa tiết mặt trăng đêm Giáng Sinh
function createMoonTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const c = size / 2;

  const grad = ctx.createRadialGradient(c - 18, c - 18, 12, c, c, c);
  grad.addColorStop(0, "#fffdf0");
  grad.addColorStop(0.65, "#ffe5a3");
  grad.addColorStop(0.92, "#f0bd67");
  grad.addColorStop(1, "rgba(240, 189, 103, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, c - 4, 0, Math.PI * 2);
  ctx.fill();

  // Soft craters
  ctx.fillStyle = "rgba(180, 130, 62, 0.16)";
  const craters = [
    [95, 92, 22],
    [154, 114, 17],
    [118, 158, 26],
    [168, 165, 13],
    [82, 146, 12],
    [136, 72, 11],
  ];
  craters.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

const softGoldGlowTex = createGlowTexture(
  "rgba(255, 255, 245, 1)",
  "rgba(255, 212, 128, 0.78)",
  "rgba(255, 150, 60, 0.16)"
);
const redGlowTex = createGlowTexture(
  "rgba(255, 235, 235, 1)",
  "rgba(255, 68, 78, 0.85)",
  "rgba(220, 20, 40, 0.15)"
);
const whiteGlowTex = createGlowTexture(
  "rgba(255, 255, 255, 1)",
  "rgba(255, 250, 240, 0.58)",
  "rgba(255, 240, 220, 0.08)"
);
const snowCrystalTex = createCrystalSnowflakeTexture();
const candyCaneTex = createCandyCaneTexture();

// Họa tiết trái tim nhỏ phát sáng cho cặp đôi trò chuyện đêm Noel
function createHeartTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.translate(size / 2, size / 2 + 4);
  const grad = ctx.createRadialGradient(0, -4, 2, 0, -4, 24);
  grad.addColorStop(0, "rgba(255, 210, 225, 1)");
  grad.addColorStop(0.55, "rgba(255, 92, 128, 0.92)");
  grad.addColorStop(1, "rgba(255, 60, 100, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-22, -2, -24, -22, -10, -22);
  ctx.bezierCurveTo(-2, -22, 0, -14, 0, -11);
  ctx.bezierCurveTo(0, -14, 2, -22, 10, -22);
  ctx.bezierCurveTo(24, -22, 22, -2, 0, 14);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
const heartTex = createHeartTexture();

/* ============================================================================
   3. FESTIVE SKY DOME, FULL MOON, STARFIELD & LIGHTING
   ============================================================================ */
const skyUniforms = {
  uTime: { value: 0 },
  uColorTop: { value: new THREE.Color(LIGHT_THEMES[0].skyTop) },
  uColorHorizon: { value: new THREE.Color(LIGHT_THEMES[0].skyHorizon) },
  uAuroraA: { value: new THREE.Color(LIGHT_THEMES[0].auroraA) },
  uAuroraB: { value: new THREE.Color(LIGHT_THEMES[0].auroraB) },
};

const skyMesh = new THREE.Mesh(
  new THREE.SphereGeometry(115, 36, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorTop;
      uniform vec3 uColorHorizon;
      uniform vec3 uAuroraA;
      uniform vec3 uAuroraB;
      varying vec3 vWorldPos;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float horizonMix = pow(1.0 - clamp(dir.y, 0.0, 1.0), 2.15);
        vec3 col = mix(uColorTop, uColorHorizon, horizonMix);

        // Subtle warm Christmas aurora ribbons across upper sky
        float band = smoothstep(0.06, 0.44, dir.y) * smoothstep(0.86, 0.34, dir.y);
        float wave1 = sin(dir.x * 4.0 + uTime * 0.16 + sin(dir.z * 2.8) * 0.9);
        float wave2 = cos(dir.z * 4.5 - uTime * 0.13 + dir.x * 2.1);
        float mask = band * pow(clamp(wave1 * 0.5 + 0.5, 0.0, 1.0), 2.4);
        col += mix(uAuroraA, uAuroraB, wave2 * 0.5 + 0.5) * mask * 0.42;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
);
scene.add(skyMesh);

// Glowing Golden Full Moon behind the tree so Santa flies past it
const moonGroup = new THREE.Group();
moonGroup.position.set(17, 19.5, -44);
const moonDisc = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createMoonTexture(),
    transparent: true,
    depthWrite: false,
  })
);
moonDisc.scale.set(9.5, 9.5, 1);
const moonHalo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: softGoldGlowTex,
    color: 0xffd285,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
moonHalo.scale.set(24, 24, 1);
moonGroup.add(moonHalo, moonDisc);
scene.add(moonGroup);

// Warm Starfield
function createStarfield() {
  const count = isSmallDevice ? 480 : 720;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.1 + Math.random() * 0.9);
    const r = 68 + Math.random() * 32;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const pick = Math.random();
    if (pick < 0.45) c.setHex(0xffe5ad);
    else if (pick < 0.72) c.setHex(0xfffaf0);
    else c.setHex(0xffd0c4);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.65,
    map: whiteGlowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  return pts;
}
const starfield = createStarfield();

// Rich Festive Lighting (Optimized to 2 PointLights + Hemisphere + Directional for 60 FPS!)
const hemiLight = new THREE.HemisphereLight(0xffd2a8, 0x1a0a12, 0.56);
scene.add(hemiLight);

const moonDirLight = new THREE.DirectionalLight(0xffdfb8, 0.78);
moonDirLight.position.set(12, 20, -14);
scene.add(moonDirLight);

const warmTreeFill = new THREE.PointLight(LIGHT_THEMES[0].treeLight, 2.55, 28, 1.45);
warmTreeFill.position.set(0, 4.2, 3.0);
scene.add(warmTreeFill);

const starPointLight = new THREE.PointLight(LIGHT_THEMES[0].starGlow, 2.8, 22, 1.5);
starPointLight.position.set(0, 9.0, 0);
scene.add(starPointLight);

/* ============================================================================
   4. SNOWY PLAZA, SNOWMAN, VINTAGE LAMP POSTS & COZY CABINS
   ============================================================================ */
function createSnowGround() {
  const geo = new THREE.CircleGeometry(54, 56);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getGroundHeight(x, z));
  }
  geo.computeVertexNormals();

  const ground = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({ color: 0xd9d0ca })
  );
  scene.add(ground);

  // Warm golden reflection pool under the tree
  const poolMat = new THREE.MeshBasicMaterial({
    map: softGoldGlowTex,
    color: 0xffb85c,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.2;
  scene.add(pool);

  // Twinkling frost sparkles across the snowy plaza
  const glintCount = isSmallDevice ? 160 : 280;
  const glintPos = new Float32Array(glintCount * 3);
  for (let i = 0; i < glintCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 3.2 + Math.random() * 20;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    glintPos[i * 3] = x;
    glintPos[i * 3 + 1] = getGroundHeight(x, z) + 0.08;
    glintPos[i * 3 + 2] = z;
  }
  const glintGeo = new THREE.BufferGeometry();
  glintGeo.setAttribute("position", new THREE.BufferAttribute(glintPos, 3));
  scene.add(
    new THREE.Points(
      glintGeo,
      new THREE.PointsMaterial({
        size: 0.22,
        map: whiteGlowTex,
        color: 0xffeacc,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  // Background snow-dusted pine forest ring (batched into 3 InstancedMeshes = 3 draw calls!)
  const cabinClearancePts = [
    [-10.5, -9.5],
    [11.2, -8.2],
    [0.5, -13.2],
    [-12.2, 1.8],
    [12.6, 2.2],
    [-9.5, 10.4],
  ];
  const pineData = [];
  for (let i = 0; i < 34; i++) {
    const angle = (i / 34) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const radius = 17.5 + Math.random() * 17;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const tooClose = cabinClearancePts.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 4.8);
    if (tooClose) continue;
    pineData.push({ x, y: getGroundHeight(x, z) - 0.1, z, s: 0.75 + Math.random() * 1.15 });
  }
  const bgPineMat = new THREE.MeshLambertMaterial({ color: 0x0e2d20 });
  const bgSnowMat = new THREE.MeshLambertMaterial({ color: 0xebe5e0 });
  const instT1 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.45, 3.5, 7), bgPineMat, pineData.length);
  const instT2 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.05, 2.7, 7), bgPineMat, pineData.length);
  const instCap = new THREE.InstancedMesh(new THREE.ConeGeometry(0.56, 1.35, 7), bgSnowMat, pineData.length);
  const dummy = new THREE.Object3D();
  pineData.forEach((p, idx) => {
    dummy.scale.setScalar(p.s);
    dummy.position.set(p.x, p.y + 1.65 * p.s, p.z);
    dummy.updateMatrix();
    instT1.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(p.x, p.y + 3.4 * p.s, p.z);
    dummy.updateMatrix();
    instT2.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(p.x, p.y + 4.35 * p.s, p.z);
    dummy.updateMatrix();
    instCap.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(instT1, instT2, instCap);

  return poolMat;
}
const snowPoolMat = createSnowGround();

// Helper: Tạo cây kẹo gậy 3D (Candy Cane) chuẩn dáng chữ J
function createCandyCaneMesh(scale = 1) {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.65, 0),
    new THREE.Vector3(0.03, 0.84, 0),
    new THREE.Vector3(0.15, 0.93, 0),
    new THREE.Vector3(0.27, 0.86, 0),
    new THREE.Vector3(0.3, 0.72, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 20, 0.052, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    map: candyCaneTex,
    roughness: 0.25,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(scale);
  return mesh;
}

// Helper: Tạo nơ ruy băng đỏ 3D (Crimson Ribbon Bow)
function createRibbonBow(scale = 1, colorHex = 0xd61f33) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.15,
    emissive: colorHex,
    emissiveIntensity: 0.12,
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat);
  const loopGeo = new THREE.TorusGeometry(0.11, 0.034, 8, 16);
  const leftLoop = new THREE.Mesh(loopGeo, mat);
  leftLoop.position.set(-0.1, 0.02, 0);
  leftLoop.scale.set(1.2, 0.85, 0.65);
  leftLoop.rotation.z = 0.25;

  const rightLoop = new THREE.Mesh(loopGeo, mat);
  rightLoop.position.set(0.1, 0.02, 0);
  rightLoop.scale.set(1.2, 0.85, 0.65);
  rightLoop.rotation.z = -0.25;

  const tailGeo = new THREE.BoxGeometry(0.065, 0.22, 0.02);
  const leftTail = new THREE.Mesh(tailGeo, mat);
  leftTail.position.set(-0.06, -0.14, 0.01);
  leftTail.rotation.z = -0.24;

  const rightTail = new THREE.Mesh(tailGeo, mat);
  rightTail.position.set(0.06, -0.14, 0.01);
  rightTail.rotation.z = 0.24;

  group.add(knot, leftLoop, rightLoop, leftTail, rightTail);
  group.scale.setScalar(scale);
  return group;
}

// Helper: Tạo vòng nguyệt quế lá thông & quả tầm gửi đỏ (Holly Wreath)
function createHollyWreath(radius = 0.28) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.28, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0x165e37, roughness: 0.78 })
  );
  group.add(ring);

  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xe32437,
    emissive: 0x550810,
    roughness: 0.25,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 7, 7), berryMat);
    berry.position.set(Math.cos(a) * radius, Math.sin(a) * radius, radius * 0.22);
    group.add(berry);
  }
  const bow = createRibbonBow(radius * 2.2, 0xd92338);
  bow.position.set(0, -radius * 0.92, radius * 0.24);
  group.add(bow);
  return group;
}

// 4.1 Người Tuyết Dễ Thương (3D Snowman with Scarf, Top Hat, Carrot Nose & Candy Cane)
let snowmanScarfTail = null;
function createSnowman(x, z, rotY) {
  const group = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xfaf7f2,
    roughness: 0.72,
    metalness: 0.02,
  });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x1b191d, roughness: 0.65 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc92235, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c865, roughness: 0.4 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4e3222, roughness: 0.9 });

  // 3 stacked snowballs
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), snowMat);
  base.scale.set(1.06, 0.92, 1.06);
  base.position.y = 0.58;
  base.castShadow = true;

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), snowMat);
  torso.scale.set(1.02, 0.95, 1.02);
  torso.position.y = 1.44;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), snowMat);
  head.position.y = 2.14;
  head.castShadow = true;

  group.add(base, torso, head);

  // Coal eyes, rosy cheeks, smile & carrot nose
  const eyeGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, coalMat);
  eyeL.position.set(-0.12, 2.22, 0.31);
  const eyeR = new THREE.Mesh(eyeGeo, coalMat);
  eyeR.position.set(0.12, 2.22, 0.31);

  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf2949c, roughness: 0.7 });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cheekMat);
  cheekL.scale.set(1.2, 0.7, 0.5);
  cheekL.position.set(-0.2, 2.12, 0.28);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.2;

  const carrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0xf26d21, roughness: 0.5 })
  );
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 2.14, 0.45);
  group.add(eyeL, eyeR, cheekL, cheekR, carrot);

  // Cute coal dotted smile
  for (let i = -2; i <= 2; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), coalMat);
    dot.position.set(i * 0.058, 2.01 + Math.abs(i) * 0.015, 0.33 - Math.abs(i) * 0.018);
    group.add(dot);
  }

  // Coal buttons on belly
  [1.62, 1.44, 1.25].forEach((by, idx) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
    btn.position.set(0, by, 0.48 - idx * 0.02);
    group.add(btn);
  });

  // Cozy crimson scarf + fluttering tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.085, 10, 20), redMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.83;
  const scarfStripe = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.032, 8, 20), goldMat);
  scarfStripe.rotation.x = Math.PI / 2;
  scarfStripe.position.y = 1.83;
  group.add(scarfRing, scarfStripe);

  snowmanScarfTail = new THREE.Group();
  snowmanScarfTail.position.set(0.24, 1.8, 0.26);
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.05), redMat);
  tail1.position.set(0.04, -0.22, 0.02);
  tail1.rotation.z = 0.18;
  const tailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.06, 0.055), goldMat);
  tailStripe.position.set(0.07, -0.37, 0.02);
  tailStripe.rotation.z = 0.18;
  snowmanScarfTail.add(tail1, tailStripe);
  group.add(snowmanScarfTail);

  // Classic black top hat with crimson ribbon & tiny holly berries
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 2.44, 0);
  hatGroup.rotation.z = -0.09;
  hatGroup.rotation.x = -0.05;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 18), coalMat);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.46, 18), coalMat);
  crown.position.y = 0.25;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.288, 0.09, 18), redMat);
  band.position.y = 0.09;
  const hollyLeaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0x1a7342, roughness: 0.6 })
  );
  hollyLeaf.scale.set(1.5, 0.6, 0.4);
  hollyLeaf.position.set(0.22, 0.11, 0.21);
  const hollyBerry = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), redMat);
  hollyBerry.position.set(0.2, 0.11, 0.26);
  hatGroup.add(brim, crown, band, hollyLeaf, hollyBerry);
  group.add(hatGroup);

  // Twig arms (right arm holds a festive candy cane!)
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.78, 7), woodMat);
  armL.position.set(-0.68, 1.58, 0.06);
  armL.rotation.z = 1.05;
  const twigL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.24, 6), woodMat);
  twigL.position.set(-0.92, 1.78, 0.08);
  twigL.rotation.z = 0.35;

  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.78, 7), woodMat);
  armR.position.set(0.68, 1.56, 0.12);
  armR.rotation.z = -1.1;
  const snowmanCandy = createCandyCaneMesh(0.75);
  snowmanCandy.position.set(0.95, 1.32, 0.22);
  snowmanCandy.rotation.z = -0.18;

  group.add(armL, twigL, armR, snowmanCandy);

  group.position.set(x, getGroundHeight(x, z) - 0.04, z);
  group.rotation.y = rotY;
  scene.add(group);
}
createSnowman(-4.45, 2.55, 0.58);

// 4.2 Vintage Christmas Lamp Posts (with glowing lantern, snow cap & holly wreath)
const lampHalos = [];
function createLampPost(x, z, rotY) {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1c1c22,
    roughness: 0.42,
    metalness: 0.72,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf7f2ec, roughness: 0.8 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.45, 8), ironMat);
  plinth.position.y = 0.22;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 3.6, 10), ironMat);
  pole.position.y = 2.0;
  pole.castShadow = true;
  const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 8), ironMat);
  cross.rotation.z = Math.PI / 2;
  cross.position.y = 3.25;

  // Lantern housing
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.18, 6), ironMat);
  lanternBase.position.y = 3.85;
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.19, 0.46, 6),
    new THREE.MeshBasicMaterial({ color: 0xffe49e })
  );
  glass.position.y = 4.16;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 6), ironMat);
  roof.position.y = 4.52;
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.14, 6), snowCapMat);
  snowCap.position.y = 4.62;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), ironMat);
  finial.position.y = 4.72;

  // Decorative holly wreath & red bow right beneath the lamp
  const wreath = createHollyWreath(0.24);
  wreath.position.set(0, 3.18, 0.1);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffc66b,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 4.16;
  halo.scale.set(2.8, 2.8, 1);
  lampHalos.push(halo);

  group.add(plinth, pole, cross, lanternBase, glass, roof, snowCap, finial, wreath, halo);
  group.position.set(x, getGroundHeight(x, z) - 0.05, z);
  group.rotation.y = rotY;
  scene.add(group);
}
createLampPost(4.45, 2.25, -0.5);
createLampPost(-4.2, -3.6, 0.65);

// 4.3 Giant Candy Canes planted along the snowy plaza
[
  { x: 3.65, z: 3.05, rotY: -0.4, tilt: 0.14, s: 1.35 },
  { x: -3.25, z: 3.25, rotY: 2.6, tilt: -0.12, s: 1.25 },
  { x: 4.85, z: -2.4, rotY: 1.1, tilt: 0.1, s: 1.3 },
  { x: -4.95, z: -1.1, rotY: -1.2, tilt: -0.11, s: 1.2 },
].forEach((c) => {
  const cane = createCandyCaneMesh(c.s);
  cane.position.set(c.x, getGroundHeight(c.x, c.z) - 0.06, c.z);
  cane.rotation.y = c.rotY;
  cane.rotation.z = c.tilt;
  scene.add(cane);
});

// 4.4 Cozy Snow-Roofed Christmas Village Cottages (6 varied Alpine/Nordic/Bakery cabins!)
const chimneySmokes = [];
function createChristmasCabin(x, z, rotY, scale = 1, opts = {}) {
  const {
    wallColor = 0x5c3422,
    doorColor = 0xb82234,
    twoStory = false,
    awning = false,
    miniTree = false,
  } = opts;

  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf4eee8, roughness: 0.82 });
  const redDoorMat = new THREE.MeshStandardMaterial({ color: doorColor, roughness: 0.55 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b1e12, roughness: 0.8 });

  const wallH = twoStory ? 2.85 : 2.1;

  // Cabin walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, wallH, 2.6), wallMat);
  body.position.y = wallH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Snowy pitched roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.68, 1.8, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.07, 1.0, 0.91);
  roof.position.y = wallH + 0.82;
  roof.castShadow = true;
  group.add(roof);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 1.35, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x6b2f2a, roughness: 0.9 })
  );
  chimney.position.set(0.85, wallH + 1.15, -0.35);
  group.add(chimney);

  // Front door + holly wreath + warm porch lantern
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.28, 0.08), redDoorMat);
  door.position.set(0, 0.64, 1.32);
  const doorWreath = createHollyWreath(0.18);
  doorWreath.position.set(0, 0.86, 1.38);
  const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 7), windowMat);
  porchBulb.position.set(0, 1.44, 1.42);
  group.add(door, doorWreath, porchBulb);

  // Optional striped bakery awning over the front facade
  if (awning) {
    const awningMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.1, 0.72),
      new THREE.MeshStandardMaterial({ map: candyCaneTex, roughness: 0.55 })
    );
    awningMesh.position.set(0, 1.66, 1.56);
    awningMesh.rotation.x = 0.28;
    group.add(awningMesh);
  }

  // Optional tiny glowing Christmas tree right outside the porch!
  if (miniTree) {
    const pMat = new THREE.MeshStandardMaterial({ color: 0x155d35, roughness: 0.82 });
    const tLow = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 8), pMat);
    tLow.position.set(-1.72, 0.55, 1.38);
    const tTop = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.65, 8), pMat);
    tTop.position.set(-1.72, 1.05, 1.38);
    const tStar = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), windowMat);
    tStar.position.set(-1.72, 1.42, 1.38);
    group.add(tLow, tTop, tStar);
  }

  // Warm glowing windows on front, sides & optional 2nd floor
  const winPositions = [
    [-0.95, 1.12, 1.31, 0],
    [0.95, 1.12, 1.31, 0],
    [1.61, 1.12, 0, Math.PI / 2],
    [-1.61, 1.12, 0, Math.PI / 2],
  ];
  if (twoStory) {
    winPositions.push(
      [-0.78, 2.22, 1.31, 0],
      [0.78, 2.22, 1.31, 0],
      [1.61, 2.22, 0, Math.PI / 2],
      [-1.61, 2.22, 0, Math.PI / 2]
    );
    // Cute snowy timber balcony ledge on 2nd floor
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 0.34), roofMat);
    ledge.position.set(0, 1.82, 1.42);
    group.add(ledge);
  }

  winPositions.forEach(([wx, wy, wz, ry]) => {
    const winGroup = new THREE.Group();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), windowMat);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), frameMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), frameMat);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.14), roofMat);
    sill.position.y = -0.31;
    winGroup.add(pane, barV, barH, sill);
    winGroup.position.set(wx, wy, wz);
    winGroup.rotation.y = ry;
    group.add(winGroup);
  });

  // Soft warm glow radiating outside cabin
  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffb357,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glowSprite.position.set(0, wallH * 0.62, 1.72);
  glowSprite.scale.set(4.8, 3.6, 1);
  group.add(glowSprite);

  // Cozy chimney smoke puffs
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0xe6dcd8,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), smokeMat.clone());
    group.add(puff);
    chimneySmokes.push({
      mesh: puff,
      origin: new THREE.Vector3(0.85, wallH + 1.85, -0.35),
      phase: i / 5,
      speed: 0.15 + Math.random() * 0.04,
    });
  }

  group.scale.setScalar(scale);
  group.position.set(x, getGroundHeight(x, z) - 0.1, z);
  group.rotation.y = rotY;
  scene.add(group);
}

// 6 Ngôi nhà Giáng Sinh bao quanh quảng trường tạo nên ngôi làng tuyết hoàn chỉnh 360°
createChristmasCabin(-10.5, -9.5, 0.62, 0.95, { wallColor: 0x5c3422, miniTree: true });
createChristmasCabin(11.2, -8.2, -0.78, 0.92, { wallColor: 0x6b3b24, twoStory: true });
createChristmasCabin(0.5, -13.2, 0.04, 1.0, { wallColor: 0x8e2432, doorColor: 0x165a38, miniTree: true });
createChristmasCabin(-12.2, 1.8, 1.42, 0.94, { wallColor: 0x7a482b, awning: true, miniTree: true });
createChristmasCabin(12.6, 2.2, -1.42, 0.96, { wallColor: 0x4d2b1c, twoStory: true, miniTree: true });
createChristmasCabin(-9.5, 10.4, 2.35, 0.86, { wallColor: 0x733a28, awning: true });

// 4.4B Quầy Cacao Nóng & Bánh Quy Chợ Noel Châu Âu (Christmas Market Stall)
function createChristmasMarketStall(x, z, rotY) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x683c24, roughness: 0.85 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf6f0ea, roughness: 0.85 });
  const awningMat = new THREE.MeshStandardMaterial({ map: candyCaneTex, roughness: 0.5 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

  // Timber base counter & shelf
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 1.1), woodMat);
  counter.position.y = 0.46;
  counter.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 1.24), new THREE.MeshStandardMaterial({ color: 0x8a5436, roughness: 0.72 }));
  counterTop.position.y = 0.94;
  g.add(counter, counterTop);

  // 4 corner timber posts
  [
    [-1.08, 0.5],
    [1.08, 0.5],
    [-1.08, -0.5],
    [1.08, -0.5],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.25, 0.11), woodMat);
    post.position.set(px, 1.12, pz);
    g.add(post);
  });

  // Sloped red-white candy striped canopy + snow cushion on top
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 1.65), awningMat);
  canopy.position.set(0, 2.25, 0.05);
  canopy.rotation.x = 0.2;
  canopy.castShadow = true;
  const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 1.56), snowMat);
  canopySnow.position.set(0, 2.33, 0.03);
  canopySnow.rotation.x = 0.2;
  g.add(canopy, canopySnow);

  // Glowing golden fairy bulbs lining the front eave
  for (let i = -4; i <= 4; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), bulbMat);
    b.position.set(i * 0.28, 2.04, 0.84);
    g.add(b);
  }

  // Mini cocoa mugs & festive treats displayed on counter
  [-0.62, -0.32, 0.42].forEach((mx, idx) => {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 0.13, 8),
      new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xd92538 : 0x196b40, roughness: 0.35 })
    );
    mug.position.set(mx, 1.04, 0.28);
    g.add(mug);
  });
  const cookieBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xf0be54, roughness: 0.45 })
  );
  cookieBox.position.set(0.06, 1.06, 0.22);
  g.add(cookieBox);

  const wreath = createHollyWreath(0.2);
  wreath.position.set(0, 0.5, 0.58);
  g.add(wreath);

  // Warm inviting light inside the stall
  const stallHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffc466,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  stallHalo.position.set(0, 1.65, 0.35);
  stallHalo.scale.set(3.2, 2.5, 1);
  g.add(stallHalo);

  g.position.set(x, getGroundHeight(x, z) - 0.04, z);
  g.rotation.y = rotY;
  scene.add(g);
}
createChristmasMarketStall(-7.6, -1.7, 1.38);

/* ============================================================================
   4.5 MỌI NGƯỜI VUI ĐÙA, TRÒ CHUYỆN & ƯỚC NGUYỆN QUANH CÂY THÔNG
   ============================================================================ */
const animatedVillagers = [];
const floatingHearts = [];
const coupleWishSparks = [];

// Ghế gỗ công viên phủ tuyết đặt bên quảng trường Noel
function createSnowyBench(x, z, rotY) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x613822, roughness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e1e24, roughness: 0.5, metalness: 0.65 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4eee8, roughness: 0.85 });

  // Seat & backrest slats
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.54), woodMat);
  seat.position.set(0, 0.44, 0);
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.46, 0.07), woodMat);
  back.position.set(0, 0.78, -0.24);
  back.rotation.x = -0.14;
  back.castShadow = true;

  // Soft snow dusting along top of backrest & seat edge
  const backSnow = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 0.11), snowMat);
  backSnow.position.set(0, 1.02, -0.26);
  const seatSnow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.46), snowMat);
  seatSnow.position.set(-0.48, 0.5, -0.02);

  // Iron legs & armrests
  [-0.72, 0.72].forEach((lx) => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), ironMat);
    legF.position.set(lx, 0.22, 0.2);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), ironMat);
    legB.position.set(lx, 0.43, -0.22);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.52), ironMat);
    arm.position.set(lx, 0.66, 0.0);
    group.add(legF, legB, arm);
  });

  group.add(seat, back, backSnow, seatSnow);
  group.position.set(x, getGroundHeight(x, z) - 0.03, z);
  group.rotation.y = rotY;
  scene.add(group);
}
createSnowyBench(-2.35, -4.65, 0.42);

// Bộ hình học & vật liệu dùng chung cho tất cả 21 nhân vật (tối ưu cực mạnh bộ nhớ & tốc độ render!)
const PERSON_SHARED = {
  thighGeo: new THREE.CylinderGeometry(0.068, 0.06, 0.42, 7),
  bootGeo: new THREE.BoxGeometry(0.13, 0.14, 0.21),
  bootFurGeo: new THREE.CylinderGeometry(0.075, 0.075, 0.05, 7),
  coatNormalGeo: new THREE.CylinderGeometry(0.165, 0.23, 0.68, 10),
  coatFlaredGeo: new THREE.CylinderGeometry(0.165, 0.31, 0.68, 10),
  hemNormalGeo: new THREE.TorusGeometry(0.22, 0.042, 6, 14),
  hemFlaredGeo: new THREE.TorusGeometry(0.3, 0.042, 6, 14),
  btnGeo: new THREE.SphereGeometry(0.022, 5, 5),
  scarfRingGeo: new THREE.TorusGeometry(0.16, 0.052, 6, 12),
  scarfEndGeo: new THREE.BoxGeometry(0.09, 0.28, 0.036),
  headGeo: new THREE.SphereGeometry(0.19, 10, 8),
  eyeGeo: new THREE.SphereGeometry(0.023, 5, 5),
  cheekGeo: new THREE.SphereGeometry(0.03, 5, 5),
  hairBackGeo: new THREE.SphereGeometry(0.195, 9, 8),
  hairLockGeo: new THREE.CylinderGeometry(0.045, 0.038, 0.24, 6),
  hatCuffGeo: new THREE.TorusGeometry(0.18, 0.045, 6, 12),
  beanieDomeGeo: new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6),
  pomGeo: new THREE.SphereGeometry(0.06, 7, 6),
  santaConeGeo: new THREE.ConeGeometry(0.175, 0.38, 10),
  earBandGeo: new THREE.TorusGeometry(0.2, 0.022, 6, 12, Math.PI),
  earPadGeo: new THREE.SphereGeometry(0.068, 6, 6),
  beretGeo: new THREE.SphereGeometry(0.185, 9, 7),
  sleeveGeo: new THREE.CylinderGeometry(0.058, 0.052, 0.4, 7),
  armCuffGeo: new THREE.TorusGeometry(0.052, 0.02, 5, 10),
  mittenGeo: new THREE.SphereGeometry(0.062, 6, 6),
  mugGeo: new THREE.CylinderGeometry(0.052, 0.045, 0.11, 8),
  foamGeo: new THREE.CylinderGeometry(0.046, 0.046, 0.02, 8),
  lanGeo: new THREE.CylinderGeometry(0.075, 0.065, 0.17, 6),
  furMat: new THREE.MeshLambertMaterial({ color: 0xfbf5ec }),
  skinMat: new THREE.MeshLambertMaterial({ color: 0xffd2b8 }),
  bootMat: new THREE.MeshLambertMaterial({ color: 0x321f16 }),
  eyeMat: new THREE.MeshBasicMaterial({ color: 0x161214 }),
  cheekMat: new THREE.MeshLambertMaterial({ color: 0xf48b94 }),
  mugMat: new THREE.MeshLambertMaterial({ color: 0xd92b3f }),
  lanMat: new THREE.MeshBasicMaterial({ color: 0xffe49e }),
  lanHaloMat: new THREE.SpriteMaterial({
    map: softGoldGlowTex,
    color: 0xffc864,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
};

// Hàm tạo nhân vật 3D mặc đồ mùa đông dễ thương (tối ưu MeshLambertMaterial + Shared Geometry)
function createWinterPerson(opts) {
  const {
    coatColor = 0xb82438,
    scarfColor = 0xf5cd79,
    hatColor = 0x264653,
    hatType = "beanie",
    hairColor = 0x2b1b15,
    pantsColor = 0x242632,
    mittenColor = 0xd93848,
    flaredCoat = false,
    furTrim = false,
    scale = 1.0,
    prop = null,
  } = opts;

  const S = PERSON_SHARED;
  const root = new THREE.Group();
  const coatMat = new THREE.MeshLambertMaterial({ color: coatColor });
  const scarfMat = new THREE.MeshLambertMaterial({ color: scarfColor });
  const hatMat = new THREE.MeshLambertMaterial({ color: hatColor });
  const hairMat = new THREE.MeshLambertMaterial({ color: hairColor });
  const pantsMat = new THREE.MeshLambertMaterial({ color: pantsColor });
  const mittenMat = new THREE.MeshLambertMaterial({ color: mittenColor });

  function makeLeg(sideX) {
    const pivot = new THREE.Group();
    pivot.position.set(sideX, 0.54, 0);
    const thigh = new THREE.Mesh(S.thighGeo, pantsMat);
    thigh.position.y = -0.2;
    const boot = new THREE.Mesh(S.bootGeo, S.bootMat);
    boot.position.set(0, -0.46, 0.04);
    const bootFur = new THREE.Mesh(S.bootFurGeo, S.furMat);
    bootFur.position.y = -0.37;
    pivot.add(thigh, boot, bootFur);
    return pivot;
  }
  const legL = makeLeg(-0.1);
  const legR = makeLeg(0.1);
  root.add(legL, legR);

  const bodyGroup = new THREE.Group();
  const coat = new THREE.Mesh(flaredCoat ? S.coatFlaredGeo : S.coatNormalGeo, coatMat);
  coat.position.y = 0.78;
  bodyGroup.add(coat);

  if (furTrim) {
    const hem = new THREE.Mesh(flaredCoat ? S.hemFlaredGeo : S.hemNormalGeo, S.furMat);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.46;
    bodyGroup.add(hem);
  }

  [0.92, 0.78, 0.64].forEach((by) => {
    const btn = new THREE.Mesh(S.btnGeo, S.furMat);
    btn.position.set(0, by, 0.2 + (0.92 - by) * 0.14);
    bodyGroup.add(btn);
  });

  const scarfRing = new THREE.Mesh(S.scarfRingGeo, scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.11;
  const scarfEnd = new THREE.Mesh(S.scarfEndGeo, scarfMat);
  scarfEnd.position.set(0.09, 0.96, 0.17);
  scarfEnd.rotation.z = 0.16;
  bodyGroup.add(scarfRing, scarfEnd);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.28, 0);
  headGroup.add(new THREE.Mesh(S.headGeo, S.skinMat));

  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(S.eyeGeo, S.eyeMat);
    eye.position.set(s * 0.068, 0.02, 0.168);
    const cheek = new THREE.Mesh(S.cheekGeo, S.cheekMat);
    cheek.scale.set(1.2, 0.7, 0.5);
    cheek.position.set(s * 0.11, -0.03, 0.145);
    headGroup.add(eye, cheek);
  });

  const hairBack = new THREE.Mesh(S.hairBackGeo, hairMat);
  hairBack.position.set(0, 0.01, -0.04);
  headGroup.add(hairBack);
  if (flaredCoat) {
    [-0.14, 0.14].forEach((hx) => {
      const lock = new THREE.Mesh(S.hairLockGeo, hairMat);
      lock.position.set(hx, -0.1, -0.03);
      headGroup.add(lock);
    });
  }

  if (hatType === "beanie") {
    const cuff = new THREE.Mesh(S.hatCuffGeo, S.furMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.11;
    const dome = new THREE.Mesh(S.beanieDomeGeo, hatMat);
    dome.position.y = 0.1;
    const pom = new THREE.Mesh(S.pomGeo, S.furMat);
    pom.position.y = 0.31;
    headGroup.add(cuff, dome, pom);
  } else if (hatType === "santa") {
    const brim = new THREE.Mesh(S.hatCuffGeo, S.furMat);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.11;
    const cone = new THREE.Mesh(S.santaConeGeo, hatMat);
    cone.position.set(0, 0.27, -0.06);
    cone.rotation.x = -0.35;
    const pom = new THREE.Mesh(S.pomGeo, S.furMat);
    pom.position.set(0, 0.44, -0.14);
    headGroup.add(brim, cone, pom);
  } else if (hatType === "earmuffs") {
    const band = new THREE.Mesh(S.earBandGeo, hatMat);
    band.position.y = 0.03;
    const padL = new THREE.Mesh(S.earPadGeo, S.furMat);
    padL.position.set(-0.2, 0.01, 0);
    const padR = new THREE.Mesh(S.earPadGeo, S.furMat);
    padR.position.set(0.2, 0.01, 0);
    const beret = new THREE.Mesh(S.beretGeo, hatMat);
    beret.scale.set(1.12, 0.42, 1.12);
    beret.position.set(-0.02, 0.18, -0.02);
    beret.rotation.z = 0.18;
    headGroup.add(band, padL, padR, beret);
  } else {
    const beret = new THREE.Mesh(S.beretGeo, hatMat);
    beret.scale.set(1.15, 0.45, 1.15);
    beret.position.set(0.03, 0.18, -0.02);
    beret.rotation.z = -0.22;
    headGroup.add(beret);
  }
  bodyGroup.add(headGroup);

  function makeArm(sideX) {
    const pivot = new THREE.Group();
    pivot.position.set(sideX, 1.03, 0);
    const sleeve = new THREE.Mesh(S.sleeveGeo, coatMat);
    sleeve.position.y = -0.18;
    const cuff = new THREE.Mesh(S.armCuffGeo, S.furMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.36;
    const mitten = new THREE.Mesh(S.mittenGeo, mittenMat);
    mitten.position.y = -0.42;
    pivot.add(sleeve, cuff, mitten);
    return pivot;
  }
  const armL = makeArm(-0.23);
  const armR = makeArm(0.23);
  bodyGroup.add(armL, armR);

  if (prop === "cocoa") {
    const mug = new THREE.Mesh(S.mugGeo, S.mugMat);
    mug.position.set(0, -0.45, 0.06);
    const foam = new THREE.Mesh(S.foamGeo, S.furMat);
    foam.position.set(0, -0.39, 0.06);
    armR.add(mug, foam);
  } else if (prop === "lantern") {
    const lanFrame = new THREE.Mesh(S.lanGeo, S.lanMat);
    lanFrame.position.set(0, -0.54, 0.06);
    const lanHalo = new THREE.Sprite(S.lanHaloMat);
    lanHalo.scale.set(0.9, 0.9, 1);
    lanFrame.add(lanHalo);
    armL.add(lanFrame);
  }

  root.add(bodyGroup);
  root.scale.setScalar(scale);
  return { root, bodyGroup, headGroup, armL, armR, legL, legR };
}

// --- VIGNETTE 1: Cặp đôi đang trò chuyện ấm áp cầm cacao nóng & đèn lồng ---
const chatGuy = createWinterPerson({
  coatColor: 0x164a34,
  scarfColor: 0xf4e3c1,
  hatColor: 0x262834,
  hatType: "beanie",
  mittenColor: 0x8f2432,
  scale: 1.04,
  prop: "lantern",
});
const chatGuyY = getGroundHeight(2.25, 4.35);
const chatGirlY = getGroundHeight(2.98, 4.18);
chatGuy.root.position.set(2.25, chatGuyY, 4.35);
chatGuy.root.lookAt(2.98, chatGuyY, 4.18);
scene.add(chatGuy.root);
animatedVillagers.push({ type: "chatA", person: chatGuy, phase: 0 });

const chatGirl = createWinterPerson({
  coatColor: 0xb82034,
  scarfColor: 0xfff3dc,
  hatColor: 0xf4e4c8,
  hatType: "earmuffs",
  mittenColor: 0xfff3dc,
  flaredCoat: true,
  furTrim: true,
  scale: 0.95,
  prop: "cocoa",
});
chatGirl.root.position.set(2.98, chatGirlY, 4.18);
chatGirl.root.lookAt(2.25, chatGirlY, 4.35);
scene.add(chatGirl.root);
animatedVillagers.push({ type: "chatB", person: chatGirl, phase: 1.4 });

// Tiny glowing hearts gently drifting up between the chatting couple
for (let i = 0; i < 4; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: heartTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.scale.set(0.32, 0.32, 1);
  scene.add(sp);
  floatingHearts.push({
    sprite: sp,
    origin: new THREE.Vector3(2.62, getGroundHeight(2.62, 4.26) + 1.55, 4.26),
    phase: i / 4,
    speed: 0.22,
  });
}

// --- VIGNETTE 2: Cặp đôi đứng sát vai chắp tay ước nguyện hướng về cây thông ---
const wishPersonA = createWinterPerson({
  coatColor: 0xc28f57,
  scarfColor: 0xc92235,
  hatColor: 0xf4e8d2,
  hatType: "beanie",
  mittenColor: 0xc92235,
  scale: 1.02,
});
wishPersonA.root.position.set(-2.55, getGroundHeight(-2.55, 4.45), 4.45);
wishPersonA.root.lookAt(0, getGroundHeight(-2.55, 4.45), 0);
scene.add(wishPersonA.root);
animatedVillagers.push({ type: "wish", person: wishPersonA, phase: 0.2 });

const wishPersonB = createWinterPerson({
  coatColor: 0x1e4266,
  scarfColor: 0xf4c868,
  hatColor: 0xd41e33,
  hatType: "santa",
  mittenColor: 0xf4c868,
  flaredCoat: true,
  furTrim: true,
  scale: 0.94,
});
wishPersonB.root.position.set(-1.92, getGroundHeight(-1.92, 4.65), 4.65);
wishPersonB.root.lookAt(0, getGroundHeight(-1.92, 4.65), 0);
scene.add(wishPersonB.root);
animatedVillagers.push({ type: "wish", person: wishPersonB, phase: 1.1 });

// Gentle golden wish sparkles rising from the wishing couple toward the tree
for (let i = 0; i < 6; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffe49e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.scale.set(0.28, 0.28, 1);
  scene.add(sp);
  coupleWishSparks.push({
    sprite: sp,
    origin: new THREE.Vector3(-2.22, getGroundHeight(-2.22, 4.55) + 1.15, 4.55),
    phase: i / 6,
    speed: 0.28 + Math.random() * 0.08,
  });
}

// --- VIGNETTE 3: 3 Em nhỏ nô đùa tung tăng trên tuyết! ---
// 2 bé rượt đuổi chạy vòng tròn ở khoảng sân tuyết bên phải
const chaseCenter = { x: 6.1, z: -0.35, radius: 1.18 };
const kidRunner1 = createWinterPerson({
  coatColor: 0x2f86c9,
  scarfColor: 0xd92b3f,
  hatColor: 0xfbf5ec,
  hatType: "beanie",
  mittenColor: 0xd92b3f,
  scale: 0.67,
});
scene.add(kidRunner1.root);
animatedVillagers.push({
  type: "chaseKid",
  person: kidRunner1,
  angleOffset: 0,
  speed: 1.45,
});

const kidRunner2 = createWinterPerson({
  coatColor: 0xe3a02d,
  scarfColor: 0x18663e,
  hatColor: 0xd92235,
  hatType: "santa",
  mittenColor: 0x18663e,
  scale: 0.64,
});
scene.add(kidRunner2.root);
animatedVillagers.push({
  type: "chaseKid",
  person: kidRunner2,
  angleOffset: -1.35,
  speed: 1.45,
});

// 1 bé nhảy nhót hào hứng chơi cùng Người Tuyết
const snowmanKid = createWinterPerson({
  coatColor: 0xd62439,
  scarfColor: 0xf6d47d,
  hatColor: 0x16693f,
  hatType: "beanie",
  mittenColor: 0xf6d47d,
  scale: 0.66,
});
const smKidY = getGroundHeight(-5.65, 2.95);
snowmanKid.root.position.set(-5.65, smKidY, 2.95);
snowmanKid.root.lookAt(-4.45, smKidY, 2.55);
scene.add(snowmanKid.root);
animatedVillagers.push({ type: "jumpKid", person: snowmanKid, baseY: smKidY, phase: 0.4 });

// --- VIGNETTE 4: Nhóm gia đình / bạn bè phía sau quảng trường ngắm cây & vẫy Ông Già Noel ---
const watcherAdultA = createWinterPerson({
  coatColor: 0x5c2338,
  scarfColor: 0xf5d48a,
  hatColor: 0xf2e8d8,
  hatType: "beret",
  mittenColor: 0xf5d48a,
  flaredCoat: true,
  furTrim: true,
  scale: 0.96,
});
watcherAdultA.root.position.set(-0.28, getGroundHeight(-0.28, -5.05), -5.05);
watcherAdultA.root.lookAt(0, getGroundHeight(-0.28, -5.05), 0);
scene.add(watcherAdultA.root);
animatedVillagers.push({ type: "watchSanta", person: watcherAdultA, phase: 0.3 });

const watcherAdultB = createWinterPerson({
  coatColor: 0x1f3d33,
  scarfColor: 0xc92538,
  hatColor: 0x2c2e38,
  hatType: "beanie",
  mittenColor: 0xc92538,
  scale: 1.03,
});
watcherAdultB.root.position.set(0.45, getGroundHeight(0.45, -4.92), -4.92);
watcherAdultB.root.lookAt(0, getGroundHeight(0.45, -4.92), 0);
scene.add(watcherAdultB.root);
animatedVillagers.push({ type: "pointSanta", person: watcherAdultB, phase: 0.9 });

const watcherKid = createWinterPerson({
  coatColor: 0x2b6cb0,
  scarfColor: 0xffe082,
  hatColor: 0xd92538,
  hatType: "santa",
  mittenColor: 0xffe082,
  scale: 0.65,
});
const wkY = getGroundHeight(1.05, -4.65);
watcherKid.root.position.set(1.05, wkY, -4.65);
watcherKid.root.lookAt(0, wkY, 0);
scene.add(watcherKid.root);
animatedVillagers.push({ type: "jumpKid", person: watcherKid, baseY: wkY, phase: 1.8 });

// --- VIGNETTE 5: 2 Bé Chơi Ném Tuyết (có quả cầu tuyết bay vòng cung qua lại!) ---
const snowKidA = createWinterPerson({
  coatColor: 0x1b7a52,
  scarfColor: 0xd92538,
  hatColor: 0xf4cd74,
  hatType: "beanie",
  mittenColor: 0xd92538,
  scale: 0.65,
});
const skAY = getGroundHeight(-7.15, 4.35);
snowKidA.root.position.set(-7.15, skAY, 4.35);
snowKidA.root.lookAt(-5.85, skAY, 5.55);
scene.add(snowKidA.root);
animatedVillagers.push({ type: "snowThrowA", person: snowKidA, baseY: skAY });

const snowKidB = createWinterPerson({
  coatColor: 0xc92b49,
  scarfColor: 0xfff3dc,
  hatColor: 0x2b6cb0,
  hatType: "beanie",
  mittenColor: 0xfff3dc,
  scale: 0.63,
});
const skBY = getGroundHeight(-5.85, 5.55);
snowKidB.root.position.set(-5.85, skBY, 5.55);
snowKidB.root.lookAt(-7.15, skBY, 4.35);
scene.add(snowKidB.root);
animatedVillagers.push({ type: "snowThrowB", person: snowKidB, baseY: skBY });

const flyingSnowball = new THREE.Mesh(
  new THREE.SphereGeometry(0.105, 10, 8),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffeacc,
    emissiveIntensity: 0.25,
    roughness: 0.6,
  })
);
scene.add(flyingSnowball);
const snowballPosA = new THREE.Vector3(-7.0, skAY + 0.78, 4.5);
const snowballPosB = new THREE.Vector3(-6.0, skBY + 0.78, 5.4);

// --- VIGNETTE 6: Cặp Đôi Chụp Ảnh Kỷ Niệm Trước Cây Thông (có đèn Flash chớp nhẹ!) ---
const photoPoser = createWinterPerson({
  coatColor: 0xd4384e,
  scarfColor: 0xfff2d6,
  hatColor: 0xf7cf74,
  hatType: "beret",
  mittenColor: 0xfff2d6,
  flaredCoat: true,
  furTrim: true,
  scale: 0.95,
});
const ppY = getGroundHeight(-0.15, 6.15);
photoPoser.root.position.set(-0.15, ppY, 6.15);
photoPoser.root.lookAt(0.82, ppY, 6.65);
scene.add(photoPoser.root);
animatedVillagers.push({ type: "photoPose", person: photoPoser, phase: 0.2 });

const photographer = createWinterPerson({
  coatColor: 0x243b55,
  scarfColor: 0xd94848,
  hatColor: 0x2c2e38,
  hatType: "beanie",
  mittenColor: 0x2c2e38,
  scale: 1.02,
});
const pgY = getGroundHeight(0.95, 6.72);
photographer.root.position.set(0.95, pgY, 6.72);
photographer.root.lookAt(-0.15, pgY, 6.15);
// Tiny dark smartphone/camera held in hand + camera flash halo!
const phoneMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, 0.13, 0.02),
  new THREE.MeshBasicMaterial({ color: 0x99d6ff })
);
phoneMesh.position.set(0, -0.44, 0.05);
photographer.armR.add(phoneMesh);

const cameraFlashSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: whiteGlowTex,
    color: 0xfffbe8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
cameraFlashSprite.position.set(0, -0.42, 0.11);
cameraFlashSprite.scale.set(1.5, 1.5, 1);
photographer.armR.add(cameraFlashSprite);
scene.add(photographer.root);
animatedVillagers.push({ type: "photoShoot", person: photographer, phase: 0.5 });

// --- VIGNETTE 7: Ghế Gỗ Thứ 2 & Cặp Đôi Ngồi Sát Bên Nhau Ngắm Cây Thông ---
const bench2X = 6.45;
const bench2Z = 4.45;
const bench2Rot = Math.atan2(-bench2X, -bench2Z);
createSnowyBench(bench2X, bench2Z, bench2Rot);

function placeSeatedPerson(opts, localOffsetX) {
  const person = createWinterPerson(opts);
  const seatForward = 0.07;
  const bx =
    bench2X + Math.cos(bench2Rot) * localOffsetX + Math.sin(bench2Rot) * seatForward;
  const bz =
    bench2Z - Math.sin(bench2Rot) * localOffsetX + Math.cos(bench2Rot) * seatForward;
  const by = getGroundHeight(bx, bz);
  person.root.position.set(bx, by + 0.18, bz);
  person.root.rotation.y = bench2Rot;
  // Bend legs forward in natural seated posture
  person.legL.rotation.x = -1.32;
  person.legR.rotation.x = -1.32;
  scene.add(person.root);
  return person;
}

const benchGuy = placeSeatedPerson(
  {
    coatColor: 0x2c423f,
    scarfColor: 0xf4c868,
    hatColor: 0x262834,
    hatType: "beanie",
    mittenColor: 0xf4c868,
    scale: 1.0,
  },
  -0.34
);
animatedVillagers.push({ type: "benchCoupleA", person: benchGuy, phase: 0.2 });

const benchGirl = placeSeatedPerson(
  {
    coatColor: 0xa62639,
    scarfColor: 0xfff5e4,
    hatColor: 0xf4e4c8,
    hatType: "earmuffs",
    mittenColor: 0xfff5e4,
    flaredCoat: true,
    furTrim: true,
    scale: 0.93,
    prop: "cocoa",
  },
  0.32
);
animatedVillagers.push({ type: "benchCoupleB", person: benchGirl, phase: 1.1 });

// --- VIGNETTE 8: Chủ Quầy Cacao Noel & 2 Vị Khách Đang Mua Cacao ---
const stallVendor = createWinterPerson({
  coatColor: 0x165e3a,
  scarfColor: 0xf7cf74,
  hatColor: 0xd92235,
  hatType: "santa",
  mittenColor: 0xd92235,
  scale: 0.98,
});
const svY = getGroundHeight(-8.05, -1.78);
stallVendor.root.position.set(-8.05, svY, -1.78);
stallVendor.root.lookAt(-6.2, svY, -1.45);
scene.add(stallVendor.root);
animatedVillagers.push({ type: "vendorWave", person: stallVendor, phase: 0 });

const stallGuestA = createWinterPerson({
  coatColor: 0x8f3a52,
  scarfColor: 0xffe49e,
  hatColor: 0xf5ece0,
  hatType: "beanie",
  mittenColor: 0xffe49e,
  flaredCoat: true,
  scale: 0.94,
  prop: "cocoa",
});
const sgAY = getGroundHeight(-6.3, -2.02);
stallGuestA.root.position.set(-6.3, sgAY, -2.02);
stallGuestA.root.lookAt(-7.6, sgAY, -1.7);
scene.add(stallGuestA.root);
animatedVillagers.push({ type: "chatB", person: stallGuestA, phase: 0.6 });

const stallGuestB = createWinterPerson({
  coatColor: 0x3b4d6b,
  scarfColor: 0xd93848,
  hatColor: 0x262834,
  hatType: "beanie",
  mittenColor: 0xd93848,
  scale: 1.0,
});
const sgBY = getGroundHeight(-6.18, -1.25);
stallGuestB.root.position.set(-6.18, sgBY, -1.25);
stallGuestB.root.lookAt(-7.6, sgBY, -1.7);
scene.add(stallGuestB.root);
animatedVillagers.push({ type: "chatA", person: stallGuestB, phase: 1.5 });

// --- VIGNETTE 9: Đôi Bạn Dạo Bước Thong Thả Quanh Quảng Trường Tuyết ---
const strollerA = createWinterPerson({
  coatColor: 0xb8763e,
  scarfColor: 0xb82234,
  hatColor: 0x262834,
  hatType: "beanie",
  mittenColor: 0xb82234,
  scale: 1.01,
  prop: "lantern",
});
scene.add(strollerA.root);
animatedVillagers.push({ type: "stroll", person: strollerA, laneRadius: 8.1, phase: 0 });

const strollerB = createWinterPerson({
  coatColor: 0x215747,
  scarfColor: 0xf5d482,
  hatColor: 0xd92538,
  hatType: "beret",
  mittenColor: 0xf5d482,
  flaredCoat: true,
  furTrim: true,
  scale: 0.94,
});
scene.add(strollerB.root);
animatedVillagers.push({ type: "stroll", person: strollerB, laneRadius: 8.75, phase: 0.03 });

/* ============================================================================
   4.6 ĐOÀN TÀU HỎA GIÁNG SINH 3D, CHÚ CÚN, DÂY ĐÈN CHỢ NOEL & SAO BĂNG
   ============================================================================ */

// --- A. CHÚ CÚN NHỎ QUÀNG KHĂN ĐỎ CHẠY THEO ĐÁM TRẺ ---
let playfulPuppy = null;
function createChristmasPuppy() {
  const dog = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd49557, roughness: 0.8 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7e3c8, roughness: 0.82 });
  const earMat = new THREE.MeshStandardMaterial({ color: 0x8f5528, roughness: 0.82 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xd92235, roughness: 0.55 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x161214 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.42, 10), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.28, 0);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), creamMat);
  chest.position.set(0, 0.28, 0.2);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), furMat);
  rump.position.set(0, 0.28, -0.2);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), furMat);
  head.position.set(0, 0.44, 0.28);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), creamMat);
  snout.scale.set(0.95, 0.78, 1.15);
  snout.position.set(0, 0.41, 0.4);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat);
  nose.position.set(0, 0.43, 0.47);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), darkMat);
    eye.position.set(side * 0.06, 0.47, 0.39);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.08), earMat);
    ear.position.set(side * 0.13, 0.42, 0.24);
    ear.rotation.z = side * 0.26;
    dog.add(eye, ear);
  });

  // Cute bright red scarf around puppy's neck
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2 + 0.35;
  scarf.position.set(0, 0.36, 0.22);

  // Wagging tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.35, -0.28);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.19, 7), furMat);
  tail.position.set(0, 0.08, -0.05);
  tail.rotation.x = -0.55;
  tailPivot.add(tail);

  // 4 lively hopping legs
  const legs = [];
  [
    [-0.085, 0.2, 0.14],
    [0.085, 0.2, 0.14],
    [-0.085, 0.2, -0.14],
    [0.085, 0.2, -0.14],
  ].forEach(([lx, ly, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.2, 7), furMat);
    leg.position.y = -0.1;
    pivot.add(leg);
    dog.add(pivot);
    legs.push(pivot);
  });

  dog.add(body, chest, rump, head, snout, nose, scarf, tailPivot);
  scene.add(dog);
  return { root: dog, tailPivot, legs };
}
playfulPuppy = createChristmasPuppy();

// --- B. KHÓI ẤM NHẸ BAY LÊN TỪ CỐC CACAO NÓNG CỦA CÔ GÁI ---
const cocoaSteamPuffs = [];
for (let i = 0; i < 3; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: whiteGlowTex,
      color: 0xfff5ea,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  sp.scale.set(0.16, 0.16, 1);
  scene.add(sp);
  cocoaSteamPuffs.push({
    sprite: sp,
    origin: new THREE.Vector3(2.85, chatGirlY + 1.02, 4.22),
    phase: i / 3,
    speed: 0.42,
  });
}

// --- C. ĐOÀN TÀU HỎA GIÁNG SINH 3D CHẠY QUANH GỐC CÂY THÔNG ---
const TRAIN_RADIUS = 3.58;
const trainGroup = new THREE.Group();
scene.add(trainGroup);

// 1. Đường ray gỗ (InstancedMesh = 1 draw call!) & 2 thanh ray kim loại
function createTrainTrack() {
  const tieMat = new THREE.MeshLambertMaterial({ color: 0x4a2c1a });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xc9b48a,
    metalness: 0.72,
    roughness: 0.32,
  });

  const tieCount = 52;
  const tieInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.56, 0.036, 0.1),
    tieMat,
    tieCount
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tieCount; i++) {
    const a = (i / tieCount) * Math.PI * 2;
    const x = Math.cos(a) * TRAIN_RADIUS;
    const z = Math.sin(a) * TRAIN_RADIUS;
    dummy.position.set(x, getGroundHeight(x, z) + 0.025, z);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    tieInst.setMatrixAt(i, dummy.matrix);
  }
  trainGroup.add(tieInst);

  [TRAIN_RADIUS - 0.18, TRAIN_RADIUS + 0.18].forEach((r) => {
    const pts = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      pts.push(new THREE.Vector3(x, getGroundHeight(x, z) + 0.055, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    trainGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.02, 5, true), railMat));
  });
}
createTrainTrack();

const trainCars = [];
const trainWheels = [];
const trainSmokePuffs = [];
let trainChimneyAnchor = null;

function createTrainWheelSet(parent, zPositions, radius = 0.11) {
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd92538,
    metalness: 0.45,
    roughness: 0.35,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0xf5cd72,
    metalness: 0.85,
    roughness: 0.2,
  });
  const wheelGeo = new THREE.CylinderGeometry(radius, radius, 0.045, 12);
  wheelGeo.rotateZ(Math.PI / 2);

  zPositions.forEach((wz) => {
    const axle = new THREE.Group();
    axle.position.set(0, radius + 0.01, wz);
    [-0.19, 0.19].forEach((wx) => {
      const w = new THREE.Mesh(wheelGeo, rimMat);
      w.position.x = wx;
      const hub = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.36, 7, 7), hubMat);
      hub.position.x = wx + (wx > 0 ? 0.024 : -0.024);
      axle.add(w, hub);
    });
    parent.add(axle);
    trainWheels.push(axle);
  });
}

function buildChristmasTrain() {
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc21d30, roughness: 0.36, metalness: 0.22 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x155c39, roughness: 0.42, metalness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1a20, roughness: 0.55, metalness: 0.5 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf5cd72,
    metalness: 0.88,
    roughness: 0.2,
    emissive: 0x5c3c00,
    emissiveIntensity: 0.2,
  });
  const glowWinMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

  // --- CAR 1: STEAM LOCOMOTIVE (facing +Z) ---
  const loco = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.02), darkMat);
  base.position.set(0, 0.18, 0);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.58, 14), redMat);
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 0.38, 0.16);
  boiler.castShadow = true;

  // Brass boiler rings & dome
  [0.02, 0.22, 0.42].forEach((bz) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.174, 0.015, 7, 16), brassMat);
    band.position.set(0, 0.38, bz);
    loco.add(band);
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), brassMat);
  dome.position.set(0, 0.55, 0.1);

  // Smokestack funnel
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.05, 0.26, 10), darkMat);
  funnel.position.set(0, 0.62, 0.36);
  const funnelRim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 7, 12), brassMat);
  funnelRim.rotation.x = Math.PI / 2;
  funnelRim.position.set(0, 0.74, 0.36);

  trainChimneyAnchor = new THREE.Object3D();
  trainChimneyAnchor.position.set(0, 0.78, 0.36);
  loco.add(trainChimneyAnchor);

  // Driver cabin with warm glowing windows & snowy roof
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.38), greenMat);
  cab.position.set(0, 0.45, -0.28);
  cab.castShadow = true;
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), redMat);
  cabRoof.position.set(0, 0.69, -0.28);
  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.435, 0.16, 0.22), glowWinMat);
  cabWin.position.set(0, 0.52, -0.28);

  // Front snowplow cowcatcher + gleaming brass headlight
  const plow = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.24, 4), redMat);
  plow.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  plow.position.set(0, 0.14, 0.58);

  const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), brassMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, 0.44, 0.47);
  const lampLens = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), glowWinMat);
  lampLens.position.set(0, 0.44, 0.51);
  const headHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffd578,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  headHalo.position.set(0, 0.44, 0.58);
  headHalo.scale.set(1.25, 1.25, 1);

  loco.add(base, boiler, dome, funnel, funnelRim, cab, cabRoof, cabWin, plow, headlamp, lampLens, headHalo);
  createTrainWheelSet(loco, [-0.28, 0.06, 0.34], 0.105);
  trainGroup.add(loco);
  trainCars.push({ group: loco, angleLag: 0 });

  // --- CAR 2: GIFT & CANDY CANE WAGON ---
  const wagon1 = new THREE.Group();
  const w1Base = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.84), darkMat);
  w1Base.position.y = 0.16;
  const w1Walls = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.26, 0.78), greenMat);
  w1Walls.position.y = 0.32;
  w1Walls.castShadow = true;
  const w1Trim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.81), brassMat);
  w1Trim.position.y = 0.45;
  wagon1.add(w1Base, w1Walls, w1Trim);

  // Mini wrapped presents loaded in the wagon!
  [
    { x: -0.08, y: 0.5, z: 0.16, s: 0.2, c: 0xd92438, r: 0xf7cf74 },
    { x: 0.09, y: 0.49, z: -0.06, s: 0.18, c: 0xf5ecde, r: 0xc92235 },
    { x: -0.06, y: 0.48, z: -0.22, s: 0.17, c: 0xf0be54, r: 0x16593a },
  ].forEach((mg) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(mg.s, mg.s, mg.s),
      new THREE.MeshStandardMaterial({ color: mg.c, roughness: 0.45 })
    );
    b.position.set(mg.x, mg.y, mg.z);
    b.rotation.y = 0.35;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(mg.s + 0.015, mg.s + 0.015, 0.04),
      new THREE.MeshStandardMaterial({ color: mg.r, roughness: 0.3 })
    );
    b.add(rib);
    wagon1.add(b);
  });
  const wagonCandy = createCandyCaneMesh(0.38);
  wagonCandy.position.set(0.08, 0.38, 0.2);
  wagonCandy.rotation.z = -0.3;
  wagon1.add(wagonCandy);

  createTrainWheelSet(wagon1, [-0.24, 0.24], 0.095);
  trainGroup.add(wagon1);
  trainCars.push({ group: wagon1, angleLag: 0.31 });

  // --- CAR 3: MINI-TREE CABOOSE WAGON ---
  const wagon2 = new THREE.Group();
  const w2Base = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.8), darkMat);
  w2Base.position.y = 0.16;
  const w2Body = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.24, 0.74), redMat);
  w2Body.position.y = 0.31;
  w2Body.castShadow = true;
  const w2Trim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.77), brassMat);
  w2Trim.position.y = 0.43;

  // Tiny snow-dusted pine tree riding on the caboose!
  const miniPine1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0x155d35, roughness: 0.8 })
  );
  miniPine1.position.set(0, 0.62, 0.04);
  const miniPine2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: 0x1d7042, roughness: 0.8 })
  );
  miniPine2.position.set(0, 0.84, 0.04);
  const miniStar = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), glowWinMat);
  miniStar.position.set(0, 1.03, 0.04);

  // Rear glowing caboose tail lantern
  const tailLight = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), new THREE.MeshBasicMaterial({ color: 0xff525e }));
  tailLight.position.set(0, 0.4, -0.39);
  const tailHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: redGlowTex,
      color: 0xff4757,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  tailHalo.scale.set(0.65, 0.65, 1);
  tailLight.add(tailHalo);

  wagon2.add(w2Base, w2Body, w2Trim, miniPine1, miniPine2, miniStar, tailLight);
  createTrainWheelSet(wagon2, [-0.22, 0.22], 0.095);
  trainGroup.add(wagon2);
  trainCars.push({ group: wagon2, angleLag: 0.61 });

  // 7 Translucent Rising Steam Puffs from Locomotive Smokestack
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 7, 7),
      new THREE.MeshBasicMaterial({
        color: 0xf7f2ee,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    scene.add(puff);
    trainSmokePuffs.push({
      mesh: puff,
      age: i / 7,
      pos: new THREE.Vector3(0, -99, 0),
    });
  }
}
buildChristmasTrain();
let trainAngle = 0.8;
const tempTrainChimneyPos = new THREE.Vector3();

// --- D. DÂY ĐÈN CHỢ NOEL CHÂU ÂU (Gộp tất cả bóng đèn vào 1 Points duy nhất = 1 draw call!) ---
const festoonBulbCoords = [];
const festoonWireMat = new THREE.MeshBasicMaterial({ color: 0x1a1518 });
function createFestoonStringLight(startVec, endVec, droop = 0.72, bulbCount = 9) {
  const mid = startVec.clone().lerp(endVec, 0.5);
  mid.y -= droop;
  const curve = new THREE.CatmullRomCurve3([startVec, mid, endVec]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.015, 4, false), festoonWireMat));
  for (let i = 1; i <= bulbCount; i++) {
    const pt = curve.getPoint(i / (bulbCount + 1));
    festoonBulbCoords.push(pt.x, pt.y - 0.05, pt.z);
  }
}

// Add 1 extra wooden light post on the far right to complete the cozy overhead garland canopy
function createTimberLightPost(x, z) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.095, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x4e2e1b, roughness: 0.88 })
  );
  post.position.y = 1.8;
  const snowTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xf5efe9, roughness: 0.85 })
  );
  snowTop.scale.set(1.1, 0.55, 1.1);
  snowTop.position.y = 3.62;
  g.add(post, snowTop);
  g.position.set(x, getGroundHeight(x, z) - 0.04, z);
  scene.add(g);
  return new THREE.Vector3(x, getGroundHeight(x, z) + 3.45, z);
}
const timberPostTop = createTimberLightPost(5.6, -4.4);
const lamp1Top = new THREE.Vector3(4.45, getGroundHeight(4.45, 2.25) + 3.65, 2.25);
const lamp2Top = new THREE.Vector3(-4.2, getGroundHeight(-4.2, -3.6) + 3.65, -3.6);
const cabin1RoofPt = new THREE.Vector3(-9.3, getGroundHeight(-10.5, -9.5) + 2.6, -8.4);
const cabin2RoofPt = new THREE.Vector3(9.9, getGroundHeight(11.2, -8.2) + 2.45, -7.2);

createFestoonStringLight(lamp1Top, timberPostTop, 0.78, 8);
createFestoonStringLight(timberPostTop, cabin2RoofPt, 0.7, 7);
createFestoonStringLight(lamp2Top, cabin1RoofPt, 0.8, 8);
createFestoonStringLight(timberPostTop, lamp2Top, 1.05, 11);
// Extra village string lights linking the side chalets & Christmas cocoa stall!
const stallTopPt = new THREE.Vector3(-7.4, getGroundHeight(-7.6, -1.7) + 2.35, -1.7);
const bakeryRoofPt = new THREE.Vector3(-10.8, getGroundHeight(-12.2, 1.8) + 2.55, 1.8);
const alpineRightRoofPt = new THREE.Vector3(11.1, getGroundHeight(12.6, 2.2) + 2.95, 2.2);
createFestoonStringLight(lamp2Top, stallTopPt, 0.55, 6);
createFestoonStringLight(stallTopPt, bakeryRoofPt, 0.55, 6);
createFestoonStringLight(lamp1Top, alpineRightRoofPt, 0.85, 8);

const festoonGeo = new THREE.BufferGeometry();
festoonGeo.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(festoonBulbCoords, 3)
);
const festoonPointsMat = new THREE.PointsMaterial({
  size: 0.62,
  map: softGoldGlowTex,
  color: 0xffd578,
  transparent: true,
  opacity: 0.92,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
scene.add(new THREE.Points(festoonGeo, festoonPointsMat));

// Hàng rào gỗ thấp phủ tuyết ôm nhẹ phía sau quảng trường
function createSnowyPlazaFence() {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x593420, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4eee8, roughness: 0.85 });
  const r = 8.4;
  const posts = 11;
  const startA = -2.68;
  const endA = -0.42;
  const postPts = [];

  for (let i = 0; i < posts; i++) {
    const a = THREE.MathUtils.lerp(startA, endA, i / (posts - 1));
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const gy = getGroundHeight(x, z);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), woodMat);
    post.position.set(x, gy + 0.42, z);
    post.rotation.y = -a;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), snowMat);
    cap.scale.set(1.15, 0.55, 1.15);
    cap.position.set(x, gy + 0.88, z);
    scene.add(post, cap);
    postPts.push(new THREE.Vector3(x, gy + 0.65, z));
  }

  // Horizontal curved fence rails connecting posts
  const upperRailCurve = new THREE.CatmullRomCurve3(postPts);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(upperRailCurve, 44, 0.045, 6, false), woodMat));
  const lowerPts = postPts.map((p) => new THREE.Vector3(p.x, p.y - 0.3, p.z));
  const lowerRailCurve = new THREE.CatmullRomCurve3(lowerPts);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(lowerRailCurve, 44, 0.04, 6, false), woodMat));
}
createSnowyPlazaFence();

// --- E. SAO BĂNG VÀNG ĐÊM ĐÔNG (Shooting Star across the moonlit sky) ---
const shootingStarGroup = new THREE.Group();
const ssHead = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: softGoldGlowTex,
    color: 0xfff3c4,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
ssHead.scale.set(2.2, 2.2, 1);

const ssTailGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(-4.2, 1.8, 0),
]);
const ssTailMat = new THREE.LineBasicMaterial({
  color: 0xffe6a3,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
});
const ssTail = new THREE.Line(ssTailGeo, ssTailMat);
shootingStarGroup.add(ssHead, ssTail);
scene.add(shootingStarGroup);

const shootingStarState = {
  active: false,
  cooldown: 4.5,
  elapsed: 0,
  duration: 1.45,
  start: new THREE.Vector3(),
  end: new THREE.Vector3(),
};

function spawnShootingStar() {
  shootingStarState.active = true;
  shootingStarState.elapsed = 0;
  const side = Math.random() > 0.5 ? 1 : -1;
  shootingStarState.start.set(side * (16 + Math.random() * 14), 22 + Math.random() * 8, -36 - Math.random() * 12);
  shootingStarState.end.set(
    shootingStarState.start.x - side * (18 + Math.random() * 10),
    shootingStarState.start.y - (8 + Math.random() * 5),
    shootingStarState.start.z + 4
  );
  // Orient tail opposite to flight direction
  const dir = shootingStarState.end.clone().sub(shootingStarState.start).normalize();
  const tailArr = ssTailGeo.attributes.position.array;
  tailArr[3] = -dir.x * 5.2;
  tailArr[4] = -dir.y * 5.2;
  tailArr[5] = -dir.z * 5.2;
  ssTailGeo.attributes.position.needsUpdate = true;
}

/* ============================================================================
   5. HERO 3D CHRISTMAS TREE (Siêu Chi Tiết!)
   ============================================================================ */
const treeGroup = new THREE.Group();
scene.add(treeGroup);

// Proxy cone để click trực tiếp vào cây thông thả điều ước
const treeHitMesh = new THREE.Mesh(
  new THREE.ConeGeometry(3.25, 8.8, 12),
  new THREE.MeshBasicMaterial({ visible: false })
);
treeHitMesh.position.y = 4.65;
treeGroup.add(treeHitMesh);

// 5.1 Cozy Crimson & Gold Tree Skirt at the Base
const skirtGroup = new THREE.Group();
const skirtMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.6, 3.15, 0.24, 32),
  new THREE.MeshStandardMaterial({
    color: 0x99192a,
    roughness: 0.78,
    metalness: 0.05,
  })
);
skirtMesh.position.y = 0.24;
skirtMesh.receiveShadow = true;

const skirtTrim = new THREE.Mesh(
  new THREE.TorusGeometry(3.12, 0.095, 10, 48),
  new THREE.MeshStandardMaterial({ color: 0xfbf5ec, roughness: 0.82 })
);
skirtTrim.rotation.x = Math.PI / 2;
skirtTrim.position.y = 0.17;

const skirtGoldBand = new THREE.Mesh(
  new THREE.TorusGeometry(2.85, 0.04, 8, 48),
  new THREE.MeshStandardMaterial({
    color: 0xf2c86b,
    metalness: 0.75,
    roughness: 0.25,
  })
);
skirtGoldBand.rotation.x = Math.PI / 2;
skirtGoldBand.position.y = 0.2;
skirtGroup.add(skirtMesh, skirtTrim, skirtGoldBand);
treeGroup.add(skirtGroup);

// 5.2 Wooden Trunk
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.32, 0.48, 1.5, 14),
  new THREE.MeshStandardMaterial({ color: 0x422616, roughness: 0.92 })
);
trunk.position.y = 0.78;
trunk.castShadow = true;
treeGroup.add(trunk);

// 5.3 Sculpted Fluted Evergreen Pine Tiers with Warm Snow-Frosted Tips
function createPineTierGeometry(bottomRadius, topRadius, height, lobes) {
  const radialSegs = lobes * 6;
  const heightSegs = 6;
  const geo = new THREE.ConeGeometry(bottomRadius, height, radialSegs, heightSegs, false);

  const pos = geo.attributes.position;
  const colors = [];
  const innerGreen = new THREE.Color(0x052613);
  const outerPine = new THREE.Color(0x0f522b);
  const warmSnow = new THREE.Color(0xf4ece2);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = (y + height / 2) / height;
    const r = Math.hypot(x, z);
    const angle = Math.atan2(z, x);

    if (r > 0.001) {
      const lobeWave = Math.cos(angle * lobes);
      const flare = 1.0 + (1.0 - t) * (0.15 * lobeWave + 0.06 * Math.sin(angle * lobes * 2));
      const newR = r * flare + topRadius * t * 0.35;
      x = Math.cos(angle) * newR;
      z = Math.sin(angle) * newR;
      y -= (1.0 - t) * Math.max(0, lobeWave) * 0.17;
      pos.setXYZ(i, x, y, z);

      const tipMix = Math.max(0, lobeWave) * (1.0 - t * 0.45);
      tmp.copy(innerGreen).lerp(outerPine, 0.45 + 0.55 * (1.0 - t * 0.48));
      if (tipMix > 0.52) tmp.lerp(warmSnow, (tipMix - 0.52) * 0.82);
      if (t > 0.82) tmp.lerp(warmSnow, (t - 0.82) * 1.15);
    } else {
      tmp.copy(warmSnow);
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

const pineMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.74,
  metalness: 0.05,
  flatShading: true,
});

const tierSpecs = [
  { y: 2.02, r: 3.12, h: 2.38, lobes: 11 },
  { y: 3.22, r: 2.66, h: 2.26, lobes: 10 },
  { y: 4.38, r: 2.22, h: 2.12, lobes: 9 },
  { y: 5.46, r: 1.78, h: 1.94, lobes: 8 },
  { y: 6.44, r: 1.36, h: 1.72, lobes: 8 },
  { y: 7.32, r: 0.95, h: 1.48, lobes: 7 },
  { y: 8.08, r: 0.56, h: 1.18, lobes: 6 },
];

tierSpecs.forEach((tier, idx) => {
  const mesh = new THREE.Mesh(
    createPineTierGeometry(tier.r, 0.06, tier.h, tier.lobes),
    pineMat
  );
  mesh.position.y = tier.y;
  mesh.rotation.y = idx * 0.65;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  treeGroup.add(mesh);
});

function treeRadiusAtHeight(y) {
  const t = THREE.MathUtils.clamp((y - 1.05) / 7.5, 0, 1);
  return THREE.MathUtils.lerp(3.12, 0.14, Math.pow(t, 0.95));
}

// 5.4 Scalloped Festive Garland Swags draped around the tree tiers
const swagMat = new THREE.MeshStandardMaterial({
  color: LIGHT_THEMES[0].swagColor,
  roughness: 0.35,
  metalness: 0.45,
  emissive: LIGHT_THEMES[0].swagColor,
  emissiveIntensity: 0.22,
});
[2.1, 3.35, 4.55, 5.75, 6.9].forEach((baseY, tierIdx) => {
  const swags = 7 - Math.floor(tierIdx * 0.5);
  const pts = [];
  const steps = swags * 12;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const droop = Math.abs(Math.sin((i / steps) * Math.PI * swags));
    const y = baseY - droop * 0.34;
    const r = treeRadiusAtHeight(y) + 0.15;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const swagMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, steps, 0.036, 6, true),
    swagMat
  );
  treeGroup.add(swagMesh);
});

// 5.5 Flowing Luminous Golden Spiral Stardust Ribbon
const garlandPointsCount = isSmallDevice ? 320 : 480;
const garlandPositions = new Float32Array(garlandPointsCount * 3);
const garlandPhases = new Float32Array(garlandPointsCount);
const garlandTurns = 5.6;

for (let i = 0; i < garlandPointsCount; i++) {
  const t = i / garlandPointsCount;
  garlandPhases[i] = t;
  const y = 1.2 + t * 7.3;
  const r = treeRadiusAtHeight(y) + 0.18;
  const angle = t * Math.PI * 2 * garlandTurns;
  garlandPositions[i * 3] = Math.cos(angle) * r;
  garlandPositions[i * 3 + 1] = y;
  garlandPositions[i * 3 + 2] = Math.sin(angle) * r;
}

const garlandGeo = new THREE.BufferGeometry();
garlandGeo.setAttribute("position", new THREE.BufferAttribute(garlandPositions, 3));
const garlandMat = new THREE.PointsMaterial({
  size: 0.28,
  map: softGoldGlowTex,
  color: LIGHT_THEMES[0].garlandColor,
  transparent: true,
  opacity: 0.94,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
treeGroup.add(new THREE.Points(garlandGeo, garlandMat));

// 5.6 Rich Tree Ornaments: Instanced Baubles, Candy Canes, Bows, Bells & Batched Fairy Bulbs
const BAUBLE_COUNT = 52;
const baubleGeo = new THREE.SphereGeometry(0.15, 11, 9);
const capGeo = new THREE.CylinderGeometry(0.032, 0.04, 0.05, 6);
const goldMetalMat = new THREE.MeshStandardMaterial({
  color: 0xf4cb6c,
  metalness: 0.85,
  roughness: 0.22,
});
const baubleInstMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.18,
  metalness: 0.72,
  emissive: 0x1c0804,
  emissiveIntensity: 0.16,
});
const baubleInst = new THREE.InstancedMesh(baubleGeo, baubleInstMat, BAUBLE_COUNT);
const baubleCapInst = new THREE.InstancedMesh(capGeo, goldMetalMat, BAUBLE_COUNT);
const baubleDummy = new THREE.Object3D();
const tmpCol = new THREE.Color();

for (let i = 0; i < BAUBLE_COUNT; i++) {
  const t = (i + 0.45) / BAUBLE_COUNT;
  const y = 1.32 + t * 6.75;
  const r = treeRadiusAtHeight(y) + 0.06;
  const angle = i * 2.3999632;
  const sc = 0.82 + Math.random() * 0.4;
  const bx = Math.cos(angle) * r;
  const bz = Math.sin(angle) * r;

  baubleDummy.position.set(bx, y, bz);
  baubleDummy.scale.setScalar(sc);
  baubleDummy.updateMatrix();
  baubleInst.setMatrixAt(i, baubleDummy.matrix);

  tmpCol.setHex(LIGHT_THEMES[0].baubles[i % LIGHT_THEMES[0].baubles.length]);
  baubleInst.setColorAt(i, tmpCol);

  baubleDummy.position.set(bx, y + 0.15 * sc, bz);
  baubleDummy.scale.setScalar(sc);
  baubleDummy.updateMatrix();
  baubleCapInst.setMatrixAt(i, baubleDummy.matrix);
}
baubleInst.instanceColor.needsUpdate = true;
treeGroup.add(baubleInst, baubleCapInst);

// 16 Hanging Candy Canes on the tree branches
for (let i = 0; i < 16; i++) {
  const t = (i + 0.5) / 16;
  const y = 1.55 + t * 5.8;
  const r = treeRadiusAtHeight(y) + 0.14;
  const angle = i * 2.3999632 + 0.55;
  const cane = createCandyCaneMesh(0.46);
  cane.position.set(Math.cos(angle) * r, y - 0.25, Math.sin(angle) * r);
  cane.rotation.y = -angle + Math.PI / 2;
  cane.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.18;
  treeGroup.add(cane);
}

// 16 Crimson Velvet Ribbon Bows tucked along the tree
for (let i = 0; i < 16; i++) {
  const t = (i + 0.35) / 16;
  const y = 1.7 + t * 5.95;
  const r = treeRadiusAtHeight(y) + 0.14;
  const angle = i * 2.3999632 + 1.85;
  const bow = createRibbonBow(0.95, 0xd61e33);
  bow.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
  bow.lookAt(Math.cos(angle) * (r + 2), y, Math.sin(angle) * (r + 2));
  treeGroup.add(bow);
}

// 14 Mini Golden Jingle Bells
const bellConeGeo = new THREE.ConeGeometry(0.1, 0.18, 8, 1, true);
const clapperGeo = new THREE.SphereGeometry(0.036, 6, 6);
for (let i = 0; i < 14; i++) {
  const t = (i + 0.6) / 14;
  const y = 1.8 + t * 5.6;
  const r = treeRadiusAtHeight(y) + 0.12;
  const angle = i * 2.3999632 + 3.0;
  const bell = new THREE.Group();
  const body = new THREE.Mesh(bellConeGeo, goldMetalMat);
  const clapper = new THREE.Mesh(clapperGeo, goldMetalMat);
  clapper.position.y = -0.09;
  bell.add(body, clapper);
  bell.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
  bell.rotation.z = 0.22 * (i % 2 === 0 ? 1 : -1);
  treeGroup.add(bell);
}

// 108 Twinkling Christmas Fairy Bulbs batched into 1 SINGLE Points draw call!
const BULB_COUNT = 108;
const bulbPositions = new Float32Array(BULB_COUNT * 3);
const bulbColors = new Float32Array(BULB_COUNT * 3);
const bulbBaseColors = [];
const bulbMeta = [];

for (let i = 0; i < BULB_COUNT; i++) {
  const t = (i + 0.25) / BULB_COUNT;
  const y = 1.24 + t * 7.15;
  const r = treeRadiusAtHeight(y) + 0.15;
  const angle = i * 2.3999632 + 1.15;
  bulbPositions[i * 3] = Math.cos(angle) * r;
  bulbPositions[i * 3 + 1] = y;
  bulbPositions[i * 3 + 2] = Math.sin(angle) * r;

  const baseC = new THREE.Color(LIGHT_THEMES[0].bulbs[i % 4]);
  bulbBaseColors.push(baseC);
  bulbColors[i * 3] = baseC.r;
  bulbColors[i * 3 + 1] = baseC.g;
  bulbColors[i * 3 + 2] = baseC.b;

  bulbMeta.push({
    colorIndex: i % 4,
    phase: Math.random() * Math.PI * 2,
    speed: 2.0 + Math.random() * 2.8,
  });
}

const fairyGeo = new THREE.BufferGeometry();
fairyGeo.setAttribute("position", new THREE.BufferAttribute(bulbPositions, 3));
fairyGeo.setAttribute("color", new THREE.BufferAttribute(bulbColors, 3));
const fairyMat = new THREE.PointsMaterial({
  size: 0.62,
  map: whiteGlowTex,
  vertexColors: true,
  transparent: true,
  opacity: 0.96,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
treeGroup.add(new THREE.Points(fairyGeo, fairyMat));

// 5.7 Radiant 3D Golden Star Topper
function createStarTopper() {
  const shape = new THREE.Shape();
  const outerR = 0.6;
  const innerR = 0.26;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.045,
    bevelSegments: 3,
  });
  extrudeGeo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: LIGHT_THEMES[0].starColor,
    emissive: LIGHT_THEMES[0].starGlow,
    emissiveIntensity: 1.5,
    metalness: 0.86,
    roughness: 0.16,
  });

  const starGroup = new THREE.Group();
  starGroup.position.set(0, 8.95, 0);
  const starMesh = new THREE.Mesh(extrudeGeo, starMat);
  starGroup.add(starMesh);

  const haloInner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: LIGHT_THEMES[0].starGlow,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloInner.scale.set(3.0, 3.0, 1);

  const haloOuter = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: LIGHT_THEMES[0].starColor,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloOuter.scale.set(5.6, 5.6, 1);

  starGroup.add(haloInner, haloOuter);
  treeGroup.add(starGroup);
  return { starGroup, starMesh, starMat, haloInner, haloOuter };
}
const starTopper = createStarTopper();

// 5.8 Rich Textured Christmas Gift Boxes & Cylindrical Hat-Box Gift Under Tree
const wrapTextures = [
  createGiftWrapTexture("#b51f33", "#f4cd74", "dots"),
  createGiftWrapTexture("#16593a", "#e8c468", "stripes"),
  createGiftWrapTexture("#f5ecde", "#c92438", "plaid"),
  createGiftWrapTexture("#8f1d2e", "#f7e3b5", "stripes"),
];

function createDetailedGift(w, h, d, texOrColor, ribbonHex, isCylinder = false) {
  const group = new THREE.Group();
  const boxMat =
    typeof texOrColor === "number"
      ? new THREE.MeshStandardMaterial({ color: texOrColor, roughness: 0.5, metalness: 0.12 })
      : new THREE.MeshStandardMaterial({ map: texOrColor, roughness: 0.5, metalness: 0.1 });

  const ribMat = new THREE.MeshStandardMaterial({
    color: ribbonHex,
    roughness: 0.28,
    metalness: 0.55,
  });

  if (isCylinder) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.5, w * 0.5, h, 20), boxMat);
    body.position.y = h / 2;
    body.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.54, w * 0.54, h * 0.22, 20), ribMat);
    lid.position.y = h * 0.92;
    group.add(body, lid);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, Math.min(w, d) * 0.17), ribMat);
    r1.position.y = h / 2;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.17, h + 0.03, d + 0.03), ribMat);
    r2.position.y = h / 2;
    group.add(body, r1, r2);
  }

  // Satin ribbon bow on top
  const bow = createRibbonBow(Math.min(w, d) * 1.15, ribbonHex);
  bow.position.y = h + 0.08;
  bow.rotation.x = -0.35;
  group.add(bow);

  // Tiny ivory gift tag
  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xfff8ea, roughness: 0.7 })
  );
  tag.position.set(w * 0.22, h + 0.03, d * 0.22);
  tag.rotation.set(-Math.PI / 2, 0.3, 0.4);
  group.add(tag);

  return group;
}

const giftLayout = [
  { x: 1.65, z: 1.55, w: 0.94, h: 0.74, d: 0.94, rot: 0.32, m: wrapTextures[0], r: 0xf4cd74 },
  { x: 2.38, z: 0.65, w: 0.72, h: 0.58, d: 0.72, rot: -0.25, m: wrapTextures[1], r: 0xd92538, cyl: true },
  { x: -1.72, z: 1.48, w: 1.0, h: 0.64, d: 0.78, rot: -0.38, m: wrapTextures[2], r: 0xc92235 },
  { x: -2.36, z: 0.32, w: 0.7, h: 0.86, d: 0.7, rot: 0.52, m: 0x165338, r: 0xf5d178 },
  { x: -1.35, z: -1.72, w: 0.84, h: 0.7, d: 0.84, rot: 0.2, m: wrapTextures[3], r: 0xf8e2ae },
  { x: 0.88, z: -2.02, w: 0.8, h: 0.6, d: 0.94, rot: -0.58, m: wrapTextures[1], r: 0xd92b3f },
  { x: 0.22, z: 2.25, w: 0.68, h: 0.52, d: 0.68, rot: 0.24, m: 0xd9a243, r: 0xb51c30 },
  { x: 2.02, z: -1.18, w: 0.62, h: 0.54, d: 0.62, rot: 0.74, m: wrapTextures[2], r: 0x1a6944 },
  // Stacked mini gift perched on top of the big front-right red box!
  { x: 1.62, z: 1.52, yOff: 0.74, w: 0.48, h: 0.38, d: 0.48, rot: -0.22, m: 0xf4ead8, r: 0xc92235 },
];

const giftBoxObjects = [];
giftLayout.forEach((g) => {
  const gift = createDetailedGift(g.w, g.h, g.d, g.m, g.r, g.cyl);
  const baseY = (g.yOff || 0) + 0.18;
  gift.position.set(g.x, baseY, g.z);
  gift.rotation.y = g.rot;
  treeGroup.add(gift);
  giftBoxObjects.push({
    mesh: gift,
    baseY,
    baseRotY: g.rot,
    height: g.h,
    bounceTimer: 0,
  });
});

/* ============================================================================
   6. ÔNG GIÀ NOEL CƯỠI XE TUẦN LỘC 3D (Santa + Sleigh + 3 Reindeer & Rudolph!)
   ============================================================================ */
const santaFlightGroup = new THREE.Group();
scene.add(santaFlightGroup);

const reindeerLegSets = [];
let santaWaveArm = null;
let rudolphNoseHalo = null;
let sleighTailAnchor = null;

function createReindeer(isRudolph = false) {
  const deer = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x7d4827, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xc99c72, roughness: 0.82 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x422818, roughness: 0.85 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.6 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xd41e33, roughness: 0.45 });
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xffd76e,
    metalness: 0.88,
    roughness: 0.2,
    emissive: 0x5c3d00,
    emissiveIntensity: 0.25,
  });

  // Sculpted body & light chest
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.96, 12), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.58, 0);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10), bellyMat);
  chest.position.set(0, 0.59, 0.44);
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), furMat);
  rump.position.set(0, 0.58, -0.45);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), bellyMat);
  tail.position.set(0, 0.68, -0.68);
  tail.rotation.x = -0.8;
  deer.add(body, chest, rump, tail);

  // Graceful arched neck & head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.52, 10), furMat);
  neck.position.set(0, 0.88, 0.52);
  neck.rotation.x = 0.48;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), furMat);
  head.scale.set(0.92, 0.95, 1.25);
  head.position.set(0, 1.12, 0.68);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.24, 10), bellyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 1.07, 0.88);
  deer.add(neck, head, snout);

  // Shiny eyes & perky ears
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), eyeMat);
    eye.position.set(side * 0.11, 1.16, 0.78);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 7), furMat);
    ear.position.set(side * 0.14, 1.25, 0.6);
    ear.rotation.z = -side * 0.75;
    ear.rotation.x = -0.2;
    deer.add(eye, ear);
  });

  // Nose (Rudolph gets a radiant glowing ruby-red nose!)
  if (isRudolph) {
    const redNose = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xff2233,
        emissive: 0xff1122,
        emissiveIntensity: 2.5,
        roughness: 0.15,
      })
    );
    redNose.position.set(0, 1.09, 1.01);
    rudolphNoseHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: redGlowTex,
        color: 0xff3b47,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    rudolphNoseHalo.scale.set(0.85, 0.85, 1);
    redNose.add(rudolphNoseHalo);
    deer.add(redNose);
  } else {
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), hoofMat);
    nose.position.set(0, 1.09, 1.0);
    deer.add(nose);
  }

  // Multi-pronged branching antlers!
  [-1, 1].forEach((side) => {
    const antler = new THREE.Group();
    antler.position.set(side * 0.08, 1.26, 0.64);
    antler.rotation.z = -side * 0.35;
    antler.rotation.x = -0.22;

    const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.48, 6), antlerMat);
    mainBeam.position.y = 0.24;
    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.22, 6), antlerMat);
    tine1.position.set(side * 0.06, 0.22, 0.07);
    tine1.rotation.set(0.65, 0, -side * 0.45);
    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.2, 6), antlerMat);
    tine2.position.set(side * 0.08, 0.37, 0.03);
    tine2.rotation.set(0.35, 0, -side * 0.6);
    const tine3 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.16, 6), antlerMat);
    tine3.position.set(-side * 0.04, 0.34, -0.05);
    tine3.rotation.set(-0.4, 0, side * 0.45);

    antler.add(mainBeam, tine1, tine2, tine3);
    deer.add(antler);
  });

  // Festive red collar with golden jingle bells
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.036, 8, 16), collarMat);
  collar.position.set(0, 0.78, 0.46);
  collar.rotation.x = Math.PI / 2 + 0.48;
  deer.add(collar);
  [-0.1, 0, 0.1].forEach((bx) => {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), bellMat);
    bell.position.set(bx, 0.67, 0.59 - Math.abs(bx) * 0.4);
    deer.add(bell);
  });

  // 4 Articulated Legs for animated bounding gallop
  const legPivots = [];
  const legCoords = [
    [-0.14, 0.5, 0.34],  // Front Left
    [0.14, 0.5, 0.34],   // Front Right
    [-0.14, 0.5, -0.34], // Back Left
    [0.14, 0.5, -0.34],  // Back Right
  ];
  legCoords.forEach(([lx, ly, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.52, 8), furMat);
    upper.position.y = -0.24;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.08, 8), hoofMat);
    hoof.position.y = -0.5;
    pivot.add(upper, hoof);
    deer.add(pivot);
    legPivots.push(pivot);
  });

  reindeerLegSets.push({
    pivots: legPivots,
    phaseOffset: isRudolph ? 0 : Math.random() * 1.4 + 0.8,
  });

  return deer;
}

function buildSantaAndSleigh() {
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xc9182c,
    roughness: 0.32,
    metalness: 0.18,
    emissive: 0x3b050b,
    emissiveIntensity: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf74,
    metalness: 0.88,
    roughness: 0.18,
    emissive: 0x5c3c00,
    emissiveIntensity: 0.22,
  });
  const furWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.82 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffceb0, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1718, roughness: 0.5 });

  // --- SLEIGH ---
  const sleigh = new THREE.Group();
  sleigh.position.set(0, 0, -1.25);

  // Curved golden ski runners (left & right)
  [-0.56, 0.56].forEach((rx) => {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 0.04, -1.2),
      new THREE.Vector3(rx, 0.04, 0.65),
      new THREE.Vector3(rx, 0.16, 1.05),
      new THREE.Vector3(rx, 0.44, 1.22),
      new THREE.Vector3(rx, 0.58, 1.06),
    ]);
    sleigh.add(new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 24, 0.04, 8, false), goldMat));

    // Struts supporting sleigh cabin
    [-0.75, 0.38].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.38, 7), goldMat);
      strut.position.set(rx, 0.22, sz);
      sleigh.add(strut);
    });
  });

  // Crimson sleigh body floor, sides, tall curled backrest & front dashboard
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 1.95), crimsonMat);
  floor.position.set(0, 0.4, -0.18);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 1.95), crimsonMat);
  leftWall.position.set(-0.54, 0.68, -0.18);
  const rightWall = leftWall.clone();
  rightWall.position.x = 0.54;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.88, 0.14), crimsonMat);
  backWall.position.set(0, 0.85, -1.14);
  backWall.rotation.x = -0.2;
  const frontDash = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.66, 0.12), crimsonMat);
  frontDash.position.set(0, 0.72, 0.78);
  frontDash.rotation.x = 0.26;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 0.62), crimsonMat);
  seat.position.set(0, 0.58, -0.02);

  // Gleaming golden top rails along sleigh rim
  [-0.54, 0.54].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.02, 8), goldMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 0.96, -0.18);
    sleigh.add(rail);
  });
  const backTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.2, 8), goldMat);
  backTrim.rotation.z = Math.PI / 2;
  backTrim.position.set(0, 1.28, -1.22);
  const frontTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.18, 8), goldMat);
  frontTrim.rotation.z = Math.PI / 2;
  frontTrim.position.set(0, 1.04, 0.86);

  sleigh.add(floor, leftWall, rightWall, backWall, frontDash, seat, backTrim, frontTrim);

  // Golden sleigh lantern hanging on the front right (casts warm light!)
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe7a8 })
  );
  lanternBulb.position.set(0.62, 1.02, 0.86);
  const lanternHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softGoldGlowTex,
      color: 0xffca66,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lanternHalo.scale.set(1.6, 1.6, 1);
  lanternBulb.add(lanternHalo);
  sleigh.add(lanternBulb);

  // Overflowing Sack of Toys & Mini Gift Boxes in the back of the sleigh!
  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x8f5b34, roughness: 0.9 })
  );
  sack.scale.set(0.95, 1.1, 0.85);
  sack.position.set(0, 0.98, -0.72);
  sleigh.add(sack);

  const miniGifts = [
    { x: -0.22, y: 1.42, z: -0.68, c: 0x1b7a48, r: 0xf7cf74 },
    { x: 0.18, y: 1.46, z: -0.76, c: 0xd92538, r: 0xfff5e0 },
    { x: 0.0, y: 1.54, z: -0.58, c: 0xf0be54, r: 0xc92034 },
  ];
  miniGifts.forEach((mg) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.28, 0.32),
      new THREE.MeshStandardMaterial({ color: mg.c, roughness: 0.45 })
    );
    box.position.set(mg.x, mg.y, mg.z);
    box.rotation.set(0.2, 0.4, -0.15);
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.3, 0.06),
      new THREE.MeshStandardMaterial({ color: mg.r, roughness: 0.3 })
    );
    box.add(rib);
    sleigh.add(box);
  });

  // Tail anchor for spawning magical stardust behind the sleigh
  sleighTailAnchor = new THREE.Object3D();
  sleighTailAnchor.position.set(0, 0.32, -1.25);
  sleigh.add(sleighTailAnchor);

  // --- SANTA CLAUS (sitting inside the sleigh) ---
  const santa = new THREE.Group();
  santa.position.set(0, 0.72, 0.06);

  // Jolly red coat torso + white fur center strip + black belt + golden buckle
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), crimsonMat);
  torso.scale.set(1.05, 1.12, 0.96);
  torso.position.y = 0.34;
  const furStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.12), furWhiteMat);
  furStrip.position.set(0, 0.34, 0.33);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 8, 22), darkMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.24;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.06), goldMat);
  buckle.position.set(0, 0.24, 0.39);
  santa.add(torso, furStrip, belt, buckle);

  // Head, rosy cheeks, eyes, fluffy beard & moustache
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), skinMat);
  head.position.y = 0.88;
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf08585, roughness: 0.6 })
  );
  nose.position.set(0, 0.87, 0.24);
  const beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), furWhiteMat);
  beardMain.scale.set(1.05, 1.15, 0.85);
  beardMain.position.set(0, 0.71, 0.14);
  const mustacheL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), furWhiteMat);
  mustacheL.scale.set(1.4, 0.7, 0.7);
  mustacheL.position.set(-0.075, 0.81, 0.22);
  const mustacheR = mustacheL.clone();
  mustacheR.position.x = 0.075;
  santa.add(head, nose, beardMain, mustacheL, mustacheR);

  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 7, 7), darkMat);
    eye.position.set(ex, 0.93, 0.21);
    santa.add(eye);
  });

  // Classic Santa hat with white fur brim & pom-pom!
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 10, 20), furWhiteMat);
  hatBrim.rotation.x = Math.PI / 2 - 0.15;
  hatBrim.position.set(0, 1.04, -0.01);
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 14), crimsonMat);
  hatCone.position.set(0, 1.28, -0.09);
  hatCone.rotation.x = -0.36;
  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), furWhiteMat);
  pomPom.position.set(0, 1.52, -0.2);
  santa.add(hatBrim, hatCone, pomPom);

  // Left arm holding the golden reins
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.44, 10), crimsonMat);
  leftArm.position.set(-0.36, 0.52, 0.16);
  leftArm.rotation.set(0.95, 0, 0.25);
  const leftMitten = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), darkMat);
  leftMitten.position.set(-0.38, 0.46, 0.38);
  santa.add(leftArm, leftMitten);

  // Right arm raised & waving merrily!
  santaWaveArm = new THREE.Group();
  santaWaveArm.position.set(0.36, 0.58, 0.04);
  const rightUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.46, 10), crimsonMat);
  rightUpper.position.set(0.08, 0.2, 0.04);
  rightUpper.rotation.z = -0.35;
  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 8, 14), furWhiteMat);
  rightCuff.position.set(0.16, 0.39, 0.04);
  rightCuff.rotation.x = Math.PI / 2;
  const rightMitten = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), darkMat);
  rightMitten.position.set(0.18, 0.48, 0.04);
  santaWaveArm.add(rightUpper, rightCuff, rightMitten);
  santa.add(santaWaveArm);

  sleigh.add(santa);
  santaFlightGroup.add(sleigh);

  // --- 3 REINDEER TEAM (2 rear + Lead RUDOLPH in front!) ---
  const deerLeft = createReindeer(false);
  deerLeft.position.set(-0.62, 0.12, 1.65);
  const deerRight = createReindeer(false);
  deerRight.position.set(0.62, 0.12, 1.65);
  const rudolph = createReindeer(true);
  rudolph.position.set(0, 0.24, 3.65);
  santaFlightGroup.add(deerLeft, deerRight, rudolph);

  // --- GOLDEN REINS connecting Santa -> Rear Reindeer -> Rudolph ---
  const reinPairs = [
    [
      new THREE.Vector3(-0.38, 1.18, -0.82),
      new THREE.Vector3(-0.52, 0.95, 0.35),
      new THREE.Vector3(-0.62, 0.88, 2.08),
      new THREE.Vector3(-0.32, 0.95, 3.1),
      new THREE.Vector3(-0.1, 1.0, 4.12),
    ],
    [
      new THREE.Vector3(0.32, 1.14, -0.82),
      new THREE.Vector3(0.52, 0.95, 0.35),
      new THREE.Vector3(0.62, 0.88, 2.08),
      new THREE.Vector3(0.32, 0.95, 3.1),
      new THREE.Vector3(0.1, 1.0, 4.12),
    ],
  ];
  reinPairs.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    santaFlightGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.018, 6, false), goldMat)
    );
  });

  // Scale slightly so Santa & reindeer look balanced and readable on both mobile & laptop
  santaFlightGroup.scale.setScalar(0.84);
}
buildSantaAndSleigh();

// Magical Golden Stardust Trail left behind Santa's Sleigh!
const TRAIL_COUNT = isSmallDevice ? 110 : 170;
const trailPositions = new Float32Array(TRAIL_COUNT * 3);
const trailLife = new Float32Array(TRAIL_COUNT);
const trailVel = [];
let trailCursor = 0;

for (let i = 0; i < TRAIL_COUNT; i++) {
  trailPositions[i * 3 + 1] = -999;
  trailLife[i] = 0;
  trailVel.push(new THREE.Vector3());
}

const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
const trailMat = new THREE.PointsMaterial({
  size: 0.42,
  map: softGoldGlowTex,
  color: 0xffe08a,
  transparent: true,
  opacity: 0.88,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
scene.add(new THREE.Points(trailGeo, trailMat));

const tempTailWorld = new THREE.Vector3();
function emitSleighSpark(extraSpread = 0.25) {
  if (!sleighTailAnchor) return;
  sleighTailAnchor.getWorldPosition(tempTailWorld);
  const idx = trailCursor;
  trailCursor = (trailCursor + 1) % TRAIL_COUNT;

  trailPositions[idx * 3] = tempTailWorld.x + (Math.random() - 0.5) * extraSpread;
  trailPositions[idx * 3 + 1] = tempTailWorld.y + (Math.random() - 0.5) * extraSpread;
  trailPositions[idx * 3 + 2] = tempTailWorld.z + (Math.random() - 0.5) * extraSpread;
  trailLife[idx] = 1.0;
  trailVel[idx].set(
    (Math.random() - 0.5) * 0.4,
    -0.25 - Math.random() * 0.35,
    (Math.random() - 0.5) * 0.4
  );
}

// Santa swoop boost state (triggered by "Ông Già Noel" button!)
let santaSwoopTimer = 0;
let santaAngle = 0.6;

/* ============================================================================
   7. CRYSTAL SNOWFALL & WISH SPARKLE BURST
   ============================================================================ */
let heavySnow = false;
const SNOW_COUNT = isSmallDevice ? 760 : 1200;
const BASE_SNOW_COUNT = Math.floor(SNOW_COUNT * 0.55);
const snowPositions = new Float32Array(SNOW_COUNT * 3);
const snowMeta = [];

for (let i = 0; i < SNOW_COUNT; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 48;
  snowPositions[i * 3 + 1] = Math.random() * 28;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 48;
  snowMeta.push({
    speed: 0.65 + Math.random() * 1.15,
    swayAmp: 0.25 + Math.random() * 0.55,
    swayFreq: 0.4 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
  });
}

const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
snowGeo.setDrawRange(0, BASE_SNOW_COUNT);

const snowMat = new THREE.PointsMaterial({
  size: 0.42,
  map: snowCrystalTex,
  color: 0xfffaf6,
  transparent: true,
  opacity: 0.86,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
scene.add(new THREE.Points(snowGeo, snowMat));

// Wish Sparkle Burst spiraling up the Christmas tree
const WISH_COUNT = 150;
const wishPositions = new Float32Array(WISH_COUNT * 3);
const wishGeo = new THREE.BufferGeometry();
wishGeo.setAttribute("position", new THREE.BufferAttribute(wishPositions, 3));
const wishMat = new THREE.PointsMaterial({
  size: 0.46,
  map: softGoldGlowTex,
  color: 0xffe49e,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
scene.add(new THREE.Points(wishGeo, wishMat));

const wishBurst = {
  active: false,
  elapsed: 0,
  duration: 3.4,
  seeds: Array.from({ length: WISH_COUNT }, () => ({
    angle0: Math.random() * Math.PI * 2,
    delay: Math.random() * 0.42,
    rJitter: (Math.random() - 0.5) * 0.7,
    speed: 0.85 + Math.random() * 0.45,
  })),
};

function triggerWishBurst() {
  wishBurst.active = true;
  wishBurst.elapsed = 0;
  wishMat.color.setHex(LIGHT_THEMES[currentThemeIdx].starColor);
  cycleWishSubtitle("✦ Điều ước đêm Giáng Sinh vừa bay lên ngọn cây thông…");
}

/* ============================================================================
   7B. 3D CHRISTMAS FIREWORKS & MYSTERY GIFT SURPRISE SYSTEM
   ============================================================================ */
const activeFireworks = [];
const FIREWORK_PALETTES = [
  [0xffdf7a, 0xff5a68, 0xfff5db],
  [0xff4757, 0xffd166, 0x45e38c],
  [0xffe49e, 0x99e0ff, 0xffffff],
  [0xff7b54, 0xffd97d, 0xff4d6d],
];

let fireworkFlashPulse = 0;

function spawnFireworkBurst(originX, originY, originZ, palette, count = 88) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = [];
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    positions[i * 3] = originX;
    positions[i * 3 + 1] = originY;
    positions[i * 3 + 2] = originZ;

    // Spherical burst shell + subtle random sparkle spread
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.6 + Math.random() * 3.8;
    velocities.push(
      new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed + 0.85,
        Math.sin(phi) * Math.sin(theta) * speed
      )
    );

    tmpColor.setHex(palette[i % palette.length]);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.44,
    map: whiteGlowTex,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  fireworkFlashPulse = 2.6;

  activeFireworks.push({
    points,
    geo,
    mat,
    velocities,
    age: 0,
    maxAge: 2.35,
  });
}

function playFireworkPopSound() {
  try {
    const ctx = ensureAudioCtx();
    const now = ctx.currentTime;
    // Soft celebratory sparkle pop + shimmer
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    // High shimmering crackle notes
    [1760, 2349, 2793].forEach((f, idx) => {
      const sOsc = ctx.createOscillator();
      const sGain = ctx.createGain();
      sOsc.type = "sine";
      sOsc.frequency.setValueAtTime(f + Math.random() * 140, now + 0.05 + idx * 0.055);
      sGain.gain.setValueAtTime(0.0001, now + 0.05 + idx * 0.055);
      sGain.gain.exponentialRampToValueAtTime(0.04, now + 0.07 + idx * 0.055);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42 + idx * 0.055);
      sOsc.connect(sGain);
      sGain.connect(ctx.destination);
      sOsc.start(now + 0.05 + idx * 0.055);
      sOsc.stop(now + 0.46 + idx * 0.055);
    });
  } catch (_) {}
}

function launchFireworkShow() {
  cycleWishSubtitle("🎆 Pháo hoa rực sáng cả bầu trời đêm Giáng Sinh!");
  const shots = [
    { delay: 0, x: -4.2, y: 11.4, z: -6.5 },
    { delay: 360, x: 4.5, y: 12.2, z: -7.2 },
    { delay: 780, x: 0.4, y: 13.0, z: -8.0 },
  ];
  shots.forEach((s, idx) => {
    setTimeout(() => {
      const pal = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      spawnFireworkBurst(
        s.x + (Math.random() - 0.5) * 2.0,
        s.y + (Math.random() - 0.5) * 1.4,
        s.z,
        pal,
        isSmallDevice ? 68 : 96
      );
      if (idx < 2) playFireworkPopSound();
    }, s.delay);
  });
}

// Mystery Gift Surprise Pool & 3D Gift Fountain Burst
const MYSTERY_GIFTS = [
  {
    icon: "🧣",
    title: "Chiếc Khăn Choàng Ấm Áp",
    desc: "Chúc bạn mùa đông này luôn ấm áp, chẳng bao giờ thấy lạnh hay cô đơn nhé!",
  },
  {
    icon: "☕",
    title: "Tách Cacao Nóng Đêm Noel",
    desc: "Chậm lại một chút, nghe nhạc nhẹ và tận hưởng những khoảnh khắc dịu dàng nhất.",
  },
  {
    icon: "🌟",
    title: "Ngôi Sao May Mắn 2027",
    desc: "Mọi dự định ấp ủ sắp tới sẽ rực rỡ và hanh thông vượt mong đợi!",
  },
  {
    icon: "💌",
    title: "Lá Thư Từ Bắc Cực",
    desc: "Ông Già Noel nhắn rằng bạn đã rất cố gắng suốt năm qua — xứng đáng thật nhiều niềm vui!",
  },
  {
    icon: "🎶",
    title: "Giai Điệu Bình Yên",
    desc: "“Chờ anh chút thôi, khi mùa đông vừa sang…” — mọi muộn phiền rồi sẽ nhẹ bay.",
  },
  {
    icon: "🧸",
    title: "Cái Ôm Thật Chặt",
    desc: "Gửi tặng bạn thật nhiều năng lượng tích cực và nụ cười rạng rỡ suốt mùa lễ hội!",
  },
  {
    icon: "🍪",
    title: "Hộp Bánh Quy Gừng Ngọt Ngào",
    desc: "Chúc những ngày cuối năm luôn ngọt ngào, bình an bên gia đình và người thương.",
  },
];

let lastGiftRewardIdx = -1;
let giftToastTimeout = null;
const giftToastEl = document.getElementById("gift-toast");
const giftToastIcon = document.getElementById("gift-toast-icon");
const giftToastTitle = document.getElementById("gift-toast-title");
const giftToastDesc = document.getElementById("gift-toast-desc");

function playGiftOpenChime() {
  try {
    const ctx = ensureAudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.085, now + i * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.7);
    });
  } catch (_) {}
}

function openMysteryGift() {
  // Choose one of the visible front gift boxes under the tree to bounce & erupt!
  const frontIndices = [0, 1, 2, 6, 8].filter((i) => i < giftBoxObjects.length);
  const chosenObj =
    giftBoxObjects[frontIndices[Math.floor(Math.random() * frontIndices.length)]];
  if (chosenObj) {
    chosenObj.bounceTimer = 1.45;
    const worldPos = new THREE.Vector3();
    chosenObj.mesh.getWorldPosition(worldPos);
    spawnFireworkBurst(
      worldPos.x,
      worldPos.y + chosenObj.height + 0.35,
      worldPos.z,
      [0xffe28a, 0xff4d5e, 0xffffff, 0x4de08a],
      52
    );
  }

  playGiftOpenChime();

  let rewardIdx = Math.floor(Math.random() * MYSTERY_GIFTS.length);
  if (rewardIdx === lastGiftRewardIdx) {
    rewardIdx = (rewardIdx + 1) % MYSTERY_GIFTS.length;
  }
  lastGiftRewardIdx = rewardIdx;
  const reward = MYSTERY_GIFTS[rewardIdx];

  giftToastIcon.textContent = reward.icon;
  giftToastTitle.textContent = reward.title;
  giftToastDesc.textContent = reward.desc;
  giftToastEl.hidden = false;

  clearTimeout(giftToastTimeout);
  giftToastTimeout = setTimeout(() => {
    giftToastEl.hidden = true;
  }, 7500);
}

/* ============================================================================
   8. RESPONSIVE CAMERA ORBIT & TOUCH/PINCH CONTROLS (Mobile + Laptop)
   ============================================================================ */
function getResponsiveCameraConfig() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / Math.max(h, 1);

  if (aspect < 0.78) {
    // Portrait Mobile: góc rộng toàn cảnh rõ nét hơn (bao trọn cả quảng trường, nhà gỗ & Ông Già Noel)
    return { fov: 55, radius: 30.0, targetY: 3.7, phi: 1.36, minR: 11.0, maxR: 44 };
  }
  if (aspect < 1.15) {
    // Tablet / Square
    return { fov: 49, radius: 27.0, targetY: 4.0, phi: 1.35, minR: 10.5, maxR: 42 };
  }
  // Laptop / Desktop: toàn cảnh rộng rãi, thấy rõ cây thông, đoàn tàu, cặp đôi, trẻ em, nhà gỗ & tuần lộc
  return { fov: 47, radius: 26.5, targetY: 4.1, phi: 1.33, minR: 9.5, maxR: 42 };
}

let camCfg = getResponsiveCameraConfig();
camera.fov = camCfg.fov;
camera.updateProjectionMatrix();

const orbit = {
  target: new THREE.Vector3(0, camCfg.targetY, 0),
  radius: camCfg.radius,
  targetRadius: camCfg.radius,
  theta: 0.25,
  targetTheta: 0.25,
  phi: camCfg.phi,
  targetPhi: camCfg.phi,
  isDragging: false,
  lastX: 0,
  lastY: 0,
  dragMoved: 0,
  autoRotateSpeed: 0.13,
};

function updateCameraImmediate() {
  const sinPhi = Math.sin(orbit.phi);
  camera.position.set(
    orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
    orbit.target.y + orbit.radius * Math.cos(orbit.phi),
    orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
  );
  camera.lookAt(orbit.target);
}
updateCameraImmediate();

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const domEl = renderer.domElement;

// Track active pointers for smooth 1-finger rotate & 2-finger pinch zoom
const activePointers = new Map();
let lastPinchDist = null;

domEl.addEventListener("pointerdown", (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 1) {
    orbit.isDragging = true;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;
    orbit.dragMoved = 0;
  } else {
    orbit.isDragging = false;
  }
});

window.addEventListener("pointermove", (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (lastPinchDist !== null) {
      orbit.targetRadius = THREE.MathUtils.clamp(
        orbit.targetRadius - (dist - lastPinchDist) * 0.04,
        camCfg.minR,
        camCfg.maxR
      );
    }
    lastPinchDist = dist;
    return;
  }

  if (!orbit.isDragging) return;
  const dx = e.clientX - orbit.lastX;
  const dy = e.clientY - orbit.lastY;
  orbit.lastX = e.clientX;
  orbit.lastY = e.clientY;
  orbit.dragMoved += Math.hypot(dx, dy);

  orbit.targetTheta -= dx * 0.0068;
  orbit.targetPhi = THREE.MathUtils.clamp(
    orbit.targetPhi - dy * 0.0052,
    0.7,
    1.54
  );

  // Nếu đang ở chế độ bay theo Ông Già Noel mà người dùng chủ động xoay tay -> chuyển mượt về tự do
  if (cameraMode === 1 && orbit.dragMoved > 18) {
    setCameraMode(0, true);
  }

  const hint = document.getElementById("drag-hint");
  if (hint) hint.style.opacity = "0";
});

function handlePointerEnd(e) {
  if (activePointers.size === 1 && orbit.isDragging && orbit.dragMoved < 8) {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.intersectObject(treeHitMesh, false).length > 0) {
      triggerWishBurst();
    }
  }
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) lastPinchDist = null;
  if (activePointers.size === 0) orbit.isDragging = false;
}
window.addEventListener("pointerup", handlePointerEnd);
window.addEventListener("pointercancel", handlePointerEnd);

domEl.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    orbit.targetRadius = THREE.MathUtils.clamp(
      orbit.targetRadius + e.deltaY * 0.0085,
      camCfg.minR,
      camCfg.maxR
    );
  },
  { passive: false }
);

/* ============================================================================
   9. THEME SWITCHING, SANTA CALL & UI CONTROLS
   ============================================================================ */
let currentThemeIdx = 0;

function applyTheme(idx) {
  currentThemeIdx = idx % LIGHT_THEMES.length;
  const theme = LIGHT_THEMES[currentThemeIdx];

  starTopper.starMat.color.setHex(theme.starColor);
  starTopper.starMat.emissive.setHex(theme.starGlow);
  starTopper.haloInner.material.color.setHex(theme.starGlow);
  starTopper.haloOuter.material.color.setHex(theme.starColor);

  starPointLight.color.setHex(theme.starGlow);
  warmTreeFill.color.setHex(theme.treeLight);
  snowPoolMat.color.setHex(theme.treeLight);
  garlandMat.color.setHex(theme.garlandColor);
  swagMat.color.setHex(theme.swagColor);
  swagMat.emissive.setHex(theme.swagColor);

  skyUniforms.uColorTop.value.setHex(theme.skyTop);
  skyUniforms.uColorHorizon.value.setHex(theme.skyHorizon);
  skyUniforms.uAuroraA.value.setHex(theme.auroraA);
  skyUniforms.uAuroraB.value.setHex(theme.auroraB);
  scene.fog.color.setHex(theme.skyHorizon);

  for (let i = 0; i < BAUBLE_COUNT; i++) {
    tmpCol.setHex(theme.baubles[i % theme.baubles.length]);
    baubleInst.setColorAt(i, tmpCol);
  }
  baubleInst.instanceColor.needsUpdate = true;

  for (let i = 0; i < BULB_COUNT; i++) {
    bulbBaseColors[i].setHex(theme.bulbs[bulbMeta[i].colorIndex % theme.bulbs.length]);
  }

  document.getElementById("theme-label").textContent = theme.name;
  const dot = document.getElementById("theme-dot");
  dot.style.background = theme.dot;
  dot.style.boxShadow = `0 0 10px ${theme.dot}`;
}

const wishEl = document.getElementById("wish-line");
let wishIdx = 0;
function cycleWishSubtitle(customText) {
  if (!wishEl) return;
  wishEl.style.opacity = "0";
  setTimeout(() => {
    if (customText) {
      wishEl.textContent = customText;
    } else {
      wishIdx = (wishIdx + 1) % WISH_LINES.length;
      wishEl.textContent = WISH_LINES[wishIdx];
    }
    wishEl.style.opacity = "1";
  }, 340);
}
setInterval(() => cycleWishSubtitle(), 9200);

// Web Audio cheerful sleigh-bell chime when calling Santa!
function playSleighBellChime() {
  try {
    const ctx = ensureAudioCtx();
    const now = ctx.currentTime;
    [1318.5, 1567.98, 2093.0, 2637.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.0001, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.6);
    });
  } catch (_) {}
}

document.getElementById("theme-btn").addEventListener("click", () => {
  applyTheme(currentThemeIdx + 1);
});

document.getElementById("santa-btn").addEventListener("click", () => {
  santaSwoopTimer = 7.5;
  playSleighBellChime();
  cycleWishSubtitle("🎅 Ho Ho Ho! Ông Già Noel & Rudolph đang bay xuống gần bạn!");
  for (let i = 0; i < 16; i++) emitSleighSpark(0.65);
});

document.getElementById("snow-btn").addEventListener("click", () => {
  heavySnow = !heavySnow;
  snowGeo.setDrawRange(0, heavySnow ? SNOW_COUNT : BASE_SNOW_COUNT);
  snowMat.size = heavySnow ? 0.52 : 0.42;
  document.getElementById("snow-label").textContent = heavySnow
    ? "Tuyết dày"
    : "Tuyết nhẹ";
});

document.getElementById("sparkle-btn").addEventListener("click", triggerWishBurst);
document.getElementById("firework-btn").addEventListener("click", launchFireworkShow);
document.getElementById("gift-btn").addEventListener("click", openMysteryGift);
document.getElementById("gift-toast-close").addEventListener("click", () => {
  giftToastEl.hidden = true;
});

/* ============================================================================
   9B. CHẾ ĐỘ ĐỔI GÓC QUAY ĐIỆN ẢNH (Toàn cảnh / Theo tuần lộc / Cận cảnh)
   ============================================================================ */
let cameraMode = 0; // 0: Toàn cảnh | 1: Bay cùng Ông Già Noel | 2: Cận cảnh
const CAMERA_MODES = [
  { label: "Toàn cảnh", subtitle: "🎥 Góc toàn cảnh quảng trường Giáng Sinh" },
  { label: "Theo tuần lộc", subtitle: "🦌 Đang bay lướt cùng Ông Già Noel & Rudolph!" },
  { label: "Cận cảnh", subtitle: "✨ Cận cảnh đoàn tàu, cặp đôi & Người Tuyết" },
];
const cameraLabelEl = document.getElementById("camera-label");
const cameraBtnEl = document.getElementById("camera-btn");
const camSmoothLookAt = new THREE.Vector3(0, camCfg.targetY, 0);
const camDesiredPos = new THREE.Vector3();
const camDesiredLook = new THREE.Vector3();
const santaBackOffset = new THREE.Vector3();
const santaForwardDir = new THREE.Vector3();

function setCameraMode(modeIdx, silent = false) {
  cameraMode = modeIdx % CAMERA_MODES.length;
  const m = CAMERA_MODES[cameraMode];
  if (cameraLabelEl) cameraLabelEl.textContent = m.label;
  if (cameraBtnEl) cameraBtnEl.classList.toggle("active", cameraMode !== 0);

  if (cameraMode === 0) {
    orbit.target.set(0, camCfg.targetY, 0);
    orbit.targetRadius = camCfg.radius;
    orbit.targetPhi = camCfg.phi;
  } else if (cameraMode === 2) {
    orbit.target.set(0, 2.25, 0.8);
    orbit.targetRadius = isSmallDevice ? 12.2 : 10.6;
    orbit.targetPhi = 1.42;
  }

  if (!silent) {
    cycleWishSubtitle(m.subtitle);
    if (cameraMode === 1) playSleighBellChime();
  }
}

cameraBtnEl.addEventListener("click", () => {
  setCameraMode(cameraMode + 1);
});

/* ============================================================================
   9C. HỘP THOẠI LỜI CHÚC GIÁNG SINH
   ============================================================================ */
const CARD_WISHES = [
  {
    title: "Chúc Bạn Một Đêm Giáng Sinh Thật Ấm Áp",
    body: "Giữa ánh đèn lung linh của đêm Noel, chúc bạn luôn ngập tràn niềm vui, bình an và những cái ôm thật ấm áp bên người thương. Mong ông già Noel ghé thăm và mang đến thật nhiều điều kỳ diệu cho mùa đông năm nay!",
  },
  {
    title: "Mùa Đông Này Thật Bình Yên Nhé",
    body: "Chúc mọi muộn phiền của năm cũ đều nhẹ nhàng tan đi như bông tuyết đầu mùa, nhường chỗ cho thật nhiều nụ cười, sức khỏe và những ngày tháng rực rỡ phía trước.",
  },
  {
    title: "Gửi Ngàn Điều Ước Dưới Cây Thông",
    body: "Mong rằng mọi điều nhỏ bé bạn thầm ước dưới ánh sao Giáng Sinh đêm nay đều sớm thành hiện thực. Dù ở gần hay xa, vẫn luôn có những yêu thương dịu dàng ở cạnh bạn!",
  },
  {
    title: "Giáng Sinh An Lành & Hạnh Phúc",
    body: "Chúc bạn một mùa lễ hội ngọt ngào như tách cacao nóng, ấm áp như ánh đèn cây thông và luôn giữ được trái tim rạng rỡ trong suốt năm mới sắp tới!",
  },
];

let cardWishIdx = 0;
const cardModal = document.getElementById("card-modal");
const cardHeadingEl = document.getElementById("card-heading");
const cardBodyEl = document.getElementById("card-body");

document.getElementById("card-btn").addEventListener("click", () => {
  cardModal.hidden = false;
});
document.getElementById("close-card-btn").addEventListener("click", () => {
  cardModal.hidden = true;
});
cardModal.addEventListener("click", (e) => {
  if (e.target === cardModal) cardModal.hidden = true;
});
document.getElementById("send-wish-btn").addEventListener("click", () => {
  cardModal.hidden = true;
  triggerWishBurst();
  launchFireworkShow();
});
document.getElementById("next-card-wish-btn").addEventListener("click", () => {
  cardWishIdx = (cardWishIdx + 1) % CARD_WISHES.length;
  cardHeadingEl.textContent = CARD_WISHES[cardWishIdx].title;
  cardBodyEl.textContent = CARD_WISHES[cardWishIdx].body;
});

/* ============================================================================
   10. HYBRID MUSIC PLAYER (Tự nhận ./music.mp3 trên Vercel + YouTube + Hòa âm Noel)
   ============================================================================ */
const playBtn = document.getElementById("play-btn");
const iconPlay = document.getElementById("icon-play");
const iconPause = document.getElementById("icon-pause");
const eqBars = document.getElementById("eq-bars");
const trackTitleEl = document.getElementById("track-title");
const trackArtistEl = document.getElementById("track-artist");
const statusEl = document.getElementById("player-status");
const volumeSlider = document.getElementById("volume-slider");
const ytDrawer = document.getElementById("yt-drawer");
const ytToggleBtn = document.getElementById("yt-toggle-btn");
const ytExternalLink = document.getElementById("yt-external-link");
const localAudioEl = document.getElementById("local-audio");
const localAudioInput = document.getElementById("local-audio-input");

let currentTrackIdx = 0;
let mode = "youtube"; // 'repo-mp3' | 'youtube' | 'local' | 'musicbox'
let isPlaying = false;
let userChoseSilent = false;
let ytPlayer = null;
let ytReady = false;
let pendingYTPlay = false;
let ytWatchdogTimer = null;

let audioCtx = null;

function ensureAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Nếu bạn đặt sẵn file cho-chut.mp3 vào repo & push lên Vercel -> tự động ưu tiên phát trực tiếp!
(async function detectChoChutMP3() {
  if (window.location.protocol === "file:") return;
  const candidates = ["./cho-chut.mp3", "./music/cho-chut.mp3"];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      const ctype = res.headers.get("content-type") || "";
      if (res.ok && !ctype.includes("text/html")) {
        PLAYLIST.unshift({
          type: "repo-mp3",
          url,
          title: "chờ chút...",
          artist: "CONGB · Phát trực tiếp từ Server",
        });
        currentTrackIdx = 0;
        mode = "repo-mp3";
        localAudioEl.src = url;
        updateTrackHeader(PLAYLIST[0].title, PLAYLIST[0].artist);
        statusEl.textContent = "Sẵn sàng phát chờ chút... (MP3)";
        return;
      }
    } catch (_) {}
  }
})();

// Hòa âm Giáng Sinh tích hợp sẵn (Jingle Bells + We Wish You a Merry Christmas)
// Format: [melodyMIDI, beats, optionalBassMIDI]
const MUSIC_BOX_NOTES = [
  // Jingle Bells Chorus (C Major)
  [64, 1, 48], [64, 1, 0], [64, 2, 55],
  [64, 1, 48], [64, 1, 0], [64, 2, 55],
  [64, 1, 48], [67, 1, 0], [60, 1.5, 52], [62, 0.5, 0], [64, 3, 48], [0, 1, 0],
  [65, 1, 53], [65, 1, 0], [65, 1.5, 57], [65, 0.5, 0],
  [65, 1, 53], [64, 1, 48], [64, 1, 0], [64, 0.5, 52], [64, 0.5, 0],
  [64, 1, 50], [62, 1, 0], [62, 1, 55], [64, 1, 0], [62, 2, 50], [67, 2, 55],
  [64, 1, 48], [64, 1, 0], [64, 2, 55],
  [64, 1, 48], [64, 1, 0], [64, 2, 55],
  [64, 1, 48], [67, 1, 0], [60, 1.5, 52], [62, 0.5, 0], [64, 3, 48], [0, 1, 0],
  [65, 1, 53], [65, 1, 0], [65, 1.5, 57], [65, 0.5, 0],
  [65, 1, 53], [64, 1, 48], [64, 1, 0], [64, 0.5, 52], [64, 0.5, 0],
  [67, 1, 55], [67, 1, 0], [65, 1, 53], [62, 1, 50], [60, 3.5, 48], [0, 0.5, 0],
  // We Wish You a Merry Christmas (G Major)
  [62, 1, 0], [67, 1, 55], [67, 0.5, 0], [69, 0.5, 0], [67, 0.5, 0], [66, 0.5, 0],
  [64, 1, 48], [64, 1, 0], [64, 1, 52], [69, 1, 57], [69, 0.5, 0], [71, 0.5, 0], [69, 0.5, 0], [67, 0.5, 0],
  [66, 1, 50], [62, 1, 0], [62, 1, 54], [71, 1, 59], [71, 0.5, 0], [72, 0.5, 0], [71, 0.5, 0], [69, 0.5, 0],
  [67, 1, 52], [64, 1, 0], [62, 0.5, 48], [62, 0.5, 0], [64, 1, 48], [69, 1, 50], [66, 1, 54], [67, 3, 55],
];

let musicBoxTimer = null;
let musicBoxStep = 0;

function playWarmBellTone(freq, durationSec, volumeScale = 1.0, wave = "sine") {
  const ctx = ensureAudioCtx();
  const now = ctx.currentTime;
  const vol = (Number(volumeSlider.value) / 100) * 0.36 * volumeScale;
  if (vol <= 0.0005) return;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();
  overtoneGain.gain.value = 0.16;

  osc1.type = wave;
  osc2.type = "triangle";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.001), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.72);

  osc1.connect(gain);
  osc2.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.76);
  osc2.stop(now + durationSec + 0.76);
}

function startMusicBox() {
  stopMusicBox();
  ensureAudioCtx();
  const beatMs = 370;
  function tick() {
    if (mode !== "musicbox" || !isPlaying) return;
    const [midi, beats, bassMidi] = MUSIC_BOX_NOTES[musicBoxStep];
    const durSec = (beats * beatMs) / 1000;
    if (midi > 0) {
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      playWarmBellTone(freq, durSec, 1.0, "sine");
    }
    if (bassMidi > 0) {
      const bassFreq = 440 * Math.pow(2, (bassMidi - 69) / 12);
      playWarmBellTone(bassFreq, durSec * 1.4, 0.55, "triangle");
      // Soft fifth harmony note for cozy Christmas music-box richness
      playWarmBellTone(bassFreq * 1.498, durSec * 1.2, 0.32, "sine");
    }
    musicBoxStep = (musicBoxStep + 1) % MUSIC_BOX_NOTES.length;
    musicBoxTimer = setTimeout(tick, beats * beatMs);
  }
  tick();
}

function stopMusicBox() {
  if (musicBoxTimer) {
    clearTimeout(musicBoxTimer);
    musicBoxTimer = null;
  }
}

function clearYTWatchdog() {
  if (ytWatchdogTimer) {
    clearTimeout(ytWatchdogTimer);
    ytWatchdogTimer = null;
  }
}

function setPlayingUI(playing, statusText) {
  isPlaying = playing;
  iconPlay.hidden = playing;
  iconPause.hidden = !playing;
  playBtn.classList.toggle("playing", playing);
  eqBars.classList.toggle("active", playing);
  if (statusText) statusEl.textContent = statusText;
}

function updateTrackHeader(title, artist, ytId) {
  trackTitleEl.textContent = title;
  trackArtistEl.textContent = artist;
  if (ytId) {
    ytExternalLink.href = `https://www.youtube.com/watch?v=${ytId}`;
  }
}

function stopAllSources() {
  clearYTWatchdog();
  stopMusicBox();
  if (!localAudioEl.paused) localAudioEl.pause();
  if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === "function") {
    try {
      ytPlayer.pauseVideo();
    } catch (_) {}
  }
}

function playAudioElement(statusLabel) {
  // Phát trực tiếp qua thẻ <audio> gốc (không qua MediaElementSource để tránh lỗi mất tiếng trên iPhone Safari!)
  localAudioEl.volume = Number(volumeSlider.value) / 100;
  localAudioEl
    .play()
    .then(() => setPlayingUI(true, statusLabel))
    .catch(() => {
      // Nếu file MP3 lỗi hoặc trình duyệt chưa mở khóa -> dự phòng hòa âm Giáng Sinh khi người dùng chạm
      setPlayingUI(false, "Chạm màn hình hoặc nút Play để nghe nhạc");
    });
}

// Nếu file music.mp3 bị thiếu hoặc lỗi tải -> tự động chuyển mượt sang hòa âm Giáng Sinh tích hợp sẵn
localAudioEl.addEventListener("error", () => {
  if (mode === "repo-mp3") {
    const boxIdx = PLAYLIST.findIndex((t) => t.type === "musicbox");
    if (boxIdx >= 0) selectPlaylistTrack(boxIdx, isPlaying);
  }
});

function setYTDrawerOpen(open, highlightTap = false) {
  ytDrawer.classList.toggle("open", open);
  ytDrawer.classList.toggle("needs-tap", open && highlightTap);
  ytToggleBtn.classList.toggle("active", open);
  ytToggleBtn.setAttribute("aria-expanded", String(open));
  ytToggleBtn.textContent = open ? "Ẩn" : "Video";
}

function startYTWatchdog() {
  clearYTWatchdog();
  // Trên iPhone Safari / Zalo / Messenger, nếu sau 1.8s YouTube chưa tự phát được do chính sách di động
  // -> tự mở khung YouTube mini gọn gàng ngay trong thanh nhạc để người dùng chạm thẳng nút ▶ là nghe ngay!
  ytWatchdogTimer = setTimeout(() => {
    if (mode === "youtube" && !isPlaying) {
      setYTDrawerOpen(true, true);
      statusEl.textContent = "Chạm nút ▶ trên khung video để nghe 'chờ chút...'";
    }
  }, 1800);
}

function playCurrentTrack() {
  ensureAudioCtx(); // Unlock Web Audio immediately inside user click gesture!

  if (mode === "local") {
    playAudioElement("Đang phát file nhạc của bạn");
    return;
  }

  const track = PLAYLIST[currentTrackIdx];
  if (track.type === "repo-mp3") {
    mode = "repo-mp3";
    if (!localAudioEl.src || !localAudioEl.src.endsWith(track.url.replace("./", ""))) {
      localAudioEl.src = track.url;
    }
    playAudioElement("Đang phát nhạc trên server");
    return;
  }

  if (track.type === "musicbox") {
    mode = "musicbox";
    setPlayingUI(true, "Đang phát hòa âm Giáng Sinh");
    startMusicBox();
    return;
  }

  mode = "youtube";
  statusEl.textContent = "Đang bật 'chờ chút...'…";
  startYTWatchdog();

  // Trên thiết bị di động cảm ứng, mở sẵn khung YouTube mini nếu chưa sẵn sàng để có thể bấm ▶ ngay 1 chạm
  if (ytPlayer && ytReady) {
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(Number(volumeSlider.value));
      ytPlayer.playVideo();
    } catch (_) {
      setYTDrawerOpen(true, true);
    }
  } else {
    pendingYTPlay = true;
    if (isSmallDevice) {
      setYTDrawerOpen(true, true);
    }
  }
}

function pauseCurrentTrack() {
  stopAllSources();
  setPlayingUI(false, "Đã tạm dừng");
}

function selectPlaylistTrack(index, autoPlay = true) {
  stopAllSources();
  currentTrackIdx = index % PLAYLIST.length;
  const track = PLAYLIST[currentTrackIdx];
  updateTrackHeader(track.title, track.artist, track.youtubeId);

  if (track.type === "repo-mp3") {
    mode = "repo-mp3";
    localAudioEl.src = track.url;
    if (autoPlay) playCurrentTrack();
    else setPlayingUI(false, "Sẵn sàng phát nhạc MP3");
    return;
  }

  if (track.type === "musicbox") {
    mode = "musicbox";
    if (autoPlay) playCurrentTrack();
    else setPlayingUI(false, "Sẵn sàng phát hòa âm Noel");
    return;
  }

  mode = "youtube";
  if (ytPlayer && ytReady) {
    ytPlayer.loadVideoById(track.youtubeId);
    ytPlayer.setVolume(Number(volumeSlider.value));
    if (!autoPlay) {
      ytPlayer.pauseVideo();
      setPlayingUI(false, "Sẵn sàng phát nhạc");
    } else {
      statusEl.textContent = "Đang tải YouTube…";
      startYTWatchdog();
    }
  } else {
    pendingYTPlay = autoPlay;
    if (autoPlay) startYTWatchdog();
  }
}

function initYouTubePlayer() {
  if (ytPlayer || !window.YT || !window.YT.Player) return;
  const ytTrack = PLAYLIST.find((t) => t.type === "youtube") || PLAYLIST[0];
  const playerVars = {
    autoplay: 0,
    controls: 1,
    rel: 0,
    modestbranding: 1,
    playsinline: 1,
    loop: 1,
    playlist: ytTrack.youtubeId,
  };
  if (window.location.protocol.startsWith("http")) {
    playerVars.origin = window.location.origin;
  }
  ytPlayer = new YT.Player("yt-player", {
    videoId: ytTrack.youtubeId,
    playerVars,
    events: {
      onReady: (event) => {
        ytReady = true;
        event.target.setVolume(Number(volumeSlider.value));
        if (pendingYTPlay && mode === "youtube") {
          pendingYTPlay = false;
          event.target.unMute();
          event.target.playVideo();
        }
      },
      onStateChange: (event) => {
        if (mode !== "youtube") return;
        if (event.data === YT.PlayerState.PLAYING) {
          clearYTWatchdog();
          const wasAutoOpened = ytDrawer.classList.contains("needs-tap");
          ytDrawer.classList.remove("needs-tap");
          setPlayingUI(true, "Đang phát · chờ chút...");
          // Trên máy tính nếu khung tự mở chỉ để kích phát -> thu gọn lại; trên điện thoại giữ nguyên để iOS không dừng nhạc
          if (!isSmallDevice && wasAutoOpened) {
            setYTDrawerOpen(false, false);
          }
        } else if (event.data === YT.PlayerState.PAUSED) {
          setPlayingUI(false, "Đã tạm dừng");
        } else if (event.data === YT.PlayerState.BUFFERING) {
          statusEl.textContent = "Đang tải nhạc…";
        } else if (event.data === YT.PlayerState.ENDED) {
          ytPlayer.playVideo();
        }
      },
      onError: () => {
        clearYTWatchdog();
        statusEl.textContent = "YouTube không phát được — phát nhạc Noel dự phòng";
        const mp3Idx = PLAYLIST.findIndex((t) => t.type === "repo-mp3");
        if (mp3Idx >= 0) selectPlaylistTrack(mp3Idx, true);
        else {
          const boxIdx = PLAYLIST.findIndex((t) => t.type === "musicbox");
          if (boxIdx >= 0) selectPlaylistTrack(boxIdx, true);
        }
      },
    },
  });
}

window.onYouTubeIframeAPIReady = initYouTubePlayer;
if (window.YT && window.YT.Player) {
  initYouTubePlayer();
}

playBtn.addEventListener("click", () => {
  if (isPlaying) pauseCurrentTrack();
  else playCurrentTrack();
});

document.getElementById("switch-track-btn").addEventListener("click", () => {
  selectPlaylistTrack(currentTrackIdx + 1, true);
});

ytToggleBtn.addEventListener("click", () => {
  const willOpen = !ytDrawer.classList.contains("open");
  setYTDrawerOpen(willOpen, false);
});

volumeSlider.addEventListener("input", () => {
  const val = Number(volumeSlider.value);
  localAudioEl.volume = val / 100;
  if (ytPlayer && ytReady && typeof ytPlayer.setVolume === "function") {
    try {
      ytPlayer.setVolume(val);
    } catch (_) {}
  }
});

localAudioInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  stopAllSources();
  localAudioEl.src = URL.createObjectURL(file);
  mode = "local";
  updateTrackHeader(file.name.replace(/\.[^.]+$/, ""), "Nhạc từ máy của bạn");
  playCurrentTrack();
});

const introOverlay = document.getElementById("intro-overlay");
document.getElementById("enter-btn").addEventListener("click", () => {
  userChoseSilent = false;
  introOverlay.classList.add("hidden");
  triggerWishBurst();
  playCurrentTrack();
});

document.getElementById("enter-silent-btn").addEventListener("click", () => {
  userChoseSilent = true;
  introOverlay.classList.add("hidden");
  pauseCurrentTrack();
  triggerWishBurst();
});

// Tự mở khóa phát bài mặc định ("chờ chút...") ngay ở lần chạm/bấm đầu tiên bất kỳ
(function setupFirstTouchMusicUnlock() {
  const unlockOnce = (evt) => {
    if (userChoseSilent || isPlaying) return;
    if (
      evt &&
      evt.target &&
      (evt.target.closest("#enter-silent-btn") ||
        evt.target.closest("#enter-btn") ||
        evt.target.closest("#play-btn"))
    ) {
      return;
    }
    playCurrentTrack();
  };
  window.addEventListener("pointerdown", unlockOnce, { once: true, capture: true });
  window.addEventListener("keydown", unlockOnce, { once: true, capture: true });
})();

/* ============================================================================
   11. MAIN ANIMATION LOOP
   ============================================================================ */
const clock = new THREE.Clock();
const santaNextPos = new THREE.Vector3();
// Scratch vectors cấp phát sẵn 1 lần để tránh GC lag trong vòng lặp animate()
const _camUpOffset = new THREE.Vector3(0, 1.9, 0);
const _camTreeCenter = new THREE.Vector3(0, 4.4, 0);
const _camRadialOut = new THREE.Vector3();

function getMusicEnergy(elapsed) {
  if (!isPlaying) return 0;
  return 0.26 + 0.22 * Math.sin(elapsed * 4.6) * Math.sin(elapsed * 2.3);
}

function computeSantaPosition(angle, swoopFactor, targetVec) {
  const r = THREE.MathUtils.lerp(7.9, 5.4, swoopFactor) + Math.sin(angle * 2) * 0.75;
  const y =
    THREE.MathUtils.lerp(8.2, 6.2, swoopFactor) +
    Math.sin(angle * 2.0 + 0.5) * 0.85;
  targetVec.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
}

function animate() {
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();
  const energy = getMusicEnergy(t);

  skyUniforms.uTime.value = t;

  // Smooth camera orbit / cinematic Santa follow mode (zero per-frame allocations!)
  if (cameraMode === 1) {
    santaForwardDir.copy(santaNextPos).sub(santaFlightGroup.position).normalize();
    santaBackOffset.copy(santaForwardDir).multiplyScalar(-5.4).add(_camUpOffset);
    _camRadialOut.copy(santaFlightGroup.position).setY(0).normalize().multiplyScalar(2.6);
    camDesiredPos.copy(santaFlightGroup.position).add(santaBackOffset).add(_camRadialOut);
    camDesiredLook
      .copy(santaFlightGroup.position)
      .addScaledVector(santaForwardDir, 2.8)
      .lerp(_camTreeCenter, 0.45);

    camera.position.lerp(camDesiredPos, 0.06);
    camSmoothLookAt.lerp(camDesiredLook, 0.07);
    camera.lookAt(camSmoothLookAt);
  } else {
    if (!orbit.isDragging && activePointers.size === 0) {
      orbit.targetTheta += (cameraMode === 2 ? 0.2 : orbit.autoRotateSpeed) * dt;
    }
    orbit.theta += (orbit.targetTheta - orbit.theta) * 0.08;
    orbit.phi += (orbit.targetPhi - orbit.phi) * 0.08;
    orbit.radius += (orbit.targetRadius - orbit.radius) * 0.08;

    const sinPhi = Math.sin(orbit.phi);
    camDesiredPos.set(
      orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
      orbit.target.y + orbit.radius * Math.cos(orbit.phi),
      orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
    );
    camera.position.lerp(camDesiredPos, 0.14);
    camSmoothLookAt.lerp(orbit.target, 0.14);
    camera.lookAt(camSmoothLookAt);
  }

  // --- Star topper & festive tree glow ---
  starTopper.starMesh.rotation.y = t * 0.85;
  const starPulse = 1 + Math.sin(t * 2.6) * 0.08 + energy * 0.28;
  starTopper.haloInner.scale.set(3.0 * starPulse, 3.0 * starPulse, 1);
  starTopper.haloOuter.scale.set(5.6 * starPulse, 5.6 * starPulse, 1);
  starPointLight.intensity = 2.6 + Math.sin(t * 2.6) * 0.42 + energy * 1.1 + fireworkFlashPulse;
  warmTreeFill.intensity = 2.4 + Math.sin(t * 1.9) * 0.28 + energy * 0.7;

  // Flowing upward golden stardust spiral garland
  const gPos = garlandGeo.attributes.position.array;
  for (let i = 0; i < garlandPointsCount; i++) {
    const phase = (garlandPhases[i] + t * 0.024) % 1;
    const y = 1.2 + phase * 7.3;
    const r = treeRadiusAtHeight(y) + 0.18 + Math.sin(t * 2.5 + i * 0.3) * 0.03;
    const angle = phase * Math.PI * 2 * garlandTurns;
    gPos[i * 3] = Math.cos(angle) * r;
    gPos[i * 3 + 1] = y;
    gPos[i * 3 + 2] = Math.sin(angle) * r;
  }
  garlandGeo.attributes.position.needsUpdate = true;

  // Twinkling fairy light bulbs (batched vertex color modulation = 1 draw call!)
  const fColArr = fairyGeo.attributes.color.array;
  for (let i = 0; i < BULB_COUNT; i++) {
    const m = bulbMeta[i];
    const tw = 0.45 + 0.55 * Math.sin(t * m.speed + m.phase) + energy * 0.25;
    const baseC = bulbBaseColors[i];
    fColArr[i * 3] = Math.min(baseC.r * tw, 1);
    fColArr[i * 3 + 1] = Math.min(baseC.g * tw, 1);
    fColArr[i * 3 + 2] = Math.min(baseC.b * tw, 1);
  }
  fairyGeo.attributes.color.needsUpdate = true;
  fairyMat.size = 0.58 + energy * 0.18;

  // Lamp post lantern flicker & Snowman scarf breeze
  lampHalos.forEach((h, idx) => {
    const s = 2.45 + Math.sin(t * 3.8 + idx * 2.1) * 0.14;
    h.scale.set(s, s, 1);
  });
  if (snowmanScarfTail) {
    snowmanScarfTail.rotation.z = Math.sin(t * 2.6) * 0.11;
  }

  // Rising chimney smoke puffs from the cozy cabins
  chimneySmokes.forEach((s) => {
    const p = (s.phase + t * s.speed) % 1;
    s.mesh.position.set(
      s.origin.x + Math.sin(p * 5 + t) * 0.22 * p,
      s.origin.y + p * 2.4,
      s.origin.z + Math.cos(p * 4 + t) * 0.14 * p
    );
    const sc = 0.65 + p * 1.45;
    s.mesh.scale.setScalar(sc);
    s.mesh.material.opacity = Math.sin(p * Math.PI) * 0.28;
  });

  // --- ANIMATED VILLAGERS (Couples chatting, wishing & playful kids) ---
  for (let i = 0; i < animatedVillagers.length; i++) {
    const v = animatedVillagers[i];
    const p = v.person;

    if (v.type === "chatA") {
      p.headGroup.rotation.x = Math.sin(t * 2.4 + v.phase) * 0.1;
      p.headGroup.rotation.y = Math.sin(t * 1.3) * 0.12;
      p.armL.rotation.x = -0.65 + Math.sin(t * 1.8) * 0.08;
      p.armR.rotation.x = -0.55 + Math.sin(t * 3.1) * 0.26;
      p.armR.rotation.z = -0.22 - Math.sin(t * 2.2) * 0.1;
      p.bodyGroup.rotation.z = Math.sin(t * 1.4) * 0.03;
    } else if (v.type === "chatB") {
      p.headGroup.rotation.x = Math.sin(t * 2.7 + v.phase) * 0.11;
      p.headGroup.rotation.z = Math.sin(t * 1.6) * 0.08;
      p.armR.rotation.x = -0.78 + Math.sin(t * 1.7) * 0.07; // Holding warm cocoa
      p.armL.rotation.x = -0.35 + Math.sin(t * 2.8 + 1.0) * 0.18;
      p.bodyGroup.rotation.z = Math.sin(t * 1.5 + 0.8) * 0.035;
    } else if (v.type === "wish") {
      // Looking gently upward at the Christmas star with clasped hands
      p.headGroup.rotation.x = -0.26 + Math.sin(t * 1.4 + v.phase) * 0.05;
      p.armL.rotation.x = -1.05;
      p.armL.rotation.z = 0.42;
      p.armR.rotation.x = -1.05;
      p.armR.rotation.z = -0.42;
      p.bodyGroup.rotation.z = Math.sin(t * 1.2 + v.phase) * 0.025;
    } else if (v.type === "chaseKid") {
      const a = t * v.speed + v.angleOffset;
      const cx = chaseCenter.x + Math.cos(a) * chaseCenter.radius;
      const cz = chaseCenter.z + Math.sin(a) * chaseCenter.radius;
      const nx = chaseCenter.x + Math.cos(a + 0.12) * chaseCenter.radius;
      const nz = chaseCenter.z + Math.sin(a + 0.12) * chaseCenter.radius;
      const gy = getGroundHeight(cx, cz);
      const stride = t * 11.5 + v.angleOffset;
      const hop = Math.abs(Math.sin(stride)) * 0.16;

      p.root.position.set(cx, gy + hop, cz);
      p.root.lookAt(nx, gy + hop, nz);
      p.legL.rotation.x = Math.sin(stride) * 0.72;
      p.legR.rotation.x = -Math.sin(stride) * 0.72;
      // Playful outstretched airplane/cheering arms!
      p.armL.rotation.x = -0.45 - Math.sin(stride) * 0.35;
      p.armL.rotation.z = -0.68;
      p.armR.rotation.x = -0.45 + Math.sin(stride) * 0.35;
      p.armR.rotation.z = 0.68;
      p.bodyGroup.rotation.x = 0.14;
    } else if (v.type === "jumpKid") {
      const jumpPhase = t * 5.2 + v.phase;
      const hop = Math.max(0, Math.sin(jumpPhase)) * 0.24;
      p.root.position.y = v.baseY + hop;
      p.armL.rotation.x = -2.35 + Math.sin(jumpPhase * 2) * 0.24;
      p.armL.rotation.z = -0.35;
      p.armR.rotation.x = -2.35 - Math.sin(jumpPhase * 2) * 0.24;
      p.armR.rotation.z = 0.35;
      p.legL.rotation.x = hop * 0.8;
      p.legR.rotation.x = -hop * 0.6;
      p.headGroup.rotation.x = -0.18;
    } else if (v.type === "watchSanta") {
      p.headGroup.rotation.x = -0.32 + Math.sin(t * 1.4) * 0.06;
      p.headGroup.rotation.y = Math.sin(t * 0.9) * 0.22;
      p.armL.rotation.x = -0.45;
      p.armR.rotation.x = -2.2 + Math.sin(t * 4.2 + v.phase) * 0.22;
      p.armR.rotation.z = 0.35;
    } else if (v.type === "pointSanta") {
      p.headGroup.rotation.x = -0.36;
      p.headGroup.rotation.y = Math.cos(t * 0.85) * 0.24;
      // Pointing excitedly up toward the sky / Santa's sleigh
      p.armR.rotation.x = -2.45 + Math.sin(t * 2.2) * 0.1;
      p.armR.rotation.z = 0.25;
      p.armL.rotation.x = -0.3;
    } else if (v.type === "snowThrowA" || v.type === "snowThrowB") {
      // Alternating throw & duck motions synced with the flying snowball arc!
      const cycle = (t * 0.45) % 2; // 0..1 A throws to B, 1..2 B throws to A
      const isThrowing =
        (v.type === "snowThrowA" && cycle < 0.4) ||
        (v.type === "snowThrowB" && cycle >= 1.0 && cycle < 1.4);
      const localT = v.type === "snowThrowA" ? cycle : cycle - 1.0;
      const hop = isThrowing ? Math.sin((localT / 0.4) * Math.PI) * 0.18 : Math.abs(Math.sin(t * 3.8)) * 0.05;
      p.root.position.y = v.baseY + hop;
      p.armR.rotation.x = isThrowing ? -2.4 + (localT / 0.4) * 1.9 : -0.45 + Math.sin(t * 4) * 0.15;
      p.armL.rotation.x = -0.55;
      p.armL.rotation.z = -0.35;
    } else if (v.type === "photoPose") {
      // Cute cheerful wave/pose for the Christmas photo!
      p.headGroup.rotation.z = 0.1 + Math.sin(t * 1.8) * 0.06;
      p.armL.rotation.x = -2.3 + Math.sin(t * 3.4) * 0.15;
      p.armL.rotation.z = -0.38;
      p.armR.rotation.x = -0.35;
      p.bodyGroup.rotation.z = Math.sin(t * 1.6) * 0.04;
    } else if (v.type === "photoShoot") {
      p.headGroup.rotation.x = 0.06;
      p.armR.rotation.x = -1.42 + Math.sin(t * 1.5) * 0.04;
      p.armR.rotation.z = -0.18;
      p.armL.rotation.x = -1.25;
      p.armL.rotation.z = 0.25;
    } else if (v.type === "benchCoupleA") {
      p.headGroup.rotation.y = 0.22 + Math.sin(t * 1.2) * 0.12;
      p.headGroup.rotation.x = -0.1 + Math.sin(t * 1.9) * 0.05;
      p.bodyGroup.rotation.z = -0.06; // Leaning warmly closer
      p.armL.rotation.x = -0.55;
      p.armR.rotation.x = -0.75;
    } else if (v.type === "benchCoupleB") {
      p.headGroup.rotation.y = -0.22 + Math.sin(t * 1.3 + 1) * 0.12;
      p.headGroup.rotation.x = -0.08 + Math.sin(t * 2.1) * 0.05;
      p.bodyGroup.rotation.z = 0.07; // Leaning warmly closer
      p.armR.rotation.x = -0.82;
      p.armL.rotation.x = -0.45;
    } else if (v.type === "vendorWave") {
      p.headGroup.rotation.y = Math.sin(t * 1.5) * 0.18;
      p.armR.rotation.x = -2.15 + Math.sin(t * 4.5) * 0.28;
      p.armR.rotation.z = 0.3;
      p.armL.rotation.x = -0.55;
    } else if (v.type === "stroll") {
      // Gentle scenic back-and-forth promenade along the open front outer snow path
      const sweep = Math.sin(t * 0.14 + v.phase);
      const dirSign = Math.cos(t * 0.14 + v.phase) >= 0 ? 1 : -1;
      const a = 1.48 + sweep * 0.56; // keeps generous clearance from bench & snowball kids
      const sx = Math.cos(a) * v.laneRadius;
      const sz = Math.sin(a) * v.laneRadius;
      const nextA = a + dirSign * 0.08;
      const nx = Math.cos(nextA) * v.laneRadius;
      const nz = Math.sin(nextA) * v.laneRadius;
      const sgy = getGroundHeight(sx, sz);
      const step = t * 4.4 + v.phase * 15;

      p.root.position.set(sx, sgy + Math.abs(Math.sin(step)) * 0.04, sz);
      p.root.lookAt(nx, getGroundHeight(nx, nz), nz);
      p.legL.rotation.x = Math.sin(step) * 0.42;
      p.legR.rotation.x = -Math.sin(step) * 0.42;
      p.armL.rotation.x = v.person === strollerA ? -0.68 : -Math.sin(step) * 0.35;
      p.armR.rotation.x = Math.sin(step) * 0.35;
      p.headGroup.rotation.y = -dirSign * 0.35; // Admiring the glowing Christmas tree while strolling
    }
  }

  // --- FLYING SNOWBALL ARC BETWEEN THE TWO KIDS ---
  {
    const sbCycle = (t * 0.45) % 2;
    const forward = sbCycle < 1;
    const u = forward ? sbCycle : sbCycle - 1;
    if (forward) {
      flyingSnowball.position.lerpVectors(snowballPosA, snowballPosB, u);
    } else {
      flyingSnowball.position.lerpVectors(snowballPosB, snowballPosA, u);
    }
    flyingSnowball.position.y += Math.sin(u * Math.PI) * 1.15;
  }

  // --- SUBTLE CAMERA FLASH POP FOR THE SELFIE COUPLE ---
  {
    const flashCycle = t % 4.6;
    if (flashCycle < 0.2) {
      const f = Math.sin((flashCycle / 0.2) * Math.PI);
      cameraFlashSprite.material.opacity = f * 0.95;
      const fs = 0.8 + f * 1.4;
      cameraFlashSprite.scale.set(fs, fs, 1);
    } else {
      cameraFlashSprite.material.opacity = 0;
    }
  }

  // Floating warm hearts above the chatting couple
  floatingHearts.forEach((h) => {
    const p = (h.phase + t * h.speed) % 1;
    h.sprite.position.set(
      h.origin.x + Math.sin(p * Math.PI * 2 + h.phase * 6) * 0.18,
      h.origin.y + p * 1.15,
      h.origin.z + Math.cos(p * Math.PI * 2) * 0.1
    );
    const sc = 0.18 + Math.sin(p * Math.PI) * 0.18;
    h.sprite.scale.set(sc, sc, 1);
    h.sprite.material.opacity = Math.sin(p * Math.PI) * 0.78;
  });

  // Gentle golden wish sparks drifting from the wishing couple toward the tree
  coupleWishSparks.forEach((w) => {
    const p = (w.phase + t * w.speed) % 1;
    w.sprite.position.set(
      THREE.MathUtils.lerp(w.origin.x, -0.6, p * 0.55) + Math.sin(p * 6 + w.phase * 5) * 0.16,
      w.origin.y + p * 2.4,
      THREE.MathUtils.lerp(w.origin.z, 1.2, p * 0.55)
    );
    const boost = wishBurst.active ? 1.5 : 1.0;
    const sc = (0.16 + Math.sin(p * Math.PI) * 0.18) * boost;
    w.sprite.scale.set(sc, sc, 1);
    w.sprite.material.opacity = Math.sin(p * Math.PI) * 0.82;
  });

  // --- PLAYFUL CHRISTMAS PUPPY CHASING THE KIDS ---
  if (playfulPuppy) {
    const pa = t * 1.45 - 2.65;
    const px = chaseCenter.x + Math.cos(pa) * (chaseCenter.radius + 0.12);
    const pz = chaseCenter.z + Math.sin(pa) * (chaseCenter.radius + 0.12);
    const pnx = chaseCenter.x + Math.cos(pa + 0.14) * (chaseCenter.radius + 0.12);
    const pnz = chaseCenter.z + Math.sin(pa + 0.14) * (chaseCenter.radius + 0.12);
    const pgy = getGroundHeight(px, pz);
    const pStride = t * 14.0;
    const pHop = Math.abs(Math.sin(pStride)) * 0.12;
    playfulPuppy.root.position.set(px, pgy + pHop, pz);
    playfulPuppy.root.lookAt(pnx, pgy + pHop, pnz);
    playfulPuppy.tailPivot.rotation.z = Math.sin(t * 18.0) * 0.55;
    playfulPuppy.legs[0].rotation.x = Math.sin(pStride) * 0.65;
    playfulPuppy.legs[1].rotation.x = Math.sin(pStride + 0.4) * 0.65;
    playfulPuppy.legs[2].rotation.x = -Math.sin(pStride) * 0.65;
    playfulPuppy.legs[3].rotation.x = -Math.sin(pStride + 0.4) * 0.65;
  }

  // --- WARM COCOA STEAM PUFFS ---
  cocoaSteamPuffs.forEach((c) => {
    const p = (c.phase + t * c.speed) % 1;
    c.sprite.position.set(
      c.origin.x + Math.sin(p * 6 + t * 2) * 0.05,
      c.origin.y + p * 0.42,
      c.origin.z + Math.cos(p * 5 + t * 1.5) * 0.04
    );
    const sc = 0.09 + p * 0.12;
    c.sprite.scale.set(sc, sc, 1);
    c.sprite.material.opacity = Math.sin(p * Math.PI) * 0.45;
  });

  // --- CHRISTMAS EXPRESS 3D TRAIN ANIMATION ---
  trainAngle += 0.34 * dt; // Glides smoothly around the Christmas tree
  trainCars.forEach((car) => {
    const a = trainAngle - car.angleLag;
    const x = Math.cos(a) * TRAIN_RADIUS;
    const z = Math.sin(a) * TRAIN_RADIUS;
    const nx = Math.cos(a + 0.08) * TRAIN_RADIUS;
    const nz = Math.sin(a + 0.08) * TRAIN_RADIUS;
    const gy = getGroundHeight(x, z) + 0.05;
    car.group.position.set(x, gy, z);
    car.group.lookAt(nx, getGroundHeight(nx, nz) + 0.05, nz);
  });
  trainWheels.forEach((axle) => {
    axle.rotation.x += dt * 4.5;
  });

  // Locomotive steam puffs rising & fading smoothly
  if (trainChimneyAnchor) {
    trainChimneyAnchor.getWorldPosition(tempTrainChimneyPos);
    trainSmokePuffs.forEach((puff) => {
      puff.age += dt * 0.55;
      if (puff.age >= 1) {
        puff.age = 0;
        puff.pos.copy(tempTrainChimneyPos);
      }
      puff.pos.y += dt * 0.72;
      puff.mesh.position.copy(puff.pos);
      const sc = 0.6 + puff.age * 1.65;
      puff.mesh.scale.setScalar(sc);
      puff.mesh.material.opacity = Math.sin(puff.age * Math.PI) * 0.34;
    });
  }

  // --- EUROPEAN FESTOON STRING LIGHTS TWINKLE (batched Points!) ---
  festoonPointsMat.size = 0.6 + Math.sin(t * 2.6) * 0.07 + energy * 0.12;

  // --- SHOOTING STAR STREAKING ACROSS THE NIGHT SKY ---
  if (!shootingStarState.active) {
    shootingStarState.cooldown -= dt;
    if (shootingStarState.cooldown <= 0) {
      spawnShootingStar();
      shootingStarState.cooldown = 6.5 + Math.random() * 6.0;
    }
  } else {
    shootingStarState.elapsed += dt;
    const p = shootingStarState.elapsed / shootingStarState.duration;
    if (p >= 1) {
      shootingStarState.active = false;
      ssHead.material.opacity = 0;
      ssTailMat.opacity = 0;
    } else {
      shootingStarGroup.position.lerpVectors(
        shootingStarState.start,
        shootingStarState.end,
        p
      );
      const alpha = Math.sin(p * Math.PI);
      ssHead.material.opacity = alpha * 0.95;
      ssTailMat.opacity = alpha * 0.78;
    }
  }

  // --- SANTA CLAUS + REINDEER FLIGHT ANIMATION ---
  if (santaSwoopTimer > 0) santaSwoopTimer = Math.max(0, santaSwoopTimer - dt);
  const swoopFactor = Math.min(santaSwoopTimer / 1.5, 1);
  const flightSpeed = THREE.MathUtils.lerp(0.36, 0.56, swoopFactor);
  santaAngle -= flightSpeed * dt; // Counter-clockwise sweeping orbit

  computeSantaPosition(santaAngle, swoopFactor, santaFlightGroup.position);
  computeSantaPosition(santaAngle - 0.08, swoopFactor, santaNextPos);
  santaFlightGroup.lookAt(santaNextPos);
  // Subtle joyful banking tilt into the curve
  santaFlightGroup.rotateZ(-0.15);

  // Santa waving arm!
  if (santaWaveArm) {
    const waveFreq = swoopFactor > 0.1 ? 9.5 : 5.2;
    santaWaveArm.rotation.z = -0.22 + Math.sin(t * waveFreq) * 0.34;
  }

  // Reindeer bounding gallop legs!
  reindeerLegSets.forEach(({ pivots, phaseOffset }) => {
    const gallop = t * (swoopFactor > 0.1 ? 10.5 : 7.8) + phaseOffset;
    const frontSwing = Math.sin(gallop) * 0.58;
    const backSwing = Math.sin(gallop + Math.PI * 0.85) * 0.58;
    pivots[0].rotation.x = frontSwing;
    pivots[1].rotation.x = frontSwing * 0.88 + 0.14;
    pivots[2].rotation.x = backSwing;
    pivots[3].rotation.x = backSwing * 0.88 - 0.14;
  });

  // Rudolph's glowing red nose twinkle
  if (rudolphNoseHalo) {
    const ns = 0.78 + Math.sin(t * 6.0) * 0.16 + swoopFactor * 0.25;
    rudolphNoseHalo.scale.set(ns, ns, 1);
  }

  // Spawn & animate golden stardust trail behind the sleigh
  emitSleighSpark(swoopFactor > 0.1 ? 0.5 : 0.24);
  if (swoopFactor > 0.1) emitSleighSpark(0.55);

  const tPos = trailGeo.attributes.position.array;
  for (let i = 0; i < TRAIL_COUNT; i++) {
    if (trailLife[i] > 0) {
      trailLife[i] -= dt * 0.45;
      tPos[i * 3] += trailVel[i].x * dt;
      tPos[i * 3 + 1] += trailVel[i].y * dt;
      tPos[i * 3 + 2] += trailVel[i].z * dt;
      if (trailLife[i] <= 0) {
        tPos[i * 3 + 1] = -999;
      }
    }
  }
  trailGeo.attributes.position.needsUpdate = true;

  // --- SNOWFALL ---
  const activeSnow = heavySnow ? SNOW_COUNT : BASE_SNOW_COUNT;
  const sPos = snowGeo.attributes.position.array;
  const speedMult = heavySnow ? 1.45 : 1.0;
  for (let i = 0; i < activeSnow; i++) {
    const m = snowMeta[i];
    let x = sPos[i * 3];
    let y = sPos[i * 3 + 1];
    let z = sPos[i * 3 + 2];
    y -= m.speed * speedMult * dt;
    x += Math.sin(t * m.swayFreq + m.phase) * m.swayAmp * dt;
    z += Math.cos(t * m.swayFreq * 0.8 + m.phase) * m.swayAmp * 0.7 * dt;
    if (y < -0.5) {
      y = 25 + Math.random() * 4;
      x = (Math.random() - 0.5) * 48;
      z = (Math.random() - 0.5) * 48;
    }
    sPos[i * 3] = x;
    sPos[i * 3 + 1] = y;
    sPos[i * 3 + 2] = z;
  }
  snowGeo.attributes.position.needsUpdate = true;

  // --- WISH SPARKLE BURST ---
  if (wishBurst.active) {
    wishBurst.elapsed += dt;
    const progress = wishBurst.elapsed / wishBurst.duration;
    if (progress >= 1) {
      wishBurst.active = false;
      wishMat.opacity = 0;
    } else {
      const wPos = wishGeo.attributes.position.array;
      for (let i = 0; i < WISH_COUNT; i++) {
        const s = wishBurst.seeds[i];
        const lp = THREE.MathUtils.clamp(
          (progress - s.delay * 0.4) * s.speed * 1.25,
          0,
          1
        );
        const y = 0.6 + lp * 8.7;
        const r =
          Math.max(0.15, treeRadiusAtHeight(y) + 0.55 + s.rJitter) *
          (1 - lp * 0.35);
        const angle = s.angle0 + lp * Math.PI * 5.2;
        wPos[i * 3] = Math.cos(angle) * r;
        wPos[i * 3 + 1] = y;
        wPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      wishGeo.attributes.position.needsUpdate = true;
      wishMat.opacity = Math.sin(progress * Math.PI) * 0.95;
      if (progress > 0.55) {
        starPointLight.intensity +=
          Math.sin(((progress - 0.55) / 0.45) * Math.PI) * 2.5;
      }
    }
  }

  // --- 3D FIREWORKS & GIFT FOUNTAIN PARTICLES ---
  if (fireworkFlashPulse > 0.02) {
    fireworkFlashPulse *= Math.pow(0.06, dt);
  } else {
    fireworkFlashPulse = 0;
  }

  for (let i = activeFireworks.length - 1; i >= 0; i--) {
    const fw = activeFireworks[i];
    fw.age += dt;
    if (fw.age >= fw.maxAge) {
      scene.remove(fw.points);
      fw.geo.dispose();
      fw.mat.dispose();
      activeFireworks.splice(i, 1);
      continue;
    }
    const posArr = fw.geo.attributes.position.array;
    const drag = Math.pow(0.28, dt);
    for (let j = 0; j < fw.velocities.length; j++) {
      const v = fw.velocities[j];
      v.multiplyScalar(drag);
      v.y -= 2.35 * dt;
      posArr[j * 3] += v.x * dt;
      posArr[j * 3 + 1] += v.y * dt;
      posArr[j * 3 + 2] += v.z * dt;
    }
    fw.geo.attributes.position.needsUpdate = true;
    const fade = 1 - fw.age / fw.maxAge;
    fw.mat.opacity = Math.pow(fade, 1.35);
    fw.mat.size = 0.28 + fade * 0.34;
  }

  // --- GIFT BOX BOUNCE & WIGGLE ANIMATION ---
  for (let i = 0; i < giftBoxObjects.length; i++) {
    const g = giftBoxObjects[i];
    if (g.bounceTimer > 0) {
      g.bounceTimer = Math.max(0, g.bounceTimer - dt);
      const p = 1 - g.bounceTimer / 1.45;
      const bounce = Math.abs(Math.sin(p * Math.PI * 3)) * (1 - p);
      g.mesh.position.y = g.baseY + bounce * 0.65;
      g.mesh.rotation.y = g.baseRotY + Math.sin(p * Math.PI * 6) * 0.25 * (1 - p);
      const stretch = 1 + bounce * 0.16;
      g.mesh.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    } else if (g.mesh.position.y !== g.baseY) {
      g.mesh.position.y = g.baseY;
      g.mesh.rotation.y = g.baseRotY;
      g.mesh.scale.set(1, 1, 1);
    }
  }

  starfield.rotation.y = t * 0.006;
  renderer.render(scene, camera);
}

animate();

/* ============================================================================
   12. RESPONSIVE RESIZE & ORIENTATION HANDLER
   ============================================================================ */
function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const prevRadiusDefault = camCfg.radius;
  camCfg = getResponsiveCameraConfig();

  camera.aspect = w / Math.max(h, 1);
  camera.fov = camCfg.fov;
  camera.updateProjectionMatrix();

  // Gently adjust camera framing if viewport orientation changed significantly
  orbit.target.y = camCfg.targetY;
  if (Math.abs(camCfg.radius - prevRadiusDefault) > 0.5) {
    orbit.targetRadius = camCfg.radius;
    orbit.targetPhi = camCfg.phi;
  } else {
    orbit.targetRadius = THREE.MathUtils.clamp(
      orbit.targetRadius,
      camCfg.minR,
      camCfg.maxR
    );
  }

  renderer.setSize(w, h);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, Math.min(w, h) <= 768 ? 1.35 : 1.5)
  );
}

window.addEventListener("resize", handleResize);
window.addEventListener("orientationchange", () => setTimeout(handleResize, 120));
