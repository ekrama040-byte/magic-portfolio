"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroSpark from "@/components/HeroSpark";
import SpellCursor from "@/components/SpellCursor";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import ContactFooter from "@/components/ContactFooter";

const SERVICES = [
  {
    title: "Front-end Development & UX/UI Design",
    description:
      "Designing and shipping products with AI at the core, pairing with Claude Code and Codex from concept to production.",
  },
  {
    title: "Design Systems & Branding",
    description:
      "Brand systems and visual identities that make products unmistakable, from logo to a full design language.",
  },
  {
    title: "Product Design (UX/UI)",
    description:
      "Usable products that start with real problems and lead to interfaces as clear as they are beautiful.",
  },
  {
    title: "Motion & Interaction Design",
    description:
      "Expressive motion, responsive interactions, and immersive web experiences with GSAP and Three.js.",
  },
];

const PROCESS_STEPS = [
  {
    n: "01",
    title: "Discovery & Framing",
    desc: "Understanding real user needs and business goals, and defining a clear direction before a single pixel.",
  },
  {
    n: "02",
    title: "Design & Systems",
    desc: "Shaping ideas into flows, interfaces, and a scalable design system that stays on-brand as it grows.",
  },
  {
    n: "03",
    title: "Build with AI",
    desc: "Pairing with Claude Code and Codex to go from concept to production for faster iterations and tighter design-to-dev.",
  },
  {
    n: "04",
    title: "Ship & Refine",
    desc: "Polishing visuals, performance, and technical SEO/AEO to launch with confidence.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The App Chefs' team helped us transform our website, providing an e-Commerce solution far superior to our previous site with a streamlined user experience.",
    name: "Gabrielle Richardson",
    role: "Marketing Manager · Ten Minutes by Tractor",
    url: "https://www.tenminutesbytractor.com.au/",
  },
  {
    quote:
      "Ash, Maryl and team don't just become your Dev/Design partner, but also your friend. They are 110% committed to the success of your web, app, or software launch.",
    name: "Weston Woodward",
    role: "Founder · Woodward Media",
  },
  {
    quote:
      "The team's work is genuinely deep and thoughtfully crafted. Both the GardenSage™ app and our new site generated positive feedback from every direction: our team, our users, and our partners.",
    name: "Bert Wahlen",
    role: "Founder · SmartPlant®",
    url: "https://www.smartplanthome.com/",
  },
];

const FAQS = [
  {
    q: "Do you offer custom design and development?",
    a: "Yes. I design and build custom products end to end, from brand and UX/UI to a production-ready front-end. Because I pair with AI (Claude Code and Codex), I move from concept to shipped much faster than a traditional design-then-dev handoff.",
  },
  {
    q: "What kind of clients do you usually work with?",
    a: "Founders, startups, and small teams who want something thoughtful and distinctive: SaaS products, brands, and e-commerce. Through The App Chefs I’ve partnered with everyone from early-stage founders to established brands.",
  },
  {
    q: "How do you usually start a new project?",
    a: "We start with discovery: understanding your users, goals, and constraints. From there I frame a clear direction, then move into design, build, and launch, always in small, reviewable steps so you’re never in the dark.",
  },
  {
    q: "How do we communicate during the project?",
    a: "Whatever works best for you, but I lean on an Agile rhythm with regular check-ins and shared progress, so feedback is easy and the work stays aligned with your vision.",
  },
  {
    q: "Can you help define the scope if I’m not sure what I need?",
    a: "Absolutely. A lot of the value is in shaping the idea. If you’re unsure, we’ll talk it through and I’ll help turn a fuzzy concept into a clear, buildable plan.",
  },
];

const TOOL_PALETTES: [string, string, string][] = [
  ["#e8e5ff", "#c9c2ff", "#493be5"],
  ["#ffe3fb", "#f6c2ec", "#d6489b"],
  ["#dbf5f0", "#b3e6db", "#2fae93"],
  ["#fbebea", "#f3cdc9", "#e0705f"],
  ["#ffe7a9", "#f3d488", "#c9962a"],
  ["#e3f2ff", "#bfe0ff", "#3d7fd6"],
];

interface ToolItem {
  label: string;
  viewBox: string;
  kind?: "codex" | "chatgpt";
  path?: string;
}

const TOOLS: ToolItem[] = [
  {
    label: "Figma",
    viewBox: "0 0 24 24",
    path: "M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z",
  },
  {
    label: "Claude Code",
    viewBox: "0 0 24 24",
    path: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  },
  { label: "Codex", viewBox: "0 0 24 24", kind: "codex" },
  {
    label: "ChatGPT",
    viewBox: "0 0 512 512",
    kind: "chatgpt",
    path: "m26.74 260.25c0 126.27 102.75 229 228.98 229 126.27 0 229.02-102.73 229.02-229s-102.75-229-229.02-229c-126.23-.01-228.98 102.73-228.98 229zm284.65-18.24 46.07 30.76v103.51c-16.58 32.84-38.39 52.39-63.26 56.56-22.95 3.84-47.29-5.55-70.73-27.18l84.9-49.02c1.88-1.08 3.02-3.06 3.02-5.2zm-42.76-39.37 45.66-26.35 85.03 51.33c25.89 35.14 35.53 65 28.59 88.76-6.17 21.05-25.81 38.67-58.44 52.44v-99.26c0-2.08-1.06-3.91-2.7-4.99l-58.03-38.77v.01c-.12-.07-.24-.15-.37-.22zm-12.01 6.92 42.76 24.68v49.37l-42.76 24.69-42.76-24.69v-49.37zm-42.76-39.69 92.05-53.79c34.35-2.02 58.28 4.4 73.14 19.61 15.03 15.35 21.15 40.03 19.11 77.21l-80.7-48.73c-1.96-1.17-4.29-1.11-6.13-.06l-.04.01v.02l-57.66 33.3-39.78 22.95v-50.52zm-57.9 80.33-.12-107.83c20.71-32.15 43.45-50.53 67.67-54.63 21.32-3.61 44.8 3.72 69.83 21.81l-88.5 51.71c-1.88 1.11-2.94 3.12-2.94 5.18h-.04v110.26zm-46.97 39.91c-24.34-36.72-32.63-67.34-24.63-91.01 6.98-20.69 26.99-37.47 59.46-49.94l.16 104.51c0 2.22 1.18 4.15 2.98 5.18v.01l57.91 33.43v-.01l39.74 22.96-46.02 26.59zm.29 14.01 86.29 49.82c1.88 1.09 4.12 1.03 5.92.05l58.15-33.57 39.74-22.95v50.5l-88.25 50.95.94 1.6c-39.33 5.38-68.08-1.06-85.47-19.17-15.98-16.63-22.02-43.85-17.32-77.23zm8.65 85.55c-19.97-20.79-26.67-53.17-19.48-93.76-26.42-40.14-34.75-73.09-25.48-100.65 8.78-25.98 32.67-45.5 72.94-59.63 22.54-34.95 47.99-55.05 75.59-59.72 26.26-4.45 54.68 5.03 84.54 28.16 37.57-2.08 64.28 5.53 81.6 23.24 18.62 19.02 25.61 48.95 21.97 94.05 27.77 37.96 37.82 71.06 29.81 98.39-7.64 26.08-31.77 47.16-71.67 62.7-18.3 35.93-43 57.43-71.55 62.22-4.04.68-8.13 1.02-12.21 1.02-23.65 0-47.86-11.31-70.77-33.2-43.09 5.81-75.15-1.86-95.29-22.82z",
  },
  {
    label: "Next.js",
    viewBox: "0 0 24 24",
    path: "M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z",
  },
  {
    label: "React",
    viewBox: "0 0 24 24",
    path: "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z",
  },
  {
    label: "Three.js",
    viewBox: "0 0 24 24",
    path: "M.38 0a.268.268 0 0 0-.256.332l2.894 11.716a.268.268 0 0 0 .01.04l2.89 11.708a.268.268 0 0 0 .447.128L23.802 7.15a.268.268 0 0 0-.112-.45l-5.784-1.667a.268.268 0 0 0-.123-.035L6.38 1.715a.268.268 0 0 0-.144-.04L.456.01A.268.268 0 0 0 .38 0zm.374.654L5.71 2.08 1.99 5.664zM6.61 2.34l4.864 1.4-3.65 3.515zm-.522.12l1.217 4.926-4.877-1.4zm6.28 1.538l4.878 1.404-3.662 3.53zm-.52.13l1.208 4.9-4.853-1.392zm6.3 1.534l4.947 1.424-3.715 3.574zm-.524.12l1.215 4.926-4.876-1.398zm-15.432.696l4.964 1.424-3.726 3.586zM8.047 8.15l4.877 1.4-3.66 3.527zm-.518.137l1.236 5.017-4.963-1.432zm6.274 1.535l4.965 1.425-3.73 3.586zm-.52.127l1.235 5.012-4.958-1.43zm-9.63 2.438l4.873 1.406-3.656 3.523zm5.854 1.687l4.863 1.403-3.648 3.51zm-.54.04l1.214 4.927-4.875-1.4zm-3.896 4.02l5.037 1.442-3.782 3.638z",
  },
  {
    label: "GSAP",
    viewBox: "0 0 24 24",
    path: "M9.83,7.59C10.647,7.595 11.267,7.828 11.672,8.282C12.055,8.713 12.239,9.336 12.219,10.132L12.205,10.193C12.197,10.211 12.185,10.229 12.17,10.243C12.14,10.272 12.099,10.288 12.057,10.288L10.398,10.288C10.29,10.288 10.199,10.2 10.199,10.093C10.199,9.669 10.071,9.435 9.809,9.383L9.689,9.372C9.347,9.372 9.125,9.583 9.119,9.951C9.112,10.361 9.344,10.734 10.004,11.374C10.872,12.19 11.221,12.913 11.204,13.867C11.177,15.411 10.127,16.41 8.531,16.41C7.716,16.41 7.093,16.191 6.678,15.761C6.258,15.324 6.066,14.683 6.106,13.855C6.108,13.813 6.125,13.772 6.155,13.743C6.185,13.714 6.226,13.698 6.267,13.698L7.983,13.698C8.007,13.699 8.03,13.705 8.052,13.715C8.073,13.726 8.092,13.741 8.107,13.76C8.12,13.775 8.129,13.793 8.135,13.813C8.14,13.832 8.141,13.853 8.137,13.873C8.118,14.171 8.171,14.394 8.288,14.518C8.363,14.598 8.469,14.639 8.599,14.639C8.916,14.639 9.102,14.414 9.109,14.024C9.115,13.687 9.007,13.39 8.427,12.792C7.676,12.058 7.003,11.3 7.024,10.108C7.037,9.416 7.311,8.784 7.798,8.327C8.312,7.845 9.014,7.59 9.83,7.59ZM4.047,7.618C4.794,7.612 5.381,7.842 5.789,8.303C6.221,8.79 6.44,9.524 6.441,10.485C6.44,10.527 6.422,10.567 6.392,10.597C6.362,10.626 6.322,10.643 6.28,10.643L4.479,10.643C4.448,10.642 4.417,10.629 4.395,10.607C4.373,10.584 4.361,10.553 4.36,10.522C4.346,9.899 4.172,9.576 3.828,9.538L3.757,9.534C3.067,9.535 2.66,10.472 2.444,10.992C2.142,11.719 1.988,12.507 2.018,13.293C2.033,13.659 2.092,14.173 2.438,14.386C2.746,14.575 3.185,14.45 3.451,14.24C3.716,14.031 3.93,13.669 4.02,13.339C4.033,13.293 4.033,13.258 4.021,13.241C4.015,13.233 4.003,13.229 3.989,13.226L3.485,13.222C3.461,13.222 3.436,13.216 3.414,13.206C3.392,13.196 3.372,13.181 3.356,13.162C3.344,13.148 3.335,13.13 3.331,13.112C3.327,13.093 3.327,13.074 3.331,13.056L3.647,11.682C3.663,11.611 3.726,11.558 3.804,11.548L3.804,11.545L6.839,11.545C6.846,11.545 6.854,11.545 6.86,11.546C6.939,11.556 6.995,11.63 6.994,11.71L6.994,11.714L6.678,13.085C6.661,13.163 6.583,13.22 6.494,13.22L6.113,13.22C6.1,13.22 6.086,13.225 6.075,13.233C6.064,13.241 6.056,13.253 6.052,13.266C5.7,14.46 5.223,15.282 4.594,15.775C4.058,16.195 3.399,16.391 2.517,16.391C1.725,16.391 1.191,16.136 0.738,15.633C0.14,14.967 -0.107,13.879 0.043,12.566C0.313,10.103 1.589,7.618 4.047,7.618ZM21.016,7.75C23.026,7.75 24.03,8.662 23.999,10.461C23.962,12.569 22.678,14.119 20.745,14.477C20.47,14.527 20.191,14.547 19.912,14.545L18.978,14.541C18.963,14.541 18.948,14.547 18.937,14.558C18.926,14.568 18.92,14.583 18.92,14.598C18.92,14.608 18.922,14.618 18.928,14.627C18.933,14.636 18.941,14.643 18.95,14.648L19.744,15.062C19.809,15.096 19.835,15.153 19.82,15.226C19.815,15.249 19.618,16.139 19.613,16.159C19.596,16.237 19.533,16.282 19.442,16.282L17.739,16.282C17.715,16.282 17.69,16.277 17.668,16.267C17.646,16.257 17.626,16.241 17.61,16.223C17.598,16.208 17.589,16.191 17.585,16.173C17.58,16.155 17.581,16.135 17.585,16.116L19.481,7.875C19.5,7.789 19.581,7.751 19.653,7.751L21.016,7.75ZM17.273,7.762C17.292,7.77 17.31,7.781 17.324,7.795C17.338,7.81 17.351,7.828 17.358,7.847C17.366,7.866 17.369,7.886 17.369,7.906L17.358,16.119C17.361,16.138 17.36,16.158 17.355,16.177C17.35,16.196 17.34,16.213 17.328,16.228C17.313,16.245 17.295,16.259 17.274,16.268C17.254,16.277 17.232,16.282 17.21,16.281L15.397,16.281C15.377,16.282 15.356,16.277 15.337,16.27C15.318,16.262 15.3,16.25 15.286,16.236C15.272,16.221 15.26,16.204 15.253,16.185C15.245,16.166 15.241,16.146 15.241,16.125L15.28,15.328C15.282,15.241 15.28,15.217 15.229,15.211L15.161,15.209L13.447,15.209C13.323,15.209 13.314,15.22 13.27,15.334L12.914,16.191C12.882,16.252 12.818,16.281 12.722,16.281L10.927,16.281C10.818,16.281 10.74,16.173 10.781,16.072L14.499,7.873C14.524,7.824 14.562,7.75 14.648,7.75L17.214,7.75C17.234,7.75 17.254,7.754 17.273,7.762ZM15.5,9.985C15.492,9.953 15.466,9.956 15.445,9.998C15.43,10.028 15.416,10.06 15.405,10.091L14.121,13.274C14.114,13.294 14.109,13.31 14.105,13.322C14.104,13.328 14.103,13.335 14.104,13.341C14.105,13.347 14.108,13.353 14.111,13.358C14.115,13.363 14.12,13.367 14.126,13.37C14.131,13.373 14.137,13.376 14.143,13.376L15.215,13.39C15.334,13.38 15.34,13.374 15.352,13.253C15.354,13.21 15.506,10.022 15.5,9.985ZM20.112,9.582C20.097,9.582 20.083,9.588 20.072,9.599C20.061,9.609 20.055,9.624 20.054,9.639C20.054,9.649 20.057,9.659 20.062,9.668C20.068,9.677 20.075,9.685 20.084,9.69C20.097,9.697 20.869,10.104 20.926,10.135C20.968,10.158 20.969,10.198 20.955,10.267C20.948,10.298 20.415,12.642 20.416,12.644C20.419,12.647 20.435,12.655 20.515,12.655L20.551,12.655C21.446,12.619 21.934,11.561 21.952,10.534C21.961,9.979 21.772,9.638 21.429,9.588L21.358,9.582L20.112,9.582Z",
  },
  {
    label: "Tailwind CSS",
    viewBox: "0 0 24 24",
    path: "M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z",
  },
  {
    label: "TypeScript",
    viewBox: "0 0 24 24",
    path: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",
  },
  {
    label: "Storybook",
    viewBox: "0 0 24 24",
    path: "M16.71.243l-.12 2.71a.18.18 0 00.29.15l1.06-.8.9.7a.18.18 0 00.28-.14l-.1-2.76 1.33-.1a1.2 1.2 0 011.279 1.2v21.596a1.2 1.2 0 01-1.26 1.2l-16.096-.72a1.2 1.2 0 01-1.15-1.16l-.75-19.797a1.2 1.2 0 011.13-1.27L16.7.222zM13.64 9.3c0 .47 3.16.24 3.59-.08 0-3.2-1.72-4.89-4.859-4.89-3.15 0-4.899 1.72-4.899 4.29 0 4.45 5.999 4.53 5.999 6.959 0 .7-.32 1.1-1.05 1.1-.96 0-1.35-.49-1.3-2.16 0-.36-3.649-.48-3.769 0-.27 4.03 2.23 5.2 5.099 5.2 2.79 0 4.969-1.49 4.969-4.18 0-4.77-6.099-4.64-6.099-6.999 0-.97.72-1.1 1.13-1.1.45 0 1.25.07 1.19 1.87z",
  },
  {
    label: "Webflow",
    viewBox: "0 0 24 24",
    path: "m24 4.515-7.658 14.97H9.149l3.205-6.204h-.144C9.566 16.713 5.621 18.973 0 19.485v-6.118s3.596-.213 5.71-2.435H0V4.515h6.417v5.278l.144-.001 2.622-5.277h4.854v5.244h.144l2.72-5.244H24Z",
  },
  {
    label: "Shopify",
    viewBox: "0 0 24 24",
    path: "M15.337 23.979l7.216-1.561s-2.604-17.613-2.625-17.73c-.018-.116-.114-.192-.211-.192s-1.929-.136-1.929-.136-1.275-1.274-1.439-1.411c-.045-.037-.075-.057-.121-.074l-.914 21.104h.023zM11.71 11.305s-.81-.424-1.774-.424c-1.447 0-1.504.906-1.504 1.141 0 1.232 3.24 1.715 3.24 4.629 0 2.295-1.44 3.76-3.406 3.76-2.354 0-3.54-1.465-3.54-1.465l.646-2.086s1.245 1.066 2.28 1.066c.675 0 .975-.545.975-.932 0-1.619-2.654-1.694-2.654-4.359-.034-2.237 1.571-4.416 4.827-4.416 1.257 0 1.875.361 1.875.361l-.945 2.715-.02.01zM11.17.83c.136 0 .271.038.405.135-.984.465-2.064 1.639-2.508 3.992-.656.213-1.293.405-1.889.578C7.697 3.75 8.951.84 11.17.84V.83zm1.235 2.949v.135c-.754.232-1.583.484-2.394.736.466-1.777 1.333-2.645 2.085-2.971.193.501.309 1.176.309 2.1zm.539-2.234c.694.074 1.141.867 1.429 1.755-.349.114-.735.231-1.158.366v-.252c0-.752-.096-1.371-.271-1.871v.002zm2.992 1.289c-.02 0-.06.021-.078.021s-.289.075-.714.21c-.423-1.233-1.176-2.37-2.508-2.37h-.115C12.135.209 11.669 0 11.265 0 8.159 0 6.675 3.877 6.21 5.846c-1.194.365-2.063.636-2.16.674-.675.213-.694.232-.772.87-.075.462-1.83 14.063-1.83 14.063L15.009 24l.927-21.166z",
  },
  {
    label: "WordPress",
    viewBox: "0 0 24 24",
    path: "M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0",
  },
  {
    label: "GitHub",
    viewBox: "0 0 24 24",
    path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  { label: "Vercel", viewBox: "0 0 24 24", path: "m12 1.608 12 20.784H0Z" },
  {
    label: "Netlify",
    viewBox: "0 0 24 24",
    path: "M6.49 19.04h-.23L5.13 17.9v-.23l1.73-1.71h1.2l.15.15v1.2L6.5 19.04ZM5.13 6.31V6.1l1.13-1.13h.23L8.2 6.68v1.2l-.15.15h-1.2L5.13 6.31Zm9.96 9.09h-1.65l-.14-.13v-3.83c0-.68-.27-1.2-1.1-1.23-.42 0-.9 0-1.43.02l-.07.08v4.96l-.14.14H8.9l-.13-.14V8.73l.13-.14h3.7a2.6 2.6 0 0 1 2.61 2.6v4.08l-.13.14Zm-8.37-2.44H.14L0 12.82v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14Zm17.14 0h-6.58l-.14-.14v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14ZM11.05 6.55V1.64l.14-.14h1.65l.14.14v4.9l-.14.14h-1.65l-.14-.13Zm0 15.81v-4.9l.14-.14h1.65l.14.13v4.91l-.14.14h-1.65l-.14-.14Z",
  },
  {
    label: "Notion",
    viewBox: "0 0 24 24",
    path: "M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z",
  },
];

/* ---------------- Scroll Atmosphere Stops ---------------- */

interface AtmosphereStop {
  trigger: string;
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  glow: string;
  x: number;
  rotation: number;
}

const ATMOSPHERE_STOPS: AtmosphereStop[] = [
  { trigger: "[data-hero]", bg: "#f1edfc", ink: "#29213a", muted: "#776586", accent: "#493be5", glow: "#c9b5f4", x: 22, rotation: -25 },
  { trigger: "#services", bg: "#f5edda", ink: "#393126", muted: "#817259", accent: "#6741b6", glow: "#ead59d", x: -20, rotation: 115 },
  { trigger: "#process", bg: "#efe8fa", ink: "#30253e", muted: "#78638a", accent: "#493be5", glow: "#c9b5f4", x: 25, rotation: 140 },
  { trigger: "#kind-words", bg: "#eee5f6", ink: "#38243d", muted: "#81617e", accent: "#493be5", glow: "#c9b5f4", x: 25, rotation: 275 },
  { trigger: "#faq", bg: "#f6eee3", ink: "#393126", muted: "#817259", accent: "#6741b6", glow: "#ead59d", x: 25, rotation: 330 },
  { trigger: "#contact", bg: "#f1dfe9", ink: "#38243d", muted: "#81617e", accent: "#493be5", glow: "#d5acec", x: -20, rotation: 275 },
];

function stopVars(s: AtmosphereStop) {
  return {
    "--journey-bg": s.bg,
    "--journey-ink": s.ink,
    "--journey-muted": s.muted,
    "--journey-accent": s.accent,
    "--journey-glow": s.glow,
  };
}

function relativeLuminance(rgb: number[]) {
  const c = rgb.slice(0, 3).map((v) => {
    const n = v / 255;
    return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function ensureContrast(fg: string, bg: string) {
  const fgRgb = gsap.utils.splitColor(fg) as number[];
  const bgLum = relativeLuminance(gsap.utils.splitColor(bg) as number[]);
  const ratio = (c: number[]) => {
    const l = relativeLuminance(c);
    return (Math.max(l, bgLum) + 0.05) / (Math.min(l, bgLum) + 0.05);
  };
  if (ratio(fgRgb) >= 4.8) return fg;
  const target = 255 * (ratio([255, 255, 255]) > ratio([0, 0, 0]) ? 1 : 0);
  const goal = Math.min(4.8, ratio([target, target, target]));
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    const blended = fgRgb.slice(0, 3).map((v) => Math.round(v + (target - v) * mid));
    if (ratio(blended) >= goal) hi = mid;
    else lo = mid;
  }
  return `rgb(${fgRgb.slice(0, 3).map((v) => Math.round(v + (target - v) * hi)).join(",")})`;
}

/* ---------------- Helper Components ---------------- */

function KineticWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block">
          <span className="relative inline-block">
            {Array.from(word).map((ch, cIdx) => (
              <span key={cIdx} className="magic-letter relative inline-block" aria-hidden="true">
                {ch}
              </span>
            ))}
          </span>
          {wIdx < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

function ToolBadgeIcon({ tool }: { tool: ToolItem }) {
  if (tool.kind === "codex") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="svc-tool-icon">
        <rect x="1.5" y="3" width="21" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M6.5 9.5 10 12.5 6.5 15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12.5 15.5H17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={tool.viewBox} fill="currentColor" aria-hidden="true" className="svc-tool-icon">
      <path d={tool.path} fillRule={tool.kind === "chatgpt" ? "evenodd" : undefined} clipRule={tool.kind === "chatgpt" ? "evenodd" : undefined} />
    </svg>
  );
}

function SectionHeading({ label, title, accent }: { label: string; title: string; accent: string }) {
  return (
    <div className="svc-section-title" data-reveal="true">
      <p>{label}</p>
      <h2 data-kinetic="true" aria-label={`${title} ${accent}`}>
        <KineticWords text={title} />{" "}
        <em>
          <KineticWords text={accent} />
        </em>
      </h2>
    </div>
  );
}

/* ---------------- Page Component ---------------- */

export default function ServicePage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<((subtitle?: string) => Promise<void>) | null>(null);

  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [year, setYear] = useState(2026);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [openServices, setOpenServices] = useState<boolean[]>([true, true, true, true]);
  const [openFaqs, setOpenFaqs] = useState<boolean[]>(() => FAQS.map(() => false));

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const registerTrigger = useCallback((fn: (subtitle?: string) => Promise<void>) => {
    transitionRef.current = fn;
  }, []);

  const navigateWithMagic = useCallback(
    async (href: string, subtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      await transitionRef.current?.(subtitle);
      if (href === "/service" || href === "/services") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        router.push(href);
      }
    },
    [router]
  );

  const toggleService = (idx: number) => {
    setOpenServices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqs((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      gsap.from("[data-page-title]", { opacity: 0, y: 45, duration: 1.1, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 30,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
        });
      });
      gsap.to("[data-scroll-progress]", {
        scaleX: 1,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true },
      });
    }, root);

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (isFinePointer) {
      root.querySelectorAll<HTMLElement>("[data-kinetic]").forEach((el) => {
        const chars = Array.from(el.querySelectorAll<HTMLElement>(".magic-letter"));
        if (!chars.length) return;
        let centers: number[] = [];

        const onEnter = () => {
          centers = chars.map((c) => {
            const r = c.getBoundingClientRect();
            return r.left + r.width / 2;
          });
        };
        const onMove = (e: PointerEvent) => {
          chars.forEach((c, i) => {
            const dx = e.clientX - centers[i];
            const a = Math.exp(-(dx * dx) / 10000);
            gsap.to(c, {
              y: -(19 * a),
              rotation: a * dx * 0.08,
              color: a > 0.5 ? "#8170df" : "",
              duration: 0.55,
              ease: "power3.out",
              overwrite: true,
            });
          });
        };
        const onLeave = () => {
          gsap.to(chars, {
            y: 0,
            rotation: 0,
            clearProps: "color",
            duration: 0.8,
            ease: "elastic.out(1, 0.5)",
            overwrite: true,
          });
        };

        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(chars);
        });
      });

      root.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
        let rect: DOMRect | null = null;
        const onEnter = () => {
          rect = el.getBoundingClientRect();
        };
        const onMove = (e: PointerEvent) => {
          if (!rect) return;
          gsap.to(el, {
            x: (e.clientX - rect.left - rect.width / 2) * 0.16,
            y: (e.clientY - rect.top - rect.height / 2) * 0.2,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        const onLeave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
        };

        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(el, "x,y");
          gsap.set(el, { clearProps: "transform" });
        });
      });
    }

    const halo = root.querySelector<HTMLElement>("[data-atmosphere-halo]");
    const sineEase = gsap.parseEase("sine.inOut");
    const activeStops = [
      ATMOSPHERE_STOPS[0],
      ...ATMOSPHERE_STOPS.slice(1).filter((s) => root.querySelector(s.trigger)),
    ];
    const transitions = activeStops.slice(1).map((next, idx) => ({
      node: root.querySelector<HTMLElement>(next.trigger)!,
      colors: gsap.utils.interpolate(stopVars(activeStops[idx]), stopVars(next)),
      previous: activeStops[idx],
      next,
    }));

    const updateAtmosphere = () => {
      const vh = window.innerHeight || 1;
      let blended = stopVars(activeStops[0]);
      let x = activeStops[0].x;
      let rotation = activeStops[0].rotation;
      let pulse = 0;

      for (const t of transitions) {
        const top = t.node.getBoundingClientRect().top;
        if (top > 0.9 * vh) break;
        const raw = gsap.utils.clamp(0, 1, (0.9 * vh - top) / (0.7 * vh));
        const eased = sineEase(raw);
        blended = t.colors(eased);
        x = gsap.utils.interpolate(t.previous.x, t.next.x, eased);
        rotation = gsap.utils.interpolate(t.previous.rotation, t.next.rotation, eased);
        pulse = Math.sin(raw * Math.PI);
      }

      const bg = blended["--journey-bg"];
      Object.entries(blended).forEach(([key, val]) => {
        const finalVal =
          key === "--journey-ink" || key === "--journey-muted" || key === "--journey-accent"
            ? ensureContrast(val, bg)
            : val;
        root.style.setProperty(key, finalVal);
      });

      if (halo) {
        halo.style.transform = `translate3d(${x}%, 0px, 0px) rotate(${rotation}deg) scale(${1 + 0.25 * pulse})`;
        halo.style.opacity = String(0.28 + 0.42 * pulse);
      }
    };

    const atmosTrigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: updateAtmosphere,
    });
    ScrollTrigger.addEventListener("refresh", updateAtmosphere);
    updateAtmosphere();

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      atmosTrigger.kill();
      ScrollTrigger.removeEventListener("refresh", updateAtmosphere);
      window.removeEventListener("load", onLoad);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [isPaused]);

  const activeQuote = TESTIMONIALS[quoteIdx];

  return (
    <div
      ref={rootRef}
      data-motion={isPaused ? "paused" : "on"}
      className="svc-root relative min-h-screen w-full"
      style={
        {
          "--journey-bg": "#f1edfc",
          "--journey-ink": "#29213a",
          "--journey-muted": "#776586",
          "--journey-accent": "#493be5",
          "--journey-glow": "#c9b5f4",
        } as CSSProperties
      }
    >
      <div className="svc-atmosphere" aria-hidden="true">
        <div className="svc-atmosphere-halo" data-atmosphere-halo="true" />
      </div>

      <div className="svc-progress" data-scroll-progress="true" aria-hidden="true" />

      <MagicTransitionOverlay isPlaying={!isPaused} playOnMount={false} onRegisterTrigger={registerTrigger} />
      <SpellCursor isPlaying={!isPaused} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isLightSurface
        onHomeClick={() => navigateWithMagic("/", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")}
        onWorkClick={() => navigateWithMagic("/work", "ANOTHER WORLD, THE SAME WONDER.")}
        onServicesClick={() => navigateWithMagic("/service", "ANOTHER WORLD, THE SAME WONDER.")}
        onAboutClick={() => navigateWithMagic("/#about", "ANOTHER WORLD, THE SAME WONDER.")}
      />

      <main id="content" className="relative z-10 w-full">
        {/* 1. Hero */}
        <header className="svc-hero" data-hero="true">
          <p>DESIGN ENGINEER / SERVICES</p>
          <h1 data-page-title="true">
            From first idea
            <br />
            to <em>that feeling.</em>
          </h1>
          <div>
            <p>
              A blend of design, technology, and a little magic, end to end.
              Thoughtful products, unmistakable brands, and experiences you can feel.
            </p>
            <a href="#services">Explore what we can make together ↓</a>
          </div>
          <HeroSpark isPlaying={!isPaused} />
        </header>

        {/* 2. What I Do + 3. Process + 4. Toolkit */}
        <section id="services" className="svc-section">
          <div className="svc-heading-row">
            <SectionHeading label="DESIGN, TECHNOLOGY & A LITTLE MAGIC" title="What" accent="I do." />
          </div>

          <div className="svc-list">
            {SERVICES.map((item, idx) => (
              <details key={item.title} className="svc-item" open={openServices[idx]}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    toggleService(idx);
                  }}
                >
                  <span>0{idx + 1}</span>
                  <h3>{item.title}</h3>
                  <Plus size={24} aria-hidden="true" />
                </summary>
                <div>
                  <p>{item.description}</p>
                  <Link
                    href="/work"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithMagic("/work", "ANOTHER WORLD, THE SAME WONDER.");
                    }}
                    className="svc-link"
                  >
                    See it in practice <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </details>
            ))}
          </div>

          <div id="process" className="svc-process">
            <SectionHeading label="HOW IT WORKS" title="Thoughtful process," accent="a little magic." />
            <div className="svc-process-grid">
              {PROCESS_STEPS.map((step) => (
                <article key={step.n} data-reveal="true">
                  <span>{step.n}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </article>
              ))}
            </div>
          </div>

          <div id="tools" className="svc-toolkit">
            <p className="svc-label">TOOLS BEHIND THE WORK</p>
            <p>The kit I reach for to design, build, and ship, with AI woven through it all.</p>
            <ul className="svc-tool-badges">
              {TOOLS.map((tool, idx) => {
                const [soft, ring, accent] = TOOL_PALETTES[idx % TOOL_PALETTES.length];
                return (
                  <li
                    key={tool.label}
                    style={{ "--tool-soft": soft, "--tool-ring": ring, "--tool-accent": accent } as CSSProperties}
                  >
                    <ToolBadgeIcon tool={tool} />
                    <span>{tool.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 5. Kind Words */}
        <section id="kind-words" className="svc-section svc-quotes">
          <SectionHeading label="KIND WORDS" title="Good work starts with" accent="good people." />
          <p className="svc-intro">
            Words from clients I’ve partnered with through The App Chefs, the design &amp; development studio I co-founded.
          </p>

          <div className="svc-quote-stage" aria-live="polite" aria-atomic="true">
            <figure key={quoteIdx}>
              <blockquote>“{activeQuote.quote}”</blockquote>
              <figcaption>
                <strong>{activeQuote.name}</strong>
                {activeQuote.url ? (
                  <a href={activeQuote.url} target="_blank" rel="noreferrer">
                    {activeQuote.role} ↗
                  </a>
                ) : (
                  <span>{activeQuote.role}</span>
                )}
              </figcaption>
            </figure>
          </div>

          <div className="svc-quote-controls">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setQuoteIdx((prev) => (prev + TESTIMONIALS.length - 1) % TESTIMONIALS.length)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span>
              0{quoteIdx + 1} / 0{TESTIMONIALS.length}
            </span>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* 6. FAQ */}
        <section id="faq" className="svc-section">
          <SectionHeading label="BEFORE WE BEGIN" title="A little" accent="clarity." />

          <div className="svc-faqs">
            {FAQS.map((item, idx) => (
              <details key={item.q} open={openFaqs[idx]}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFaq(idx);
                  }}
                >
                  <span>{item.q}</span>
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>

          <a href="mailto:maryl@theappchefs.com" className="svc-link">
            Have something else in mind? Let’s talk <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </section>

        <ContactFooter isPlaying={!isPaused} />
      </main>

      <style>{`
        .svc-root { background: var(--journey-bg, #f1edfc); color: var(--journey-ink, #29213a); isolation: isolate; overflow: clip; }
        .svc-atmosphere { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
        .svc-root[data-motion="paused"] .svc-atmosphere { display: none; }
        .svc-atmosphere-halo {
          position: absolute; top: -17%; left: -8%; width: 115vw; height: 135vh; border-radius: 50%;
          opacity: 0.28; filter: blur(22px); will-change: transform, opacity;
          background: conic-gradient(from 15deg, transparent 10%, var(--journey-glow) 24%, #e4fff1aa 30%, transparent 42%, var(--journey-glow) 68%, #dfb9ef99 77%, transparent 89%);
          -webkit-mask-image: radial-gradient(#0000 30%, #000 48% 53%, #0000 69%);
          mask-image: radial-gradient(#0000 30%, #000 48% 53%, #0000 69%);
        }
        .svc-progress { position: fixed; top: 0; left: 0; z-index: 110; width: 100%; height: 3px; background: #493be5; pointer-events: none; transform: scaleX(0); transform-origin: left; }

        .svc-hero { position: relative; min-height: max(760px, 100svh); overflow: hidden; padding: 180px 7% 100px; }
        .svc-hero > p { position: relative; z-index: 2; font-size: 9px; letter-spacing: 0.16em; color: var(--journey-muted, #78638a); }
        .svc-hero h1 { position: relative; z-index: 2; margin-top: 40px; font-family: var(--font-psychedelic), Georgia, serif; font-size: clamp(65px, 8.5vw, 142px); font-weight: 400; line-height: 1.04; letter-spacing: -0.04em; }
        .svc-hero h1 em { color: #493be5; font-style: italic; }
        .svc-hero > div { position: relative; z-index: 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 50px; margin-top: 40px; }
        .svc-hero > div > p { max-width: 500px; font-size: 16px; line-height: 1.8; color: var(--journey-muted, #78638a); }
        .svc-hero > div > a { flex-shrink: 0; padding-bottom: 7px; border-bottom: 1px solid #79669255; font-size: 12px; transition: color 0.3s ease, border-color 0.3s ease; }
        .svc-hero > div > a:hover { color: var(--journey-accent, #493be5); border-color: var(--journey-accent, #493be5); }
        .svc-hero [data-hero-spark="true"] {
          position: absolute !important;
          top: 25% !important;
          right: 3% !important;
          z-index: 1 !important;
        }

        .svc-section { padding: 115px 5.5%; scroll-margin-top: 86px; }
        .svc-heading-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 35px; }
        .svc-section-title > p, .svc-label { font-size: 9px; letter-spacing: 0.15em; line-height: 1.6; color: var(--journey-muted, #78638a); }
        .svc-section-title h2 { margin-top: 20px; font-size: clamp(40px, 5vw, 78px); font-weight: 400; line-height: 1.1; letter-spacing: -0.05em; cursor: default; }
        .svc-section-title h2 em { font-family: var(--font-psychedelic), Georgia, serif; font-style: italic; color: var(--journey-accent, #493be5); }
        .svc-link { display: inline-flex; align-items: center; gap: 18px; width: fit-content; padding: 12px 0; border-bottom: 1px solid currentColor; font-size: 12px; transition: color 0.3s ease; }
        .svc-link:hover { color: var(--journey-accent, #493be5); }
        .svc-link svg { transition: transform 0.4s ease; }
        .svc-link:hover svg { transform: translate(4px, -4px); }
        .svc-intro { max-width: 580px; margin-top: 25px; font-size: 15px; line-height: 1.8; color: var(--journey-muted, #78638a); }

        .svc-list { margin-top: 55px; }
        .svc-item { border-top: 1px solid #79669233; }
        .svc-item:last-child { border-bottom: 1px solid #79669233; }
        .svc-item summary { display: flex; align-items: center; gap: 25px; padding: 30px 0; cursor: pointer; list-style: none; transition: padding 0.4s ease, color 0.4s ease; }
        .svc-item summary::-webkit-details-marker, .svc-faqs summary::-webkit-details-marker { display: none; }
        .svc-item summary > span { width: 45px; font-size: 10px; color: var(--journey-accent, #493be5); }
        .svc-item h3 { font-size: clamp(23px, 2.5vw, 40px); font-weight: 400; letter-spacing: -0.035em; }
        .svc-item summary svg { flex-shrink: 0; margin-left: auto; transition: transform 0.4s ease; }
        .svc-item[open] summary svg, .svc-faqs details[open] summary svg { transform: rotate(45deg); }
        .svc-item summary:hover { color: var(--journey-accent, #493be5); padding-left: 15px; }
        .svc-item > div { max-width: 820px; padding: 0 70px 32px; }
        .svc-item p { font-size: 15px; line-height: 1.9; color: var(--journey-muted, #78638a); }
        .svc-item .svc-link { margin-top: 15px; }

        .svc-process { padding-top: 110px; scroll-margin-top: 110px; }
        .svc-process .svc-section-title h2 { max-width: 700px; }
        .svc-process-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 35px; margin-top: 55px; }
        .svc-process-grid article { position: relative; border-top: 1px solid #79669244; padding-top: 25px; transition: transform 0.5s ease; }
        .svc-process-grid article:hover { transform: translateY(-8px); }
        .svc-process-grid article > span { font-family: var(--font-psychedelic), Georgia, serif; font-size: 60px; color: #a28bc6; }
        .svc-process-grid h3 { margin-top: 24px; font-size: 21px; font-weight: 400; }
        .svc-process-grid p { margin-top: 15px; font-size: 13px; line-height: 1.8; color: var(--journey-muted, #78638a); }

        .svc-toolkit { padding-top: 70px; }
        .svc-toolkit > p + p { margin-top: 16px; font-size: 13px; color: var(--journey-muted, #78638a); }
        .svc-tool-badges { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 25px; list-style: none; padding: 0; }
        .svc-tool-badges li {
          display: flex; align-items: center; gap: 10px; padding: 12px 22px; border: 1px solid var(--tool-ring);
          border-radius: 40px; font-size: 13px; color: #493b58;
          background: linear-gradient(135deg, #fff8, var(--tool-soft));
          box-shadow: 0 5px 16px color-mix(in srgb, var(--tool-accent) 7%, transparent), inset 0 1px 0 #fffa;
          transition: background 0.35s ease, transform 0.35s ease, box-shadow 0.35s ease;
        }
        .svc-tool-badges li:hover {
          background: var(--tool-soft); transform: translateY(-5px) rotate(-3deg);
          box-shadow: 0 10px 22px color-mix(in srgb, var(--tool-accent) 17%, transparent);
        }
        .svc-tool-icon { width: 19px; height: 19px; flex-shrink: 0; color: var(--tool-accent); }

        .svc-quotes { text-align: center; }
        .svc-quotes .svc-intro { margin-left: auto; margin-right: auto; }
        .svc-quote-stage { max-width: 1060px; min-height: 310px; margin: 60px auto 0; }
        .svc-quote-stage blockquote { font-family: var(--font-psychedelic), Georgia, serif; font-size: clamp(28px, 3.5vw, 53px); line-height: 1.3; letter-spacing: -0.02em; }
        .svc-quote-stage figcaption { display: flex; flex-direction: column; gap: 8px; margin-top: 35px; font-size: 12px; }
        .svc-quote-stage figcaption > :last-child { font-size: 11px; color: var(--journey-muted, #78638a); }
        .svc-quote-controls { display: flex; align-items: center; justify-content: center; gap: 28px; margin-top: 35px; font-size: 10px; }
        .svc-quote-controls button { cursor: pointer; padding: 14px; border: 1px solid #79669244; border-radius: 50%; transition: background 0.3s ease; }
        .svc-quote-controls button:hover { background: #c9c2ff88; }

        .svc-faqs { max-width: 1000px; margin: 45px 0 30px; }
        .svc-faqs details { border-top: 1px solid #79669244; }
        .svc-faqs details:last-child { border-bottom: 1px solid #79669244; }
        .svc-faqs summary { display: flex; align-items: center; justify-content: space-between; gap: 25px; padding: 27px 0; font-size: clamp(19px, 2vw, 28px); letter-spacing: -0.025em; cursor: pointer; list-style: none; }
        .svc-faqs summary svg { flex-shrink: 0; transition: transform 0.4s ease; }
        .svc-faqs details > p { max-width: 780px; padding: 0 35px 28px 0; font-size: 15px; line-height: 1.9; color: var(--journey-muted, #78638a); }

        .svc-footer { padding: 75px 7% 30px; }
        .svc-footer > p { font-size: 9px; letter-spacing: 0.1em; color: var(--journey-muted, #78638a); }
        .svc-footer > a { display: block; margin: 45px 0; font-family: var(--font-psychedelic), Georgia, serif; font-size: clamp(60px, 9vw, 145px); line-height: 1.08; letter-spacing: -0.04em; cursor: pointer; }
        .svc-footer > a em { color: #493be5; font-style: italic; }
        .svc-footer > a svg { display: inline; width: 0.65em; height: 0.65em; color: #493be5; transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
        .svc-footer > a:hover svg { transform: translate(10px, -10px); }
        .svc-footer > div { display: flex; justify-content: space-between; gap: 25px; padding-top: 30px; border-top: 1px solid #79669233; font-size: 11px; }
        .svc-footer > div span { font-size: 9px; color: var(--journey-muted, #78638a); }

        .svc-root[data-motion="paused"] *, .svc-root[data-motion="paused"] *::after { transition-duration: 0s !important; animation: none !important; }

        @media (max-width: 767px) {
          .svc-hero { min-height: 0; padding: 130px 6% 65px; }
          .svc-hero h1 { margin-top: 28px; font-size: 13vw; }
          .svc-hero > div { display: block; margin-top: 28px; }
          .svc-hero > div > p { font-size: 14px; }
          .svc-hero > div > a { display: inline-flex; align-items: center; min-height: 44px; margin-top: 25px; }
          .svc-hero [data-hero-spark="true"] {
            top: 88px !important;
            right: 3% !important;
            width: 88px !important;
          }
          .svc-section { padding: 75px 6%; }
          .svc-section-title h2 { font-size: 10.5vw; }
          .svc-section-title > p, .svc-label { font-size: 8px; }
          .svc-heading-row { display: block; }
          .svc-intro { font-size: 13px; }
          .svc-item summary { gap: 15px; padding: 24px 0; }
          .svc-item summary > span { flex-shrink: 0; width: 20px; }
          .svc-item h3 { font-size: 23px; }
          .svc-item > div { padding: 0 0 25px 35px; }
          .svc-item p { font-size: 13px; }
          .svc-process { padding-top: 75px; }
          .svc-process-grid { grid-template-columns: 1fr 1fr; gap: 35px 25px; }
          .svc-process-grid article > span { font-size: 45px; }
          .svc-process-grid h3 { font-size: 18px; }
          .svc-process-grid p { font-size: 12px; }
          .svc-tool-badges li { padding: 10px 16px; font-size: 11px; }
          .svc-quote-stage { min-height: 360px; }
          .svc-quote-stage blockquote { font-size: 29px; }
          .svc-faqs details > p { font-size: 13px; }
          .svc-footer { padding: 60px 6% calc(90px + env(safe-area-inset-bottom)); }
          .svc-footer > a { font-size: 13vw; }
          .svc-footer > div { flex-wrap: wrap; font-size: 10px; }
          .svc-footer > div span { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .svc-root *, .svc-root *::after { scroll-behavior: auto !important; transition-duration: 0s !important; animation: none !important; }
        }
      `}</style>
    </div>
  );
}