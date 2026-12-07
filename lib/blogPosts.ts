export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "quote"; text: string }
  | { type: "code"; code: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  dateISO: string;
  readTime: string;
  tags: string[];
  coverImage: string;
  fallbackLabel: string;
  blocks: ArticleBlock[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "the-91gb-file-my-ai-assistant-left-behind",
    title: "The 91 GB File My AI Assistant Left on My Laptop",
    excerpt:
      "My disk hit 98% full and I blamed the WordPress migration. The project was 584 MB. One Codex session file was 91.5 GiB of base64 PNGs. How I found it, what I deleted, and the five habits I picked up after.",
    date: "August 22, 2026",
    dateISO: "2026-08-22",
    readTime: "6 min read",
    tags: ["AI-Native", "Dev Tools", "Debugging", "Codex"],
    coverImage: "/blog_1.png",
    fallbackLabel: "91 GB",
    blocks: [
      {
        type: "p",
        text: "My laptop warning popped up right in the middle of a deploy: 98% disk full. My first instinct was to blame the WordPress migration I had been running all week—backups, uploads, database dumps, the usual suspects.",
      },
      {
        type: "p",
        text: "The entire WordPress project was 584 MB. The real culprit was a single JSONL session log sitting quietly in my AI assistant's local history folder: 91.5 GiB of inline base64-encoded screenshots.",
      },
      { type: "h2", text: "How I tracked it down" },
      {
        type: "p",
        text: "Instead of deleting random caches, I ran a quick disk usage check from my home directory and sorted the largest folders from biggest to smallest.",
      },
      {
        type: "code",
        code: `# Find the heaviest folders under your home directory\ndu -sh ~/* ~/.[^.]* 2>/dev/null | sort -hr | head -n 15`,
      },
      {
        type: "quote",
        text: "Every time an agent takes a full-resolution browser screenshot in a long-running session, that image can get serialized straight into the conversation log.",
      },
      { type: "h2", text: "Five habits I picked up after" },
      {
        type: "ol",
        items: [
          "Start a fresh session per feature instead of keeping one marathon thread open for days.",
          "Resize or compress browser captures when debugging visual layouts.",
          "Check ~/.codex and ~/.claude storage once a month alongside Docker images and node_modules.",
          "Keep screenshots and design references in a dedicated temporary folder outside the repo.",
          "Document key decisions in a short markdown file so you never rely on chat history as your source of truth.",
        ],
      },
    ],
  },
  {
    slug: "design-md-real-example-wpbueno",
    title: "How I Write a DESIGN.md Before Writing Any Code",
    excerpt:
      "The real DESIGN.md (colors, type scale, component specs, and all) that keeps WPBueno's landing page, dashboard, and Storybook system speaking the same visual language. Real tokens, real reasoning, copy-paste structure.",
    date: "August 9, 2026",
    dateISO: "2026-08-09",
    readTime: "7 min read",
    tags: ["AI-Native", "Design Systems", "DESIGN.md", "WordPress"],
    coverImage: "/blog_2.png",
    fallbackLabel: "✦",
    blocks: [
      {
        type: "p",
        text: "When you build with AI coding tools, drift happens fast. One prompt gives you a rounded-xl card with soft gray borders; the next gives you a sharp box with a heavy drop shadow. A single DESIGN.md file at the root of the repo solves that before the first component exists.",
      },
      { type: "h2", text: "What goes inside a working DESIGN.md" },
      {
        type: "ul",
        items: [
          "Color tokens with semantic roles (surface, ink, muted, accent, border) and contrast rules.",
          "Typography pairings, display scale, tracking, and line heights.",
          "Spacing rhythm, container widths, and border radii.",
          "Interaction states: hover, focus-visible, active, disabled, and reduced-motion fallbacks.",
          "Explicit 'Do / Don't' notes so the assistant avoids generic defaults.",
        ],
      },
      { type: "h2", text: "A copy-paste starter structure" },
      {
        type: "code",
        code: `# DESIGN.md\n\n## Palette\n- Surface: #f8f5ff\n- Ink: #29213a\n- Muted: #78638a\n- Accent: #493be5\n\n## Typography\n- Display: Psychedelic / Fraunces (tracking -0.04em)\n- UI / Body: Satoshi (line-height 1.8)\n\n## Motion\n- Default ease: power3.out\n- Respect prefers-reduced-motion everywhere`,
      },
      {
        type: "quote",
        text: "Good tokens don't limit creativity—they free you from re-explaining the basics on every single screen.",
      },
    ],
  },
  {
    slug: "css-device-mockups-without-figma",
    title: "How I Build Device Mockups Without Figma or Photoshop",
    excerpt:
      "No mockup plugins, no PSD templates, just a browser, some CSS, and Claude Code taking the screenshot for me. The exact technique (code included) behind every project thumbnail on this site.",
    date: "August 2, 2026",
    dateISO: "2026-08-02",
    readTime: "6 min read",
    tags: ["AI-Native", "Front-End", "CSS", "Design Systems"],
    coverImage: "/blog_3.png",
    fallbackLabel: "✦",
    blocks: [
      {
        type: "p",
        text: "Every time a product changes, updating Photoshop smart objects or Figma mockup frames turns into a chore. By moving the presentation stage into a lightweight HTML/CSS page, every thumbnail becomes reproducible in seconds.",
      },
      { type: "h2", text: "The CSS stage recipe" },
      {
        type: "p",
        text: "Set a fixed 1600×1000 canvas matching your portfolio card aspect ratio (8:5), layer a soft radial ambient backdrop, and frame the live capture with subtle inner highlights and a grounded shadow.",
      },
      {
        type: "code",
        code: `.stage {\n  width: 1600px;\n  height: 1000px;\n  display: grid;\n  place-items: center;\n  background: radial-gradient(at 25% 20%, #e8e5ff, #f5edda);\n}\n\n.device-frame {\n  width: 82%;\n  border-radius: 18px;\n  overflow: hidden;\n  box-shadow: 0 32px 80px -24px rgba(41, 33, 58, 0.25);\n}`,
      },
      {
        type: "p",
        text: "Once the stage looks right in the browser, a one-line headless capture script exports crisp WebP/PNG thumbnails at exact dimensions—no manual cropping required.",
      },
    ],
  },
  {
    slug: "how-to-start-as-an-ai-native-design-engineer",
    title: "How to Start as an AI-Native Design Engineer",
    excerpt:
      "The UX/UI and front-end skills I’d recommend to anyone who wants to design and build products with AI as their copilot, plus the honest advice no course tells you.",
    date: "July 22, 2026",
    dateISO: "2026-07-22",
    readTime: "5 min read",
    tags: ["AI-Native", "UX/UI", "Front-End", "Career"],
    coverImage: "/blog_4.png",
    fallbackLabel: "✦",
    blocks: [
      {
        type: "p",
        text: "AI didn't remove the need for taste or fundamentals—it amplified both. When code is fast to generate, the bottleneck shifts to knowing what is worth building, spotting subtle visual friction, and steering the implementation with precision.",
      },
      { type: "h2", text: "What actually compounds" },
      {
        type: "ul",
        items: [
          "Visual hierarchy, typography, and spacing: train your eye until a 4px misalignment feels obvious.",
          "Real CSS & layout fluency: Grid, Flexbox, clamp(), custom properties, and responsive behavior.",
          "Component architecture: separating data, state, and presentation cleanly.",
          "Product framing: starting from the user's real trigger moment rather than a feature checklist.",
        ],
      },
      {
        type: "quote",
        text: "Treat AI as a fast pair-programmer, not an autopilot. Review every interaction in the browser like a first-time user.",
      },
    ],
  },
  {
    slug: "welcome-to-my-corner-of-the-internet",
    title: "Welcome to My Corner of the Internet",
    excerpt:
      "A little hello: who I am, what I make, and the kind of everyday magic you’ll find around here.",
    date: "July 20, 2026",
    dateISO: "2026-07-20",
    readTime: "2 min read",
    tags: ["Hello", "Studio", "Behind the Magic"],
    coverImage: "/blog_5.png",
    fallbackLabel: "✦",
    blocks: [
      {
        type: "p",
        text: "Hello and welcome. This journal is where I share field notes from building digital products, experimenting with motion and WebGL, and pairing design craft with AI-native engineering.",
      },
      {
        type: "p",
        text: "Expect practical write-ups, real tokens, honest debugging stories, and the small creative discoveries that happen between an idea and a shipped experience.",
      },
      {
        type: "quote",
        text: "Thoughtfully made. Beautifully felt.",
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}