"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { starBus } from "./starBus";

interface StarCompanionProps {
  isPlaying: boolean;
}

interface WaypointConfig {
  selector: string;
  name: string;
  size: number;
  turn: number;
  stretch: number;
  orbit: number;
  bloom: number;
  mint: number;
}

interface WaypointNode extends WaypointConfig {
  node: HTMLElement;
}

interface Pose {
  x: number;
  y: number;
  size: number;
  turn: number;
  stretch: number;
  orbit: number;
  bloom: number;
  mint: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  turn: number;
  spin: number;
}

const WAYPOINTS: WaypointConfig[] = [
  { selector: "[data-hero]", name: "spark", size: 100, turn: -0.25, stretch: 1, orbit: 0.75, bloom: 0, mint: 0 },
  { selector: "[data-manifesto]", name: "intention", size: 65, turn: 0.4, stretch: 1, orbit: 0.08, bloom: 0, mint: 0.1 },
  { selector: '[data-ribbon="forward"]', name: "unfold", size: 80, turn: 2, stretch: 1.25, orbit: 0.15, bloom: 0.1, mint: 0.2 },
  { selector: "#work", name: "work", size: 80, turn: 3.8, stretch: 0.72, orbit: 0.65, bloom: 0.1, mint: 0.8 },
  { selector: '[data-ribbon="reverse"]', name: "flow", size: 80, turn: 6, stretch: 1.2, orbit: 0.15, bloom: 0.2, mint: 1 },
  { selector: "#about", name: "human", size: 50, turn: 7.7, stretch: 0.9, orbit: 0.1, bloom: 0, mint: 0.5 },
  { selector: "[data-capabilities]", name: "craft", size: 62, turn: 9, stretch: 1.4, orbit: 0.6, bloom: 0.3, mint: 0.25 },
  { selector: "#faq", name: "clarity", size: 52, turn: 10.6, stretch: 0.8, orbit: 0.35, bloom: 0, mint: 0 },
  { selector: "#contact", name: "magic", size: 130, turn: 12.2, stretch: 1, orbit: 0.6, bloom: 0.65, mint: 0.35 },
];

const POSE_KEYS: (keyof Pose)[] = [
  "x",
  "y",
  "size",
  "turn",
  "stretch",
  "orbit",
  "bloom",
  "mint",
];

const MINI_STAR_COLORS = [0x9873ed, 0x60ca84, 0xee8fbe, 0xefc34e];
const TRAIL_COLORS = [0x9873ed, 0x48bc97, 0xe882b2, 0xe2af36, 0x6e9ef7];

const clamp = (min: number, max: number, v: number) =>
  Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sineInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function createStudioEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#4a3372");
    bg.addColorStop(0.5, "#261a3d");
    bg.addColorStop(1, "#181029");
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

export default function StarCompanion({ isPlaying }: StarCompanionProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isPlaying) {
      starBus.hidePortraitStar = false;
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      starBus.hidePortraitStar = false;
      return;
    }

    // Safe WebGL pre-check
    const canvas = document.createElement("canvas");
    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      const attrs: WebGLContextAttributes = {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      };
      gl =
        (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ||
        (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }
    if (!gl || gl.isContextLost()) return;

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const isMobile = vw < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, vw, 0, -vh, 0.1, 2000);
    camera.position.z = 1000;

    const envTex = createStudioEnvTexture();
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xf6eeff, 0x26183b, 1.45);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(400, 500, 900);
    const violetPt = new THREE.PointLight(0xa382ff, 1.6, 0);
    violetPt.position.set(300, -200, 500);
    scene.add(hemi, key, violetPt);

    // Main 4-point star geometry & iridescent pearl material
    const starShape = new THREE.Shape();
    starShape.moveTo(0, 0.55);
    starShape.bezierCurveTo(0.09, 0.16, 0.16, 0.09, 0.55, 0);
    starShape.bezierCurveTo(0.16, -0.09, 0.09, -0.16, 0, -0.55);
    starShape.bezierCurveTo(-0.09, -0.16, -0.16, -0.09, -0.55, 0);
    starShape.bezierCurveTo(-0.16, 0.09, -0.09, 0.16, 0, 0.55);

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: isMobile ? 3 : 4,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      curveSegments: isMobile ? 10 : 16,
      steps: 1,
    });
    starGeo.center();

    const starMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9b7ff,
      metalness: 0.62,
      roughness: 0.2,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 420],
      envMap: envTex,
      envMapIntensity: 1.65,
      side: THREE.DoubleSide,
    });
    const mintColor = new THREE.Color(0xbce7d6);
    const violetColor = new THREE.Color(0xc9b7ff);

    const starMesh = new THREE.Mesh(starGeo, starMat);
    const group = new THREE.Group();
    group.add(starMesh);
    scene.add(group);

    // Dynamic twisted orbital ribbon around the star
    const segs = isMobile ? 64 : 96;
    const orbitPositions = new Float32Array((segs + 1) * 6);
    const orbitIndices: number[] = [];
    for (let i = 0; i < segs; i++) {
      const a = 2 * i;
      orbitIndices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const orbitGeo = new THREE.BufferGeometry();
    orbitGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(orbitPositions, 3)
    );
    orbitGeo.setIndex(orbitIndices);
    const orbitMesh = new THREE.Mesh(orbitGeo, starMat);
    group.add(orbitMesh);

    // 4 colored orbiting mini-stars (bloom in later sections)
    const miniMats = MINI_STAR_COLORS.map((hex) => {
      const m = starMat.clone();
      m.color.setHex(hex);
      m.emissive.setHex(hex);
      m.emissiveIntensity = 0.12;
      m.metalness = 0.25;
      m.roughness = 0.3;
      m.iridescence = 0.3;
      m.envMapIntensity = 0.7;
      return m;
    });
    const miniStars = miniMats.map((m) => {
      const mesh = new THREE.Mesh(starGeo, m);
      group.add(mesh);
      return mesh;
    });

    // Instanced 4-point sparkle trail
    const trailCount = isMobile ? 56 : 96;
    const trailGeo = new THREE.ShapeGeometry(starShape, 8);
    const trailOpacityAttr = new THREE.InstancedBufferAttribute(
      new Float32Array(trailCount),
      1
    );
    trailGeo.setAttribute("aOpacity", trailOpacityAttr);

    const trailMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: /* glsl */ `
        attribute float aOpacity;
        varying float vOpacity;
        varying vec3 vColor;
        void main() {
          vOpacity = aOpacity;
          vColor = instanceColor;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vOpacity;
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, vOpacity);
          #include <colorspace_fragment>
        }
      `,
    });

    const trailMesh = new THREE.InstancedMesh(trailGeo, trailMat, trailCount);
    trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    trailMesh.frustumCulled = false;
    trailMesh.renderOrder = -1;

    const dummy = new THREE.Object3D();
    const particles: TrailParticle[] = Array.from(
      { length: trailCount },
      (_, idx) => {
        trailMesh.setColorAt(
          idx,
          new THREE.Color(TRAIL_COLORS[idx % TRAIL_COLORS.length])
        );
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        trailMesh.setMatrixAt(idx, dummy.matrix);
        return {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          age: 10,
          life: 1,
          size: 0,
          turn: 0,
          spin: 0,
        };
      }
    );
    if (trailMesh.instanceColor) trailMesh.instanceColor.needsUpdate = true;
    scene.add(trailMesh);

    let nextParticle = 0;
    let prevTrailX = 0;
    let prevTrailY = 0;
    let trailInit = false;
    let distAccum = 0;

    const spawnSparkle = (x: number, y: number, dx: number, dy: number) => {
      const p = particles[nextParticle];
      nextParticle = (nextParticle + 1) % trailCount;
      p.x = x + (Math.random() - 0.5) * 9;
      p.y = y + (Math.random() - 0.5) * 9;
      p.vx = (Math.random() - 0.5) * 26 - 0.12 * dx;
      p.vy = (Math.random() - 0.5) * 20 - 0.12 * dy;
      p.age = 0;
      p.life = 1.1 + 0.85 * Math.random();
      p.size = 5 + 7 * Math.random();
      p.turn = Math.random() * Math.PI;
      p.spin = (Math.random() - 0.5) * 2;
    };

    const collectWaypoints = (): WaypointNode[] =>
      WAYPOINTS.flatMap((wp) => {
        const node = document.querySelector<HTMLElement>(wp.selector);
        return node ? [{ ...wp, node }] : [];
      });

    let waypoints = collectWaypoints();

    const pointer = { x: 0, y: 0, clientX: -1000, clientY: -1000 };
    let hoverMix = 0;
    let tiltY = 0;
    let tiltX = 0;
    let spinImpulse = 0;
    let wasHovered = false;
    let isDrawing = false;
    let needsSample = true;
    let disposed = false;
    let rafId = 0;
    let lastNow = 0;
    let activeUntil = 0;
    let firstFrame = true;

    let targetPose: Pose = {
      x: 0.91 * vw,
      y: 0.36 * vh,
      size: 100,
      turn: 0,
      stretch: 1,
      orbit: 0.75,
      bloom: 0,
      mint: 0,
    };
    let curPose: Pose = { ...targetPose };

    const computeWaypointPose = (wp: WaypointNode): Pose => {
      const mobile = vw < 768;
      const rect = wp.node.getBoundingClientRect();
      const anchor = wp.node.querySelector<HTMLElement>("[data-journey-anchor]");

      let x = vw * (mobile ? 0.91 : 0.95);
      let y = clamp(mobile ? 125 : 145, vh - 110, rect.top + 0.27 * vh);
      let size = mobile ? 0.55 * wp.size : wp.size;

      if (wp.name === "spark") {
        x = vw * (mobile ? 0.87 : 0.91);
        y = vh * (mobile ? 0.52 : 0.36);
        size = mobile ? 45 : 100;

        if (starBus.portrait.visible) {
          x = starBus.portrait.x;
          y = starBus.portrait.y;
          if (starBus.portrait.size) {
            size = Math.min(mobile ? 65 : 130, starBus.portrait.size);
          }
        }
      } else if (anchor) {
        const aRect = anchor.getBoundingClientRect();
        x = aRect.left + aRect.width / 2;
        y = aRect.top + aRect.height / 2;
        size = Math.max(mobile ? 26 : 36, Math.min(wp.size, aRect.width || wp.size));
      }

      const ribbonDir = wp.node.getAttribute("data-ribbon");
      if (ribbonDir === "forward" || ribbonDir === "reverse") {
        const rGuide = starBus.ribbon[ribbonDir];
        if (rGuide?.active) {
          x = rGuide.x;
          y = rGuide.y;
          size = mobile ? 44 : 80;
        }
      }

      const pad = 0.65 * size * (1 + 0.5 * wp.bloom);
      return {
        x: clamp(pad + 10, vw - pad - 10, x),
        y: clamp((mobile ? 78 : 86) + pad + 12, vh - 90 - pad, y),
        size,
        turn: wp.turn,
        stretch: wp.stretch,
        orbit: wp.orbit,
        bloom: wp.bloom,
        mint: wp.mint,
      };
    };

    const sampleScrollPose = () => {
      if (!waypoints.length) waypoints = collectWaypoints();
      if (!waypoints.length) return;

      let blended = computeWaypointPose(waypoints[0]);
      let chapter = waypoints[0].name;

      for (const wp of waypoints.slice(1)) {
        const top = wp.node.getBoundingClientRect().top;
        const isRibbon = wp.node.hasAttribute("data-ribbon");
        const startY = vh * (isRibbon ? 0.65 : 0.88);
        const span = vh * (isRibbon ? 0.42 : 0.5);

        if (top > startY) break;

        const t = sineInOut(clamp(0, 1, (startY - top) / span));
        const nextPose = computeWaypointPose(wp);
        for (const key of POSE_KEYS) {
          blended[key] = lerp(blended[key], nextPose[key], t);
        }
        if (t > 0.5) chapter = wp.name;
      }

      // Lock star directly onto the active ribbon tip while it is drawing
      isDrawing = false;
      for (const wp of waypoints) {
        const ribbonDir = wp.node.getAttribute("data-ribbon");
        if (ribbonDir === "forward" || ribbonDir === "reverse") {
          const rGuide = starBus.ribbon[ribbonDir];
          if (rGuide?.drawing) {
            Object.assign(blended, computeWaypointPose(wp), {
              x: rGuide.x,
              y: rGuide.y,
              orbit: 0,
              bloom: 0.12,
            });
            chapter = wp.name;
            isDrawing = true;
            break;
          }
        }
      }

      targetPose = blended;
      host.dataset.chapter = chapter;
      host.dataset.drawing = String(isDrawing);

      if (firstFrame) {
        curPose = { ...targetPose };
        firstFrame = false;
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden || renderer.getContext().isContextLost()) {
        lastNow = 0;
        return;
      }

      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      if (needsSample ||now < activeUntil ||isDrawing ||
         host.dataset.chapter === "spark" ||
         host.dataset.chapter === "unfold" ||
         host.dataset.chapter === "work" ||
         host.dataset.chapter === "flow" ||
         host.dataset.chapter === "human" ||
         host.dataset.chapter === "craft" ||
         host.dataset.chapter === "clarity" ||
         host.dataset.chapter === "magic"
      ) {
       sampleScrollPose();
       needsSample = false;
     }

      const damp = 1 - Math.exp(-dt * (isDrawing ? 45 : 12));
      for (const key of POSE_KEYS) {
        curPose[key] += (targetPose[key] - curPose[key]) * damp;
      }
      if (isDrawing) {
        curPose.x = targetPose.x;
        curPose.y = targetPose.y;
      }

      // Hover detection & 90-degree spin impulse
      const dxPtr = pointer.clientX - curPose.x;
      const dyPtr = pointer.clientY - curPose.y;
      const hovered = Math.hypot(dxPtr, dyPtr) < 0.85 * curPose.size;

      if (hovered && !wasHovered) spinImpulse += 0.5 * Math.PI;
      wasHovered = hovered;

      hoverMix += ((hovered ? 1 : 0) - hoverMix) * (1 - Math.exp(-8 * dt));
      tiltY +=
        ((hovered ? clamp(-1, 1, dyPtr / curPose.size) : 0) - tiltY) *
        (1 - Math.exp(-10 * dt));
      tiltX +=
        ((hovered ? clamp(-1, 1, dxPtr / curPose.size) : 0) - tiltX) *
        (1 - Math.exp(-10 * dt));
      starMesh.rotation.z +=
        (curPose.turn + spinImpulse - starMesh.rotation.z) *
        (1 - Math.exp(-6 * dt));

      const bob = isDrawing ? 0 : 2 * Math.sin(0.00065 * now);
      group.position.set(
        curPose.x + (isDrawing ? 0 : 9 * tiltX),
        -curPose.y - bob + (isDrawing ? 0 : 7 * tiltY),
        0
      );
      group.scale.setScalar((curPose.size / 1.2) * (1 + 0.16 * hoverMix));

      starMesh.scale.set(1 / Math.sqrt(curPose.stretch), curPose.stretch, 1);
      starMesh.rotation.x = 0.16 + 0.12 * pointer.y + 0.55 * tiltY;
      starMesh.rotation.y = 0.25 + 0.22 * pointer.x + 0.7 * tiltX;

      starMat.color.copy(violetColor).lerp(mintColor, curPose.mint);
      starMat.emissive.setHex(0x8962db);
      starMat.emissiveIntensity = 0.22 * hoverMix + (isDrawing ? 0.08 : 0);

      // Update dynamic twisted orbital ribbon geometry
      for (let i = 0; i <= segs; i++) {
        const angle = (i / segs) * Math.PI * 2;
        const rx = 0.85 + 0.12 * Math.sin(2 * angle + curPose.turn) * curPose.bloom;
        for (let j = 0; j < 2; j++) {
          const offset = (j - 0.5) * 0.09;
          const twist = 1.5 * angle + 0.35 * curPose.turn;
          const idx = (2 * i + j) * 3;
          orbitPositions[idx] = Math.cos(angle) * (rx + offset * Math.cos(twist));
          orbitPositions[idx + 1] =
            Math.sin(angle) * (0.62 + offset * Math.cos(twist));
          orbitPositions[idx + 2] =
            0.32 * Math.sin(angle) + offset * Math.sin(twist);
        }
      }
      orbitGeo.attributes.position.needsUpdate = true;
      orbitGeo.computeVertexNormals();
      orbitMesh.scale.setScalar(curPose.orbit * (1 + 0.25 * hoverMix));
      orbitMesh.rotation.set(
        0.25 + 0.3 * tiltY,
        0.3 + 0.3 * tiltX,
        0.45 * curPose.turn + 0.4 * hoverMix
      );

      // Update 4 blooming mini-stars
      miniStars.forEach((mesh, idx) => {
        const a = idx * Math.PI * 0.5 + 0.5 * curPose.turn;
        const rad = 0.5 + 0.85 * curPose.bloom;
        mesh.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0.15);
        mesh.scale.setScalar(0.025 + 0.12 * curPose.bloom);
        mesh.rotation.z = -curPose.turn + 0.6 * idx;
      });

      // Emit sparkle trail along travelled screen path
      if (!trailInit) {
        prevTrailX = curPose.x;
        prevTrailY = curPose.y;
        trailInit = true;
      }
      const moveX = curPose.x - prevTrailX;
      const moveY = curPose.y - prevTrailY;
      const stepDist = Math.hypot(moveX, moveY);

      if (stepDist > 1 && stepDist < 0.7 * Math.max(vw, vh)) {
        distAccum += stepDist;
        const emitCount = Math.min(12, Math.floor(distAccum / 9));
        for (let i = 0; i < emitCount; i++) {
          const frac = (i + 0.5) / Math.max(emitCount, 1);
          spawnSparkle(
            prevTrailX + moveX * frac,
            prevTrailY + moveY * frac,
            moveX,
            moveY
          );
        }
        if (emitCount) distAccum %= 9;
      }
      prevTrailX = curPose.x;
      prevTrailY = curPose.y;

      // Advance instanced sparkles
      particles.forEach((p, idx) => {
        p.age += dt;
        const prog = Math.min(1, p.age / p.life);
        const alive = prog < 1;
        if (alive) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 12 * dt;
        }
        const alpha = alive ? Math.pow(1 - prog, 1.3) : 0;
        trailOpacityAttr.setX(idx, 0.9 * alpha);
        dummy.position.set(p.x, -p.y, -35);
        dummy.rotation.z = p.turn + p.age * p.spin;
        dummy.scale.setScalar(alive ? p.size * (0.65 + 0.35 * alpha) : 0);
        dummy.updateMatrix();
        trailMesh.setMatrixAt(idx, dummy.matrix);
      });
      trailMesh.instanceMatrix.needsUpdate = true;
      trailOpacityAttr.needsUpdate = true;

      // Take ownership from PortraitScene3D once we're rendering
      starBus.hidePortraitStar = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(render);
    };

    const wake = () => {
      if (!rafId && !disposed && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleScroll = () => {
      needsSample = true;
      activeUntil = performance.now() + 1200;
      wake();
    };

    const handleResize = () => {
      trailInit = false;
      distAccum = 0;
      vw = window.innerWidth;
      vh = window.innerHeight;
      renderer.setSize(vw, vh);
      camera.right = vw;
      camera.bottom = -vh;
      camera.updateProjectionMatrix();
      waypoints = collectWaypoints();
      needsSample = true;
      wake();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX / Math.max(1, vw) - 0.5;
      pointer.y = e.clientY / Math.max(1, vh) - 0.5;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
    };

    const handlePointerLeave = () => {
      pointer.clientX = -1000;
      pointer.clientY = -1000;
    };

    const handleVisibility = () => {
      lastNow = 0;
      wake();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);

    handleResize();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave
      );
      starBus.hidePortraitStar = false;
      trailGeo.dispose();
      trailMat.dispose();
      starGeo.dispose();
      orbitGeo.dispose();
      starMat.dispose();
      miniMats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
  }, [isPlaying]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-scroll-companion="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    />
  );
}