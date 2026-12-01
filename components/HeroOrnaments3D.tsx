"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface HeroOrnaments3DProps {
  isPlaying: boolean;
  magicActive: boolean;
}

export default function HeroOrnaments3D({
  isPlaying,
  magicActive,
}: HeroOrnaments3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isPlayingRef = useRef(isPlaying);
  const magicActiveRef = useRef(magicActive);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    magicActiveRef.current = magicActive;
  }, [magicActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    // 1. Scene, Camera, Renderer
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

    // 2. Studio Environment Map for real glossy holographic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    // 3. Violet + Mint + Crisp White Rim Lighting
    const ambient = new THREE.AmbientLight(0xd8c8ff, 0.7);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 5, 6);

    const violetLight = new THREE.PointLight(0x9b7dff, 16, 18);
    violetLight.position.set(3.5, 2.5, 4);

    const mintLight = new THREE.PointLight(0x7efce4, 14, 18);
    mintLight.position.set(-4, -2.5, 4);

    scene.add(ambient, keyLight, violetLight, mintLight);

    // Master group for gentle cursor parallax
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 4. Glossy Iridescent Ribbon Arc (sweeping around top-right rim)
    const ribbonShape = new THREE.Shape();
    const outerR = 2.68;
    const innerR = 2.34;
    const startAngle = -0.52; // ~4:30 clock position
    const endAngle = 1.98;    // ~11:30 clock position
    ribbonShape.absarc(0, 0, outerR, startAngle, endAngle, false);
    ribbonShape.absarc(0, 0, innerR, endAngle, startAngle, true);
    ribbonShape.closePath();

    const ribbonGeo = new THREE.ExtrudeGeometry(ribbonShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 72,
    });
    ribbonGeo.translate(0, 0, -0.06);

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ded4ff"),
      metalness: 0.25,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 520],
    });

    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.rotation.set(0.14, -0.22, 0);
    ribbonMesh.position.set(0.05, 0.05, 0.1);
    rootGroup.add(ribbonMesh);

    // 5. Pillowy 3D 4-Point Star + Tilted Orbit Ring (top-right)
    const starGroup = new THREE.Group();
    starGroup.position.set(2.02, 1.38, 0.72);
    rootGroup.add(starGroup);

    const starShape = new THREE.Shape();
    const R = 0.68;
    const c = 0.14;
    starShape.moveTo(0, R);
    starShape.quadraticCurveTo(c, c, R, 0);
    starShape.quadraticCurveTo(c, -c, 0, -R);
    starShape.quadraticCurveTo(-c, -c, -R, 0);
    starShape.quadraticCurveTo(-c, c, 0, R);

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.06,
      bevelSegments: 6,
      curveSegments: 32,
    });
    starGeo.translate(0, 0, -0.04);

    const starMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8ddff"),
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
      metalness: 0.45,
      roughness: 0.1,
      clearcoat: 1.0,
      iridescence: 0.9,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(1.18, 0.35, -0.25);
    starGroup.add(ringMesh);

    // 6. Glossy Mint Pearl Sphere (bottom-left)
    const pearlGeo = new THREE.SphereGeometry(0.31, 48, 48);
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#c8fff3"),
      metalness: 0.12,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [150, 480],
    });
    const pearlMesh = new THREE.Mesh(pearlGeo, pearlMat);
    pearlMesh.position.set(-2.12, -1.48, 0.55);
    rootGroup.add(pearlMesh);

    // Mouse parallax target
    const pointer = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const updateSize = () => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Render initial frame immediately
    renderer.render(scene, camera);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (!isPlayingRef.current) return;

      const speed = magicActiveRef.current ? 1.8 : 1.0;
      elapsed += delta * speed;

      // Smooth cursor parallax tilt
      rootGroup.rotation.y += (pointer.x * 0.14 - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (-pointer.y * 0.1 - rootGroup.rotation.x) * 0.05;

      // Ribbon subtle breathing sway
      ribbonMesh.rotation.z = Math.sin(elapsed * 0.7) * 0.045;
      ribbonMesh.rotation.y = -0.22 + Math.cos(elapsed * 0.6) * 0.06;

      // Star slow spin + floating bob
      starGroup.position.y = 1.38 + Math.sin(elapsed * 1.2) * 0.11;
      starMesh.rotation.y = Math.sin(elapsed * 0.9) * 0.45;
      starMesh.rotation.z = Math.cos(elapsed * 0.7) * 0.08;
      ringMesh.rotation.z = -0.25 + elapsed * 0.35;

      // Mint pearl float
      pearlMesh.position.y = -1.48 + Math.sin(elapsed * 1.1 + 1.4) * 0.1;
      pearlMesh.position.x = -2.12 + Math.cos(elapsed * 0.8) * 0.07;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      ribbonGeo.dispose();
      ribbonMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      pearlGeo.dispose();
      pearlMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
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