"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { starBus } from "./starBus";

interface PortraitScene3DProps {
  closedSrc: string;
  openSrc: string;
  isPlaying: boolean;
  released: boolean;
  scrollSignal: number;
  storySignal: number;
  hideLocalStar?: boolean;
  onReady?: () => void;
}

function createStudioEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#3b285c");
    bg.addColorStop(0.5, "#1f1530");
    bg.addColorStop(1, "#140d21");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const topLight = ctx.createLinearGradient(0, 18, 0, 96);
    topLight.addColorStop(0, "rgba(255,255,255,0)");
    topLight.addColorStop(0.5, "rgba(255,255,255,0.96)");
    topLight.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = topLight;
    ctx.fillRect(30, 18, 452, 78);

    const violet = ctx.createRadialGradient(390, 110, 10, 390, 110, 125);
    violet.addColorStop(0, "rgba(202,178,255,0.95)");
    violet.addColorStop(1, "rgba(202,178,255,0)");
    ctx.fillStyle = violet;
    ctx.fillRect(240, 0, 272, 240);

    const mint = ctx.createRadialGradient(115, 165, 10, 115, 165, 118);
    mint.addColorStop(0, "rgba(155,255,235,0.92)");
    mint.addColorStop(1, "rgba(155,255,235,0)");
    ctx.fillStyle = mint;
    ctx.fillRect(0, 45, 250, 211);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHeroStarGeometry(isMobile: boolean) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55);
  shape.bezierCurveTo(0.08, 0.16, 0.16, 0.08, 0.55, 0);
  shape.bezierCurveTo(0.16, -0.08, 0.08, -0.16, 0, -0.55);
  shape.bezierCurveTo(-0.08, -0.16, -0.16, -0.08, -0.55, 0);
  shape.bezierCurveTo(-0.16, 0.08, -0.08, 0.16, 0, 0.55);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelSegments: isMobile ? 3 : 5,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    curveSegments: isMobile ? 10 : 16,
  });
  geo.center();
  return geo;
}

function createEyeBlinkController(initialScrollY: number) {
  let lastY = initialScrollY;
  let anchorY = initialScrollY;
  let openStart: number | null = null;
  let blinkStart: number | null = null;
  let lastBlinkEnd = -Infinity;

  const smooth = (x: number) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };

  return (nowMs: number, scrollY: number, active: boolean) => {
    const moved = Math.abs(scrollY - lastY) > 0.5;
    lastY = scrollY;

    if (!active || scrollY < 12) {
      openStart = null;
      blinkStart = null;
      anchorY = scrollY;
      return 0;
    }

    if (openStart === null) {
      if (!moved || Math.abs(scrollY - anchorY) < 36) return 0;
      openStart = nowMs;
      lastBlinkEnd = nowMs;
      anchorY = scrollY;
    }

    if (nowMs - openStart < 240) {
      return smooth((nowMs - openStart) / 240);
    }

    if (
      moved &&
      blinkStart === null &&
      Math.abs(scrollY - anchorY) >= 220 &&
      nowMs - lastBlinkEnd >= 2600
    ) {
      blinkStart = nowMs;
      lastBlinkEnd = nowMs;
      anchorY = scrollY;
    }

    if (blinkStart !== null) {
      const dt = nowMs - blinkStart;
      if (dt < 100) return 1 - smooth(dt / 100);
      if (dt < 135) return 0;
      if (dt < 305) return smooth((dt - 135) / 170);
      blinkStart = null;
    }

    return 1;
  };
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  spin: number;
}

const SPARKLE_COLORS = ["#d8c7ff", "#b3e6db", "#ffe7a9", "#f6b8ff", "#ffffff"];
const MAX_SPARKLES = 260;

function createStarTrail() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "11",
  } as CSSStyleDeclaration);
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const sparkles: Sparkle[] = [];
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  resize();
  window.addEventListener("resize", resize);

  let lastX: number | null = null;
  let lastY: number | null = null;

  const emit = (x: number, y: number, travelling: boolean) => {
    if (lastX === null || lastY === null || !travelling) {
      lastX = x;
      lastY = y;
      return;
    }
    const dx = x - lastX;
    const dy = y - lastY;
    const dist = Math.hypot(dx, dy);
    const count = Math.min(6, Math.floor(dist / 5));
    for (let i = 0; i < count && sparkles.length < MAX_SPARKLES; i++) {
      const f = Math.random();
      sparkles.push({
        x: lastX + dx * f + (Math.random() - 0.5) * 6,
        y: lastY + dy * f + (Math.random() - 0.5) * 6,
        vx: -dx * 0.02 + (Math.random() - 0.5) * 8,
        vy: -dy * 0.02 + (Math.random() - 0.5) * 8 - 4,
        age: 0,
        life: 0.9 + Math.random() * 0.9,
        size: 1 + Math.random() * 2.2,
        color: SPARKLE_COLORS[(Math.random() * SPARKLE_COLORS.length) | 0],
        spin: Math.random() * Math.PI,
      });
    }
    lastX = x;
    lastY = y;
  };

  const step = (dt: number) => {
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "lighter";
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.age += dt;
      if (p.age >= p.life) {
        sparkles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const k = p.age / p.life;
      const alpha =
        Math.min(1, k * 8) *
        (1 - k) *
        (0.65 + 0.35 * Math.sin(p.age * 18 + p.spin));
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      const r = p.size * (1 - k * 0.4);
      if (r > 1.9) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r * 1.8);
        ctx.quadraticCurveTo(p.x, p.y, p.x + r * 1.8, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 1.8);
        ctx.quadraticCurveTo(p.x, p.y, p.x - r * 1.8, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 1.8);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    return sparkles.length > 0;
  };

  const clear = () => {
    sparkles.length = 0;
    lastX = lastY = null;
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const dispose = () => {
    window.removeEventListener("resize", resize);
    canvas.remove();
  };

  return { emit, step, clear, dispose };
}

const photoSamplingGLSL = /* glsl */ `
  uniform sampler2D uImage;
  uniform sampler2D uEyesOpen;
  uniform vec2 uClosedRes;
  uniform vec2 uOpenRes;
  uniform float uEyeOpenness;

  vec2 coverUv(vec2 uv, vec2 texRes) {
    float planeAspect = 3.3 / 4.12;
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = planeAspect < texAspect
      ? vec2(planeAspect / texAspect, 1.0)
      : vec2(1.0, texAspect / planeAspect);
    return (uv - 0.5) * scale + 0.5;
  }

  vec3 photoAt(vec2 uv) {
    vec3 closedCol = texture2D(uImage, coverUv(uv, uClosedRes)).rgb;
    vec3 openCol = texture2D(uEyesOpen, coverUv(uv, uOpenRes)).rgb;
    return mix(closedCol, openCol, uEyeOpenness);
  }
`;

export default function PortraitScene3D({
  closedSrc,
  openSrc,
  isPlaying,
  released,
  scrollSignal,
  storySignal,
  hideLocalStar = false,
  onReady,
}: PortraitScene3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  const isPlayingRef = useRef(isPlaying);
  const releasedRef = useRef(released);
  const scrollSignalRef = useRef(scrollSignal);
  const storySignalRef = useRef(storySignal);
  const hideLocalStarRef = useRef(hideLocalStar);
  const onReadyRef = useRef(onReady);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeRef.current();
  }, [isPlaying]);

  useEffect(() => {
    releasedRef.current = released;
    wakeRef.current();
  }, [released]);

  useEffect(() => {
    scrollSignalRef.current = scrollSignal;
    wakeRef.current();
  }, [scrollSignal]);

  useEffect(() => {
    storySignalRef.current = storySignal;
    wakeRef.current();
  }, [storySignal]);

  useEffect(() => {
    hideLocalStarRef.current = hideLocalStar;
    wakeRef.current();
  }, [hideLocalStar]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const portraitArea = host.parentElement;
    if (!portraitArea) return;

    const canvas = document.createElement("canvas");
    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      const attrs: WebGLContextAttributes = {
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: false,
      };
      gl =
        (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ||
        (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }

    if (!gl || gl.isContextLost()) {
      return;
    }

    let disposed = false;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: true,
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      wakeRef.current();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    camera.position.z = 7.6;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const starTrail = reduceMotion ? null : createStarTrail();
    const starWorld = new THREE.Vector3();
    const starWorldScale = new THREE.Vector3();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(20));
    let lastAreaX: number | null = null;

    const envTex = createStudioEnvTexture();
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xf6eeff, 0x26183b, 1.35);
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(4, 5, 6);
    const violetPt = new THREE.PointLight(0xa382ff, 14, 18);
    violetPt.position.set(3.2, 2.4, 4);
    const mintPt = new THREE.PointLight(0x7efce4, 12, 18);
    mintPt.position.set(-3.8, -2.2, 4);
    scene.add(hemi, key, violetPt, mintPt);

    const emptyTex1 = new THREE.Texture();
    const emptyTex2 = new THREE.Texture();
    const uniforms = {
      uImage: { value: emptyTex1 },
      uEyesOpen: { value: emptyTex2 },
      uClosedRes: { value: new THREE.Vector2(1122, 1402) },
      uOpenRes: { value: new THREE.Vector2(1122, 1402) },
      uTime: { value: 0 },
      uEyeOpenness: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uStory: { value: 0 },
      uBurst: { value: 0 },
      uPixel: { value: renderer.getPixelRatio() },
    };

    const portraitMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uTime, uHover;
        uniform vec2 uPointer;
        void main() {
          vUv = uv;
          vec3 p = position;
          float d = distance(p.xy, uPointer);
          p.z += sin(d * 9.0 - uTime * 3.0) * exp(-d * 1.6) * uHover * 0.16;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        ${photoSamplingGLSL}
        uniform float uTime, uHover, uBurst;
        uniform vec2 uPointer;
        void main() {
          vec2 p = (vUv - 0.5) * vec2(3.3, 4.12);
          float d = distance(p, uPointer);
          float wave = sin(d * 16.0 - uTime * 4.0) * exp(-d * 1.3) * uHover;
          vec2 offset = normalize(p - uPointer + 0.001) * wave * 0.012;
          vec2 uv = clamp(vUv + offset, 0.001, 0.999);

          vec3 color = photoAt(uv);
          color.r = photoAt(uv + offset * 0.65).r;
          color.b = photoAt(uv - offset * 0.65).b;

          float caustic = pow(
            max(0.0, sin(p.x * 2.2 + p.y * 4.0 + uTime * 0.5 + wave * 3.0)),
            22.0
          );
          vec3 light = mix(
            vec3(0.70, 0.56, 1.0),
            vec3(0.64, 1.0, 0.86),
            sin(p.y * 2.0 + uTime * 0.4) * 0.5 + 0.5
          );
          color += light * caustic * (0.04 + uHover * 0.36);

          float oval = pow(abs(p.x / 1.61), 2.5) + pow(abs(p.y / 2.02), 2.5);
          float mask = 1.0 - smoothstep(0.94, 1.0, oval);
          float vanish = 1.0 - smoothstep(0.04, 0.38, uBurst);

          gl_FragColor = vec4(color, mask * vanish);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const portraitGeo = new THREE.PlaneGeometry(
      3.3,
      4.12,
      isMobile ? 32 : 60,
      isMobile ? 40 : 75
    );
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.rotation.z = -0.095;
    scene.add(portraitMesh);

    const cols = isMobile ? 60 : 170;
    const rows = Math.round(1.25 * cols);
    const positions: number[] = [];
    const uvs: number[] = [];
    const seeds: number[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const v = r / (rows - 1);
        const px = (u - 0.5) * 3.3;
        const py = (v - 0.5) * 4.12;
        if (
          Math.pow(Math.abs(px / 1.61), 2.5) +
            Math.pow(Math.abs(py / 2.02), 2.5) >
          0.98
        ) {
          continue;
        }
        positions.push(px, py, 0);
        uvs.push(u, v);
        const idx = r * cols + c;
        seeds.push(
          ((73 * idx) % 997) / 997,
          ((193 * idx) % 991) / 991,
          ((317 * idx) % 983) / 983
        );
      }
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    particlesGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    particlesGeo.setAttribute(
      "aSeed",
      new THREE.Float32BufferAttribute(seeds, 3)
    );

    const particlesMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec3 aSeed;
        varying vec2 vUv;
        varying float vShine;
        uniform float uBurst, uTime, uPixel, uStory;
        uniform vec2 uPointer;

        void main() {
          vUv = uv;
          float b = uBurst;

          float theta = aSeed.x * 6.283 + b * 5.0 + uTime * 0.15;
          float phi = acos(aSeed.y * 2.0 - 1.0);
          float radius = 1.0 + aSeed.z;
          vec3 galaxy = vec3(
            cos(theta) * sin(phi) * radius,
            cos(phi) * radius * 1.05,
            sin(theta) * sin(phi) * radius
          );

          float build = smoothstep(0.08, 0.48, uStory);
          float music = smoothstep(0.55, 1.0, uStory);

          vec3 system = vec3(
            (uv.x - 0.5) * 4.25,
            (uv.y - 0.5) * 3.0,
            sin(uv.x * 18.85) * 0.22
          );
          system.x += floor(uv.x * 3.0) * 0.12 - 0.12;

          vec3 sound = vec3(
            (uv.x - 0.5) * 4.6,
            sin(uv.x * 10.0 - uTime * 0.8) * (0.25 + 0.7 * sin(uv.x * 3.14159)) + (uv.y - 0.5) * 0.6,
            cos(uv.x * 10.0 - uTime * 0.8) * 0.5 + (aSeed.z - 0.5) * 0.65
          );

          vec3 destination = mix(mix(galaxy, system, build), sound, music);
          vec3 p = mix(position, destination, b);
          p.z += sin(b * 3.14159) * aSeed.z * 3.0;
          p.xy += uPointer * b * 0.16;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = min(
            7.0,
            (1.5 + aSeed.z * b * 1.6) * uPixel * 7.0 / max(1.0, -mv.z)
          );
          vShine = aSeed.z;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        varying float vShine;
        ${photoSamplingGLSL}
        uniform float uBurst, uStory;

        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;

          vec3 c = photoAt(vUv);
          vec3 pearl = mix(vec3(0.286, 0.231, 0.898), vec3(0.72, 0.93, 0.83), vShine);
          pearl = mix(pearl, vec3(0.82, 0.58, 0.94), smoothstep(0.55, 1.0, uStory) * 0.6);
          c = mix(c, pearl, uBurst * 0.75) + uBurst * 0.12;

          float alpha = smoothstep(0.0, 0.12, uBurst) * (1.0 - smoothstep(0.22, 0.5, d));

          float structure = smoothstep(0.08, 0.48, uStory) * (1.0 - smoothstep(0.55, 1.0, uStory));
          vec2 grid = abs(fract(vUv * vec2(18.0, 12.0)) - 0.5);
          float lines = max(step(0.40, grid.x), step(0.40, grid.y));
          alpha *= mix(1.0, 0.08 + lines * 0.72, structure);

          gl_FragColor = vec4(c, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    particlesMesh.rotation.z = -0.095;
    scene.add(particlesMesh);

    const orbitsGroup = new THREE.Group();
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x9984cf,
      opacity: 0.27,
      transparent: true,
    });
    const orbitGeos: THREE.BufferGeometry[] = [];

    for (let i = 0; i < 3; i++) {
      const pts = Array.from({ length: 160 }, (_, k) => {
        const angle = (k / 159) * Math.PI * 2;
        return new THREE.Vector3(
          Math.cos(angle) * (1.94 + 0.15 * i),
          Math.sin(angle) * (2.35 + 0.04 * i),
          0.4 * Math.sin(2 * angle + i)
        );
      });
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      orbitGeos.push(g);
      const line = new THREE.Line(g, orbitMat);
      line.rotation.z = -0.2 + 0.15 * i;
      orbitsGroup.add(line);
    }
    scene.add(orbitsGroup);

    const pearlVioletMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8bcff,
      emissive: 0xf0e8ff,
      emissiveIntensity: 0.05,
      metalness: 0.68,
      roughness: 0.2,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 420],
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
      envMap: envTex,
      envMapIntensity: 1.65,
    });

    const pearlMintMat = pearlVioletMat.clone();
    pearlMintMat.color.set(0xc4eadc);
    pearlMintMat.roughness = 0.16;

    const ribbonSegs = isMobile ? 96 : 192;
    const ribbonBands = isMobile ? 5 : 8;
    const ribbonPos: number[] = [];
    const ribbonIdx: number[] = [];

    for (let i = 0; i <= ribbonSegs; i++) {
      const t = (i / ribbonSegs) * Math.PI * 2;
      const halfW = 0.13 + 0.17 * Math.pow(Math.sin(t + 0.8), 2);
      for (let j = 0; j <= ribbonBands; j++) {
        const s = (j / ribbonBands - 0.5) * halfW * 2;
        const twist = 1.5 * t + 0.4;
        ribbonPos.push(
          Math.cos(t) * (2.02 + s * Math.cos(twist)),
          Math.sin(t) * (2.27 + s * Math.cos(twist)),
          0.8 * Math.sin(t + 0.5) + s * Math.sin(twist)
        );
        if (i < ribbonSegs && j < ribbonBands) {
          const a = i * (ribbonBands + 1) + j;
          ribbonIdx.push(
            a,
            a + ribbonBands + 1,
            a + 1,
            a + 1,
            a + ribbonBands + 1,
            a + ribbonBands + 2
          );
        }
      }
    }

    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(ribbonPos, 3)
    );
    ribbonGeo.setIndex(ribbonIdx);
    ribbonGeo.computeVertexNormals();

    const ribbonMesh = new THREE.Mesh(ribbonGeo, pearlVioletMat);
    ribbonMesh.rotation.set(0.15, -0.2, -0.32);

    const starGeo = createHeroStarGeometry(isMobile);
    const starMat = pearlVioletMat.clone();
    const starScaleFactor = 5.65 / (7.6 - 0.9);
    const starBaseScale = 0.8 * starScaleFactor;
    const starRest = new THREE.Vector3(
      1.48 * starScaleFactor,
      1.4 * starScaleFactor,
      1.95
    );

    const starGroup = new THREE.Group();
    starGroup.position.copy(starRest);
    starGroup.scale.setScalar(starBaseScale);

    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.rotation.set(0.15, -0.3, -0.12);
    starGroup.add(starMesh);

    const haloGeo = new THREE.TorusGeometry(0.56, 0.022, 16, 72);
    const haloMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0e8ff,
      emissive: 0xffffff,
      emissiveIntensity: 0.08,
      metalness: 0.45,
      roughness: 0.12,
      clearcoat: 1,
      iridescence: 0.9,
      envMap: envTex,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.set(1.18, 0.32, -0.24);
    starGroup.add(haloMesh);

    const pearlRest = new THREE.Vector3(-1.7, -0.9, 0.9);
    const pearlGeo = new THREE.SphereGeometry(
      0.19,
      isMobile ? 16 : 32,
      isMobile ? 12 : 24
    );
    const pearlMesh = new THREE.Mesh(pearlGeo, pearlMintMat);
    pearlMesh.position.copy(pearlRest);

    const miniStarMesh = new THREE.Mesh(starGeo, pearlMintMat);
    miniStarMesh.scale.setScalar(0.4);
    miniStarMesh.position.set(1.6, -1.82, 0.65);

    const sculpturesGroup = new THREE.Group();
    sculpturesGroup.position.y = -0.08;
    sculpturesGroup.add(ribbonMesh, starGroup, pearlMesh, miniStarMesh);
    scene.add(sculpturesGroup);

    const loader = new THREE.TextureLoader();
    let loadedClosedTex: THREE.Texture | null = null;
    let loadedOpenTex: THREE.Texture | null = null;
    let closedLoaded = false;
    let openLoaded = false;
    let readyFired = false;

    const getSize = (tex: THREE.Texture) => {
      const img = tex.image as
        | {
            naturalWidth?: number;
            naturalHeight?: number;
            width?: number;
            height?: number;
          }
        | undefined;
      return {
        w: img?.naturalWidth || img?.width || 1122,
        h: img?.naturalHeight || img?.height || 1402,
      };
    };

    loader.load(closedSrc, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      loadedClosedTex = tex;
      closedLoaded = true;
      uniforms.uImage.value = tex;
      const { w, h } = getSize(tex);
      uniforms.uClosedRes.value.set(w, h);

      if (!openLoaded) {
        uniforms.uEyesOpen.value = tex;
        uniforms.uOpenRes.value.set(w, h);
      }
      if (!readyFired) {
        readyFired = true;
        onReadyRef.current?.();
      }
      wakeRef.current();
    });

    loader.load(
      openSrc,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        loadedOpenTex = tex;
        openLoaded = true;
        uniforms.uEyesOpen.value = tex;
        const { w, h } = getSize(tex);
        uniforms.uOpenRes.value.set(w, h);
        wakeRef.current();
      },
      undefined,
      () => {}
    );

    let targetPtrX = 0;
    let targetPtrY = 0;
    let targetHover = 0;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const starPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -starRest.z);
    const pearlPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -pearlRest.z);
    const starHit = new THREE.Vector3();
    const pearlHit = new THREE.Vector3();

    let starHovered = false;
    let starHoverMix = 0;
    const starTargetOffset = new THREE.Vector2(0, 0);
    const starCurrentOffset = new THREE.Vector2(0, 0);

    let pearlHovered = false;
    let pearlHoverMix = 0;
    const pearlTargetOffset = new THREE.Vector2(0, 0);
    const pearlCurrentOffset = new THREE.Vector2(0, 0);

    const handlePortraitMove = (e: PointerEvent) => {
      if (!isPlayingRef.current) return;
      const rect = portraitArea.getBoundingClientRect();
      targetPtrX =
        ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 3.3;
      targetPtrY =
        -4.12 * ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5);
      targetHover = 1;
      wakeRef.current();
    };

    const handlePortraitLeave = () => {
      targetPtrX = 0;
      targetPtrY = 0;
      targetHover = 0;
    };

    const handleGlobalMove = (e: PointerEvent) => {
      if (!isPlayingRef.current) return;
      const rect = host.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      if (raycaster.ray.intersectPlane(starPlane, starHit)) {
        const dx = starHit.x - starRest.x;
        const dy = starHit.y - starRest.y;
        const dist = Math.hypot(dx, dy);

        if (!starHovered && dist < 0.72) starHovered = true;
        else if (starHovered && dist > 1.15) starHovered = false;

        if (starHovered) {
          const tx = dx * 0.55;
          const ty = dy * 0.55;
          const len = Math.hypot(tx, ty);
          const maxPull = 0.48;
          if (len > maxPull) {
            starTargetOffset.set((tx / len) * maxPull, (ty / len) * maxPull);
          } else {
            starTargetOffset.set(tx, ty);
          }
        } else {
          starTargetOffset.set(0, 0);
        }
      }

      if (raycaster.ray.intersectPlane(pearlPlane, pearlHit)) {
        const dx = pearlHit.x - pearlRest.x;
        const dy = pearlHit.y - pearlRest.y;
        const dist = Math.hypot(dx, dy);

        if (!pearlHovered && dist < 0.48) pearlHovered = true;
        else if (pearlHovered && dist > 0.82) pearlHovered = false;

        if (pearlHovered) {
          pearlTargetOffset.set(dx * 0.42, dy * 0.42);
        } else {
          pearlTargetOffset.set(0, 0);
        }
      }
    };

    const handleDocLeave = () => {
      starHovered = false;
      pearlHovered = false;
      starTargetOffset.set(0, 0);
      pearlTargetOffset.set(0, 0);
    };

    portraitArea.addEventListener("pointermove", handlePortraitMove);
    portraitArea.addEventListener("pointerleave", handlePortraitLeave);
    window.addEventListener("pointermove", handleGlobalMove, { passive: true });
    document.addEventListener("mouseleave", handleDocLeave);

    const updateEyeBlink = createEyeBlinkController(window.scrollY);
    const ptrVec = new THREE.Vector2();
    let isInView = true;
    let elapsed = 0;
    let lastNow = 0;
    let rafId = 0;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (
        disposed ||
        !isInView ||
        document.hidden ||
        renderer.getContext().isContextLost()
      ) {
        lastNow = 0;
        return;
      }

      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      const paused = !isPlayingRef.current;
      if (!paused) elapsed += dt;

      const damp = 1 - Math.exp(-5 * dt);
      const targetBurst = paused
        ? Number(releasedRef.current)
        : Math.max(Number(releasedRef.current), scrollSignalRef.current);

      uniforms.uBurst.value +=
        (targetBurst - uniforms.uBurst.value) * (paused ? 1 : 0.7 * damp);
      ptrVec.set(targetPtrX, targetPtrY);
      uniforms.uPointer.value.lerp(ptrVec, damp);
      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * damp;
      uniforms.uTime.value = elapsed;

      const targetStory = paused ? 0 : storySignalRef.current;
      uniforms.uStory.value += (targetStory - uniforms.uStory.value) * damp;

      const burst = uniforms.uBurst.value;

      uniforms.uEyeOpenness.value = updateEyeBlink(
        now,
        window.scrollY,
        !paused && openLoaded && !releasedRef.current && burst < 0.04
      );

      portraitMesh.rotation.y = paused ? 0 : 0.035 * targetPtrX;
      particlesMesh.rotation.y = paused
        ? 0
        : Math.sin(0.2 * elapsed) * burst * 0.3;

      orbitsGroup.rotation.z = paused
        ? -0.1
        : -0.1 + 0.06 * Math.sin(0.2 * elapsed) + 1.5 * burst;
      orbitsGroup.scale.setScalar(1 + 0.13 * burst);

      const tAnim = paused ? 0 : elapsed;
      const drawRatio = paused
        ? 1
        : Math.min(1, 0.38 + 1.4 * scrollSignalRef.current);
      ribbonGeo.setDrawRange(
        0,
        Math.floor(ribbonSegs * drawRatio) * ribbonBands * 6
      );

      sculpturesGroup.rotation.y = 0.065 * uniforms.uPointer.value.x;
      sculpturesGroup.rotation.x = -0.04 * uniforms.uPointer.value.y;
      sculpturesGroup.scale.setScalar(0.94 - 0.02 * burst);

      ribbonMesh.rotation.z =
        -0.32 + 0.12 * Math.sin(0.24 * tAnim) + 0.25 * burst;
      ribbonMesh.rotation.y = -0.2 + 0.16 * Math.sin(0.3 * tAnim);

      starHoverMix +=
        ((starHovered && !paused ? 1 : 0) - starHoverMix) * 0.11;
      starCurrentOffset.lerp(starTargetOffset, 0.12);

      starGroup.position.set(
        starRest.x + starCurrentOffset.x,
        (1.4 + 0.11 * Math.sin(0.7 * tAnim) + 0.25 * burst) * starScaleFactor +
          starCurrentOffset.y,
        starRest.z + starHoverMix * 0.35
      );
      starGroup.scale.setScalar(starBaseScale * (1 + starHoverMix * 0.36));

      if (!paused) {
        starMesh.rotation.y += 0.008;
        haloMesh.rotation.z += 0.012;
      }
      starMesh.rotation.x = 0.15 - starCurrentOffset.y * 0.6;
      starMesh.rotation.z = -0.12 + 0.18 * Math.sin(0.4 * tAnim);
      starMat.emissiveIntensity = 0.05 + starHoverMix * 0.48;

      haloMesh.visible = !paused;
      haloMesh.rotation.x = 1.18 + starCurrentOffset.y * 0.35;
      haloMat.emissiveIntensity = 0.08 + starHoverMix * 0.35;

      pearlHoverMix +=
        ((pearlHovered && !paused ? 1 : 0) - pearlHoverMix) * 0.1;
      pearlCurrentOffset.lerp(pearlTargetOffset, 0.12);
      pearlMesh.position.set(
        pearlRest.x + pearlCurrentOffset.x,
        pearlRest.y + 0.14 * Math.sin(0.8 * tAnim + 2) + pearlCurrentOffset.y,
        pearlRest.z + pearlHoverMix * 0.2
      );
      pearlMesh.scale.setScalar(1 + pearlHoverMix * 0.22);

      miniStarMesh.rotation.set(
        0.14 * tAnim,
        0.24 * tAnim,
        0.3 + 0.12 * tAnim
      );

      const starHandedOff = hideLocalStarRef.current || starBus.hidePortraitStar;
      starGroup.visible = !starHandedOff;

      if (closedLoaded) {
        renderer.render(scene, camera);
      }

      // Compute exact world position, distance to camera, and projected pixel size
      starGroup.updateWorldMatrix(true, false);
      starGroup.getWorldPosition(starWorld);
      const distToCam = Math.max(0.1, camera.position.z - starWorld.z);
      starWorld.project(camera);
      starGroup.getWorldScale(starWorldScale);

      const hr = host.getBoundingClientRect();
      const sx = hr.left + ((starWorld.x + 1) / 2) * hr.width;
      const sy = hr.top + ((1 - starWorld.y) / 2) * hr.height;
      const projectedSize =
        (1.19 * starWorldScale.x * hr.height) / (2 * tanHalfFov * distToCam);

      starBus.portrait.x = sx;
      starBus.portrait.y = sy;
      starBus.portrait.size = projectedSize;
      starBus.portrait.visible = hr.bottom > 0 && hr.top < window.innerHeight;

      let trailAlive = false;
      if (starTrail) {
        if (paused || starHandedOff) {
          starTrail.clear();
          lastAreaX = null;
        } else {
          const areaRect = portraitArea.getBoundingClientRect();
          const areaMoved =
            lastAreaX !== null && Math.abs(areaRect.left - lastAreaX) > 0.6;
          lastAreaX = areaRect.left;

          starTrail.emit(sx, sy, areaMoved && burst < 0.5);
          trailAlive = starTrail.step(dt);
        }
      }

      const stillSettling = Math.abs(targetBurst - burst) > 0.001;
      if (!paused || stillSettling || trailAlive) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const wake = () => {
      if (!rafId && !disposed) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    wakeRef.current = wake;

    const updateSize = () => {
      if (disposed || !host) return;
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wake();
    };

    const handleVisibility = () => {
      if (!document.hidden) wake();
    };

    const intersectionObs = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      if (isInView) {
        wake();
      } else {
        starBus.portrait.visible = false;
        starTrail?.clear();
        lastAreaX = null;
      }
    });
    intersectionObs.observe(portraitArea);

    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(host);
    document.addEventListener("visibilitychange", handleVisibility);

    updateSize();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      intersectionObs.disconnect();
      resizeObs.disconnect();
      portraitArea.removeEventListener("pointermove", handlePortraitMove);
      portraitArea.removeEventListener("pointerleave", handlePortraitLeave);
      window.removeEventListener("pointermove", handleGlobalMove);
      document.removeEventListener("mouseleave", handleDocLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      emptyTex1.dispose();
      emptyTex2.dispose();
      loadedClosedTex?.dispose();
      loadedOpenTex?.dispose();
      portraitGeo.dispose();
      portraitMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      orbitMat.dispose();
      orbitGeos.forEach((g) => g.dispose());
      ribbonGeo.dispose();
      starGeo.dispose();
      haloGeo.dispose();
      pearlGeo.dispose();
      pearlVioletMat.dispose();
      pearlMintMat.dispose();
      starMat.dispose();
      haloMat.dispose();
      envTex.dispose();
      starBus.portrait.visible = false;
      starBus.hidePortraitStar = false;
      starTrail?.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [closedSrc, openSrc]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: "-23% -43%",
        pointerEvents: "none",
      }}
    />
  );
}