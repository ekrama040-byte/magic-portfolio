"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface HeroOrnaments3DProps {
  isPlaying: boolean;
  magicActive: boolean;
  storyProgress: number; // 0 = Hero/Ch01 partial arc, >=0.30 = full tilted egg-oval 3D loop
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Lightweight procedural studio reflection map (replaces RoomEnvironment + PMREMGenerator)
function createStudioEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep plum studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#3b285c");
    bg.addColorStop(0.5, "#1f1530");
    bg.addColorStop(1, "#140d21");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Bright white overhead softbox strip
    const topLight = ctx.createLinearGradient(0, 20, 0, 95);
    topLight.addColorStop(0, "rgba(255, 255, 255, 0)");
    topLight.addColorStop(0.5, "rgba(255, 255, 255, 0.95)");
    topLight.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = topLight;
    ctx.fillRect(40, 20, 432, 75);

    // Violet specular glow patch (right)
    const violet = ctx.createRadialGradient(390, 110, 10, 390, 110, 120);
    violet.addColorStop(0, "rgba(196, 170, 255, 0.95)");
    violet.addColorStop(1, "rgba(196, 170, 255, 0)");
    ctx.fillStyle = violet;
    ctx.fillRect(250, 0, 262, 240);

    // Mint specular glow patch (left)
    const mint = ctx.createRadialGradient(115, 165, 10, 115, 165, 115);
    mint.addColorStop(0, "rgba(145, 255, 236, 0.9)");
    mint.addColorStop(1, "rgba(145, 255, 236, 0)");
    ctx.fillStyle = mint;
    ctx.fillRect(0, 50, 250, 206);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Custom sculpted 3D ribbon loop whose drawRange smoothly unwraps around the portrait
function createRibbonLoopGeometry(
  radius: number,
  bandWidth: number,
  thickness: number,
  segments = 144,
  profilePts = 12
) {
  const positions: number[] = [];
  const indices: number[] = [];
  const startAngle = 1.98;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const theta = startAngle - t * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const twist = Math.sin(t * Math.PI * 4) * 0.22;
    const cosTw = Math.cos(twist);
    const sinTw = Math.sin(twist);

    const cx = cosT * radius;
    const cy = sinT * radius;
    const cz = Math.sin(t * Math.PI * 2) * 0.16;

    for (let j = 0; j < profilePts; j++) {
      const phi = (j / profilePts) * Math.PI * 2;
      const localR = Math.cos(phi) * (bandWidth * 0.5);
      const localZ = Math.sin(phi) * (thickness * 0.5);

      const rx = localR * cosTw - localZ * sinTw;
      const rz = localR * sinTw + localZ * cosTw;

      positions.push(cx + cosT * rx, cy + sinT * rx, cz + rz);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < profilePts; j++) {
      const nextJ = (j + 1) % profilePts;
      const a = i * profilePts + j;
      const b = (i + 1) * profilePts + j;
      const c = (i + 1) * profilePts + nextJ;
      const d = i * profilePts + nextJ;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, segments, indicesPerSegment: profilePts * 6 };
}

export default function HeroOrnaments3D({
  isPlaying,
  magicActive,
  storyProgress,
}: HeroOrnaments3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isPlayingRef = useRef(isPlaying);
  const magicActiveRef = useRef(magicActive);
  const storyProgressRef = useRef(storyProgress);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    magicActiveRef.current = magicActive;
  }, [magicActive]);

  useEffect(() => {
    storyProgressRef.current = storyProgress;
  }, [storyProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0, 10.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const envTexture = createStudioEnvTexture();
    scene.environment = envTexture;

    const hemiLight = new THREE.HemisphereLight(0xf6eeff, 0x2a1a42, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(4, 5, 6);

    const rimLight = new THREE.DirectionalLight(0xd9c2ff, 1.6);
    rimLight.position.set(-5, 3, -3);

    const violetLight = new THREE.PointLight(0xa382ff, 18, 20);
    violetLight.position.set(3.5, 2.5, 4);

    const mintLight = new THREE.PointLight(0x7efce4, 15, 20);
    mintLight.position.set(-4, -2.5, 4);

    scene.add(hemiLight, keyLight, rimLight, violetLight, mintLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Sculpted Glossy Ribbon Loop
    const {
      geo: ribbonGeo,
      segments: ribbonSegments,
      indicesPerSegment,
    } = createRibbonLoopGeometry(2.44, 0.34, 0.09);

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ded4ff"),
      metalness: 0.28,
      roughness: 0.11,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 1.0,
      iridescenceIOR: 1.44,
      iridescenceThicknessRange: [180, 540],
      side: THREE.DoubleSide,
    });

    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(0.02, 0.02, 0.08);
    rootGroup.add(ribbonMesh);

    const createStarGeo = (R: number, c: number, depth: number) => {
      const s = new THREE.Shape();
      s.moveTo(0, R);
      s.quadraticCurveTo(c, c, R, 0);
      s.quadraticCurveTo(c, -c, 0, -R);
      s.quadraticCurveTo(-c, -c, -R, 0);
      s.quadraticCurveTo(-c, c, 0, R);

      const g = new THREE.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelThickness: depth * 1.4,
        bevelSize: depth * 0.75,
        bevelSegments: 6,
        curveSegments: 28,
      });
      g.translate(0, 0, -depth / 2);
      return g;
    };

    // 2. Top-Right Magnetic 4-Point Star + Tilted Orbit Ring
    const starRest = new THREE.Vector3(2.02, 1.38, 0.72);
    const starGroup = new THREE.Group();
    starGroup.position.copy(starRest);
    rootGroup.add(starGroup);

    const starGeo = createStarGeo(0.68, 0.14, 0.08);
    const starMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8ddff"),
      emissive: new THREE.Color("#f3ebff"),
      emissiveIntensity: 0.08,
      metalness: 0.3,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 1.0,
      iridescenceIOR: 1.5,
      iridescenceThicknessRange: [220, 600],
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starGroup.add(starMesh);

    const ringGeo = new THREE.TorusGeometry(0.64, 0.028, 20, 96);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f0e8ff"),
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.06,
      metalness: 0.42,
      roughness: 0.1,
      clearcoat: 1.0,
      iridescence: 0.9,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(1.18, 0.35, -0.25);
    starGroup.add(ringMesh);

    // 3. Smaller Bottom-Right Accent 4-Point Star
    const miniStarGeo = createStarGeo(0.32, 0.075, 0.05);
    const miniStarMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#dce8ff"),
      emissive: new THREE.Color("#d9cfff"),
      emissiveIntensity: 0.12,
      metalness: 0.25,
      roughness: 0.09,
      clearcoat: 1.0,
      iridescence: 1.0,
      iridescenceIOR: 1.4,
    });
    const miniStarMesh = new THREE.Mesh(miniStarGeo, miniStarMat);
    miniStarMesh.position.set(1.52, -2.02, 0.65);
    rootGroup.add(miniStarMesh);

    // 4. Glossy Mint Pearl Sphere (bottom-left)
    const pearlRest = new THREE.Vector3(-2.12, -1.48, 0.55);
    const pearlGeo = new THREE.SphereGeometry(0.31, 48, 48);
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#c8fff3"),
      emissive: new THREE.Color("#d9fff6"),
      emissiveIntensity: 0.05,
      metalness: 0.14,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [150, 480],
    });
    const pearlMesh = new THREE.Mesh(pearlGeo, pearlMat);
    pearlMesh.position.copy(pearlRest);
    rootGroup.add(pearlMesh);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const starPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -starRest.z);
    const pearlPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -pearlRest.z);
    const starHit = new THREE.Vector3();
    const pearlHit = new THREE.Vector3();

    const pointer = { x: 0, y: 0 };
    let starHovered = false;
    let starHoverMix = 0;
    const starTargetOffset = new THREE.Vector2(0, 0);
    const starCurrentOffset = new THREE.Vector2(0, 0);

    let pearlHovered = false;
    let pearlHoverMix = 0;
    const pearlTargetOffset = new THREE.Vector2(0, 0);
    const pearlCurrentOffset = new THREE.Vector2(0, 0);

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      const rect = container.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;

      raycaster.setFromCamera(ndc, camera);

      if (raycaster.ray.intersectPlane(starPlane, starHit)) {
        const dx = starHit.x - starRest.x;
        const dy = starHit.y - starRest.y;
        const dist = Math.hypot(dx, dy);

        if (!starHovered && dist < 0.92) starHovered = true;
        else if (starHovered && dist > 1.45) starHovered = false;

        if (starHovered) {
          const tx = dx * 0.62;
          const ty = dy * 0.62;
          const len = Math.hypot(tx, ty);
          if (len > 0.65) {
            starTargetOffset.set((tx / len) * 0.65, (ty / len) * 0.65);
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

        if (!pearlHovered && dist < 0.55) pearlHovered = true;
        else if (pearlHovered && dist > 0.9) pearlHovered = false;

        if (pearlHovered) pearlTargetOffset.set(dx * 0.45, dy * 0.45);
        else pearlTargetOffset.set(0, 0);
      }
    };

    const handleMouseLeave = () => {
      starHovered = false;
      pearlHovered = false;
      starTargetOffset.set(0, 0);
      pearlTargetOffset.set(0, 0);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    const safeRender = () => {
      if (disposed || renderer.getContext().isContextLost()) return;
      renderer.render(scene, camera);
    };

    const updateSize = () => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      safeRender();
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const sp = storyProgressRef.current;

      // Unwrap ribbon from partial Hero arc -> full closed egg-oval loop during Ch01->Ch02
      const loopClose = smoothstep(0.06, 0.28, sp);
      const visibleSegs = Math.max(
        1,
        Math.round((0.44 + loopClose * 0.56) * ribbonSegments)
      );
      ribbonGeo.setDrawRange(0, visibleSegs * indicesPerSegment);

      // Elongate subtly into the vertical egg-oval framing during Chapters 02 & 03
      ribbonMesh.scale.set(1 - loopClose * 0.11, 1 + loopClose * 0.07, 1);

      const ribbonTiltY =
        -0.22 + loopClose * 0.58 + Math.sin(elapsed * 0.55) * 0.06;
      const ribbonTiltX =
        0.14 + loopClose * 0.16 + Math.cos(elapsed * 0.5) * 0.04;
      const ribbonTiltZ = sp * 0.45 + Math.sin(elapsed * 0.65) * 0.04;

      if (!isPlayingRef.current) {
        ribbonMesh.rotation.set(ribbonTiltX, ribbonTiltY, ribbonTiltZ);
        safeRender();
        return;
      }

      const speed = magicActiveRef.current ? 1.5 : 1.0;
      elapsed += delta * speed;

      rootGroup.rotation.y += (pointer.x * 0.11 - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (-pointer.y * 0.08 - rootGroup.rotation.x) * 0.05;

      ribbonMesh.rotation.set(ribbonTiltX, ribbonTiltY, ribbonTiltZ);

      // Top-right magnetic star
      const targetStarMix = starHovered ? 1 : 0;
      starHoverMix += (targetStarMix - starHoverMix) * 0.1;
      starCurrentOffset.lerp(starTargetOffset, 0.11);

      const starFloatY =
        Math.sin(elapsed * 1.15) * 0.09 * (1 - starHoverMix * 0.6);
      starGroup.position.set(
        starRest.x + starCurrentOffset.x,
        starRest.y + starFloatY + starCurrentOffset.y,
        starRest.z + starHoverMix * 0.45
      );
      starGroup.scale.setScalar(1 + starHoverMix * 0.38);

      starMesh.rotation.y =
        Math.sin(elapsed * 0.85) * 0.35 + starCurrentOffset.x * 0.75;
      starMesh.rotation.x = -starCurrentOffset.y * 0.65;
      starMesh.rotation.z = Math.cos(elapsed * 0.65) * 0.07;

      starMat.emissiveIntensity = 0.08 + starHoverMix * 0.52;
      ringMat.emissiveIntensity = 0.06 + starHoverMix * 0.35;
      ringMesh.rotation.z = -0.25 + elapsed * (0.35 + starHoverMix * 0.4);
      ringMesh.rotation.x = 1.18 + starCurrentOffset.y * 0.4;

      // Bottom-right accent 4-point star
      miniStarMesh.rotation.z = elapsed * 0.35 + sp * 3.2;
      miniStarMesh.rotation.y = Math.sin(elapsed * 0.9) * 0.6;
      miniStarMesh.position.y = -2.02 + Math.sin(elapsed * 1.3 + 2.0) * 0.08;

      // Bottom-left mint pearl
      const targetPearlMix = pearlHovered ? 1 : 0;
      pearlHoverMix += (targetPearlMix - pearlHoverMix) * 0.1;
      pearlCurrentOffset.lerp(pearlTargetOffset, 0.12);

      pearlMesh.position.set(
        pearlRest.x + Math.cos(elapsed * 0.8) * 0.06 + pearlCurrentOffset.x,
        pearlRest.y +
          Math.sin(elapsed * 1.1 + 1.4) * 0.09 +
          pearlCurrentOffset.y,
        pearlRest.z + pearlHoverMix * 0.25
      );
      pearlMesh.scale.setScalar(1 + pearlHoverMix * 0.24);
      pearlMat.emissiveIntensity = 0.05 + pearlHoverMix * 0.28;

      safeRender();
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      ribbonGeo.dispose();
      ribbonMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      miniStarGeo.dispose();
      miniStarMat.dispose();
      pearlGeo.dispose();
      pearlMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute -inset-16 z-20"
    />
  );
}