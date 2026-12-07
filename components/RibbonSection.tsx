"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { starBus } from "./starBus";

interface RibbonSectionProps {
  isPlaying: boolean;
  reverse?: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// High-contrast studio reflection map (dark indigo base + crisp white & periwinkle softboxes)
// Matches the liquid-pearl reflections in the original RoomEnvironment without PMREM shader issues
function createPearlEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#2c2254");
    bg.addColorStop(0.45, "#4d56c4");
    bg.addColorStop(0.75, "#31245c");
    bg.addColorStop(1, "#1a1333");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Crisp top specular strip (gives bright white highlights on ribbon crests)
    const topBox = ctx.createLinearGradient(0, 14, 0, 74);
    topBox.addColorStop(0, "rgba(255,255,255,0)");
    topBox.addColorStop(0.5, "rgba(255,255,255,1)");
    topBox.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = topBox;
    ctx.fillRect(10, 14, 492, 60);

    // Secondary crisp white side panel
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillRect(210, 95, 110, 42);

    // Cool periwinkle-blue bounce light
    const blueBounce = ctx.createRadialGradient(120, 175, 12, 120, 175, 130);
    blueBounce.addColorStop(0, "rgba(130,162,255,0.95)");
    blueBounce.addColorStop(1, "rgba(130,162,255,0)");
    ctx.fillStyle = blueBounce;
    ctx.fillRect(0, 45, 260, 211);

    // Soft lilac-violet rim light
    const lilacBounce = ctx.createRadialGradient(405, 125, 12, 405, 125, 135);
    lilacBounce.addColorStop(0, "rgba(206,184,255,0.95)");
    lilacBounce.addColorStop(1, "rgba(206,184,255,0)");
    ctx.fillStyle = lilacBounce;
    ctx.fillRect(260, 0, 252, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarGeometry(isMobile: boolean) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55);
  shape.bezierCurveTo(0.09, 0.16, 0.16, 0.09, 0.55, 0);
  shape.bezierCurveTo(0.16, -0.09, 0.09, -0.16, 0, -0.55);
  shape.bezierCurveTo(-0.09, -0.16, -0.16, -0.09, -0.55, 0);
  shape.bezierCurveTo(-0.16, 0.09, -0.09, 0.16, 0, 0.55);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelSegments: isMobile ? 3 : 5,
    bevelSize: 0.055,
    bevelThickness: 0.055,
    curveSegments: isMobile ? 10 : 16,
    steps: 1,
  });
  geo.center();
  return geo;
}

export default function RibbonSection({
  isPlaying,
  reverse = false,
}: RibbonSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const [barProgress, setBarProgress] = useState(0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const track = trackRef.current;
    const host = stageRef.current;
    if (!track || !host) return;

    const dirKey = reverse ? "reverse" : "forward";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = document.createElement("canvas");
    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      const attrs: WebGLContextAttributes = { alpha: true, antialias: true };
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

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75)
    );
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.z = 11.5;

    const envTex = createPearlEnvTexture();
    scene.environment = envTex;

    // Directional contrast lighting for liquid periwinkle/white metallic sheen
    const hemi = new THREE.HemisphereLight(0xf6f2ff, 0x3b3270, 1.15);
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(3.5, 6.5, 8);
    const blueFill = new THREE.DirectionalLight(0x889eff, 1.4);
    blueFill.position.set(-5, -3, 5);
    const violetRim = new THREE.PointLight(0xb298ff, 10, 26);
    violetRim.position.set(2.5, 1.5, 6);
    scene.add(hemi, key, blueFill, violetRim);

    // Edge-to-edge wave with tight center-right loop matching the reference silhouette
    const rawPts = [
      new THREE.Vector3(-6.8, -1.05, -0.15),
      new THREE.Vector3(-4.1, 0.62, 0.4),
      new THREE.Vector3(-1.45, -0.62, -0.15),
      new THREE.Vector3(0.55, 1.38, 0.65),
      new THREE.Vector3(1.15, 0.05, 0.25),
      new THREE.Vector3(-0.05, -1.18, -0.55),
      new THREE.Vector3(-0.42, 0.22, -0.25),
      new THREE.Vector3(1.75, 0.92, 0.35),
      new THREE.Vector3(4.3, 0.68, 0.1),
      new THREE.Vector3(6.85, 0.12, -0.15),
    ];
    if (reverse) rawPts.forEach((p) => (p.x *= -1));

    const curve = new THREE.CatmullRomCurve3(rawPts, false, "catmullrom", 0.5);

    const segs = isMobile ? 160 : 280;
    const widthSteps = 5;
    const positions: number[] = [];
    const indices: number[] = [];
    const frames = curve.computeFrenetFrames(segs, false);

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = curve.getPointAt(t);
      const normal = frames.normals[i];
      const binormal = frames.binormals[i];

      // Clean blunt ribbon width (no needle taper at the ends)
      const halfW = 0.2 + 0.11 * Math.pow(Math.sin(t * Math.PI * 2.5 + 0.4), 2);
      const twist = t * Math.PI * 3.1 + 0.25;

      const dir = new THREE.Vector3()
        .addScaledVector(normal, Math.cos(twist))
        .addScaledVector(binormal, Math.sin(twist))
        .normalize();

      for (let j = 0; j <= widthSteps; j++) {
        const s = (j / widthSteps - 0.5) * 2 * halfW;
        positions.push(pt.x + dir.x * s, pt.y + dir.y * s, pt.z + dir.z * s);
        if (i < segs && j < widthSteps) {
          const a = i * (widthSteps + 1) + j;
          indices.push(
            a,
            a + widthSteps + 1,
            a + 1,
            a + 1,
            a + widthSteps + 1,
            a + widthSteps + 2
          );
        }
      }
    }

    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    ribbonGeo.setIndex(indices);
    ribbonGeo.computeVertexNormals();

    // Matches the original pearl material specs from module 94874
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8bcff,
      metalness: 0.68,
      roughness: 0.2,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 420],
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
      envMap: envTex,
      envMapIntensity: 1.75,
    });

    const ribbonGroup = new THREE.Group();
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonGroup.add(ribbonMesh);
    scene.add(ribbonGroup);

    // 3 metallic-lavender stars matching the original positions around the wave & loop
    const starGeo = createStarGeometry(isMobile);
    const accentSpecs = [
      { pos: new THREE.Vector3(-2.65, -0.95, 0.55), threshold: 0.22, scale: 0.66, color: 0xc6bcff },
      { pos: new THREE.Vector3(0.92, -0.05, 0.85), threshold: 0.52, scale: 0.78, color: 0xc9beff },
      { pos: new THREE.Vector3(2.05, 0.32, 0.72), threshold: 0.68, scale: 0.82, color: 0xc4baff },
    ];
    if (reverse) accentSpecs.forEach((s) => (s.pos.x *= -1));

    const accentMats = accentSpecs.map((spec) => {
      const m = ribbonMat.clone();
      m.color.setHex(spec.color);
      return m;
    });
    const accentMeshes = accentSpecs.map((spec, idx) => {
      const mesh = new THREE.Mesh(starGeo, accentMats[idx]);
      mesh.position.copy(spec.pos);
      mesh.scale.setScalar(0.001);
      ribbonGroup.add(mesh);
      return mesh;
    });

    let disposed = false;
    let rafId = 0;
    let lastNow = 0;
    let elapsed = 0;
    let smoothed = reduceMotion ? 1 : 0;
    const tipWorld = new THREE.Vector3();

    const readProgress = () => {
      if (reduceMotion) return 1;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      return clamp01(-rect.top / maxScroll);
    };

    const resize = () => {
      if (disposed) return;
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z =
        w < 768 ? 17.5 : Math.max(10.2, 13.0 / Math.min(camera.aspect, 1.85));
      camera.updateProjectionMatrix();
    };

    const render = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(render);
      if (document.hidden || renderer.getContext().isContextLost()) {
        lastNow = 0;
        return;
      }

      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      if (isPlayingRef.current) elapsed += dt;

      const target = readProgress();
      smoothed += (target - smoothed) * (1 - Math.exp(-11 * dt));
      if (Math.abs(target - smoothed) < 0.0005) smoothed = target;

      if (Math.abs(smoothed - progressRef.current) > 0.002) {
        progressRef.current = smoothed;
        setBarProgress(smoothed);
      }

      const drawSegs = Math.floor(segs * smoothed);
      ribbonGeo.setDrawRange(0, drawSegs * widthSteps * 6);

      // Gentle breathing tilt on the whole ribbon so it feels alive while scrolling
      if (isPlayingRef.current) {
        ribbonGroup.rotation.x = Math.sin(elapsed * 0.55) * 0.045;
        ribbonGroup.rotation.y = Math.cos(elapsed * 0.4) * 0.035;
      }

      accentMeshes.forEach((mesh, idx) => {
        const spec = accentSpecs[idx];
        const pop = clamp01((smoothed - spec.threshold) / 0.14);
        const eased = 1 - Math.pow(1 - pop, 3);
        const bob = isPlayingRef.current
          ? Math.sin(elapsed * 1.2 + idx * 1.9) * 0.07
          : 0;
        mesh.position.y = spec.pos.y + bob;
        mesh.scale.setScalar(Math.max(0.0001, spec.scale * eased));
        if (isPlayingRef.current) {
          mesh.rotation.y = 0.25 + Math.sin(elapsed * 0.65 + idx) * 0.28;
          mesh.rotation.z = -0.08 + Math.cos(elapsed * 0.45 + idx) * 0.1;
        }
      });

      // Project the ribbon's leading tip (including group rotation) into screen space
      ribbonGroup.updateWorldMatrix(true, false);
      curve.getPointAt(clamp01(smoothed), tipWorld);
      tipWorld.applyMatrix4(ribbonGroup.matrixWorld);
      tipWorld.project(camera);

      const hostRect = host.getBoundingClientRect();
      const inView = hostRect.bottom > 0 && hostRect.top < window.innerHeight;

      const guide = starBus.ribbon[dirKey];
      guide.x = hostRect.left + ((tipWorld.x + 1) / 2) * hostRect.width;
      guide.y = hostRect.top + ((1 - tipWorld.y) / 2) * hostRect.height;
      guide.active = inView;
      guide.drawing = inView && smoothed > 0.015 && smoothed < 0.985;

      renderer.render(scene, camera);
    };

    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(host);
    resize();
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      starBus.ribbon[dirKey].drawing = false;
      starBus.ribbon[dirKey].active = false;
      ribbonGeo.dispose();
      ribbonMat.dispose();
      starGeo.dispose();
      accentMats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
  }, [reverse]);

  return (
    <div
      ref={trackRef}
      data-ribbon={reverse ? "reverse" : "forward"}
      aria-hidden="true"
      className="relative h-[190vh] w-full bg-[#f7eced]"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden">
        {/* Soft blush-lavender atmosphere matching ManifestoSection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_48%,rgba(231,188,219,0.42),transparent_60%)]"
        />

        <div
          ref={stageRef}
          className="relative z-10 h-[clamp(300px,46vw,540px)] w-full"
        />

        {isPlaying && (
          <span className="pointer-events-none absolute bottom-[22%] left-1/2 z-20 flex -translate-x-1/2 items-center gap-[18px] text-[8px] tracking-[0.16em] whitespace-nowrap text-[#78638a]">
            SCROLL TO DRAW A LITTLE MAGIC
            <i className="block h-px w-[55px] bg-[#9d8cb3]/35">
              <b
                className="block h-full w-full origin-left bg-[#493be5]"
                style={{ transform: `scaleX(${barProgress})` }}
              />
            </i>
          </span>
        )}
      </div>
    </div>
  );
}