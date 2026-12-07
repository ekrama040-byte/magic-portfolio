"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowUpRight, Check, Link2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import SpellCursor from "@/components/SpellCursor";
import MagicTransitionOverlay from "@/components/MagicTransitionOverlay";
import ContactFooter from "@/components/ContactFooter";
import { BLOG_POSTS, getBlogPost } from "@/lib/blogPosts";

const DISPLAY_FONT =
  'var(--font-psychedelic), "Fraunces", "Playfair Display", Georgia, serif';

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<((subtitle?: string) => Promise<void>) | null>(
    null
  );

  const [soundOn, setSoundOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const post = getBlogPost(params?.slug ?? "");
  const currentIdx = BLOG_POSTS.findIndex((p) => p.slug === post?.slug);
  const nextPost =
    currentIdx >= 0
      ? BLOG_POSTS[(currentIdx + 1) % BLOG_POSTS.length]
      : BLOG_POSTS[0];

  const registerTrigger = useCallback(
    (fn: (subtitle?: string) => Promise<void>) => {
      transitionRef.current = fn;
    },
    []
  );

  const navigateWithMagic = useCallback(
    async (href: string, subtitle = "ANOTHER WORLD, THE SAME WONDER.") => {
      await transitionRef.current?.(subtitle);
      router.push(href);
    },
    [router]
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  useEffect(() => {
    setCoverFailed(false);
  }, [params?.slug]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isPaused || !post) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from("[data-page-title]", {
        opacity: 0,
        y: 45,
        duration: 1.1,
        ease: "power3.out",
      });

      gsap.utils
        .toArray<HTMLElement>("[data-cover-reveal]", root)
        .forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(8% 6% round 30px)" },
            {
              clipPath: "inset(0% 0% round 4px)",
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 95%",
                end: "top 20%",
                scrub: 0.6,
              },
            }
          );
        });

      gsap.to("[data-scroll-progress]", {
        scaleX: 1,
        transformOrigin: "left",
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [isPaused, post]);

  if (!post) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f1edfc] px-6 text-center text-[#29213a]">
        <p className="text-[10px] tracking-[0.16em] text-[#78638a]">404</p>
        <h1
          style={{ fontFamily: DISPLAY_FONT }}
          className="mt-4 text-[48px] font-normal"
        >
          Story not found.
        </h1>
        <Link
          href="/blog"
          className="mt-8 inline-flex items-center gap-3 border-b border-current pb-2 text-[13px] hover:text-[#493be5]"
        >
          <ArrowLeft size={15} /> Back to the journal
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-motion={isPaused ? "paused" : "on"}
      className="relative min-h-screen w-full overflow-x-clip bg-[#f1edfc] text-[#29213a] [isolation:isolate]"
      style={
        {
          "--journey-muted": "#78638a",
          "--journey-accent": "#493be5",
        } as CSSProperties
      }
    >
      {/* Top Scroll Progress Bar */}
      <div
        data-scroll-progress="true"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[110] h-[3px] w-full origin-left scale-x-0 bg-[#493be5]"
      />

      <MagicTransitionOverlay
        isPlaying={!isPaused}
        playOnMount={false}
        onRegisterTrigger={registerTrigger}
      />
      <SpellCursor isPlaying={!isPaused} />

      <Navbar
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        isLightSurface
        onHomeClick={() =>
          navigateWithMagic("/", "THOUGHTFULLY MADE. BEAUTIFULLY FELT.")
        }
        onWorkClick={() =>
          navigateWithMagic("/work", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onServicesClick={() =>
          navigateWithMagic("/service", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onAboutClick={() =>
          navigateWithMagic("/about", "ANOTHER WORLD, THE SAME WONDER.")
        }
        onJournalClick={() =>
          navigateWithMagic("/blog", "ANOTHER WORLD, THE SAME WONDER.")
        }
      />

      <main id="content" className="relative z-10 w-full">
        {/* 1. Post Hero */}
        <header className="mx-auto max-w-[1200px] px-[6%] pt-[130px] pb-[55px] md:px-[7%] md:pt-[180px] md:pb-[75px]">
          <Link
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigateWithMagic("/blog", "FIELD NOTES · MARYL GONZALEZ");
            }}
            className="inline-flex items-center gap-2 border-b border-[#796692]/35 pb-[6px] text-[11px] text-[#78638a] transition-colors hover:border-[#493be5] hover:text-[#493be5]"
          >
            <ArrowLeft size={14} /> All stories
          </Link>

          <h1
            data-page-title="true"
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-[28px] text-[10.5vw] leading-[1.08] font-normal tracking-[-0.04em] md:text-[clamp(42px,5.8vw,90px)]"
          >
            {post.title}
          </h1>

          {/* Tags */}
          <div className="mt-[35px] flex flex-wrap gap-[12px]">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[20px] bg-[#c9c2ff]/25 px-[12px] py-[7px] text-[10px]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Author + Date */}
          <div className="mt-[36px] flex items-center gap-[15px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/portrait.jpg"
              alt="Maryl Gonzalez"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
              className="h-[48px] w-[48px] rounded-full bg-[#d8c9e8] object-cover"
            />
            <span className="flex flex-col gap-[5px] text-[12px]">
              <strong>Maryl Gonzalez</strong>
              <small className="text-[10px] text-[#78638a]">
                <time dateTime={post.dateISO}>{post.date}</time> ·{" "}
                {post.readTime}
              </small>
            </span>
          </div>
        </header>

        {/* 2. Cover Image with Scroll Clip Reveal */}
        <div
          data-cover-reveal="true"
          className="mx-auto mb-[45px] w-[min(1100px,86%)] overflow-hidden rounded-[6px] bg-[radial-gradient(at_25%_20%,#d7b5ed,transparent_65%),#ded8f5] md:mb-[70px]"
        >
          {coverFailed ? (
            <div className="flex aspect-[16/10] w-full flex-col items-center justify-center text-[#493be5]">
              <span
                style={{ fontFamily: DISPLAY_FONT }}
                className="text-[clamp(60px,10vw,150px)] tracking-[-0.05em]"
              >
                {post.fallbackLabel}
              </span>
              <span className="mt-2 text-[9px] tracking-[0.14em]">
                FIELD NOTES / MARYL GONZALEZ
              </span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt={post.title}
              onError={() => setCoverFailed(true)}
              className="h-auto w-full object-cover"
            />
          )}
        </div>

        {/* 3. Article Body */}
        <article className="mx-auto max-w-[780px] space-y-[25px] px-[6%] pb-[60px] text-[15px] leading-[1.9] text-[#564666] md:px-[30px] md:pb-[80px] md:text-[17px]">
          {post.blocks.map((block, idx) => {
            if (block.type === "h2") {
              return (
                <h2
                  key={idx}
                  style={{ fontFamily: DISPLAY_FONT }}
                  className="pt-[35px] text-[31px] leading-[1.2] font-normal text-[#30253e] md:text-[38px]"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.type === "h3") {
              return (
                <h3
                  key={idx}
                  className="pt-[10px] text-[22px] leading-[1.4] font-normal text-[#30253e] md:text-[24px]"
                >
                  {block.text}
                </h3>
              );
            }
            if (block.type === "quote") {
              return (
                <blockquote
                  key={idx}
                  className="border-l-2 border-[#493be5] py-[8px] pl-[24px] text-[#30253e]"
                >
                  {block.text}
                </blockquote>
              );
            }
            if (block.type === "code") {
              return (
                <pre
                  key={idx}
                  className="overflow-x-auto rounded-[6px] bg-[#29213a] p-[22px] font-mono text-[13px] leading-[1.8] text-[#ece4fa] md:p-[25px]"
                >
                  <code>{block.code}</code>
                </pre>
              );
            }
            if (block.type === "ul") {
              return (
                <ul key={idx} className="list-disc space-y-[10px] pl-[24px]">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === "ol") {
              return (
                <ol key={idx} className="list-decimal space-y-[10px] pl-[24px]">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              );
            }
            return <p key={idx}>{block.text}</p>;
          })}
        </article>

        {/* 4. Post Actions Bar */}
        <div className="mx-auto mb-[60px] flex max-w-[780px] flex-wrap items-center justify-between gap-[20px] border-t border-[#796692]/20 px-[6%] py-[25px] text-[12px] md:px-[30px]">
          <Link
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigateWithMagic("/blog", "FIELD NOTES · MARYL GONZALEZ");
            }}
            className="inline-flex items-center gap-[10px] transition-colors hover:text-[#493be5]"
          >
            <ArrowLeft size={16} /> Back to all stories
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-[10px] transition-colors hover:text-[#493be5]"
          >
            {copied ? <Check size={16} /> : <Link2 size={16} />}
            <span>{copied ? "Link copied!" : "Copy article link"}</span>
          </button>
        </div>

        {/* 5. Next Story Card */}
        {nextPost && (
          <section className="mx-auto mb-[80px] max-w-[780px] px-[6%] md:px-[30px]">
            <p className="text-[9px] tracking-[0.15em] text-[#78638a]">
              NEXT STORY
            </p>
            <Link
              href={`/blog/${nextPost.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateWithMagic(
                  `/blog/${nextPost.slug}`,
                  "FIELD NOTES · MARYL GONZALEZ"
                );
              }}
              data-cursor="READ"
              className="group mt-4 flex items-center justify-between gap-6 border-t border-[#796692]/20 pt-6"
            >
              <div>
                <h3
                  style={{ fontFamily: DISPLAY_FONT }}
                  className="text-[26px] leading-[1.2] font-normal transition-colors group-hover:text-[#493be5] md:text-[34px]"
                >
                  {nextPost.title}
                </h3>
                <p className="mt-2 text-[12px] text-[#78638a]">
                  {nextPost.date} · {nextPost.readTime}
                </p>
              </div>
              <ArrowUpRight
                size={24}
                className="shrink-0 text-[#493be5] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </section>
        )}

        <ContactFooter isPlaying={!isPaused} />
      </main>
    </div>
  );
}