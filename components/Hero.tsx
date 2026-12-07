// "use client";

// import { useEffect, useRef, useState } from "react";
// import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
// import PortraitWebGL from "./PortraitWebGL";
// import MagicText from "./MagicText";
// import HeroOrnaments3D from "./HeroOrnaments3D";

// interface HeroProps {
//   isPlaying: boolean;
// }

// const CHAPTERS = [
//   {
//     num: "01",
//     label: "THE HUMAN · IT STARTED AT FOURTEEN",
//     titleTop: "Human by",
//     titleItalic: "design.",
//     body: "I built my first websites at fourteen, captivated by the magic of Flash sites and their incredible effects. They sparked a curiosity I still follow today: what happens when technology meets creativity?",
//   },
//   {
//     num: "02",
//     label: "THE BUILDER · PROFESSIONAL WEB WORK SINCE 2013",
//     titleTop: "Magic by",
//     titleItalic: "code.",
//     body: "13+ years shaping digital experiences. Today, I connect product design, AI, and creative development—from GardenSage and Plant Manager to the companies I’ve helped build.",
//   },
//   {
//     num: "03",
//     label: "THE CREATOR · LATTIA MEDIA & LATTIA MUSIC",
//     titleTop: "More than",
//     titleItalic: "pixels.",
//     body: "I make documentaries and compose original music as an independent amateur producer and singer. Story, rhythm, and emotion find their way into everything I create.",
//     cta: "Explore what I make",
//   },
// ];

// const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// const smoothstep = (edge0: number, edge1: number, x: number) => {
//   const t = clamp01((x - edge0) / (edge1 - edge0));
//   return t * t * (3 - 2 * t);
// };

// export default function Hero({ isPlaying }: HeroProps) {
//   const trackRef = useRef<HTMLDivElement>(null);
//   const [scrollProgress, setScrollProgress] = useState(0);
//   const [magicActive, setMagicActive] = useState(false);
//   const [magicBurstKey, setMagicBurstKey] = useState(0);

//   const handleReleaseMagic = () => {
//     setMagicActive((prev) => !prev);
//     setMagicBurstKey((k) => k + 1);
//   };

//   // Smoothly damped scroll progress across the pinned 420vh Hero + Story track
//   useEffect(() => {
//     let target = 0;
//     let current = 0;
//     let rafId = 0;

//     const readScroll = () => {
//       const el = trackRef.current;
//       if (!el) return;
//       const rect = el.getBoundingClientRect();
//       const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
//       target = clamp01(-rect.top / maxScroll);
//     };

//     const tick = () => {
//       readScroll();
//       const diff = target - current;
//       if (Math.abs(diff) > 0.0004) {
//         current += diff * 0.085;
//         setScrollProgress(current);
//       } else if (current !== target) {
//         current = target;
//         setScrollProgress(current);
//       }
//       rafId = requestAnimationFrame(tick);
//     };

//     readScroll();
//     current = target;
//     setScrollProgress(current);
//     rafId = requestAnimationFrame(tick);

//     return () => cancelAnimationFrame(rafId);
//   }, []);

//   const p = scrollProgress;

//   // --- Timeline Mapping ---
//   // 0.00 -> 0.18: Hero copy fades out & lifts slightly
//   const heroOpacity = 1 - smoothstep(0.03, 0.17, p);
//   const heroShiftY = smoothstep(0.03, 0.18, p) * -28;

//   // 0.04 -> 0.28: Portrait glides from right (0) to left (1)
//   const slide = smoothstep(0.04, 0.28, p);

//   // Portrait edge pills fade out quickly once scroll starts
//   const badgeOpacity = 1 - smoothstep(0.02, 0.1, p);

//   // Story chapter opacities (01, 02, 03)
//   const ch0 =
//     smoothstep(0.24, 0.34, p) * (1 - smoothstep(0.5, 0.58, p));
//   const ch1 =
//     smoothstep(0.56, 0.65, p) * (1 - smoothstep(0.76, 0.83, p));
//   const ch2 = smoothstep(0.81, 0.89, p);
//   const chapterOpacities = [ch0, ch1, ch2];

//   const activeChapter = p < 0.56 ? 0 : p < 0.8 ? 1 : 2;
//   const storyTrackOpacity = smoothstep(0.26, 0.36, p);

//   // Eye reveal (0 = closed profile.png, 1 = open profile_1.png):
//   // - Opens as you scroll out of Hero (0.04 -> 0.15)
//   // - Closes briefly then re-opens during Chapter 01->02 and 02->03 transitions
//   // - In Hero resting state, follows manual "Release the magic" toggle
//   let scrollEyeReveal = smoothstep(0.04, 0.15, p);
//   const blink1 =
//     smoothstep(0.5, 0.55, p) * (1 - smoothstep(0.57, 0.63, p));
//   const blink2 =
//     smoothstep(0.76, 0.8, p) * (1 - smoothstep(0.82, 0.87, p));
//   scrollEyeReveal = clamp01(scrollEyeReveal - Math.max(blink1, blink2) * 0.95);

//   const revealAmount = p < 0.04 ? (magicActive ? 1 : 0) : scrollEyeReveal;

//   return (
//     <div ref={trackRef} id="top" className="relative h-[420vh]">
//       {/* Sticky full-viewport stage that stays pinned while scrolling through chapters */}
//       <section className="sticky top-0 h-screen w-full overflow-hidden">
//         {/* Ambient violet & mint halo that glides along behind the portrait */}
//         <div
//           className="pointer-events-none absolute top-1/2 -z-10 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[135px] transition-colors duration-700"
//           style={{
//             left: `${74 - slide * 47}%`,
//             background:
//               revealAmount > 0.5
//                 ? "radial-gradient(circle, rgba(167,139,250,0.62) 0%, rgba(94,234,212,0.4) 55%, transparent 75%)"
//                 : "radial-gradient(circle, rgba(139,92,246,0.38) 0%, rgba(45,212,191,0.18) 60%, transparent 75%)",
//           }}
//         />

//         <div className="relative mx-auto h-full max-w-[1440px] px-6 md:px-12">
//           {/* HERO LEFT COLUMN (fades out as portrait glides left) */}
//           <div
//             className="absolute inset-y-0 left-6 right-6 z-20 flex flex-col justify-center pt-16 md:left-12 md:right-auto md:w-[54%]"
//             style={{
//               opacity: heroOpacity,
//               transform: `translate3d(0, ${heroShiftY}px, 0)`,
//               pointerEvents: heroOpacity > 0.15 ? "auto" : "none",
//             }}
//           >
//             <div className="mb-8 flex items-center gap-3 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
//               <span className="h-1.5 w-1.5 rounded-full bg-[#6155f5] shadow-[0_0_8px_#6155f5]" />
//               <span>Maryl Gonzalez</span>
//               <span className="inline-block h-px w-4 bg-white/25" />
//               <span>Design Technologist</span>
//             </div>

//             <h1 className="font-magic text-[clamp(3.1rem,6.5vw,6rem)] leading-[0.98] font-bold tracking-[-0.025em]">
//               <span className="block text-[#f5f0fa]">Thoughtful</span>
//               <span className="block text-[#f5f0fa]">by design.</span>
//               <span className="mt-1 block pl-6 sm:pl-14 md:pl-20 italic font-semibold">
//                 <MagicText text="A little magic." isPlaying={isPlaying} />
//               </span>
//             </h1>

//             <div className="mt-12 flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
//               <p className="max-w-[270px] text-[15px] leading-[1.6] text-[#a99cb9]">
//                 I turn complex ideas into digital experiences that feel
//                 beautifully simple.
//               </p>

//               <a
//                 href="#work"
//                 className="group inline-flex items-center gap-4 text-[13px] font-medium text-[#e9e2f2]"
//               >
//                 <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/[0.02] transition-all duration-300 group-hover:scale-105 group-hover:border-[#d3bfff]/60 group-hover:bg-[#d3bfff]/10">
//                   <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
//                 </span>
//                 <span className="leading-[1.35]">
//                   Explore
//                   <br />
//                   my work
//                 </span>
//               </a>
//             </div>
//           </div>

//           {/* PINNED PORTRAIT ASSEMBLY (glides smoothly from right -> left on scroll) */}
//           <div
//             className="absolute top-[53%] z-10 h-[320px] w-[320px] sm:h-[420px] sm:w-[420px] lg:h-[490px] lg:w-[490px] will-change-transform"
//             style={{
//               left: `${75 - slide * 48}%`,
//               transform: `translate(-50%, -50%) scale(${1 - slide * 0.14})`,
//             }}
//           >
//             {/* Concentric Orbital Rings + Slow Outward Pulse Ring */}
//             <svg
//               viewBox="0 0 600 600"
//               className="pointer-events-none absolute -inset-16 h-[calc(100%+8rem)] w-[calc(100%+8rem)] animate-spin-slow"
//               fill="none"
//             >
//               <circle
//                 cx="290"
//                 cy="300"
//                 r="290"
//                 stroke="rgba(255,255,255,0.07)"
//                 strokeWidth="1"
//               />
//               <circle
//                 cx="295"
//                 cy="300"
//                 r="262"
//                 stroke="rgba(211,191,255,0.12)"
//                 strokeWidth="1"
//               />
//               <circle
//                 cx="300"
//                 cy="300"
//                 r="234"
//                 stroke="rgba(255,255,255,0.09)"
//                 strokeWidth="1"
//               />
//             </svg>

//             {/* Interactive Three.js Portrait (closed <-> open eyes + outward waves + wax) */}
//             <div className="relative h-full w-full overflow-hidden rounded-full border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
//               <PortraitWebGL
//                 closedSrc="/profile.png"
//                 openSrc="/profile_1.png"
//                 isPlaying={isPlaying}
//                 revealAmount={revealAmount}
//                 transitionTrigger={magicBurstKey}
//                 onPortraitClick={handleReleaseMagic}
//               />
//             </div>

//             {/* 3D Glossy Ribbon, Magnetic Star & Mint Pearl (glide together with portrait) */}
//             <HeroOrnaments3D
//               isPlaying={isPlaying}
//               magicActive={revealAmount > 0.5}
//             />

//             {/* Vertical Edge Pill (fades out on scroll) */}
//             <div
//               className="hidden sm:flex absolute right-0 top-[62%] z-30 -translate-y-1/2 translate-x-3 flex-col items-center gap-2 rounded-full border border-white/10 bg-[#2a1d3a]/90 px-2 py-4 backdrop-blur-md shadow-lg transition-opacity duration-200"
//               style={{ opacity: badgeOpacity }}
//             >
//               <span className="text-[10px] text-[#d3bfff]">✦</span>
//               <span className="[writing-mode:vertical-rl] text-[9px] font-medium tracking-[0.22em] text-[#cfc4de] uppercase">
//                 The human behind the pixels
//               </span>
//             </div>

//             {/* "Release the magic" Pill Button (fades out on scroll) */}
//             <button
//               type="button"
//               onClick={handleReleaseMagic}
//               style={{
//                 opacity: badgeOpacity,
//                 pointerEvents: badgeOpacity > 0.2 ? "auto" : "none",
//               }}
//               className="absolute -bottom-3 left-1/2 z-30 inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-[#e6dcf8]/90 px-5 py-2.5 text-[12px] font-semibold text-[#2d1e42] backdrop-blur-md shadow-[0_8px_30px_rgba(198,171,255,0.35)] transition-transform hover:scale-105 hover:bg-white"
//             >
//               <Sparkles className="h-3.5 w-3.5 text-[#5b52f5]" />
//               <span>{magicActive ? "Magic active" : "Release the magic"}</span>
//             </button>
//           </div>

//           {/* STORY CHAPTERS ON RIGHT COLUMN (fade in after portrait lands on left) */}
//           <div className="pointer-events-none absolute inset-y-0 right-6 left-6 z-20 flex flex-col justify-center pt-16 md:left-auto md:right-12 md:w-[44%]">
//             <div className="relative min-h-[320px]">
//               {CHAPTERS.map((ch, idx) => {
//                 const op = chapterOpacities[idx];
//                 const yOffset = (1 - op) * 26;
//                 return (
//                   <article
//                     key={ch.num}
//                     style={{
//                       opacity: op,
//                       transform: `translate3d(0, ${yOffset}px, 0)`,
//                       pointerEvents: op > 0.4 ? "auto" : "none",
//                     }}
//                     className="absolute inset-0 flex flex-col justify-center"
//                   >
//                     <span className="mb-5 text-[11px] font-medium tracking-[0.18em] text-[#9f91b3] uppercase">
//                       {ch.label}
//                     </span>

//                     <h2 className="font-magic text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[1.02] font-bold tracking-[-0.02em] text-[#f5f0fa]">
//                       <span className="block">{ch.titleTop}</span>
//                       <em className="block font-semibold italic text-[#d3bfff]">
//                         {ch.titleItalic}
//                       </em>
//                     </h2>

//                     <p className="mt-6 max-w-[460px] text-[15px] leading-[1.7] text-[#bfb3cf]">
//                       {ch.body}
//                     </p>

//                     {ch.cta && (
//                       <a
//                         href="#work"
//                         className="mt-8 inline-flex w-fit items-center gap-2 text-[14px] font-medium text-[#d3bfff] hover:text-white transition-colors"
//                       >
//                         <span>{ch.cta}</span>
//                         <ArrowUpRight className="h-4 w-4" />
//                       </a>
//                     )}
//                   </article>
//                 );
//               })}
//             </div>

//             {/* Subtle Chapter Progress Tracker (01 / 02 / 03) */}
//             <div
//               style={{ opacity: storyTrackOpacity }}
//               className="mt-10 flex items-center gap-5 text-[11px] font-medium tracking-[0.18em] text-[#8d7ea1] uppercase"
//             >
//               <span>A little of my story</span>
//               <span className="h-px w-8 bg-white/15" />
//               <div className="flex items-center gap-3">
//                 {CHAPTERS.map((ch, idx) => (
//                   <span
//                     key={ch.num}
//                     className={`transition-colors duration-300 ${
//                       activeChapter === idx
//                         ? "text-[#f4effa] font-semibold"
//                         : "text-[#6e5f85]"
//                     }`}
//                   >
//                     {ch.num}
//                   </span>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }