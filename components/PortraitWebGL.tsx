"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface PortraitWebGLProps {
  src: string;
  isPlaying: boolean;
  magicBurstKey: number;
  magicActive: boolean;
  onPortraitClick?: () => void;
}

const MAX_RIPPLES = 16;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uMagic;
  uniform vec4 uRipples[${MAX_RIPPLES}];

  varying vec2 vUv;

  vec2 getCoverUv(vec2 uv, vec2 planeRes, vec2 texRes) {
    float rs = planeRes.x / max(planeRes.y, 1.0);
    float ri = texRes.x / max(texRes.y, 1.0);
    vec2 newSize = rs < ri
      ? vec2(texRes.x * planeRes.y / max(texRes.y, 1.0), planeRes.y)
      : vec2(planeRes.x, texRes.y * planeRes.x / max(texRes.x, 1.0));
    vec2 offset = (rs < ri
      ? vec2((newSize.x - planeRes.x) * 0.5, 0.0)
      : vec2(0.0, (newSize.y - planeRes.y) * 0.5)) / max(newSize, vec2(1.0));
    return uv * planeRes / max(newSize, vec2(1.0)) + offset;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 totalOffset = vec2(0.0);
    float ringHighlight = 0.0;

    // 1. Crisp concentric circular ripples trailing cursor hover & clicks
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      float age = uTime - rp.z;
      if (age > 0.0 && age < 2.1 && rp.w > 0.001) {
        vec2 diff = uv - rp.xy;
        diff.x *= aspect;
        float dist = length(diff);
        vec2 dir = dist > 0.0001 ? diff / dist : vec2(0.0);
        dir.x /= aspect;

        float radius = age * 0.34;
        // Thin Gaussian band creates clean, distinct circular rings
        float envelope = exp(-pow((dist - radius) * 24.0, 2.0));
        float wave = sin((dist - radius) * 75.0) * envelope;
        float decay = exp(-age * 1.65) * rp.w;

        totalOffset += dir * wave * 0.022 * decay;

        // Luminous glass ring crest
        float crest = smoothstep(0.35, 0.95, abs(wave)) * decay;
        ringHighlight += crest;
      }
    }

    // 2. Subtle local refraction bubble directly beneath the cursor
    vec2 mDiff = uv - uMouse;
    mDiff.x *= aspect;
    float mDist = length(mDiff);
    float mEnvelope = exp(-pow(mDist * 7.5, 2.0)) * uHover;
    vec2 mDir = mDist > 0.0001 ? mDiff / mDist : vec2(0.0);
    mDir.x /= aspect;
    totalOffset += mDir * sin(mDist * 45.0 - uTime * 6.0) * 0.009 * mEnvelope;

    // 3. Soft liquid-aurora drift when "Release the magic" is toggled on
    float aurora = sin(uv.y * 11.0 + uTime * 1.8) * cos(uv.x * 9.0 - uTime * 1.4);
    totalOffset += vec2(aurora * 0.007, aurora * 0.004) * uMagic;

    // Sample portrait with clean chromatic edge shift only along active ripples
    vec2 baseUv = getCoverUv(uv + totalOffset, uResolution, uImageRes);
    float chroma = length(totalOffset) * 1.15;

    float r = texture2D(uTexture, baseUv + vec2(chroma, chroma * 0.25)).r;
    float g = texture2D(uTexture, baseUv).g;
    float b = texture2D(uTexture, baseUv - vec2(chroma * 0.85, -chroma * 0.35)).b;
    vec3 color = vec3(r, g, b);

    // Subtle pearlescent violet/mint rim sheen on the concentric ripple rings
    vec3 shimmer = mix(
      vec3(0.76, 0.68, 1.0),
      vec3(0.65, 0.98, 0.90),
      0.5 + 0.5 * sin((uv.x + uv.y) * 9.0 + uTime * 2.2)
    );
    color += shimmer * ringHighlight * 0.26;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function PortraitWebGL({
  src,
  isPlaying,
  magicBurstKey,
  magicActive,
  onPortraitClick,
}: PortraitWebGLProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rippleIndexRef = useRef(0);
  const lastSpawnRef = useRef({ x: -10, y: -10, time: -10 });

  const uniformsRef = useRef<{
    uTexture: { value: THREE.Texture | null };
    uResolution: { value: THREE.Vector2 };
    uImageRes: { value: THREE.Vector2 };
    uTime: { value: number };
    uMouse: { value: THREE.Vector2 };
    uHover: { value: number };
    uMagic: { value: number };
    uRipples: { value: THREE.Vector4[] };
  } | null>(null);

  const targetHoverRef = useRef(0);
  const targetMagicRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const onClickRef = useRef(onPortraitClick);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    targetMagicRef.current = magicActive ? 1 : 0;
  }, [magicActive]);

  useEffect(() => {
    onClickRef.current = onPortraitClick;
  }, [onPortraitClick]);

  useEffect(() => {
    if (!magicBurstKey || !uniformsRef.current || !isPlayingRef.current) return;
    const u = uniformsRef.current;
    const idx = rippleIndexRef.current % MAX_RIPPLES;
    u.uRipples.value[idx].set(0.5, 0.5, u.uTime.value, 1.5);
    rippleIndexRef.current += 1;
  }, [magicBurstKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const initWidth = Math.max(1, container.clientWidth);
    const initHeight = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const ripples = Array.from(
      { length: MAX_RIPPLES },
      () => new THREE.Vector4(-10, -10, -100, 0)
    );

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uResolution: { value: new THREE.Vector2(initWidth, initHeight) },
      uImageRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uMagic: { value: 0 },
      uRipples: { value: ripples },
    };
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    loader.load(src, (texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }

      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      uniforms.uTexture.value = texture;

      const img = texture.image as
        | { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number }
        | undefined;
      uniforms.uImageRes.value.set(
        img?.naturalWidth || img?.width || 1000,
        img?.naturalHeight || img?.height || 1000
      );

      renderer.render(scene, camera);
    });

    const spawnRipple = (uvX: number, uvY: number, strength = 1.0) => {
      const idx = rippleIndexRef.current % MAX_RIPPLES;
      uniforms.uRipples.value[idx].set(uvX, uvY, uniforms.uTime.value, strength);
      rippleIndexRef.current += 1;
    };

    const getLocalUv = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const y = 1.0 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      return { x, y };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPlayingRef.current) return;
      const { x, y } = getLocalUv(e);
      uniforms.uMouse.value.set(x, y);
      targetHoverRef.current = 1;

      const dx = x - lastSpawnRef.current.x;
      const dy = y - lastSpawnRef.current.y;
      const dt = uniforms.uTime.value - lastSpawnRef.current.time;

      if (Math.hypot(dx, dy) > 0.055 || dt > 0.28) {
        spawnRipple(x, y, 0.9);
        lastSpawnRef.current = { x, y, time: uniforms.uTime.value };
      }
    };

    const handleMouseLeave = () => {
      targetHoverRef.current = 0;
    };

    const handleClick = (e: MouseEvent) => {
      if (!isPlayingRef.current) return;
      const { x, y } = getLocalUv(e);
      spawnRipple(x, y, 1.7);
      onClickRef.current?.();
    };

    const updateSize = () => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      if (uniforms.uTexture.value) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);
    container.addEventListener("click", handleClick);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (!isPlayingRef.current) return;

      uniforms.uTime.value += delta;
      uniforms.uHover.value += (targetHoverRef.current - uniforms.uHover.value) * 0.08;
      uniforms.uMagic.value += (targetMagicRef.current - uniforms.uMagic.value) * 0.06;

      if (uniforms.uTexture.value) {
        renderer.render(scene, camera);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      container.removeEventListener("click", handleClick);
      geometry.dispose();
      material.dispose();
      uniforms.uTexture.value?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      data-cursor="release"
      className="relative h-full w-full cursor-pointer overflow-hidden rounded-full"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Maryl Gonzalez, illuminated by violet and mint reflections"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          isPlaying ? "opacity-0" : "opacity-100 z-10"
        }`}
      />
    </div>
  );
}