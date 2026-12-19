import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";

/**
 * MIDNIGHT TITANIUM & ICE SILVER-BLUE 3D LIQUID SCULPTURE + 72-TICK BEZEL
 * - Custom GLSL 3D Simplex-Noise manifold displacement + reconstructed normals
 * - 72-needle instanced brushed-titanium vernier chronograph dial ring
 * - Subtle ice-silver geodesic filigree + 5 concentric titanium portal rings
 * - Velocity-reactive cinema FOV dolly-zoom + 1,200-particle Z-axis warp tunnel
 * - Calm matte-satin exposure (zero harsh glare, 100% WCAG AAA text contrast)
 */

const GLSL_SIMPLEX_3D = /* glsl */ `
  vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

    i = mod(i, 289.0);
    vec4 p = permute( permute( permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );

    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );

    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
  }
`;

// Cohesive Midnight Titanium & Cool Platinum-Ice Moods (Calm Matte-Satin, Zero Glare)
const MOODS = [
  { color: "#111826", roughness: 0.34, metalness: 0.86, freq: 1.5, amp: 0.29, key: "#7dd3fc", rim: "#e2e8f0" },
  { color: "#162436", roughness: 0.32, metalness: 0.88, freq: 1.8, amp: 0.26, key: "#9adbf9", rim: "#f1f5f9" },
  { color: "#1b2232", roughness: 0.31, metalness: 0.88, freq: 2.35, amp: 0.23, key: "#e2e8f0", rim: "#72c8f4" },
  { color: "#151e33", roughness: 0.33, metalness: 0.87, freq: 2.0, amp: 0.28, key: "#93c5fd", rim: "#cbd5e1" },
  { color: "#131726", roughness: 0.3, metalness: 0.88, freq: 1.35, amp: 0.34, key: "#a5b4fc", rim: "#7dd3fc" },
];

function getViewportProfile() {
  const w = window.innerWidth;
  if (w < 640) {
    return { isCompact: true, heroX: 0, heroY: -1.32, baseScale: 0.56, camZ: 10.2 };
  }
  if (w < 980) {
    return { isCompact: true, heroX: 0, heroY: -1.12, baseScale: 0.72, camZ: 9.4 };
  }
  return { isCompact: false, heroX: 2.15, heroY: 0.05, baseScale: 0.96, camZ: 8.0 };
}

export function createFluidStudioScene(canvas) {
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vp = getViewportProfile();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    console.warn("WebGL unavailable:", err);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;

  const scene = new THREE.Scene();
  const BASE_FOV = 36;
  const camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0, vp.camZ);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmrem.fromScene(roomEnv, 0.05).texture;
  roomEnv.dispose();
  pmrem.dispose();

  // Cool Platinum & Ice-Blue Studio Rim Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xe2e8f0, 0.24);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.12);
  keyLight.position.set(5.0, 5.5, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe2e8f0, 0.78);
  rimLight.position.set(-5.5, 3.0, -4.0);
  scene.add(rimLight);

  const underFillLight = new THREE.PointLight(0x38bdf8, 0.62, 16, 1.6);
  underFillLight.position.set(1.5, -3.5, 2.5);
  scene.add(underFillLight);

  const cursorLight = new THREE.PointLight(0x9adbf9, 0.68, 14, 1.6);
  cursorLight.position.set(2, 1, 4.0);
  scene.add(cursorLight);

  // =========================================================================
  // 1. MATTE-SATIN TITANIUM GPU LIQUID SCULPTURE + MICRO-ENGINEERED DETAILS
  // =========================================================================
  const sculptureRig = new THREE.Group();
  sculptureRig.position.set(vp.heroX, vp.heroY, 0);
  sculptureRig.scale.setScalar(vp.baseScale);
  scene.add(sculptureRig);

  const liquidUniforms = {
    uTime: { value: 0 },
    uMorphFreq: { value: MOODS[0].freq },
    uMorphAmp: { value: MOODS[0].amp },
    uPointerLocal: { value: new THREE.Vector3(0, 0, 2) },
  };

  const liquidMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(MOODS[0].color),
    metalness: MOODS[0].metalness,
    roughness: MOODS[0].roughness,
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
    iridescence: 0.28,
    iridescenceIOR: 1.32,
    envMapIntensity: 0.45,
  });

  liquidMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = liquidUniforms.uTime;
    shader.uniforms.uMorphFreq = liquidUniforms.uMorphFreq;
    shader.uniforms.uMorphAmp = liquidUniforms.uMorphAmp;
    shader.uniforms.uPointerLocal = liquidUniforms.uPointerLocal;

    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      /* glsl */ `
      #include <common>
      uniform float uTime;
      uniform float uMorphFreq;
      uniform float uMorphAmp;
      uniform vec3 uPointerLocal;
      ${GLSL_SIMPLEX_3D}

      float evalLiquidDisplacement(vec3 dir) {
        vec3 flow = vec3(uTime * 0.25, -uTime * 0.2, uTime * 0.22);
        float n1 = snoise(dir * uMorphFreq + flow);
        float n2 = snoise(dir * (uMorphFreq * 2.0) - flow * 1.3) * 0.34;
        float n3 = snoise(dir * (uMorphFreq * 4.1) + flow * 1.8) * 0.08;
        float cursorDist = distance(dir * 1.46, uPointerLocal);
        float ripple = smoothstep(1.3, 0.0, cursorDist) * 0.18 * sin(cursorDist * 4.8 - uTime * 3.6);
        return (n1 + n2 + n3) * uMorphAmp + ripple;
      }
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <beginnormal_vertex>",
      /* glsl */ `
      #include <beginnormal_vertex>
      vec3 sphereDir = normalize(position);
      vec3 refUp = abs(sphereDir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tan1 = normalize(cross(refUp, sphereDir));
      vec3 tan2 = cross(sphereDir, tan1);

      float eps = 0.014;
      float dCenter = evalLiquidDisplacement(sphereDir);
      vec3 dir1 = normalize(sphereDir + tan1 * eps);
      vec3 dir2 = normalize(sphereDir + tan2 * eps);

      vec3 pCenter = sphereDir * (1.46 + dCenter);
      vec3 pTan1 = dir1 * (1.46 + evalLiquidDisplacement(dir1));
      vec3 pTan2 = dir2 * (1.46 + evalLiquidDisplacement(dir2));

      vec3 displacedNormal = normalize(cross(pTan1 - pCenter, pTan2 - pCenter));
      if (dot(displacedNormal, sphereDir) < 0.0) {
        displacedNormal = -displacedNormal;
      }
      objectNormal = displacedNormal;
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      /* glsl */ `
      #include <begin_vertex>
      transformed = pCenter;
      `
    );
  };

  const detailSubdiv = window.innerWidth < 768 ? 38 : 60;
  const liquidGeo = new THREE.IcosahedronGeometry(1.46, detailSubdiv);
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMaterial);
  sculptureRig.add(liquidMesh);

  // Subtle Ice-Silver Geodesic Containment Filigree Lattice
  const geodesicMat = new THREE.MeshBasicMaterial({
    color: 0x72c8f4,
    wireframe: true,
    transparent: true,
    opacity: 0.08,
  });
  const geodesicShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.82, 2), geodesicMat);
  sculptureRig.add(geodesicShell);

  // Brushed Cool Satin Titanium Material (Bezel & Portal Rings)
  const satinTitaniumMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x7c9cbe),
    metalness: 0.84,
    roughness: 0.34,
    envMapIntensity: 0.48,
  });

  // 72-Tick Swiss Chronograph Vernier Bezel Ring
  const tickCount = 72;
  const tickGeo = new THREE.BoxGeometry(0.085, 0.008, 0.008);
  const vernierBezel = new THREE.InstancedMesh(tickGeo, satinTitaniumMat, tickCount);
  const tickDummy = new THREE.Object3D();
  const bezelRadius = 1.98;

  for (let i = 0; i < tickCount; i++) {
    const angle = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    tickDummy.position.set(Math.cos(angle) * bezelRadius, Math.sin(angle) * bezelRadius, 0);
    tickDummy.rotation.set(0, 0, angle);
    tickDummy.scale.set(isMajor ? 1.85 : 1.0, isMajor ? 1.5 : 1.0, 1.0);
    tickDummy.updateMatrix();
    vernierBezel.setMatrixAt(i, tickDummy.matrix);
  }
  vernierBezel.instanceMatrix.needsUpdate = true;
  vernierBezel.rotation.set(0.72, -0.32, 0);
  sculptureRig.add(vernierBezel);

  // 5 Concentric Architectural Titanium Portal Rings
  const portalRingsGroup = new THREE.Group();
  sculptureRig.add(portalRingsGroup);

  const portalRings = [];
  const ringSpecs = [
    { r: 2.16, tube: 0.013, tilt: [1.05, 0.25, 0], zBase: -0.45, speed: 0.22 },
    { r: 2.5, tube: 0.01, tilt: [-0.65, 0.7, 0.2], zBase: -0.15, speed: -0.16 },
    { r: 2.86, tube: 0.009, tilt: [0.35, -0.5, 0.4], zBase: 0.2, speed: 0.14 },
    { r: 3.24, tube: 0.008, tilt: [-0.25, 0.3, -0.3], zBase: 0.65, speed: -0.11 },
    { r: 3.68, tube: 0.007, tilt: [0.15, -0.18, 0.1], zBase: 1.15, speed: 0.09 },
  ];

  ringSpecs.forEach((spec, idx) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(spec.r, spec.tube, 14, 160), satinTitaniumMat);
    mesh.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
    mesh.position.z = spec.zBase;
    portalRingsGroup.add(mesh);
    portalRings.push({ mesh, spec, idx });
  });

  // Orbiting Matte-Satin Micro-Droplets
  const droplets = [];
  const dropGeo = new THREE.SphereGeometry(0.06, 20, 20);
  for (let i = 0; i < 9; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.set((i * Math.PI) / 4.5, i * 0.85, (i % 2 === 0 ? 1 : -1) * 0.38);
    const drop = new THREE.Mesh(dropGeo, i % 2 === 0 ? satinTitaniumMat : liquidMaterial);
    const r = 2.08 + (i % 4) * 0.34;
    drop.position.set(r, 0, 0);
    drop.scale.setScalar(0.62 + (i % 3) * 0.28);
    pivot.add(drop);
    sculptureRig.add(pivot);
    droplets.push({ pivot, drop, baseR: r, speed: 0.16 + i * 0.028, phase: i * 1.2 });
  }

  // =========================================================================
  // 2. 3D WARP-DEPTH CORRIDOR PARTICLES (Ice-Silver)
  // =========================================================================
  const tunnelCount = window.innerWidth < 768 ? 550 : 1200;
  const tunnelDepthSpan = 28;
  const tunnelPos = new Float32Array(tunnelCount * 3);
  for (let i = 0; i < tunnelCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 1.6 + Math.random() * 9.5;
    tunnelPos[i * 3] = Math.cos(angle) * rad;
    tunnelPos[i * 3 + 1] = Math.sin(angle) * rad * 0.72;
    tunnelPos[i * 3 + 2] = -18 + Math.random() * tunnelDepthSpan;
  }

  const tunnelGeo = new THREE.BufferGeometry();
  tunnelGeo.setAttribute("position", new THREE.BufferAttribute(tunnelPos, 3));
  const tunnelMat = new THREE.PointsMaterial({
    color: 0x7cb8dc,
    size: 0.042,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const tunnelPoints = new THREE.Points(tunnelGeo, tunnelMat);
  scene.add(tunnelPoints);

  // =========================================================================
  // 3. SUBTLE NON-GLARE ICE-PLATINUM SILK PARTICLE WAVE FIELD
  // =========================================================================
  const silkCount = window.innerWidth < 768 ? 4200 : 9500;
  const silkCoords = new Float32Array(silkCount * 3);
  const silkSeeds = new Float32Array(silkCount * 2);

  const cols = window.innerWidth < 768 ? 72 : 120;
  const rows = Math.floor(silkCount / cols);
  let ptr = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (ptr >= silkCount) break;
      const u = (c / cols - 0.5) * 18.0;
      const v = (r / rows - 0.5) * 10.5;
      silkCoords[ptr * 3] = u;
      silkCoords[ptr * 3 + 1] = -2.6;
      silkCoords[ptr * 3 + 2] = v - 2.2;
      silkSeeds[ptr * 2] = Math.random();
      silkSeeds[ptr * 2 + 1] = Math.random();
      ptr++;
    }
  }

  const silkGeo = new THREE.BufferGeometry();
  silkGeo.setAttribute("position", new THREE.BufferAttribute(silkCoords, 3));
  silkGeo.setAttribute("aSeed", new THREE.BufferAttribute(silkSeeds, 2));

  const silkMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.15 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aSeed;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uPixelRatio;
      varying float vPeak;
      varying float vEdgeFade;

      void main() {
        vec3 p = position;
        float wave1 = sin(p.x * 0.5 + uTime * 0.55 + p.z * 0.35) * 0.6;
        float wave2 = cos(p.z * 0.65 - uTime * 0.42 + p.x * 0.22) * 0.4;
        p.y += wave1 + wave2;

        vec2 cursorW = uPointer * vec2(5.2, 3.0);
        float d = distance(p.xz, cursorW);
        float lift = smoothstep(2.5, 0.0, d);
        p.y += lift * 0.65;

        vPeak = clamp((wave1 + wave2 + 1.0) * 0.45 + lift * 0.5, 0.0, 1.0);
        vEdgeFade = smoothstep(9.2, 3.0, abs(p.x)) * smoothstep(5.8, 1.5, abs(p.z + 2.2));

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (8.0 + aSeed.x * 7.0) * uPixelRatio * (1.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vPeak;
      varying float vEdgeFade;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float dist = length(uv);
        if (dist > 0.5) discard;

        float alpha = pow(1.0 - dist * 2.0, 1.8) * vEdgeFade * uOpacity;
        vec3 deepSlateBlue = vec3(0.26, 0.44, 0.62);
        vec3 icePlatinum   = vec3(0.66, 0.85, 0.97);
        vec3 col = mix(deepSlateBlue, icePlatinum, vPeak);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const silkPoints = new THREE.Points(silkGeo, silkMat);
  scene.add(silkPoints);

  // =========================================================================
  // SCROLL CHOREOGRAPHY & CAMERA ZOOM STATE
  // =========================================================================
  const scrollPose = {
    centerMix: 0,
    xShift: 0,
    yOffset: 0,
    zOffset: 0,
    scaleMult: 1.0,
    camZMult: 1.0,
    ringExpand: 1.0,
    orbitSpinY: 0,
    camRoll: 0,
    silkOpacity: 0.15,
  };

  let currentScrollVelocity = 0;
  function setScrollVelocity(v) {
    currentScrollVelocity = v;
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { active: false, lx: 0, ly: 0, vx: 0, vy: 0, rx: 0, ry: 0 };

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;

      if (drag.active) {
        drag.vy += (e.clientX - drag.lx) * 0.0024;
        drag.vx += (e.clientY - drag.ly) * 0.0024;
        drag.lx = e.clientX;
        drag.ly = e.clientY;
      }
    },
    { passive: true }
  );

  const sculptureZone = document.getElementById("sculpture-zone");
  if (sculptureZone) {
    sculptureZone.addEventListener("pointerdown", (e) => {
      drag.active = true;
      drag.lx = e.clientX;
      drag.ly = e.clientY;
    });
  }
  window.addEventListener("pointerup", () => {
    drag.active = false;
  });

  function setMood(moodIndex) {
    const m = MOODS[moodIndex] || MOODS[0];
    const col = new THREE.Color(m.color);
    const keyC = new THREE.Color(m.key);
    const rimC = new THREE.Color(m.rim);

    gsap.to(liquidMaterial.color, { r: col.r, g: col.g, b: col.b, duration: 0.85, ease: "power2.out" });
    gsap.to(liquidMaterial, { roughness: m.roughness, metalness: m.metalness, duration: 0.85 });
    gsap.to(liquidUniforms.uMorphFreq, { value: m.freq, duration: 0.95, ease: "power2.out" });
    gsap.to(liquidUniforms.uMorphAmp, { value: m.amp, duration: 0.95, ease: "power2.out" });
    gsap.to(keyLight.color, { r: keyC.r, g: keyC.g, b: keyC.b, duration: 0.85 });
    gsap.to(rimLight.color, { r: rimC.r, g: rimC.g, b: rimC.b, duration: 0.85 });
  }

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    vp = getViewportProfile();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", handleResize);

  // =========================================================================
  // 60FPS ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  let hidden = document.hidden;
  document.addEventListener("visibilitychange", () => {
    hidden = document.hidden;
    if (!hidden) clock.getDelta();
  });

  let smoothFov = BASE_FOV;

  function animate() {
    requestAnimationFrame(animate);
    if (hidden) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    const motion = prefersReducedMotion ? 0.15 : 1.0;

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    cursorLight.position.x = pointer.x * 3.8 + sculptureRig.position.x * 0.4;
    cursorLight.position.y = pointer.y * 2.6 + 1.0;

    liquidUniforms.uTime.value = t * motion;
    liquidUniforms.uPointerLocal.value.set(pointer.x * 1.8, pointer.y * 1.8, 1.35);

    drag.rx += drag.vx;
    drag.ry += drag.vy;
    drag.vx *= 0.94;
    drag.vy *= 0.94;

    const baseHeroX = vp.isCompact ? 0 : vp.heroX * (1 - scrollPose.centerMix);
    const targetX = baseHeroX + (vp.isCompact ? scrollPose.xShift * 0.25 : scrollPose.xShift);
    const baseHeroY = vp.isCompact ? vp.heroY * (1 - scrollPose.centerMix) : vp.heroY;
    const floatY = Math.sin(t * 0.9) * 0.07 * motion;

    sculptureRig.position.x += (targetX - sculptureRig.position.x) * 0.085;
    sculptureRig.position.y += (baseHeroY + scrollPose.yOffset + floatY - sculptureRig.position.y) * 0.085;
    sculptureRig.position.z += (scrollPose.zOffset - sculptureRig.position.z) * 0.085;

    const desiredScale = vp.baseScale * scrollPose.scaleMult;
    const nextScale = sculptureRig.scale.x + (desiredScale - sculptureRig.scale.x) * 0.085;
    sculptureRig.scale.setScalar(nextScale);

    sculptureRig.rotation.y = t * 0.14 * motion + scrollPose.orbitSpinY + pointer.x * 0.22 + drag.ry;
    sculptureRig.rotation.x = pointer.y * 0.16 + drag.rx + scrollPose.orbitSpinY * 0.25;

    const exp = scrollPose.ringExpand;
    vernierBezel.rotation.z -= 0.12 * dt * motion;
    vernierBezel.scale.setScalar(1 + (exp - 1) * 0.52);

    geodesicShell.rotation.y = -t * 0.09 * motion;
    geodesicShell.scale.setScalar(1 + (exp - 1) * 0.35);

    portalRings.forEach(({ mesh, spec, idx }) => {
      mesh.rotation.z += spec.speed * dt * motion;
      const s = 1 + (exp - 1) * (0.7 + idx * 0.28);
      mesh.scale.setScalar(s);
      mesh.position.z = spec.zBase + (exp - 1) * (0.4 + idx * 0.55);
    });

    droplets.forEach((d) => {
      d.pivot.rotation.z += d.speed * dt * motion;
      d.drop.position.x = d.baseR * (1 + (exp - 1) * 0.42);
      d.drop.position.y = Math.sin(t * 1.4 + d.phase) * 0.1 * motion;
    });

    const posAttr = tunnelGeo.attributes.position;
    const zStep = (0.45 * dt + currentScrollVelocity * 0.042) * motion;
    for (let i = 0; i < tunnelCount; i++) {
      let z = posAttr.getZ(i) + zStep;
      if (z > 10) z -= tunnelDepthSpan;
      else if (z < -18) z += tunnelDepthSpan;
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
    tunnelPoints.rotation.z = scrollPose.camRoll * 0.5 + pointer.x * 0.04;

    const targetFov = BASE_FOV + Math.min(Math.abs(currentScrollVelocity) * 2.1, 10.5) * motion;
    if (Math.abs(targetFov - smoothFov) > 0.02) {
      smoothFov += (targetFov - smoothFov) * 0.1;
      camera.fov = smoothFov;
      camera.updateProjectionMatrix();
    }
    currentScrollVelocity *= 0.9;

    const desiredCamZ = vp.camZ * scrollPose.camZMult;
    camera.position.z += (desiredCamZ - camera.position.z) * 0.085;
    camera.rotation.z += (scrollPose.camRoll - camera.rotation.z) * 0.08;

    silkMat.uniforms.uTime.value = t * motion;
    silkMat.uniforms.uPointer.value.set(pointer.x, pointer.y);
    silkMat.uniforms.uOpacity.value += (scrollPose.silkOpacity - silkMat.uniforms.uOpacity.value) * 0.07;

    renderer.render(scene, camera);
  }

  animate();

  return {
    scrollPose,
    setMood,
    setScrollVelocity,
  };
}
